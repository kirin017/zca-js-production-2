import "./env.ts";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readJsonFile, writeJsonFileAtomic } from "./json-file.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR ?? join(__dirname, "..", "data");
const FILE = join(DATA_DIR, "store.json");
const METHOD_STATUS_FILE = join(DATA_DIR, "method-status.json");

export function getDataDir(): string {
    return DATA_DIR;
}

export type StoredSession = {
    accountId: string;
    imei: string;
    userAgent: string;
    cookie: unknown;
    ip?: string;
    language?: string;
    proxyUrl?: string;
    displayName?: string;
    ownId?: string;
    loginAt: string;
};

export type StoredProxy = {
    id: string;
    label: string;
    url: string;
    addedAt: string;
};

export type StoredAccountProfile = {
    userId: string;
    displayName?: string;
    zaloName?: string;
    status?: string;
    avatar?: string;
    syncedAt: string;
    source: "api" | "mcp";
};

export type StoredFriendSummary = {
    userId: string;
    displayName?: string;
    zaloName?: string;
    username?: string;
    avatar?: string;
    status?: string;
};

export type StoredGroupSummary = {
    groupId: string;
    name: string;
    totalMember?: number;
    avatar?: string;
    type?: number;
};

export type StoredSyncList<T> = {
    total: number;
    syncedAt: string;
    source: "api" | "mcp";
    items: T[];
};

export type StoredAccountStatus = {
    ok: boolean;
    message: string;
    checkedAt: string;
    source: "api" | "mcp";
};

export type StoredAccountSnapshot = {
    accountId: string;
    ownId?: string;
    displayName?: string;
    proxyUrl?: string;
    loginAt?: string;
    lastStatus?: StoredAccountStatus;
    profile?: StoredAccountProfile;
    friends?: StoredSyncList<StoredFriendSummary>;
    groups?: StoredSyncList<StoredGroupSummary>;
};

export type StoredPayment = {
    orderCode: number;
    accountId?: string;
    threadId?: string;
    threadType?: number;
    customerId?: string;
    customerName?: string;
    paymentLinkId?: string;
    description: string;
    amount: number;
    amountPaid: number;
    amountRemaining: number;
    status: string;
    checkoutUrl?: string;
    qrCode?: string;
    bin?: string;
    accountNumber?: string;
    accountName?: string;
    cancelUrl?: string;
    returnUrl?: string;
    expiresAt?: number;
    createdAt: string;
    updatedAt: string;
    lastWebhookAt?: string;
    notifiedPaidAt?: string;
    cancellationReason?: string;
    metadata?: Record<string, unknown>;
    transactions?: unknown[];
};

export type StoredBotLogLevel = "info" | "warn" | "error";

export type StoredBotLog = {
    id: string;
    accountId: string;
    level: StoredBotLogLevel;
    event: string;
    message: string;
    createdAt: string;
    threadId?: string;
    threadType?: number;
    meta?: Record<string, unknown>;
};

export type StoredConversationTurn = {
    role: "user" | "assistant";
    content: string;
    createdAt: string;
    senderId?: string;
    senderName?: string;
};

export type StoredBotThreadMemory = {
    accountId: string;
    threadKey: string;
    threadId: string;
    threadType: number;
    userId?: string;
    userName?: string;
    summary: string[];
    recentTurns: StoredConversationTurn[];
    updatedAt: string;
};

export type StoredBotMemoryEntity = {
    type: "person" | "group" | "phone" | "intent";
    key: string;
    label: string;
    value?: string;
    source: "chat" | "snapshot";
    lastMentionedAt: string;
};

export type StoredBotUserMemory = {
    accountId: string;
    userId: string;
    displayName?: string;
    summary: string[];
    pendingTask?: string;
    recentEntities: StoredBotMemoryEntity[];
    updatedAt: string;
};

export type Phase1AccountKind = "new_sim" | "clone_hard" | "brand" | "test";
export type Phase1AccountRole = "scan" | "friend" | "invite" | "group_care" | "inbox_sale" | "cskh";
export type Phase1AccountStatus = "warming" | "active" | "limited" | "reported" | "locked";
export type Phase1CustomerStage =
    | "new_lead"
    | "engaged"
    | "sales_ready"
    | "ordered"
    | "paid"
    | "cskh"
    | "repeat"
    | "lost"
    | "opt_out";
export type Phase1ActionType =
    | "resolve_phone"
    | "inspect_group"
    | "join_group"
    | "scan_group_member"
    | "send_message"
    | "send_friend_request"
    | "invite_group"
    | "post_group"
    | "update_profile";
export type Phase1ActionStatus = "queued" | "approved" | "running" | "success" | "failed" | "skipped" | "blocked";
export type Phase1TargetType = "user" | "group" | "phone" | "group_link";
export type Phase1ThreadType = "user" | "group";
export type Phase1NotificationType = "new_inbox" | "sla_overdue" | "account_risk" | "queue_failed";
export type Phase1NotificationStatus = "sent" | "read" | "failed";
export type Phase1AgentJobType =
    | "discover_sources"
    | "inspect_candidates"
    | "score_candidates"
    | "analyze_care_sample"
    | "build_mapping"
    | "generate_content"
    | "build_queue"
    | "run_approved_queue"
    | "audit_campaign";
export type Phase1AgentJobStatus = "queued" | "running" | "success" | "failed" | "blocked" | "cancelled";

export type Phase1InviteCluster =
    | "GR SĂN SALE"
    | "GR KIẾM TIỀN"
    | "GR ĂN LÀNH - SỐNG KHỎE"
    | "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP";

export type Phase1InviteCandidateStatus =
    | "pending"
    | "approved"
    | "skipped"
    | "queued"
    | "sent"
    | "failed"
    | "paused";

export type Phase1InviteEventType =
    | "generated"
    | "approved"
    | "skipped"
    | "message_edited"
    | "queued"
    | "sent"
    | "failed"
    | "paused"
    | "manual_note";

export type StoredInviteTargetGroup = {
    target_group_id: string;
    target_group_name: string;
    target_link: string;
    canonical_cluster: Phase1InviteCluster;
    owner_account?: string;
    is_permission_ready: boolean;
    is_setting_ready: boolean;
    is_description_ready: boolean;
    is_link_enabled: boolean;
    is_avatar_ready: boolean;
    is_content_ready: boolean;
    is_pull_content_ready: boolean;
    traffic_status: "ready" | "not_ready" | "paused";
    raw?: unknown;
    created_at: string;
    updated_at: string;
};

export type StoredInviteSourceGroup = {
    source_group_id: string;
    source_group_name?: string;
    source_link?: string;
    source_account?: string;
    classification?: string;
    priority?: string;
    canonical_cluster: Phase1InviteCluster;
    recommended_target_group?: string;
    matched_target_group_id?: string;
    conversion_score?: number;
    member_count?: number;
    access_status?: string;
    matched_keywords: string[];
    status: "active" | "needs_review" | "paused" | "rejected";
    pause_reason?: string;
    raw?: unknown;
    created_at: string;
    updated_at: string;
};

export type StoredInviteCandidate = {
    candidate_id: string;
    recipient_id: string;
    recipient_display_name?: string;
    source_group_id: string;
    source_group_name?: string;
    target_group_id: string;
    target_group_name: string;
    target_link: string;
    sending_account_id?: string;
    campaign_id: string;
    template_key: Phase1InviteCluster;
    message_text: string;
    approval_status: Phase1InviteCandidateStatus;
    risk_flags: string[];
    reason?: string;
    action_id?: string;
    created_at: string;
    updated_at: string;
    approved_at?: string;
    skipped_at?: string;
    queued_at?: string;
    sent_at?: string;
    failed_at?: string;
};

export type StoredInviteEvent = {
    event_id: string;
    candidate_id: string;
    event_type: Phase1InviteEventType;
    operator?: string;
    event_payload?: Record<string, unknown>;
    created_at: string;
};

