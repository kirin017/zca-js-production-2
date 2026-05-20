import "./env.ts";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Zalo, ThreadType, type API, type Credentials, type Message } from "../../dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_MCP_DIST = join(__dirname, "../../mcp/dist/index.js");

const START_COMMAND = (process.env.BOT_START_COMMAND ?? "start").trim().toLowerCase();
const STOP_COMMAND = (process.env.BOT_STOP_COMMAND ?? "stop").trim().toLowerCase();
const STREAM_MAX_CHARS = readNumberEnv("BOT_STREAM_MAX_CHARS", 320);
const STREAM_DELAY_MS = readNumberEnv("BOT_STREAM_DELAY_MS", 500);
const MAX_HISTORY_MESSAGES = readNumberEnv("BOT_MAX_HISTORY_MESSAGES", 16);
const MAX_TOOL_ROUNDS = readNumberEnv("BOT_MAX_TOOL_ROUNDS", 6);
const INCLUDE_MUTATING_TOOLS = readBooleanEnv("BOT_MCP_INCLUDE_MUTATIONS", false);

type ChatTool = {
    type: "function";
    function: {
        name: string;
        description: string;
        parameters: unknown;
    };
};

type ChatToolCall = {
    id: string;
    type: "function";
    function: {
        name: string;
        arguments: string;
    };
};

type ChatMessage = {
    role: "system" | "user" | "assistant" | "tool";
    content: string;
    tool_call_id?: string;
    tool_calls?: ChatToolCall[];
};

type ChatCompletionMessage = {
    content?: unknown;
    tool_calls?: Array<{
        id?: string;
        type?: string;
        function?: {
            name?: string;
            arguments?: string;
        };
    }>;
};

type FriendRequestCommand = {
    userId: string;
    message: string;
};

class McpBridge {
    client: Client | null;
    tools: ChatTool[];

    constructor() {
        this.client = null;
        this.tools = [];
    }

    async connect(creds: Credentials): Promise<void> {
        if (readBooleanEnv("BOT_MCP_ENABLED", true) === false) {
            console.log("[bot] MCP disabled by BOT_MCP_ENABLED=false");
            return;
        }

        const command = process.env.BOT_MCP_COMMAND ?? "node";
        const args = readJsonEnv<string[]>("BOT_MCP_ARGS_JSON", [DEFAULT_MCP_DIST]);
        const env = { ...process.env, ...readJsonEnv<Record<string, string>>("BOT_MCP_ENV_JSON", {}) };

        env.ZALO_COOKIE = JSON.stringify(creds.cookie);
        env.ZALO_IMEI = creds.imei;
        env.ZALO_USER_AGENT = creds.userAgent;

        const transport = new StdioClientTransport({ command, args, env });
        const client = new Client({ name: "zca-zalo-bot", version: "1.0.0" }, { capabilities: {} });
        await client.connect(transport);

        const { tools } = await client.listTools();
        this.tools = tools
            .filter((tool) => INCLUDE_MUTATING_TOOLS || !isMutatingTool(tool.name))
            .map((tool) => ({
                type: "function",
                function: {
                    name: tool.name,
                    description: tool.description ?? "",
                    parameters: tool.inputSchema,
                },
            }));

        this.client = client;
        console.log(`[bot] MCP connected: ${tools.length} tools, ${this.tools.length} exposed to the model`);
    }

    async callTool(name: string, args: Record<string, unknown>): Promise<string> {
        if (!this.client) throw new Error("MCP is not connected");

        const result = await this.client.callTool({ name, arguments: args });
        if (result.isError) {
            throw new Error(extractToolText(result.content) || `Tool "${name}" failed`);
        }

        return extractToolText(result.content) || "OK";
    }

    async close(): Promise<void> {
        if (!this.client) return;
        try {
            await this.client.close();
        } finally {
            this.client = null;
            this.tools = [];
        }
    }
}

class ZaloBot {
    api: API;
    creds: Credentials;
    activeThreads: Set<string>;
    enabledThreads: Set<string>;
    promptedThreads: Set<string>;
    histories: Map<string, ChatMessage[]>;
    mcp: McpBridge;

