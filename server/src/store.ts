import "./env.ts";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR ?? join(__dirname, "..", "data");
const FILE = join(DATA_DIR, "store.json");
const METHOD_STATUS_FILE = join(DATA_DIR, "method-status.json");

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

type StoreData = {
    sessions: StoredSession[];
    proxies: StoredProxy[];
    accountSnapshots: StoredAccountSnapshot[];
    payments: StoredPayment[];
    botLogs: StoredBotLog[];
    botThreadMemories: StoredBotThreadMemory[];
    botUserMemories: StoredBotUserMemory[];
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
    };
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
    };
}

function read(): StoreData {
    if (!existsSync(FILE)) return emptyStoreData();
    try {
        return normalizeStoreData(JSON.parse(readFileSync(FILE, "utf-8")));
    } catch {
        return emptyStoreData();
    }
}

let cache: StoreData | null = null;

function get(): StoreData {
    if (!cache) cache = read();
    return cache;
}

function flush(): void {
    const dir = dirname(FILE);
    if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
    }
    writeFileSync(FILE, JSON.stringify(get(), null, 2), "utf-8");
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

export type MethodStatusMap = Record<string, { status: string; error?: string }>;

export function loadMethodStatus(): MethodStatusMap {
    if (!existsSync(METHOD_STATUS_FILE)) return {};
    try {
        return JSON.parse(readFileSync(METHOD_STATUS_FILE, "utf-8"));
    } catch {
        return {};
    }
}

export function saveMethodStatus(data: MethodStatusMap): void {
    const dir = dirname(METHOD_STATUS_FILE);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(METHOD_STATUS_FILE, JSON.stringify(data, null, 2), "utf-8");
}
