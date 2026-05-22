#!/usr/bin/env bun
import { Zalo, LoginQRCallbackEventType, type API } from "zca-js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { join } from "path";
import { readFileSync } from "fs";

const OLLAMA_BASE = "https://ollama.com/api";
const OLLAMA_KEY = "2e741e09c13f46b3a02a7e8fc9a53001.gHXQvO2YG_lD9d7WOMLnr5DS";
const MODEL = "deepseek-v4-flash";
const PORT = Number(process.env.PORT ?? 3000);
const MCP_DIST = join(import.meta.dir, "../mcp/dist/index.js");
const PUBLIC_HTML = join(import.meta.dir, "public/index.html");

// ── State ─────────────────────────────────────────────────────────────────────

type AppState = "idle" | "qr_pending" | "logged_in";

let appState: AppState = "idle";
let zaloApi: API | null = null;
let mcpClient: Client | null = null;
let ollamaTools: OllamaTool[] = [];
let savedCreds: { cookie: unknown; imei: string; userAgent: string } | null = null;
let cachedQRImage: string | null = null; // last QR image, sent to late-joining clients

const qrClients = new Set<ReadableStreamDefaultController>();
const eventClients = new Set<ReadableStreamDefaultController>();

const enc = new TextEncoder();

// ── SSE helpers ───────────────────────────────────────────────────────────────

function send(ctrl: ReadableStreamDefaultController, data: unknown) {
    try { ctrl.enqueue(enc.encode(`data: ${JSON.stringify(data)}\n\n`)); } catch { /* client disconnected */ }
}

function broadcastQR(data: unknown) {
    for (const c of qrClients) send(c, data);
}

function broadcastEvent(data: unknown) {
    for (const c of eventClients) send(c, data);
}

// ── MCP ───────────────────────────────────────────────────────────────────────

interface OllamaTool {
    type: "function";
    function: { name: string; description: string; parameters: unknown };
}

async function startMCP(creds: typeof savedCreds) {
    if (!creds) return;
    if (mcpClient) { try { await mcpClient.close(); } catch { /* ignore */ } mcpClient = null; ollamaTools = []; }

    const env: Record<string, string> = {};
    for (const [k, v] of Object.entries(process.env)) { if (v !== undefined) env[k] = v; }
    env.ZALO_COOKIE = JSON.stringify(creds.cookie);
    env.ZALO_IMEI = creds.imei;
    env.ZALO_USER_AGENT = creds.userAgent;

    const transport = new StdioClientTransport({ command: "node", args: [MCP_DIST], env });
    const client = new Client({ name: "zca-ui", version: "1.0.0" }, { capabilities: {} });
    await client.connect(transport);

    const { tools } = await client.listTools();
    ollamaTools = tools.map((t) => ({
        type: "function",
        function: { name: t.name, description: t.description ?? "", parameters: t.inputSchema },
    }));
    mcpClient = client;
    console.log(`[MCP] Connected — ${tools.length} tools`);
}

// ── Listener ──────────────────────────────────────────────────────────────────

const LISTENER_EVENTS = [
    "message", "reaction", "typing", "undo",
    "friend_event", "group_event",
    "seen_messages", "delivered_messages", "old_messages",
    "upload_attachment",
] as const;

function startListener(api: API) {
    const { listener } = api;

    for (const name of LISTENER_EVENTS) {
        listener.on(name as never, (data: unknown) => {
            let payload: unknown;
            try { payload = JSON.parse(JSON.stringify(data)); } catch { payload = String(data); }
            broadcastEvent({ type: name, data: payload, ts: Date.now() });
        });
    }

    listener.on("connected", () => broadcastEvent({ type: "_connected", ts: Date.now() }));
    listener.on("disconnected", (code, reason) =>
        broadcastEvent({ type: "_disconnected", code, reason, ts: Date.now() })
    );
    listener.on("error", (err) =>
        broadcastEvent({ type: "_error", error: String(err), ts: Date.now() })
    );

    listener.start({ retryOnClose: true });
    console.log("[Listener] Started");
}

// ── QR Login ─────────────────────────────────────────────────────────────────

async function startQRLogin() {
    if (appState !== "idle") return;
    appState = "qr_pending";
    cachedQRImage = null;

    const zalo = new Zalo({ selfListen: true, checkUpdate: false, logging: false });

    try {
        const api = await zalo.loginQR({}, (event) => {
            switch (event.type) {
                case LoginQRCallbackEventType.QRCodeGenerated: {
                    const image = `data:image/png;base64,${event.data.image}`;
                    cachedQRImage = image;
                    broadcastQR({ type: "qr", image });
                    break;
                }
                case LoginQRCallbackEventType.QRCodeExpired:
                    cachedQRImage = null;
                    broadcastQR({ type: "expired" });
                    break;
                case LoginQRCallbackEventType.QRCodeScanned:
                    broadcastQR({
                        type: "scanned",
                        name: event.data.display_name,
                        avatar: event.data.avatar,
                    });
                    break;
                case LoginQRCallbackEventType.QRCodeDeclined:
                    broadcastQR({ type: "declined" });
                    appState = "idle";
                    break;
                case LoginQRCallbackEventType.GotLoginInfo:
                    savedCreds = event.data as typeof savedCreds;
                    break;
            }
        });

        zaloApi = api;
        appState = "logged_in";
        broadcastQR({ type: "ready" });

        startListener(api);
        startMCP(savedCreds).catch(console.error);
    } catch (err) {
        console.error("[QR Login]", err);
        broadcastQR({ type: "error", msg: String(err) });
        appState = "idle";
    }
}

