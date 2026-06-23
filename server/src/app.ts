import "./env.ts";
import { Hono } from "hono";
import { swaggerUI } from "@hono/swagger-ui";
import { serveStatic } from "@hono/node-server/serve-static";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import accountsRouter from "./routes/accounts.ts";
import proxyRouter, { API_METHODS } from "./routes/proxy.ts";
import listenRouter from "./routes/listen.ts";
import proxiesRouter from "./routes/proxies.ts";
import accountManagerRouter from "./routes/account-manager.ts";
import messagesRouter from "./routes/messages.ts";
import payosRouter from "./routes/payos.ts";
import phase1Router from "./routes/zalo-phase1.ts";
import contentReviewRouter from "./routes/content-review.ts";
import toolDatasetsRouter from "./routes/tool-datasets.ts";
import { UI_HTML } from "./ui.ts";
import {
    getChatToolStatus,
    getChatTools,
    getMcpStatus,
    getMcpTools,
    getPayosMcpStatus,
    getPayosMcpTools,
    connectMcp,
    connectPayosMcp,
    disconnectMcp,
    disconnectPayosMcp,
    agentLoop,
    type ChatMessage,
} from "./chat.ts";
import { streamSSE } from "hono/streaming";
import { Zalo } from "../../dist/index.js";
import { addSession, getStoredLogins, buildZaloOptions, resolveSessionIdentity } from "./sessions.ts";
import { restoreProxies } from "./proxies.ts";
import { loadMethodStatus, saveMethodStatus, type MethodStatusMap } from "./store.ts";
import {
    deleteLlmKey,
    getLlmConfig,
    getLlmUsageSummary,
    getOpenRouterKeyUsage,
    resetLlmUsage,
    updateLlmConfig,
} from "./llm.ts";
import { getHealthSummary, getReadinessSummary } from "./health.ts";
import { getRuntimeMode, matchStatefulRoute } from "./deployment.ts";
import { recordAudit } from "./audit.ts";

const AUDIT_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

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
            const { ownId, displayName } = await resolveSessionIdentity(api);
            addSession(s.accountId, {
                api,
                accountId: s.accountId,
                displayName: s.displayName || displayName,
                ownId,
                ip: s.ip,
                loginAt: new Date(s.loginAt),
                proxyUrl: s.proxyUrl,
            });
            console.log(`  Restored session: ${s.accountId} (uid=${ownId})`);
        } catch (err) {
            console.warn(`  Failed to restore session "${s.accountId}": ${err instanceof Error ? err.message : String(err)}`);
            console.warn(`  Keeping stored session "${s.accountId}" so it can be retried or refreshed by QR login.`);
        }
    }
}

export async function restoreRuntimeState() {
    restoreProxies();
    console.log("  Restoring saved sessions...");
    await restoreSessions();
    console.log("  Startup complete.");
}

const app = new Hono();

app.use("*", async (c, next) => {
    if (!AUDIT_METHODS.has(c.req.method.toUpperCase())) {
        await next();
        return;
    }

    const startedAt = Date.now();
    const requestId = c.req.header("x-request-id") ?? randomUUID();
    c.header("x-request-id", requestId);

    await next();

    try {
        recordAudit({
            requestId,
            method: c.req.method,
            path: c.req.path,
            status: c.res.status,
            durationMs: Date.now() - startedAt,
            accountId: c.req.param("accountId") || c.req.param("id") || undefined,
        });
    } catch (error) {
        console.warn(`  Failed to write audit log: ${error instanceof Error ? error.message : String(error)}`);
    }
});

app.use("*", async (c, next) => {
    if (getRuntimeMode() !== "serverless") {
        await next();
        return;
    }

    const statefulRoute = matchStatefulRoute(c.req.method, c.req.path);
    if (!statefulRoute) {
        await next();
        return;
    }

    return c.json(
        {
            ok: false,
            error: "Route unavailable in serverless runtime",
            reason: statefulRoute.reason,
            runtimeMode: "serverless",
        },
        503,
    );
});

app.route("/accounts", accountsRouter);
app.route("/proxies", proxiesRouter);
app.route("/api", proxyRouter);
app.route("/api", listenRouter);
app.route("/ui/accounts/manage", accountManagerRouter);
app.route("/messages", messagesRouter);
app.route("/content-review", contentReviewRouter);
app.route("/payos", payosRouter);
app.route("/phase1", phase1Router);
app.route("/ui/tools/datasets", toolDatasetsRouter);

app.get("/method-status", (c) => c.json({ ok: true, data: loadMethodStatus() }));
app.post("/method-status", async (c) => {
    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON" }, 400); }
    saveMethodStatus(body as MethodStatusMap);
    return c.json({ ok: true });
});

const uiNextDistRoot = existsSync("ui-next/dist/index.html") ? "ui-next/dist" : "../ui-next/dist";
const uiNextIndex = serveStatic({ root: uiNextDistRoot, path: "index.html" });
const uiNextAssets = serveStatic({
    root: uiNextDistRoot,
    rewriteRequestPath: (path) => path.replace(/^\/ui-next\/?/, "") || "index.html",
});

