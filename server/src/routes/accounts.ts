import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { z } from "zod";
import { Zalo, LoginQRCallbackEventType } from "../../../dist/index.js";
import { ZaloApiError } from "../../../dist/Errors/index.js";
import { stopBot } from "../bot.ts";
import {
    addSession,
    removeSession,
    listSessions,
    getSession,
    persistLogin,
    buildZaloOptions,
    resolveSessionIdentity,
    getStoredLogins,
    resolvePublicIp,
} from "../sessions.ts";

type QrCredentials = { cookie: unknown; imei: string; userAgent: string };

const app = new Hono();

const LoginSchema = z.object({
    accountId: z.string().min(1),
    imei: z.string().min(1),
    userAgent: z.string().min(1),
    cookie: z.union([z.array(z.record(z.unknown())), z.record(z.unknown())]),
    language: z.string().optional(),
    proxyUrl: z.string().optional(),
});

type LoginRequest = z.infer<typeof LoginSchema>;

function streamQrLoginError(c: Parameters<typeof streamSSE>[0], message: string) {
    return streamSSE(c, async (stream) => {
        await stream.writeSSE({ event: "qr_error", data: JSON.stringify({ error: message }) });
    });
}

async function streamQrLogin(
    c: Parameters<typeof streamSSE>[0],
    options: {
        proxyUrl?: string;
        accountId?: string;
        expectedOwnId?: string;
    },
) {
    return streamSSE(c, async (stream) => {
        let qrCredentials: QrCredentials | undefined;
        let displayName: string | undefined;
        try {
            const zaloOptions = await buildZaloOptions(options.proxyUrl);
            const zalo = new Zalo(zaloOptions);

            const api = await zalo.loginQR(undefined, async (event) => {
                switch (event.type) {
                    case LoginQRCallbackEventType.QRCodeGenerated:
                        await stream.writeSSE({
                            event: "qr",
                            data: JSON.stringify({ image: event.data.image, token: event.data.token }),
                        });
                        break;
                    case LoginQRCallbackEventType.QRCodeExpired:
                        await stream.writeSSE({ event: "expired", data: "{}" });
                        break;
                    case LoginQRCallbackEventType.QRCodeScanned:
                        displayName = event.data.display_name || displayName;
                        await stream.writeSSE({
                            event: "scanned",
                            data: JSON.stringify({ displayName: event.data.display_name, avatar: event.data.avatar }),
                        });
                        break;
                    case LoginQRCallbackEventType.QRCodeDeclined:
                        await stream.writeSSE({ event: "declined", data: JSON.stringify({ code: event.data.code }) });
                        break;
                    case LoginQRCallbackEventType.GotLoginInfo:
                        qrCredentials = event.data as QrCredentials;
                        await stream.writeSSE({ event: "login_info", data: JSON.stringify(event.data) });
                        break;
                }
            });

            const identity = await resolveSessionIdentity(api);
            const ownId = identity.ownId;
            const sessionId = options.accountId || ownId;
            displayName = identity.displayName || displayName;
            const ip = await resolvePublicIp(options.proxyUrl);

            if (options.expectedOwnId && options.expectedOwnId !== ownId) {
                await stream.writeSSE({
                    event: "qr_error",
                    data: JSON.stringify({ error: `QR này đăng nhập vào UID ${ownId}, không khớp tài khoản hiện tại ${options.expectedOwnId}.` }),
                });
                return;
            }

            if (!options.accountId && getSession(sessionId)) {
                await stream.writeSSE({
                    event: "qr_error",
                    data: JSON.stringify({ error: `Account "${sessionId}" already logged in.` }),
                });
                return;
            }

            addSession(sessionId, {
                api,
                accountId: sessionId,
                displayName,
                ownId,
                ip,
                loginAt: new Date(),
                proxyUrl: options.proxyUrl,
            });
            await stopBot(sessionId);
            if (qrCredentials) {
                persistLogin({
                    accountId: sessionId,
                    imei: qrCredentials.imei,
                    userAgent: qrCredentials.userAgent,
                    cookie: qrCredentials.cookie,
                    ip,
                    proxyUrl: options.proxyUrl,
                    displayName,
                    ownId,
                    loginAt: new Date(),
                });
            }
            await stream.writeSSE({ event: "done", data: JSON.stringify({ accountId: sessionId, ownId, displayName }) });
        } catch (err) {
            const message = err instanceof ZaloApiError ? err.message : String(err);
            console.error(`QR login failed: ${message}`);
            await stream.writeSSE({ event: "qr_error", data: JSON.stringify({ error: message }) });
        }
    });
}

app.get("/", (c) => c.json({ ok: true, data: listSessions() }));

app.post("/login", async (c) => {
    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON body" }, 400); }

    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const { accountId, imei, userAgent, cookie, language, proxyUrl } = parsed.data;

    if (getSession(accountId)) {
        return c.json({ ok: false, error: `Account "${accountId}" already logged in. Delete it first.` }, 409);
    }

    try {
        const zaloOptions = await buildZaloOptions(proxyUrl);
        const zalo = new Zalo(zaloOptions);
        const api = await zalo.login({ imei, userAgent, cookie: cookie as LoginRequest["cookie"], language });
        const { ownId, displayName } = await resolveSessionIdentity(api);
        const ip = await resolvePublicIp(proxyUrl);

        addSession(accountId, { api, accountId, displayName, ownId, ip, loginAt: new Date(), proxyUrl });
        persistLogin({ accountId, imei, userAgent, cookie, ip, language, proxyUrl, displayName, ownId, loginAt: new Date() });
        return c.json({ ok: true, data: { accountId, ownId, displayName } });
    } catch (err) {
        const message = err instanceof ZaloApiError ? err.message : String(err);
        return c.json({ ok: false, error: message }, 500);
    }
});

// SSE: GET /accounts/login/qr[?proxyUrl=http://...]
app.get("/login/qr", async (c) => {
    const proxyUrl  = c.req.query("proxyUrl") || undefined;
    return streamQrLogin(c, { proxyUrl });
});

// SSE: GET /accounts/:id/login/qr[?proxyUrl=http://...]
app.get("/:id/login/qr", async (c) => {
    const accountId = c.req.param("id");
    const proxyUrl = c.req.query("proxyUrl") || getSession(accountId)?.proxyUrl;
    const stored = getStoredLogins().find((item) => item.accountId === accountId);
    const expectedOwnId = getSession(accountId)?.ownId || stored?.ownId;

    if (!getSession(accountId) && !stored) {
        return streamQrLoginError(c, `Account "${accountId}" not found`);
    }

    return streamQrLogin(c, { proxyUrl, accountId, expectedOwnId });
});

app.delete("/:id", (c) => {
    const id = c.req.param("id");
    void stopBot(id);
    const removed = removeSession(id);
    if (!removed) return c.json({ ok: false, error: `Account "${id}" not found` }, 404);
    return c.json({ ok: true, data: { accountId: id } });
});

export default app;
