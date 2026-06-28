import { ApiError, apiRequest, type ApiEnvelope } from "../../shared/api/client";
import type {
    EnqueueRecentMessagesResponse,
    MessageListFilters,
    MessageListResponse,
    MessageConversationFilters,
    MessageConversationsResponse,
    MessageReplySuggestionParams,
    MessageReplySuggestionResponse,
    RecentSyncQueueSnapshot,
    ResolveMessageThreadIdentitiesParams,
    ResolveMessageThreadIdentitiesResponse,
    SaveConversationEventParams,
    SaveConversationEventResponse,
    SendThreadMessageParams,
    SendThreadMessageResponse,
    MessageStats,
    MessageSyncRun,
    MessageThreadParams,
    MessageThreadResponse,
    MessageThreadState,
    MessageThreadType,
    SyncMessagesParams,
    SyncMessagesResponse,
    SyncConversationToCrmParams,
    SyncConversationToCrmResponse,
    SyncRecentMessagesParams,
    SyncRecentMessagesResponse,
    SyncedMessage,
    UpdateMessageThreadStateParams,
    UpdateMessageInput,
} from "./messageTypes";

type QueryValue = string | number | boolean | null | undefined;

function appendQueryParam(params: URLSearchParams, key: string, value: QueryValue): void {
    if (value === undefined || value === null || value === "") return;
    params.set(key, String(value));
}

function buildConversationQuery(filters: MessageConversationFilters = {}): string {
    const params = new URLSearchParams();
    appendQueryParam(params, "accountId", filters.accountId);
    appendQueryParam(params, "threadType", filters.threadType);
    appendQueryParam(params, "status", filters.status);
    appendQueryParam(params, "q", filters.q);
    appendQueryParam(params, "pinned", filters.pinned);
    appendQueryParam(params, "limit", filters.limit);
    appendQueryParam(params, "offset", filters.offset);

    return params.size ? `?${params.toString()}` : "";
}

function buildThreadPath(accountId: string, threadType: MessageThreadType, threadId: string): string {
    return [
        "/messages",
        encodeURIComponent(accountId),
        "thread",
        encodeURIComponent(threadType),
        encodeURIComponent(threadId),
    ].join("/");
}

async function apiFormRequest<T>(path: string, body: FormData): Promise<T> {
    const response = await fetch(path, {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
    });

    let json: ApiEnvelope<T>;
    try {
        json = (await response.json()) as ApiEnvelope<T>;
    } catch {
        throw new ApiError(`Invalid JSON response from ${path}`, response.status);
    }

    if (!response.ok || !json.ok) {
        const error = json.ok ? response.statusText || "Request failed" : json.error;
        throw new ApiError(error, response.status, json.ok ? undefined : json.data);
    }

    return json.data;
}

function buildPaginationQuery(limit?: number | null, offset?: number | null): string {
    const params = new URLSearchParams();
    appendQueryParam(params, "limit", limit);
    appendQueryParam(params, "offset", offset);

    return params.size ? `?${params.toString()}` : "";
}

function buildMessageListQuery(filters: MessageListFilters = {}): string {
    const params = new URLSearchParams();
    appendQueryParam(params, "q", filters.q);
    appendQueryParam(params, "threadId", filters.threadId);
    appendQueryParam(params, "threadType", filters.threadType);
    appendQueryParam(params, "direction", filters.direction);
    appendQueryParam(params, "includeHidden", filters.includeHidden);
    appendQueryParam(params, "pinned", filters.pinned);
    appendQueryParam(params, "from", filters.from);
    appendQueryParam(params, "to", filters.to);
    appendQueryParam(params, "limit", filters.limit);
    appendQueryParam(params, "offset", filters.offset);

    return params.size ? `?${params.toString()}` : "";
}

export function getMessageConversations(
    filters?: MessageConversationFilters,
): Promise<MessageConversationsResponse> {
    const path = `/messages/inbox/conversations${buildConversationQuery(filters)}`;
    return apiRequest<MessageConversationsResponse>(path);
}

export function getMessageThread(params: MessageThreadParams): Promise<MessageThreadResponse> {
    const path = buildThreadPath(params.accountId, params.threadType, params.threadId);
    return apiRequest<MessageThreadResponse>(`${path}${buildPaginationQuery(params.limit, params.offset)}`);
}

export function getMessageStats(accountId: string): Promise<MessageStats> {
    return apiRequest<MessageStats>(`/messages/${encodeURIComponent(accountId)}/stats`);
}

export function getMessageSyncRuns(accountId: string, limit = 30): Promise<MessageSyncRun[]> {
    const query = new URLSearchParams({ limit: String(limit) }).toString();
    return apiRequest<MessageSyncRun[]>(`/messages/${encodeURIComponent(accountId)}/sync-runs?${query}`);
}

export function getMessages(accountId: string, filters?: MessageListFilters): Promise<MessageListResponse> {
    return apiRequest<MessageListResponse>(`/messages/${encodeURIComponent(accountId)}${buildMessageListQuery(filters)}`);
}

