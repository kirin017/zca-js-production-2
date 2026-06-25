import { useEffect, useMemo, useState } from "react";
import { Bot, KeyRound, MessageSquarePlus, PlugZap, RefreshCcw, Save, Send, Trash2, Unplug } from "lucide-react";
import { ApiError } from "../../shared/api/client";
import { Badge, Button, Panel } from "../../shared/ui";
import { useAccountContext } from "../accounts/AccountContext";
import { appendStoredToolDataset, buildDatasetRows, makeToolDataset } from "../tools/toolDatasets";
import { aiApi } from "./aiApi";
import type {
    AiChatEvent,
    AiChatMessage,
    LlmProvider,
    LlmRuntimeConfig,
    LlmUsageSummary,
    McpStatusMap,
    OpenRouterKeyUsage,
    PayosMcpStatus,
} from "./aiTypes";

const providerOptions: LlmProvider[] = ["openrouter", "openai", "ollama"];
const aiChatStoreKey = "zca-ui-next-ai-chat-v1";
const aiChatSessionStoreKey = "zca-ui-next-ai-chat-sessions-v1";
const legacyChatSessionStoreKey = "zca_chat_session_store_v1";
const openRouterKeyFields = [
    { label: "Label", key: "label" },
    { label: "Usage", key: "usage" },
    { label: "Usage daily", key: "usage_daily" },
    { label: "Usage monthly", key: "usage_monthly" },
    { label: "Limit remaining", key: "limit_remaining" },
    { label: "Limit reset", key: "limit_reset" },
] as const;

type ChatSession = {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
    messages: AiChatMessage[];
};

type ChatSessionStore = {
    sessionsByAccount: Record<string, ChatSession[]>;
    activeChatSessionIds: Record<string, string>;
};

type ChatRunSummary = {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
    costCredits?: number;
    durationMs?: number;
    provider?: string;
    routedProvider?: string;
};

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function emptyUsage(): LlmUsageSummary {
    return {
        totals: { requests: 0, failures: 0, totalTokens: 0 },
        today: { requests: 0, failures: 0, totalTokens: 0 },
        byProvider: {},
        recent: [],
    };
}

function defaultBaseUrl(provider: LlmProvider) {
    if (provider === "openai") return "https://api.openai.com/v1";
    if (provider === "ollama") return "https://ollama.com/api";
    return "https://openrouter.ai/api/v1";
}

function parseCsvList(value: string) {
    return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
}

function optionalBoolean(value: string): boolean | undefined {
    if (value === "true") return true;
    if (value === "false") return false;
    return undefined;
}

function providerLabel(provider?: LlmProvider) {
    if (provider === "openai") return "OpenAI";
    if (provider === "ollama") return "Ollama";
    return "OpenRouter";
}

function getAssistantText(events: Awaited<ReturnType<typeof aiApi.chat>>) {
    const finalDone = [...events]
        .reverse()
        .find((event) => event.type === "done" && typeof event.content === "string" && event.content.trim());
    if (finalDone?.content) return finalDone.content;

    const done = [...events].reverse().find((event) => event.type === "llm_done" && event.message?.content);
    if (done?.message?.content) return done.message.content;
    const deltas = events
        .filter((event) => event.type === "llm_delta" && typeof event.content === "string")
        .map((event) => String(event.content));
    return deltas.join("").trim();
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === "object" && !Array.isArray(value);
}

function finiteNumber(value: unknown) {
    const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
    return Number.isFinite(parsed) ? parsed : undefined;
}

function tokenValue(tokens: Record<string, unknown>, primary: string, fallback: string) {
    return finiteNumber(tokens[primary]) ?? finiteNumber(tokens[fallback]);
}

function parseTokenUsage(value: unknown) {
    if (!isRecord(value)) return {};
    return {
        promptTokens: tokenValue(value, "prompt", "prompt_tokens"),
        completionTokens: tokenValue(value, "completion", "completion_tokens"),
        totalTokens: tokenValue(value, "total", "total_tokens"),
    };
}

function summarizeLlmDoneEvents(events: AiChatEvent[]): ChatRunSummary {
    const summary: ChatRunSummary = {};
    let sawCost = false;

    for (const event of events) {
        if (event.type !== "llm_done") continue;
        const tokens = parseTokenUsage(event.tokens);
        summary.promptTokens = (summary.promptTokens ?? 0) + (tokens.promptTokens ?? 0);
        summary.completionTokens = (summary.completionTokens ?? 0) + (tokens.completionTokens ?? 0);
        const eventTotalTokens = tokens.totalTokens ?? totalTokensFromParts(tokens.promptTokens, tokens.completionTokens);
        summary.totalTokens = (summary.totalTokens ?? 0) + (eventTotalTokens ?? 0);
        const costCredits = finiteNumber(event.costCredits);
        if (costCredits !== undefined) {
            summary.costCredits = (summary.costCredits ?? 0) + costCredits;
            sawCost = true;
        }
        summary.durationMs = finiteNumber(event.durationMs) ?? summary.durationMs;
        summary.provider = typeof event.provider === "string" && event.provider.trim() ? event.provider.trim() : summary.provider;
        summary.routedProvider =
            typeof event.routedProvider === "string" && event.routedProvider.trim()
                ? event.routedProvider.trim()
                : summary.routedProvider;
    }

    if (summary.promptTokens === 0) delete summary.promptTokens;
    if (summary.completionTokens === 0) delete summary.completionTokens;
    if (summary.totalTokens === 0) delete summary.totalTokens;
    if (!sawCost) delete summary.costCredits;
    return summary;
}

