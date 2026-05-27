import "./env.ts";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadSessions } from "./store.ts";
import type { StoredMessageThreadType, StoredSyncedMessage } from "./store.ts";
import { type PaymentToolContext } from "./payos.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ZALO_MCP_DIST = join(__dirname, "../../mcp/dist/index.js");
const PAYOS_MCP_SOURCE = join(__dirname, "../../mcp/src/payos.ts");

const OLLAMA_BASE = "https://ollama.com/api";
const OLLAMA_KEY = "2e741e09c13f46b3a02a7e8fc9a53001.gHXQvO2YG_lD9d7WOMLnr5DS";
export const MODEL = "deepseek-v4-flash";

interface OllamaTool {
    type: "function";
    function: { name: string; description: string; parameters: unknown };
}

interface McpSession {
    client: Client;
    tools: OllamaTool[];
    toolNames: Set<string>;
}

const zaloMcpSessions = new Map<string, McpSession>();
let payosMcpSession: McpSession | null = null;

export function getMcpStatus(): Record<string, { connected: boolean; toolCount: number }> {
    const result: Record<string, { connected: boolean; toolCount: number }> = {};
    for (const [id, s] of zaloMcpSessions) {
        result[id] = { connected: true, toolCount: s.tools.length };
    }
    return result;
}

export function getPayosMcpStatus(): { connected: boolean; toolCount: number } {
    return {
        connected: !!payosMcpSession,
        toolCount: payosMcpSession?.tools.length ?? 0,
    };
}

export function getPayosMcpTools(): { name: string; description: string; parameters: unknown }[] {
    return payosMcpSession?.tools.map((t) => ({
        name: t.function.name,
        description: t.function.description,
        parameters: t.function.parameters,
    })) ?? [];
}

export function getMcpTools(accountId: string): { name: string; description: string; parameters: unknown }[] | null {
    const session = zaloMcpSessions.get(accountId);
    if (!session) return null;
    return session.tools.map((t) => ({
        name: t.function.name,
        description: t.function.description,
        parameters: t.function.parameters,
    }));
}

export function getChatToolStatus(accountId?: string): Record<string, { connected: boolean; toolCount: number }> | { connected: boolean; toolCount: number } {
    const mcpStatus = getMcpStatus();
    const payosCount = payosMcpSession?.tools.length ?? 0;

    const serialize = (id: string) => ({
        connected: !!mcpStatus[id] || payosCount > 0,
        toolCount: (mcpStatus[id]?.toolCount ?? 0) + payosCount,
    });

    if (accountId) return serialize(accountId);

    const accounts = new Set([...Object.keys(mcpStatus), ...loadSessions().map((session) => session.accountId)]);
    return Object.fromEntries(Array.from(accounts).map((id) => [id, serialize(id)]));
}

export function getChatTools(accountId: string): { name: string; description: string; parameters: unknown }[] {
    const remoteTools = getMcpTools(accountId) ?? [];
    const payosTools = payosMcpSession?.tools.map((tool) => ({
        name: tool.function.name,
        description: tool.function.description,
        parameters: tool.function.parameters,
    })) ?? [];

    return [...remoteTools, ...payosTools];
}

export async function connectMcp(accountId: string): Promise<number> {
    return await connectZaloMcp(accountId);
}

async function connectZaloMcp(accountId: string): Promise<number> {
    const existing = zaloMcpSessions.get(accountId);
    if (existing) return existing.tools.length;

    const stored = loadSessions().find((s) => s.accountId === accountId);
    if (!stored) throw new Error(`Account "${accountId}" not found. Login first via POST /accounts/login`);

    const env: Record<string, string> = {};
    for (const [k, v] of Object.entries(process.env)) {
        if (v !== undefined) env[k] = v;
    }
    env.ZALO_COOKIE = JSON.stringify(stored.cookie);
    env.ZALO_IMEI = stored.imei;
    env.ZALO_USER_AGENT = stored.userAgent;

    const transport = new StdioClientTransport({ command: "node", args: [ZALO_MCP_DIST], env });
    const client = new Client({ name: "zca-server-ui", version: "1.0.0" }, { capabilities: {} });
    await client.connect(transport);

    const { tools } = await client.listTools();
    const ollamaTools: OllamaTool[] = tools.map((t) => ({
        type: "function",
        function: { name: t.name, description: t.description ?? "", parameters: t.inputSchema },
    }));

    zaloMcpSessions.set(accountId, { client, tools: ollamaTools, toolNames: new Set(tools.map((tool) => tool.name)) });
    console.log(`[MCP:Zalo] Connected for "${accountId}" — ${tools.length} tools`);
    return tools.length;
}

