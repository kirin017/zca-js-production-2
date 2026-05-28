import "./env.ts";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR ?? join(__dirname, "..", "data");
const CONFIG_FILE = join(DATA_DIR, "llm-config.json");
const USAGE_FILE = join(DATA_DIR, "llm-usage.json");
const DEFAULT_OPENROUTER_MODEL = "openai/gpt-oss-120b:free";
const DEFAULT_OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
const DEFAULT_OPENAI_BASE_URL = "https://api.openai.com/v1";
const DEFAULT_OLLAMA_BASE_URL = "https://ollama.com/api";
const MAX_USAGE_RECORDS = 2000;

export type LlmProvider = "openrouter" | "openai" | "ollama";

export type LlmTool = {
    type: "function";
    function: {
        name: string;
        description: string;
        parameters: unknown;
    };
};

export type LlmToolCall = {
    id: string;
    type: "function";
    function: {
        name: string;
        arguments: string;
    };
};

export type LlmChatMessage = {
    role: "system" | "user" | "assistant" | "tool";
    content: string;
    tool_call_id?: string;
    tool_calls?: LlmToolCall[];
};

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
    appTitle: string;
    referer: string;
    openRouter: OpenRouterRoutingConfig;
    updatedAt?: string;
};

export type LlmUsage = {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    reasoningTokens?: number;
    cachedTokens?: number;
    costCredits?: number;
    upstreamCost?: number;
};

export type LlmUsageRecord = LlmUsage & {
    id: string;
    createdAt: string;
    provider: LlmProvider;
    routedProvider?: string;
    model: string;
    source: string;
    success: boolean;
    durationMs: number;
    requestId?: string;
    error?: string;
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

export type LlmChatResult = {
    message: LlmChatMessage;
    usage: LlmUsage;
    provider: LlmProvider;
    routedProvider?: string;
    model: string;
    requestId?: string;
    durationMs: number;
};

type StoredLlmConfig = {
    provider?: LlmProvider;
    model?: string;
    baseUrls?: Partial<Record<LlmProvider, string>>;
    keys?: Partial<Record<LlmProvider, string>>;
    temperature?: number;
    maxTokens?: number;
    appTitle?: string;
    referer?: string;
    openRouter?: OpenRouterRoutingConfig;
    updatedAt?: string;
};

type LlmUsageFile = {
    records: LlmUsageRecord[];
};

type OpenAiLikeMessage = {
    role?: string;
    content?: unknown;
    tool_calls?: Array<{
        id?: string;
        type?: string;
        function?: {
            name?: string;
            arguments?: unknown;
        };
    }>;
};

type OpenAiLikeResponse = {
    id?: string;
    model?: string;
    provider?: string;
    choices?: Array<{
        message?: OpenAiLikeMessage;
    }>;
    usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
        total_tokens?: number;
        cost?: number;
        prompt_tokens_details?: {
            cached_tokens?: number;
        };
        completion_tokens_details?: {
            reasoning_tokens?: number;
        };
        cost_details?: {
            upstream_inference_cost?: number;
        };
    };
};

type OllamaResponse = {
    model?: string;
    message?: OpenAiLikeMessage;
    eval_count?: number;
    prompt_eval_count?: number;
};

function ensureDataDir(): void {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
}

function readJsonFile<T>(file: string, fallback: T): T {
    if (!existsSync(file)) return fallback;
    try {
        return JSON.parse(readFileSync(file, "utf-8")) as T;
    } catch {
        return fallback;
    }
}

function writeJsonFile<T>(file: string, value: T): void {
    ensureDataDir();
    writeFileSync(file, JSON.stringify(value, null, 2), "utf-8");
}

function normalizeProvider(value: unknown): LlmProvider | undefined {
    return value === "openrouter" || value === "openai" || value === "ollama" ? value : undefined;
}

function readStoredConfig(): StoredLlmConfig {
    return readJsonFile<StoredLlmConfig>(CONFIG_FILE, {});
}

function saveStoredConfig(config: StoredLlmConfig): StoredLlmConfig {
    const next = {
        ...config,
        updatedAt: new Date().toISOString(),
    };
    writeJsonFile(CONFIG_FILE, next);
    return next;
}

