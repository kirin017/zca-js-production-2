import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { z } from "zod";
import { Zalo, LoginQRCallbackEventType } from "../../../dist/index.js";
import { ZaloApiError } from "../../../dist/Errors/index.js";
import { addSession, removeSession, listSessions, getSession, persistLogin, buildZaloOptions } from "../sessions.ts";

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
        const ownId = await api.getOwnId();

        addSession(accountId, { api, accountId, ownId: String(ownId), loginAt: new Date(), proxyUrl });
        persistLogin({ accountId, imei, userAgent, cookie, language, proxyUrl, ownId: String(ownId), loginAt: new Date() });
        return c.json({ ok: true, data: { accountId, ownId: String(ownId) } });
    } catch (err) {
        const message = err instanceof ZaloApiError ? err.message : String(err);
        return c.json({ ok: false, error: message }, 500);
    }
});

// SSE: GET /accounts/login/qr?accountId=bot1[&proxyUrl=http://...]
app.get("/login/qr", async (c) => {
    const accountId = c.req.query("accountId");
    const proxyUrl  = c.req.query("proxyUrl") || undefined;

    if (!accountId) return c.json({ ok: false, error: "Missing query param: accountId" }, 400);
    if (getSession(accountId)) return c.json({ ok: false, error: `Account "${accountId}" already logged in.` }, 409);

    return streamSSE(c, async (stream) => {
        let qrCredentials: QrCredentials | undefined;
        try {
            const zaloOptions = await buildZaloOptions(proxyUrl);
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

            const ownId = await api.getOwnId();
            addSession(accountId, { api, accountId, ownId: String(ownId), loginAt: new Date(), proxyUrl });
            if (qrCredentials) {
                persistLogin({
                    accountId,
                    imei: qrCredentials.imei,
                    userAgent: qrCredentials.userAgent,
                    cookie: qrCredentials.cookie,
                    proxyUrl,
                    ownId: String(ownId),
                    loginAt: new Date(),
                });
            }
            await stream.writeSSE({ event: "done", data: JSON.stringify({ accountId, ownId: String(ownId) }) });
        } catch (err) {
            const message = err instanceof ZaloApiError ? err.message : String(err);
            await stream.writeSSE({ event: "error", data: JSON.stringify({ error: message }) });
        }
    });
});

app.delete("/:id", (c) => {
    const id = c.req.param("id");
    const removed = removeSession(id);
    if (!removed) return c.json({ ok: false, error: `Account "${id}" not found` }, 404);
    return c.json({ ok: true, data: { accountId: id } });
});

export default app;
