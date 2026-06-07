#!/usr/bin/env bun
import { Zalo, LoginQRCallbackEventType, type API } from "zca-js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { join } from "path";
import { readFileSync } from "fs";
import {
    callLlmChat,
    deleteLlmKey,
    getLlmConfig,
    getLlmUsageSummary,
    getOpenRouterKeyUsage,
    parseToolArguments,
    resetLlmUsage,
    updateLlmConfig,
    type LlmChatMessage,
    type LlmTool,
} from "../server/src/llm.ts";

const PORT = Number(process.env.PORT ?? 3000);
const MCP_DIST = join(import.meta.dir, "../mcp/dist/index.js");
const PUBLIC_HTML = join(import.meta.dir, "public/index.html");

// ── State ─────────────────────────────────────────────────────────────────────

type AppState = "idle" | "qr_pending" | "logged_in";

let appState: AppState = "idle";
let zaloApi: API | null = null;
let mcpClient: Client | null = null;
let llmTools: LlmTool[] = [];
let savedCreds: { cookie: unknown; imei: string; userAgent: string } | null = null;
let cachedQRImage: string | null = null; // last QR image, sent to late-joining clients

const qrClients = new Set<ReadableStreamDefaultController>();
const eventClients = new Set<ReadableStreamDefaultController>();

const enc = new TextEncoder();
const SSE_HEARTBEAT_MS = 5000;

// ── SSE helpers ───────────────────────────────────────────────────────────────

function send(ctrl: ReadableStreamDefaultController, data: unknown) {
    try { ctrl.enqueue(enc.encode(`data: ${JSON.stringify(data)}\n\n`)); } catch { /* client disconnected */ }
}

function sendHeartbeat(ctrl: ReadableStreamDefaultController) {
    try { ctrl.enqueue(enc.encode(`: ping ${Date.now()}\n\n`)); } catch { /* client disconnected */ }
}

function createSSEStream(
    clients: Set<ReadableStreamDefaultController>,
    onStart?: (ctrl: ReadableStreamDefaultController) => void,
) {
    let streamCtrl: ReadableStreamDefaultController | null = null;
    let heartbeat: ReturnType<typeof setInterval> | null = null;

    return new ReadableStream({
        start(ctrl) {
            streamCtrl = ctrl;
            clients.add(ctrl);
            sendHeartbeat(ctrl);
            heartbeat = setInterval(() => sendHeartbeat(ctrl), SSE_HEARTBEAT_MS);
            onStart?.(ctrl);
        },
        cancel() {
            if (heartbeat) clearInterval(heartbeat);
            if (streamCtrl) clients.delete(streamCtrl);
        },
    });
}

function broadcastQR(data: unknown) {
    for (const c of qrClients) send(c, data);
}

function broadcastEvent(data: unknown) {
    for (const c of eventClients) send(c, data);
}

// ── MCP ───────────────────────────────────────────────────────────────────────