function getProviderDefaultModel(provider: LlmProvider): string {
    if (provider === "openrouter") return DEFAULT_OPENROUTER_MODEL;
    if (provider === "ollama") return process.env.OLLAMA_MODEL ?? "deepseek-v4-flash";
    return process.env.OPENAI_MODEL ?? process.env.AI_MODEL ?? "gpt-4o-mini";
}

function getProviderDefaultBaseUrl(provider: LlmProvider): string {
    if (provider === "openrouter") return DEFAULT_OPENROUTER_BASE_URL;
    if (provider === "ollama") return DEFAULT_OLLAMA_BASE_URL;
    return DEFAULT_OPENAI_BASE_URL;
}

function cleanBaseUrl(value: string | undefined, provider: LlmProvider): string {
    return (value?.trim() || getProviderDefaultBaseUrl(provider)).replace(/\/$/, "");
}

function parseCsvEnv(value: string | undefined): string[] | undefined {
    const list = value?.split(",").map((item) => item.trim()).filter(Boolean) ?? [];
    return list.length ? list : undefined;
}

function parseBooleanEnv(value: string | undefined): boolean | undefined {
    if (value == null || value === "") return undefined;
    if (["1", "true", "yes", "on"].includes(value.toLowerCase())) return true;
    if (["0", "false", "no", "off"].includes(value.toLowerCase())) return false;
    return undefined;
}

function parseNumberEnv(value: string | undefined): number | undefined {
    if (value == null || value.trim() === "") return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
}

function maskSecret(value: string | undefined): string | undefined {
    if (!value) return undefined;
    if (value.length <= 12) return `${value.slice(0, 4)}...`;
    return `${value.slice(0, 8)}...${value.slice(-4)}`;
}

function getEnvProvider(): LlmProvider | undefined {
    return normalizeProvider(process.env.LLM_PROVIDER ?? process.env.AI_PROVIDER);
}

function getEnvModel(provider: LlmProvider): string | undefined {
    if (provider === "openrouter") return process.env.OPENROUTER_MODEL ?? process.env.LLM_MODEL ?? process.env.AI_MODEL;
    if (provider === "openai") return process.env.OPENAI_MODEL ?? process.env.LLM_MODEL ?? process.env.AI_MODEL;
    return process.env.OLLAMA_MODEL ?? process.env.LLM_MODEL ?? process.env.AI_MODEL;
}

function getEnvBaseUrl(provider: LlmProvider): string | undefined {
    if (provider === "openrouter") return process.env.OPENROUTER_BASE_URL ?? process.env.LLM_BASE_URL ?? process.env.AI_BASE_URL;
    if (provider === "openai") return process.env.OPENAI_BASE_URL ?? process.env.LLM_BASE_URL ?? process.env.AI_BASE_URL;
    return process.env.OLLAMA_BASE_URL ?? process.env.LLM_BASE_URL ?? process.env.AI_BASE_URL;
}

function getEnvKey(provider: LlmProvider): string | undefined {
    if (provider === "openrouter") return process.env.OPENROUTER_API_KEY ?? process.env.LLM_API_KEY ?? process.env.AI_API_KEY;
    if (provider === "openai") return process.env.OPENAI_API_KEY ?? process.env.LLM_API_KEY ?? process.env.AI_API_KEY;
    return process.env.OLLAMA_API_KEY ?? process.env.OLLAMA_KEY ?? process.env.LLM_API_KEY ?? process.env.AI_API_KEY;
}