export type StoredZaloAccount = {
    account_id: string;
    phone?: string;
    kind?: Phase1AccountKind;
    role: Phase1AccountRole;
    status: Phase1AccountStatus;
    owner?: string;
    campaign_id?: string;
    profile_set_id?: string;
    daily_limits?: Partial<Record<Phase1ActionType, number>>;
    risk_flags: string[];
    last_health_check_at?: string;
    own_id?: string;
    display_name?: string;
    created_at: string;
    updated_at: string;
};

export type StoredProfileSet = {
    profile_set_id: string;
    campaign_id?: string;
    avatar_path?: string;
    display_name?: string;
    bio?: string;
    target_segment?: string;
    opening_script_id?: string;
    created_at: string;
    updated_at: string;
};

export type StoredLeadSource = {
    source_id: string;
    type: string;
    campaign_id?: string;
    raw_ref?: string;
    quality_score?: number;
    created_at: string;
    updated_at: string;
};

export type StoredPhoneLead = {
    phone: string;
    source_id?: string;
    zalo_uid?: string;
    profile_name?: string;
    friend_status?: string;
    segment?: string;
    stage: Phase1CustomerStage;
    last_touch_at?: string;
    next_follow_up_at?: string;
    raw?: unknown;
    created_at: string;
    updated_at: string;
};

export type StoredGroupCandidate = {
    group_link: string;
    group_id?: string;
    name?: string;
    member_count?: number;
    keywords: string[];
    score?: number;
    score_breakdown?: Record<string, number>;
    status: "new" | "inspected" | "priority" | "joined" | "rejected" | "error";
    source_id?: string;
    recommended_action?: string;
    raw?: unknown;
    created_at: string;
    updated_at: string;
};

export type StoredGroupMember = {
    group_id: string;
    zalo_uid: string;
    name?: string;
    gender?: "male" | "female" | "unknown";
    gender_raw?: unknown;
    gender_updated_at?: string;
    source_id?: string;
    stage: Phase1CustomerStage;
    tags: string[];
    raw?: unknown;
    created_at: string;
    updated_at: string;
};

export type StoredActionQueueItem = {
    action_id: string;
    type: Phase1ActionType;
    account_id: string;
    target_type: Phase1TargetType;
    target_id: string;
    campaign_id?: string;
    template_id?: string;
    payload?: Record<string, unknown>;
    status: Phase1ActionStatus;
    reason?: string;
    result?: unknown;
    error?: string;
    content_hash?: string;
    created_at: string;
    updated_at: string;
    approved_at?: string;
    started_at?: string;
    executed_at?: string;
    claimed_by?: string;
    attempt_count?: number;
};

export type StoredConversationEvent = {
    event_id: string;
    account_id: string;
    thread_id: string;
    thread_type: Phase1ThreadType;
    direction: "inbound" | "outbound";
    message_text?: string;
    attachments?: unknown[];
    campaign_id?: string;
    source_id?: string;
    zalo_crm_thread_url?: string;
    raw?: unknown;
    created_at: string;
};

export type StoredMessageThreadType = "user" | "group";
export type StoredMessageDirection = "inbound" | "outbound";
export type StoredMessageSyncMode = "thread" | "groups" | "known_threads" | "recent";
export type StoredMessageSyncStatus = "running" | "success" | "partial" | "failed";

