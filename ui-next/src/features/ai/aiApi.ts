import { ApiError, apiRequest } from "../../shared/api/client";
import type {
    AiChatEvent,
    AiChatMessage,
    LlmConfigUpdateInput,
    LlmProvider,
    LlmRuntimeConfig,
    LlmUsageSummary,
    McpConnectResponse,
    McpStatusMap,
    OpenRouterKeyUsage,
    PayosMcpConnectResponse,
    PayosMcpStatus,
} from "./aiTypes";

function providerKeyParam(provider: LlmProvider) {
    return new URLSearchParams({ provider }).toString();
}

export function parseSseEventText(text: string): unknown[] {
    return text
        .split(/\r?\n\r?\n/)
        .flatMap((block) => {
            const data = block
                .split(/\r?\n/)
                .filter((line) => line.startsWith("data:"))
                .map((line) => line.slice(5).trim())
                .join("\n");
            if (!data) return [];
            try {
                return [JSON.parse(data) as unknown];
            } catch {
                return [];
            }
        });
}

async function chatRequest(body: { accountId: string; messages: AiChatMessage[] }): Promise<AiChatEvent[]> {
    const response = await fetch("/ui/chat", {
        method: "POST",
        headers: {
            Accept: "text/event-stream",
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    const text = await response.text();
    if (!response.ok) {
        throw new ApiError(text || "AI chat request failed", response.status);
    }

    return parseSseEventText(text).filter((event): event is AiChatEvent => !!event && typeof event === "object");
}

export const aiApi = {
    config: () => apiRequest<LlmRuntimeConfig>("/ui/llm/config"),
    saveConfig: (body: LlmConfigUpdateInput) =>
        apiRequest<LlmRuntimeConfig>("/ui/llm/config", { method: "PUT", body }),
    deleteKey: (provider: LlmProvider) =>
        apiRequest<LlmRuntimeConfig>(`/ui/llm/key?${providerKeyParam(provider)}`, { method: "DELETE" }),
    usage: (limit = 50) => apiRequest<LlmUsageSummary>(`/ui/llm/usage?${new URLSearchParams({ limit: String(limit) })}`),
    resetUsage: () => apiRequest<LlmUsageSummary>("/ui/llm/usage/reset", { method: "POST" }),
    openRouterKeyUsage: () => apiRequest<OpenRouterKeyUsage>("/ui/llm/openrouter/key"),
    mcpStatus: () => apiRequest<McpStatusMap>("/ui/mcp/status"),
    zaloMcpStatus: () => apiRequest<McpStatusMap>("/ui/mcp/zalo/status"),
    payosMcpStatus: () => apiRequest<PayosMcpStatus>("/ui/mcp/payos/status"),
    connectMcp: (accountId: string) =>
        apiRequest<McpConnectResponse>("/ui/mcp/connect", { method: "POST", body: { accountId } }),
    disconnectMcp: (accountId: string) =>
        apiRequest<null>(`/ui/mcp/disconnect/${encodeURIComponent(accountId)}`, { method: "DELETE" }),
    connectPayosMcp: () => apiRequest<PayosMcpConnectResponse>("/ui/mcp/payos/connect", { method: "POST" }),
    disconnectPayosMcp: () => apiRequest<null>("/ui/mcp/payos/disconnect", { method: "DELETE" }),
    chat: chatRequest,
};