function getOpenRouterRouting(stored: StoredLlmConfig): OpenRouterRoutingConfig {
    return {
        ...stored.openRouter,
        order: parseCsvEnv(process.env.OPENROUTER_PROVIDER_ORDER) ?? stored.openRouter?.order,
        only: parseCsvEnv(process.env.OPENROUTER_PROVIDER_ONLY) ?? stored.openRouter?.only,
        allowFallbacks: parseBooleanEnv(process.env.OPENROUTER_ALLOW_FALLBACKS) ?? stored.openRouter?.allowFallbacks,
        requireParameters: parseBooleanEnv(process.env.OPENROUTER_REQUIRE_PARAMETERS)
            ?? stored.openRouter?.requireParameters,
        dataCollection: process.env.OPENROUTER_DATA_COLLECTION === "allow"
            || process.env.OPENROUTER_DATA_COLLECTION === "deny"
            ? process.env.OPENROUTER_DATA_COLLECTION
            : stored.openRouter?.dataCollection,
        zdr: parseBooleanEnv(process.env.OPENROUTER_ZDR) ?? stored.openRouter?.zdr,
    };
}

export function getLlmConfig(): LlmRuntimeConfig {
    const stored = readStoredConfig();
    const provider = getEnvProvider() ?? stored.provider ?? "openrouter";
    const envKey = getEnvKey(provider);
    const storedKey = stored.keys?.[provider];
    const key = envKey ?? storedKey;

    return {
        provider,
        model: getEnvModel(provider) ?? stored.model ?? getProviderDefaultModel(provider),
        baseUrl: cleanBaseUrl(getEnvBaseUrl(provider) ?? stored.baseUrls?.[provider], provider),
        hasKey: !!key,
        keySource: envKey ? "env" : storedKey ? "stored" : "none",
        keyLabel: maskSecret(key),
        temperature: parseNumberEnv(process.env.LLM_TEMPERATURE) ?? stored.temperature ?? 0.2,
        maxTokens: parseNumberEnv(process.env.LLM_MAX_TOKENS) ?? stored.maxTokens,
        appTitle: process.env.OPENROUTER_APP_TITLE ?? stored.appTitle ?? "ZCA-JS Bot",
        referer: process.env.OPENROUTER_REFERER ?? stored.referer ?? "http://localhost:3000",
        openRouter: getOpenRouterRouting(stored),
        updatedAt: stored.updatedAt,
    };
}

export function updateLlmConfig(input: LlmConfigUpdateInput): LlmRuntimeConfig {
    const stored = readStoredConfig();
    const provider = normalizeProvider(input.provider) ?? stored.provider ?? "openrouter";
    const baseUrls = {
        ...stored.baseUrls,
        ...(input.baseUrls ?? {}),
    };

    if (typeof input.baseUrls?.[provider] === "string") {
        baseUrls[provider] = cleanBaseUrl(input.baseUrls[provider], provider);
    }

    const keys = { ...stored.keys };
    if (typeof input.apiKey === "string" && input.apiKey.trim()) {
        keys[provider] = input.apiKey.trim();
    }

    const next: StoredLlmConfig = {
        ...stored,
        provider,
        model: typeof input.model === "string" && input.model.trim() ? input.model.trim() : stored.model,
        baseUrls,
        keys,
        temperature: typeof input.temperature === "number" && Number.isFinite(input.temperature)
            ? input.temperature
            : stored.temperature,
        maxTokens: typeof input.maxTokens === "number" && Number.isFinite(input.maxTokens)
            ? Math.max(1, Math.floor(input.maxTokens))
            : input.maxTokens === null
                ? undefined
                : stored.maxTokens,
        appTitle: typeof input.appTitle === "string" && input.appTitle.trim() ? input.appTitle.trim() : stored.appTitle,
        referer: typeof input.referer === "string" && input.referer.trim() ? input.referer.trim() : stored.referer,
        openRouter: input.openRouter ? normalizeOpenRouterRouting(input.openRouter) : stored.openRouter,
    };

    saveStoredConfig(next);
    return getLlmConfig();
}

export function deleteLlmKey(providerInput?: unknown): LlmRuntimeConfig {
    const stored = readStoredConfig();
    const provider = normalizeProvider(providerInput) ?? stored.provider ?? "openrouter";
    const keys = { ...stored.keys };
    delete keys[provider];
    saveStoredConfig({ ...stored, keys });
    return getLlmConfig();
}