export type StoredSyncedMessage = {
    message_id: string;
    account_id: string;
    thread_id: string;
    thread_type: StoredMessageThreadType;
    direction: StoredMessageDirection;
    sender_id?: string;
    sender_name?: string;
    sender_avatar?: string;
    message_text?: string;
    message_type?: string;
    status?: number;
    timestamp?: number;
    sent_at?: string;
    synced_at: string;
    updated_at: string;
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

export type StoredMessageSyncError = {
    thread_id?: string;
    thread_type?: StoredMessageThreadType;
    message: string;
};

export type StoredMessageSyncRun = {
    sync_id: string;
    account_id: string;
    thread_id?: string;
    thread_type?: StoredMessageThreadType;
    mode: StoredMessageSyncMode;
    status: StoredMessageSyncStatus;
    requested_limit: number;
    scanned_threads: number;
    fetched: number;
    inserted: number;
    updated: number;
    duplicates: number;
    errors: StoredMessageSyncError[];
    started_at: string;
    finished_at?: string;
    recent_counts?: {
        msgs: number;
        groupMsgs: number;
        pageMsgs: number;
        clearUnreads: number;
    };
    cursor?: {
        lastActionId?: string;
        lastActionIdOther?: string;
    };
};

export type StoredMessageFilters = {
    accountId?: string;
    q?: string;
    threadId?: string;
    threadType?: StoredMessageThreadType;
    direction?: StoredMessageDirection;
    includeHidden?: boolean;
    pinned?: boolean;
    from?: string;
    to?: string;
    limit?: number;
    offset?: number;
};

export type StoredMessageListResult = {
    items: StoredSyncedMessage[];
    total: number;
};

export type StoredMessageUpsertResult = {
    inserted: number;
    updated: number;
    duplicates: number;
    items: StoredSyncedMessage[];
};

export type StoredMessageStats = {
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
    lastRun?: StoredMessageSyncRun;
    lastError?: StoredMessageSyncRun;
};

export type StoredMessageThreadState = {
    account_id: string;
    thread_id: string;
    thread_type: StoredMessageThreadType;
    handled: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
    handled_at?: string;
    handled_by?: string;
    updated_at: string;
};

export type StoredMessageDraftWarningCode = "placeholder" | "mojibake" | "generic_salutation" | "length";

export type StoredMessageDraftWarning = {
    code: StoredMessageDraftWarningCode;
    severity: "warning";
    message: string;
};

export type StoredMessageDraft = {
    accountId: string;
    threadType: StoredMessageThreadType;
    threadId: string;
    content: string;
    templateId?: string;
    warnings: StoredMessageDraftWarning[];
    updatedAt: string;
};

export type StoredMessageConversationSummary = {
    account_id: string;
    thread_id: string;
    thread_type: StoredMessageThreadType;
    thread_key: string;
    handled: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
    message_count: number;
    inbound_count: number;
    outbound_count: number;
    unhandled_count: number;
    latest_message?: StoredSyncedMessage;
    latest_message_at?: string;
    latest_inbound_at?: string;
    latest_outbound_at?: string;
    thread_label?: string;
    thread_avatar?: string;
};

export type StoredMessageConversationFilters = {
    accountId?: string;
    threadType?: StoredMessageThreadType;
    status?: "unhandled" | "handled" | "all";
    q?: string;
    pinned?: boolean;
    limit?: number;
    offset?: number;
};

export type StoredCustomerStageHistory = {
    history_id: string;
    customer_id: string;
    old_stage?: Phase1CustomerStage;
    new_stage: Phase1CustomerStage;
    reason?: string;
    operator?: string;
    created_at: string;
};

export type StoredNotification = {
    notification_id: string;
    type: Phase1NotificationType;
    owner?: string;
    account_id?: string;
    thread_id?: string;
    message: string;
    status: Phase1NotificationStatus;
    created_at: string;
    read_at?: string;
    error?: string;
    metadata?: Record<string, unknown>;
};

export type StoredAgentJob = {
    job_id: string;
    type: Phase1AgentJobType;
    status: Phase1AgentJobStatus;
    priority: number;
    campaign_id?: string;
    account_id?: string;
    source_id?: string;
    assigned_agent?: string;
    requested_by?: string;
    claimed_by?: string;
    input?: Record<string, unknown>;
    output?: Record<string, unknown>;
    error?: string;
    reason?: string;
    depends_on?: string[];
    action_ids?: string[];
    created_at: string;
    updated_at: string;
    started_at?: string;
    completed_at?: string;
    attempt_count?: number;
};

export type StoredContentReviewItem = {
    content_id: string;
    post_date: string;
    post_time: string;
    target_group_name: string;
    target_group_link?: string;
    target_audience_note?: string;
    generated_content: string;
    source_post_excerpt: string;
    source_sheet_row_number: number;
    review_note?: string;
    review_status?: "pending_review" | "approved" | "needs_changes";
    saved_at: string;
    updated_at: string;
};

export type SaveContentReviewItemInput = Omit<StoredContentReviewItem, "content_id" | "saved_at" | "updated_at"> & {
    content_id?: string;
    saved_at?: string;
    updated_at?: string;
};
type StoreData = {
    sessions: StoredSession[];
    proxies: StoredProxy[];
    accountSnapshots: StoredAccountSnapshot[];
    payments: StoredPayment[];
    botLogs: StoredBotLog[];
    botThreadMemories: StoredBotThreadMemory[];
    botUserMemories: StoredBotUserMemory[];
    messages: StoredSyncedMessage[];
    messageSyncRuns: StoredMessageSyncRun[];
    messageThreadStates: StoredMessageThreadState[];
    messageDrafts: StoredMessageDraft[];
    zaloAccounts: StoredZaloAccount[];
    profileSets: StoredProfileSet[];
    leadSources: StoredLeadSource[];
    phoneLeads: StoredPhoneLead[];
    groupCandidates: StoredGroupCandidate[];
    groupMembers: StoredGroupMember[];
    actionQueue: StoredActionQueueItem[];
    conversationEvents: StoredConversationEvent[];
    customerStageHistory: StoredCustomerStageHistory[];
    notifications: StoredNotification[];
    agentJobs: StoredAgentJob[];
    inviteTargetGroups: StoredInviteTargetGroup[];
    inviteSourceGroups: StoredInviteSourceGroup[];
    inviteCandidates: StoredInviteCandidate[];
    inviteEvents: StoredInviteEvent[];
    contentReviewItems: StoredContentReviewItem[];
};

function emptyStoreData(): StoreData {
    return {
        sessions: [],
        proxies: [],
        accountSnapshots: [],
        payments: [],
        botLogs: [],
        botThreadMemories: [],
        botUserMemories: [],
        messages: [],
        messageSyncRuns: [],
        messageThreadStates: [],
        messageDrafts: [],
        zaloAccounts: [],
        profileSets: [],
        leadSources: [],
        phoneLeads: [],
        groupCandidates: [],
        groupMembers: [],
        actionQueue: [],
        conversationEvents: [],
        customerStageHistory: [],
        notifications: [],
        agentJobs: [],
        inviteTargetGroups: [],
        inviteSourceGroups: [],
        inviteCandidates: [],
        inviteEvents: [],
        contentReviewItems: [],
    };
}

function isStoredMessageDraftWarning(value: unknown): value is StoredMessageDraftWarning {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const warning = value as Partial<StoredMessageDraftWarning>;
    return (
        (warning.code === "placeholder"
            || warning.code === "mojibake"
            || warning.code === "generic_salutation"
            || warning.code === "length")
        && warning.severity === "warning"
        && typeof warning.message === "string"
    );
}

function isStoredMessageDraft(value: unknown): value is StoredMessageDraft {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const draft = value as Partial<StoredMessageDraft>;
    return (
        typeof draft.accountId === "string"
        && (draft.threadType === "user" || draft.threadType === "group")
        && typeof draft.threadId === "string"
        && typeof draft.content === "string"
        && Array.isArray(draft.warnings)
        && draft.warnings.every(isStoredMessageDraftWarning)
        && typeof draft.updatedAt === "string"
    );
}

function isStoredContentReviewItem(value: unknown): value is StoredContentReviewItem {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const item = value as Partial<StoredContentReviewItem>;
    return (
        typeof item.content_id === "string"
        && typeof item.post_date === "string"
        && typeof item.post_time === "string"
        && typeof item.target_group_name === "string"
        && typeof item.generated_content === "string"
        && typeof item.source_post_excerpt === "string"
        && typeof item.source_sheet_row_number === "number"
        && typeof item.saved_at === "string"
        && typeof item.updated_at === "string"
    );
}

function contentReviewStatus(value: unknown): StoredContentReviewItem["review_status"] {
    if (value === "approved" || value === "needs_changes" || value === "pending_review") return value;
    return "pending_review";
}

function normalizeStoreData(raw: unknown): StoreData {
    if (!raw || typeof raw !== "object") return emptyStoreData();
    const data = raw as Partial<StoreData>;
    return {
        sessions: Array.isArray(data.sessions) ? data.sessions : [],
        proxies: Array.isArray(data.proxies) ? data.proxies : [],
        accountSnapshots: Array.isArray(data.accountSnapshots) ? data.accountSnapshots : [],
        payments: Array.isArray(data.payments) ? data.payments : [],
        botLogs: Array.isArray(data.botLogs) ? data.botLogs : [],
        botThreadMemories: Array.isArray(data.botThreadMemories) ? data.botThreadMemories : [],
        botUserMemories: Array.isArray(data.botUserMemories) ? data.botUserMemories : [],
        messages: Array.isArray(data.messages) ? data.messages : [],
        messageSyncRuns: Array.isArray(data.messageSyncRuns) ? data.messageSyncRuns : [],
        messageThreadStates: Array.isArray(data.messageThreadStates) ? data.messageThreadStates : [],
        messageDrafts: Array.isArray(data.messageDrafts) ? data.messageDrafts.filter(isStoredMessageDraft) : [],
        zaloAccounts: Array.isArray(data.zaloAccounts) ? data.zaloAccounts : [],
        profileSets: Array.isArray(data.profileSets) ? data.profileSets : [],
        leadSources: Array.isArray(data.leadSources) ? data.leadSources : [],
        phoneLeads: Array.isArray(data.phoneLeads) ? data.phoneLeads : [],
        groupCandidates: Array.isArray(data.groupCandidates) ? data.groupCandidates : [],
        groupMembers: Array.isArray(data.groupMembers) ? data.groupMembers : [],
        actionQueue: Array.isArray(data.actionQueue) ? data.actionQueue : [],
        conversationEvents: Array.isArray(data.conversationEvents) ? data.conversationEvents : [],
        customerStageHistory: Array.isArray(data.customerStageHistory) ? data.customerStageHistory : [],
        notifications: Array.isArray(data.notifications) ? data.notifications : [],
        agentJobs: Array.isArray(data.agentJobs) ? data.agentJobs : [],
        inviteTargetGroups: Array.isArray(data.inviteTargetGroups) ? data.inviteTargetGroups : [],
        inviteSourceGroups: Array.isArray(data.inviteSourceGroups) ? data.inviteSourceGroups : [],
        inviteCandidates: Array.isArray(data.inviteCandidates) ? data.inviteCandidates : [],
        inviteEvents: Array.isArray(data.inviteEvents) ? data.inviteEvents : [],
        contentReviewItems: Array.isArray(data.contentReviewItems)
            ? data.contentReviewItems
                .filter(isStoredContentReviewItem)
                .map((item) => ({ ...item, review_status: contentReviewStatus(item.review_status) }))
            : [],
    };
}

function read(): StoreData {
    return normalizeStoreData(readJsonFile(FILE, emptyStoreData()));
}

let cache: StoreData | null = null;

function get(): StoreData {
    if (!cache) cache = read();
    return cache;
}

function flush(): void {
    writeJsonFileAtomic(FILE, get());
}

export function loadSessions(): StoredSession[] {
    return get().sessions;
}

export function saveSession(s: StoredSession): void {
    const d = get();
    const idx = d.sessions.findIndex((x) => x.accountId === s.accountId);
    if (idx >= 0) d.sessions[idx] = s;
    else d.sessions.push(s);
    flush();
}

export function removeStoredSession(accountId: string): boolean {
    const d = get();
    const before = d.sessions.length;
    d.sessions = d.sessions.filter((x) => x.accountId !== accountId);
    if (d.sessions.length === before) return false;
    flush();
    return true;
}

export function loadProxies(): StoredProxy[] {
    return get().proxies;
}

export function saveProxy(p: StoredProxy): void {
    const d = get();
    const idx = d.proxies.findIndex((x) => x.id === p.id);
    if (idx >= 0) d.proxies[idx] = p;
    else d.proxies.push(p);
    flush();
}

export function removeStoredProxy(id: string): boolean {
    const d = get();
    const before = d.proxies.length;
    d.proxies = d.proxies.filter((x) => x.id !== id);
    if (d.proxies.length === before) return false;
    flush();
    return true;
}

export function invalidateCache(): void {
    cache = null;
}

export function loadAccountSnapshots(): StoredAccountSnapshot[] {
    return get().accountSnapshots;
}

export function getAccountSnapshot(accountId: string): StoredAccountSnapshot | undefined {
    return get().accountSnapshots.find((x) => x.accountId === accountId);
}

export function saveAccountSnapshot(snapshot: StoredAccountSnapshot): void {
    const d = get();
    const idx = d.accountSnapshots.findIndex((x) => x.accountId === snapshot.accountId);
    if (idx >= 0) d.accountSnapshots[idx] = snapshot;
    else d.accountSnapshots.push(snapshot);
    flush();
}

export function removeAccountSnapshot(accountId: string): boolean {
    const d = get();
    const before = d.accountSnapshots.length;
    d.accountSnapshots = d.accountSnapshots.filter((x) => x.accountId !== accountId);
    if (d.accountSnapshots.length === before) return false;
    flush();
    return true;
}

function paymentMatches(payment: StoredPayment, identifier: string): boolean {
    const normalized = identifier.trim();
    return normalized === String(payment.orderCode) || normalized === String(payment.paymentLinkId ?? "");
}

export function loadPayments(): StoredPayment[] {
    return get().payments;
}

export function getStoredPayment(identifier: string): StoredPayment | undefined {
    return get().payments.find((payment) => paymentMatches(payment, identifier));
}

export function savePayment(payment: StoredPayment): void {
    const d = get();
    const identifier = String(payment.paymentLinkId ?? payment.orderCode);
    const idx = d.payments.findIndex((item) => paymentMatches(item, identifier));
    if (idx >= 0) d.payments[idx] = payment;
    else d.payments.push(payment);
    d.payments.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    flush();
}

export function removeStoredPayment(identifier: string): boolean {
    const d = get();
    const before = d.payments.length;
    d.payments = d.payments.filter((item) => !paymentMatches(item, identifier));
    if (d.payments.length === before) return false;
    flush();
    return true;
}

const MAX_BOT_LOGS_PER_ACCOUNT = 300;

export function getBotLogs(accountId: string, limit: number = 200): StoredBotLog[] {
    return get()
        .botLogs
        .filter((log) => log.accountId === accountId)
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
        .slice(0, limit);
}

export function appendBotLog(log: Omit<StoredBotLog, "id" | "createdAt"> & { createdAt?: string }): StoredBotLog {
    const entry: StoredBotLog = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        createdAt: log.createdAt ?? new Date().toISOString(),
        ...log,
    };

    const d = get();
    d.botLogs.push(entry);

    const accountLogs = d.botLogs
        .filter((item) => item.accountId === entry.accountId)
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    const keepIds = new Set(accountLogs.slice(0, MAX_BOT_LOGS_PER_ACCOUNT).map((item) => item.id));

    d.botLogs = d.botLogs.filter((item) => item.accountId !== entry.accountId || keepIds.has(item.id));
    flush();
    return entry;
}

