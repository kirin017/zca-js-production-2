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

type StoreData = {
    sessions: StoredSession[];
    proxies: StoredProxy[];
    accountSnapshots: StoredAccountSnapshot[];
};

function emptyStoreData(): StoreData {
    return { sessions: [], proxies: [], accountSnapshots: [] };
}

function normalizeStoreData(raw: unknown): StoreData {
    if (!raw || typeof raw !== "object") return emptyStoreData();
    const data = raw as Partial<StoreData>;
    return {
        sessions: Array.isArray(data.sessions) ? data.sessions : [],
        proxies: Array.isArray(data.proxies) ? data.proxies : [],
        accountSnapshots: Array.isArray(data.accountSnapshots) ? data.accountSnapshots : [],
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
