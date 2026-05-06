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

type StoreData = {
    sessions: StoredSession[];
    proxies: StoredProxy[];
};

function read(): StoreData {
    if (!existsSync(FILE)) return { sessions: [], proxies: [] };
    try {
        return JSON.parse(readFileSync(FILE, "utf-8"));
    } catch {
        return { sessions: [], proxies: [] };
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