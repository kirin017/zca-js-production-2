export type OpenApiSpec = {
    paths?: Record<string, unknown>;
};

export type MethodStatus = {
    status: string;
    error?: string;
};

export type MethodStatusMap = Record<string, MethodStatus>;

export type McpStatusMap = Record<string, { connected?: boolean; toolCount?: number }>;

export type ServerHealthCheck = {
    ok?: boolean;
    message?: string;
};

export type ServerHealthSummary = {
    ok?: boolean;
    ready?: boolean;
    runtimeMode?: string;
    checks?: Record<string, ServerHealthCheck>;
};

export type ServerStatusResponse = {
    status: number;
    data: ServerHealthSummary;
};

export type PayosMcpStatus = {
    connected?: boolean;
    toolCount?: number;
};

export type McpTool = {
    type: "function";
    function: {
        name: string;
        description?: string;
        parameters?: unknown;
    };
};

export type McpConnectResponse = {
    accountId: string;
    toolCount: number;
};

export type PayosMcpConnectResponse = {
    toolCount: number;
};

export type PayosConfigSummary = {
    enabled?: boolean;
    baseUrl?: string;
    publicBaseUrl?: string;
    webhookUrl?: string;
    returnUrl?: string;
    cancelUrl?: string;
    localFallbackBaseUrl?: string;
    defaultTtlMinutes?: number;
};

export type PayosPaymentRecord = {
    orderCode: number;
    description?: string;
    amount?: number;
    amountPaid?: number;
    amountRemaining?: number;
    status?: string;
    checkoutUrl?: string;
    accountId?: string;
    threadId?: string;
    customerId?: string;
    customerName?: string;
    updatedAt?: string;
    createdAt?: string;
};

export type PayosPaymentsResponse = {
    enabled?: boolean;
    items?: PayosPaymentRecord[];
};

export type PayosPaymentRefreshResponse = {
    record?: PayosPaymentRecord;
    response?: unknown;
};

export type PayosPaymentCancelResponse = {
    record?: PayosPaymentRecord;
    response?: unknown;
};

export type PayosWebhookRegisterResponse = {
    webhookUrl?: string;
    response?: unknown;
};

export type ToolProbeHistoryEntry = {
    id: string;
    accountId: string;
    accountLabel: string;
    method: string;
    args: unknown[];
    response: unknown;
    status: "success" | "error";
    durationMs: number;
    createdAt: string;
};