app.use("/ui-next/assets/*", uiNextAssets);
app.get("/ui-next", uiNextIndex);
app.get("/ui-next/*", async (c, next) => {
    if (c.req.path.startsWith("/ui-next/assets/")) {
        await next();
        return;
    }
    return uiNextIndex(c, next);
});

// ─── Shared helpers ─────────────────────────────────────────────────────────

const accountIdParam = { name: "accountId", in: "path" as const, required: true, schema: { type: "string" }, example: "bot1", description: "Account session ID (set at login)" };

function proxyOk(dataDesc: string) {
    return {
        "200": {
            description: "Success",
            content: {
                "application/json": {
                    schema: {
                        type: "object",
                        properties: {
                            ok: { type: "boolean", example: true },
                            data: { description: dataDesc },
                        },
                    },
                },
            },
        },
        "400": { description: "ZaloApiError (bad args, permission denied, etc.)" },
        "404": { description: "Account session not found — login first" },
        "500": { description: "Unexpected server error" },
    };
}

function argsBody(argsSchema: object, example: unknown) {
    return {
        required: false,
        content: {
            "application/json": {
                schema: { type: "object", properties: { args: { type: "array", items: {}, ...argsSchema } } },
                example: { args: example },
            },
        },
    };
}

const openApiSpec = {
    openapi: "3.0.0",
    info: {
        title: "ZCA-JS REST API",
        version: "1.0.0",
        description: `HTTP proxy cho ZCA-JS — unofficial Zalo Web API.

**Quy trình sử dụng:**
1. Đăng nhập tài khoản qua \`POST /accounts/login\` hoặc \`GET /accounts/login/qr\`
2. Lấy \`accountId\` từ response
3. Gọi bất kỳ method nào qua \`POST /api/{accountId}/{method}\`

**Body format cho API methods:**
\`\`\`json
{ "args": [arg1, arg2, ...] }
\`\`\`
Với method không cần args: body rỗng hoặc \`{}\`

**Sprint readiness:**
| Sprint | Module | Trạng thái |
|--------|--------|-----------|
| S1 | Account & Session | ✅ Sẵn sàng |
| S1 | Module A — Growth (Friends) | ✅ Sẵn sàng |
| S1 | Module A — Growth (Groups) | ✅ Sẵn sàng |
| S2 | Module B — Sales (Messaging, Catalog, AutoReply) | 🔲 Cần test |
| S3 | Module D — AI Bridge (Typing, Seen) | 🔲 Cần test |
| S4 | Module C — Engagement | 🔲 Cần test |`,
    },
    tags: [
        { name: "🔑 Session", description: "Quản lý đăng nhập / đăng xuất tài khoản Zalo" },
        { name: "📡 Listener", description: "Real-time events qua Server-Sent Events (SSE)" },
        { name: "📦 S1 — Account & Session", description: "fetchAccountInfo, getOwnId, keepAlive, getCookie, getContext, getQR" },
        { name: "📦 S1 — Module A: Friends", description: "getAllFriends, findUser, getUserInfo, sendFriendRequest, acceptFriendRequest" },
        { name: "📦 S1 — Module A: Groups", description: "getAllGroups, getGroupInfo, getGroupMembersInfo, joinGroupLink, getGroupLinkInfo, addUserToGroup, inviteUserToGroups" },
        { name: "📦 S2 — Module B: Messaging", description: "sendMessage, sendLink, uploadAttachment, sendTypingEvent, sendSeenEvent" },
        { name: "📦 S2 — Module B: Catalog", description: "createCatalog, createProductCatalog, getCatalogList, getProductCatalogList, uploadProductPhoto" },
        { name: "📦 S2 — Module B: Sales Tools", description: "createAutoReply, addQuickMessage, getLabels, updateLabels, createNote, createReminder" },
        { name: "🔧 All Methods", description: `Generic proxy — tất cả ${API_METHODS.length} methods: \`${API_METHODS.join("`, `")}\`` },
    ],
    paths: {
        // ── Session management ────────────────────────────────────────────────
        "/accounts": {
            get: {
                tags: ["🔑 Session"],
                summary: "Danh sách tài khoản đang hoạt động",
                responses: {
                    "200": {
                        description: "Array of active sessions",
                        content: {
                            "application/json": {
                                example: { ok: true, data: [{ accountId: "1234567890", displayName: "Phương Anh", ownId: "1234567890", loginAt: "2026-05-06T10:00:00Z" }] },
                            },
                        },
                    },
                },
            },
        },
        "/accounts/login": {
            post: {
                tags: ["🔑 Session"],
                summary: "Đăng nhập bằng cookie (credentials.json)",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["accountId", "imei", "userAgent", "cookie"],
                                properties: {
                                    accountId: { type: "string", example: "bot1", description: "Tên định danh local (tự đặt)" },
                                    imei: { type: "string", description: "IMEI từ credentials.json" },
                                    userAgent: { type: "string", description: "User-Agent từ credentials.json" },
                                    cookie: { type: "array", items: { type: "object" }, description: "Cookie array từ credentials.json" },
                                    language: { type: "string", example: "vi", description: "Ngôn ngữ (mặc định: vi)" },
                                    proxyUrl: { type: "string", example: "http://user:pass@host:port", description: "HTTPS proxy (tùy chọn)" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    "200": { description: "Đăng nhập thành công", content: { "application/json": { example: { ok: true, data: { accountId: "bot1", ownId: "1234567890" } } } } },
                    "400": { description: "Thiếu field bắt buộc" },
                    "409": { description: "Tài khoản đã đăng nhập" },
                    "500": { description: "Đăng nhập thất bại (sai credentials hoặc lỗi mạng)" },
                },
            },
        },
        "/accounts/login/qr": {
            get: {
                tags: ["🔑 Session"],
                summary: "Đăng nhập QR (Server-Sent Events)",
                description: "Stream SSE. Events theo thứ tự: `qr` → `scanned` → `done` (hoặc `expired`/`declined`/`error`).\n\nQR image base64 nằm trong event `qr`, field `data`.",
                parameters: [
                    { name: "proxyUrl", in: "query", required: false, schema: { type: "string" }, example: "http://user:pass@host:port" },
                ],
                responses: { "200": { description: "SSE stream — text/event-stream" } },
            },
        },
        "/accounts/{id}": {
            delete: {
                tags: ["🔑 Session"],
                summary: "Đăng xuất / xóa session",
                parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" }, example: "bot1" }],
                responses: {
                    "200": { description: "Session đã xóa" },
                    "404": { description: "Không tìm thấy tài khoản" },
                },
            },
        },

        // ── Listener SSE ──────────────────────────────────────────────────────
        "/api/{accountId}/listen": {
            get: {
                tags: ["📡 Listener"],
                summary: "Subscribe real-time Zalo events (SSE)",
                description: `Mở kết nối SSE để nhận events real-time từ Zalo WebSocket.

**Events:**
| Event | Mô tả |
|-------|-------|
| \`message\` | Tin nhắn mới (DM + nhóm) |
| \`reaction\` | React emoji vào tin nhắn |
| \`undo\` | Tin nhắn bị thu hồi |
| \`typing\` | Người dùng đang gõ |
| \`group_event\` | Sự kiện nhóm (join/leave/kick) |
| \`friend_event\` | Sự kiện bạn bè |
| \`seen_messages\` | Tin nhắn đã được xem |
| \`connected\` | Kết nối WebSocket thành công |
| \`disconnected\` | Mất kết nối |`,
                parameters: [accountIdParam],
                responses: { "200": { description: "SSE stream — text/event-stream" } },
            },
        },

        // ── S1: Account & Session ─────────────────────────────────────────────
        "/api/{accountId}/fetchAccountInfo": {
            post: {
                tags: ["📦 S1 — Account & Session"],
                summary: "fetchAccountInfo — Thông tin tài khoản hiện tại",
                description: "Trả về profile đầy đủ của nick đang đăng nhập (tên, avatar, phone, dob, v.v.).",
                parameters: [accountIdParam],
                responses: proxyOk("Thông tin tài khoản (displayName, zaloName, avatar, phoneNumber, dob, gender, ...)"),
            },
        },
        "/api/{accountId}/getOwnId": {
            post: {
                tags: ["📦 S1 — Account & Session"],
                summary: "getOwnId — Lấy UID của chính mình",
                parameters: [accountIdParam],
                responses: proxyOk("UID string của tài khoản đang đăng nhập"),
            },
        },
        "/api/{accountId}/keepAlive": {
            post: {
                tags: ["📦 S1 — Account & Session"],
                summary: "keepAlive — Giữ kết nối không bị ngắt",
                description: "Gọi định kỳ (mỗi 5–10 phút) để tránh session bị expire.",
                parameters: [accountIdParam],
                responses: proxyOk("Empty string nếu thành công"),
            },
        },
        "/api/{accountId}/getCookie": {
            post: {
                tags: ["📦 S1 — Account & Session"],
                summary: "getCookie — Lấy cookie hiện tại",
                description: "Dùng để backup session hoặc export credentials.",
                parameters: [accountIdParam],
                responses: proxyOk("Array cookie objects"),
            },
        },
        "/api/{accountId}/getContext": {
            post: {
                tags: ["📦 S1 — Account & Session"],
                summary: "getContext — Context session (IMEI, keys, serviceMap)",
                description: "Trả về toàn bộ context nội bộ của session. Chứa thông tin nhạy cảm.",
                parameters: [accountIdParam],
                responses: proxyOk("ContextSession object (imei, uid, cookie, zpwServiceMap, ...)"),
            },
        },
        "/api/{accountId}/getQR": {
            post: {
                tags: ["📦 S1 — Account & Session"],
                summary: "getQR — Lấy QR code profile của user",
                description: "Trả về QR code dạng URL để chia sẻ profile Zalo. Khác với QR đăng nhập.",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[userId: string | string[]]" }, ["21724129124969830"]),
                responses: proxyOk("{ [userId]: qrUrl } — map từ uid sang URL ảnh QR"),
            },
        },

        // ── S1: Module A — Friends ────────────────────────────────────────────
        "/api/{accountId}/getAllFriends": {
            post: {
                tags: ["📦 S1 — Module A: Friends"],
                summary: "getAllFriends — Toàn bộ danh sách bạn bè ✅",
                description: "Trả về array tất cả bạn bè. Không cần args. Đã probe thành công.",
                parameters: [accountIdParam],
                responses: proxyOk("Array<{ userId, zaloName, displayName, avatar, ... }>"),
            },
        },
        "/api/{accountId}/findUser": {
            post: {
                tags: ["📦 S1 — Module A: Friends"],
                summary: "findUser — Tìm user theo số điện thoại → UID",
                description: "Nhập SĐT Việt Nam dạng 0901234567 hoặc 84901234567. Dùng để lấy uid trước khi sendFriendRequest.",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[phoneNumber: string]" }, ["0901234567"]),
                responses: proxyOk("UserBasic — { userId, zaloName, displayName, avatar, isFriend, ... }"),
            },
        },
        "/api/{accountId}/getUserInfo": {
            post: {
                tags: ["📦 S1 — Module A: Friends"],
                summary: "getUserInfo — Thông tin chi tiết user theo UID",
                description: "Nhận một UID hoặc array UIDs. Trả về profile đầy đủ.",
                parameters: [accountIdParam],
                requestBody: {
                    required: false,
                    content: {
                        "application/json": {
                            schema: { type: "object", properties: { args: { type: "array", items: {} } } },
                            examples: {
                                "Single user": { value: { args: ["21724129124969830"] } },
                                "Multiple users": { value: { args: [["21724129124969830", "21724129124969830"]] } },
                            },
                        },
                    },
                },
                responses: proxyOk("{ changed_profiles: { [uid]: UserProfile }, unchanged_profiles: {} }"),
            },
        },
        "/api/{accountId}/sendFriendRequest": {
            post: {
                tags: ["📦 S1 — Module A: Friends"],
                summary: "sendFriendRequest — Gửi lời mời kết bạn ⚠️ DESTRUCTIVE",
                description: "Gửi lời mời kèm lời nhắn đến userId.\n\n**Error codes:** 225=đã là bạn bè, 215=đã bị chặn, 222=đối phương đã gửi lời mời cho bạn (request sẽ tự động accept).",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[msg: string, userId: string]" }, ["Xin chào! Mình quan tâm sản phẩm.", "21724129124969830"]),
                responses: proxyOk("Empty string nếu thành công"),
            },
        },
        "/api/{accountId}/acceptFriendRequest": {
            post: {
                tags: ["📦 S1 — Module A: Friends"],
                summary: "acceptFriendRequest — Chấp nhận lời mời kết bạn ⚠️ DESTRUCTIVE",
                description: "Chấp nhận lời mời từ friendId. Dùng cùng với listener event `friend_event` để auto-accept.",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[friendId: string]" }, ["21724129124969830"]),
                responses: proxyOk("Empty string nếu thành công"),
            },
        },
        "/api/{accountId}/getSentFriendRequest": {
            post: {
                tags: ["📦 S1 — Module A: Friends"],
                summary: "getSentFriendRequest — Danh sách lời mời đã gửi ✅",
                parameters: [accountIdParam],
                responses: proxyOk("Array lời mời kết bạn đã gửi (chưa được chấp nhận)"),
            },
        },
        "/api/{accountId}/getFriendRecommendations": {
            post: {
                tags: ["📦 S1 — Module A: Friends"],
                summary: "getFriendRecommendations — Gợi ý kết bạn ✅",
                parameters: [accountIdParam],
                responses: proxyOk("Array<UserBasic> — gợi ý từ Zalo (bạn chung, cùng nhóm, v.v.)"),
            },
        },

        // ── S1: Module A — Groups ─────────────────────────────────────────────
        "/api/{accountId}/getAllGroups": {
            post: {
                tags: ["📦 S1 — Module A: Groups"],
                summary: "getAllGroups — Tất cả nhóm đang tham gia ✅",
                description: "Trả về map groupId → GroupInfo. Không cần args.",
                parameters: [accountIdParam],
                responses: proxyOk("{ gridInfoMap: { [groupId]: GroupInfo } }"),
            },
        },
        "/api/{accountId}/getGroupInfo": {
            post: {
                tags: ["📦 S1 — Module A: Groups"],
                summary: "getGroupInfo — Thông tin nhóm theo ID",
                parameters: [accountIdParam],
                requestBody: {
                    required: false,
                    content: {
                        "application/json": {
                            schema: { type: "object", properties: { args: { type: "array", items: {} } } },
                            examples: {
                                "Single group": { value: { args: ["722846840635990563"] } },
                                "Multiple groups": { value: { args: [["GROUP_ID_1", "GROUP_ID_2"]] } },
                            },
                        },
                    },
                },
                responses: proxyOk("{ gridInfoMap: { [groupId]: GroupInfo & { memVerList, pendingApprove } } }"),
            },
        },
        "/api/{accountId}/getGroupMembersInfo": {
            post: {
                tags: ["📦 S1 — Module A: Groups"],
                summary: "getGroupMembersInfo — Thông tin thành viên nhóm theo UID",
                description: "Nhận UID hoặc array UIDs. Trả về profile của từng thành viên.",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[memberId: string | string[]]" }, ["21724129124969830"]),
                responses: proxyOk("{ profiles: { [memberId]: GroupMemberProfile } }"),
            },
        },
        "/api/{accountId}/getGroupLinkInfo": {
            post: {
                tags: ["📦 S1 — Module A: Groups"],
                summary: "getGroupLinkInfo — Kiểm tra link nhóm (tên, số thành viên)",
                description: "Không join nhóm — chỉ lấy preview thông tin. Dùng để validate 300 link nhóm trước khi join.",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[payload: { link: string, memberPage?: number }]" }, [{ link: "https://zalo.me/g/xxxxxx" }]),
                responses: proxyOk("{ groupId, name, totalMember, adminIds, currentMems, setting, ... }"),
            },
        },
        "/api/{accountId}/joinGroupLink": {
            post: {
                tags: ["📦 S1 — Module A: Groups"],
                summary: "joinGroupLink — Tham gia nhóm bằng link ⚠️ DESTRUCTIVE",
                description: "**Error codes:** 240=nhóm yêu cầu duyệt thành viên, 178=đã là thành viên.",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[link: string]" }, ["https://zalo.me/g/xxxxxx"]),
                responses: proxyOk("Empty string nếu thành công"),
            },
        },
        "/api/{accountId}/addUserToGroup": {
            post: {
                tags: ["📦 S1 — Module A: Groups"],
                summary: "addUserToGroup — Thêm user vào nhóm ⚠️ DESTRUCTIVE",
                description: "User phải là bạn bè. Nhận một UID hoặc array UIDs.",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[memberId: string | string[], groupId: string]" }, ["21724129124969830", "722846840635990563"]),
                responses: proxyOk("{ errorMembers: string[], error_data: {} }"),
            },
        },
        "/api/{accountId}/inviteUserToGroups": {
            post: {
                tags: ["📦 S1 — Module A: Groups"],
                summary: "inviteUserToGroups — Mời user vào nhiều nhóm ⚠️ DESTRUCTIVE",
                description: "Mời một userId vào một hoặc nhiều groupId cùng lúc.",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[userId: string, groupId: string | string[]]" }, ["21724129124969830", ["722846840635990563"]]),
                responses: proxyOk("{ grid_message_map: { [groupId]: { error_code, error_message, data } } }"),
            },
        },

        // ── S2: Module B — Messaging ──────────────────────────────────────────
        "/api/{accountId}/sendMessage": {
            post: {
                tags: ["📦 S2 — Module B: Messaging"],
                summary: "sendMessage — Gửi tin nhắn text/ảnh/file",
                description: "type: 0=DM (User), 1=Group. Content có thể là string hoặc object `{ msg, attachments?, quote? }`.",
                parameters: [accountIdParam],
                requestBody: {
                    required: false,
                    content: {
                        "application/json": {
                            schema: { type: "object", properties: { args: { type: "array", items: {} } } },
                            examples: {
                                "Text DM": { value: { args: [{ msg: "Xin chào! 👋" }, "21724129124969830", 0] } },
                                "Text Group": { value: { args: [{ msg: "Hello nhóm!" }, "722846840635990563", 1] } },
                                "With attachment": { value: { args: [{ msg: "Ảnh sản phẩm", attachments: ["./test/a.png"] }, "21724129124969830", 0] } },
                            },
                        },
                    },
                },
                responses: proxyOk("{ message: { msgId }, attachment: [] }"),
            },
        },
        "/api/{accountId}/sendLink": {
            post: {
                tags: ["📦 S2 — Module B: Messaging"],
                summary: "sendLink — Gửi link có preview ⚠️ PARTIAL (mentionInfo chưa hỗ trợ group)",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[{ url: string, msg?: string }, threadId: string, type: 0|1]" }, [{ url: "https://example.com", msg: "Xem thêm nhé!" }, "21724129124969830", 0]),
                responses: proxyOk("{ message: { msgId } }"),
            },
        },
        "/api/{accountId}/sendTypingEvent": {
            post: {
                tags: ["📦 S2 — Module B: Messaging"],
                summary: "sendTypingEvent — Giả lập đang gõ (S3 — AI Bridge)",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[threadId: string, type: 0|1]" }, ["21724129124969830", 0]),
                responses: proxyOk("Empty string"),
            },
        },
        "/api/{accountId}/sendSeenEvent": {
            post: {
                tags: ["📦 S2 — Module B: Messaging"],
                summary: "sendSeenEvent — Đánh dấu đã xem tin nhắn (S3 — AI Bridge)",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[msgId: string, threadId: string, type: 0|1]" }, ["MSG_ID_HERE", "21724129124969830", 0]),
                responses: proxyOk("Empty string"),
            },
        },

        // ── S2: Module B — Catalog ────────────────────────────────────────────
        "/api/{accountId}/getCatalogList": {
            post: {
                tags: ["📦 S2 — Module B: Catalog"],
                summary: "getCatalogList — Danh sách catalog ⚠️ Cần tài khoản Zalo Business",
                description: "Nếu nhận lỗi \"Ứng dụng không được phép\" → cần nâng cấp tài khoản lên Zalo Business/OA.",
                parameters: [accountIdParam],
                responses: proxyOk("{ items: CatalogItem[], version_ls_catalog, version_catalog }"),
            },
        },
        "/api/{accountId}/createCatalog": {
            post: {
                tags: ["📦 S2 — Module B: Catalog"],
                summary: "createCatalog — Tạo catalog sản phẩm",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[catalogName: string]" }, ["Ginger Shot & Sản phẩm sức khỏe"]),
                responses: proxyOk("{ item: CatalogItem, version_ls_catalog, version_catalog }"),
            },
        },
        "/api/{accountId}/getProductCatalogList": {
            post: {
                tags: ["📦 S2 — Module B: Catalog"],
                summary: "getProductCatalogList — Danh sách sản phẩm trong catalog",
                parameters: [accountIdParam],
                requestBody: argsBody({ description: "[catalogId: string]" }, ["CATALOG_ID_HERE"]),
                responses: proxyOk("{ items: ProductCatalogItem[], version_ls_catalog, version_catalog }"),
            },
        },
        "/api/{accountId}/createProductCatalog": {
            post: {
                tags: ["📦 S2 — Module B: Catalog"],
                summary: "createProductCatalog — Tạo sản phẩm trong catalog ✅ BUG FIXED",
                description: "Bug `files.length == 0` đã được sửa thành `> 0`. Hỗ trợ tối đa 5 ảnh.",
                parameters: [accountIdParam],
                requestBody: argsBody(
                    { description: "[{ catalogId, productName, price, description, files?, product_photos? }]" },
                    [{ catalogId: "CATALOG_ID_HERE", productName: "Ginger Shot 10 gói", price: "150000", description: "Nước gừng ép tươi, tăng miễn dịch" }],
                ),
                responses: proxyOk("{ item: ProductCatalogItem, version_ls_catalog, version_catalog }"),
            },
        },
        "/api/{accountId}/updateProductCatalog": {
            post: {
                tags: ["📦 S2 — Module B: Catalog"],
                summary: "updateProductCatalog — Cập nhật sản phẩm ✅ BUG FIXED",
                description: "Bug upload ảnh đã được sửa.",
                parameters: [accountIdParam],
                requestBody: argsBody(
                    { description: "[{ catalogId, productId, productName, price, description, createTime, files?, product_photos? }]" },
                    [{ catalogId: "CATALOG_ID_HERE", productId: "PRODUCT_ID_HERE", productName: "Ginger Shot 10 gói", price: "145000", description: "Giảm giá 5%", createTime: Date.now() }],
                ),
                responses: proxyOk("{ item: ProductCatalogItem, version_ls_catalog, version_catalog }"),
            },
        },

        // ── S2: Module B — Sales Tools ────────────────────────────────────────
        "/api/{accountId}/getAutoReplyList": {
            post: {
                tags: ["📦 S2 — Module B: Sales Tools"],
                summary: "getAutoReplyList — Danh sách auto reply ✅",
                parameters: [accountIdParam],
                responses: proxyOk("{ items: AutoReplyItem[], version }"),
            },
        },
        "/api/{accountId}/createAutoReply": {
            post: {
                tags: ["📦 S2 — Module B: Sales Tools"],
                summary: "createAutoReply — Tạo tự động trả lời theo keyword",
                description: "scope: 0=tất cả, 1=chỉ bạn bè, 2=danh sách uid, 3=ngoài danh sách uid.",
                parameters: [accountIdParam],
                requestBody: argsBody(
                    { description: "[{ content, isEnable, startTime, endTime, scope: 0|1|2|3, uids? }]" },
                    [{ content: "Cảm ơn bạn đã nhắn tin! Mình sẽ phản hồi sớm.", isEnable: true, startTime: 0, endTime: 86400, scope: 0 }],
                ),
                responses: proxyOk("{ item: AutoReplyItem, version }"),
            },
        },
        "/api/{accountId}/getQuickMessageList": {
            post: {
                tags: ["📦 S2 — Module B: Sales Tools"],
                summary: "getQuickMessageList — Danh sách tin nhắn nhanh ✅",
                parameters: [accountIdParam],
                responses: proxyOk("{ items: QuickMessage[], version }"),
            },
        },
        "/api/{accountId}/addQuickMessage": {
            post: {
                tags: ["📦 S2 — Module B: Sales Tools"],
                summary: "addQuickMessage — Thêm template tin nhắn nhanh",
                description: "Tối đa ~50 quick messages. Error 821 nếu vượt limit.",
                parameters: [accountIdParam],
                requestBody: argsBody(
                    { description: "[{ keyword: string, title: string, media? }]" },
                    [{ keyword: "gia", title: "Ginger shot 150k/10 gói. Inbox để đặt hàng!" }],
                ),
                responses: proxyOk("{ item: QuickMessage, version }"),
            },
        },
        "/api/{accountId}/getLabels": {
            post: {
                tags: ["📦 S2 — Module B: Sales Tools"],
                summary: "getLabels — Danh sách nhãn Zalo ✅",
                description: "Lấy tất cả nhãn hiện có để dùng với updateLabels.",
                parameters: [accountIdParam],
                responses: proxyOk("{ labelData: LabelData[], version }"),
            },
        },
        "/api/{accountId}/updateLabels": {
            post: {
                tags: ["📦 S2 — Module B: Sales Tools"],
                summary: "updateLabels — Gắn nhãn cho hội thoại",
                description: "Dùng để sync nhãn Zalo ↔ CRM pipeline stage.",
                parameters: [accountIdParam],
                requestBody: argsBody(
                    { description: "[{ labelData: LabelData[], version: number }]" },
                    [{ labelData: [{ threadId: "21724129124969830", id: 1, type: 0 }], version: 1 }],
                ),
                responses: proxyOk("{ labelData: LabelData[], version, lastUpdateTime }"),
            },
        },
        "/api/{accountId}/createNote": {
            post: {
                tags: ["📦 S2 — Module B: Sales Tools"],
                summary: "createNote — Tạo ghi chú cho nhóm",
                parameters: [accountIdParam],
                requestBody: argsBody(
                    { description: "[{ title: string, pinAct?: boolean }, groupId: string]" },
                    [{ title: "Ghi chú CRM - Khách tiềm năng" }, "722846840635990563"],
                ),
                responses: proxyOk("NoteDetail object"),
            },
        },
        "/api/{accountId}/createReminder": {
            post: {
                tags: ["📦 S2 — Module B: Sales Tools"],
                summary: "createReminder — Tạo nhắc nhở follow-up",
                description: "type: 0=DM (User), 1=Group. Dùng để nhắc follow-up khách sau N ngày.",
                parameters: [accountIdParam],
                requestBody: argsBody(
                    { description: "[{ title, emoji?, startTime?, repeat? }, threadId: string, type: 0|1]" },
                    [{ title: "Follow-up sau 3 ngày" }, "21724129124969830", 0],
                ),
                responses: proxyOk("ReminderUser | ReminderGroup object"),
            },
        },
        "/api/{accountId}/getListReminder": {
            post: {
                tags: ["📦 S2 — Module B: Sales Tools"],
                summary: "getListReminder — Danh sách nhắc nhở",
                parameters: [accountIdParam],
                requestBody: argsBody(
                    { description: "[{ page?: number, count?: number }, threadId: string, type: 0|1]" },
                    [{ page: 1, count: 20 }, "21724129124969830", 0],
                ),
                responses: proxyOk("Array<ReminderListUser | ReminderListGroup>"),
            },
        },

        // ── Generic proxy (all other methods) ────────────────────────────────
        "/api/{accountId}/{method}": {
            post: {
                tags: ["🔧 All Methods"],
                summary: "Generic proxy — gọi bất kỳ method nào",
                description: `Gọi \`api.{method}(...args)\` trên session chỉ định.

**Body format:**
\`\`\`json
{ "args": [arg1, arg2, ...] }
\`\`\`

**Tất cả ${API_METHODS.length} methods:**
\`${API_METHODS.join("`, `")}\``,
                parameters: [
                    accountIdParam,
                    { name: "method", in: "path", required: true, schema: { type: "string", enum: API_METHODS }, example: "getOwnId" },
                ],
                requestBody: {
                    required: false,
                    content: {
                        "application/json": {
                            schema: { type: "object", properties: { args: { type: "array", items: {}, description: "Positional args" } } },
                            example: { args: [] },
                        },
                    },
                },
                responses: {
                    "200": {
                        description: "Method result",
                        content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" }, data: {} } } } },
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
app.get("/healthz", (c) => {
    const health = getHealthSummary();
    return c.json(health, health.ok ? 200 : 503);
});
app.get("/readyz", (c) => {
    const readiness = getReadinessSummary();
    return c.json(readiness, readiness.ready ? 200 : 503);
});

// ─── Chat AI + MCP routes ────────────────────────────────────────────────────

app.get("/ui/llm/config", (c) => c.json({ ok: true, data: getLlmConfig() }));

app.put("/ui/llm/config", async (c) => {
    let body: Parameters<typeof updateLlmConfig>[0];
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON" }, 400); }
    return c.json({ ok: true, data: updateLlmConfig(body) });
});

app.delete("/ui/llm/key", (c) => c.json({ ok: true, data: deleteLlmKey(c.req.query("provider")) }));

app.get("/ui/llm/usage", (c) => {
    const limit = Number(c.req.query("limit") ?? 100);
    return c.json({ ok: true, data: getLlmUsageSummary(limit) });
});

app.post("/ui/llm/usage/reset", (c) => {
    resetLlmUsage();
    return c.json({ ok: true, data: getLlmUsageSummary() });
});

app.get("/ui/llm/openrouter/key", async (c) => {
    try {
        return c.json({ ok: true, data: await getOpenRouterKeyUsage() });
    } catch (e) {
        return c.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, 400);
    }
});

app.get("/ui/mcp/status", async (c) => {
    try {
        await connectPayosMcp();
    } catch {
        // ignore payOS MCP bootstrap errors in status view
    }
    return c.json({ ok: true, data: getChatToolStatus() });
});

app.get("/ui/mcp/zalo/status", (c) => c.json({ ok: true, data: getMcpStatus() }));

app.get("/ui/mcp/payos/status", async (c) => {
    try {
        await connectPayosMcp();
    } catch {
        // ignore bootstrap errors in status view
    }
    return c.json({ ok: true, data: getPayosMcpStatus() });
});

app.get("/ui/mcp/tools", async (c) => {
    const accountId = c.req.query("accountId");
    if (!accountId) return c.json({ ok: false, error: "accountId required" }, 400);
    try {
        await connectPayosMcp();
    } catch {
        // ignore payOS MCP bootstrap errors and return whatever is available
    }
    const tools = getChatTools(accountId);
    if (!tools.length) return c.json({ ok: false, error: "No tools available for this account" }, 404);
    return c.json(tools);
});

app.get("/ui/mcp/zalo/tools", (c) => {
    const accountId = c.req.query("accountId");
    if (!accountId) return c.json({ ok: false, error: "accountId required" }, 400);
    const tools = getMcpTools(accountId);
    if (!tools?.length) return c.json({ ok: false, error: "Zalo MCP not connected for this account" }, 404);
    return c.json(tools);
});

app.get("/ui/mcp/payos/tools", async (c) => {
    try {
        await connectPayosMcp();
    } catch {
        // ignore bootstrap errors and return whatever is available
    }
    const tools = getPayosMcpTools();
    if (!tools.length) return c.json({ ok: false, error: "PayOS MCP not connected" }, 404);
    return c.json(tools);
});

app.post("/ui/mcp/connect", async (c) => {
    let body: { accountId?: string };
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON" }, 400); }
    const { accountId } = body;
    if (!accountId) return c.json({ ok: false, error: "accountId required" }, 400);
    try {
        const toolCount = await connectMcp(accountId);
        return c.json({ ok: true, data: { accountId, toolCount } });
    } catch (e) {
        return c.json({ ok: false, error: String(e) }, 500);
    }
});

app.post("/ui/mcp/payos/connect", async (c) => {
    try {
        const toolCount = await connectPayosMcp();
        return c.json({ ok: true, data: { toolCount } });
    } catch (e) {
        return c.json({ ok: false, error: String(e) }, 500);
    }
});

app.delete("/ui/mcp/disconnect/:id", async (c) => {
    await disconnectMcp(c.req.param("id"));
    return c.json({ ok: true });
});

app.delete("/ui/mcp/payos/disconnect", async (c) => {
    await disconnectPayosMcp();
    return c.json({ ok: true });
});

app.post("/ui/chat", async (c) => {
    let body: { accountId?: string; messages?: ChatMessage[] };
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON" }, 400); }
    const { accountId, messages } = body;
    if (!accountId || !messages) return c.json({ ok: false, error: "accountId and messages required" }, 400);

    return streamSSE(c, async (stream) => {
        const emit = async (data: unknown) => {
            try {
                await stream.writeSSE({
                    data: JSON.stringify(data, (_, v) => (typeof v === "bigint" ? v.toString() : v)),
                });
            } catch { /* ignore */ }
        };
        try {
            for await (const ev of agentLoop(accountId, messages)) await emit(ev);
        } catch (e) {
            await emit({ type: "error", error: String(e) });
        }
    });
});

app.get("/", (c) =>
    c.json({
        ok: true,
        message: "ZCA-JS REST API Server",
        ui: "/ui",
        uiNext: "/ui-next",
        docs: "/docs",
        accounts: "/accounts",
        messages: "/messages/{accountId}",
        contentReview: "/content-review/library",
        phase1: "/phase1/dashboard",
    }),
);

export { app };
export default app;