    constructor(api: API, creds: Credentials) {
        this.api = api;
        this.creds = creds;
        this.activeThreads = new Set<string>();
        this.enabledThreads = new Set<string>();
        this.promptedThreads = new Set<string>();
        this.histories = new Map<string, ChatMessage[]>();
        this.mcp = new McpBridge();
    }

    async start(): Promise<void> {
        await this.mcp.connect(this.creds).catch((error) => {
            console.error("[bot] MCP connection failed:", error);
        });

        this.api.listener.on("connected", () => {
            console.log("[bot] Listener connected");
        });

        this.api.listener.on("closed", (code, reason) => {
            console.log(`[bot] Listener closed: ${code} ${reason}`);
        });

        this.api.listener.on("error", (error) => {
            console.error("[bot] Listener error:", error);
        });

        this.api.listener.on("message", (message) => {
            void this.handleMessage(message);
        });

        this.api.listener.start({ retryOnClose: true });
        console.log(`[bot] Ready. Send "${START_COMMAND}" to enable AI and "${STOP_COMMAND}" to disable it.`);
    }

    async stop(): Promise<void> {
        try {
            this.api.listener.stop();
        } catch {
            // ignore
        }
        await this.mcp.close();
    }

    async handleMessage(message: Message): Promise<void> {
        if (message.isSelf || typeof message.data.content !== "string") return;

        const command = message.data.content.trim().toLowerCase();
        const threadKey = `${message.type}:${message.threadId}`;

        if (command === START_COMMAND || command === `/${START_COMMAND}`) {
            this.enabledThreads.add(threadKey);
            this.promptedThreads.delete(threadKey);
            this.histories.delete(threadKey);
            await this.sendText(
                message,
                [
                    "AI da duoc bat cho cuoc tro chuyen nay.",
                    `Gui "${STOP_COMMAND}" de tat bot.`,
                    "Zalo khong ho tro sua mot tin nhan dang gui, nen che do stream se duoc hien thi bang nhieu tin nhan nho lien tiep.",
                ].join("\n"),
            );
            return;
        }

        if (command === STOP_COMMAND || command === `/${STOP_COMMAND}`) {
            this.enabledThreads.delete(threadKey);
            this.promptedThreads.delete(threadKey);
            this.histories.delete(threadKey);
            await this.sendText(message, "AI da duoc tat cho cuoc tro chuyen nay.");
            return;
        }

        if (!this.enabledThreads.has(threadKey)) {
            if (this.promptedThreads.has(threadKey)) return;
            this.promptedThreads.add(threadKey);
            await this.sendText(
                message,
                [`Gui "${START_COMMAND}" de bat AI.`, `Gui "${STOP_COMMAND}" de tat AI.`].join("\n"),
            );
            return;
        }

        if (this.activeThreads.has(threadKey)) {
            await this.sendText(message, "Dang xu ly tin nhan truoc. Hay cho mot chut.");
            return;
        }

        const friendRequestCommand = parseFriendRequestCommand(message.data.content);
        if (friendRequestCommand) {
            try {
                await this.api.sendTypingEvent(message.threadId, message.type).catch(() => {
                    // ignore
                });
                await this.api.sendFriendRequest(friendRequestCommand.message, friendRequestCommand.userId);
                await this.sendText(
                    message,
                    [
                        "Da gui loi moi ket ban Zalo.",
                        `UID: ${friendRequestCommand.userId}`,
                        `Loi nhan: ${friendRequestCommand.message}`,
                    ].join("\n"),
                );
            } catch (error) {
                await this.sendText(
                    message,
                    `Khong gui duoc loi moi ket ban: ${error instanceof Error ? error.message : String(error)}`,
                );
            }
            return;
        }

        this.activeThreads.add(threadKey);
        const typingTimer = setInterval(() => {
            void this.api.sendTypingEvent(message.threadId, message.type).catch(() => {
                // ignore
            });
        }, 4000);

        try {
            await this.api.sendTypingEvent(message.threadId, message.type).catch(() => {
                // ignore
            });

            const history = this.histories.get(threadKey) ?? [];
            history.push({
                role: "user",
                content: formatUserPrompt(message),
            });

            const assistantReply = await this.runAgentLoop(history);
            this.histories.set(threadKey, trimHistory(history));

            await this.sendStream(message, assistantReply);
        } catch (error) {
            console.error("[bot] Failed to answer:", error);
            await this.sendText(
                message,
                `Khong the xu ly yeu cau luc nay: ${error instanceof Error ? error.message : String(error)}`,
            );
        } finally {
            clearInterval(typingTimer);
            this.activeThreads.delete(threadKey);
        }
    }

