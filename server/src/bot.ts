import type { Message } from "../../dist/models/index.js";
import type { API } from "../../dist/apis.js";
import { agentLoop, connectMcp, getMcpStatus } from "./chat.ts";
import { releaseListener, retainListener } from "./listener-manager.ts";
import { getSession } from "./sessions.ts";

type BotRuntime = {
    accountId: string;
    api: API;
    consumerId: string;
    startedAt: string;
    startedBy: "ui";
    running: boolean;
    pendingThreads: Set<string>;
    processedMessages: number;
    lastMessageAt?: string;
    lastReplyAt?: string;
    lastError?: string;
    lastInputPreview?: string;
    handler: (message: Message) => void;
};

const botRuntimes = new Map<string, BotRuntime>();

function getThreadKey(message: Message): string {
    return `${message.type}:${message.threadId}`;
}

function preview(text: string, limit: number = 160): string {
    const normalized = text.replace(/\s+/g, " ").trim();
    return normalized.length > limit ? `${normalized.slice(0, limit)}...` : normalized;
}

function toZaloPlainText(text: string): string {
    return text
        .replace(/```([\s\S]*?)```/g, (_, code: string) => code.trim())
        .replace(/`([^`]+)`/g, "$1")
        .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, "$1 $2")
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/^\s*>\s?/gm, "")
        .replace(/^\s*[-*+]\s+/gm, "• ")
        .replace(/^\s*\d+\.\s+/gm, "")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/__([^_]+)__/g, "$1")
        .replace(/\*([^*\n]+)\*/g, "$1")
        .replace(/_([^_\n]+)_/g, "$1")
        .replace(/~~([^~]+)~~/g, "$1")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

function splitReply(text: string, maxChars: number = 900): string[] {
    const normalized = toZaloPlainText(text);
    if (!normalized) return ["Xin loi, toi chua tao duoc cau tra loi phu hop."];

    const chunks: string[] = [];
    let rest = normalized;
    while (rest.length > maxChars) {
        const candidate = rest.slice(0, maxChars);
        const splitAt = Math.max(candidate.lastIndexOf("\n"), candidate.lastIndexOf(". "), candidate.lastIndexOf(" "));
        const finalIndex = splitAt > Math.floor(candidate.length * 0.5) ? splitAt + 1 : candidate.length;
        chunks.push(rest.slice(0, finalIndex).trim());
        rest = rest.slice(finalIndex).trim();
    }
    if (rest) chunks.push(rest);
    return chunks;
}

async function sendReply(api: API, message: Message, text: string): Promise<void> {
    const chunks = splitReply(text);
    for (const [index, chunk] of chunks.entries()) {
        if (index === 0) {
            await api.sendMessage({ msg: chunk, quote: message.data }, message.threadId, message.type);
        } else {
            await api.sendMessage(chunk, message.threadId, message.type);
        }
    }
}

async function buildReply(accountId: string, message: Message): Promise<string> {
    const content = typeof message.data.content === "string" ? message.data.content : "";
    const history = [
        {
            role: "user" as const,
            content: [
                "Ban dang la bot auto-reply tren Zalo.",
                "Hay tra loi ngan gon, tu nhien, dung ngu canh cua nguoi nhan tin.",
                "Khong dung Markdown, khong dung **, __, #, ``` hoac checklist.",
                `Thread type: ${message.type === 1 ? "group" : "user"}`,
                `Sender name: ${message.data.dName || message.data.uidFrom}`,
                `Sender id: ${message.data.uidFrom}`,
                "",
                content,
            ].join("\n"),
        },
    ];

    let reply = "";
    for await (const event of agentLoop(accountId, history)) {
        if (event.type === "done") {
            reply = String(event.content ?? "");
        }
    }

    return toZaloPlainText(reply) || "Xin loi, toi chua tao duoc cau tra loi phu hop.";
}

async function processIncomingMessage(runtime: BotRuntime, message: Message): Promise<void> {
    if (message.isSelf || typeof message.data.content !== "string") return;

    const threadKey = getThreadKey(message);
    if (runtime.pendingThreads.has(threadKey)) return;

    runtime.pendingThreads.add(threadKey);
    runtime.lastMessageAt = new Date().toISOString();
    runtime.lastInputPreview = preview(message.data.content);

    try {
        await runtime.api.sendTypingEvent(message.threadId, message.type).catch(() => {
            // ignore typing failures
        });

        const reply = await buildReply(runtime.accountId, message);
        await sendReply(runtime.api, message, reply);

        runtime.processedMessages += 1;
        runtime.lastReplyAt = new Date().toISOString();
        runtime.lastError = undefined;
    } catch (error) {
        runtime.lastError = error instanceof Error ? error.message : String(error);
    } finally {
        runtime.pendingThreads.delete(threadKey);
    }
}

export function getBotStatus(accountId?: string):
    | Record<string, Omit<BotRuntime, "api" | "handler" | "pendingThreads" | "consumerId"> & { mcpConnected: boolean }>
    | (Omit<BotRuntime, "api" | "handler" | "pendingThreads" | "consumerId"> & { mcpConnected: boolean })
    | null {
    const mcpStatus = getMcpStatus();

    const serialize = (runtime: BotRuntime) => ({
        accountId: runtime.accountId,
        startedAt: runtime.startedAt,
        startedBy: runtime.startedBy,
        running: runtime.running,
        processedMessages: runtime.processedMessages,
        lastMessageAt: runtime.lastMessageAt,
        lastReplyAt: runtime.lastReplyAt,
        lastError: runtime.lastError,
        lastInputPreview: runtime.lastInputPreview,
        mcpConnected: !!mcpStatus[runtime.accountId],
    });

    if (accountId) {
        const runtime = botRuntimes.get(accountId);
        return runtime ? serialize(runtime) : null;
    }

    return Object.fromEntries(Array.from(botRuntimes.entries()).map(([id, runtime]) => [id, serialize(runtime)]));
}

export async function startBot(accountId: string): Promise<ReturnType<typeof getBotStatus>> {
    const existing = botRuntimes.get(accountId);
    if (existing) return getBotStatus(accountId);

    const session = getSession(accountId);
    if (!session) throw new Error(`Account "${accountId}" not found`);

    try {
        await connectMcp(accountId);
    } catch (error) {
        console.warn(`[bot] MCP connect failed for "${accountId}": ${error instanceof Error ? error.message : String(error)}`);
    }

    const runtime: BotRuntime = {
        accountId,
        api: session.api,
        consumerId: `bot:${accountId}`,
        startedAt: new Date().toISOString(),
        startedBy: "ui",
        running: true,
        pendingThreads: new Set<string>(),
        processedMessages: 0,
        handler: (message) => {
            void processIncomingMessage(runtime, message);
        },
    };

    session.api.listener.on("message", runtime.handler);
    retainListener(accountId, session.api, runtime.consumerId);
    botRuntimes.set(accountId, runtime);
    return getBotStatus(accountId);
}

export async function stopBot(accountId: string): Promise<ReturnType<typeof getBotStatus>> {
    const runtime = botRuntimes.get(accountId);
    if (!runtime) return null;

    runtime.running = false;
    runtime.api.listener.off("message", runtime.handler);
    releaseListener(accountId, runtime.api, runtime.consumerId);
    botRuntimes.delete(accountId);
    return null;
}
