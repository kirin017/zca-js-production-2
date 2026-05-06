import { Hono } from "hono";
import { swaggerUI } from "@hono/swagger-ui";
import { serve } from "@hono/node-server";
import accountsRouter from "./routes/accounts.ts";
import proxyRouter, { API_METHODS } from "./routes/proxy.ts";
import listenRouter from "./routes/listen.ts";
import proxiesRouter from "./routes/proxies.ts";
import { UI_HTML } from "./ui.ts";
import { Zalo } from "../../dist/index.js";
import { addSession, getStoredLogins, buildZaloOptions } from "./sessions.ts";
import { restoreProxies } from "./proxies.ts";
import { loadMethodStatus, saveMethodStatus, type MethodStatusMap } from "./store.ts";

async function restoreSessions() {
    const stored = getStoredLogins();
    for (const s of stored) {
        try {
            const zaloOptions = await buildZaloOptions(s.proxyUrl);
            const zalo = new Zalo(zaloOptions);
            const cookie = Array.isArray(s.cookie) || (s.cookie !== null && typeof s.cookie === "object")
                ? s.cookie
                : [];
            const api = await zalo.login({
                imei: s.imei,
                userAgent: s.userAgent,
                cookie,
                language: s.language,
            });
            const ownId = await api.getOwnId();
            addSession(s.accountId, { api, accountId: s.accountId, ownId: String(ownId), loginAt: new Date(s.loginAt), proxyUrl: s.proxyUrl });
            console.log(`  Restored session: ${s.accountId} (uid=${ownId})`);
        } catch (err) {
            console.warn(`  Failed to restore session "${s.accountId}": ${err instanceof Error ? err.message : String(err)}`);
        }
    }
}

const app = new Hono();

app.route("/accounts", accountsRouter);
app.route("/proxies", proxiesRouter);
app.route("/api", proxyRouter);
app.route("/api", listenRouter);

app.get("/method-status", (c) => c.json({ ok: true, data: loadMethodStatus() }));
app.post("/method-status", async (c) => {
    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON" }, 400); }
    saveMethodStatus(body as MethodStatusMap);
    return c.json({ ok: true });
});

const openApiSpec = {
    openapi: "3.0.0",
    info: {
        title: "ZCA-JS REST API",
        version: "1.0.0",
        description:
            "HTTP wrapper for the ZCA-JS Zalo library. Login an account first, then call any Zalo API method via POST /api/{accountId}/{method}.",
    },
    tags: [
        { name: "Accounts", description: "Manage Zalo account sessions" },
        { name: "API Proxy", description: "Proxy to ZCA-JS API methods" },
    ],
    paths: {
        "/accounts": {
            get: {
                tags: ["Accounts"],
                summary: "List active accounts",
                responses: {
                    "200": { description: "List of logged-in accounts" },
                },
            },
        },
        "/accounts/login": {
            post: {
                tags: ["Accounts"],
                summary: "Login with cookie credentials",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["accountId", "imei", "userAgent", "cookie"],
                                properties: {
                                    accountId: { type: "string", example: "bot1", description: "Your local identifier for this account" },
                                    imei: { type: "string", description: "Device IMEI from credentials.json" },
                                    userAgent: { type: "string", description: "Browser user agent string" },
                                    cookie: { type: "array", items: { type: "object" }, description: "Cookie array from credentials.json" },
                                    language: { type: "string", example: "vi", description: "Language code (default: vi)" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": { description: "Login successful, returns accountId and ownId" },
                    "400": { description: "Validation error" },
                    "409": { description: "Account already logged in" },
                    "500": { description: "Login failed (bad credentials, network error)" },
                },
            },
        },
        "/accounts/login/qr": {
            get: {
                tags: ["Accounts"],
                summary: "Login with QR code (Server-Sent Events)",
                description:
                    "Opens an SSE stream. Events: `qr` (scan QR), `scanned`, `expired`, `declined`, `done` (login complete), `error`.",
                parameters: [
                    {
                        name: "accountId",
                        in: "query",
                        required: true,
                        schema: { type: "string" },
                        example: "bot1",
                    },
                ],
                responses: {
                    "200": { description: "SSE stream of QR login events" },
                },
            },
        },
        "/accounts/{id}": {
            delete: {
                tags: ["Accounts"],
                summary: "Logout / remove account session",
                parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
                responses: {
                    "200": { description: "Session removed" },
                    "404": { description: "Account not found" },
                },
            },
        },
        "/api/{accountId}/{method}": {
            post: {
                tags: ["API Proxy"],
                summary: "Call a ZCA-JS API method",
                description: `Calls \`api.{method}(...args)\` on the specified account session.

**Body format** (pick one):
- \`{ "args": [arg1, arg2, ...] }\` — explicit positional args array *(recommended)*
- A plain object \`{...}\` — passed as a single argument
- An empty body — for zero-arg methods (e.g. \`getOwnId\`, \`fetchAccountInfo\`)

**Available methods:**
\`${API_METHODS.join("`, `")}\``,
                parameters: [
                    { name: "accountId", in: "path", required: true, schema: { type: "string" }, example: "bot1" },
                    { name: "method", in: "path", required: true, schema: { type: "string" }, example: "getOwnId" },
                ],
                requestBody: {
                    required: false,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    args: {
                                        type: "array",
                                        items: {},
                                        description: "Positional arguments to pass to the method",
                                        example: [],
                                    },
                                },
                            },
                            examples: {
                                "No args (getOwnId, fetchAccountInfo, getAllFriends...)": {
                                    value: {},
                                },
                                "sendMessage to user": {
                                    value: {
                                        args: [{ text: "Hello!" }, "uid_here", 0],
                                    },
                                },
                                "sendMessage to group": {
                                    value: {
                                        args: [{ text: "Hello group!" }, "group_id_here", 1],
                                    },
                                },
                                "getGroupInfo": {
                                    value: {
                                        args: ["group_id_here"],
                                    },
                                },
                                "getUserInfo": {
                                    value: {
                                        args: ["uid_here"],
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Method result",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        ok: { type: "boolean" },
                                        data: { description: "Return value of the API method" },
                                    },
                                },
                            },
                        },
                    },
                    "400": { description: "Unknown method or ZaloApiError" },
                    "404": { description: "Account session not found" },
                    "500": { description: "Unexpected server error" },
                },
            },
        },
    },
};

app.get("/openapi.json", (c) => c.json(openApiSpec));
app.get("/docs", swaggerUI({ url: "/openapi.json" }));
app.get("/ui", (c) => c.html(UI_HTML));

app.get("/", (c) =>
    c.json({
        ok: true,
        message: "ZCA-JS REST API Server",
        ui: "/ui",
        docs: "/docs",
        accounts: "/accounts",
    }),
);

const port = parseInt(process.env.PORT ?? "3000", 10);

serve({ fetch: app.fetch, port }, async () => {
    console.log(`ZCA-JS server running at http://localhost:${port}`);
    console.log(`  UI:      http://localhost:${port}/ui`);
    console.log(`  Swagger: http://localhost:${port}/docs`);

    restoreProxies();
    console.log("  Restoring saved sessions...");
    await restoreSessions();
    console.log("  Startup complete.");
});

export { app };
