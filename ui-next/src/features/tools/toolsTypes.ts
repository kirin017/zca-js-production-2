export type OpenApiSpec = {
    paths?: Record<string, unknown>;
};

export type MethodStatus = {
    status: string;
    error?: string;
};

export type MethodStatusMap = Record<string, MethodStatus>;

export type McpStatusMap = Record<string, { connected?: boolean; toolCount?: number }>;

export type McpTool = {
    type: "function";
    function: {
        name: string;
        description?: string;
        parameters?: unknown;
    };
};
