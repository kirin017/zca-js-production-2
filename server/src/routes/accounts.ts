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
import { removeAccountSnapshot, removeStoredSession, saveAccountSnapshot } from "../store.ts";

type QrCredentials = { cookie: unknown; imei: string; userAgent: string };
type StoredQrCredentials = { imei?: string; userAgent?: string; language?: string };

const app = new Hono();
const QR_GENERATION_TIMEOUT_MS = 30_000;

const LoginSchema = z.object({
    accountId: z.string().min(1),
    imei: z.string().min(1),
    userAgent: z.string().min(1),
    cookie: z.union([z.array(z.record(z.unknown())), z.record(z.unknown())]),
    language: z.string().optional(),
    proxyUrl: z.string().optional(),
});

type LoginRequest = z.infer<typeof LoginSchema>;

function normalizeQrImage(image: string) {
    return image.startsWith("data:image/") ? image : `data:image/png;base64,${image}`;
}

function withQrGenerationTimeout(
    zaloOptions: Awaited<ReturnType<typeof buildZaloOptions>>,
    hasQrGenerated: () => boolean,
): Awaited<ReturnType<typeof buildZaloOptions>> {
    const basePolyfill = zaloOptions.polyfill ?? fetch;

    return {
        ...zaloOptions,
        polyfill: async (input, init) => {
            if (hasQrGenerated()) return basePolyfill(input, init);

            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), QR_GENERATION_TIMEOUT_MS);
            const parentSignal = init?.signal;
            const abortFromParent = () => controller.abort(parentSignal?.reason);

            if (parentSignal?.aborted) {
                controller.abort(parentSignal.reason);
            } else {
                parentSignal?.addEventListener("abort", abortFromParent, { once: true });
            }

            try {
                return await basePolyfill(input, { ...init, signal: controller.signal });
            } catch (error) {
                if (controller.signal.aborted && !parentSignal?.aborted) {
                    throw new Error(
                        `Tạo QR quá ${QR_GENERATION_TIMEOUT_MS / 1000} giây. Hãy thử proxy khác hoặc bỏ proxy.`,
                    );
                }
                throw error;
            } finally {
                clearTimeout(timeout);
                parentSignal?.removeEventListener("abort", abortFromParent);
            }
        },
    };
}

function streamQrLoginError(c: Parameters<typeof streamSSE>[0], message: string) {
    return streamSSE(c, async (stream) => {
        await stream.writeSSE({ event: "qr_error", data: JSON.stringify({ error: message }) });
    });
}

function listAccountSummaries() {
    const sessions = listSessions();
    const storedLogins = getStoredLogins();
    const storedByAccount = new Map(storedLogins.map((item) => [item.accountId, item]));
    const activeIds = new Set(sessions.map((session) => session.accountId));

    return [
        ...sessions.map((session) => {
            const stored = storedByAccount.get(session.accountId);
            return {
                ...session,
                active: true,
                hasStoredCredentials: !!stored,
                storedLoginAt: stored?.loginAt,
            };
        }),
        ...storedLogins.filter((stored) => !activeIds.has(stored.accountId)).map((stored) => ({
            accountId: stored.accountId,
            displayName: stored.displayName,
            ownId: stored.ownId,
            ip: stored.ip,
            loginAt: stored.loginAt,
            proxyUrl: stored.proxyUrl,
            active: false,
            hasStoredCredentials: true,
            storedLoginAt: stored.loginAt,
        })),
    ];
}

async function streamQrLogin(
    c: Parameters<typeof streamSSE>[0],
    options: {
        proxyUrl?: string;
        accountId?: string;
        expectedOwnId?: string;
        storedCredentials?: StoredQrCredentials;
    },
) {
    return streamSSE(c, async (stream) => {
        let qrCredentials: QrCredentials | undefined;
        let displayName: string | undefined;
        let qrGenerated = false;
        try {
            const zaloOptions = withQrGenerationTimeout(
                await buildZaloOptions(options.proxyUrl),
                () => qrGenerated,
            );
            const zalo = new Zalo(zaloOptions);

            const api = await zalo.loginQR({
                imei: options.storedCredentials?.imei,
                userAgent: options.storedCredentials?.userAgent,
                language: options.storedCredentials?.language,
            }, async (event) => {
                switch (event.type) {
                    case LoginQRCallbackEventType.QRCodeGenerated:
                        qrGenerated = true;
                        await stream.writeSSE({
                            event: "qr",
                            data: JSON.stringify({
                                image: normalizeQrImage(event.data.image),
                                token: event.data.token,
                            }),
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
                const loginAt = new Date();
                persistLogin({
                    accountId: sessionId,
                    imei: qrCredentials.imei,
                    userAgent: qrCredentials.userAgent,
                    cookie: qrCredentials.cookie,
                    ip,
                    proxyUrl: options.proxyUrl,
                    displayName,
                    ownId,
                    loginAt,
                });
                saveAccountSnapshot({
                    accountId: sessionId,
                    ownId,
                    displayName,
                    proxyUrl: options.proxyUrl,
                    loginAt: loginAt.toISOString(),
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

app.get("/", (c) => c.json({ ok: true, data: listAccountSummaries() }));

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
        const loginAt = new Date();

        addSession(accountId, { api, accountId, displayName, ownId, ip, loginAt, proxyUrl });
        persistLogin({ accountId, imei, userAgent, cookie, ip, language, proxyUrl, displayName, ownId, loginAt });
        saveAccountSnapshot({
            accountId,
            ownId,
            displayName,
            proxyUrl,
            loginAt: loginAt.toISOString(),
        });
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
    const stored = getStoredLogins().find((item) => item.accountId === accountId);
    const proxyUrl = c.req.query("proxyUrl") || getSession(accountId)?.proxyUrl || stored?.proxyUrl;
    const expectedOwnId = getSession(accountId)?.ownId || stored?.ownId;

    if (!getSession(accountId) && !stored) {
        return streamQrLoginError(c, `Account "${accountId}" not found`);
    }

    return streamQrLogin(c, {
        proxyUrl,
        accountId,
        expectedOwnId,
        storedCredentials: stored
            ? { imei: stored.imei, userAgent: stored.userAgent, language: stored.language }
            : undefined,
    });
});

app.delete("/:id", (c) => {
    const id = c.req.param("id");
    void stopBot(id);
    const removedSession = removeSession(id);
    const removedStored = removeStoredSession(id);
    const removedSnapshot = removeAccountSnapshot(id);
    if (!removedSession && !removedStored && !removedSnapshot) {
        return c.json({ ok: false, error: `Account "${id}" not found` }, 404);
    }
    return c.json({ ok: true, data: { accountId: id } });
});

export default app;
