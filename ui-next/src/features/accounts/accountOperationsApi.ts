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
    remove: (accountId: string) =>
        apiRequest<RemoveAccountResponse>(`/accounts/${encodeURIComponent(accountId)}`, {
            method: "DELETE",
        }),
};
