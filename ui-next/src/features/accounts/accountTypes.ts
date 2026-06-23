export type AccountBotSummary = {
    running?: boolean;
    processedMessages?: number;
    lastReplyAt?: string;
    lastError?: string;
};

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
};