export async function connectPayosMcp(): Promise<number> {
    if (payosMcpSession) return payosMcpSession.tools.length;

    const env: Record<string, string> = {};
    for (const [k, v] of Object.entries(process.env)) {
        if (v !== undefined) env[k] = v;
    }

    const transport = new StdioClientTransport({
        command: "node",
        args: ["--experimental-strip-types", PAYOS_MCP_SOURCE],
        env,
    });
    const client = new Client({ name: "zca-server-payos-ui", version: "1.0.0" }, { capabilities: {} });
    await client.connect(transport);

    const { tools } = await client.listTools();
    const ollamaTools: OllamaTool[] = tools.map((t) => ({
        type: "function",
        function: { name: t.name, description: t.description ?? "", parameters: t.inputSchema },
    }));

    payosMcpSession = { client, tools: ollamaTools, toolNames: new Set(tools.map((tool) => tool.name)) };
    console.log(`[MCP:PayOS] Connected — ${tools.length} tools`);
    return tools.length;
}

export async function disconnectMcp(accountId: string): Promise<void> {
    const s = zaloMcpSessions.get(accountId);
    if (!s) return;
    try { await s.client.close(); } catch { /* ignore */ }
    zaloMcpSessions.delete(accountId);
    console.log(`[MCP:Zalo] Disconnected for "${accountId}"`);
}

export async function disconnectPayosMcp(): Promise<void> {
    if (!payosMcpSession) return;
    try { await payosMcpSession.client.close(); } catch { /* ignore */ }
    payosMcpSession = null;
    console.log("[MCP:PayOS] Disconnected");
}

