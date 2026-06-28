export type MessageThreadType = "user" | "group";

export type MessageDirection = "inbound" | "outbound";

export type MessageSyncMode = "thread" | "groups" | "known_threads";

export type ThreadStatusFilter = "all" | "handled" | "unhandled";

export type ConversationStatusFilter = ThreadStatusFilter;

export type MessageConversationSummary = {
    account_id: string;
    thread_id: string;
    thread_type: MessageThreadType;
    thread_key: string;
    handled: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
    message_count: number;
    inbound_count: number;
    outbound_count: number;
    unhandled_count: number;
    latest_message?: SyncedMessage;
    latest_message_at?: string;
    latest_inbound_at?: string;
    latest_outbound_at?: string;
    thread_label?: string;
    thread_avatar?: string;
};

export type ResolveMessageThreadIdentityTarget = {
    threadId: string;
    threadType: MessageThreadType;
};

export type ResolvedMessageThreadIdentity = {
    account_id: string;
    thread_id: string;
    thread_type: MessageThreadType;
    label?: string;
    avatar?: string;
    source: "api" | "snapshot" | "message" | "manual";
    resolved_at: string;
};

export type FailedMessageThreadIdentity = ResolveMessageThreadIdentityTarget & {
    error: string;
};

export type ResolveMessageThreadIdentitiesParams = {
    accountId: string;
    threads: ResolveMessageThreadIdentityTarget[];
};

export type ResolveMessageThreadIdentitiesResponse = {
    requested: number;
    resolved: ResolvedMessageThreadIdentity[];
    failed: FailedMessageThreadIdentity[];
};

export type SyncedMessage = {
    message_id: string;
    account_id: string;
    thread_id: string;
    thread_type: MessageThreadType;
    direction: MessageDirection;
    synced_at: string;
    updated_at: string;
    sender_id?: string;
    sender_name?: string;
    sender_avatar?: string;
    message_text?: string;
    message_type?: string;
    status?: number;
    timestamp?: number;
    sent_at?: string;
    action_id?: string;
    msg_id?: string;
    cli_msg_id?: string;
    real_msg_id?: string;
    content_kind?: string;
    attachments?: unknown[];
    quote?: unknown;
    raw?: unknown;
    hidden?: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
};

export type MessageThreadState = {
    account_id: string;
    thread_id: string;
    thread_type: MessageThreadType;
    handled: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
    handled_at?: string;
    handled_by?: string;
    updated_at: string;
};

export type MessageConversationFilters = {
    accountId?: string | null;
    threadType?: MessageThreadType | null;
    status?: ThreadStatusFilter | null;
    q?: string | null;
    pinned?: boolean | null;
    limit?: number | null;
    offset?: number | null;
};

export type MessageConversationsResponse = {
    items: MessageConversationSummary[];
    total: number;
    limit: number;
    offset: number;
};

export type MessageThreadParams = {
    accountId: string;
    threadType: MessageThreadType;
    threadId: string;
    limit?: number | null;
    offset?: number | null;
};

export type MessageListFilters = {
    q?: string | null;
    threadId?: string | null;
    threadType?: MessageThreadType | null;
    direction?: MessageDirection | null;
    includeHidden?: boolean | null;
    pinned?: boolean | null;
    from?: string | null;
    to?: string | null;
    limit?: number | null;
    offset?: number | null;
};

export type MessageListResponse = {
    items: SyncedMessage[];
    total: number;
    limit: number;
    offset: number;
};

export type UpdateMessageInput = {
    hidden?: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
};

export type MessageThreadResponse = {
    items: SyncedMessage[];
    total: number;
    state?: MessageThreadState | null;
    limit: number;
    offset: number;
};

export type SaveConversationEventParams = {
    accountId: string;
    threadId: string;
    threadType: MessageThreadType;
    senderId?: string;
    senderName?: string;
    messageText?: string;
    messageType?: string;
    messageId?: string;
    sentAt?: string;
    raw?: unknown;
};

export type SavedConversationEvent = {
    event_id: string;
    account_id: string;
    thread_id: string;
    thread_type: MessageThreadType | string;
    direction?: MessageDirection;
    message_text?: string;
    raw?: unknown;
    created_at?: string;
};

export type SaveConversationEventResponse = {
    event: SavedConversationEvent;
    notification?: unknown;
};

export type SyncConversationToCrmParams = {
    eventId: string;
    accountId: string;
};

export type SyncConversationToCrmResponse = Record<string, unknown>;

export type MessageReplySuggestionParams = {
    accountId: string;
    threadType: MessageThreadType;
    threadId: string;
    instruction?: string;
};

export type MessageReplySuggestionResponse = {
    text: string;
};

export type SendThreadMessageParams = {
    accountId: string;
    threadType: MessageThreadType;
    threadId: string;
    text: string;
    attachments?: File[];
};

export type SendThreadMessageResponse = {
    response: unknown;
    message?: SyncedMessage;
};

export type UpdateMessageThreadStateParams = {
    accountId: string;
    threadType: MessageThreadType;
    threadId: string;
    handled?: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
    handledBy?: string;
};

export type SyncRecentMessagesParams = {
    accountId: string;
    maxBatches?: number | null;
};

export type SyncMessagesParams = {
    accountId: string;
    mode: MessageSyncMode;
    threadType: MessageThreadType;
    threadId?: string;
    limitPerThread?: number | null;
    maxThreads?: number | null;
};

export type SyncMessagesResponse = {
    run: MessageSyncRun;
    stats: MessageStats;
};

export type MessageSyncError = {
    thread_id?: string;
    thread_type?: MessageThreadType;
    message: string;
};

export type MessageSyncRun = {
    sync_id: string;
    account_id: string;
    thread_id?: string;
    thread_type?: MessageThreadType;
    mode: string;
    status: "running" | "success" | "partial" | "failed";
    requested_limit: number;
    scanned_threads: number;
    fetched: number;
    inserted: number;
    updated: number;
    duplicates: number;
    errors: MessageSyncError[];
    started_at: string;
    finished_at?: string;
    recent_counts?: SyncRecentMessageCounts;
    cursor?: {
        lastActionId?: string;
        lastActionIdOther?: string;
    };
};

export type SyncRecentMessageCounts = {
    msgs: number;
    groupMsgs: number;
    pageMsgs: number;
    clearUnreads: number;
};

export type MessageStats = {
    total: number;
    visible: number;
    hidden: number;
    pinned: number;
    threads: number;
    groups: number;
    users: number;
    inbound: number;
    outbound: number;
    lastMessageAt?: string;
    lastSyncedAt?: string;
    lastRun?: MessageSyncRun;
    lastError?: MessageSyncRun;
};

export type SyncRecentMessagesResponse = {
    run: MessageSyncRun;
    counts?: SyncRecentMessageCounts;
    more: number;
    batches: number;
    stats: MessageStats;
};

export type RecentSyncQueueJob = {
    syncId: string;
    accountId: string;
    status: "queued" | "running";
    position?: number;
    maxBatches: number;
    enqueuedAt: string;
    startedAt?: string;
};

export type RecentSyncQueueSnapshot = {
    maxConcurrent: number;
    runningCount: number;
    queuedCount: number;
    pendingCount: number;
    running: RecentSyncQueueJob[];
    queued: RecentSyncQueueJob[];
};

export type EnqueueRecentMessagesResponse = {
    accepted: boolean;
    run: MessageSyncRun;
    queue: RecentSyncQueueSnapshot;
};
