import type { API } from "../../dist/apis.js";

type ListenerLeaseState = {
    consumers: Set<string>;
};

const listenerLeases = new Map<string, ListenerLeaseState>();

function getLease(accountId: string): ListenerLeaseState {
    let lease = listenerLeases.get(accountId);
    if (!lease) {
        lease = { consumers: new Set<string>() };
        listenerLeases.set(accountId, lease);
    }
    return lease;
}

export function getListenerLeaseStatus(): Record<string, { consumers: string[]; active: boolean }> {
    const status: Record<string, { consumers: string[]; active: boolean }> = {};
    for (const [accountId, lease] of listenerLeases) {
        status[accountId] = {
            consumers: Array.from(lease.consumers).sort(),
            active: lease.consumers.size > 0,
        };
    }
    return status;
}

export function retainListener(accountId: string, api: API, consumerId: string): void {
    const lease = getLease(accountId);
    const wasEmpty = lease.consumers.size === 0;
    lease.consumers.add(consumerId);

    if (!wasEmpty) return;

    try {
        api.listener.start({ retryOnClose: true });
    } catch {
        // listener may already be running
    }
}

export function releaseListener(accountId: string, api: API, consumerId: string): void {
    const lease = listenerLeases.get(accountId);
    if (!lease) return;

    lease.consumers.delete(consumerId);
    if (lease.consumers.size > 0) return;

    listenerLeases.delete(accountId);
    try {
        api.listener.stop();
    } catch {
        // ignore
    }
}
