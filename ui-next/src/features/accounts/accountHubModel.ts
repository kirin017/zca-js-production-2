import type { AccountSummary } from "./accountTypes";

export type AccountFilter = "all" | "active" | "offline" | "stored" | "proxied";

export type AccountSummaryCounts = {
    total: number;
    active: number;
    offline: number;
    storedCredentials: number;
    proxied: number;
};

export type AccountFilterState = {
    filter: AccountFilter;
    query: string;
};

export function accountDisplayName(account?: Pick<AccountSummary, "displayName" | "accountId">): string {
    return account?.displayName || account?.accountId || "Chưa chọn";
}

export function accountStatusLabel(account: Pick<AccountSummary, "active">): string {
    return account.active ? "Sẵn sàng" : "Cần đăng nhập lại";
}

export function getAccountSummary(accounts: AccountSummary[]): AccountSummaryCounts {
    return {
        total: accounts.length,
        active: accounts.filter((account) => account.active === true).length,
        offline: accounts.filter((account) => account.active !== true).length,
        storedCredentials: accounts.filter((account) => account.hasStoredCredentials === true).length,
        proxied: accounts.filter((account) => Boolean(account.proxyUrl)).length,
    };
}

function matchesFilter(account: AccountSummary, filter: AccountFilter): boolean {
    if (filter === "active") return account.active === true;
    if (filter === "offline") return account.active !== true;
    if (filter === "stored") return account.hasStoredCredentials === true;
    if (filter === "proxied") return Boolean(account.proxyUrl);
    return true;
}

function matchesQuery(account: AccountSummary, query: string): boolean {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return true;

    return [account.accountId, account.displayName, account.ownId, account.ip, account.proxyUrl]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalized);
}

export function filterAccounts(accounts: AccountSummary[], state: AccountFilterState): AccountSummary[] {
    return accounts.filter((account) => matchesFilter(account, state.filter) && matchesQuery(account, state.query));
}

export function buildAccountExportPayload(account: AccountSummary) {
    return {
        accountId: account.accountId,
        displayName: account.displayName,
        ownId: account.ownId,
        ip: account.ip,
        proxyUrl: account.proxyUrl,
        active: account.active,
        hasStoredCredentials: account.hasStoredCredentials,
        loginAt: account.loginAt,
        storedLoginAt: account.storedLoginAt,
    };
}
