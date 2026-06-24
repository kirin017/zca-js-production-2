export type AccountBotSummary = {
    running?: boolean;
    processedMessages?: number;
    lastReplyAt?: string;
    lastError?: string;
};

export const PHASE1_ACCOUNT_ROLES = ["scan", "friend", "invite", "group_care", "inbox_sale", "cskh"] as const;

export type Phase1AccountRole = (typeof PHASE1_ACCOUNT_ROLES)[number];

export const PHASE1_ACCOUNT_STATUSES = ["warming", "active", "limited", "reported", "locked"] as const;

export type Phase1AccountStatus = (typeof PHASE1_ACCOUNT_STATUSES)[number];

export type AccountSummary = {
    accountId: string;
    displayName?: string;
    ownId?: string;
    ip?: string;
    proxyUrl?: string;
    loginAt?: string;
    active?: boolean;
    hasStoredCredentials?: boolean;
    storedLoginAt?: string;
    bot?: AccountBotSummary | null;
    role?: Phase1AccountRole;
    status?: Phase1AccountStatus;
    risk_flags?: string[];
    profile_set_id?: string;
};
