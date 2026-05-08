#!/usr/bin/env bun
var __await = (this && this.__await) || function (v) { return this instanceof __await ? (this.v = v, this) : new __await(v); }
var __asyncGenerator = (this && this.__asyncGenerator) || function (thisArg, _arguments, generator) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var g = generator.apply(thisArg, _arguments || []), i, q = [];
    return i = {}, verb("next"), verb("throw"), verb("return", awaitReturn), i[Symbol.asyncIterator] = function () { return this; }, i;
    function awaitReturn(f) { return function (v) { return Promise.resolve(v).then(f, reject); }; }
    function verb(n, f) { if (g[n]) { i[n] = function (v) { return new Promise(function (a, b) { q.push([n, v, a, b]) > 1 || resume(n, v); }); }; if (f) i[n] = f(i[n]); } }
    function resume(n, v) { try { step(g[n](v)); } catch (e) { settle(q[0][3], e); } }
    function step(r) { r.value instanceof __await ? Promise.resolve(r.value.v).then(fulfill, reject) : settle(q[0][2], r); }
    function fulfill(value) { resume("next", value); }
    function reject(value) { resume("throw", value); }
    function settle(f, v) { if (f(v), q.shift(), q.length) resume(q[0][0], q[0][1]); }
};
var __asyncValues = (this && this.__asyncValues) || function (o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i);
    function verb(n) { i[n] = o[n] && function (v) { return new Promise(function (resolve, reject) { v = o[n](v), settle(resolve, reject, v.done, v.value); }); }; }
    function settle(resolve, reject, d, v) { Promise.resolve(v).then(function(v) { resolve({ value: v, done: d }); }, reject); }
};
import { Zalo, LoginQRCallbackEventType } from "zca-js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { join } from "path";
import { readFileSync } from "fs";
const OLLAMA_BASE = "https://ollama.com/api";
const OLLAMA_KEY = "2e741e09c13f46b3a02a7e8fc9a53001.gHXQvO2YG_lD9d7WOMLnr5DS";
const MODEL = "deepseek-v4-flash";
const PORT = 3000;
const MCP_DIST = join(import.meta.dir, "../mcp/dist/index.js");
const PUBLIC_HTML = join(import.meta.dir, "public/index.html");
let appState = "idle";
let zaloApi = null;
let mcpClient = null;
let ollamaTools = [];
let savedCreds = null;
let cachedQRImage = null; // last QR image, sent to late-joining clients
const qrClients = new Set();
const eventClients = new Set();
const enc = new TextEncoder();
// ── SSE helpers ───────────────────────────────────────────────────────────────
function send(ctrl, data) {
    try {
        ctrl.enqueue(enc.encode(`data: ${JSON.stringify(data)}\n\n`));
    }
    catch (_a) { }
}
function broadcastQR(data) {
    for (const c of qrClients)
        send(c, data);
}
function broadcastEvent(data) {
    for (const c of eventClients)
        send(c, data);
}
async function startMCP(creds) {
    if (!creds)
        return;
    if (mcpClient) {
        try {
            await mcpClient.close();
        }
        catch (_a) { }
        mcpClient = null;
        ollamaTools = [];
    }
    const env = {};
    for (const [k, v] of Object.entries(process.env)) {
        if (v !== undefined)
            env[k] = v;
    }
    env.ZALO_COOKIE = JSON.stringify(creds.cookie);
    env.ZALO_IMEI = creds.imei;
    env.ZALO_USER_AGENT = creds.userAgent;
    const transport = new StdioClientTransport({ command: "node", args: [MCP_DIST], env });
    const client = new Client({ name: "zca-ui", version: "1.0.0" }, { capabilities: {} });
    await client.connect(transport);
    const { tools } = await client.listTools();
    ollamaTools = tools.map((t) => {
        var _a;
        return ({
            type: "function",
            function: { name: t.name, description: (_a = t.description) !== null && _a !== void 0 ? _a : "", parameters: t.inputSchema },
        });
    });
    mcpClient = client;
    console.log(`[MCP] Connected — ${tools.length} tools`);
}
// ── Listener ──────────────────────────────────────────────────────────────────
const LISTENER_EVENTS = [
    "message", "reaction", "typing", "undo",
    "friend_event", "group_event",
    "seen_messages", "delivered_messages", "old_messages",
    "upload_attachment",
];
function startListener(api) {
    const { listener } = api;
    for (const name of LISTENER_EVENTS) {
        listener.on(name, (data) => {
            let payload;
            try {
                payload = JSON.parse(JSON.stringify(data));
            }
            catch (_a) {
                payload = String(data);
            }
            broadcastEvent({ type: name, data: payload, ts: Date.now() });
        });
    }
    listener.on("connected", () => broadcastEvent({ type: "_connected", ts: Date.now() }));
    listener.on("disconnected", (code, reason) => broadcastEvent({ type: "_disconnected", code, reason, ts: Date.now() }));
    listener.on("error", (err) => broadcastEvent({ type: "_error", error: String(err), ts: Date.now() }));
    listener.start({ retryOnClose: true });
    console.log("[Listener] Started");
}
// ── QR Login ─────────────────────────────────────────────────────────────────
async function startQRLogin() {
    if (appState !== "idle")
        return;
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
                    savedCreds = event.data;
                    break;
            }
        });
        zaloApi = api;
        appState = "logged_in";
        broadcastQR({ type: "ready" });
        startListener(api);
        startMCP(savedCreds).catch(console.error);
    }
    catch (err) {
        console.error("[QR Login]", err);
        broadcastQR({ type: "error", msg: String(err) });
        appState = "idle";
    }
}
async function callOllama(messages) {
    const body = { model: MODEL, messages, stream: false };
    if (ollamaTools.length)
        body.tools = ollamaTools;
    const res = await fetch(`${OLLAMA_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${OLLAMA_KEY}` },
        body: JSON.stringify(body),
    });
    if (!res.ok)
        throw new Error(`Ollama ${res.status}: ${await res.text()}`);
    return (await res.json()).message;
}
function agentLoop(messages) {
    return __asyncGenerator(this, arguments, function* agentLoop_1() {
        var _a;
        const history = [
            {
                role: "system",
                content: "Bạn là trợ lý AI tích hợp Zalo. Trả lời bằng tiếng Việt. Dùng tools khi cần thao tác với Zalo.",
            },
            ...messages,
        ];
        while (true) {
            const response = yield __await(callOllama(history));
            history.push(response);
            if (!((_a = response.tool_calls) === null || _a === void 0 ? void 0 : _a.length)) {
                yield yield __await({ type: "done", content: response.content });
                return yield __await(void 0);
            }
            for (const tc of response.tool_calls) {
                const { name, arguments: args } = tc.function;
                yield yield __await({ type: "tool_call", name, args });
                let result;
                try {
                    if (!mcpClient)
                        throw new Error("MCP chưa kết nối");
                    const r = yield __await(mcpClient.callTool({ name, arguments: args }));
                    result = JSON.stringify(r.content);
                }
                catch (e) {
                    result = JSON.stringify({ error: String(e) });
                }
                yield yield __await({ type: "tool_result", name, result });
                history.push({ role: "tool", content: result });
            }
        }
    });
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
            return Response.json(ollamaTools.map((t) => ({
                name: t.function.name,
                description: t.function.description,
                parameters: t.function.parameters,
            })));
        }
        // QR login SSE — client subscribes here, QR starts automatically
        if (pathname === "/api/qr" && req.method === "GET") {
            const stream = new ReadableStream({
                start(ctrl) {
                    qrClients.add(ctrl);
                    if (appState === "logged_in") {
                        send(ctrl, { type: "ready" });
                    }
                    else if (appState === "qr_pending" && cachedQRImage) {
                        // Send cached QR to late joiners
                        send(ctrl, { type: "qr", image: cachedQRImage });
                    }
                    else {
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
            const { messages } = (await req.json());
            const stream = new ReadableStream({
                async start(ctrl) {
                    var _a, e_1, _b, _c;
                    const emit = (d) => {
                        try {
                            ctrl.enqueue(enc.encode(`data: ${JSON.stringify(d)}\n\n`));
                        }
                        catch (_a) { }
                    };
                    try {
                        try {
                            for (var _d = true, _e = __asyncValues(agentLoop(messages)), _f; _f = await _e.next(), _a = _f.done, !_a; _d = true) {
                                _c = _f.value;
                                _d = false;
                                const ev = _c;
                                emit(ev);
                            }
                        }
                        catch (e_1_1) { e_1 = { error: e_1_1 }; }
                        finally {
                            try {
                                if (!_d && !_a && (_b = _e.return)) await _b.call(_e);
                            }
                            finally { if (e_1) throw e_1.error; }
                        }
                    }
                    catch (e) {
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
