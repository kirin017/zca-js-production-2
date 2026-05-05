export type ProxyEntry = {
    id: string;
    label: string;
    url: string; // http(s)://[user:pass@]host:port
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
}

export function removeProxy(id: string): boolean {
    return proxies.delete(id);
}