function normalizeOpenRouterRouting(value: OpenRouterRoutingConfig): OpenRouterRoutingConfig {
    const result: OpenRouterRoutingConfig = {};
    if (Array.isArray(value.order)) result.order = value.order.map((item) => String(item).trim()).filter(Boolean);
    if (Array.isArray(value.only)) result.only = value.only.map((item) => String(item).trim()).filter(Boolean);
    if (typeof value.allowFallbacks === "boolean") result.allowFallbacks = value.allowFallbacks;
    if (typeof value.requireParameters === "boolean") result.requireParameters = value.requireParameters;
    if (value.dataCollection === "allow" || value.dataCollection === "deny") result.dataCollection = value.dataCollection;
    if (typeof value.zdr === "boolean") result.zdr = value.zdr;
    return result;
}

function getActiveKey(config: LlmRuntimeConfig): string | undefined {
    if (config.keySource === "env") return getEnvKey(config.provider);
    return readStoredConfig().keys?.[config.provider];
}

function getProviderKey(provider: LlmProvider): string | undefined {
    return getEnvKey(provider) ?? readStoredConfig().keys?.[provider];
}

function openRouterProviderBody(config: LlmRuntimeConfig): Record<string, unknown> | undefined {
    const routing = config.openRouter;
    const body: Record<string, unknown> = {};
    if (routing.order?.length) body.order = routing.order;
    if (routing.only?.length) body.only = routing.only;
    if (typeof routing.allowFallbacks === "boolean") body.allow_fallbacks = routing.allowFallbacks;
    if (typeof routing.requireParameters === "boolean") body.require_parameters = routing.requireParameters;
    if (routing.dataCollection) body.data_collection = routing.dataCollection;
    if (typeof routing.zdr === "boolean") body.zdr = routing.zdr;
    return Object.keys(body).length ? body : undefined;
}

function normalizeMessageContent(value: unknown): string {
    if (typeof value === "string") return value;
    if (Array.isArray(value)) {
        return value.map((item) => {
            if (typeof item === "string") return item;
            if (item && typeof item === "object" && "text" in item) return String((item as { text?: unknown }).text ?? "");
            try {
                return JSON.stringify(item);
            } catch {
                return String(item);
            }
        }).filter(Boolean).join("\n");
    }
    if (value == null) return "";
    return String(value);
}

function normalizeToolCall(toolCall: NonNullable<OpenAiLikeMessage["tool_calls"]>[number], index: number): LlmToolCall | null {
    const name = toolCall.function?.name;
    if (!name) return null;
    const rawArgs = toolCall.function?.arguments;
    const args = typeof rawArgs === "string" ? rawArgs : JSON.stringify(rawArgs ?? {});
    return {
        id: toolCall.id || `tool_call_${Date.now()}_${index}`,
        type: "function",
        function: {
            name,
            arguments: args,
        },
    };
}

function normalizeAssistantMessage(message: OpenAiLikeMessage | undefined): LlmChatMessage {
    if (!message) throw new Error("LLM response did not include a message");
    const toolCalls = (message.tool_calls ?? [])
        .map((toolCall, index) => normalizeToolCall(toolCall, index))
        .filter((toolCall): toolCall is LlmToolCall => !!toolCall);
    return {
        role: "assistant",
        content: normalizeMessageContent(message.content),
        tool_calls: toolCalls.length ? toolCalls : undefined,
    };
}

function buildOpenAiMessages(messages: LlmChatMessage[]): Array<Record<string, unknown>> {
    return messages.map((message) => {
        const next: Record<string, unknown> = {
            role: message.role,
            content: message.content,
        };
        if (message.tool_call_id) next.tool_call_id = message.tool_call_id;
        if (message.tool_calls?.length) next.tool_calls = message.tool_calls;
        return next;
    });
}

function buildUsageFromOpenAi(json: OpenAiLikeResponse): LlmUsage {
    return {
        promptTokens: json.usage?.prompt_tokens ?? 0,
        completionTokens: json.usage?.completion_tokens ?? 0,
        totalTokens: json.usage?.total_tokens
            ?? ((json.usage?.prompt_tokens ?? 0) + (json.usage?.completion_tokens ?? 0)),
        reasoningTokens: json.usage?.completion_tokens_details?.reasoning_tokens,
        cachedTokens: json.usage?.prompt_tokens_details?.cached_tokens,
        costCredits: json.usage?.cost,
        upstreamCost: json.usage?.cost_details?.upstream_inference_cost,
    };
}