function getChatRunSummary(events: AiChatEvent[]): ChatRunSummary | undefined {
    const llmSummary = summarizeLlmDoneEvents(events);
    const finalEvent =
        [...events].reverse().find((event) => event.type === "done") ??
        [...events].reverse().find((event) => event.type === "llm_done");
    if (!finalEvent) return hasChatRunSummary(llmSummary) ? llmSummary : undefined;

    const tokens = parseTokenUsage(finalEvent.tokens);
    const promptTokens = tokens.promptTokens ?? llmSummary.promptTokens;
    const completionTokens = tokens.completionTokens ?? llmSummary.completionTokens;
    const totalTokens = tokens.totalTokens ?? llmSummary.totalTokens ?? totalTokensFromParts(promptTokens, completionTokens);
    const costCredits = finiteNumber(finalEvent.costCredits) ?? llmSummary.costCredits;
    const durationMs = finiteNumber(finalEvent.durationMs) ?? llmSummary.durationMs;
    const provider =
        typeof finalEvent.provider === "string" && finalEvent.provider.trim()
            ? finalEvent.provider.trim()
            : llmSummary.provider;
    const routedProvider =
        typeof finalEvent.routedProvider === "string" && finalEvent.routedProvider.trim()
            ? finalEvent.routedProvider.trim()
            : llmSummary.routedProvider;
    const summary = { promptTokens, completionTokens, totalTokens, costCredits, durationMs, provider, routedProvider };
    return hasChatRunSummary(summary) ? summary : undefined;
}

function totalTokensFromParts(promptTokens?: number, completionTokens?: number) {
    return promptTokens !== undefined || completionTokens !== undefined
        ? (promptTokens ?? 0) + (completionTokens ?? 0)
        : undefined;
}

function hasChatRunSummary(summary: ChatRunSummary) {
    return (
        summary.promptTokens !== undefined ||
        summary.completionTokens !== undefined ||
        summary.totalTokens !== undefined ||
        summary.costCredits !== undefined ||
        summary.durationMs !== undefined ||
        Boolean(summary.provider)
    );
}

function formatRunNumber(value: number) {
    return Number.isInteger(value) ? value.toLocaleString("en-US") : String(value);
}

function formatRunDuration(durationMs: number) {
    if (durationMs < 1000) return `${Math.round(durationMs)}ms`;
    return `${(durationMs / 1000).toFixed(durationMs < 10000 ? 1 : 0)}s`;
}

function formatRunProvider(summary: ChatRunSummary) {
    if (!summary.provider) return "";
    return summary.routedProvider ? `${summary.provider}:${summary.routedProvider}` : summary.provider;
}

function formatUsageCost(value?: number) {
    const cost = finiteNumber(value) ?? 0;
    if (cost === 0) return "0";
    const formatted = cost < 0.0001 ? cost.toExponential(2) : cost.toFixed(6);
    return formatted.replace(/\.?0+$/, "");
}

function formatUsageDate(value?: string) {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN", { hour12: false });
}

function formatUsageProvider(provider: string, routedProvider?: string) {
    return routedProvider?.trim() ? `${provider}:${routedProvider.trim()}` : provider;
}

function normalizeStoredChatMessages(value: unknown): AiChatMessage[] {
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is AiChatMessage => {
        if (!isRecord(item)) return false;
        const role = item.role;
        return (
            (role === "system" || role === "user" || role === "assistant" || role === "tool")
            && typeof item.content === "string"
        );
    });
}

function cloneChatMessages(messages: AiChatMessage[]) {
    return normalizeStoredChatMessages(messages).map((message) => ({ role: message.role, content: message.content }));
}

function makeChatSessionTitle(messages: AiChatMessage[], fallbackIso = new Date().toISOString()) {
    const firstUserMessage = messages.find((message) => message.role === "user" && message.content.trim());
    if (firstUserMessage) {
        const title = firstUserMessage.content.trim().replace(/\s+/g, " ");
        return title.length > 48 ? `${title.slice(0, 48)}...` : title;
    }
    try {
        return `Chat ${new Date(fallbackIso).toLocaleString("vi-VN")}`;
    } catch {
        return "New chat";
    }
}