export function clearBotLogs(accountId: string): void {
    const d = get();
    d.botLogs = d.botLogs.filter((item) => item.accountId !== accountId);
    flush();
}

const MAX_BOT_THREAD_MEMORIES_PER_ACCOUNT = 200;
const MAX_BOT_USER_MEMORIES_PER_ACCOUNT = 500;

export function getBotThreadMemory(accountId: string, threadKey: string): StoredBotThreadMemory | undefined {
    return get().botThreadMemories.find((item) => item.accountId === accountId && item.threadKey === threadKey);
}

export function saveBotThreadMemory(memory: StoredBotThreadMemory): void {
    const d = get();
    const idx = d.botThreadMemories.findIndex((item) => item.accountId === memory.accountId && item.threadKey === memory.threadKey);
    if (idx >= 0) d.botThreadMemories[idx] = memory;
    else d.botThreadMemories.push(memory);

    const accountItems = d.botThreadMemories
        .filter((item) => item.accountId === memory.accountId)
        .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
    const keepKeys = new Set(accountItems.slice(0, MAX_BOT_THREAD_MEMORIES_PER_ACCOUNT).map((item) => item.threadKey));
    d.botThreadMemories = d.botThreadMemories.filter(
        (item) => item.accountId !== memory.accountId || keepKeys.has(item.threadKey),
    );
    flush();
}

export function clearBotThreadMemories(accountId: string): void {
    const d = get();
    d.botThreadMemories = d.botThreadMemories.filter((item) => item.accountId !== accountId);
    flush();
}

export function getBotUserMemory(accountId: string, userId: string): StoredBotUserMemory | undefined {
    return get().botUserMemories.find((item) => item.accountId === accountId && item.userId === userId);
}

export function saveBotUserMemory(memory: StoredBotUserMemory): void {
    const d = get();
    const idx = d.botUserMemories.findIndex((item) => item.accountId === memory.accountId && item.userId === memory.userId);
    if (idx >= 0) d.botUserMemories[idx] = memory;
    else d.botUserMemories.push(memory);

    const accountItems = d.botUserMemories
        .filter((item) => item.accountId === memory.accountId)
        .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
    const keepIds = new Set(accountItems.slice(0, MAX_BOT_USER_MEMORIES_PER_ACCOUNT).map((item) => item.userId));
    d.botUserMemories = d.botUserMemories.filter((item) => item.accountId !== memory.accountId || keepIds.has(item.userId));
    flush();
}

export function clearBotUserMemories(accountId: string): void {
    const d = get();
    d.botUserMemories = d.botUserMemories.filter((item) => item.accountId !== accountId);
    flush();
}

const MAX_SYNCED_MESSAGES_PER_ACCOUNT = 20000;
const MAX_MESSAGE_SYNC_RUNS_PER_ACCOUNT = 300;

function getMessageSortValue(message: StoredSyncedMessage): number {
    if (typeof message.timestamp === "number" && Number.isFinite(message.timestamp)) return message.timestamp;
    const sentAt = message.sent_at ? Date.parse(message.sent_at) : Number.NaN;
    if (Number.isFinite(sentAt)) return sentAt;
    const syncedAt = Date.parse(message.synced_at);
    return Number.isFinite(syncedAt) ? syncedAt : 0;
}

function cleanText(value: unknown): string | undefined {
    if (value === undefined || value === null) return undefined;
    const text = String(value).trim();
    return text ? text : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === "object" && !Array.isArray(value);
}

function isOpaqueNumericId(value: string | undefined): boolean {
    return !!value && /^[0-9]{8,}$/.test(value);
}

function normalizeAvatarUrl(value: unknown): string | undefined {
    const url = cleanText(value);
    if (!url) return undefined;
    return url.startsWith("//") ? `https:${url}` : url;
}

function firstText(...values: unknown[]): string | undefined {
    for (const value of values) {
        const text = cleanText(value);
        if (text) return text;
    }
    return undefined;
}

function preferHumanName(existing: unknown, resolved: unknown, id: string | undefined, fallback?: string): string | undefined {
    const existingText = cleanText(existing);
    if (existingText && existingText !== id && !isOpaqueNumericId(existingText)) return existingText;
    return cleanText(resolved) ?? existingText ?? fallback;
}

function getSnapshot(data: StoreData, accountId: string): StoredAccountSnapshot | undefined {
    return data.accountSnapshots.find((snapshot) => snapshot.accountId === accountId);
}