async function startMCP(creds: typeof savedCreds) {
    if (!creds) return;
    if (mcpClient) { try { await mcpClient.close(); } catch { /* ignore */ } mcpClient = null; llmTools = []; }

    const env: Record<string, string> = {};
    for (const [k, v] of Object.entries(process.env)) { if (v !== undefined) env[k] = v; }
    env.ZALO_COOKIE = JSON.stringify(creds.cookie);
    env.ZALO_IMEI = creds.imei;
    env.ZALO_USER_AGENT = creds.userAgent;

    const transport = new StdioClientTransport({ command: "node", args: [MCP_DIST], env });
    const client = new Client({ name: "zca-ui", version: "1.0.0" }, { capabilities: {} });
    await client.connect(transport);

    const { tools } = await client.listTools();
    llmTools = tools.map((t) => ({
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

// ── LLM / Agent loop ─────────────────────────────────────────────────────────

type ChatMessage = LlmChatMessage;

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

    const totalTokens = { prompt: 0, completion: 0 };
    let totalCostCredits = 0;
    const t0 = Date.now();

    yield { type: "start", ts: t0 };

    while (true) {
        const llmResult = await callLlmChat({
            messages: history,
            tools: llmTools,
            source: "standalone-ui",
        });
        const response = llmResult.message;
        const usage = llmResult.usage;
        totalTokens.prompt += usage.promptTokens;
        totalTokens.completion += usage.completionTokens;
        totalCostCredits += usage.costCredits ?? 0;

        history.push(response);

        if (!response.tool_calls?.length) {
            yield {
                type: "done",
                content: response.content,
                tokens: {
                    prompt: totalTokens.prompt,
                    completion: totalTokens.completion,
                    total: totalTokens.prompt + totalTokens.completion,
                },
                costCredits: totalCostCredits,
                provider: llmResult.provider,
                routedProvider: llmResult.routedProvider,
                model: llmResult.model,
                durationMs: Date.now() - t0,
            };
            return;
        }

        yield {
            type: "llm_done",
            tokens: {
                prompt_tokens: usage.promptTokens,
                completion_tokens: usage.completionTokens,
                total_tokens: usage.totalTokens,
                reasoning_tokens: usage.reasoningTokens,
                cached_tokens: usage.cachedTokens,
            },
            costCredits: usage.costCredits,
            provider: llmResult.provider,
            routedProvider: llmResult.routedProvider,
            model: llmResult.model,
            durationMs: llmResult.durationMs,
        };

        for (const tc of response.tool_calls) {
            const { name } = tc.function;
            let args: Record<string, unknown>;
            try {
                args = parseToolArguments(tc.function.arguments);
            } catch (error) {
                args = { _parseError: error instanceof Error ? error.message : String(error) };
            }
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
            history.push({ role: "tool", tool_call_id: tc.id, content: result });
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
            const llm = getLlmConfig();
            return Response.json({
                state: appState,
                toolCount: llmTools.length,
                model: llm.model,
                provider: llm.provider,
                llm,
                hasMcp: !!mcpClient,
            });
        }

        if (pathname === "/api/tools" && req.method === "GET") {
            return Response.json(
                llmTools.map((t) => ({
                    name: t.function.name,
                    description: t.function.description,
                    parameters: t.function.parameters,
                })),
            );
        }

        if (pathname === "/api/llm/config" && req.method === "GET") {
            return Response.json({ ok: true, data: getLlmConfig() });
        }

        if (pathname === "/api/llm/config" && req.method === "PUT") {
            const body = await req.json().catch(() => null);
            if (!body || typeof body !== "object") {
                return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
            }
            return Response.json({ ok: true, data: updateLlmConfig(body as Parameters<typeof updateLlmConfig>[0]) });
        }

        if (pathname === "/api/llm/key" && req.method === "DELETE") {
            const provider = new URL(req.url).searchParams.get("provider");
            return Response.json({ ok: true, data: deleteLlmKey(provider) });
        }

        if (pathname === "/api/llm/usage" && req.method === "GET") {
            const limit = Number(new URL(req.url).searchParams.get("limit") ?? 100);
            return Response.json({ ok: true, data: getLlmUsageSummary(limit) });
        }

        if (pathname === "/api/llm/usage/reset" && req.method === "POST") {
            resetLlmUsage();
            return Response.json({ ok: true, data: getLlmUsageSummary() });
        }

        if (pathname === "/api/llm/openrouter/key" && req.method === "GET") {
            try {
                return Response.json({ ok: true, data: await getOpenRouterKeyUsage() });
            } catch (error) {
                return Response.json({ ok: false, error: error instanceof Error ? error.message : String(error) }, {
                    status: 400,
                });
            }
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
            const stream = createSSEStream(qrClients, (ctrl) => {
                if (appState === "logged_in") {
                    send(ctrl, { type: "ready" });
                } else if (appState === "qr_pending" && cachedQRImage) {
                    // Send cached QR to late joiners
                    send(ctrl, { type: "qr", image: cachedQRImage });
                } else {
                    startQRLogin();
                }
            });
            return new Response(stream, {
                headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
            });
        }

        // Listener events SSE
        if (pathname === "/api/events" && req.method === "GET") {
            const stream = createSSEStream(eventClients);
            return new Response(stream, {
                headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
            });
        }

        // Chat with LLM + MCP tools
        if (pathname === "/api/chat" && req.method === "POST") {
            const { messages } = (await req.json()) as { messages: ChatMessage[] };
            const stream = new ReadableStream({
                async start(ctrl) {
                    const heartbeat = setInterval(() => sendHeartbeat(ctrl), SSE_HEARTBEAT_MS);
                    const emit = (d: unknown) => {
                        try { ctrl.enqueue(enc.encode(`data: ${JSON.stringify(d)}\n\n`)); } catch { /* stream closed */ }
                    };
                    try {
                        for await (const ev of agentLoop(messages)) emit(ev);
                    } catch (e) {
                        emit({ type: "error", error: String(e) });
                    } finally {
                        clearInterval(heartbeat);
                        ctrl.close();
                    }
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
