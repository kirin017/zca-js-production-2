import { useEffect, useMemo, useState } from "react";
import { Braces, Play, RefreshCcw, Search, ShieldAlert, Wrench } from "lucide-react";
import { ApiError } from "../../shared/api/client";
import { Badge, Button, Panel } from "../../shared/ui";
import { useAccountContext } from "../accounts/AccountContext";
import { extractApiMethods, isReadOnlyMethod, toolsApi } from "./toolsApi";
import type { McpStatusMap, McpTool, MethodStatusMap } from "./toolsTypes";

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
    const [busy, setBusy] = useState<"load" | "run" | undefined>();

    const selectedMcpStatus = selectedAccount ? mcpStatus[selectedAccount.accountId] : undefined;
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
        try {
            const args = parseArgs(argsText);
            const result = await toolsApi.callMethod(selectedAccount.accountId, selectedMethod, args);
            setResponseText(safeJson(result));
            setMessage(`Probe completed for ${selectedMethod}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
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
                    title="MCP tools"
                    description={
                        mcpToolsError
                            ? `MCP tools unavailable: ${mcpToolsError}`
                            : `${filteredTools.length} visible tool${filteredTools.length === 1 ? "" : "s"}.`
                    }
                >
                    <div className="form-stack">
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