function resolveUserIdentity(data: StoreData, accountId: string, userId: string | undefined): {
    name?: string;
    avatar?: string;
} {
    const id = cleanText(userId);
    const snapshot = getSnapshot(data, accountId);

    if (id && snapshot) {
        const ownIds = [snapshot.ownId, snapshot.accountId, snapshot.profile?.userId].map(cleanText).filter(Boolean);
        if (ownIds.includes(id)) {
            return {
                name: firstText(snapshot.profile?.displayName, snapshot.profile?.zaloName, snapshot.displayName, snapshot.ownId),
                avatar: normalizeAvatarUrl(snapshot.profile?.avatar),
            };
        }

        const friend = snapshot.friends?.items.find((item) => item.userId === id);
        if (friend) {
            return {
                name: firstText(friend.displayName, friend.zaloName, friend.username),
                avatar: normalizeAvatarUrl(friend.avatar),
            };
        }
    }

    const account = data.zaloAccounts.find((item) => item.own_id === id || item.account_id === id);
    if (account) {
        return { name: firstText(account.display_name, account.own_id, account.account_id) };
    }

    const lead = data.phoneLeads.find((item) => item.zalo_uid === id);
    if (lead) {
        return { name: firstText(lead.profile_name, lead.zalo_uid) };
    }

    const member = data.groupMembers.find((item) => item.zalo_uid === id);
    if (member) {
        return { name: firstText(member.name, member.zalo_uid) };
    }

    return {};
}

function resolveGroupIdentity(data: StoreData, accountId: string, groupId: string | undefined): {
    name?: string;
    avatar?: string;
} {
    const id = cleanText(groupId);
    const snapshot = getSnapshot(data, accountId);
    const group = snapshot?.groups?.items.find((item) => item.groupId === id);
    if (group) {
        return {
            name: firstText(group.name, group.groupId),
            avatar: normalizeAvatarUrl(group.avatar),
        };
    }

    const candidate = data.groupCandidates.find((item) => item.group_id === id);
    if (candidate) {
        return { name: firstText(candidate.name, candidate.group_id) };
    }

    return {};
}

function rawMessageName(raw: unknown): string | undefined {
    if (!isRecord(raw)) return undefined;
    return firstText(raw.dName, raw.senderName, raw.displayName, raw.zaloName, raw.name);
}

function rawMessageAvatar(raw: unknown): string | undefined {
    if (!isRecord(raw)) return undefined;
    return normalizeAvatarUrl(firstText(raw.avatar, raw.avatar_25, raw.senderAvatar, raw.userAvatar, raw.avt));
}

function enrichStoredMessage(data: StoreData, message: StoredSyncedMessage): StoredSyncedMessage {
    const snapshot = getSnapshot(data, message.account_id);
    const senderId = message.sender_id ?? (message.direction === "outbound" ? snapshot?.ownId : message.thread_id);
    const identity = resolveUserIdentity(data, message.account_id, senderId);
    const rawName = rawMessageName(message.raw);
    const rawAvatar = rawMessageAvatar(message.raw);
    const senderName = preferHumanName(
        message.sender_name,
        rawName ?? identity.name,
        senderId,
        message.direction === "outbound" ? "Bạn" : undefined,
    );
    const senderAvatar = normalizeAvatarUrl(message.sender_avatar) ?? rawAvatar ?? identity.avatar;

    return {
        ...message,
        sender_name: senderName,
        sender_avatar: senderAvatar,
    };
}

function resolveThreadIdentity(
    data: StoreData,
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
    messages: StoredSyncedMessage[],
): {
    name?: string;
    avatar?: string;
} {
    if (threadType === "group") {
        return resolveGroupIdentity(data, accountId, threadId);
    }

    const userIdentity = resolveUserIdentity(data, accountId, threadId);
    const threadMessage = messages.find((message) => message.sender_id === threadId && message.direction === "inbound");
    return {
        name: firstText(userIdentity.name, threadMessage?.sender_name),
        avatar: normalizeAvatarUrl(userIdentity.avatar) ?? normalizeAvatarUrl(threadMessage?.sender_avatar),
    };
}

function messageMatchesFilters(message: StoredSyncedMessage, filters: StoredMessageFilters): boolean {
    if (filters.accountId && message.account_id !== filters.accountId) return false;
    if (!filters.includeHidden && message.hidden) return false;
    if (filters.threadId && message.thread_id !== filters.threadId) return false;
    if (filters.threadType && message.thread_type !== filters.threadType) return false;
    if (filters.direction && message.direction !== filters.direction) return false;
    if (filters.pinned !== undefined && !!message.pinned !== filters.pinned) return false;

    const sentTime = getMessageSortValue(message);
    if (filters.from) {
        const from = Date.parse(filters.from);
        if (Number.isFinite(from) && sentTime < from) return false;
    }
    if (filters.to) {
        const to = Date.parse(filters.to);
        if (Number.isFinite(to) && sentTime > to) return false;
    }

    const query = filters.q?.trim().toLowerCase();
    if (query) {
        const haystack = [
            message.message_text,
            message.sender_name,
            message.sender_id,
            message.thread_id,
            message.message_type,
            message.note,
            ...(message.tags ?? []),
        ].filter(Boolean).join(" ").toLowerCase();
        if (!haystack.includes(query)) return false;
    }

    return true;
}

function normalizeMessageLimit(limit?: number): number {
    if (!limit || !Number.isFinite(limit)) return 100;
    return Math.max(1, Math.min(500, Math.floor(limit)));
}

function trimMessagesForAccount(data: StoreData, accountId: string): void {
    const accountMessages = data.messages
        .filter((item) => item.account_id === accountId)
        .sort((left, right) => getMessageSortValue(right) - getMessageSortValue(left));
    const keepIds = new Set(accountMessages.slice(0, MAX_SYNCED_MESSAGES_PER_ACCOUNT).map((item) => item.message_id));
    data.messages = data.messages.filter((item) => item.account_id !== accountId || keepIds.has(item.message_id));
}

function comparableMessage(message: StoredSyncedMessage): string {
    const { synced_at, updated_at, hidden, pinned, tags, note, ...rest } = message;
    void synced_at;
    void updated_at;
    void hidden;
    void pinned;
    void tags;
    void note;
    return JSON.stringify(rest);
}

export function loadMessages(filters: StoredMessageFilters = {}): StoredMessageListResult {
    const data = get();
    const limit = normalizeMessageLimit(filters.limit);
    const offset = Math.max(0, Math.floor(filters.offset ?? 0));
    const matches = data.messages
        .filter((message) => messageMatchesFilters(message, filters))
        .sort((left, right) => {
            if (!!left.pinned !== !!right.pinned) return left.pinned ? -1 : 1;
            return getMessageSortValue(right) - getMessageSortValue(left);
        });

    return {
        items: matches.slice(offset, offset + limit).map((message) => enrichStoredMessage(data, message)),
        total: matches.length,
    };
}

export function loadRecentMessagesByTime(filters: StoredMessageFilters = {}): StoredMessageListResult {
    const data = get();
    const limit = normalizeMessageLimit(filters.limit);
    const offset = Math.max(0, Math.floor(filters.offset ?? 0));
    const matches = data.messages
        .filter((message) => messageMatchesFilters(message, filters))
        .sort((left, right) => getMessageSortValue(right) - getMessageSortValue(left));

    return {
        items: matches.slice(offset, offset + limit).map((message) => enrichStoredMessage(data, message)),
        total: matches.length,
    };
}

export function getStoredMessage(accountId: string, messageId: string): StoredSyncedMessage | undefined {
    return get().messages.find((item) => item.account_id === accountId && item.message_id === messageId);
}

