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

type StoreData = {
    sessions: StoredSession[];
    proxies: StoredProxy[];
    accountSnapshots: StoredAccountSnapshot[];
    payments: StoredPayment[];
    botLogs: StoredBotLog[];
    botThreadMemories: StoredBotThreadMemory[];
    botUserMemories: StoredBotUserMemory[];
};

function emptyStoreData(): StoreData {
    return { sessions: [], proxies: [], accountSnapshots: [], payments: [], botLogs: [], botThreadMemories: [], botUserMemories: [] };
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
