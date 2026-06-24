export type AccountBotSummary = {
    running?: boolean;
    processedMessages?: number;
    lastReplyAt?: string;
    lastError?: string;
};

export const PHASE1_ACCOUNT_ROLES = ["scan", "friend", "invite", "group_care", "inbox_sale", "cskh"] as const;

export type Phase1AccountRole = (typeof PHASE1_ACCOUNT_ROLES)[number];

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
    profile_set_id?: string;
};
