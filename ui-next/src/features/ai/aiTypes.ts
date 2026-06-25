export type LlmProvider = "openrouter" | "openai" | "ollama";

export type OpenRouterRoutingConfig = {
    order?: string[];
    only?: string[];
    allowFallbacks?: boolean;
    requireParameters?: boolean;
    dataCollection?: "allow" | "deny";
    zdr?: boolean;
};

export type LlmRuntimeConfig = {
    provider: LlmProvider;
    model: string;
    baseUrl: string;
    hasKey: boolean;
    keySource: "env" | "stored" | "none";
    keyLabel?: string;
    temperature: number;
    maxTokens?: number;
    appTitle?: string;
    referer?: string;
    openRouter?: OpenRouterRoutingConfig;
    updatedAt?: string;
};

export type LlmConfigUpdateInput = {
    provider?: LlmProvider;
    model?: string;
    baseUrls?: Partial<Record<LlmProvider, string>>;
    apiKey?: string;
    temperature?: number;
    maxTokens?: number | null;
    appTitle?: string;
    referer?: string;
    openRouter?: OpenRouterRoutingConfig;
};

export type LlmUsageTotals = {
    requests: number;
    failures: number;
    promptTokens?: number;
    completionTokens?: number;
    totalTokens: number;
    costCredits?: number;
};

export type LlmUsageRecord = {
    id: string;
    createdAt: string;
    provider: LlmProvider;
    routedProvider?: string;
    model: string;
    source: string;
    success: boolean;
    totalTokens: number;
    costCredits?: number;
    error?: string;
};

export type LlmUsageSummary = {
    totals: LlmUsageTotals;
    today: LlmUsageTotals;
    byProvider: Record<string, { requests: number; totalTokens: number; costCredits?: number }>;
    recent: LlmUsageRecord[];
};

export type OpenRouterKeyUsageDetails = {
    label?: unknown;
    usage?: unknown;
    usage_daily?: unknown;
    usage_monthly?: unknown;
    limit_remaining?: unknown;
    limit_reset?: unknown;
};

export type OpenRouterKeyUsage = Record<string, unknown> & {
    data?: OpenRouterKeyUsageDetails;
};

export type McpAccountStatus = {
    connected?: boolean;
    toolCount?: number;
    error?: string;
};

export type McpStatusMap = Record<string, McpAccountStatus>;

export type McpConnectResponse = {
    accountId: string;
    toolCount: number;
};

export type PayosMcpStatus = {
    connected?: boolean;
    toolCount?: number;
    error?: string;
};

export type PayosMcpConnectResponse = {
    toolCount: number;
};

export type AiChatMessage = {
    role: "system" | "user" | "assistant" | "tool";
    content: string;
};

export type AiChatEvent = Record<string, unknown> & {
    type?: string;
    content?: string;
    message?: AiChatMessage;
    error?: string;
    durationMs?: number;
    costCredits?: number;
    name?: string;
    args?: unknown;
    result?: unknown;
    tokens?: unknown;
    provider?: string;
    routedProvider?: string;
};