export function saveSyncedMessages(messages: StoredSyncedMessage[]): StoredMessageUpsertResult {
    const d = get();
    let inserted = 0;
    let updated = 0;
    let duplicates = 0;
    const saved: StoredSyncedMessage[] = [];
    const touchedAccounts = new Set<string>();

    for (const message of messages) {
        const idx = d.messages.findIndex(
            (item) => item.account_id === message.account_id && item.message_id === message.message_id,
        );
        touchedAccounts.add(message.account_id);

        if (idx >= 0) {
            const existing = d.messages[idx];
            const merged: StoredSyncedMessage = {
                ...existing,
                ...message,
                hidden: existing.hidden,
                pinned: existing.pinned,
                tags: existing.tags,
                note: existing.note,
                updated_at: new Date().toISOString(),
            };

            if (comparableMessage(existing) === comparableMessage(merged)) {
                duplicates += 1;
            } else {
                updated += 1;
            }

            d.messages[idx] = merged;
            saved.push(merged);
        } else {
            d.messages.push(message);
            saved.push(message);
            inserted += 1;
        }
    }

    for (const accountId of touchedAccounts) {
        trimMessagesForAccount(d, accountId);
    }

    if (messages.length) flush();
    return { inserted, updated, duplicates, items: saved };
}

export function updateStoredMessage(
    accountId: string,
    messageId: string,
    patch: Partial<Pick<StoredSyncedMessage, "hidden" | "pinned" | "tags" | "note">>,
): StoredSyncedMessage | undefined {
    const d = get();
    const idx = d.messages.findIndex((item) => item.account_id === accountId && item.message_id === messageId);
    if (idx < 0) return undefined;

    d.messages[idx] = {
        ...d.messages[idx],
        ...patch,
        updated_at: new Date().toISOString(),
    };
    flush();
    return d.messages[idx];
}

export function hideStoredMessage(accountId: string, messageId: string): StoredSyncedMessage | undefined {
    return updateStoredMessage(accountId, messageId, { hidden: true });
}

export function loadMessageSyncRuns(accountId?: string, limit: number = 50): StoredMessageSyncRun[] {
    const normalizedLimit = Math.max(1, Math.min(300, Math.floor(limit)));
    return get()
        .messageSyncRuns
        .filter((run) => !accountId || run.account_id === accountId)
        .sort((left, right) => right.started_at.localeCompare(left.started_at))
        .slice(0, normalizedLimit);
}

export function saveMessageSyncRun(run: StoredMessageSyncRun): StoredMessageSyncRun {
    const d = get();
    d.messageSyncRuns = upsertBy(d.messageSyncRuns, run, (item) => item.sync_id === run.sync_id);

    const accountRuns = d.messageSyncRuns
        .filter((item) => item.account_id === run.account_id)
        .sort((left, right) => right.started_at.localeCompare(left.started_at));
    const keepIds = new Set(accountRuns.slice(0, MAX_MESSAGE_SYNC_RUNS_PER_ACCOUNT).map((item) => item.sync_id));
    d.messageSyncRuns = d.messageSyncRuns.filter((item) => item.account_id !== run.account_id || keepIds.has(item.sync_id));
    flush();
    return run;
}

function getThreadLocalMessageId(message: StoredSyncedMessage): string | number | undefined {
    return message.msg_id ?? message.real_msg_id ?? message.cli_msg_id ?? message.action_id;
}

export function loadThreadLocalMsgIdMap(accountId: string): Record<string, string | number> {
    const data = get();
    const latestByThread = new Map<string, StoredSyncedMessage>();

    for (const message of data.messages) {
        if (message.account_id !== accountId) continue;

        const localMsgId = getThreadLocalMessageId(message);
        if (localMsgId === undefined || localMsgId === "") continue;

        const current = latestByThread.get(message.thread_id);
        if (!current || getMessageSortValue(message) > getMessageSortValue(current)) {
            latestByThread.set(message.thread_id, message);
        }
    }

    const result: Record<string, string | number> = {};
    for (const [threadId, message] of latestByThread) {
        const localMsgId = getThreadLocalMessageId(message);
        if (localMsgId !== undefined && localMsgId !== "") result[threadId] = localMsgId;
    }

    return result;
}

export function getMessageStats(accountId: string): StoredMessageStats {
    const messages = get().messages.filter((item) => item.account_id === accountId);
    const visibleMessages = messages.filter((item) => !item.hidden);
    const visibleThreadKeys = new Set(visibleMessages.map((item) => `${item.thread_type}:${item.thread_id}`));
    const groupThreadIds = new Set(
        visibleMessages.filter((item) => item.thread_type === "group").map((item) => item.thread_id),
    );
    const userThreadIds = new Set(
        visibleMessages.filter((item) => item.thread_type === "user").map((item) => item.thread_id),
    );
    const runs = loadMessageSyncRuns(accountId, MAX_MESSAGE_SYNC_RUNS_PER_ACCOUNT);
    const lastMessage = visibleMessages
        .slice()
        .sort((left, right) => getMessageSortValue(right) - getMessageSortValue(left))[0];
    const lastSynced = messages
        .slice()
        .sort((left, right) => right.synced_at.localeCompare(left.synced_at))[0];

    return {
        total: messages.length,
        visible: visibleMessages.length,
        hidden: messages.length - visibleMessages.length,
        pinned: visibleMessages.filter((item) => item.pinned).length,
        threads: visibleThreadKeys.size,
        groups: groupThreadIds.size,
        users: userThreadIds.size,
        inbound: visibleMessages.filter((item) => item.direction === "inbound").length,
        outbound: visibleMessages.filter((item) => item.direction === "outbound").length,
        lastMessageAt: lastMessage?.sent_at,
        lastSyncedAt: lastSynced?.synced_at,
        lastRun: runs[0],
        lastError: runs.find((item) => item.status === "failed" || item.status === "partial"),
    };
}

function threadKey(accountId: string, threadType: StoredMessageThreadType, threadId: string): string {
    return `${accountId}:${threadType}:${threadId}`;
}

function getThreadState(
    data: StoreData,
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
): StoredMessageThreadState | undefined {
    return data.messageThreadStates.find(
        (item) => item.account_id === accountId && item.thread_type === threadType && item.thread_id === threadId,
    );
}

function getMessageTime(message: StoredSyncedMessage): string | undefined {
    return message.sent_at ?? (message.timestamp ? new Date(message.timestamp).toISOString() : undefined) ?? message.synced_at;
}

