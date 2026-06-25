import { ApiError, apiRequest } from "../../shared/api/client";
import type {
    McpConnectResponse,
    McpStatusMap,
    McpTool,
    MethodStatusMap,
    OpenApiSpec,
    PayosConfigSummary,
    PayosMcpConnectResponse,
    PayosMcpStatus,
    PayosPaymentCancelResponse,
    PayosPaymentRefreshResponse,
    PayosPaymentsResponse,
    PayosWebhookRegisterResponse,
    ServerHealthSummary,
    ServerStatusResponse,
} from "./toolsTypes";

const WRITE_PREFIXES = [
    "send",
    "create",
    "update",
    "delete",
    "add",
    "remove",
    "accept",
    "reject",
    "undo",
    "block",
    "unblock",
    "change",
    "leave",
    "join",
    "invite",
    "enable",
    "disable",
    "disperse",
    "upgrade",
    "vote",
    "lock",
    "share",
] as const;

const SENSITIVE_READ_METHODS = new Set(["custom", "getContext", "getCookie", "getQR"]);

async function rawJson<T>(path: string): Promise<T> {
    const response = await fetch(path, { headers: { Accept: "application/json" } });
    let json: unknown;
    try {
        json = await response.json();
    } catch {
        throw new ApiError(`Invalid JSON response from ${path}`, response.status);
    }

    if (!response.ok) {
        const error =
            json && typeof json === "object" && "error" in json ? String((json as { error?: unknown }).error) : response.statusText;
        throw new ApiError(error || "Request failed", response.status, json);
    }

    return json as T;
}

async function rawJsonWithStatus<T>(path: string): Promise<{ status: number; data: T }> {
    const response = await fetch(path, { headers: { Accept: "application/json" } });
    let json: unknown;
    try {
        json = await response.json();
    } catch {
        throw new ApiError(`Invalid JSON response from ${path}`, response.status);
    }

    return { status: response.status, data: json as T };
}

async function rawText(path: string, accept = "text/plain"): Promise<string> {
    const response = await fetch(path, { headers: { Accept: accept } });
    const text = await response.text();

    if (!response.ok) {
        throw new ApiError(text || response.statusText || "Request failed", response.status, text);
    }

    return text;
}

function getRecord(value: unknown): Record<string, unknown> | undefined {
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
}

function getGenericMethodEnum(spec: OpenApiSpec) {
    const paths = getRecord(spec.paths);
    const generic = getRecord(paths?.["/api/{accountId}/{method}"]);
    const post = getRecord(generic?.post);
    const parameters = Array.isArray(post?.parameters) ? post.parameters : [];
    for (const parameter of parameters) {
        const record = getRecord(parameter);
        if (record?.name !== "method") continue;
        const schema = getRecord(record.schema);
        const values = Array.isArray(schema?.enum) ? schema.enum : [];
        return values.filter((value): value is string => typeof value === "string");
    }
    return [];
}