function buildUsageFromOllama(json: OllamaResponse): LlmUsage {
    const promptTokens = json.prompt_eval_count ?? 0;
    const completionTokens = json.eval_count ?? 0;
    return {
        promptTokens,
        completionTokens,
        totalTokens: promptTokens + completionTokens,
    };
}

function readUsageFile(): LlmUsageFile {
    const data = readJsonFile<LlmUsageFile>(USAGE_FILE, { records: [] });
    return { records: Array.isArray(data.records) ? data.records : [] };
}

function appendUsageRecord(record: LlmUsageRecord): void {
    const data = readUsageFile();
    data.records.push(record);
    data.records = data.records.slice(-MAX_USAGE_RECORDS);
    writeJsonFile(USAGE_FILE, data);
}

export function getLlmUsageSummary(limit: number = 100): {
    totals: {
        requests: number;
        failures: number;
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
        reasoningTokens: number;
        cachedTokens: number;
        costCredits: number;
        upstreamCost: number;
    };
    today: {
        requests: number;
        failures: number;
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
        costCredits: number;
    };
    byProvider: Record<string, {
        requests: number;
        totalTokens: number;
        costCredits: number;
    }>;
    recent: LlmUsageRecord[];
} {
    const records = readUsageFile().records;
    const todayPrefix = new Date().toISOString().slice(0, 10);
    const emptyTotals = {
        requests: 0,
        failures: 0,
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        reasoningTokens: 0,
        cachedTokens: 0,
        costCredits: 0,
        upstreamCost: 0,
    };
    const totals = { ...emptyTotals };
    const today = {
        requests: 0,
        failures: 0,
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        costCredits: 0,
    };
    const byProvider: Record<string, { requests: number; totalTokens: number; costCredits: number }> = {};

    for (const record of records) {
        totals.requests += 1;
        totals.failures += record.success ? 0 : 1;
        totals.promptTokens += record.promptTokens;
        totals.completionTokens += record.completionTokens;
        totals.totalTokens += record.totalTokens;
        totals.reasoningTokens += record.reasoningTokens ?? 0;
        totals.cachedTokens += record.cachedTokens ?? 0;
        totals.costCredits += record.costCredits ?? 0;
        totals.upstreamCost += record.upstreamCost ?? 0;

        const providerKey = record.routedProvider ? `${record.provider}:${record.routedProvider}` : record.provider;
        byProvider[providerKey] ??= { requests: 0, totalTokens: 0, costCredits: 0 };
        byProvider[providerKey].requests += 1;
        byProvider[providerKey].totalTokens += record.totalTokens;
        byProvider[providerKey].costCredits += record.costCredits ?? 0;

        if (record.createdAt.startsWith(todayPrefix)) {
            today.requests += 1;
            today.failures += record.success ? 0 : 1;
            today.promptTokens += record.promptTokens;
            today.completionTokens += record.completionTokens;
            today.totalTokens += record.totalTokens;
            today.costCredits += record.costCredits ?? 0;
        }
    }

    return {
        totals,
        today,
        byProvider,
        recent: records.slice(-Math.max(1, Math.min(500, limit))).reverse(),
    };
}

export function resetLlmUsage(): void {
    writeJsonFile(USAGE_FILE, { records: [] });
}

function usageToRecord(
    config: LlmRuntimeConfig,
    source: string,
    usage: LlmUsage,
    durationMs: number,
    success: boolean,
    requestId?: string,
    routedProvider?: string,
    error?: string,
): LlmUsageRecord {
    return {
        id: randomUUID(),
        createdAt: new Date().toISOString(),
        provider: config.provider,
        routedProvider,
        model: config.model,
        source,
        success,
        durationMs,
        requestId,
        error,
        ...usage,
    };
}