export async function callMcpTool(accountId: string, name: string, args: Record<string, unknown> = {}): Promise<unknown> {
    const session = zaloMcpSessions.get(accountId);
    if (!session) throw new Error("MCP chưa kết nối cho account này.");

    const result = await session.client.callTool({ name, arguments: args });
    const firstText = result.content.find((item) => item.type === "text");
    const text = firstText && "text" in firstText ? firstText.text : "";

    if (result.isError) {
        throw new Error(text || `MCP tool "${name}" failed`);
    }

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

export interface ChatMessage {
    role: "system" | "user" | "assistant" | "tool";
    content: string;
    tool_calls?: { function: { name: string; arguments: Record<string, unknown> } }[];
}

export interface AgentLoopContext {
    payment?: PaymentToolContext;
}

export interface ConversationReplySuggestionInput {
    accountId: string;
    threadId: string;
    threadType: StoredMessageThreadType;
    messages: StoredSyncedMessage[];
    instruction?: string;
}

function parseFiniteDate(value: string | undefined): number | undefined {
    if (!value) return undefined;
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : undefined;
}

function getMessageTimeValue(message: StoredSyncedMessage): number {
    const timestamp = Number(message.timestamp);
    return parseFiniteDate(message.sent_at)
        ?? (Number.isFinite(timestamp) ? timestamp : undefined)
        ?? parseFiniteDate(message.synced_at)
        ?? 0;
}

async function callOllama(
    messages: ChatMessage[],
    tools: OllamaTool[],
): Promise<{ message: ChatMessage; usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number } }> {
    const body: Record<string, unknown> = { model: MODEL, messages, stream: false };
    if (tools.length) body.tools = tools;

    const res = await fetch(`${OLLAMA_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${OLLAMA_KEY}` },
        body: JSON.stringify(body),
    });

    if (!res.ok) throw new Error(`Ollama ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as {
        message: ChatMessage;
        eval_count?: number;
        prompt_eval_count?: number;
        total_duration?: number;
    };
    const usage = {
        prompt_tokens: json.prompt_eval_count ?? 0,
        completion_tokens: json.eval_count ?? 0,
        total_tokens: (json.prompt_eval_count ?? 0) + (json.eval_count ?? 0),
    };
    return { message: json.message, usage };
}

export async function suggestConversationReply(input: ConversationReplySuggestionInput): Promise<string> {
    const recentMessages = input.messages
        .slice()
        .sort((left, right) => getMessageTimeValue(left) - getMessageTimeValue(right))
        .slice(-20);
    const transcript = recentMessages
        .map((message) => {
            const speaker = message.direction === "outbound" ? "Shop" : (message.sender_name ?? message.sender_id ?? "Khach");
            const text = message.message_text?.trim() || "[Tin nhan khong co noi dung text]";
            return `${speaker}: ${text}`;
        })
        .join("\n");
    const instruction = input.instruction?.trim();
    const prompt = [
        "Hay goi y mot cau tra loi ngan gon bang tieng Viet cho nhan vien cham soc khach hang Zalo.",
        "Giu gioi dieu lich su, tu nhien, ro y. Khong tu gui tin nhan Zalo.",
        instruction ? `Yeu cau bo sung: ${instruction}` : undefined,
        `Loai hoi thoai: ${input.threadType}. Account: ${input.accountId}. Thread: ${input.threadId}.`,
        "Noi dung gan day:",
        transcript || "(Chua co tin nhan)",
        "Chi tra ve phan noi dung tin nhan de nhan vien co the gui.",
    ]
        .filter(Boolean)
        .join("\n");
    const { message } = await callOllama([{ role: "user", content: prompt }], []);
    return message.content.trim();
}

export async function* agentLoop(
    accountId: string,
    messages: ChatMessage[],
    context: AgentLoopContext = {},
): AsyncGenerator<{ type: string; [k: string]: unknown }> {
    try {
        await connectPayosMcp();
    } catch {
        // keep chat running even if payOS MCP bootstrap fails
    }

    const zaloSession = zaloMcpSessions.get(accountId);
    const payosSession = payosMcpSession;
    const tools = [...(zaloSession?.tools ?? []), ...(payosSession?.tools ?? [])];

    const history: ChatMessage[] = [
        {
            role: "system",
            content:
                "Bạn là trợ lý AI tích hợp Zalo. Trả lời bằng tiếng Việt. Dùng tools khi cần thao tác với Zalo. "
                + "Neu nguoi dung muon tao QR thanh toan, gui link thanh toan, hoac kiem tra da nhan tien chua, hay dung cac tool payOS.",
        },
        ...messages,
    ];

    const totalTokens = { prompt: 0, completion: 0 };
    const t0 = Date.now();

    yield { type: "start", ts: t0 };

    while (true) {
        const callStart = Date.now();
        const { message: response, usage } = await callOllama(history, tools);
        const callMs = Date.now() - callStart;

        totalTokens.prompt += usage.prompt_tokens;
        totalTokens.completion += usage.completion_tokens;

        history.push(response);

        if (!response.tool_calls?.length) {
            yield {
                type: "done",
                content: response.content,
                tokens: { prompt: totalTokens.prompt, completion: totalTokens.completion, total: totalTokens.prompt + totalTokens.completion },
                durationMs: Date.now() - t0,
            };
            return;
        }

        yield {
            type: "llm_done",
            tokens: usage,
            durationMs: callMs,
        };

        for (const tc of response.tool_calls) {
            const { name, arguments: args } = tc.function;
            const toolStart = Date.now();
            yield { type: "tool_call", name, args };

            let result: string;
            try {
                if (payosSession?.toolNames.has(name)) {
                    const r = await payosSession.client.callTool({
                        name,
                        arguments: mergePayosToolArgs(args, context.payment),
                    });
                    result = JSON.stringify(r.content);
                } else {
                    if (!zaloSession) throw new Error("MCP Zalo chưa kết nối cho account này. Vào tab MCP để kết nối.");
                    const r = await zaloSession.client.callTool({ name, arguments: args });
                    result = JSON.stringify(r.content);
                }
            } catch (e) {
                result = JSON.stringify({ error: String(e) });
            }
            const toolMs = Date.now() - toolStart;

            yield { type: "tool_result", name, result, durationMs: toolMs };
            history.push({ role: "tool", content: result });
        }
    }
}

function mergePayosToolArgs(args: Record<string, unknown>, context?: PaymentToolContext): Record<string, unknown> {
    if (!context) return args;

    return {
        ...args,
        account_id: args.account_id ?? context.accountId,
        thread_id: args.thread_id ?? context.threadId,
        thread_type: args.thread_type ?? context.threadType,
        customer_id: args.customer_id ?? context.customerId,
        customer_name: args.customer_name ?? context.customerName,
    };
}
