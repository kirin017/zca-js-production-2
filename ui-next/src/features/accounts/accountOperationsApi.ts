import { apiRequest } from "../../shared/api/client";

export type RemoveAccountResponse = {
    accountId: string;
};

export type ProxyEntry = {
    id: string;
    label: string;
    url: string;
};

export type AddProxyInput = {
    id: string;
    label?: string;
    url: string;
};

export type DeleteProxyResponse = {
    id: string;
};

export type ApplyProxyResponse = {
    accountId: string;
    ownId?: string;
    displayName?: string;
    proxyUrl?: string | null;
};

export type ManagedAccountSyncSource = "api" | "mcp";

export type ManagedAccountSyncTarget = "status" | "friends" | "groups";

export type ManagedAccountStatus = {
    ok?: boolean;
    message?: string;
    checkedAt?: string;
    source?: ManagedAccountSyncSource;
};

export type ManagedAccountSyncList = {
    total?: number;
    syncedAt?: string;
    source?: ManagedAccountSyncSource;
    items?: unknown[];
};

export type ManagedAccountSnapshot = {
    accountId: string;
    displayName?: string;
    ownId?: string;
    proxyUrl?: string | null;
    lastStatus?: ManagedAccountStatus;
    friends?: ManagedAccountSyncList;
    groups?: ManagedAccountSyncList;
};

export type SyncAccountInput = {
    source: ManagedAccountSyncSource;
    targets: ManagedAccountSyncTarget[];
};

export function buildAccountQrLoginUrl(accountId: string, proxyUrl?: string): string {
    const params = new URLSearchParams();
    if (proxyUrl) params.set("proxyUrl", proxyUrl);
    const query = params.toString();

    return `/accounts/${encodeURIComponent(accountId)}/login/qr${query ? `?${query}` : ""}`;
}

export const accountOperationsApi = {
    listProxies: () => apiRequest<ProxyEntry[]>("/proxies"),
    addProxy: (input: AddProxyInput) =>
        apiRequest<ProxyEntry>("/proxies", {
            method: "POST",
            body: input,
        }),
    deleteProxy: (proxyId: string) =>
        apiRequest<DeleteProxyResponse>(`/proxies/${encodeURIComponent(proxyId)}`, {
            method: "DELETE",
        }),
    applyProxy: (accountId: string, proxyUrl?: string) =>
        apiRequest<ApplyProxyResponse>(`/ui/accounts/manage/${encodeURIComponent(accountId)}/proxy`, {
            method: "POST",
            body: { proxyUrl: proxyUrl ?? "" },
        }),
    syncAccount: (accountId: string, input: SyncAccountInput) =>
        apiRequest<ManagedAccountSnapshot>(`/ui/accounts/manage/${encodeURIComponent(accountId)}/sync`, {
            method: "POST",
            body: input,
        }),
    remove: (accountId: string) =>
        apiRequest<RemoveAccountResponse>(`/accounts/${encodeURIComponent(accountId)}`, {
            method: "DELETE",
        }),
};
