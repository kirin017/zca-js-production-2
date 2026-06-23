import { useEffect, useMemo, useState } from "react";
import { Braces, History, Play, PlugZap, RefreshCcw, Search, ShieldAlert, Trash2, Unplug, Wrench } from "lucide-react";
import { ApiError } from "../../shared/api/client";
import { Badge, Button, Panel } from "../../shared/ui";
import { useAccountContext } from "../accounts/AccountContext";
import { extractApiMethods, isReadOnlyMethod, toolsApi } from "./toolsApi";
import type { McpStatusMap, McpTool, MethodStatusMap, ToolProbeHistoryEntry } from "./toolsTypes";

const TOOLS_HISTORY_KEY = "zca_ui_next_tools_history_v1";
const TOOLS_HISTORY_LIMIT = 50;

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function statusTone(status?: string) {
    if (status === "ok") return "success";
    if (status === "error") return "danger";
    if (status === "probing") return "info";
    return "neutral";
}

function safeJson(value: unknown) {
    try {
        return JSON.stringify(value, null, 2);
    } catch {
        return String(value);
    }
}

function parseArgs(text: string) {
    const parsed = JSON.parse(text.trim() || "[]") as unknown;
    if (!Array.isArray(parsed)) throw new Error("Args must be a JSON array.");
    return parsed;
}

function countStatuses(methods: string[], statusMap: MethodStatusMap) {
    return methods.reduce(
        (counts, method) => {
            const status = statusMap[method]?.status;
            if (status === "ok") counts.ok += 1;
            else if (status === "error") counts.error += 1;
            else counts.unknown += 1;
            return counts;
        },
        { ok: 0, error: 0, unknown: 0 },
    );
}

