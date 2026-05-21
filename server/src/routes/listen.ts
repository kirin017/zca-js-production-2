import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { sessionMiddleware } from "../middleware/session.ts";
import type { API } from "../../../dist/apis.js";
import { releaseListener, retainListener } from "../listener-manager.ts";
import { normalizeStoredMessage, normalizeStoredMessages } from "../messages.ts";
import { getSession } from "../sessions.ts";
import {
    getZaloAccount,
    makePhase1Id,
    saveConversationEvent,
    saveSyncedMessages,
    saveNotification,
    type Phase1ThreadType,
    type StoredMessageThreadType,
} from "../store.ts";

const LISTENER_EVENTS = [
    "message", "reaction", "undo", "typing",
    "group_event", "friend_event",
    "seen_messages", "delivered_messages",
    "upload_attachment", "old_messages", "old_reactions",
    "connected", "disconnected", "error",
] as const;

type ListenEnv = { Variables: { api: API } };

const app = new Hono<ListenEnv>();
let listenerClientSeq = 0;

function isRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === "object" && !Array.isArray(value);
}

function asString(value: unknown): string | undefined {
    if (value === undefined || value === null) return undefined;
    const text = String(value).trim();
    return text ? text : undefined;
}

function candidateRecords(record: Record<string, unknown>): Array<Record<string, unknown>> {
    const records: Array<Record<string, unknown>> = [record];
    const queue: unknown[] = [record];
    const seen = new Set<Record<string, unknown>>([record]);

    while (queue.length) {
        const current = queue.shift();
        if (!isRecord(current) || seen.has(current)) continue;
        records.push(current);
        seen.add(current);
        for (const value of Object.values(current)) {
            if (isRecord(value)) queue.push(value);
            else if (Array.isArray(value)) {
                for (const item of value) {
                    if (isRecord(item)) queue.push(item);
                }
            }
        }
    }

    return records;
}

function getNested(record: Record<string, unknown>, key: string): unknown {
    for (const candidate of candidateRecords(record)) {
        if (candidate[key] !== undefined) return candidate[key];
    }
    return undefined;
}

function getFirst(record: Record<string, unknown>, keys: string[]): unknown {
    for (const key of keys) {
        const value = getNested(record, key);
        if (value !== undefined && value !== null && value !== "") return value;
    }
    return undefined;
}

function detectThreadType(payload: Record<string, unknown>, fallback: Phase1ThreadType): Phase1ThreadType {
    const value = getFirst(payload, ["thread_type", "threadType", "type", "chatType"]);
    const text = typeof value === "string" ? value.toLowerCase() : value;
    if (text === "group" || text === "group_event" || text === "room" || value === 1) return "group";
    if (text === "user" || text === "friend" || text === "private" || value === 0) return "user";
    if (getFirst(payload, ["groupId", "group_id", "grid", "gridId"])) return "group";
    return fallback;
}

function getMessageText(payload: Record<string, unknown>): string | undefined {
    const direct = getFirst(payload, ["message_text", "messageText", "text", "msg", "body", "message"]);
    if (typeof direct === "string") return direct;
    const content = getNested(payload, "content");
    if (typeof content === "string") return content;
    if (isRecord(content)) {
        const msg = content.msg ?? content.text ?? content.title ?? content.href;
        return typeof msg === "string" ? msg : undefined;
    }
    return undefined;
}

function getAttachments(payload: Record<string, unknown>): unknown[] | undefined {
    const value = getFirst(payload, ["attachments", "attachment", "files", "photos", "images"]);
    if (Array.isArray(value)) return value;
    return value === undefined ? undefined : [value];
}

function listenerThreadType(value: unknown): StoredMessageThreadType | undefined {
    if (value === 1 || String(value).toLowerCase() === "group") return "group";
    if (value === 0 || String(value).toLowerCase() === "user") return "user";
    return undefined;
}

function recordStoredListenerMessages(accountId: string, event: string, args: unknown[]): void {
    if (event !== "message" && event !== "old_messages") return;

    const session = getSession(accountId);
    if (event === "message") {
        const message = normalizeStoredMessage(accountId, session?.ownId, args[0]);
        if (message) saveSyncedMessages([message]);
        return;
    }

    const rawMessages = Array.isArray(args[0]) ? args[0] : [];
    const messages = normalizeStoredMessages(accountId, session?.ownId, rawMessages, listenerThreadType(args[1]));
    if (messages.length) saveSyncedMessages(messages);
}

function recordPhase1ListenerEvent(accountId: string, event: string, payload: unknown): void {
    if (!isRecord(payload)) return;
    if (event !== "message" && event !== "group_event" && event !== "friend_event") return;

    const session = getSession(accountId);
    const threadId = asString(
        getFirst(payload, [
            "threadId",
            "thread_id",
            "groupId",
            "group_id",
            "grid",
            "gridId",
            "idTo",
            "uidTo",
            "uidFrom",
            "senderId",
            "fromId",
        ]),
    );
    if (!threadId) return;

    const senderId = asString(getFirst(payload, ["uidFrom", "senderId", "fromId", "fromUid", "srcUid"]));
    const threadType = detectThreadType(payload, event === "group_event" ? "group" : "user");
    const direction = senderId && session?.ownId && senderId === session.ownId ? "outbound" : "inbound";
    const campaignId = asString(getFirst(payload, ["campaign_id", "campaignId"]));
    const sourceId = asString(getFirst(payload, ["source_id", "sourceId"]));
    const templateId = asString(getFirst(payload, ["template_id", "templateId"]));
    const scriptId = asString(getFirst(payload, ["script_id", "scriptId"]));
    const saved = saveConversationEvent({
        event_id: makePhase1Id("evt"),
        account_id: accountId,
        thread_id: threadId,
        thread_type: threadType,
        direction,
        message_text: getMessageText(payload),
        attachments: getAttachments(payload),
        campaign_id: campaignId,
        source_id: sourceId,
        raw: { event, payload, template_id: templateId, script_id: scriptId },
        created_at: new Date().toISOString(),
    });

    if (event === "message" && direction === "inbound") {
        saveNotification({
            notification_id: makePhase1Id("noti"),
            type: "new_inbox",
            owner: getZaloAccount(accountId)?.owner,
            account_id: accountId,
            thread_id: threadId,
            message: `New Zalo inbox on ${accountId}/${threadId}`,
            status: "sent",
            created_at: new Date().toISOString(),
            metadata: { event_id: saved.event_id, source: "listener" },
        });
    }
}

app.use("/:accountId/listen", sessionMiddleware);

app.get("/:accountId/listen", async (c) => {
    const api = c.get("api");
    const accountId = c.req.param("accountId");
    const consumerId = `sse:${++listenerClientSeq}`;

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
                recordStoredListenerMessages(accountId, event, args);
                recordPhase1ListenerEvent(accountId, event, args.length === 1 ? args[0] : args);
                send(event, args.length === 1 ? args[0] : args);
            };
            handlers.push({ event, fn });
            api.listener.on(event, fn);
        }

        retainListener(accountId, api, consumerId);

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

            releaseListener(accountId, api, consumerId);
        });

        // Hold stream open
        await new Promise<void>((resolve) => {
            stream.onAbort(resolve);
        });
    });
});

export default app;