export function updateMessage(accountId: string, messageId: string, body: UpdateMessageInput): Promise<SyncedMessage> {
    return apiRequest<SyncedMessage>(
        `/messages/${encodeURIComponent(accountId)}/${encodeURIComponent(messageId)}`,
        {
            method: "PATCH",
            body,
        },
    );
}

export function hideMessage(accountId: string, messageId: string): Promise<SyncedMessage> {
    return apiRequest<SyncedMessage>(`/messages/${encodeURIComponent(accountId)}/${encodeURIComponent(messageId)}`, {
        method: "DELETE",
    });
}

export function updateMessageThreadState(params: UpdateMessageThreadStateParams): Promise<MessageThreadState> {
    const { accountId, threadType, threadId, handled, pinned, tags, note, handledBy } = params;

    return apiRequest<MessageThreadState>(buildThreadPath(accountId, threadType, threadId), {
        method: "PATCH",
        body: {
            handled,
            pinned,
            tags,
            note,
            handledBy,
        },
    });
}

export function suggestMessageReply(params: MessageReplySuggestionParams): Promise<MessageReplySuggestionResponse> {
    return apiRequest<MessageReplySuggestionResponse>(
        `${buildThreadPath(params.accountId, params.threadType, params.threadId)}/ai-suggest`,
        {
            method: "POST",
            body: {
                instruction: params.instruction,
            },
        },
    );
}

export function sendThreadMessage(params: SendThreadMessageParams): Promise<SendThreadMessageResponse> {
    const text = params.text.trim();
    const attachments = params.attachments?.filter(Boolean) ?? [];
    const path = `${buildThreadPath(params.accountId, params.threadType, params.threadId)}/send`;

    if (attachments.length) {
        const form = new FormData();
        form.set("text", text);
        attachments.forEach((attachment) => form.append("attachments", attachment, attachment.name));

        return apiFormRequest<SendThreadMessageResponse>(path, form);
    }

    return apiRequest<SendThreadMessageResponse>(
        path,
        {
            method: "POST",
            body: {
                text,
            },
        },
    );
}

export function saveConversationEvent(params: SaveConversationEventParams): Promise<SaveConversationEventResponse> {
    return apiRequest<SaveConversationEventResponse>("/phase1/webhooks/zalo-event", {
        method: "POST",
        body: {
            account_id: params.accountId,
            event_name: "message",
            thread_id: params.threadId,
            thread_type: params.threadType,
            sender_id: params.senderId,
            sender_name: params.senderName,
            message_text: params.messageText,
            message_type: params.messageType,
            message_id: params.messageId,
            sent_at: params.sentAt,
            raw: params.raw,
        },
    });
}

export function syncConversationToCrm(
    params: SyncConversationToCrmParams,
): Promise<SyncConversationToCrmResponse> {
    return apiRequest<SyncConversationToCrmResponse>("/phase1/zalo-crm/sync-conversation", {
        method: "POST",
        body: {
            event_id: params.eventId,
            account_id: params.accountId,
        },
    });
}

export function syncRecentMessages(params: SyncRecentMessagesParams): Promise<SyncRecentMessagesResponse> {
    return apiRequest<SyncRecentMessagesResponse>(`/messages/${encodeURIComponent(params.accountId)}/sync/recent`, {
        method: "POST",
        body: {
            maxBatches: params.maxBatches ?? 5,
        },
    });
}

export function syncMessages(params: SyncMessagesParams): Promise<SyncMessagesResponse> {
    return apiRequest<SyncMessagesResponse>(`/messages/${encodeURIComponent(params.accountId)}/sync`, {
        method: "POST",
        body: {
            mode: params.mode,
            threadType: params.threadType,
            threadId: params.threadId?.trim() || undefined,
            limitPerThread: params.limitPerThread ?? 50,
            maxThreads: params.maxThreads ?? 25,
        },
    });
}

export function enqueueRecentMessagesSync(params: SyncRecentMessagesParams): Promise<EnqueueRecentMessagesResponse> {
    return apiRequest<EnqueueRecentMessagesResponse>(`/messages/${encodeURIComponent(params.accountId)}/sync/recent`, {
        method: "POST",
        body: {
            maxBatches: params.maxBatches ?? 5,
            background: true,
        },
    });
}

export function resolveMessageThreadIdentities(
    params: ResolveMessageThreadIdentitiesParams,
): Promise<ResolveMessageThreadIdentitiesResponse> {
    return apiRequest<ResolveMessageThreadIdentitiesResponse>(
        `/messages/${encodeURIComponent(params.accountId)}/thread-identities/resolve`,
        {
            method: "POST",
            body: {
                threads: params.threads,
            },
        },
    );
}

export function getRecentSyncQueueStatus(accountId?: string): Promise<RecentSyncQueueSnapshot> {
    const query = accountId ? `?accountId=${encodeURIComponent(accountId)}` : "";
    return apiRequest<RecentSyncQueueSnapshot>(`/messages/sync/recent/queue${query}`);
}