    async runAgentLoop(history: ChatMessage[]): Promise<string> {
        for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
            const response = await callChatCompletion([
                { role: "system", content: buildSystemPrompt() },
                ...history,
            ], this.mcp.tools);

            history.push({
                role: "assistant",
                content: response.content,
                tool_calls: response.toolCalls.length > 0 ? response.toolCalls : undefined,
            });

            if (response.toolCalls.length === 0) {
                if (!response.content.trim()) return "Khong co noi dung tra loi.";
                return response.content;
            }

            for (const toolCall of response.toolCalls) {
                try {
                    let args: Record<string, unknown> = {};
                    if (toolCall.function.arguments.trim()) {
                        args = JSON.parse(toolCall.function.arguments) as Record<string, unknown>;
                    }

                    const result = await this.mcp.callTool(toolCall.function.name, args);
                    history.push({
                        role: "tool",
                        tool_call_id: toolCall.id,
                        content: result,
                    });
                } catch (error) {
                    history.push({
                        role: "tool",
                        tool_call_id: toolCall.id,
                        content: JSON.stringify({
                            error: error instanceof Error ? error.message : String(error),
                        }),
                    });
                }
            }

            trimHistory(history);
        }

        throw new Error("Vuot qua gioi han so vong tool call");
    }

    async sendText(message: Message, text: string): Promise<void> {
        await this.api.sendMessage({ msg: text, quote: message.data }, message.threadId, message.type);
    }

    async sendStream(message: Message, text: string): Promise<void> {
        const chunks = splitIntoChunks(text, STREAM_MAX_CHARS);

        for (const [index, chunk] of chunks.entries()) {
            if (index === 0) {
                await this.api.sendMessage({ msg: chunk, quote: message.data }, message.threadId, message.type);
            } else {
                await this.api.sendMessage(chunk, message.threadId, message.type);
            }

            if (index < chunks.length - 1) {
                await sleep(STREAM_DELAY_MS);
            }
        }
    }
}

async function callChatCompletion(messages: ChatMessage[], tools: ChatTool[]): Promise<{ content: string; toolCalls: ChatToolCall[] }> {
    const apiKey = process.env.AI_API_KEY;
    const model = readRequiredEnv("AI_MODEL");
    const baseUrl = (process.env.AI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");

    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...readJsonEnv<Record<string, string>>("AI_HEADERS_JSON", {}),
    };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

    const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
            model,
            temperature: 0.2,
            messages,
            tools: tools.length > 0 ? tools : undefined,
            tool_choice: tools.length > 0 ? "auto" : undefined,
            stream: false,
        }),
    });

    if (!response.ok) {
        throw new Error(`AI ${response.status}: ${await response.text()}`);
    }

    const json = (await response.json()) as {
        choices?: Array<{
            message?: ChatCompletionMessage;
        }>;
    };
    const message = json.choices?.[0]?.message;
    if (!message) throw new Error("AI response did not include a message");

    const toolCalls: ChatToolCall[] = (message.tool_calls ?? [])
        .map((toolCall, index) => ({
            id: toolCall.id ?? `tool_call_${Date.now()}_${index}`,
            type: "function",
            function: {
                name: toolCall.function?.name ?? "",
                arguments: toolCall.function?.arguments ?? "{}",
            },
        }))
        .filter((toolCall) => toolCall.function.name.length > 0);

    return {
        content: normalizeMessageContent(message.content),
        toolCalls,
    };
}