export async function callLlmChat(input: {
    messages: LlmChatMessage[];
    tools?: LlmTool[];
    source?: string;
    temperature?: number;
}): Promise<LlmChatResult> {
    const config = getLlmConfig();
    const apiKey = getActiveKey(config);
    const source = input.source ?? "chat";
    const startedAt = Date.now();

    try {
        if (!apiKey) throw new Error(`Missing API key for LLM provider "${config.provider}"`);

        const result = config.provider === "ollama"
            ? await callOllamaChat(config, apiKey, input)
            : await callOpenAiCompatibleChat(config, apiKey, input);
        appendUsageRecord(usageToRecord(
            config,
            source,
            result.usage,
            result.durationMs,
            true,
            result.requestId,
            result.routedProvider,
        ));
        return result;
    } catch (error) {
        const durationMs = Date.now() - startedAt;
        appendUsageRecord(usageToRecord(
            config,
            source,
            { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
            durationMs,
            false,
            undefined,
            undefined,
            error instanceof Error ? error.message : String(error),
        ));
        throw error;
    }
}

async function callOpenAiCompatibleChat(
    config: LlmRuntimeConfig,
    apiKey: string,
    input: {
        messages: LlmChatMessage[];
        tools?: LlmTool[];
        source?: string;
        temperature?: number;
    },
): Promise<LlmChatResult> {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
    };

    if (config.provider === "openrouter") {
        headers["HTTP-Referer"] = config.referer;
        headers["X-Title"] = config.appTitle;
    }

    const body: Record<string, unknown> = {
        model: config.model,
        messages: buildOpenAiMessages(input.messages),
        temperature: input.temperature ?? config.temperature,
        stream: false,
    };
    if (config.maxTokens) body.max_tokens = config.maxTokens;
    if (input.tools?.length) {
        body.tools = input.tools;
        body.tool_choice = "auto";
    }
    if (config.provider === "openrouter") {
        const provider = openRouterProviderBody(config);
        if (provider) body.provider = provider;
    }

    const callStart = Date.now();
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
    });
    const durationMs = Date.now() - callStart;

    if (!response.ok) {
        throw new Error(`${config.provider} ${response.status}: ${await response.text()}`);
    }

    const json = (await response.json()) as OpenAiLikeResponse;
    return {
        message: normalizeAssistantMessage(json.choices?.[0]?.message),
        usage: buildUsageFromOpenAi(json),
        provider: config.provider,
        routedProvider: json.provider,
        model: json.model ?? config.model,
        requestId: json.id,
        durationMs,
    };
}

async function callOllamaChat(
    config: LlmRuntimeConfig,
    apiKey: string,
    input: {
        messages: LlmChatMessage[];
        tools?: LlmTool[];
        source?: string;
        temperature?: number;
    },
): Promise<LlmChatResult> {
    const body: Record<string, unknown> = {
        model: config.model,
        messages: buildOpenAiMessages(input.messages),
        stream: false,
        options: {
            temperature: input.temperature ?? config.temperature,
        },
    };
    if (input.tools?.length) body.tools = input.tools;

    const callStart = Date.now();
    const response = await fetch(`${config.baseUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify(body),
    });
    const durationMs = Date.now() - callStart;

    if (!response.ok) {
        throw new Error(`ollama ${response.status}: ${await response.text()}`);
    }

    const json = (await response.json()) as OllamaResponse;
    return {
        message: normalizeAssistantMessage(json.message),
        usage: buildUsageFromOllama(json),
        provider: "ollama",
        model: json.model ?? config.model,
        durationMs,
    };
}

export function parseToolArguments(value: string): Record<string, unknown> {
    if (!value.trim()) return {};
    const parsed = JSON.parse(value) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as Record<string, unknown>;
}

export async function getOpenRouterKeyUsage(): Promise<unknown> {
    const apiKey = getProviderKey("openrouter");
    if (!apiKey) throw new Error("Missing OpenRouter API key");

    const response = await fetch(`${DEFAULT_OPENROUTER_BASE_URL}/key`, {
        headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!response.ok) throw new Error(`openrouter key ${response.status}: ${await response.text()}`);
    return await response.json();
}
