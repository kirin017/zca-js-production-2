import { apiRequest } from "../../shared/api/client";
import type { Phase1AccountRole, Phase1AccountStatus } from "./accountTypes";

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

export type ManagedAccountFriend = {
    userId: string;
    displayName?: string;
    zaloName?: string;
    username?: string;
    status?: string;
    avatar?: string;
};

export type ManagedAccountGroup = {
    groupId: string;
    name: string;
    totalMember?: number;
    avatar?: string;
    type?: number;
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

export type ManagedAccountDetail = {
    session: {
        accountId: string;
        active?: boolean;
        hasStoredCredentials?: boolean;
        ownId?: string;
        displayName?: string;
        ip?: string;
        proxyUrl?: string | null;
        loginAt?: string;
    };
    snapshot: ManagedAccountSnapshot;
    mcp?: {
        connected?: boolean;
        toolCount?: number;
        zaloToolCount?: number;
        payosConnected?: boolean;
        payosToolCount?: number;
    };
    bot?: ManagedBotStatus | null;
    botLogs?: ManagedBotLog[];
};

export type ManagedAccountConnectionStatus = {
    zalo?: boolean;
    mcp?: boolean;
    mcpToolCount?: number;
    zaloToolCount?: number;
    payos?: boolean;
    payosToolCount?: number;
};

export type ManagedAccountOverview = {
    accountId: string;
    active?: boolean;
    hasStoredCredentials?: boolean;
    ownId?: string;
    displayName?: string;
    ip?: string;
    proxyUrl?: string | null;
    loginAt?: string;
    friendsTotal?: number;
    groupsTotal?: number;
    connectionStatus?: ManagedAccountConnectionStatus;
    bot?: ManagedBotStatus | null;
    accountCondition?: ManagedAccountStatus;
};

export type ManagedAccountOverviewResponse = {
    accounts?: ManagedAccountOverview[];
    proxies?: ProxyEntry[];
};

export type CookieLoginInput = {
    accountId: string;
    imei: string;
    userAgent: string;
    cookie: Record<string, unknown> | Array<Record<string, unknown>>;
    language?: string;
    proxyUrl?: string;
};

export type CookieLoginResponse = {
    accountId: string;
    ownId?: string;
    displayName?: string;
};

export type SyncAccountInput = {
    source: ManagedAccountSyncSource;
    targets: ManagedAccountSyncTarget[];
};

export type RemoveManagedFriendInput = {
    friendId: string;
};

export type AccountExportTarget = "friends" | "groups";

export type AccountExportFormat = "csv" | "json";

export type ManagedBotStatus = {
    running?: boolean;
    processedMessages?: number;
    lastReplyAt?: string;
    lastError?: string;
};

export type ManagedBotLog = {
    id?: string;
    level?: string;
    event?: string;
    message?: string;
    createdAt?: string;
    threadId?: string;
    threadType?: number;
    meta?: unknown;
};

export type ManagedBotLogsResponse = {
    bot?: ManagedBotStatus | null;
    botLogs: ManagedBotLog[];
};

export type ProfileSet = {
    profile_set_id: string;
    campaign_id?: string;
    avatar_path?: string;
    display_name?: string;
    bio?: string;
    target_segment?: string;
    opening_script_id?: string;
    created_at?: string;
    updated_at?: string;
};

export type ProfileSetCreateInput = Omit<Partial<ProfileSet>, "created_at" | "updated_at">;

export type AccountRoleUpdateResponse = {
    account_id?: string;
    accountId?: string;
    role?: Phase1AccountRole;
};

export type AccountStatusUpdateInput = {
    status: Phase1AccountStatus;
    risk_flags?: string[];
};

export type AccountStatusUpdateResponse = {
    account_id?: string;
    accountId?: string;
    status?: Phase1AccountStatus;
    risk_flags?: string[];
};

export type ApplyProfileSetResponse = {
    account?: {
        account_id?: string;
        accountId?: string;
        profile_set_id?: string;
    };
    action?: {
        action_id?: string;
        type?: string;
        status?: string;
    };
};

export function buildAccountQrLoginUrl(accountId: string, proxyUrl?: string): string {
    const params = new URLSearchParams();
    if (proxyUrl) params.set("proxyUrl", proxyUrl);
    const query = params.toString();

    return `/accounts/${encodeURIComponent(accountId)}/login/qr${query ? `?${query}` : ""}`;
}

export function buildNewAccountQrLoginUrl(proxyUrl?: string): string {
    const params = new URLSearchParams();
    if (proxyUrl) params.set("proxyUrl", proxyUrl);
    const query = params.toString();

    return `/accounts/login/qr${query ? `?${query}` : ""}`;
}

export function buildAccountExportUrl(accountId: string, target: AccountExportTarget, format: AccountExportFormat): string {
    const params = new URLSearchParams({ target, format });
    return `/ui/accounts/manage/${encodeURIComponent(accountId)}/export?${params.toString()}`;
}

export const accountOperationsApi = {
    listOverview: () => apiRequest<ManagedAccountOverviewResponse>("/ui/accounts/manage"),
    listProxies: () => apiRequest<ProxyEntry[]>("/proxies"),
    listProfileSets: () => apiRequest<ProfileSet[]>("/phase1/profile-sets"),
    loginWithCookie: (input: CookieLoginInput) =>
        apiRequest<CookieLoginResponse>("/accounts/login", {
            method: "POST",
            body: {
                accountId: input.accountId,
                imei: input.imei,
                userAgent: input.userAgent,
                cookie: input.cookie,
                language: input.language || undefined,
                proxyUrl: input.proxyUrl || undefined,
            },
        }),
    updateRole: (accountId: string, role: Phase1AccountRole) =>
        apiRequest<AccountRoleUpdateResponse>(`/phase1/accounts/${encodeURIComponent(accountId)}/role`, {
            method: "PATCH",
            body: { role },
        }),
    updateStatus: (accountId: string, input: AccountStatusUpdateInput) =>
        apiRequest<AccountStatusUpdateResponse>(`/phase1/accounts/${encodeURIComponent(accountId)}/status`, {
            method: "PATCH",
            body: input,
        }),
    createProfileSet: (input: ProfileSetCreateInput) =>
        apiRequest<ProfileSet>("/phase1/profile-sets", {
            method: "POST",
            body: input,
        }),
    applyProfileSet: (accountId: string, profileSetId: string) =>
        apiRequest<ApplyProfileSetResponse>(
            `/phase1/accounts/${encodeURIComponent(accountId)}/apply-profile-set`,
            {
                method: "POST",
                body: { profile_set_id: profileSetId },
            },
        ),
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
    detail: (accountId: string) =>
        apiRequest<ManagedAccountDetail>(`/ui/accounts/manage/${encodeURIComponent(accountId)}`, {
            method: "GET",
        }),
    removeFriend: (accountId: string, input: RemoveManagedFriendInput) =>
        apiRequest<ManagedAccountSnapshot>(`/ui/accounts/manage/${encodeURIComponent(accountId)}/friends/remove`, {
            method: "POST",
            body: input,
        }),
    startBot: (accountId: string) =>
        apiRequest<ManagedBotStatus>(`/ui/accounts/manage/${encodeURIComponent(accountId)}/bot/start`, {
            method: "POST",
        }),
    stopBot: (accountId: string) =>
        apiRequest<null>(`/ui/accounts/manage/${encodeURIComponent(accountId)}/bot/stop`, {
            method: "POST",
        }),
    getBotLogs: (accountId: string) =>
        apiRequest<ManagedBotLogsResponse>(`/ui/accounts/manage/${encodeURIComponent(accountId)}/bot/logs`, {
            method: "GET",
        }),
    clearBotLogs: (accountId: string) =>
        apiRequest<ManagedBotLog[]>(`/ui/accounts/manage/${encodeURIComponent(accountId)}/bot/logs`, {
            method: "DELETE",
        }),
    remove: (accountId: string) =>
        apiRequest<RemoveAccountResponse>(`/accounts/${encodeURIComponent(accountId)}`, {
            method: "DELETE",
        }),
};