function createChatSession(messages: AiChatMessage[] = []): ChatSession {
    const now = new Date().toISOString();
    const clonedMessages = cloneChatMessages(messages);
    return {
        id: `chat_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        title: makeChatSessionTitle(clonedMessages, now),
        createdAt: now,
        updatedAt: now,
        messages: clonedMessages,
    };
}

function normalizeChatSession(value: unknown): ChatSession | undefined {
    if (!isRecord(value)) return undefined;
    const messages = normalizeStoredChatMessages(value.messages);
    const createdAt = typeof value.createdAt === "string" ? value.createdAt : new Date().toISOString();
    const updatedAt = typeof value.updatedAt === "string" ? value.updatedAt : createdAt;
    return {
        id: typeof value.id === "string" && value.id.trim() ? value.id : createChatSession().id,
        title:
            typeof value.title === "string" && value.title.trim()
                ? value.title.trim()
                : makeChatSessionTitle(messages, createdAt),
        createdAt,
        updatedAt,
        messages,
    };
}

function emptyChatSessionStore(): ChatSessionStore {
    return { sessionsByAccount: {}, activeChatSessionIds: {} };
}

function parseChatSessionStore(value: unknown): ChatSessionStore | undefined {
    if (!isRecord(value) || !isRecord(value.sessionsByAccount)) return undefined;
    const store = emptyChatSessionStore();
    for (const [accountId, sessions] of Object.entries(value.sessionsByAccount)) {
        if (!Array.isArray(sessions)) continue;
        const normalizedSessions = sessions
            .map((session) => normalizeChatSession(session))
            .filter((session): session is ChatSession => Boolean(session));
        if (normalizedSessions.length) store.sessionsByAccount[accountId] = normalizedSessions;
    }
    if (isRecord(value.activeChatSessionIds)) {
        for (const [accountId, sessionId] of Object.entries(value.activeChatSessionIds)) {
            if (typeof sessionId === "string") store.activeChatSessionIds[accountId] = sessionId;
        }
    }
    return store;
}

function readJsonStorage(key: string): unknown {
    if (typeof window === "undefined") return undefined;
    try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : undefined;
    } catch {
        return undefined;
    }
}

function readAiChatStore() {
    if (typeof window === "undefined") return {};
    try {
        const parsed = JSON.parse(window.localStorage.getItem(aiChatStoreKey) ?? "{}") as unknown;
        if (!isRecord(parsed)) return {};
        return Object.fromEntries(
            Object.entries(parsed)
                .map(([accountId, messages]) => [accountId, normalizeStoredChatMessages(messages)] as const)
                .filter(([, messages]) => messages.length),
        );
    } catch {
        return {};
    }
}

function migrateSingleChatStore(): ChatSessionStore {
    const store = emptyChatSessionStore();
    for (const [accountId, messages] of Object.entries(readAiChatStore())) {
        if (!messages.length) continue;
        const session = createChatSession(messages);
        store.sessionsByAccount[accountId] = [session];
        store.activeChatSessionIds[accountId] = session.id;
    }
    return store;
}

function readChatSessionStore(): ChatSessionStore {
    return (
        parseChatSessionStore(readJsonStorage(aiChatSessionStoreKey))
        ?? parseChatSessionStore(readJsonStorage(legacyChatSessionStoreKey))
        ?? migrateSingleChatStore()
    );
}

function saveChatSessionStore(store: ChatSessionStore) {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(aiChatSessionStoreKey, JSON.stringify(store));
    } catch {
        // Ignore storage failures; chat still works in memory.
    }
}

function loadStoredChatMessages(accountId: string) {
    return normalizeStoredChatMessages(readAiChatStore()[accountId]);
}

function saveStoredChatMessages(accountId: string, messages: AiChatMessage[]) {
    if (typeof window === "undefined") return;
    try {
        const store = readAiChatStore();
        if (messages.length) {
            store[accountId] = messages;
        } else {
            delete store[accountId];
        }
        window.localStorage.setItem(aiChatStoreKey, JSON.stringify(store));
    } catch {
        // Ignore storage failures; chat still works in memory.
    }
}

function sortChatSessions(sessions: ChatSession[]) {
    return [...sessions].sort((first, second) => String(second.updatedAt).localeCompare(String(first.updatedAt)));
}

function getActiveChatSession(sessions: ChatSession[], activeSessionId?: string) {
    return (activeSessionId ? sessions.find((session) => session.id === activeSessionId) : undefined) ?? sessions[0];
}

function updateChatSessionMessages(session: ChatSession, messages: AiChatMessage[]): ChatSession {
    const nextMessages = cloneChatMessages(messages);
    return {
        ...session,
        title: makeChatSessionTitle(nextMessages, session.createdAt),
        updatedAt: new Date().toISOString(),
        messages: nextMessages,
    };
}

function formatChatSessionMeta(session: ChatSession) {
    const messageCount = session.messages.length;
    return `${messageCount} message${messageCount === 1 ? "" : "s"}`;
}

function normalizeOpenRouterKeyUsage(payload: OpenRouterKeyUsage | undefined): Record<string, unknown> | undefined {
    if (!payload) return undefined;
    return isRecord(payload.data) ? payload.data : payload;
}

function formatOpenRouterKeyValue(value: unknown) {
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (typeof value === "number" || typeof value === "string") return String(value);
    if (value === null || value === undefined) return "";
    return JSON.stringify(value);
}

function getOpenRouterKeyRows(payload: OpenRouterKeyUsage | undefined) {
    const data = normalizeOpenRouterKeyUsage(payload);
    if (!data) return [];
    return openRouterKeyFields
        .map((field) => ({ label: field.label, value: formatOpenRouterKeyValue(data[field.key]) }))
        .filter((row) => row.value);
}

function getChatToolEvents(events: AiChatEvent[]) {
    return events.filter((event) => event.type === "tool_call" || event.type === "tool_result" || event.type === "error");
}

function chatEventLabel(event: AiChatEvent) {
    if (event.type === "tool_call") return "Tool call";
    if (event.type === "tool_result") return "Tool result";
    return "Error";
}

function chatEventTone(event: AiChatEvent): "danger" | "success" | "info" {
    if (event.type === "error") return "danger";
    if (event.type === "tool_result") return "success";
    return "info";
}

function chatEventName(event: AiChatEvent) {
    return typeof event.name === "string" && event.name.trim() ? event.name : event.type ?? "event";
}

function chatEventPayload(event: AiChatEvent) {
    const value =
        event.type === "tool_call"
            ? event.args
            : event.type === "tool_result"
              ? event.result
              : event.error ?? event.message ?? event.content;
    if (typeof value === "string") return value;
    if (value === undefined || value === null) return "";
    return JSON.stringify(value, null, 2);
}

function chatEventDuration(event: AiChatEvent) {
    return typeof event.durationMs === "number" && Number.isFinite(event.durationMs) ? `${event.durationMs}ms` : "";
}

export function AiPage() {
    const { selectedAccount } = useAccountContext();
    const [config, setConfig] = useState<LlmRuntimeConfig | undefined>();
    const [usage, setUsage] = useState<LlmUsageSummary>(emptyUsage);
    const [mcpStatus, setMcpStatus] = useState<McpStatusMap>({});
    const [payosMcpStatus, setPayosMcpStatus] = useState<PayosMcpStatus>({});
    const [openRouterKeyUsage, setOpenRouterKeyUsage] = useState<OpenRouterKeyUsage | undefined>();
    const [openRouterKeyStatus, setOpenRouterKeyStatus] = useState<"idle" | "loading" | "loaded" | "error">("idle");
    const [provider, setProvider] = useState<LlmProvider>("openrouter");
    const [model, setModel] = useState("");
    const [baseUrl, setBaseUrl] = useState(defaultBaseUrl("openrouter"));
    const [apiKey, setApiKey] = useState("");
    const [temperature, setTemperature] = useState("0.2");
    const [maxTokens, setMaxTokens] = useState("");
    const [referer, setReferer] = useState("");
    const [appTitle, setAppTitle] = useState("");
    const [openRouterOrder, setOpenRouterOrder] = useState("");
    const [openRouterOnly, setOpenRouterOnly] = useState("");
    const [openRouterFallback, setOpenRouterFallback] = useState("");
    const [openRouterDataCollection, setOpenRouterDataCollection] = useState("");
    const [openRouterRequireParameters, setOpenRouterRequireParameters] = useState(false);
    const [openRouterZdr, setOpenRouterZdr] = useState(false);
    const [message, setMessage] = useState("Load AI config before running content generation.");
    const [busy, setBusy] = useState<"load" | "save" | "delete" | "chat" | "keyUsage" | "zaloMcp" | "payosMcp" | undefined>();
    const [chatPrompt, setChatPrompt] = useState("");
    const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
    const [activeChatSessionId, setActiveChatSessionId] = useState("");
    const [chatMessages, setChatMessages] = useState<AiChatMessage[]>([]);
    const [chatToolEvents, setChatToolEvents] = useState<AiChatEvent[]>([]);
    const [chatRunSummary, setChatRunSummary] = useState<ChatRunSummary | undefined>();
    const [confirmResetUsage, setConfirmResetUsage] = useState(false);

    const selectedMcpStatus = selectedAccount ? mcpStatus[selectedAccount.accountId] : undefined;
    const selectedAccountId = selectedAccount?.accountId ?? "";
    const selectedZaloToolCount = selectedMcpStatus?.toolCount ?? 0;
    const selectedZaloMcpConnected = Boolean(selectedMcpStatus?.connected);
    const payosToolCount = payosMcpStatus.toolCount ?? 0;
    const payosMcpConnected = Boolean(payosMcpStatus.connected);
    const totalMcpToolCount = selectedZaloToolCount + payosToolCount;
    const hasKey = Boolean(config?.hasKey);
    const openRouterKeyRows = useMemo(() => getOpenRouterKeyRows(openRouterKeyUsage), [openRouterKeyUsage]);
    const providerUsageRows = useMemo(() => Object.entries(usage.byProvider ?? {}), [usage.byProvider]);
    const recentUsageRows = usage.recent ?? [];
    const openRouterKeyTone =
        openRouterKeyStatus === "loaded" ? "success" : openRouterKeyStatus === "error" ? "danger" : "neutral";
    const openRouterKeyStatusLabel =
        openRouterKeyStatus === "loaded"
            ? "Loaded"
            : openRouterKeyStatus === "loading"
              ? "Loading"
              : openRouterKeyStatus === "error"
                ? "Error"
                : "Not loaded";

    const statusTone = useMemo(() => {
        if (!config) return "neutral";
        if (!config.hasKey) return "warning";
        return "success";
    }, [config]);

    function writeAccountChatState(accountId: string, sessions: ChatSession[], activeSessionId: string) {
        const sortedSessions = sortChatSessions(sessions);
        const activeSession = getActiveChatSession(sortedSessions, activeSessionId);
        const store = readChatSessionStore();

        if (sortedSessions.length) {
            store.sessionsByAccount[accountId] = sortedSessions;
            if (activeSession) {
                store.activeChatSessionIds[accountId] = activeSession.id;
            } else {
                delete store.activeChatSessionIds[accountId];
            }
        } else {
            delete store.sessionsByAccount[accountId];
            delete store.activeChatSessionIds[accountId];
        }

        saveChatSessionStore(store);
        setChatSessions(sortedSessions);
        setActiveChatSessionId(activeSession?.id ?? "");
        setChatMessages(activeSession?.messages ?? []);
        saveStoredChatMessages(accountId, activeSession?.messages ?? []);
    }

    function loadAccountChatState(accountId: string) {
        if (!accountId) {
            setChatSessions([]);
            setActiveChatSessionId("");
            setChatMessages([]);
            return;
        }

        const store = readChatSessionStore();
        const sessions = sortChatSessions(store.sessionsByAccount[accountId] ?? []);
        const activeSession = getActiveChatSession(sessions, store.activeChatSessionIds[accountId]);
        setChatSessions(sessions);
        setActiveChatSessionId(activeSession?.id ?? "");
        setChatMessages(activeSession?.messages ?? loadStoredChatMessages(accountId));

        if (sessions.length) {
            store.sessionsByAccount[accountId] = sessions;
            store.activeChatSessionIds[accountId] = activeSession?.id ?? sessions[0].id;
            saveChatSessionStore(store);
            saveStoredChatMessages(accountId, activeSession?.messages ?? []);
        }
    }

    function persistActiveChatSession(messages: AiChatMessage[]) {
        if (!selectedAccountId) return;
        const activeSession =
            chatSessions.find((session) => session.id === activeChatSessionId) ?? createChatSession(chatMessages);
        const updatedSession = updateChatSessionMessages(activeSession, messages);
        const nextSessions = [
            updatedSession,
            ...chatSessions.filter((session) => session.id !== updatedSession.id),
        ];
        writeAccountChatState(selectedAccountId, nextSessions, updatedSession.id);
    }

    function applyConfig(next: LlmRuntimeConfig) {
        setConfig(next);
        setProvider(next.provider);
        setModel(next.model ?? "");
        setBaseUrl(next.baseUrl ?? defaultBaseUrl(next.provider));
        setTemperature(String(next.temperature ?? 0.2));
        setMaxTokens(next.maxTokens ? String(next.maxTokens) : "");
        setReferer(next.referer ?? "");
        setAppTitle(next.appTitle ?? "");
        setOpenRouterOrder((next.openRouter?.order ?? []).join(", "));
        setOpenRouterOnly((next.openRouter?.only ?? []).join(", "));
        setOpenRouterFallback(
            typeof next.openRouter?.allowFallbacks === "boolean" ? String(next.openRouter.allowFallbacks) : "",
        );
        setOpenRouterDataCollection(next.openRouter?.dataCollection ?? "");
        setOpenRouterRequireParameters(Boolean(next.openRouter?.requireParameters));
        setOpenRouterZdr(Boolean(next.openRouter?.zdr));
        setApiKey("");
    }

    async function loadMcpState() {
        const [nextMcp, nextPayosMcp] = await Promise.all([aiApi.zaloMcpStatus(), aiApi.payosMcpStatus()]);
        setMcpStatus(nextMcp);
        setPayosMcpStatus(nextPayosMcp);
    }

    async function loadAiState() {
        setBusy("load");
        try {
            const [nextConfig, nextUsage, nextMcp, nextPayosMcp] = await Promise.all([
                aiApi.config(),
                aiApi.usage(50),
                aiApi.zaloMcpStatus(),
                aiApi.payosMcpStatus(),
            ]);
            applyConfig(nextConfig);
            setUsage(nextUsage);
            setMcpStatus(nextMcp);
            setPayosMcpStatus(nextPayosMcp);
            setMessage("AI config loaded.");
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function connectSelectedMcp() {
        if (!selectedAccount) {
            setMessage("Select an active account before connecting Zalo MCP.");
            return;
        }

        setBusy("zaloMcp");
        try {
            const result = await aiApi.connectMcp(selectedAccount.accountId);
            await loadMcpState();
            setMessage(`Zalo MCP connected for ${result.accountId}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function disconnectSelectedMcp() {
        if (!selectedAccount) {
            setMessage("Select an active account before disconnecting Zalo MCP.");
            return;
        }

        setBusy("zaloMcp");
        try {
            await aiApi.disconnectMcp(selectedAccount.accountId);
            await loadMcpState();
            setMessage(`Zalo MCP disconnected for ${selectedAccount.accountId}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function connectPayosMcp() {
        setBusy("payosMcp");
        try {
            await aiApi.connectPayosMcp();
            await loadMcpState();
            setMessage("PayOS MCP connected.");
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function disconnectPayosMcp() {
        setBusy("payosMcp");
        try {
            await aiApi.disconnectPayosMcp();
            await loadMcpState();
            setMessage("PayOS MCP disconnected.");
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    useEffect(() => {
        void loadAiState();
    }, []);

    useEffect(() => {
        setChatToolEvents([]);
        setChatRunSummary(undefined);
        loadAccountChatState(selectedAccountId);
    }, [selectedAccountId]);

    async function saveConfig() {
        setBusy("save");
        try {
            const next = await aiApi.saveConfig({
                provider,
                model: model.trim(),
                baseUrls: { [provider]: baseUrl.trim() },
                apiKey: apiKey.trim() || undefined,
                temperature: Number(temperature),
                maxTokens: maxTokens.trim() ? Number(maxTokens) : null,
                referer: referer.trim(),
                appTitle: appTitle.trim(),
                openRouter: {
                    order: parseCsvList(openRouterOrder),
                    only: parseCsvList(openRouterOnly),
                    allowFallbacks: optionalBoolean(openRouterFallback),
                    dataCollection:
                        openRouterDataCollection === "allow" || openRouterDataCollection === "deny"
                            ? openRouterDataCollection
                            : undefined,
                    requireParameters: openRouterRequireParameters,
                    zdr: openRouterZdr,
                },
            });
            applyConfig(next);
            setMessage("Config saved.");
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function deleteKey() {
        setBusy("delete");
        try {
            const next = await aiApi.deleteKey(provider);
            applyConfig(next);
            setMessage(`Deleted ${providerLabel(provider)} API key.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function resetUsage() {
        setBusy("load");
        try {
            const nextUsage = await aiApi.resetUsage();
            setUsage(nextUsage);
            setConfirmResetUsage(false);
            setMessage("Usage counters reset.");
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function loadOpenRouterKeyUsage() {
        setBusy("keyUsage");
        setOpenRouterKeyStatus("loading");
        try {
            const nextUsage = await aiApi.openRouterKeyUsage();
            setOpenRouterKeyUsage(nextUsage);
            setOpenRouterKeyStatus("loaded");
            setMessage("OpenRouter key usage loaded.");
        } catch (error) {
            setOpenRouterKeyUsage(undefined);
            setOpenRouterKeyStatus("error");
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    function clearChat() {
        setChatToolEvents([]);
        setChatRunSummary(undefined);
        persistActiveChatSession([]);
        setMessage("Chat cleared.");
    }

    function startNewChatSession() {
        if (!selectedAccountId) {
            setMessage("Select an active account before starting a chat session.");
            return;
        }
        const session = createChatSession();
        writeAccountChatState(selectedAccountId, [session, ...chatSessions], session.id);
        setChatPrompt("");
        setChatToolEvents([]);
        setChatRunSummary(undefined);
        setMessage("New chat session ready.");
    }

    function selectChatSession(sessionId: string) {
        if (!selectedAccountId) return;
        const session = chatSessions.find((item) => item.id === sessionId);
        if (!session) return;
        writeAccountChatState(selectedAccountId, chatSessions, session.id);
        setChatToolEvents([]);
        setChatRunSummary(undefined);
        setMessage(`Opened ${session.title}.`);
    }

    function deleteChatSession(sessionId: string) {
        if (!selectedAccountId) return;
        const session = chatSessions.find((item) => item.id === sessionId);
        if (!session) return;
        if (typeof window !== "undefined" && !window.confirm(`Delete chat session "${session.title}"?`)) return;

        const remainingSessions = chatSessions.filter((item) => item.id !== sessionId);
        const nextActiveSessionId =
            sessionId === activeChatSessionId ? remainingSessions[0]?.id ?? "" : activeChatSessionId;
        writeAccountChatState(selectedAccountId, remainingSessions, nextActiveSessionId);
        setChatToolEvents([]);
        setChatRunSummary(undefined);
        setMessage("Chat session deleted.");
    }

    function saveToolResultDataset(event: AiChatEvent) {
        if (!selectedAccount) {
            setMessage("Select an active account before saving a tool dataset.");
            return;
        }

        const method = chatEventName(event);
        const dataset = makeToolDataset({
            accountId: selectedAccount.accountId,
            accountLabel: selectedAccount.displayName || selectedAccount.accountId,
            method,
            response: event.result,
        });

        if (!dataset) {
            setMessage(`Tool result from ${method} does not contain tabular data.`);
            return;
        }

        appendStoredToolDataset(dataset);
        setMessage(`Dataset saved from ${method}.`);
    }

    async function sendChat() {
        const prompt = chatPrompt.trim();
        if (!prompt) {
            setMessage("Enter a chat prompt before sending.");
            return;
        }
        if (!selectedAccount) {
            setMessage("Select an active account before running AI chat.");
            return;
        }

        const userMessage: AiChatMessage = { role: "user", content: prompt };
        const nextMessages = [...chatMessages, userMessage];
        setChatMessages(nextMessages);
        persistActiveChatSession(nextMessages);
        setChatToolEvents([]);
        setChatRunSummary(undefined);
        setChatPrompt("");
        setBusy("chat");
        try {
            const events = await aiApi.chat({ accountId: selectedAccount.accountId, messages: nextMessages });
            const assistantText = getAssistantText(events);
            const errorEvent = events.find((event) => event.type === "error" && event.error);
            setChatToolEvents(getChatToolEvents(events));
            if (errorEvent?.error) throw new Error(String(errorEvent.error));
            setChatRunSummary(getChatRunSummary(events));
            const completedMessages = assistantText ? [...nextMessages, { role: "assistant" as const, content: assistantText }] : nextMessages;
            if (assistantText) {
                setChatMessages(completedMessages);
            }
            persistActiveChatSession(completedMessages);
            setMessage(`Chat returned ${events.length} event${events.length === 1 ? "" : "s"}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    return (
        <div className="ai-page">
            <header className="campaign-hero ai-hero">
                <p className="eyebrow">AI runtime</p>
                <h1>AI Operations</h1>
                <p>Configure the LLM used by content review, inspect usage, and run a selected-account chat smoke.</p>
            </header>

            <section className="ai-status-grid" aria-label="AI status summary">
                <div className="metric-card">
                    <span>Provider</span>
                    <strong>{providerLabel(config?.provider ?? provider)}</strong>
                    <Badge tone={statusTone}>{hasKey ? `Key ${config?.keySource ?? "stored"}` : "No API key"}</Badge>
                </div>
                <div className="metric-card">
                    <span>Usage today</span>
                    <strong>{usage.today.requests} requests</strong>
                    <small>{usage.today.totalTokens} tokens</small>
                </div>
                <div className="metric-card">
                    <span>MCP tools</span>
                    <strong>{totalMcpToolCount} tools</strong>
                    <small>{selectedZaloMcpConnected || payosMcpConnected ? "Connected" : "Not connected"}</small>
                </div>
            </section>

            <section className="ai-layout">
                <Panel
                    title="Provider config"
                    description={message}
                    actions={<Badge tone={statusTone}>{hasKey ? "Ready" : "Needs key"}</Badge>}
                >
                    <div className="form-stack">
                        <div className="ai-config-grid">
                            <label>
                                Provider
                                <select
                                    value={provider}
                                    onChange={(event) => {
                                        const nextProvider = event.target.value as LlmProvider;
                                        setProvider(nextProvider);
                                        setBaseUrl(defaultBaseUrl(nextProvider));
                                    }}
                                >
                                    {providerOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {providerLabel(option)}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                Model
                                <input value={model} onChange={(event) => setModel(event.target.value)} />
                            </label>
                            <label>
                                Base URL
                                <input value={baseUrl} onChange={(event) => setBaseUrl(event.target.value)} />
                            </label>
                            <label>
                                API key
                                <input
                                    value={apiKey}
                                    onChange={(event) => setApiKey(event.target.value)}
                                    placeholder={config?.keyLabel || "Paste a new key to update"}
                                    type="password"
                                />
                            </label>
                            <label>
                                Temperature
                                <input
                                    value={temperature}
                                    onChange={(event) => setTemperature(event.target.value)}
                                    inputMode="decimal"
                                />
                            </label>
                            <label>
                                Max tokens
                                <input value={maxTokens} onChange={(event) => setMaxTokens(event.target.value)} inputMode="numeric" />
                            </label>
                        </div>
                        <div className="ai-advanced-config">
                            <div className="ai-section-title">OpenRouter routing</div>
                            <div className="ai-config-grid">
                                <label>
                                    HTTP Referer
                                    <input
                                        value={referer}
                                        onChange={(event) => setReferer(event.target.value)}
                                        placeholder="http://localhost:3000"
                                    />
                                </label>
                                <label>
                                    App title
                                    <input
                                        value={appTitle}
                                        onChange={(event) => setAppTitle(event.target.value)}
                                        placeholder="ZCA-JS Bot"
                                    />
                                </label>
                                <label>
                                    OpenRouter order
                                    <input
                                        value={openRouterOrder}
                                        onChange={(event) => setOpenRouterOrder(event.target.value)}
                                        placeholder="openai, deepinfra/turbo"
                                    />
                                </label>
                                <label>
                                    OpenRouter only
                                    <input
                                        value={openRouterOnly}
                                        onChange={(event) => setOpenRouterOnly(event.target.value)}
                                        placeholder="azure, openai"
                                    />
                                </label>
                                <label>
                                    Fallback
                                    <select
                                        value={openRouterFallback}
                                        onChange={(event) => setOpenRouterFallback(event.target.value)}
                                    >
                                        <option value="">OpenRouter default</option>
                                        <option value="true">Allow fallback</option>
                                        <option value="false">Lock selected provider</option>
                                    </select>
                                </label>
                                <label>
                                    Data collection
                                    <select
                                        value={openRouterDataCollection}
                                        onChange={(event) => setOpenRouterDataCollection(event.target.value)}
                                    >
                                        <option value="">Default</option>
                                        <option value="deny">Deny</option>
                                        <option value="allow">Allow</option>
                                    </select>
                                </label>
                            </div>
                            <div className="ai-checkbox-grid">
                                <label className="inline-checkbox ai-checkbox-field">
                                    <input
                                        type="checkbox"
                                        checked={openRouterRequireParameters}
                                        onChange={(event) => setOpenRouterRequireParameters(event.target.checked)}
                                    />
                                    Require parameters
                                </label>
                                <label className="inline-checkbox ai-checkbox-field">
                                    <input
                                        type="checkbox"
                                        checked={openRouterZdr}
                                        onChange={(event) => setOpenRouterZdr(event.target.checked)}
                                    />
                                    ZDR only
                                </label>
                            </div>
                        </div>
                        <div className="button-row ai-actions">
                            <Button variant="primary" icon={<KeyRound size={16} />} onClick={saveConfig} disabled={busy === "save"}>
                                Save config
                            </Button>
                            <Button icon={<RefreshCcw size={16} />} onClick={loadAiState} disabled={busy === "load"}>
                                Refresh AI
                            </Button>
                            <Button variant="danger" icon={<Trash2 size={16} />} onClick={deleteKey} disabled={busy === "delete"}>
                                Delete key
                            </Button>
                        </div>
                    </div>
                </Panel>

                <Panel
                    title="Usage & readiness"
                    description={`${usage.totals.requests} requests total.`}
                    actions={
                        <div className="button-row ai-panel-actions">
                            <Button
                                icon={<RefreshCcw size={16} />}
                                onClick={() => void loadOpenRouterKeyUsage()}
                                disabled={busy === "keyUsage"}
                            >
                                Refresh key usage
                            </Button>
                            <Button
                                variant="danger"
                                icon={<Trash2 size={16} />}
                                onClick={() => setConfirmResetUsage(true)}
                                disabled={busy === "load"}
                            >
                                Reset usage
                            </Button>
                        </div>
                    }
                >
                    <div className="ai-readiness-list">
                        <div>
                            <span>Total requests</span>
                            <strong>{usage.totals.requests}</strong>
                        </div>
                        <div>
                            <span>Failures</span>
                            <strong>{usage.totals.failures}</strong>
                        </div>
                        <div>
                            <span>Total tokens</span>
                            <strong>{usage.totals.totalTokens}</strong>
                        </div>
                        <div>
                            <span>Selected account</span>
                            <strong>{selectedAccount?.displayName || selectedAccount?.accountId || "No account"}</strong>
                        </div>
                    </div>
                    <div className="ai-usage-detail-grid">
                        <div className="ai-usage-card">
                            <div className="ai-usage-card-header">
                                <span>Provider breakdown</span>
                                <Badge tone={providerUsageRows.length ? "info" : "neutral"}>
                                    {providerUsageRows.length} provider{providerUsageRows.length === 1 ? "" : "s"}
                                </Badge>
                            </div>
                            {providerUsageRows.length ? (
                                <div className="ai-usage-provider-list">
                                    {providerUsageRows.map(([name, item]) => (
                                        <div key={name} className="ai-usage-provider-row">
                                            <div>
                                                <strong>{name}</strong>
                                                <span>{item.requests} request{item.requests === 1 ? "" : "s"}</span>
                                            </div>
                                            <span>
                                                {formatRunNumber(item.totalTokens)} tokens · {formatUsageCost(item.costCredits)} credits
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p>No provider usage yet.</p>
                            )}
                        </div>
                        <div className="ai-usage-card">
                            <div className="ai-usage-card-header">
                                <span>Recent requests</span>
                                <Badge tone={recentUsageRows.length ? "info" : "neutral"}>
                                    {recentUsageRows.length} recent
                                </Badge>
                            </div>
                            {recentUsageRows.length ? (
                                <div className="ai-usage-recent-list">
                                    {recentUsageRows.map((row) => (
                                        <div key={row.id} className="ai-usage-recent-row">
                                            <div className="ai-usage-recent-head">
                                                <div>
                                                    <strong>{row.source || "unknown"}</strong>
                                                    <span>{formatUsageDate(row.createdAt)}</span>
                                                </div>
                                                <Badge tone={row.success ? "success" : "danger"}>
                                                    {row.success ? "OK" : "Error"}
                                                </Badge>
                                            </div>
                                            <div className="ai-usage-recent-meta">
                                                <span>{formatUsageProvider(row.provider, row.routedProvider)}</span>
                                                <span>{row.model || "model"}</span>
                                                <span>{formatRunNumber(row.totalTokens)} tokens</span>
                                                <span>{formatUsageCost(row.costCredits)} credits</span>
                                            </div>
                                            {!row.success && row.error ? <p>{row.error}</p> : null}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p>No AI requests recorded yet.</p>
                            )}
                        </div>
                    </div>
                    {confirmResetUsage ? (
                        <div className="validation-danger ai-usage-reset-card">
                            <p>Reset usage clears the local LLM usage counters used by this console.</p>
                            <div className="button-row ai-actions">
                                <Button variant="danger" onClick={() => void resetUsage()} disabled={busy === "load"}>
                                    Xác nhận reset usage
                                </Button>
                                <Button variant="ghost" onClick={() => setConfirmResetUsage(false)} disabled={busy === "load"}>
                                    Hủy
                                </Button>
                            </div>
                        </div>
                    ) : null}
                    <div className="ai-key-usage-card" aria-live="polite">
                        <div className="ai-key-usage-header">
                            <span>OpenRouter key</span>
                            <Badge tone={openRouterKeyTone}>{openRouterKeyStatusLabel}</Badge>
                        </div>
                        {openRouterKeyRows.length ? (
                            <dl className="ai-key-usage-list">
                                {openRouterKeyRows.map((row) => (
                                    <div key={row.label}>
                                        <dt>{row.label}</dt>
                                        <dd>{row.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        ) : (
                            <p>
                                {openRouterKeyStatus === "loaded"
                                    ? "OpenRouter did not return key usage fields."
                                    : "OpenRouter key usage has not been loaded."}
                            </p>
                        )}
                    </div>
                    <div className="ai-mcp-session-grid" aria-label="MCP session controls">
                        <div className="ai-mcp-session-card">
                            <div className="ai-mcp-session-header">
                                <span>Zalo MCP</span>
                                <Badge tone={selectedZaloMcpConnected ? "success" : "neutral"}>
                                    {selectedZaloMcpConnected ? "Connected" : "Disconnected"}
                                </Badge>
                            </div>
                            <strong>{selectedZaloMcpConnected ? "Zalo MCP connected" : "Zalo MCP not connected"}</strong>
                            <small>{selectedAccount?.accountId ?? "No account selected"}</small>
                            <span>{selectedZaloToolCount} Zalo tools</span>
                            {selectedZaloMcpConnected ? (
                                <Button
                                    icon={<Unplug size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || busy === "zaloMcp"}
                                    onClick={() => void disconnectSelectedMcp()}
                                    aria-label={`Disconnect Zalo MCP ${selectedAccount?.accountId ?? ""}`.trim()}
                                >
                                    Disconnect Zalo MCP
                                </Button>
                            ) : (
                                <Button
                                    variant="primary"
                                    icon={<PlugZap size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || busy === "zaloMcp"}
                                    onClick={() => void connectSelectedMcp()}
                                    aria-label={`Connect Zalo MCP ${selectedAccount?.accountId ?? ""}`.trim()}
                                >
                                    Connect Zalo MCP
                                </Button>
                            )}
                        </div>
                        <div className="ai-mcp-session-card">
                            <div className="ai-mcp-session-header">
                                <span>PayOS MCP</span>
                                <Badge tone={payosMcpConnected ? "success" : "neutral"}>
                                    {payosMcpConnected ? "Connected" : "Disconnected"}
                                </Badge>
                            </div>
                            <strong>{payosMcpConnected ? "PayOS MCP connected" : "PayOS MCP not connected"}</strong>
                            <small>Global payment tools</small>
                            <span>{payosToolCount} PayOS tools</span>
                            {payosMcpConnected ? (
                                <Button
                                    icon={<Unplug size={16} aria-hidden="true" />}
                                    disabled={busy === "payosMcp"}
                                    onClick={() => void disconnectPayosMcp()}
                                    aria-label="Disconnect PayOS MCP"
                                >
                                    Disconnect PayOS MCP
                                </Button>
                            ) : (
                                <Button
                                    variant="primary"
                                    icon={<PlugZap size={16} aria-hidden="true" />}
                                    disabled={busy === "payosMcp"}
                                    onClick={() => void connectPayosMcp()}
                                    aria-label="Connect PayOS MCP"
                                >
                                    Connect PayOS MCP
                                </Button>
                            )}
                        </div>
                    </div>
                </Panel>

                <Panel
                    title="Chat smoke"
                    description={
                        selectedAccount
                            ? `Sending as ${selectedAccount.displayName || selectedAccount.accountId}.`
                            : "Select an account before testing chat."
                    }
                    actions={
                        <div className="button-row ai-panel-actions">
                            <Badge tone={selectedAccount ? "success" : "warning"}>
                                {selectedAccount ? "Account ready" : "No account"}
                            </Badge>
                            <Button
                                icon={<MessageSquarePlus size={16} />}
                                onClick={startNewChatSession}
                                disabled={!selectedAccount}
                            >
                                New chat
                            </Button>
                            <Button
                                variant="ghost"
                                icon={<Trash2 size={16} />}
                                onClick={clearChat}
                                disabled={!chatMessages.length && !chatToolEvents.length && !chatRunSummary}
                            >
                                Clear chat
                            </Button>
                            <Button
                                variant="danger"
                                icon={<Trash2 size={16} />}
                                onClick={() => deleteChatSession(activeChatSessionId)}
                                disabled={!activeChatSessionId}
                            >
                                Delete active session
                            </Button>
                        </div>
                    }
                >
                    <div className="ai-chat-workspace">
                        <aside className="ai-chat-sessions" aria-label="AI chat sessions">
                            <div className="ai-section-title">Chat sessions</div>
                            {chatSessions.length ? (
                                <div className="ai-chat-session-list">
                                    {chatSessions.map((session) => {
                                        const active = session.id === activeChatSessionId;
                                        return (
                                            <button
                                                key={session.id}
                                                type="button"
                                                className={`ai-chat-session-item${active ? " active" : ""}`}
                                                onClick={() => selectChatSession(session.id)}
                                                aria-pressed={active}
                                            >
                                                <strong>{session.title}</strong>
                                                <span>{formatChatSessionMeta(session)}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="ai-empty-state">
                                    <Bot size={18} aria-hidden="true" />
                                    <span>No saved chats.</span>
                                </div>
                            )}
                        </aside>
                        <div className="form-stack">
                            <label>
                                Chat prompt
                                <textarea
                                    value={chatPrompt}
                                    onChange={(event) => setChatPrompt(event.target.value)}
                                    rows={4}
                                    placeholder="Ask a short operational question..."
                                />
                            </label>
                            <Button variant="primary" icon={<Send size={16} />} onClick={sendChat} disabled={busy === "chat"}>
                                Send chat
                            </Button>
                            <div className="ai-chat-log" aria-label="AI chat log">
                                {chatMessages.length ? (
                                    chatMessages.map((item, index) => (
                                        <div key={`${item.role}-${index}`} className={`ai-chat-message ai-chat-${item.role}`}>
                                            <span>{item.role}</span>
                                            <p>{item.content}</p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="ai-empty-state">
                                        <Bot size={18} aria-hidden="true" />
                                        <span>No chat run yet.</span>
                                    </div>
                                )}
                            </div>
                            {chatRunSummary ? (
                                <div className="ai-chat-run-summary" aria-label="AI chat run summary" aria-live="polite">
                                    <div className="ai-chat-run-summary-header">
                                        <span className="ai-section-title">Run summary</span>
                                        <Badge tone="success">Completed</Badge>
                                    </div>
                                    <div className="ai-chat-run-summary-grid">
                                        {chatRunSummary.promptTokens !== undefined ? (
                                            <span>{formatRunNumber(chatRunSummary.promptTokens)} prompt</span>
                                        ) : null}
                                        {chatRunSummary.completionTokens !== undefined ? (
                                            <span>{formatRunNumber(chatRunSummary.completionTokens)} completion</span>
                                        ) : null}
                                        {chatRunSummary.totalTokens !== undefined ? (
                                            <span>{formatRunNumber(chatRunSummary.totalTokens)} tokens</span>
                                        ) : null}
                                        {chatRunSummary.costCredits !== undefined ? (
                                            <span>{formatRunNumber(chatRunSummary.costCredits)} credits</span>
                                        ) : null}
                                        {formatRunProvider(chatRunSummary) ? (
                                            <span>{formatRunProvider(chatRunSummary)}</span>
                                        ) : null}
                                        {chatRunSummary.durationMs !== undefined ? (
                                            <span>{formatRunDuration(chatRunSummary.durationMs)}</span>
                                        ) : null}
                                    </div>
                                </div>
                            ) : null}
                            {chatToolEvents.length ? (
                                <div className="ai-tool-events" aria-label="AI tool events">
                                    <div className="ai-section-title">Tool events</div>
                                    {chatToolEvents.map((event, index) => {
                                        const payload = chatEventPayload(event);
                                        const duration = chatEventDuration(event);
                                        const datasetPreview =
                                            event.type === "tool_result" ? buildDatasetRows(event.result) : undefined;
                                        const eventName = chatEventName(event);
                                        return (
                                            <div key={`${event.type}-${index}`} className="ai-tool-event">
                                                <div className="ai-tool-event-header">
                                                    <Badge tone={chatEventTone(event)}>{chatEventLabel(event)}</Badge>
                                                    <strong>{eventName}</strong>
                                                    {duration ? <span>{duration}</span> : null}
                                                </div>
                                                {payload ? <pre>{payload}</pre> : null}
                                                {datasetPreview ? (
                                                    <div className="button-row ai-tool-event-actions">
                                                        <Button
                                                            icon={<Save size={16} />}
                                                            onClick={() => saveToolResultDataset(event)}
                                                        >
                                                            Save {eventName} dataset
                                                        </Button>
                                                        <span>
                                                            {datasetPreview.rows.length} rows · {datasetPreview.columns.length} columns
                                                        </span>
                                                    </div>
                                                ) : null}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : null}
                        </div>
                    </div>
                </Panel>
            </section>
        </div>
    );
}