function makeHistoryId() {
    return `tool-history-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function isHistoryEntry(value: unknown): value is ToolProbeHistoryEntry {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const record = value as Partial<ToolProbeHistoryEntry>;
    return (
        typeof record.id === "string" &&
        typeof record.accountId === "string" &&
        typeof record.accountLabel === "string" &&
        typeof record.method === "string" &&
        Array.isArray(record.args) &&
        (record.status === "success" || record.status === "error") &&
        typeof record.durationMs === "number" &&
        typeof record.createdAt === "string"
    );
}

function loadStoredHistory() {
    try {
        const raw = window.localStorage.getItem(TOOLS_HISTORY_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as unknown;
        return Array.isArray(parsed) ? parsed.filter(isHistoryEntry).slice(0, TOOLS_HISTORY_LIMIT) : [];
    } catch {
        return [];
    }
}

function saveStoredHistory(entries: ToolProbeHistoryEntry[]) {
    try {
        window.localStorage.setItem(TOOLS_HISTORY_KEY, JSON.stringify(entries.slice(0, TOOLS_HISTORY_LIMIT)));
    } catch {
        // localStorage may be unavailable in restricted browser contexts
    }
}

export function ToolsPage() {
    const { selectedAccount } = useAccountContext();
    const [methods, setMethods] = useState<string[]>([]);
    const [methodStatus, setMethodStatus] = useState<MethodStatusMap>({});
    const [mcpStatus, setMcpStatus] = useState<McpStatusMap>({});
    const [mcpTools, setMcpTools] = useState<McpTool[]>([]);
    const [mcpToolsError, setMcpToolsError] = useState<string | undefined>();
    const [selectedMethod, setSelectedMethod] = useState("getOwnId");
    const [methodSearch, setMethodSearch] = useState("");
    const [toolSearch, setToolSearch] = useState("");
    const [argsText, setArgsText] = useState("[]");
    const [responseText, setResponseText] = useState("");
    const [message, setMessage] = useState("Load API metadata before running probes.");
    const [busy, setBusy] = useState<"load" | "run" | "mcp-connect" | "mcp-disconnect" | undefined>();
    const [historyEntries, setHistoryEntries] = useState<ToolProbeHistoryEntry[]>(() => loadStoredHistory());

    const selectedMcpStatus = selectedAccount ? mcpStatus[selectedAccount.accountId] : undefined;
    const selectedMcpConnected = Boolean(selectedMcpStatus?.connected);
    const selectedMethodStatus = methodStatus[selectedMethod];
    const statusCounts = useMemo(() => countStatuses(methods, methodStatus), [methodStatus, methods]);
    const methodIsReadOnly = isReadOnlyMethod(selectedMethod);
    const mcpToolCount = selectedMcpStatus?.toolCount ?? mcpTools.length;

    const filteredMethods = useMemo(() => {
        const query = methodSearch.trim().toLowerCase();
        if (!query) return methods;
        return methods.filter((method) => method.toLowerCase().includes(query));
    }, [methodSearch, methods]);

    const filteredTools = useMemo(() => {
        const query = toolSearch.trim().toLowerCase();
        if (!query) return mcpTools;
        return mcpTools.filter((tool) => {
            const name = tool.function.name.toLowerCase();
            const description = tool.function.description?.toLowerCase() ?? "";
            return name.includes(query) || description.includes(query);
        });
    }, [mcpTools, toolSearch]);

    async function loadToolsState() {
        setBusy("load");
        setMcpToolsError(undefined);
        try {
            const [spec, nextStatus, nextMcpStatus] = await Promise.all([
                toolsApi.openApi(),
                toolsApi.methodStatus(),
                toolsApi.mcpStatus(),
            ]);
            const nextMethods = extractApiMethods(spec);
            setMethods(nextMethods);
            setMethodStatus(nextStatus);
            setMcpStatus(nextMcpStatus);
            setSelectedMethod((current) => (current && nextMethods.includes(current) ? current : nextMethods[0] ?? ""));

            const accountMcpStatus = selectedAccount ? nextMcpStatus[selectedAccount.accountId] : undefined;
            const shouldLoadTools = Boolean(accountMcpStatus?.connected || (accountMcpStatus?.toolCount ?? 0) > 0);

            if (selectedAccount && shouldLoadTools) {
                try {
                    setMcpTools(await toolsApi.mcpTools(selectedAccount.accountId));
                } catch (error) {
                    setMcpTools([]);
                    setMcpToolsError(errorMessage(error));
                }
            } else {
                setMcpTools([]);
                setMcpToolsError(selectedAccount ? "MCP is not connected for this account." : undefined);
            }

            setMessage("API metadata loaded.");
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    useEffect(() => {
        void loadToolsState();
    }, [selectedAccount?.accountId]);

    async function runProbe() {
        if (!selectedAccount) {
            setMessage("Select an active account before running an API probe.");
            return;
        }
        if (!methodIsReadOnly) {
            setMessage("Write method blocked in UI Next.");
            return;
        }

        setBusy("run");
        const startedAt = performance.now();
        let args: unknown[];
        try {
            args = parseArgs(argsText);
        } catch (error) {
            setMessage(errorMessage(error));
            setBusy(undefined);
            return;
        }

        try {
            const result = await toolsApi.callMethod(selectedAccount.accountId, selectedMethod, args);
            const nextResponseText = safeJson(result);
            setResponseText(nextResponseText);
            addHistoryEntry({
                id: makeHistoryId(),
                accountId: selectedAccount.accountId,
                accountLabel: selectedAccount.displayName || selectedAccount.accountId,
                method: selectedMethod,
                args,
                response: result,
                status: "success",
                durationMs: Math.max(0, Math.round(performance.now() - startedAt)),
                createdAt: new Date().toISOString(),
            });
            setMessage(`Probe completed for ${selectedMethod}.`);
        } catch (error) {
            const nextMessage = errorMessage(error);
            setMessage(nextMessage);
            addHistoryEntry({
                id: makeHistoryId(),
                accountId: selectedAccount.accountId,
                accountLabel: selectedAccount.displayName || selectedAccount.accountId,
                method: selectedMethod,
                args,
                response: { error: nextMessage },
                status: "error",
                durationMs: Math.max(0, Math.round(performance.now() - startedAt)),
                createdAt: new Date().toISOString(),
            });
        } finally {
            setBusy(undefined);
        }
    }

    async function connectSelectedMcp() {
        if (!selectedAccount) {
            setMessage("Select an active account before connecting MCP.");
            return;
        }

        setBusy("mcp-connect");
        try {
            const result = await toolsApi.connectMcp(selectedAccount.accountId);
            await loadToolsState();
            setMessage(`Connected MCP for ${result.accountId} with ${result.toolCount} tool${result.toolCount === 1 ? "" : "s"}.`);
        } catch (error) {
            setMessage(errorMessage(error));
            setBusy(undefined);
        }
    }

    async function disconnectSelectedMcp() {
        if (!selectedAccount) {
            setMessage("Select an active account before disconnecting MCP.");
            return;
        }

        setBusy("mcp-disconnect");
        try {
            await toolsApi.disconnectMcp(selectedAccount.accountId);
            await loadToolsState();
            setMessage(`Disconnected MCP for ${selectedAccount.accountId}.`);
        } catch (error) {
            setMessage(errorMessage(error));
            setBusy(undefined);
        }
    }

    function addHistoryEntry(entry: ToolProbeHistoryEntry) {
        setHistoryEntries((current) => {
            const next = [entry, ...current].slice(0, TOOLS_HISTORY_LIMIT);
            saveStoredHistory(next);
            return next;
        });
    }

    function loadHistoryEntry(entry: ToolProbeHistoryEntry) {
        setSelectedMethod(entry.method);
        setMethodSearch("");
        setArgsText(safeJson(entry.args));
        setResponseText(safeJson(entry.response));
        setMessage(`Loaded history entry for ${entry.method}.`);
    }

    function clearHistory() {
        setHistoryEntries([]);
        saveStoredHistory([]);
        setMessage("Probe history cleared.");
    }

    return (
        <div className="tools-page">
            <header className="campaign-hero tools-hero">
                <p className="eyebrow">API operations</p>
                <h1>API & Tools Hub</h1>
                <p>Browse backend methods, inspect MCP tools, and run explicit read-only probes for the selected account.</p>
            </header>

            <section className="tools-status-grid" aria-label="API and tool status summary">
                <div className="metric-card">
                    <span>API catalog</span>
                    <strong>{methods.length} methods</strong>
                    <small>
                        {statusCounts.ok} ok · {statusCounts.error} error · {statusCounts.unknown} unknown
                    </small>
                </div>
                <div className="metric-card">
                    <span>MCP readiness</span>
                    <strong>{mcpToolCount} tools</strong>
                    <Badge tone={selectedMcpStatus?.connected ? "success" : "neutral"}>
                        {selectedMcpStatus?.connected ? "Connected" : "Not connected"}
                    </Badge>
                </div>
                <div className="metric-card">
                    <span>Selected method</span>
                    <strong>{selectedMethod || "No method"}</strong>
                    <Badge tone={methodIsReadOnly ? "success" : "warning"}>
                        {methodIsReadOnly ? "Read-only probe" : "Write method blocked"}
                    </Badge>
                </div>
            </section>

            <section className="tools-layout">
                <Panel
                    title="Method catalog"
                    description={`${filteredMethods.length} visible method${filteredMethods.length === 1 ? "" : "s"}.`}
                    actions={
                        <Button icon={<RefreshCcw size={16} />} onClick={loadToolsState} disabled={busy === "load"}>
                            Refresh
                        </Button>
                    }
                >
                    <div className="form-stack">
                        <label>
                            Search methods
                            <span className="tools-search-control">
                                <Search size={15} aria-hidden="true" />
                                <input value={methodSearch} onChange={(event) => setMethodSearch(event.target.value)} />
                            </span>
                        </label>
                        <div className="tools-method-list" aria-label="API methods">
                            {filteredMethods.map((method) => {
                                const status = methodStatus[method]?.status ?? "unknown";
                                return (
                                    <button
                                        key={method}
                                        type="button"
                                        className={`tools-method-row ${method === selectedMethod ? "active" : ""}`}
                                        onClick={() => setSelectedMethod(method)}
                                    >
                                        <span>
                                            <Braces size={15} aria-hidden="true" />
                                            <strong>{method}</strong>
                                        </span>
                                        <Badge tone={statusTone(status)}>{status}</Badge>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </Panel>

                <Panel title="Read-only probe" description={message}>
                    <div className="form-stack">
                        <div className={`tools-safety-card ${methodIsReadOnly ? "tools-safety-ok" : "tools-safety-warning"}`}>
                            {methodIsReadOnly ? <Play size={18} aria-hidden="true" /> : <ShieldAlert size={18} aria-hidden="true" />}
                            <div>
                                <strong>{methodIsReadOnly ? "Read-only method" : "Write method blocked"}</strong>
                                <span>
                                    {methodIsReadOnly
                                        ? `POST /api/${selectedAccount?.accountId ?? ":accountId"}/${selectedMethod}`
                                        : "Use the legacy UI or an approved workflow for write methods."}
                                </span>
                            </div>
                        </div>
                        {selectedMethodStatus?.error ? <div className="tools-inline-error">{selectedMethodStatus.error}</div> : null}
                        <label>
                            Args JSON array
                            <textarea value={argsText} onChange={(event) => setArgsText(event.target.value)} rows={5} />
                        </label>
                        <div className="button-row tools-actions">
                            <Button
                                variant="primary"
                                icon={<Play size={16} />}
                                onClick={runProbe}
                                disabled={!selectedAccount || !methodIsReadOnly || busy === "run"}
                            >
                                Run read-only probe
                            </Button>
                            <a className="legacy-link tools-legacy-link" href="/docs">
                                Open Swagger docs
                            </a>
                        </div>
                        <pre className="tools-response">{responseText || "No probe response yet."}</pre>
                    </div>
                </Panel>

                <Panel
                    title="Probe history"
                    description={`${historyEntries.length} saved probe${historyEntries.length === 1 ? "" : "s"} on this browser.`}
                    actions={
                        <Button variant="ghost" icon={<Trash2 size={16} />} onClick={clearHistory} disabled={!historyEntries.length}>
                            Clear history
                        </Button>
                    }
                >
                    <div className="tools-history-list" aria-label="Probe history">
                        {historyEntries.length ? (
                            historyEntries.map((entry) => (
                                <article key={entry.id} className="tools-history-card">
                                    <header>
                                        <div>
                                            <strong>{entry.method}</strong>
                                            <span>
                                                {entry.accountLabel} · {entry.durationMs}ms ·{" "}
                                                {new Date(entry.createdAt).toLocaleTimeString("vi-VN")}
                                            </span>
                                        </div>
                                        <Badge tone={entry.status === "success" ? "success" : "danger"}>{entry.status}</Badge>
                                    </header>
                                    <pre>{safeJson(entry.response)}</pre>
                                    <Button
                                        icon={<History size={16} />}
                                        onClick={() => loadHistoryEntry(entry)}
                                        className="tools-history-load"
                                    >
                                        Load history {entry.method}
                                    </Button>
                                </article>
                            ))
                        ) : (
                            <div className="events-empty-state">
                                <History size={18} aria-hidden="true" />
                                <span>No probe history yet.</span>
                            </div>
                        )}
                    </div>
                </Panel>

                <Panel
                    title="MCP tools"
                    description={
                        mcpToolsError
                            ? `MCP tools unavailable: ${mcpToolsError}`
                            : `${filteredTools.length} visible tool${filteredTools.length === 1 ? "" : "s"}.`
                    }
                    actions={
                        selectedMcpConnected ? (
                            <Button
                                variant="danger"
                                icon={<Unplug size={16} />}
                                onClick={disconnectSelectedMcp}
                                disabled={!selectedAccount || busy === "mcp-disconnect" || busy === "load"}
                                aria-label={`Disconnect MCP ${selectedAccount?.accountId ?? ""}`.trim()}
                            >
                                {busy === "mcp-disconnect" ? "Disconnecting MCP" : "Disconnect MCP"}
                            </Button>
                        ) : (
                            <Button
                                variant="primary"
                                icon={<PlugZap size={16} />}
                                onClick={connectSelectedMcp}
                                disabled={!selectedAccount || busy === "mcp-connect" || busy === "load"}
                                aria-label={`Connect MCP ${selectedAccount?.accountId ?? ""}`.trim()}
                            >
                                {busy === "mcp-connect" ? "Connecting MCP" : "Connect MCP"}
                            </Button>
                        )
                    }
                >
                    <div className="form-stack">
                        <div className="tools-mcp-control-card">
                            <div>
                                <span>Zalo MCP</span>
                                <strong>{selectedAccount?.displayName || selectedAccount?.accountId || "No account selected"}</strong>
                                <small>{selectedAccount?.accountId ?? "Select an account before connecting MCP."}</small>
                            </div>
                            <Badge tone={selectedMcpConnected ? "success" : "neutral"}>
                                {selectedMcpConnected ? "Connected" : "Not connected"}
                            </Badge>
                        </div>
                        <label>
                            Search MCP tools
                            <span className="tools-search-control">
                                <Search size={15} aria-hidden="true" />
                                <input value={toolSearch} onChange={(event) => setToolSearch(event.target.value)} />
                            </span>
                        </label>
                        <div className="tools-mcp-list" aria-label="MCP tools">
                            {filteredTools.length ? (
                                filteredTools.map((tool) => (
                                    <article key={tool.function.name} className="tools-mcp-card">
                                        <header>
                                            <Wrench size={15} aria-hidden="true" />
                                            <strong>{tool.function.name}</strong>
                                        </header>
                                        <p>{tool.function.description || "No description provided."}</p>
                                        <pre>{safeJson(tool.function.parameters ?? {})}</pre>
                                    </article>
                                ))
                            ) : (
                                <div className="events-empty-state">
                                    <Wrench size={18} aria-hidden="true" />
                                    <span>{mcpToolsError ? "No MCP tools loaded." : "No MCP tools match the search."}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </Panel>
            </section>
        </div>
    );
}
