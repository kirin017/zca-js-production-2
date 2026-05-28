import { createHash } from "node:crypto";
import type { StoredMessageThreadType, StoredSyncedMessage } from "./store.ts";

type MessageDirection = "inbound" | "outbound";

function isRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === "object" && !Array.isArray(value);
}

function asString(value: unknown): string | undefined {
    if (value === undefined || value === null) return undefined;
    const text = String(value).trim();
    return text ? text : undefined;
}

function asNumber(value: unknown): number | undefined {
    const numberValue = Number(value);
    return Number.isFinite(numberValue) ? numberValue : undefined;
}

function stringifyStable(value: unknown): string {
    return JSON.stringify(value, (_, nestedValue) => (typeof nestedValue === "bigint" ? nestedValue.toString() : nestedValue));
}

function hash(value: string): string {
    return createHash("sha256").update(value).digest("hex");
}

function getWrapper(input: unknown): Record<string, unknown> | undefined {
    return isRecord(input) ? input : undefined;
}

function getMessageData(input: unknown): Record<string, unknown> | undefined {
    const wrapper = getWrapper(input);
    if (!wrapper) return undefined;
    if (isRecord(wrapper.data)) return wrapper.data;
    return wrapper;
}

function normalizeThreadType(input: unknown, typeHint?: StoredMessageThreadType): StoredMessageThreadType {
    if (typeHint) return typeHint;
    const wrapper = getWrapper(input);
    const value = wrapper?.type ?? getMessageData(input)?.type;
    if (value === 1 || String(value).toLowerCase() === "group") return "group";
    return "user";
}

function getThreadId(
    input: unknown,
    data: Record<string, unknown>,
    threadType: StoredMessageThreadType,
): string | undefined {
    const wrapper = getWrapper(input);
    const explicitThreadId = asString(wrapper?.threadId ?? wrapper?.thread_id);
    if (explicitThreadId) return explicitThreadId;

    if (threadType === "group") {
        return asString(data.idTo ?? data.groupId ?? data.group_id ?? data.grid);
    }

    const uidFrom = asString(data.uidFrom);
    return uidFrom === "0"
        ? asString(data.idTo ?? data.uidTo ?? data.toId)
        : asString(data.uidFrom ?? data.idTo ?? data.uidTo ?? data.toId);
}

function getSenderId(data: Record<string, unknown>, ownId?: string): string | undefined {
    const senderId = asString(data.uidFrom ?? data.senderId ?? data.fromId ?? data.userId);
    if (senderId === "0") return ownId || senderId;
    return senderId;
}

function getDirection(input: unknown, data: Record<string, unknown>, ownId?: string): MessageDirection {
    const wrapper = getWrapper(input);
    if (wrapper?.isSelf === true || data.uidFrom === "0") return "outbound";
    const senderId = getSenderId(data, ownId);
    return senderId && ownId && senderId === ownId ? "outbound" : "inbound";
}

function getTimestamp(data: Record<string, unknown>): number | undefined {
    const rawTimestamp = asNumber(data.ts ?? data.timestamp ?? data.time);
    if (!rawTimestamp) return undefined;
    return rawTimestamp < 1000000000000 ? rawTimestamp * 1000 : rawTimestamp;
}

function getContentRecord(data: Record<string, unknown>): Record<string, unknown> | undefined {
    return isRecord(data.content) ? data.content : undefined;
}

function getMessageText(data: Record<string, unknown>): string | undefined {
    const content = data.content;
    if (typeof content === "string") return content;

    const contentRecord = getContentRecord(data);
    if (!contentRecord) return asString(data.msg ?? data.text ?? data.message);

    for (const key of ["msg", "text", "title", "description", "desc", "href", "url", "name"]) {
        const value = asString(contentRecord[key]);
        if (value) return value;
    }

    return asString(data.msg ?? data.text ?? data.message);
}

function getAttachments(data: Record<string, unknown>): unknown[] | undefined {
    const directAttachments = data.attachments ?? data.attachment;
    if (Array.isArray(directAttachments)) return directAttachments;
    if (directAttachments !== undefined) return [directAttachments];

    const contentRecord = getContentRecord(data);
    if (!contentRecord) return undefined;

    const hasAttachmentShape = ["href", "thumb", "params", "action", "media", "fileUrl"].some((key) => key in contentRecord);
    return hasAttachmentShape ? [contentRecord] : undefined;
}

function getContentKind(data: Record<string, unknown>): string | undefined {
    const contentRecord = getContentRecord(data);
    return asString(contentRecord?.type ?? data.msgType ?? data.type);
}

function getSenderAvatar(data: Record<string, unknown>): string | undefined {
    return asString(data.avatar ?? data.avatar_25 ?? data.senderAvatar ?? data.userAvatar ?? data.avt);
}

function buildMessageId(
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
    data: Record<string, unknown>,
): string {
    const primary = asString(data.msgId ?? data.cliMsgId ?? data.realMsgId ?? data.actionId);
    if (primary) return hash([accountId, threadType, threadId, primary].join("|"));

    const fallback = [
        accountId,
        threadType,
        threadId,
        asString(data.uidFrom),
        asString(data.idTo),
        asString(data.ts),
        asString(data.msgType),
        stringifyStable(data.content),
    ].join("|");
    return hash(fallback);
}

export function normalizeStoredMessage(
    accountId: string,
    ownId: string | undefined,
    input: unknown,
    typeHint?: StoredMessageThreadType,
    syncedAt: string = new Date().toISOString(),
): StoredSyncedMessage | undefined {
    const data = getMessageData(input);
    if (!data) return undefined;

    const threadType = normalizeThreadType(input, typeHint);
    const threadId = getThreadId(input, data, threadType);
    if (!threadId) return undefined;

    const timestamp = getTimestamp(data);
    const messageText = getMessageText(data);
    const contentKind = getContentKind(data);

    return {
        message_id: buildMessageId(accountId, threadType, threadId, data),
        account_id: accountId,
        thread_id: threadId,
        thread_type: threadType,
        direction: getDirection(input, data, ownId),
        sender_id: getSenderId(data, ownId),
        sender_name: asString(data.dName ?? data.senderName ?? data.displayName),
        sender_avatar: getSenderAvatar(data),
        message_text: messageText,
        message_type: asString(data.msgType ?? contentKind),
        status: asNumber(data.status),
        timestamp,
        sent_at: timestamp ? new Date(timestamp).toISOString() : undefined,
        synced_at: syncedAt,
        updated_at: syncedAt,
        action_id: asString(data.actionId),
        msg_id: asString(data.msgId),
        cli_msg_id: asString(data.cliMsgId),
        real_msg_id: asString(data.realMsgId),
        content_kind: contentKind,
        attachments: getAttachments(data),
        quote: data.quote,
        raw: data,
    };
}

export function normalizeStoredMessages(
    accountId: string,
    ownId: string | undefined,
    inputs: unknown[],
    typeHint?: StoredMessageThreadType,
): StoredSyncedMessage[] {
    const syncedAt = new Date().toISOString();
    return inputs
        .map((input) => normalizeStoredMessage(accountId, ownId, input, typeHint, syncedAt))
        .filter((message): message is StoredSyncedMessage => !!message);
}