function conversationMatchesQuery(summary: StoredMessageConversationSummary, q?: string): boolean {
    const query = q?.trim().toLowerCase();
    if (!query) return true;

    const latest = summary.latest_message;
    const haystack = [
        summary.account_id,
        summary.thread_id,
        summary.thread_type,
        summary.thread_label,
        latest?.sender_name,
        latest?.sender_id,
        latest?.message_text,
        summary.tags?.join(" "),
        summary.note,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

    return haystack.includes(query);
}

export function getMessageThreadState(
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
): StoredMessageThreadState | undefined {
    return getThreadState(get(), accountId, threadType, threadId);
}

function messageDraftKey(accountId: string, threadType: StoredMessageThreadType, threadId: string): string {
    return `${accountId}:${threadType}:${threadId}`;
}

export function getMessageDraft(
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
): StoredMessageDraft | undefined {
    const key = messageDraftKey(accountId, threadType, threadId);
    return get().messageDrafts.find(
        (draft) => messageDraftKey(draft.accountId, draft.threadType, draft.threadId) === key,
    );
}

export function saveMessageDraft(
    draft: Omit<StoredMessageDraft, "updatedAt"> & { updatedAt?: string },
): StoredMessageDraft {
    const d = get();
    const saved: StoredMessageDraft = {
        accountId: draft.accountId,
        threadType: draft.threadType,
        threadId: draft.threadId,
        content: draft.content,
        templateId: draft.templateId,
        warnings: draft.warnings,
        updatedAt: draft.updatedAt ?? new Date().toISOString(),
    };

    d.messageDrafts = upsertBy(
        d.messageDrafts,
        saved,
        (item) => messageDraftKey(item.accountId, item.threadType, item.threadId)
            === messageDraftKey(saved.accountId, saved.threadType, saved.threadId),
    );
    flush();
    return saved;
}

export function deleteMessageDraft(
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
): boolean {
    const d = get();
    const key = messageDraftKey(accountId, threadType, threadId);
    const before = d.messageDrafts.length;
    d.messageDrafts = d.messageDrafts.filter(
        (item) => messageDraftKey(item.accountId, item.threadType, item.threadId) !== key,
    );
    if (d.messageDrafts.length === before) return false;
    flush();
    return true;
}

export function updateMessageThreadState(
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
    patch: Partial<Pick<StoredMessageThreadState, "handled" | "pinned" | "tags" | "note" | "handled_by">>,
): StoredMessageThreadState {
    const d = get();
    const now = new Date().toISOString();
    const existing = getThreadState(d, accountId, threadType, threadId);
    const next: StoredMessageThreadState = {
        account_id: accountId,
        thread_id: threadId,
        thread_type: threadType,
        handled: patch.handled ?? existing?.handled ?? false,
        pinned: patch.pinned ?? existing?.pinned,
        tags: patch.tags ?? existing?.tags,
        note: patch.note ?? existing?.note,
        handled_by: patch.handled === false ? undefined : patch.handled_by ?? existing?.handled_by,
        handled_at: patch.handled === true ? now : patch.handled === false ? undefined : existing?.handled_at,
        updated_at: now,
    };

    d.messageThreadStates = upsertBy(
        d.messageThreadStates,
        next,
        (item) => item.account_id === accountId && item.thread_type === threadType && item.thread_id === threadId,
    );
    flush();
    return next;
}

export function loadMessageConversations(filters: StoredMessageConversationFilters = {}): Omit<
    StoredMessageListResult,
    "items"
> & {
    items: StoredMessageConversationSummary[];
} {
    const data = get();
    const limit = normalizeMessageLimit(filters.limit);
    const offset = Math.max(0, Math.floor(filters.offset ?? 0));
    const grouped = new Map<string, StoredSyncedMessage[]>();

    for (const message of data.messages) {
        if (message.hidden) continue;
        if (filters.accountId && message.account_id !== filters.accountId) continue;
        if (filters.threadType && message.thread_type !== filters.threadType) continue;

        const key = threadKey(message.account_id, message.thread_type, message.thread_id);
        const list = grouped.get(key) ?? [];
        list.push(message);
        grouped.set(key, list);
    }

    const summaries = Array.from(grouped.values())
        .map((messages) => {
            const sorted = messages.slice().sort((left, right) => getMessageSortValue(right) - getMessageSortValue(left));
            const enriched = sorted.map((message) => enrichStoredMessage(data, message));
            const latest = sorted[0];
            const enrichedLatest = enriched[0];
            const state = getThreadState(data, latest.account_id, latest.thread_type, latest.thread_id);
            const inbound = enriched.filter((item) => item.direction === "inbound");
            const outbound = enriched.filter((item) => item.direction === "outbound");
            const latestInbound = inbound
                .slice()
                .sort((left, right) => getMessageSortValue(right) - getMessageSortValue(left))[0];
            const latestOutbound = outbound
                .slice()
                .sort((left, right) => getMessageSortValue(right) - getMessageSortValue(left))[0];
            const latestInboundAt = latestInbound ? getMessageTime(latestInbound) : undefined;
            const handledAt = state?.handled_at;
            const unhandledCount = handledAt
                ? inbound.filter((item) => {
                      const inboundAt = getMessageTime(item);
                      return !inboundAt || inboundAt > handledAt;
                  }).length
                : state?.handled
                  ? 0
                  : inbound.length;
            const handled = !!state?.handled && unhandledCount === 0;
            const threadIdentity = resolveThreadIdentity(
                data,
                latest.account_id,
                latest.thread_type,
                latest.thread_id,
                enriched,
            );

            return {
                account_id: latest.account_id,
                thread_id: latest.thread_id,
                thread_type: latest.thread_type,
                thread_key: threadKey(latest.account_id, latest.thread_type, latest.thread_id),
                handled,
                pinned: state?.pinned,
                tags: state?.tags,
                note: state?.note,
                message_count: sorted.length,
                inbound_count: inbound.length,
                outbound_count: outbound.length,
                unhandled_count: unhandledCount,
                latest_message: enrichedLatest,
                latest_message_at: getMessageTime(latest),
                latest_inbound_at: latestInboundAt,
                latest_outbound_at: latestOutbound ? getMessageTime(latestOutbound) : undefined,
                thread_label: preferHumanName(undefined, threadIdentity.name, latest.thread_id, latest.thread_id),
                thread_avatar: threadIdentity.avatar,
            } satisfies StoredMessageConversationSummary;
        })
        .filter((summary) => {
            if (filters.status === "handled" && !summary.handled) return false;
            if (filters.status === "unhandled" && summary.unhandled_count === 0) return false;
            if (filters.pinned !== undefined && !!summary.pinned !== filters.pinned) return false;
            return conversationMatchesQuery(summary, filters.q);
        })
        .sort((left, right) => {
            if (!!left.pinned !== !!right.pinned) return left.pinned ? -1 : 1;
            return String(right.latest_message_at ?? "").localeCompare(String(left.latest_message_at ?? ""));
        });

    return {
        items: summaries.slice(offset, offset + limit),
        total: summaries.length,
    };
}

function phase1Id(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function upsertBy<T>(items: T[], item: T, matches: (existing: T) => boolean): T[] {
    const idx = items.findIndex(matches);
    if (idx >= 0) items[idx] = item;
    else items.push(item);
    return items;
}

export function makePhase1Id(prefix: string): string {
    return phase1Id(prefix);
}


function cleanOptionalText(value: string | undefined): string | undefined {
    const text = value?.trim();
    return text ? text : undefined;
}

export function loadContentReviewItems(): StoredContentReviewItem[] {
    return get().contentReviewItems;
}

export function getContentReviewItem(contentId: string): StoredContentReviewItem | undefined {
    return get().contentReviewItems.find((item) => item.content_id === contentId);
}

export function saveContentReviewItem(input: SaveContentReviewItemInput): StoredContentReviewItem {
    const d = get();
    const now = new Date().toISOString();
    const item: StoredContentReviewItem = {
        content_id: input.content_id?.trim() || phase1Id("content_review"),
        post_date: input.post_date.trim(),
        post_time: input.post_time.trim(),
        target_group_name: input.target_group_name.trim(),
        target_group_link: cleanOptionalText(input.target_group_link),
        target_audience_note: cleanOptionalText(input.target_audience_note),
        generated_content: input.generated_content.trim(),
        source_post_excerpt: input.source_post_excerpt.trim(),
        source_sheet_row_number: input.source_sheet_row_number,
        review_note: cleanOptionalText(input.review_note),
        review_status: contentReviewStatus(input.review_status),
        saved_at: input.saved_at ?? now,
        updated_at: now,
    };

    d.contentReviewItems = upsertBy(
        d.contentReviewItems,
        item,
        (existing) => existing.content_id === item.content_id,
    );
    flush();
    return item;
}
export function loadZaloAccounts(): StoredZaloAccount[] {
    return get().zaloAccounts;
}

export function getZaloAccount(accountId: string): StoredZaloAccount | undefined {
    return get().zaloAccounts.find((item) => item.account_id === accountId);
}

export function saveZaloAccount(account: StoredZaloAccount): StoredZaloAccount {
    const d = get();
    d.zaloAccounts = upsertBy(d.zaloAccounts, account, (item) => item.account_id === account.account_id);
    flush();
    return account;
}

export function loadProfileSets(): StoredProfileSet[] {
    return get().profileSets;
}

export function getProfileSet(profileSetId: string): StoredProfileSet | undefined {
    return get().profileSets.find((item) => item.profile_set_id === profileSetId);
}

export function saveProfileSet(profileSet: StoredProfileSet): StoredProfileSet {
    const d = get();
    d.profileSets = upsertBy(d.profileSets, profileSet, (item) => item.profile_set_id === profileSet.profile_set_id);
    flush();
    return profileSet;
}

export function loadLeadSources(): StoredLeadSource[] {
    return get().leadSources;
}

export function saveLeadSource(source: StoredLeadSource): StoredLeadSource {
    const d = get();
    d.leadSources = upsertBy(d.leadSources, source, (item) => item.source_id === source.source_id);
    flush();
    return source;
}

export function loadPhoneLeads(): StoredPhoneLead[] {
    return get().phoneLeads;
}

export function getPhoneLead(phone: string): StoredPhoneLead | undefined {
    return get().phoneLeads.find((item) => item.phone === phone);
}

export function savePhoneLead(lead: StoredPhoneLead): StoredPhoneLead {
    const d = get();
    d.phoneLeads = upsertBy(d.phoneLeads, lead, (item) => item.phone === lead.phone);
    flush();
    return lead;
}

export function savePhoneLeads(leads: StoredPhoneLead[]): StoredPhoneLead[] {
    const d = get();
    for (const lead of leads) {
        d.phoneLeads = upsertBy(d.phoneLeads, lead, (item) => item.phone === lead.phone);
    }
    flush();
    return leads;
}

export function loadGroupCandidates(): StoredGroupCandidate[] {
    return get().groupCandidates;
}

export function getGroupCandidate(identifier: string): StoredGroupCandidate | undefined {
    return get().groupCandidates.find((item) => item.group_id === identifier || item.group_link === identifier);
}

export function saveGroupCandidate(candidate: StoredGroupCandidate): StoredGroupCandidate {
    const d = get();
    d.groupCandidates = upsertBy(
        d.groupCandidates,
        candidate,
        (item) => item.group_link === candidate.group_link || (!!candidate.group_id && item.group_id === candidate.group_id),
    );
    flush();
    return candidate;
}

export function saveGroupCandidates(candidates: StoredGroupCandidate[]): StoredGroupCandidate[] {
    const d = get();
    for (const candidate of candidates) {
        d.groupCandidates = upsertBy(
            d.groupCandidates,
            candidate,
            (item) => item.group_link === candidate.group_link || (!!candidate.group_id && item.group_id === candidate.group_id),
        );
    }
    flush();
    return candidates;
}

export function loadGroupMembers(groupId?: string): StoredGroupMember[] {
    const members = get().groupMembers;
    return groupId ? members.filter((item) => item.group_id === groupId) : members;
}

export function saveGroupMembers(members: StoredGroupMember[]): StoredGroupMember[] {
    const d = get();
    for (const member of members) {
        d.groupMembers = upsertBy(
            d.groupMembers,
            member,
            (item) => item.group_id === member.group_id && item.zalo_uid === member.zalo_uid,
        );
    }
    flush();
    return members;
}

export function loadInviteTargetGroups(): StoredInviteTargetGroup[] {
    return get().inviteTargetGroups;
}

export function saveInviteTargetGroups(groups: StoredInviteTargetGroup[]): StoredInviteTargetGroup[] {
    const d = get();
    for (const group of groups) {
        d.inviteTargetGroups = upsertBy(
            d.inviteTargetGroups,
            group,
            (item) => item.target_group_id === group.target_group_id,
        );
    }
    flush();
    return groups;
}

export function loadInviteSourceGroups(): StoredInviteSourceGroup[] {
    return get().inviteSourceGroups;
}

export function saveInviteSourceGroups(groups: StoredInviteSourceGroup[]): StoredInviteSourceGroup[] {
    const d = get();
    for (const group of groups) {
        d.inviteSourceGroups = upsertBy(
            d.inviteSourceGroups,
            group,
            (item) => item.source_group_id === group.source_group_id,
        );
    }
    flush();
    return groups;
}

export function loadInviteCandidates(): StoredInviteCandidate[] {
    return get().inviteCandidates;
}

export function getInviteCandidate(candidateId: string): StoredInviteCandidate | undefined {
    return get().inviteCandidates.find((item) => item.candidate_id === candidateId);
}

export function saveInviteCandidates(candidates: StoredInviteCandidate[]): StoredInviteCandidate[] {
    const d = get();
    for (const candidate of candidates) {
        d.inviteCandidates = upsertBy(
            d.inviteCandidates,
            candidate,
            (item) => item.candidate_id === candidate.candidate_id,
        );
    }
    flush();
    return candidates;
}

export function saveInviteEvent(event: StoredInviteEvent): StoredInviteEvent {
    const d = get();
    d.inviteEvents = upsertBy(d.inviteEvents, event, (item) => item.event_id === event.event_id);
    flush();
    return event;
}

export function loadInviteEvents(candidateId?: string): StoredInviteEvent[] {
    const events = get().inviteEvents;
    return candidateId ? events.filter((item) => item.candidate_id === candidateId) : events;
}

export function loadActionQueue(): StoredActionQueueItem[] {
    return get().actionQueue;
}

export function getActionQueueItem(actionId: string): StoredActionQueueItem | undefined {
    return get().actionQueue.find((item) => item.action_id === actionId);
}

export function saveActionQueueItem(action: StoredActionQueueItem): StoredActionQueueItem {
    const d = get();
    d.actionQueue = upsertBy(d.actionQueue, action, (item) => item.action_id === action.action_id);
    flush();
    return action;
}

export function loadConversationEvents(): StoredConversationEvent[] {
    return get().conversationEvents;
}

export function saveConversationEvent(event: StoredConversationEvent): StoredConversationEvent {
    const d = get();
    d.conversationEvents = upsertBy(d.conversationEvents, event, (item) => item.event_id === event.event_id);
    flush();
    return event;
}

export function loadCustomerStageHistory(customerId?: string): StoredCustomerStageHistory[] {
    const history = get().customerStageHistory;
    return customerId ? history.filter((item) => item.customer_id === customerId) : history;
}

export function saveCustomerStageHistory(history: StoredCustomerStageHistory): StoredCustomerStageHistory {
    const d = get();
    d.customerStageHistory = upsertBy(
        d.customerStageHistory,
        history,
        (item) => item.history_id === history.history_id,
    );
    flush();
    return history;
}

export function loadNotifications(): StoredNotification[] {
    return get().notifications;
}

export function saveNotification(notification: StoredNotification): StoredNotification {
    const d = get();
    d.notifications = upsertBy(d.notifications, notification, (item) => item.notification_id === notification.notification_id);
    flush();
    return notification;
}

export function loadAgentJobs(filters: {
    status?: Phase1AgentJobStatus;
    type?: Phase1AgentJobType;
    campaignId?: string;
    assignedAgent?: string;
    limit?: number;
} = {}): StoredAgentJob[] {
    const limit = Math.max(1, Math.min(500, Math.floor(filters.limit ?? 200)));
    return get()
        .agentJobs
        .filter((item) => !filters.status || item.status === filters.status)
        .filter((item) => !filters.type || item.type === filters.type)
        .filter((item) => !filters.campaignId || item.campaign_id === filters.campaignId)
        .filter((item) => !filters.assignedAgent || item.assigned_agent === filters.assignedAgent)
        .sort((left, right) => {
            if (left.status === "queued" && right.status !== "queued") return -1;
            if (left.status !== "queued" && right.status === "queued") return 1;
            if (left.priority !== right.priority) return right.priority - left.priority;
            return left.created_at.localeCompare(right.created_at);
        })
        .slice(0, limit);
}

export function getAgentJob(jobId: string): StoredAgentJob | undefined {
    return get().agentJobs.find((item) => item.job_id === jobId);
}

export function saveAgentJob(job: StoredAgentJob): StoredAgentJob {
    const d = get();
    d.agentJobs = upsertBy(d.agentJobs, job, (item) => item.job_id === job.job_id);
    flush();
    return job;
}

export type MethodStatusMap = Record<string, { status: string; error?: string }>;

export function loadMethodStatus(): MethodStatusMap {
    return readJsonFile(METHOD_STATUS_FILE, {});
}

export function saveMethodStatus(data: MethodStatusMap): void {
    writeJsonFileAtomic(METHOD_STATUS_FILE, data);
}
