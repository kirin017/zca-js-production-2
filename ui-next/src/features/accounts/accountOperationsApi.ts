import { apiRequest } from "../../shared/api/client";

export type RemoveAccountResponse = {
    accountId: string;
};

export function buildAccountQrLoginUrl(accountId: string, proxyUrl?: string): string {
    const params = new URLSearchParams();
    if (proxyUrl) params.set("proxyUrl", proxyUrl);
    const query = params.toString();

    return `/accounts/${encodeURIComponent(accountId)}/login/qr${query ? `?${query}` : ""}`;
}

export const accountOperationsApi = {
    remove: (accountId: string) =>
        apiRequest<RemoveAccountResponse>(`/accounts/${encodeURIComponent(accountId)}`, {
            method: "DELETE",
        }),
};