function buildSystemPrompt(): string {
    const extraPrompt = process.env.AI_SYSTEM_PROMPT?.trim();
    const basePrompt = [
        "Ban la tro ly AI dang tra loi nguoi dung qua Zalo.",
        "Tra loi bang tieng Viet, ngan gon, dung trong ngu canh chat.",
        "Khong dung Markdown, khong dung **, __, #, ``` hoac danh sach Markdown.",
        "Neu can du lieu hoac thao tac qua MCP thi duoc phep goi tool.",
        "Khong duoc tu goi tool gui tin nhan de tra loi nguoi dung; cau tra loi cuoi cung se duoc bridge gui vao Zalo.",
        "Neu khong chac chan, hay noi ro gioi han thay vi doan.",
    ].join(" ");

    return extraPrompt ? `${basePrompt}\n\n${extraPrompt}` : basePrompt;
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === "object" && !Array.isArray(value);
}

function normalizeCommandText(text: string): string {
    return text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();
}

function parseFriendRequestCommand(content: string): FriendRequestCommand | null {
    const trimmed = content.trim();
    const directMatch = trimmed.match(/^\/?(ketban|ket-ban|addfriend|add-friend|friend)\s+(\d{5,})(?:\s+([\s\S]+))?$/i);
    if (directMatch) {
        return {
            userId: directMatch[2],
            message: directMatch[3]?.trim() || "Xin chao, minh muon ket ban voi ban.",
        };
    }

    const normalized = normalizeCommandText(trimmed);
    if (/^\/?ket\s+ban\s+\d/.test(normalized)) {
        const uidMatch = trimmed.match(/\b(\d{8,})\b/);
        const userId = uidMatch?.[1];
        if (userId) {
            const trailing = trimmed.slice(trimmed.indexOf(userId) + userId.length).trim();
            return {
                userId,
                message: trailing || "Xin chao, minh muon ket ban voi ban.",
            };
        }
    }

    if (!/(ket ban|add friend|gui loi moi ket ban|send friend request)/.test(normalized)) return null;
    if (!/(uid|user id|userid|zalo id)/.test(normalized)) return null;

    const uidMatch = trimmed.match(/(?:uid|user\s*id|userid|zalo\s*id)\D{0,12}(\d{5,})/i)
        ?? trimmed.match(/\b(\d{8,})\b/);
    const userId = uidMatch?.[1];
    if (!userId) return null;

    const messageMatch = trimmed.match(/(?:loi nhan|lời nhắn|message|msg|noi dung|nội dung)\s*[:：-]?\s*([\s\S]+)$/i);
    return {
        userId,
        message: messageMatch?.[1]?.trim() || "Xin chao, minh muon ket ban voi ban.",
    };
}

function collectMessageContentParts(value: unknown, parts: Set<string>, depth: number = 0): void {
    if (depth > 3 || value == null) return;

    if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed) return;

        parts.add(trimmed);
        if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
            try {
                collectMessageContentParts(JSON.parse(trimmed), parts, depth + 1);
            } catch {
                // keep raw string if it is not valid JSON
            }
        }
        return;
    }

    if (Array.isArray(value)) {
        for (const item of value) {
            collectMessageContentParts(item, parts, depth + 1);
        }
        return;
    }

    if (!isObjectRecord(value)) return;

    for (const key of ["msg", "text", "title", "description", "desc", "href", "link", "url", "content", "name"]) {
        if (key in value) {
            collectMessageContentParts(value[key], parts, depth + 1);
        }
    }

    if ("params" in value) {
        collectMessageContentParts(value.params, parts, depth + 1);
    }
}

function extractMessageTextContent(message: Message): string {
    const parts = new Set<string>();
    collectMessageContentParts(message.data.content, parts);
    collectMessageContentParts(message.data.notify, parts);
    return Array.from(parts).join("\n").trim();
}

function formatUserPrompt(message: Message): string {
    const senderName = message.data.dName?.trim() || message.data.uidFrom;
    const location = message.type === ThreadType.Group ? "group" : "direct";
    return [
        `Thread type: ${location}`,
        `Sender: ${senderName}`,
        `Sender ID: ${message.data.uidFrom}`,
        "",
        extractMessageTextContent(message),
    ].join("\n");
}

