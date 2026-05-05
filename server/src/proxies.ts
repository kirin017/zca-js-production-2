import { saveProxy as storeSave, removeStoredProxy, loadProxies } from "./store.ts";

export type ProxyEntry = {
    id: string;
    label: string;
    url: string;
    addedAt: Date;
};

const proxies = new Map<string, ProxyEntry>();

export function listProxies(): ProxyEntry[] {
    return Array.from(proxies.values());
}

export function getProxy(id: string): ProxyEntry | undefined {
    return proxies.get(id);
}

export function addProxy(entry: ProxyEntry): void {
    proxies.set(entry.id, entry);
    storeSave({
        id: entry.id,
        label: entry.label,
        url: entry.url,
        addedAt: entry.addedAt.toISOString(),
    });
}

export function removeProxy(id: string): boolean {
    const removed = proxies.delete(id);
    if (removed) removeStoredProxy(id);
    return removed;
}

export function restoreProxies(): void {
    for (const p of loadProxies()) {
        proxies.set(p.id, {
            id: p.id,
            label: p.label,
            url: p.url,
            addedAt: new Date(p.addedAt),
        });
    }
}