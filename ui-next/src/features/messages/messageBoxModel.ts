import type { MessageConversationSummary, MessageThreadType, SyncedMessage } from "./messageTypes";

export type ListenerRefreshHint = {
    shouldRefresh: boolean;
    threadId?: string;
    threadType?: MessageThreadType;
};

type RecordValue = Record<string, unknown>;

export function buildThreadKey(accountId: string, threadType: MessageThreadType, threadId: string) {
    return `${accountId}:${threadType}:${threadId}`;
}

function isRecord(value: unknown): value is RecordValue {
    return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function stringValue(value: unknown): string | undefined {
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function firstString(record: RecordValue, keys: string[]): string | undefined {
    for (const key of keys) {
        const value = stringValue(record[key]);
        if (value) return value;
    }
    return undefined;
}

function detectThreadType(value: unknown): MessageThreadType | undefined {
    if (value === 1 || String(value).toLowerCase() === "group") return "group";
    if (value === 0 || String(value).toLowerCase() === "user") return "user";
    return undefined;
}

function firstValidTimeMs(...values: Array<string | undefined>) {
    for (const value of values) {
        const parsed = value ? Date.parse(value) : Number.NaN;
        if (Number.isFinite(parsed)) return parsed;
    }
    return undefined;
}

export function conversationTitle(conversation: MessageConversationSummary) {
    return conversation.thread_label || conversation.latest_message?.sender_name || conversation.thread_id;
}

export function conversationInitials(conversation: MessageConversationSummary) {
    const words = conversationTitle(conversation)
        .split(/\s+/)
        .map((part) => part.trim())
        .filter(Boolean);
    const initials = words
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");
    return initials || "#";
}

export function conversationPreview(conversation: MessageConversationSummary) {
    const text = conversation.latest_message?.message_text?.trim();
    if (text) return text;
    if (conversation.latest_message?.attachments?.length) return "Đã gửi tệp đính kèm";
    return "Chưa có nội dung văn bản";
}

export function messageTimeMs(message?: SyncedMessage) {
    if (!message) return 0;
    if (typeof message.timestamp === "number" && Number.isFinite(message.timestamp)) return message.timestamp;

    return firstValidTimeMs(message.sent_at, message.synced_at, message.updated_at) ?? 0;
}

export function conversationTimeMs(conversation: MessageConversationSummary) {
    return firstValidTimeMs(conversation.latest_message_at) ?? messageTimeMs(conversation.latest_message);
}

export function formatConversationTime(value?: string) {
    if (!value) return "Chưa có thời gian";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
}

export function conversationMatchesMessage(
    conversation: Pick<MessageConversationSummary, "account_id" | "thread_id" | "thread_type">,
    message: Pick<SyncedMessage, "account_id" | "thread_id" | "thread_type">,
) {
    return (
        conversation.account_id === message.account_id &&
        conversation.thread_id === message.thread_id &&
        conversation.thread_type === message.thread_type
    );
}

export function sortMessageBoxConversations(conversations: MessageConversationSummary[]) {
    return [...conversations].sort((left, right) => {
        if (Boolean(left.pinned) !== Boolean(right.pinned)) return left.pinned ? -1 : 1;
        return conversationTimeMs(right) - conversationTimeMs(left);
    });
}

function firstListenerRecord(payload: unknown): RecordValue | undefined {
    if (isRecord(payload)) return payload;
    if (Array.isArray(payload)) {
        for (const item of payload) {
            if (isRecord(item)) return item;
        }
    }
    return undefined;
}

export function classifyListenerEvent(eventName: string, payload: unknown): ListenerRefreshHint {
    if (eventName !== "message" && eventName !== "old_messages") return { shouldRefresh: false };

    const record = firstListenerRecord(payload);
    if (!record) return { shouldRefresh: true };

    const threadId = firstString(record, [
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
    ]);
    const threadType = detectThreadType(record.type ?? record.threadType ?? record.thread_type);

    return { shouldRefresh: true, threadId, threadType };
}