function normalizeMessageContent(content: unknown): string {
    if (typeof content === "string") return content;

    if (Array.isArray(content)) {
        return content
            .map((item) => {
                if (typeof item === "string") return item;
                if (item && typeof item === "object" && "text" in item && typeof item.text === "string") return item.text;
                return "";
            })
            .join("");
    }

    return "";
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

function splitIntoChunks(text: string, maxChars: number): string[] {
    const normalized = toZaloPlainText(text);
    if (!normalized) return ["Khong co noi dung tra loi."];

    const chunks: string[] = [];
    let rest = normalized;

    while (rest.length > maxChars) {
        const candidate = rest.slice(0, maxChars);
        const splitAt = findSplitIndex(candidate);
        chunks.push(rest.slice(0, splitAt).trim());
        rest = rest.slice(splitAt).trim();
    }

    if (rest.length > 0) chunks.push(rest);
    return chunks;
}

function findSplitIndex(text: string): number {
    const separators = ["\n\n", "\n", ". ", "! ", "? ", "; ", ", ", " "];
    for (const separator of separators) {
        const index = text.lastIndexOf(separator);
        if (index > Math.floor(text.length * 0.45)) {
            return index + separator.length;
        }
    }
    return text.length;
}

function trimHistory(history: ChatMessage[]): ChatMessage[] {
    if (history.length <= MAX_HISTORY_MESSAGES) return history;
    history.splice(0, history.length - MAX_HISTORY_MESSAGES);
    return history;
}

function extractToolText(content: unknown): string {
    if (!Array.isArray(content)) return "";

    return content
        .map((item) => {
            if (!item || typeof item !== "object") return "";
            if ("text" in item && typeof item.text === "string") return item.text;
            return JSON.stringify(item);
        })
        .filter(Boolean)
        .join("\n");
}

function isMutatingTool(name: string): boolean {
    return /(add|accept|block|change|create|delete|disable|disperse|enable|invite|join|leave|lock|remove|reject|review|send|set|share|undo|unblock|update|upload|vote)/.test(name);
}

function loadCredentials(): Credentials {
    const cookiePath = process.env.ZALO_COOKIE_PATH?.trim();
    const cookieRaw = cookiePath ? readFileSync(cookiePath, "utf-8") : readRequiredEnv("ZALO_COOKIE");

    let cookie: unknown;
    try {
        cookie = JSON.parse(cookieRaw);
    } catch (error) {
        throw new Error(`Invalid ZALO_COOKIE JSON: ${error instanceof Error ? error.message : String(error)}`);
    }

    return {
        cookie: cookie as Credentials["cookie"],
        imei: readRequiredEnv("ZALO_IMEI"),
        userAgent: readRequiredEnv("ZALO_USER_AGENT"),
    };
}

function readRequiredEnv(name: string): string {
    const value = process.env[name]?.trim();
    if (!value) throw new Error(`Missing required env: ${name}`);
    return value;
}

function readNumberEnv(name: string, fallback: number): number {
    const raw = process.env[name];
    if (!raw) return fallback;

    const value = Number(raw);
    return Number.isFinite(value) ? value : fallback;
}

function readBooleanEnv(name: string, fallback: boolean): boolean {
    const raw = process.env[name]?.trim().toLowerCase();
    if (!raw) return fallback;
    if (["1", "true", "yes", "on"].includes(raw)) return true;
    if (["0", "false", "no", "off"].includes(raw)) return false;
    return fallback;
}

function readJsonEnv<T>(name: string, fallback: T): T {
    const raw = process.env[name];
    if (!raw) return fallback;

    try {
        return JSON.parse(raw) as T;
    } catch (error) {
        throw new Error(`Invalid JSON in ${name}: ${error instanceof Error ? error.message : String(error)}`);
    }
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
}

async function main(): Promise<void> {
    const creds = loadCredentials();
    const zalo = new Zalo({
        selfListen: false,
        checkUpdate: false,
        logging: false,
    });
    const api = await zalo.login(creds);
    const bot = new ZaloBot(api, creds);

    const shutdown = async (signal: string) => {
        console.log(`[bot] Shutting down on ${signal}`);
        await bot.stop();
        process.exit(0);
    };

    process.on("SIGINT", () => {
        void shutdown("SIGINT");
    });
    process.on("SIGTERM", () => {
        void shutdown("SIGTERM");
    });

    await bot.start();
}

void main().catch((error) => {
    console.error("[bot] Startup failed:", error);
    process.exit(1);
});
