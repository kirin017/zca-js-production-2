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
};
