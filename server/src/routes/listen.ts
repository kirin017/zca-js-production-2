import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { sessionMiddleware } from "../middleware/session.ts";
import type { API } from "../../../dist/apis.js";

const LISTENER_EVENTS = [
    "message", "reaction", "undo", "typing",
    "group_event", "friend_event",
    "seen_messages", "delivered_messages",
    "upload_attachment", "old_messages", "old_reactions",
    "connected", "disconnected", "error",
] as const;

type ListenEnv = { Variables: { api: API } };

const app = new Hono<ListenEnv>();

const activeListenerClients = new Map<string, number>();

app.use("/:accountId/listen", sessionMiddleware);

app.get("/:accountId/listen", async (c) => {
    const api = c.get("api");
    const accountId = c.req.param("accountId");

    return streamSSE(c, async (stream) => {
        const handlers: Array<{ event: string; fn: (...args: unknown[]) => void }> = [];

        const send = async (event: string, data: unknown) => {
            try {
                await stream.writeSSE({
                    event,
                    data: JSON.stringify(data, (_, v) =>
                        typeof v === "bigint" ? v.toString() : v
                    ),
                });
            } catch {
                // client disconnected
            }
        };

        for (const event of LISTENER_EVENTS) {
            const fn = (...args: unknown[]) => {
                send(event, args.length === 1 ? args[0] : args);
            };
            handlers.push({ event, fn });
            api.listener.on(event, fn);
        }

        // Start websocket listener when first SSE client connects
        const current = (activeListenerClients.get(accountId) ?? 0) + 1;
        activeListenerClients.set(accountId, current);
        if (current === 1) {
            try {
                api.listener.start({ retryOnClose: true });
            } catch {
                // already started
            }
        }

        await send("ready", { message: "Listener connected. Waiting for events..." });

        // Keep alive ping every 25s
        const ping = setInterval(async () => {
            try {
                await stream.writeSSE({ event: "ping", data: String(Date.now()) });
            } catch {
                clearInterval(ping);
            }
        }, 25000);

        // Cleanup when client disconnects
        await stream.onAbort(() => {
            clearInterval(ping);
            for (const { event, fn } of handlers) {
                api.listener.off(event, fn);
            }

            const remaining = (activeListenerClients.get(accountId) ?? 1) - 1;
            if (remaining <= 0) {
                activeListenerClients.delete(accountId);
                try {
                    api.listener.stop();
                } catch {
                    // ignore
                }
            } else {
                activeListenerClients.set(accountId, remaining);
            }
        });

        // Hold stream open
        await new Promise<void>((resolve) => {
            stream.onAbort(resolve);
        });
    });
});

export default app;