// ── Ollama / Agent loop ───────────────────────────────────────────────────────

interface ChatMessage {
    role: "system" | "user" | "assistant" | "tool";
    content: string;
    tool_calls?: { function: { name: string; arguments: Record<string, unknown> } }[];
}

async function callOllama(messages: ChatMessage[]): Promise<ChatMessage> {
    const body: Record<string, unknown> = { model: MODEL, messages, stream: false };
    if (ollamaTools.length) body.tools = ollamaTools;

    const res = await fetch(`${OLLAMA_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${OLLAMA_KEY}` },
        body: JSON.stringify(body),
    });

    if (!res.ok) throw new Error(`Ollama ${res.status}: ${await res.text()}`);
    return ((await res.json()) as { message: ChatMessage }).message;
}

async function* agentLoop(
    messages: ChatMessage[],
): AsyncGenerator<{ type: string; [k: string]: unknown }> {
    const history: ChatMessage[] = [
        {
            role: "system",
            content:
                "Bạn là trợ lý AI tích hợp Zalo. Trả lời bằng tiếng Việt. Dùng tools khi cần thao tác với Zalo.",
        },
        ...messages,
    ];

    while (true) {
        const response = await callOllama(history);
        history.push(response);

        if (!response.tool_calls?.length) {
            yield { type: "done", content: response.content };
            return;
        }

        for (const tc of response.tool_calls) {
            const { name, arguments: args } = tc.function;
            yield { type: "tool_call", name, args };

            let result: string;
            try {
                if (!mcpClient) throw new Error("MCP chưa kết nối");
                const r = await mcpClient.callTool({ name, arguments: args });
                result = JSON.stringify(r.content);
            } catch (e) {
                result = JSON.stringify({ error: String(e) });
            }

            yield { type: "tool_result", name, result };
            history.push({ role: "tool", content: result });
        }
    }
}

// ── HTTP Server ───────────────────────────────────────────────────────────────

Bun.serve({
    port: PORT,
    async fetch(req) {
        const { pathname } = new URL(req.url);

        if (pathname === "/" || pathname === "/index.html") {
            return new Response(readFileSync(PUBLIC_HTML, "utf-8"), {
                headers: { "Content-Type": "text/html; charset=utf-8" },
            });
        }

        if (pathname === "/api/status" && req.method === "GET") {
            return Response.json({
                state: appState,
                toolCount: ollamaTools.length,
                model: MODEL,
                hasMcp: !!mcpClient,
            });
        }

        if (pathname === "/api/tools" && req.method === "GET") {
            return Response.json(
                ollamaTools.map((t) => ({
                    name: t.function.name,
                    description: t.function.description,
                    parameters: t.function.parameters,
                })),
            );
        }

        if (pathname === "/api/recent-messages" && req.method === "POST") {
            if (!zaloApi) {
                return Response.json({ error: "Chưa đăng nhập Zalo" }, { status: 401 });
            }

            const body = (await req.json().catch(() => ({}))) as {
                threadIdLocalMsgId?: Record<string, string | number>;
            };
            const data = await zaloApi.getRecentMessages(body.threadIdLocalMsgId ?? {});

            return Response.json({
                lastActionId: data.lastActionId,
                lastActionIdOther: data.lastActionIdOther,
                more: data.more,
                counts: {
                    msgs: data.msgs.length,
                    groupMsgs: data.groupMsgs.length,
                    pageMsgs: data.pageMsgs.length,
                    clearUnreads: data.clearUnreads.length,
                },
                msgs: data.msgs,
                groupMsgs: data.groupMsgs,
                pageMsgs: data.pageMsgs,
                clearUnreads: data.clearUnreads,
            });
        }

        // QR login SSE — client subscribes here, QR starts automatically
        if (pathname === "/api/qr" && req.method === "GET") {
            const stream = new ReadableStream({
                start(ctrl) {
                    qrClients.add(ctrl);
                    if (appState === "logged_in") {
                        send(ctrl, { type: "ready" });
                    } else if (appState === "qr_pending" && cachedQRImage) {
                        // Send cached QR to late joiners
                        send(ctrl, { type: "qr", image: cachedQRImage });
                    } else {
                        startQRLogin();
                    }
                },
                cancel(ctrl) { qrClients.delete(ctrl); },
            });
            return new Response(stream, {
                headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
            });
        }

        // Listener events SSE
        if (pathname === "/api/events" && req.method === "GET") {
            const stream = new ReadableStream({
                start(ctrl) { eventClients.add(ctrl); },
                cancel(ctrl) { eventClients.delete(ctrl); },
            });
            return new Response(stream, {
                headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
            });
        }

        // Chat with LLM + MCP tools
        if (pathname === "/api/chat" && req.method === "POST") {
            const { messages } = (await req.json()) as { messages: ChatMessage[] };
            const stream = new ReadableStream({
                async start(ctrl) {
                    const emit = (d: unknown) => {
                        try { ctrl.enqueue(enc.encode(`data: ${JSON.stringify(d)}\n\n`)); } catch { /* stream closed */ }
                    };
                    try {
                        for await (const ev of agentLoop(messages)) emit(ev);
                    } catch (e) {
                        emit({ type: "error", error: String(e) });
                    }
                    ctrl.close();
                },
            });
            return new Response(stream, {
                headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
            });
        }

        return new Response("Not found", { status: 404 });
    },
});

console.log(`[UI] http://localhost:${PORT}`);