export function extractApiMethods(spec: OpenApiSpec) {
    const enumMethods = getGenericMethodEnum(spec);
    if (enumMethods.length) return [...new Set(enumMethods)].sort((left, right) => left.localeCompare(right));

    const paths = Object.keys(spec.paths ?? {});
    return paths
        .map((path) => path.match(/^\/api\/\{accountId\}\/([^/{]+)$/)?.[1])
        .filter((method): method is string => Boolean(method))
        .sort((left, right) => left.localeCompare(right));
}

export function isReadOnlyMethod(method: string) {
    if (SENSITIVE_READ_METHODS.has(method)) return false;
    if (WRITE_PREFIXES.some((prefix) => method.startsWith(prefix))) return false;
    return /^(get|fetch|find|search|parse|lastOnline|keepAlive)/.test(method);
}

export type SharedToolDatasetInput = {
    accountId: string;
    accountLabel: string;
    method: string;
    title: string;
    createdAt: string;
    columns: string[];
    rows: Record<string, string | number | boolean | null>[];
};

export type SharedToolDatasetRow = SharedToolDatasetInput["rows"][number];

export type SharedToolDataset = SharedToolDatasetInput & {
    id: string;
    publishedAt: string;
    updatedAt?: string;
};

export type DeleteSharedToolDatasetResponse = {
    id: string;
    deleted: true;
};

export const toolsApi = {
    openApi: () => rawJson<OpenApiSpec>("/openapi.json"),
    serverHealth: (): Promise<ServerStatusResponse> => rawJsonWithStatus<ServerHealthSummary>("/healthz"),
    serverReadiness: (): Promise<ServerStatusResponse> => rawJsonWithStatus<ServerHealthSummary>("/readyz"),
    methodStatus: () => apiRequest<MethodStatusMap>("/method-status"),
    saveMethodStatus: (status: MethodStatusMap) =>
        apiRequest<void>("/method-status", {
            method: "POST",
            body: status,
        }),
    mcpStatus: () => apiRequest<McpStatusMap>("/ui/mcp/status"),
    mcpTools: (accountId: string) => rawJson<McpTool[]>(`/ui/mcp/tools?accountId=${encodeURIComponent(accountId)}`),
    connectMcp: (accountId: string) =>
        apiRequest<McpConnectResponse>("/ui/mcp/connect", {
            method: "POST",
            body: { accountId },
        }),
    disconnectMcp: (accountId: string) =>
        apiRequest<void>(`/ui/mcp/disconnect/${encodeURIComponent(accountId)}`, {
            method: "DELETE",
        }),
    payosMcpStatus: () => apiRequest<PayosMcpStatus>("/ui/mcp/payos/status"),
    payosMcpTools: () => rawJson<McpTool[]>("/ui/mcp/payos/tools"),
    connectPayosMcp: () =>
        apiRequest<PayosMcpConnectResponse>("/ui/mcp/payos/connect", {
            method: "POST",
        }),
    disconnectPayosMcp: () =>
        apiRequest<void>("/ui/mcp/payos/disconnect", {
            method: "DELETE",
        }),
    payosConfig: () => apiRequest<PayosConfigSummary>("/payos/config"),
    payosPayments: () => apiRequest<PayosPaymentsResponse>("/payos/payments"),
    refreshPayosPayment: (identifier: string | number) =>
        apiRequest<PayosPaymentRefreshResponse>(`/payos/payments/${encodeURIComponent(String(identifier))}/refresh`, {
            method: "POST",
        }),
    cancelPayosPayment: (identifier: string | number, cancellationReason?: string) =>
        apiRequest<PayosPaymentCancelResponse>(`/payos/payments/${encodeURIComponent(String(identifier))}/cancel`, {
            method: "POST",
            body: cancellationReason?.trim() ? { cancellationReason: cancellationReason.trim() } : {},
        }),
    registerPayosWebhook: (webhookUrl: string) =>
        apiRequest<PayosWebhookRegisterResponse>("/payos/webhook/register", {
            method: "POST",
            body: { webhookUrl },
        }),
    callMethod: (accountId: string, method: string, args: unknown[]) =>
        apiRequest<unknown>(`/api/${encodeURIComponent(accountId)}/${encodeURIComponent(method)}`, {
            method: "POST",
            body: { args },
        }),
    phase1Dataset: (path: string) => apiRequest<unknown[]>(`/phase1/${path}`),
    groupMembersCsv: (groupId?: string) => {
        const trimmedGroupId = groupId?.trim();
        const query = trimmedGroupId ? `?${new URLSearchParams({ group_id: trimmedGroupId })}` : "";
        return rawText(`/phase1/group-members.csv${query}`, "text/csv");
    },
    sharedDatasets: () => apiRequest<SharedToolDataset[]>("/ui/tools/datasets"),
    publishDataset: (dataset: SharedToolDatasetInput) =>
        apiRequest<SharedToolDataset>("/ui/tools/datasets", {
            method: "POST",
            body: dataset,
        }),
    deleteSharedDataset: (id: string) =>
        apiRequest<DeleteSharedToolDatasetResponse>(`/ui/tools/datasets/${encodeURIComponent(id)}`, {
            method: "DELETE",
        }),
    renameSharedDataset: (id: string, title: string) =>
        apiRequest<SharedToolDataset>(`/ui/tools/datasets/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body: { title },
        }),
    updateSharedDatasetRows: (id: string, rows: SharedToolDatasetRow[]) =>
        apiRequest<SharedToolDataset>(`/ui/tools/datasets/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body: { rows },
        }),
    updateSharedDatasetStructure: (id: string, columns: string[], rows: SharedToolDatasetRow[]) =>
        apiRequest<SharedToolDataset>(`/ui/tools/datasets/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body: { columns, rows },
        }),
};
