export type OpenApiSpec = {
    paths?: Record<string, unknown>;
};

export type MethodStatus = {
    status: string;
    error?: string;
};

export type MethodStatusMap = Record<string, MethodStatus>;

export type McpStatusMap = Record<string, { connected?: boolean; toolCount?: number }>;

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
