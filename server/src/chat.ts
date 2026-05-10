import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadSessions } from "./store.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MCP_DIST = join(__dirname, "../../mcp/dist/index.js");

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
}

const mcpSessions = new Map<string, McpSession>();

export function getMcpStatus(): Record<string, { connected: boolean; toolCount: number }> {
    const result: Record<string, { connected: boolean; toolCount: number }> = {};
    for (const [id, s] of mcpSessions) {
        result[id] = { connected: true, toolCount: s.tools.length };
    }
    return result;
}

export function getMcpTools(accountId: string): { name: string; description: string; parameters: unknown }[] | null {
    const session = mcpSessions.get(accountId);
    if (!session) return null;
    return session.tools.map((t) => ({
        name: t.function.name,
        description: t.function.description,
        parameters: t.function.parameters,
    }));
}

export async function connectMcp(accountId: string): Promise<number> {
    const existing = mcpSessions.get(accountId);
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

    const transport = new StdioClientTransport({ command: "node", args: [MCP_DIST], env });
    const client = new Client({ name: "zca-server-ui", version: "1.0.0" }, { capabilities: {} });
    await client.connect(transport);

    const { tools } = await client.listTools();
    const ollamaTools: OllamaTool[] = tools.map((t) => ({
        type: "function",
        function: { name: t.name, description: t.description ?? "", parameters: t.inputSchema },
    }));

    mcpSessions.set(accountId, { client, tools: ollamaTools });
    console.log(`[MCP] Connected for "${accountId}" — ${tools.length} tools`);
    return tools.length;
}

export async function disconnectMcp(accountId: string): Promise<void> {
    const s = mcpSessions.get(accountId);
    if (!s) return;
    try { await s.client.close(); } catch { /* ignore */ }
    mcpSessions.delete(accountId);
    console.log(`[MCP] Disconnected for "${accountId}"`);
}

export async function callMcpTool(accountId: string, name: string, args: Record<string, unknown> = {}): Promise<unknown> {
    const session = mcpSessions.get(accountId);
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

export async function* agentLoop(
    accountId: string,
    messages: ChatMessage[],
): AsyncGenerator<{ type: string; [k: string]: unknown }> {
    const session = mcpSessions.get(accountId);
    const tools = session?.tools ?? [];

    const history: ChatMessage[] = [
        {
            role: "system",
            content:
                "Bạn là trợ lý AI tích hợp Zalo. Trả lời bằng tiếng Việt. Dùng tools khi cần thao tác với Zalo.",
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
                if (!session) throw new Error("MCP chưa kết nối cho account này. Vào tab MCP để kết nối.");
                const r = await session.client.callTool({ name, arguments: args });
                result = JSON.stringify(r.content);
            } catch (e) {
                result = JSON.stringify({ error: String(e) });
            }
            const toolMs = Date.now() - toolStart;

            yield { type: "tool_result", name, result, durationMs: toolMs };
            history.push({ role: "tool", content: result });
        }
    }
}
