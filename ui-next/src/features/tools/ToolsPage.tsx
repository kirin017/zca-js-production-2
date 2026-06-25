import { useEffect, useMemo, useState } from "react";
import {
    Braces,
    CreditCard,
    Database,
    Download,
    History,
    Pencil,
    Play,
    PlugZap,
    Plus,
    RefreshCcw,
    Save,
    Search,
    ShieldAlert,
    Trash2,
    Unplug,
    UploadCloud,
    Wrench,
} from "lucide-react";
import { ApiError } from "../../shared/api/client";
import { Badge, Button, Panel } from "../../shared/ui";
import { useAccountContext } from "../accounts/AccountContext";
import { extractApiMethods, isReadOnlyMethod, toolsApi } from "./toolsApi";
import type { SharedToolDataset } from "./toolsApi";
import type {
    McpStatusMap,
    McpTool,
    MethodStatusMap,
    PayosConfigSummary,
    PayosMcpStatus,
    PayosPaymentRecord,
    PayosPaymentsResponse,
    ServerStatusResponse,
    ToolProbeHistoryEntry,
} from "./toolsTypes";

const TOOLS_HISTORY_KEY = "zca_ui_next_tools_history_v1";
const TOOLS_HISTORY_LIMIT = 50;
const TOOLS_DATASETS_KEY = "zca_ui_next_tools_datasets_v1";
const TOOLS_DATASET_LIMIT = 20;
const TOOLS_DATASET_ROW_LIMIT = 500;
const TOOLS_DATASET_COLUMN_LIMIT = 30;
const WRITE_CONFIRMATION_PHRASE = "RUN WRITE METHOD";
const PAYOS_CANCEL_CONFIRMATION_PHRASE = "CANCEL PAYOS PAYMENT";
const ZERO_ARG_PROBE_METHODS = new Set([
    "fetchAccountInfo",
    "getOwnId",
    "getAllGroups",
    "getAllFriends",
    "getAliasList",
    "getAvatarList",
    "getArchivedChatList",
    "getAutoDeleteChat",
    "getAutoReplyList",
    "getCloseFriends",
    "getFriendOnlines",
    "getFriendRecommendations",
    "getHiddenConversations",
    "getLabels",
    "getMute",
    "getPinConversations",
    "getQuickMessageList",
    "getSentFriendRequest",
    "getSettings",
    "getUnreadMark",
    "keepAlive",
    "getCatalogList",
    "getGroupInviteBoxList",
]);

const PHASE1_DATASET_LOADERS = [
    {
        id: "phoneLeads",
        label: "Khách SĐT",
        path: "phone-leads",
        method: "phase1_phoneLeads",
        ariaLabel: "Load Phase 1 phone leads dataset",
    },
    {
        id: "groupCandidates",
        label: "Nhóm ứng viên",
        path: "group-candidates",
        method: "phase1_groupCandidates",
        ariaLabel: "Load Phase 1 group candidates dataset",
    },
    {
        id: "groupMembers",
        label: "Thành viên nhóm",
        path: "group-members",
        method: "phase1_groupMembers",
        ariaLabel: "Load Phase 1 group members dataset",
    },
    {
        id: "actionQueue",
        label: "Hàng đợi thao tác",
        path: "action-queue",
        method: "phase1_actionQueue",
        ariaLabel: "Load Phase 1 action queue dataset",
    },
    {
        id: "conversationEvents",
        label: "Sự kiện hội thoại",
        path: "conversation-events",
        method: "phase1_conversationEvents",
        ariaLabel: "Load Phase 1 conversation events dataset",
    },
] as const;

type ToolDatasetCell = string | number | boolean | null;

type ToolDatasetRow = Record<string, ToolDatasetCell>;

type ToolDataset = {
    id: string;
    accountId: string;
    accountLabel: string;
    method: string;
    title: string;
    createdAt: string;
    columns: string[];
    rows: ToolDatasetRow[];
};

type LastProbeResult = {
    accountId: string;
    accountLabel: string;
    method: string;
    response: unknown;
};

type MethodStatusFilter = "all" | "ok" | "error" | "needs_probe";

type DatasetTableData = {
    columns: string[];
    rows: ToolDatasetRow[];
};

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function statusTone(status?: string) {
    if (status === "ok") return "success";
    if (status === "error") return "danger";
    if (status === "probing") return "info";
    return "neutral";
}

function methodMatchesStatusFilter(status: string | undefined, filter: MethodStatusFilter) {
    if (filter === "all") return true;
    if (filter === "ok") return status === "ok";
    if (filter === "error") return status === "error";
    return status === "args" || status === "unknown" || !status;
}

function safeJson(value: unknown) {
    try {
        return JSON.stringify(value, null, 2);
    } catch {
        return String(value);
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function normalizePayosMcpStatus(value: unknown): PayosMcpStatus {
    if (!isRecord(value)) return {};
    return {
        connected: typeof value.connected === "boolean" ? value.connected : undefined,
        toolCount: typeof value.toolCount === "number" ? value.toolCount : undefined,
    };
}

function serverReadinessLabel(readiness?: ServerStatusResponse, health?: ServerStatusResponse) {
    if (readiness) return readiness.data.ready ? "Ready" : "Not ready";
    if (health) return health.data.ok ? "Healthy" : "Unhealthy";
    return "Unknown";
}

function serverRuntimeLabel(health?: ServerStatusResponse, readiness?: ServerStatusResponse) {
    const runtimeMode = readiness?.data.runtimeMode ?? health?.data.runtimeMode;
    return runtimeMode ? `runtime ${runtimeMode}` : "runtime unknown";
}

function serverCheckRows(health?: ServerStatusResponse, readiness?: ServerStatusResponse) {
    const checks = readiness?.data.checks ?? health?.data.checks ?? {};
    return Object.entries(checks).map(([name, check]) => ({
        name,
        ok: Boolean(check?.ok),
        message: check?.message,
    }));
}

function normalizePayosConfig(value: unknown): PayosConfigSummary {
    if (!isRecord(value)) return {};
    return {
        enabled: typeof value.enabled === "boolean" ? value.enabled : undefined,
        baseUrl: typeof value.baseUrl === "string" ? value.baseUrl : undefined,
        publicBaseUrl: typeof value.publicBaseUrl === "string" ? value.publicBaseUrl : undefined,
        webhookUrl: typeof value.webhookUrl === "string" ? value.webhookUrl : undefined,
        returnUrl: typeof value.returnUrl === "string" ? value.returnUrl : undefined,
        cancelUrl: typeof value.cancelUrl === "string" ? value.cancelUrl : undefined,
        localFallbackBaseUrl: typeof value.localFallbackBaseUrl === "string" ? value.localFallbackBaseUrl : undefined,
        defaultTtlMinutes: typeof value.defaultTtlMinutes === "number" ? value.defaultTtlMinutes : undefined,
    };
}

function normalizePayosPayment(value: unknown): PayosPaymentRecord | undefined {
    if (!isRecord(value)) return undefined;
    const orderCode = Number(value.orderCode);
    if (!Number.isFinite(orderCode)) return undefined;
    return {
        orderCode,
        description: typeof value.description === "string" ? value.description : undefined,
        amount: typeof value.amount === "number" ? value.amount : undefined,
        amountPaid: typeof value.amountPaid === "number" ? value.amountPaid : undefined,
        amountRemaining: typeof value.amountRemaining === "number" ? value.amountRemaining : undefined,
        status: typeof value.status === "string" ? value.status : undefined,
        checkoutUrl: typeof value.checkoutUrl === "string" ? value.checkoutUrl : undefined,
        accountId: typeof value.accountId === "string" ? value.accountId : undefined,
        threadId: typeof value.threadId === "string" ? value.threadId : undefined,
        customerId: typeof value.customerId === "string" ? value.customerId : undefined,
        customerName: typeof value.customerName === "string" ? value.customerName : undefined,
        updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : undefined,
        createdAt: typeof value.createdAt === "string" ? value.createdAt : undefined,
    };
}

function normalizePayosPayments(value: unknown): PayosPaymentsResponse {
    if (!isRecord(value)) return { items: [] };
    const items = Array.isArray(value.items)
        ? value.items.map(normalizePayosPayment).filter((item): item is PayosPaymentRecord => Boolean(item))
        : [];
    return {
        enabled: typeof value.enabled === "boolean" ? value.enabled : undefined,
        items,
    };
}

function normalizeDatasetCell(value: unknown): ToolDatasetCell {
    if (value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        return value;
    }
    if (value === undefined) return null;
    return safeJson(value);
}

function buildDatasetRows(value: unknown): DatasetTableData | undefined {
    const sourceRows = Array.isArray(value)
        ? value.filter(isRecord)
        : isRecord(value)
          ? Object.values(value).find((item): item is Record<string, unknown>[] => Array.isArray(item) && item.some(isRecord)) ??
            [value]
          : [];

    const rows = sourceRows.slice(0, TOOLS_DATASET_ROW_LIMIT).map((sourceRow) =>
        Object.entries(sourceRow).reduce<ToolDatasetRow>((row, [key, cell]) => {
            row[key] = normalizeDatasetCell(cell);
            return row;
        }, {}),
    );
    const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))].slice(0, TOOLS_DATASET_COLUMN_LIMIT);

    if (!rows.length || !columns.length) return undefined;
    return { columns, rows };
}

function makeDatasetId() {
    return `tool-dataset-${Date.now()}-${Math.random().toString(16).slice(2)}`;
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

function isBulkProbeableMethod(method: string) {
    return ZERO_ARG_PROBE_METHODS.has(method) && isReadOnlyMethod(method);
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

function isDatasetRow(value: unknown): value is ToolDatasetRow {
    if (!isRecord(value)) return false;
    return Object.values(value).every(
        (cell) => cell === null || ["string", "number", "boolean"].includes(typeof cell),
    );
}

function isStoredDataset(value: unknown): value is ToolDataset {
    if (!isRecord(value)) return false;
    return (
        typeof value.id === "string" &&
        typeof value.accountId === "string" &&
        typeof value.accountLabel === "string" &&
        typeof value.method === "string" &&
        typeof value.title === "string" &&
        typeof value.createdAt === "string" &&
        Array.isArray(value.columns) &&
        value.columns.every((column) => typeof column === "string") &&
        Array.isArray(value.rows) &&
        value.rows.every(isDatasetRow)
    );
}

function loadStoredDatasets() {
    try {
        const raw = window.localStorage.getItem(TOOLS_DATASETS_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as unknown;
        return Array.isArray(parsed) ? parsed.filter(isStoredDataset).slice(0, TOOLS_DATASET_LIMIT) : [];
    } catch {
        return [];
    }
}

function saveStoredDatasets(entries: ToolDataset[]) {
    try {
        window.localStorage.setItem(TOOLS_DATASETS_KEY, JSON.stringify(entries.slice(0, TOOLS_DATASET_LIMIT)));
    } catch {
        // localStorage may be unavailable in restricted browser contexts
    }
}

function csvCell(value: ToolDatasetCell) {
    const text = value === null ? "" : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function buildDatasetCsv(dataset: ToolDataset) {
    const header = dataset.columns.map(csvCell).join(",");
    const rows = dataset.rows.map((row) => dataset.columns.map((column) => csvCell(row[column] ?? null)).join(","));
    return [header, ...rows].join("\r\n");
}

function parseCsvRows(text: string) {
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = "";
    let inQuotes = false;

    for (let index = 0; index < text.length; index += 1) {
        const char = text[index];

        if (inQuotes) {
            if (char === '"') {
                if (text[index + 1] === '"') {
                    cell += '"';
                    index += 1;
                } else {
                    inQuotes = false;
                }
            } else {
                cell += char;
            }
            continue;
        }

        if (char === '"') {
            inQuotes = true;
            continue;
        }
        if (char === ",") {
            row.push(cell);
            cell = "";
            continue;
        }
        if (char === "\n") {
            row.push(cell);
            if (row.some((value) => value.length)) rows.push(row);
            row = [];
            cell = "";
            continue;
        }
        if (char === "\r") continue;

        cell += char;
    }

    row.push(cell);
    if (row.some((value) => value.length)) rows.push(row);
    return rows;
}

function buildCsvDatasetRows(text: string): DatasetTableData | undefined {
    const [header, ...bodyRows] = parseCsvRows(text);
    if (!header?.length) return undefined;

    const seenColumns = new Map<string, number>();
    const columns = header.slice(0, TOOLS_DATASET_COLUMN_LIMIT).map((rawColumn, index) => {
        const baseColumn = rawColumn.replace(/^\uFEFF/, "").trim() || `column_${index + 1}`;
        const seen = seenColumns.get(baseColumn) ?? 0;
        seenColumns.set(baseColumn, seen + 1);
        return seen ? `${baseColumn}_${seen + 1}` : baseColumn;
    });
    const rows = bodyRows
        .filter((row) => row.some((value) => value.trim()))
        .slice(0, TOOLS_DATASET_ROW_LIMIT)
        .map((sourceRow) =>
            columns.reduce<ToolDatasetRow>((row, column, index) => {
                row[column] = normalizeDatasetCell(sourceRow[index] ?? "");
                return row;
            }, {}),
        );

    if (!columns.length || !rows.length) return undefined;
    return { columns, rows };
}

export function formatDatasetDownloadDate(createdAt: string, timeZone?: string) {
    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) return createdAt.slice(0, 10) || "dataset";

    const options: Intl.DateTimeFormatOptions = {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    };
    if (timeZone) options.timeZone = timeZone;

    const parts = new Intl.DateTimeFormat("en", options).formatToParts(date);
    const year = parts.find((part) => part.type === "year")?.value ?? "0000";
    const month = parts.find((part) => part.type === "month")?.value ?? "00";
    const day = parts.find((part) => part.type === "day")?.value ?? "00";
    return `${year}-${month}-${day}`;
}

function downloadDatasetCsv(dataset: ToolDataset) {
    const blob = new Blob([buildDatasetCsv(dataset)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${dataset.method}-${formatDatasetDownloadDate(dataset.createdAt)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
}

function formatDatasetCell(value: ToolDatasetCell | undefined) {
    if (value === undefined || value === null) return "";
    return String(value);
}

function formatPayosAmount(value?: number) {
    if (typeof value !== "number" || !Number.isFinite(value)) return "-";
    return `${new Intl.NumberFormat("en-US").format(value)} VND`;
}

function formatPayosDate(value?: string) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString("vi-VN");
}

function DatasetPreviewTable({ columns, rows, maxRows = 8 }: DatasetTableData & { maxRows?: number }) {
    const visibleRows = rows.slice(0, maxRows);

    return (
        <div className="tools-dataset-table-wrap">
            <table className="tools-dataset-table">
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column}>{column}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {visibleRows.map((row, index) => (
                        <tr key={`${index}-${columns.map((column) => formatDatasetCell(row[column])).join("|")}`}>
                            {columns.map((column) => (
                                <td key={column}>{formatDatasetCell(row[column])}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function EditableDatasetPreviewTable({
    columns,
    rows,
    maxRows = 8,
    onAddColumn,
    onAddRow,
    onChangeColumn,
    onChange,
    onRemoveColumn,
    onRemoveRow,
}: DatasetTableData & {
    maxRows?: number;
    onAddColumn: () => void;
    onAddRow: () => void;
    onChangeColumn: (columnIndex: number, value: string) => void;
    onChange: (rowIndex: number, column: string, value: ToolDatasetCell) => void;
    onRemoveColumn: (columnIndex: number) => void;
    onRemoveRow: (rowIndex: number) => void;
}) {
    const visibleRows = rows.slice(0, maxRows);
    const canRemoveColumns = columns.length > 1;
    const canRemoveRows = rows.length > 1;

    return (
        <div className="tools-dataset-editor">
            <div className="tools-dataset-column-editor" aria-label="Shared dataset columns">
                {columns.map((column, index) => (
                    <div key={`shared-dataset-column-${index}`} className="tools-dataset-column-field">
                        <label>
                            Column {index + 1}
                            <input
                                aria-label={`Shared dataset column ${index + 1}`}
                                value={column}
                                onChange={(event) => onChangeColumn(index, event.target.value)}
                            />
                        </label>
                        <button
                            type="button"
                            className="tools-dataset-row-remove"
                            aria-label={`Remove shared column ${column || index + 1}`}
                            title="Remove column"
                            disabled={!canRemoveColumns}
                            onClick={() => onRemoveColumn(index)}
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                ))}
                <Button variant="ghost" icon={<Plus size={16} />} onClick={onAddColumn}>
                    Add shared column
                </Button>
            </div>
            <div className="tools-dataset-table-wrap">
                <table className="tools-dataset-table">
                    <thead>
                        <tr>
                            {columns.map((column) => (
                                <th key={column}>{column}</th>
                            ))}
                            <th className="tools-dataset-row-actions-head">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visibleRows.map((row, index) => (
                            <tr key={`shared-dataset-row-${index}`}>
                                {columns.map((column) => (
                                    <td key={column}>
                                        <input
                                            className="tools-dataset-cell-input"
                                            aria-label={`Shared dataset cell ${column} row ${index + 1}`}
                                            value={formatDatasetCell(row[column])}
                                            onChange={(event) => onChange(index, column, event.target.value)}
                                        />
                                    </td>
                                ))}
                                <td className="tools-dataset-row-actions">
                                    <button
                                        type="button"
                                        className="tools-dataset-row-remove"
                                        aria-label={`Remove shared row ${index + 1}`}
                                        title="Remove row"
                                        disabled={!canRemoveRows}
                                        onClick={() => onRemoveRow(index)}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="button-row tools-dataset-row-toolbar">
                <Button variant="ghost" icon={<Plus size={16} />} onClick={onAddRow}>
                    Add shared row
                </Button>
                <Badge tone="neutral">{rows.length} rows in draft</Badge>
            </div>
        </div>
    );
}

export function ToolsPage() {
    const { selectedAccount } = useAccountContext();
    const [methods, setMethods] = useState<string[]>([]);
    const [methodStatus, setMethodStatus] = useState<MethodStatusMap>({});
    const [mcpStatus, setMcpStatus] = useState<McpStatusMap>({});
    const [payosMcpStatus, setPayosMcpStatus] = useState<PayosMcpStatus>({});
    const [mcpTools, setMcpTools] = useState<McpTool[]>([]);
    const [mcpToolsError, setMcpToolsError] = useState<string | undefined>();
    const [payosMcpTools, setPayosMcpTools] = useState<McpTool[]>([]);
    const [payosMcpToolsError, setPayosMcpToolsError] = useState<string | undefined>();
    const [payosConfig, setPayosConfig] = useState<PayosConfigSummary>({});
    const [payosPayments, setPayosPayments] = useState<PayosPaymentRecord[]>([]);
    const [payosPaymentsEnabled, setPayosPaymentsEnabled] = useState<boolean | undefined>();
    const [payosPaymentsError, setPayosPaymentsError] = useState<string | undefined>();
    const [serverHealth, setServerHealth] = useState<ServerStatusResponse | undefined>();
    const [serverReadiness, setServerReadiness] = useState<ServerStatusResponse | undefined>();
    const [serverStatusError, setServerStatusError] = useState<string | undefined>();
    const [selectedMethod, setSelectedMethod] = useState("getOwnId");
    const [methodSearch, setMethodSearch] = useState("");
    const [methodStatusFilter, setMethodStatusFilter] = useState<MethodStatusFilter>("all");
    const [toolSearch, setToolSearch] = useState("");
    const [argsText, setArgsText] = useState("[]");
    const [writeConfirmation, setWriteConfirmation] = useState("");
    const [responseText, setResponseText] = useState("");
    const [message, setMessage] = useState("Load API metadata before running probes.");
    const [busy, setBusy] = useState<
        | "load"
        | "run"
        | "probe-all"
        | "mcp-connect"
        | "mcp-disconnect"
        | "payos-mcp-connect"
        | "payos-mcp-disconnect"
        | "payos-payments"
        | "payos-webhook-register"
        | "publish-dataset"
        | "shared-datasets"
        | "delete-shared-dataset"
        | "rename-shared-dataset"
        | "save-shared-rows"
        | undefined
    >();
    const [historyEntries, setHistoryEntries] = useState<ToolProbeHistoryEntry[]>(() => loadStoredHistory());
    const [datasets, setDatasets] = useState<ToolDataset[]>(() => loadStoredDatasets());
    const [activeDatasetId, setActiveDatasetId] = useState("");
    const [sharedDatasets, setSharedDatasets] = useState<SharedToolDataset[]>([]);
    const [activeSharedDatasetId, setActiveSharedDatasetId] = useState("");
    const [sharedDatasetTitleDraft, setSharedDatasetTitleDraft] = useState("");
    const [sharedDatasetColumnsDraft, setSharedDatasetColumnsDraft] = useState<string[]>([]);
    const [sharedDatasetRowsDraft, setSharedDatasetRowsDraft] = useState<ToolDatasetRow[]>([]);
    const [lastProbeResult, setLastProbeResult] = useState<LastProbeResult | undefined>();
    const [loadingDatasetId, setLoadingDatasetId] = useState("");
    const [groupMembersCsvGroupId, setGroupMembersCsvGroupId] = useState("");
    const [refreshingPayosIdentifier, setRefreshingPayosIdentifier] = useState("");
    const [payosWebhookDraft, setPayosWebhookDraft] = useState("");
    const [cancelPayosIdentifier, setCancelPayosIdentifier] = useState("");
    const [payosCancelReason, setPayosCancelReason] = useState("");
    const [payosCancelConfirmation, setPayosCancelConfirmation] = useState("");
    const [cancellingPayosIdentifier, setCancellingPayosIdentifier] = useState("");

    const selectedMcpStatus = selectedAccount ? mcpStatus[selectedAccount.accountId] : undefined;
    const selectedMcpConnected = Boolean(selectedMcpStatus?.connected);
    const payosMcpConnected = Boolean(payosMcpStatus.connected);
    const payosConfigured = Boolean(payosConfig.enabled ?? payosPaymentsEnabled);
    const selectedMethodStatus = methodStatus[selectedMethod];
    const statusCounts = useMemo(() => countStatuses(methods, methodStatus), [methodStatus, methods]);
    const methodIsReadOnly = isReadOnlyMethod(selectedMethod);
    const writeConfirmationValid = writeConfirmation === WRITE_CONFIRMATION_PHRASE;
    const selectedMcpToolCount = selectedMcpStatus?.toolCount ?? mcpTools.length;
    const payosMcpToolCount = payosMcpStatus.toolCount ?? payosMcpTools.length;
    const mcpToolCount = selectedMcpToolCount + payosMcpToolCount;
    const serverReady = Boolean(serverReadiness?.data.ready ?? serverHealth?.data.ok);
    const serverStatusCode = serverReadiness?.status ?? serverHealth?.status;
    const serverChecks = serverCheckRows(serverHealth, serverReadiness);
    const probeDatasetPreview = useMemo(
        () => (lastProbeResult ? buildDatasetRows(lastProbeResult.response) : undefined),
        [lastProbeResult],
    );
    const activeDataset = datasets.find((dataset) => dataset.id === activeDatasetId) ?? datasets[0];
    const visibleSharedDatasets = Array.isArray(sharedDatasets) ? sharedDatasets : [];
    const activeSharedDataset =
        visibleSharedDatasets.find((dataset) => dataset.id === activeSharedDatasetId) ?? visibleSharedDatasets[0];
    const sharedColumnsDirty =
        Boolean(activeSharedDataset) && JSON.stringify(sharedDatasetColumnsDraft) !== JSON.stringify(activeSharedDataset?.columns ?? []);
    const sharedRowsDirty =
        Boolean(activeSharedDataset) &&
        (sharedColumnsDirty || JSON.stringify(sharedDatasetRowsDraft) !== JSON.stringify(activeSharedDataset?.rows ?? []));

    const filteredMethods = useMemo(() => {
        const query = methodSearch.trim().toLowerCase();
        return methods.filter((method) => {
            if (query && !method.toLowerCase().includes(query)) return false;
            return methodMatchesStatusFilter(methodStatus[method]?.status, methodStatusFilter);
        });
    }, [methodSearch, methodStatus, methodStatusFilter, methods]);

    const bulkProbeMethods = useMemo(() => methods.filter(isBulkProbeableMethod), [methods]);

    const filteredTools = useMemo(() => {
        const query = toolSearch.trim().toLowerCase();
        if (!query) return mcpTools;
        return mcpTools.filter((tool) => {
            const name = tool.function.name.toLowerCase();
            const description = tool.function.description?.toLowerCase() ?? "";
            return name.includes(query) || description.includes(query);
        });
    }, [mcpTools, toolSearch]);

    const filteredPayosTools = useMemo(() => {
        const query = toolSearch.trim().toLowerCase();
        if (!query) return payosMcpTools;
        return payosMcpTools.filter((tool) => {
            const name = tool.function.name.toLowerCase();
            const description = tool.function.description?.toLowerCase() ?? "";
            return name.includes(query) || description.includes(query);
        });
    }, [payosMcpTools, toolSearch]);

    async function loadPayosPaymentState() {
        try {
            const [nextConfigRaw, nextPaymentsRaw] = await Promise.all([toolsApi.payosConfig(), toolsApi.payosPayments()]);
            const nextConfig = normalizePayosConfig(nextConfigRaw);
            const nextPayments = normalizePayosPayments(nextPaymentsRaw);
            const nextItems = nextPayments.items ?? [];
            setPayosConfig(nextConfig);
            setPayosPaymentsEnabled(nextPayments.enabled ?? nextConfig.enabled);
            setPayosPayments(nextItems);
            setPayosWebhookDraft((current) => current || nextConfig.webhookUrl || nextConfig.localFallbackBaseUrl || "");
            setPayosPaymentsError(undefined);
            return { count: nextItems.length };
        } catch (error) {
            const message = errorMessage(error);
            setPayosPayments([]);
            setPayosPaymentsError(message);
            return { count: 0, error: message };
        }
    }

    async function refreshPayosPaymentMonitor() {
        setBusy("payos-payments");
        try {
            const result = await loadPayosPaymentState();
            setMessage(result.error ?? `PayOS payments loaded: ${result.count}.`);
        } finally {
            setBusy(undefined);
        }
    }

    async function refreshPayosPayment(payment: PayosPaymentRecord) {
        const identifier = String(payment.orderCode);
        setRefreshingPayosIdentifier(identifier);
        try {
            const result = await toolsApi.refreshPayosPayment(identifier);
            const nextRecord = normalizePayosPayment(result.record);
            if (!nextRecord) {
                const reloadResult = await loadPayosPaymentState();
                setMessage(reloadResult.error ?? `PayOS payment ${identifier} refreshed.`);
                return;
            }

            setPayosPayments((current) => {
                const hasPayment = current.some((item) => item.orderCode === nextRecord.orderCode);
                return hasPayment
                    ? current.map((item) => (item.orderCode === nextRecord.orderCode ? nextRecord : item))
                    : [nextRecord, ...current];
            });
            setPayosPaymentsError(undefined);
            setMessage(`PayOS payment ${identifier} refreshed.`);
        } catch (error) {
            const message = errorMessage(error);
            setPayosPaymentsError(message);
            setMessage(message);
        } finally {
            setRefreshingPayosIdentifier("");
        }
    }

    function preparePayosCancel(identifier: string) {
        setCancelPayosIdentifier(identifier);
        setPayosCancelReason("");
        setPayosCancelConfirmation("");
    }

    async function cancelPayosPayment(payment: PayosPaymentRecord) {
        const identifier = String(payment.orderCode);
        if (cancelPayosIdentifier !== identifier || payosCancelConfirmation !== PAYOS_CANCEL_CONFIRMATION_PHRASE) {
            setMessage(`Type ${PAYOS_CANCEL_CONFIRMATION_PHRASE} before cancelling PayOS payment ${identifier}.`);
            return;
        }

        setCancellingPayosIdentifier(identifier);
        try {
            const result = await toolsApi.cancelPayosPayment(identifier, payosCancelReason);
            const nextRecord = normalizePayosPayment(result.record);
            if (!nextRecord) {
                const reloadResult = await loadPayosPaymentState();
                setMessage(reloadResult.error ?? `PayOS payment ${identifier} cancelled.`);
                return;
            }

            setPayosPayments((current) => {
                const hasPayment = current.some((item) => item.orderCode === nextRecord.orderCode);
                return hasPayment
                    ? current.map((item) => (item.orderCode === nextRecord.orderCode ? nextRecord : item))
                    : [nextRecord, ...current];
            });
            setCancelPayosIdentifier("");
            setPayosCancelReason("");
            setPayosCancelConfirmation("");
            setPayosPaymentsError(undefined);
            setMessage(`PayOS payment ${identifier} cancelled.`);
        } catch (error) {
            const message = errorMessage(error);
            setPayosPaymentsError(message);
            setMessage(message);
        } finally {
            setCancellingPayosIdentifier("");
        }
    }

    async function registerPayosWebhook() {
        const webhookUrl = payosWebhookDraft.trim();
        if (!webhookUrl) {
            setMessage("Enter a PayOS webhook URL before registering.");
            return;
        }

        setBusy("payos-webhook-register");
        try {
            const result = await toolsApi.registerPayosWebhook(webhookUrl);
            const registeredWebhookUrl = result.webhookUrl?.trim() || webhookUrl;
            setPayosConfig((current) => ({ ...current, webhookUrl: registeredWebhookUrl }));
            setPayosWebhookDraft(registeredWebhookUrl);
            setPayosPaymentsError(undefined);
            setMessage(`PayOS webhook registered: ${registeredWebhookUrl}.`);
        } catch (error) {
            const message = errorMessage(error);
            setPayosPaymentsError(message);
            setMessage(message);
        } finally {
            setBusy(undefined);
        }
    }

    async function loadServerStatuses() {
        try {
            const [health, readiness] = await Promise.all([toolsApi.serverHealth(), toolsApi.serverReadiness()]);
            return { health, readiness, error: undefined };
        } catch (error) {
            return {
                health: undefined,
                readiness: undefined,
                error: errorMessage(error),
            };
        }
    }

    async function loadToolsState() {
        setBusy("load");
        setMcpToolsError(undefined);
        setPayosMcpToolsError(undefined);
        setPayosPaymentsError(undefined);
        setServerStatusError(undefined);
        try {
            const [spec, nextStatus, nextMcpStatus, nextPayosMcpStatusRaw, nextServerStatuses] = await Promise.all([
                toolsApi.openApi(),
                toolsApi.methodStatus(),
                toolsApi.mcpStatus(),
                toolsApi.payosMcpStatus(),
                loadServerStatuses(),
            ]);
            const nextPayosMcpStatus = normalizePayosMcpStatus(nextPayosMcpStatusRaw);
            const nextMethods = extractApiMethods(spec);
            setMethods(nextMethods);
            setMethodStatus(nextStatus);
            setMcpStatus(nextMcpStatus);
            setPayosMcpStatus(nextPayosMcpStatus);
            setServerHealth(nextServerStatuses.health);
            setServerReadiness(nextServerStatuses.readiness);
            setServerStatusError(nextServerStatuses.error);
            setSelectedMethod((current) => (current && nextMethods.includes(current) ? current : nextMethods[0] ?? ""));

            const accountMcpStatus = selectedAccount ? nextMcpStatus[selectedAccount.accountId] : undefined;
            const shouldLoadTools = Boolean(accountMcpStatus?.connected || (accountMcpStatus?.toolCount ?? 0) > 0);
            const shouldLoadPayosTools = Boolean(nextPayosMcpStatus.connected || (nextPayosMcpStatus.toolCount ?? 0) > 0);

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

            if (shouldLoadPayosTools) {
                try {
                    setPayosMcpTools(await toolsApi.payosMcpTools());
                } catch (error) {
                    setPayosMcpTools([]);
                    setPayosMcpToolsError(errorMessage(error));
                }
            } else {
                setPayosMcpTools([]);
                setPayosMcpToolsError("PayOS MCP is not connected.");
            }

            await loadPayosPaymentState();
            const sharedDatasetResult = await loadSharedDatasets({ announce: false, markBusy: false });
            setMessage(
                sharedDatasetResult.error
                    ? `API metadata loaded. Shared datasets: ${sharedDatasetResult.error}`
                    : "API metadata loaded.",
            );
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    useEffect(() => {
        void loadToolsState();
    }, [selectedAccount?.accountId]);

    useEffect(() => {
        setSharedDatasetTitleDraft(activeSharedDataset?.title ?? "");
        setSharedDatasetColumnsDraft(activeSharedDataset ? [...activeSharedDataset.columns] : []);
        setSharedDatasetRowsDraft(activeSharedDataset ? activeSharedDataset.rows.map((row) => ({ ...row })) : []);
    }, [activeSharedDataset?.id, activeSharedDataset?.title, activeSharedDataset?.updatedAt]);

    useEffect(() => {
        setWriteConfirmation("");
    }, [argsText, selectedAccount?.accountId, selectedMethod]);

    async function executeSelectedMethod(confirmedWrite: boolean) {
        if (!selectedAccount) {
            setMessage("Select an active account before running an API probe.");
            return;
        }
        if (!methodIsReadOnly) {
            if (!confirmedWrite || !writeConfirmationValid) {
                setMessage(`Type ${WRITE_CONFIRMATION_PHRASE} before running write method ${selectedMethod}.`);
                return;
            }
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
            setLastProbeResult({
                accountId: selectedAccount.accountId,
                accountLabel: selectedAccount.displayName || selectedAccount.accountId,
                method: selectedMethod,
                response: result,
            });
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
            setMessage(
                methodIsReadOnly
                    ? `Probe completed for ${selectedMethod}.`
                    : `Write method ${selectedMethod} ran with confirmation.`,
            );
            if (!methodIsReadOnly) setWriteConfirmation("");
        } catch (error) {
            const nextMessage = errorMessage(error);
            setMessage(nextMessage);
            setLastProbeResult(undefined);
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

    async function runProbe() {
        if (!methodIsReadOnly) {
            setMessage("Write method requires confirmation before running.");
            return;
        }
        await executeSelectedMethod(false);
    }

    async function runConfirmedWriteMethod() {
        await executeSelectedMethod(true);
    }

    async function probeReadOnlyMethods() {
        if (!selectedAccount) {
            setMessage("Select an active account before probing methods.");
            return;
        }
        if (!bulkProbeMethods.length) {
            setMessage("No zero-arg read-only methods are available to probe.");
            return;
        }

        setBusy("probe-all");
        let nextStatus = methods.reduce<MethodStatusMap>((status, method) => {
            status[method] = methodStatus[method] ?? { status: "unknown" };
            return status;
        }, {});
        let okCount = 0;
        let errorCount = 0;

        try {
            for (const method of bulkProbeMethods) {
                nextStatus = { ...nextStatus, [method]: { status: "probing" } };
                setMethodStatus(nextStatus);

                try {
                    await toolsApi.callMethod(selectedAccount.accountId, method, []);
                    nextStatus = { ...nextStatus, [method]: { status: "ok" } };
                    okCount += 1;
                } catch (error) {
                    nextStatus = { ...nextStatus, [method]: { status: "error", error: errorMessage(error) } };
                    errorCount += 1;
                }
                setMethodStatus(nextStatus);
            }

            await toolsApi.saveMethodStatus(nextStatus);
            setMessage(
                `Probed ${bulkProbeMethods.length} read-only methods: ${okCount} ok, ${errorCount} error. Status catalog saved.`,
            );
        } catch (error) {
            setMessage(errorMessage(error));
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

    async function connectPayosMcp() {
        setBusy("payos-mcp-connect");
        try {
            const result = await toolsApi.connectPayosMcp();
            await loadToolsState();
            setMessage(`Connected PayOS MCP with ${result.toolCount} tool${result.toolCount === 1 ? "" : "s"}.`);
        } catch (error) {
            setMessage(errorMessage(error));
            setBusy(undefined);
        }
    }

    async function disconnectPayosMcp() {
        setBusy("payos-mcp-disconnect");
        try {
            await toolsApi.disconnectPayosMcp();
            await loadToolsState();
            setMessage("Disconnected PayOS MCP.");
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
        setLastProbeResult({
            accountId: entry.accountId,
            accountLabel: entry.accountLabel,
            method: entry.method,
            response: entry.response,
        });
        setMessage(`Loaded history entry for ${entry.method}.`);
    }

    function clearHistory() {
        setHistoryEntries([]);
        saveStoredHistory([]);
        setMessage("Probe history cleared.");
    }

    function saveResponseAsDataset() {
        if (!lastProbeResult || !probeDatasetPreview) {
            setMessage("Probe response does not contain tabular data.");
            return;
        }

        const dataset: ToolDataset = {
            id: makeDatasetId(),
            accountId: lastProbeResult.accountId,
            accountLabel: lastProbeResult.accountLabel,
            method: lastProbeResult.method,
            title: lastProbeResult.method,
            createdAt: new Date().toISOString(),
            columns: probeDatasetPreview.columns,
            rows: probeDatasetPreview.rows,
        };

        setDatasets((current) => {
            const next = [dataset, ...current].slice(0, TOOLS_DATASET_LIMIT);
            saveStoredDatasets(next);
            return next;
        });
        setActiveDatasetId(dataset.id);
        setMessage(`Dataset saved from ${lastProbeResult.method}.`);
    }

    async function loadPhase1Dataset(loader: (typeof PHASE1_DATASET_LOADERS)[number]) {
        setLoadingDatasetId(loader.id);
        try {
            const result = await toolsApi.phase1Dataset(loader.path);
            const table = buildDatasetRows(result);
            if (!table) {
                setMessage(`${loader.label} has no tabular rows.`);
                return;
            }

            const dataset: ToolDataset = {
                id: makeDatasetId(),
                accountId: "phase1",
                accountLabel: "Phase 1",
                method: loader.method,
                title: loader.label,
                createdAt: new Date().toISOString(),
                columns: table.columns,
                rows: table.rows,
            };

            setDatasets((current) => {
                const next = [dataset, ...current].slice(0, TOOLS_DATASET_LIMIT);
                saveStoredDatasets(next);
                return next;
            });
            setActiveDatasetId(dataset.id);
            setMessage(`Dataset loaded from ${loader.label}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setLoadingDatasetId("");
        }
    }

    async function loadGroupMembersCsvDataset() {
        const groupId = groupMembersCsvGroupId.trim();
        setLoadingDatasetId("groupMembersCsv");
        try {
            const result = await toolsApi.groupMembersCsv(groupId);
            const table = buildCsvDatasetRows(result);
            if (!table) {
                setMessage("Thành viên nhóm CSV has no tabular rows.");
                return;
            }

            const dataset: ToolDataset = {
                id: makeDatasetId(),
                accountId: "phase1",
                accountLabel: "Phase 1",
                method: "phase1_groupMembersCsv",
                title: `Thành viên nhóm CSV${groupId ? ` · ${groupId}` : ""}`,
                createdAt: new Date().toISOString(),
                columns: table.columns,
                rows: table.rows,
            };

            setDatasets((current) => {
                const next = [dataset, ...current].slice(0, TOOLS_DATASET_LIMIT);
                saveStoredDatasets(next);
                return next;
            });
            setActiveDatasetId(dataset.id);
            setMessage("CSV dataset loaded from Thành viên nhóm CSV.");
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setLoadingDatasetId("");
        }
    }

    async function publishActiveDataset() {
        if (!activeDataset) return;
        setBusy("publish-dataset");
        try {
            const published = await toolsApi.publishDataset({
                accountId: activeDataset.accountId,
                accountLabel: activeDataset.accountLabel,
                method: activeDataset.method,
                title: activeDataset.title,
                createdAt: activeDataset.createdAt,
                columns: activeDataset.columns,
                rows: activeDataset.rows,
            });
            setSharedDatasets((current) => [published, ...current.filter((dataset) => dataset.id !== published.id)]);
            setActiveSharedDatasetId(published.id);
            setMessage(`Shared dataset published: ${activeDataset.title}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function loadSharedDatasets(options: { announce?: boolean; markBusy?: boolean } = {}) {
        const announce = options.announce ?? true;
        const markBusy = options.markBusy ?? true;
        if (markBusy) setBusy("shared-datasets");
        try {
            const result = await toolsApi.sharedDatasets();
            const nextDatasets = Array.isArray(result) ? result : [];
            setSharedDatasets(nextDatasets);
            setActiveSharedDatasetId((current) =>
                current && nextDatasets.some((dataset) => dataset.id === current) ? current : nextDatasets[0]?.id ?? "",
            );
            if (announce) setMessage(`Shared datasets loaded: ${nextDatasets.length}.`);
            return { count: nextDatasets.length };
        } catch (error) {
            const message = errorMessage(error);
            if (announce) setMessage(message);
            return { count: 0, error: message };
        } finally {
            if (markBusy) setBusy(undefined);
        }
    }

    async function deleteActiveSharedDataset() {
        if (!activeSharedDataset) return;
        const deletedId = activeSharedDataset.id;
        const deletedTitle = activeSharedDataset.title;

        setBusy("delete-shared-dataset");
        try {
            await toolsApi.deleteSharedDataset(deletedId);
            setSharedDatasets((current) => {
                const nextDatasets = (Array.isArray(current) ? current : []).filter(
                    (dataset) => dataset.id !== deletedId,
                );
                setActiveSharedDatasetId(nextDatasets[0]?.id ?? "");
                return nextDatasets;
            });
            setMessage(`Shared dataset deleted: ${deletedTitle}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function renameActiveSharedDataset() {
        if (!activeSharedDataset) return;
        const title = sharedDatasetTitleDraft.trim();
        if (!title) {
            setMessage("Shared dataset title is required.");
            return;
        }

        setBusy("rename-shared-dataset");
        try {
            const renamed = await toolsApi.renameSharedDataset(activeSharedDataset.id, title);
            setSharedDatasets((current) =>
                (Array.isArray(current) ? current : []).map((dataset) => (dataset.id === renamed.id ? renamed : dataset)),
            );
            setActiveSharedDatasetId(renamed.id);
            setSharedDatasetTitleDraft(renamed.title);
            setMessage(`Shared dataset renamed: ${renamed.title}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    function updateSharedRowDraft(rowIndex: number, column: string, value: ToolDatasetCell) {
        setSharedDatasetRowsDraft((current) =>
            current.map((row, index) => (index === rowIndex ? { ...row, [column]: value } : row)),
        );
    }

    function updateSharedColumnDraft(columnIndex: number, value: string) {
        setSharedDatasetColumnsDraft((current) => {
            const previousColumn = current[columnIndex];
            const next = current.map((column, index) => (index === columnIndex ? value : column));
            if (previousColumn !== value) {
                setSharedDatasetRowsDraft((rows) =>
                    rows.map((row) => {
                        const nextRow = { ...row, [value]: row[previousColumn] ?? "" };
                        delete nextRow[previousColumn];
                        return nextRow;
                    }),
                );
            }

            return next;
        });
    }

    function addSharedColumnDraft() {
        setSharedDatasetColumnsDraft((current) => {
            let nextName = `column_${current.length + 1}`;
            let suffix = current.length + 1;
            while (current.includes(nextName)) {
                suffix += 1;
                nextName = `column_${suffix}`;
            }
            setSharedDatasetRowsDraft((rows) => rows.map((row) => ({ ...row, [nextName]: "" })));
            return [...current, nextName];
        });
    }

    function removeSharedColumnDraft(columnIndex: number) {
        setSharedDatasetColumnsDraft((current) => {
            if (current.length <= 1) {
                setMessage("Shared dataset must keep at least one column.");
                return current;
            }

            const removedColumn = current[columnIndex];
            setSharedDatasetRowsDraft((rows) =>
                rows.map((row) => {
                    const nextRow = { ...row };
                    delete nextRow[removedColumn];
                    return nextRow;
                }),
            );
            return current.filter((_, index) => index !== columnIndex);
        });
    }

    function addSharedRowDraft() {
        setSharedDatasetRowsDraft((current) => [
            ...current,
            Object.fromEntries(sharedDatasetColumnsDraft.map((column) => [column, ""])),
        ]);
    }

    function removeSharedRowDraft(rowIndex: number) {
        setSharedDatasetRowsDraft((current) => {
            if (current.length <= 1) {
                setMessage("Shared dataset must keep at least one row.");
                return current;
            }

            return current.filter((_, index) => index !== rowIndex);
        });
    }

    async function saveSharedDatasetRows() {
        if (!activeSharedDataset) return;
        if (!sharedDatasetRowsDraft.length) {
            setMessage("Shared dataset rows are required.");
            return;
        }

        const columns = sharedDatasetColumnsDraft.map((column) => column.trim());
        if (!columns.length || columns.some((column) => !column)) {
            setMessage("Shared dataset columns are required.");
            return;
        }
        if (new Set(columns).size !== columns.length) {
            setMessage("Shared dataset columns must be unique.");
            return;
        }

        const rows = sharedDatasetRowsDraft.map((row) =>
            Object.fromEntries(sharedDatasetColumnsDraft.map((column, index) => [columns[index], row[column] ?? null])),
        );

        setBusy("save-shared-rows");
        try {
            const saved = sharedColumnsDirty
                ? await toolsApi.updateSharedDatasetStructure(activeSharedDataset.id, columns, rows)
                : await toolsApi.updateSharedDatasetRows(activeSharedDataset.id, rows);
            setSharedDatasets((current) =>
                (Array.isArray(current) ? current : []).map((dataset) => (dataset.id === saved.id ? saved : dataset)),
            );
            setActiveSharedDatasetId(saved.id);
            setSharedDatasetColumnsDraft([...saved.columns]);
            setSharedDatasetRowsDraft(saved.rows.map((row) => ({ ...row })));
            setMessage(`Shared dataset rows saved: ${saved.title}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    function deleteActiveDataset() {
        if (!activeDataset) return;
        const deletedMethod = activeDataset.method;

        setDatasets((current) => {
            const next = current.filter((dataset) => dataset.id !== activeDataset.id);
            saveStoredDatasets(next);
            setActiveDatasetId(next[0]?.id ?? "");
            return next;
        });
        setMessage(`Dataset ${deletedMethod} deleted.`);
    }

    const mcpPanelErrorText = [
        mcpToolsError ? `Zalo: ${mcpToolsError}` : "",
        payosMcpToolsError ? `PayOS: ${payosMcpToolsError}` : "",
    ]
        .filter(Boolean)
        .join(" · ");

    return (
        <div className="tools-page">
            <header className="campaign-hero tools-hero">
                <p className="eyebrow">API operations</p>
                <h1>API & Tools Hub</h1>
                <p>Browse backend methods, inspect MCP tools, and run guarded probes for the selected account.</p>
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
                    <Badge tone={selectedMcpConnected || payosMcpConnected ? "success" : "neutral"}>
                        {selectedMcpConnected || payosMcpConnected ? "Connected" : "Not connected"}
                    </Badge>
                </div>
                <div className="metric-card">
                    <span>Selected method</span>
                    <strong>{selectedMethod || "No method"}</strong>
                    <Badge tone={methodIsReadOnly ? "success" : "warning"}>
                        {methodIsReadOnly ? "Read-only probe" : "Write confirmation"}
                    </Badge>
                </div>
                <div className="metric-card tools-server-status-card" aria-label="Server health and readiness">
                    <span>Server readiness</span>
                    <strong>{serverReadinessLabel(serverReadiness, serverHealth)}</strong>
                    <small>{serverRuntimeLabel(serverHealth, serverReadiness)}</small>
                    <Badge tone={serverReady ? "success" : serverStatusError ? "warning" : "danger"}>
                        {serverStatusCode ? `HTTP ${serverStatusCode}` : "No status"}
                    </Badge>
                    {serverStatusError ? <small className="tools-server-error">{serverStatusError}</small> : null}
                    {serverChecks.length ? (
                        <dl className="tools-server-checks">
                            {serverChecks.map((check) => (
                                <div key={check.name}>
                                    <dt>{check.name}</dt>
                                    <dd>
                                        <Badge tone={check.ok ? "success" : "danger"}>{check.ok ? "OK" : "Issue"}</Badge>
                                        {check.message ? <small>{check.message}</small> : null}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    ) : null}
                </div>
            </section>

            <section className="tools-layout">
                <Panel
                    title="Method catalog"
                    description={`${filteredMethods.length} visible method${filteredMethods.length === 1 ? "" : "s"}.`}
                    actions={
                        <div className="button-row tools-actions">
                            <Button
                                icon={<Play size={16} />}
                                onClick={probeReadOnlyMethods}
                                disabled={!selectedAccount || busy === "probe-all" || busy === "load" || !bulkProbeMethods.length}
                            >
                                {busy === "probe-all" ? "Probing methods" : "Probe read-only methods"}
                            </Button>
                            <Button icon={<RefreshCcw size={16} />} onClick={loadToolsState} disabled={busy === "load"}>
                                Refresh
                            </Button>
                        </div>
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
                        <div className="tools-method-status-filter" role="group" aria-label="Method status filter">
                            <button
                                type="button"
                                aria-pressed={methodStatusFilter === "all"}
                                className={methodStatusFilter === "all" ? "active" : ""}
                                onClick={() => setMethodStatusFilter("all")}
                            >
                                All
                            </button>
                            <button
                                type="button"
                                aria-pressed={methodStatusFilter === "ok"}
                                className={methodStatusFilter === "ok" ? "active" : ""}
                                onClick={() => setMethodStatusFilter("ok")}
                            >
                                OK
                            </button>
                            <button
                                type="button"
                                aria-pressed={methodStatusFilter === "error"}
                                className={methodStatusFilter === "error" ? "active" : ""}
                                onClick={() => setMethodStatusFilter("error")}
                            >
                                Errors
                            </button>
                            <button
                                type="button"
                                aria-pressed={methodStatusFilter === "needs_probe"}
                                className={methodStatusFilter === "needs_probe" ? "active" : ""}
                                onClick={() => setMethodStatusFilter("needs_probe")}
                            >
                                Needs probe
                            </button>
                        </div>
                        <div className="tools-method-list" aria-label="API methods">
                            {filteredMethods.length ? (
                                filteredMethods.map((method) => {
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
                                })
                            ) : (
                                <div className="events-empty-state tools-method-empty">
                                    <Search size={18} aria-hidden="true" />
                                    <span>No methods match the current filters.</span>
                                </div>
                            )}
                        </div>
                    </div>
                </Panel>

                <Panel title="API method runner" description={message}>
                    <div className="form-stack">
                        <div className={`tools-safety-card ${methodIsReadOnly ? "tools-safety-ok" : "tools-safety-warning"}`}>
                            {methodIsReadOnly ? <Play size={18} aria-hidden="true" /> : <ShieldAlert size={18} aria-hidden="true" />}
                            <div>
                                <strong>{methodIsReadOnly ? "Read-only method" : "Write method requires confirmation"}</strong>
                                <span>
                                    {methodIsReadOnly
                                        ? `POST /api/${selectedAccount?.accountId ?? ":accountId"}/${selectedMethod}`
                                        : `POST /api/${selectedAccount?.accountId ?? ":accountId"}/${selectedMethod} will run only after operator confirmation.`}
                                </span>
                            </div>
                        </div>
                        {selectedMethodStatus?.error ? <div className="tools-inline-error">{selectedMethodStatus.error}</div> : null}
                        <label>
                            Args JSON array
                            <textarea value={argsText} onChange={(event) => setArgsText(event.target.value)} rows={5} />
                        </label>
                        {!methodIsReadOnly ? (
                            <div className="tools-write-confirm-card">
                                <div>
                                    <strong>Confirm write execution</strong>
                                    <span>
                                        Review the account, method, and args first. Type {WRITE_CONFIRMATION_PHRASE} to enable this
                                        request.
                                    </span>
                                </div>
                                <label>
                                    Write confirmation
                                    <input
                                        value={writeConfirmation}
                                        onChange={(event) => setWriteConfirmation(event.target.value)}
                                        placeholder={WRITE_CONFIRMATION_PHRASE}
                                    />
                                </label>
                            </div>
                        ) : null}
                        <div className="button-row tools-actions">
                            <Button
                                variant="primary"
                                icon={<Play size={16} />}
                                onClick={runProbe}
                                disabled={!selectedAccount || !methodIsReadOnly || busy === "run"}
                            >
                                Run read-only probe
                            </Button>
                            {!methodIsReadOnly ? (
                                <Button
                                    variant="danger"
                                    icon={<ShieldAlert size={16} />}
                                    onClick={runConfirmedWriteMethod}
                                    disabled={!selectedAccount || busy === "run" || !writeConfirmationValid}
                                >
                                    Run confirmed write method
                                </Button>
                            ) : null}
                            <a className="legacy-link tools-legacy-link" href="/docs">
                                Open Swagger docs
                            </a>
                            <Button
                                icon={<Database size={16} />}
                                onClick={saveResponseAsDataset}
                                disabled={!probeDatasetPreview}
                            >
                                Save response as dataset
                            </Button>
                        </div>
                        {probeDatasetPreview ? (
                            <div className="tools-dataset-probe-preview" aria-label="Probe dataset preview">
                                <div>
                                    <strong>Tabular preview</strong>
                                    <span>
                                        {probeDatasetPreview.rows.length} rows · {probeDatasetPreview.columns.length} columns
                                    </span>
                                </div>
                                <DatasetPreviewTable
                                    columns={probeDatasetPreview.columns}
                                    rows={probeDatasetPreview.rows}
                                    maxRows={5}
                                />
                            </div>
                        ) : null}
                        <pre className="tools-response">{responseText || "No probe response yet."}</pre>
                    </div>
                </Panel>

                <Panel
                    title="Local datasets"
                    description={`${datasets.length} saved dataset${datasets.length === 1 ? "" : "s"} on this browser.`}
                    actions={
                        activeDataset ? (
                            <>
                                <Button
                                    icon={<UploadCloud size={16} />}
                                    onClick={() => void publishActiveDataset()}
                                    disabled={busy === "publish-dataset"}
                                >
                                    {busy === "publish-dataset" ? "Publishing" : "Publish shared dataset"}
                                </Button>
                                <Button icon={<Download size={16} />} onClick={() => downloadDatasetCsv(activeDataset)}>
                                    Download dataset CSV
                                </Button>
                                <Button variant="danger" icon={<Trash2 size={16} />} onClick={deleteActiveDataset}>
                                    Delete selected dataset
                                </Button>
                            </>
                        ) : undefined
                    }
                >
                    <div className="tools-dataset-layout">
                        <div className="tools-dataset-sidebar">
                            <div className="tools-phase1-dataset-loader">
                                <div>
                                    <strong>Phase 1 datasets</strong>
                                    <span>Import read-only campaign data into this local workspace.</span>
                                </div>
                                <div className="tools-phase1-dataset-actions">
                                    {PHASE1_DATASET_LOADERS.map((loader) => (
                                        <Button
                                            key={loader.id}
                                            icon={<Database size={16} />}
                                            onClick={() => void loadPhase1Dataset(loader)}
                                            disabled={loadingDatasetId === loader.id}
                                            aria-label={loader.ariaLabel}
                                        >
                                            {loadingDatasetId === loader.id ? "Loading" : loader.label}
                                        </Button>
                                    ))}
                                </div>
                                <div className="tools-phase1-csv-loader">
                                    <label>
                                        CSV group ID
                                        <input
                                            aria-label="Group member CSV group ID"
                                            value={groupMembersCsvGroupId}
                                            onChange={(event) => setGroupMembersCsvGroupId(event.target.value)}
                                            placeholder="group_id optional"
                                        />
                                    </label>
                                    <Button
                                        icon={<Download size={16} />}
                                        onClick={() => void loadGroupMembersCsvDataset()}
                                        disabled={loadingDatasetId === "groupMembersCsv"}
                                        aria-label="Load group members CSV export"
                                    >
                                        {loadingDatasetId === "groupMembersCsv" ? "Loading CSV" : "Load CSV export"}
                                    </Button>
                                </div>
                            </div>
                            <div className="tools-dataset-list" aria-label="Local datasets">
                                {datasets.length ? (
                                    datasets.map((dataset) => (
                                        <button
                                            key={dataset.id}
                                            type="button"
                                            className={`tools-dataset-row ${dataset.id === activeDataset?.id ? "active" : ""}`}
                                            onClick={() => setActiveDatasetId(dataset.id)}
                                        >
                                            <Database size={15} aria-hidden="true" />
                                            <span>
                                                <strong>{dataset.title}</strong>
                                                <small>
                                                    {dataset.rows.length} rows · {dataset.accountLabel}
                                                </small>
                                            </span>
                                        </button>
                                    ))
                                ) : (
                                    <div className="events-empty-state">
                                        <Database size={18} aria-hidden="true" />
                                        <span>No local datasets yet.</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {activeDataset ? (
                            <div className="tools-dataset-preview-card">
                                <header>
                                    <div>
                                        <strong>{activeDataset.title}</strong>
                                        <span>
                                            {activeDataset.columns.length} columns ·{" "}
                                            {new Date(activeDataset.createdAt).toLocaleString("vi-VN")}
                                        </span>
                                    </div>
                                    <Badge tone="info">{activeDataset.method}</Badge>
                                </header>
                                <DatasetPreviewTable columns={activeDataset.columns} rows={activeDataset.rows} maxRows={12} />
                            </div>
                        ) : null}
                    </div>
                </Panel>

                <Panel
                    title="Shared review datasets"
                    description={`${visibleSharedDatasets.length} published dataset${visibleSharedDatasets.length === 1 ? "" : "s"} from the server workspace.`}
                    actions={
                        <>
                            <Button
                                icon={<RefreshCcw size={16} />}
                                onClick={() => void loadSharedDatasets()}
                                disabled={busy === "shared-datasets"}
                            >
                                {busy === "shared-datasets" ? "Refreshing shared datasets" : "Refresh shared datasets"}
                            </Button>
                            {activeSharedDataset ? (
                                <>
                                    <Button
                                        icon={<Download size={16} />}
                                        onClick={() => downloadDatasetCsv(activeSharedDataset)}
                                    >
                                        Download shared CSV
                                    </Button>
                                    <Button
                                        variant="danger"
                                        icon={<Trash2 size={16} />}
                                        onClick={() => void deleteActiveSharedDataset()}
                                        disabled={busy === "delete-shared-dataset"}
                                    >
                                        {busy === "delete-shared-dataset"
                                            ? "Deleting shared dataset"
                                            : "Delete shared dataset"}
                                    </Button>
                                </>
                            ) : null}
                        </>
                    }
                >
                    <div className="tools-dataset-layout">
                        <div className="tools-dataset-sidebar">
                            <div className="tools-dataset-list" aria-label="Shared datasets">
                                {visibleSharedDatasets.length ? (
                                    visibleSharedDatasets.map((dataset) => (
                                        <button
                                            key={dataset.id}
                                            type="button"
                                            className={`tools-dataset-row ${dataset.id === activeSharedDataset?.id ? "active" : ""}`}
                                            onClick={() => setActiveSharedDatasetId(dataset.id)}
                                        >
                                            <Database size={15} aria-hidden="true" />
                                            <span>
                                                <strong>{dataset.title}</strong>
                                                <small>
                                                    {dataset.rows.length} rows · {dataset.accountLabel}
                                                </small>
                                            </span>
                                        </button>
                                    ))
                                ) : (
                                    <div className="events-empty-state">
                                        <Database size={18} aria-hidden="true" />
                                        <span>No shared datasets loaded yet.</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {activeSharedDataset ? (
                            <div className="tools-dataset-preview-card">
                                <header>
                                    <div>
                                        <strong>{activeSharedDataset.title}</strong>
                                        <span>
                                            Published{" "}
                                            {new Date(activeSharedDataset.publishedAt).toLocaleString("vi-VN")} ·{" "}
                                            {activeSharedDataset.columns.length} columns
                                        </span>
                                    </div>
                                    <Badge tone="info">{activeSharedDataset.method}</Badge>
                                </header>
                                <div className="tools-dataset-edit-row">
                                    <label>
                                        Shared dataset title
                                        <input
                                            value={sharedDatasetTitleDraft}
                                            onChange={(event) => setSharedDatasetTitleDraft(event.target.value)}
                                        />
                                    </label>
                                    <Button
                                        icon={<Pencil size={16} />}
                                        onClick={() => void renameActiveSharedDataset()}
                                        disabled={
                                            busy === "rename-shared-dataset" ||
                                            !sharedDatasetTitleDraft.trim() ||
                                            sharedDatasetTitleDraft.trim() === activeSharedDataset.title
                                        }
                                    >
                                        {busy === "rename-shared-dataset" ? "Renaming shared dataset" : "Rename shared dataset"}
                                    </Button>
                                </div>
                                <div className="button-row tools-actions">
                                    <Button
                                        icon={<Save size={16} />}
                                        onClick={() => void saveSharedDatasetRows()}
                                        disabled={busy === "save-shared-rows" || !sharedRowsDirty}
                                    >
                                        {busy === "save-shared-rows" ? "Saving shared rows" : "Save shared rows"}
                                    </Button>
                                </div>
                                <EditableDatasetPreviewTable
                                    columns={sharedDatasetColumnsDraft}
                                    rows={sharedDatasetRowsDraft}
                                    maxRows={12}
                                    onAddColumn={addSharedColumnDraft}
                                    onAddRow={addSharedRowDraft}
                                    onChangeColumn={updateSharedColumnDraft}
                                    onChange={updateSharedRowDraft}
                                    onRemoveColumn={removeSharedColumnDraft}
                                    onRemoveRow={removeSharedRowDraft}
                                />
                            </div>
                        ) : null}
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
                        mcpPanelErrorText
                            ? `MCP tools unavailable: ${mcpPanelErrorText}`
                            : `${filteredTools.length + filteredPayosTools.length} visible tool${
                                  filteredTools.length + filteredPayosTools.length === 1 ? "" : "s"
                              }.`
                    }
                    actions={
                        <div className="button-row tools-actions">
                            {selectedMcpConnected ? (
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
                            )}
                            {payosMcpConnected ? (
                                <Button
                                    variant="danger"
                                    icon={<Unplug size={16} />}
                                    onClick={disconnectPayosMcp}
                                    disabled={busy === "payos-mcp-disconnect" || busy === "load"}
                                    aria-label="Disconnect PayOS MCP"
                                >
                                    {busy === "payos-mcp-disconnect" ? "Disconnecting PayOS" : "Disconnect PayOS"}
                                </Button>
                            ) : (
                                <Button
                                    variant="primary"
                                    icon={<PlugZap size={16} />}
                                    onClick={connectPayosMcp}
                                    disabled={busy === "payos-mcp-connect" || busy === "load"}
                                    aria-label="Connect PayOS MCP"
                                >
                                    {busy === "payos-mcp-connect" ? "Connecting PayOS" : "Connect PayOS"}
                                </Button>
                            )}
                        </div>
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
                        <div className="tools-mcp-control-card">
                            <div>
                                <span>PayOS MCP</span>
                                <strong>{payosMcpConnected ? `${payosMcpToolCount} tools` : "Not connected"}</strong>
                                <small>
                                    {payosMcpConnected
                                        ? "Global payment tool connector is ready."
                                        : (payosMcpToolsError ?? "PayOS MCP is not connected.")}
                                </small>
                            </div>
                            <Badge tone={payosMcpConnected ? "success" : "neutral"}>
                                {payosMcpConnected ? "Connected" : "Not connected"}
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
                        <div className="tools-mcp-list" aria-label="PayOS MCP tools">
                            {filteredPayosTools.length ? (
                                filteredPayosTools.map((tool) => (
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
                                    <span>
                                        {payosMcpToolsError ? "No PayOS MCP tools loaded." : "No PayOS MCP tools match the search."}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </Panel>

                <Panel
                    title="PayOS payments"
                    description={`${payosPayments.length} tracked payment${payosPayments.length === 1 ? "" : "s"} from the local PayOS store.`}
                    actions={
                        <Button
                            icon={<RefreshCcw size={16} />}
                            onClick={() => void refreshPayosPaymentMonitor()}
                            disabled={busy === "payos-payments" || busy === "load"}
                        >
                            {busy === "payos-payments" ? "Refreshing PayOS payments" : "Refresh PayOS payments"}
                        </Button>
                    }
                >
                    <div className="form-stack">
                        <div className="tools-mcp-control-card">
                            <div>
                                <span>PayOS configuration</span>
                                <strong>{payosConfigured ? "Configured" : "Not configured"}</strong>
                                <small>{payosConfig.webhookUrl || payosConfig.localFallbackBaseUrl || "No webhook URL configured."}</small>
                            </div>
                            <Badge tone={payosConfigured ? "success" : "neutral"}>
                                {payosConfigured ? "Enabled" : "Disabled"}
                            </Badge>
                        </div>
                        <div className="tools-webhook-control">
                            <label>
                                PayOS webhook URL
                                <input
                                    value={payosWebhookDraft}
                                    onChange={(event) => setPayosWebhookDraft(event.target.value)}
                                    placeholder="https://example.com/payos/webhook"
                                />
                            </label>
                            <Button
                                icon={<Save size={16} />}
                                onClick={() => void registerPayosWebhook()}
                                disabled={
                                    busy === "load" ||
                                    busy === "payos-webhook-register" ||
                                    !payosWebhookDraft.trim()
                                }
                            >
                                {busy === "payos-webhook-register" ? "Registering PayOS webhook" : "Register PayOS webhook"}
                            </Button>
                        </div>
                        {payosPaymentsError ? <div className="validation-danger">{payosPaymentsError}</div> : null}
                        <div className="tools-payment-list" aria-label="PayOS payments">
                            {payosPayments.length ? (
                                payosPayments.map((payment) => {
                                    const paymentIdentifier = String(payment.orderCode);
                                    const isRefreshing = refreshingPayosIdentifier === paymentIdentifier;
                                    const isCancelling = cancellingPayosIdentifier === paymentIdentifier;
                                    const canCancelPayment =
                                        cancelPayosIdentifier === paymentIdentifier &&
                                        payosCancelReason.trim().length > 0 &&
                                        payosCancelConfirmation === PAYOS_CANCEL_CONFIRMATION_PHRASE;
                                    return (
                                        <article key={payment.orderCode} className="tools-payment-card">
                                            <header>
                                                <div>
                                                    <span>Order code {payment.orderCode}</span>
                                                    <strong>{payment.description || `Payment ${payment.orderCode}`}</strong>
                                                </div>
                                                <Badge tone={payment.status === "PAID" ? "success" : "neutral"}>
                                                    {payment.status || "UNKNOWN"}
                                                </Badge>
                                            </header>
                                            <dl className="tools-payment-meta">
                                                <div>
                                                    <dt>Amount</dt>
                                                    <dd>{formatPayosAmount(payment.amount)}</dd>
                                                </div>
                                                <div>
                                                    <dt>Remaining</dt>
                                                    <dd>{formatPayosAmount(payment.amountRemaining)}</dd>
                                                </div>
                                                <div>
                                                    <dt>Customer</dt>
                                                    <dd>{payment.customerName || payment.customerId || payment.accountId || "-"}</dd>
                                                </div>
                                                <div>
                                                    <dt>Updated</dt>
                                                    <dd>{formatPayosDate(payment.updatedAt) || "-"}</dd>
                                                </div>
                                            </dl>
                                            <div className="tools-payment-actions">
                                                <Button
                                                    variant="ghost"
                                                    icon={<RefreshCcw size={16} />}
                                                    onClick={() => void refreshPayosPayment(payment)}
                                                    disabled={
                                                        Boolean(refreshingPayosIdentifier) ||
                                                        busy === "load" ||
                                                        busy === "payos-payments"
                                                    }
                                                    aria-label={`Refresh PayOS payment ${paymentIdentifier}`}
                                                >
                                                    {isRefreshing ? "Refreshing payment" : "Refresh payment"}
                                                </Button>
                                                {payment.checkoutUrl ? (
                                                    <a className="legacy-link tools-legacy-link" href={payment.checkoutUrl}>
                                                        Open checkout URL
                                                    </a>
                                                ) : null}
                                                <Button
                                                    variant="danger"
                                                    icon={<ShieldAlert size={16} />}
                                                    onClick={() => preparePayosCancel(paymentIdentifier)}
                                                    disabled={Boolean(cancellingPayosIdentifier) || payment.status === "CANCELLED"}
                                                    aria-label={`Prepare PayOS cancel ${paymentIdentifier}`}
                                                >
                                                    Prepare cancel
                                                </Button>
                                            </div>
                                            {cancelPayosIdentifier === paymentIdentifier ? (
                                                <div className="tools-payment-cancel-panel">
                                                    <label>
                                                        PayOS cancel reason {paymentIdentifier}
                                                        <input
                                                            value={payosCancelReason}
                                                            onChange={(event) => setPayosCancelReason(event.target.value)}
                                                            placeholder="Customer requested cancellation"
                                                        />
                                                    </label>
                                                    <label>
                                                        PayOS cancel confirmation {paymentIdentifier}
                                                        <input
                                                            value={payosCancelConfirmation}
                                                            onChange={(event) => setPayosCancelConfirmation(event.target.value)}
                                                            placeholder={PAYOS_CANCEL_CONFIRMATION_PHRASE}
                                                        />
                                                    </label>
                                                    <Button
                                                        variant="danger"
                                                        icon={<ShieldAlert size={16} />}
                                                        onClick={() => void cancelPayosPayment(payment)}
                                                        disabled={!canCancelPayment || Boolean(cancellingPayosIdentifier)}
                                                        aria-label={`Cancel PayOS payment ${paymentIdentifier}`}
                                                    >
                                                        {isCancelling ? "Cancelling PayOS payment" : "Cancel payment"}
                                                    </Button>
                                                </div>
                                            ) : null}
                                        </article>
                                    );
                                })
                            ) : (
                                <div className="events-empty-state">
                                    <CreditCard size={18} aria-hidden="true" />
                                    <span>No PayOS payments tracked yet.</span>
                                </div>
                            )}
                        </div>
                    </div>
                </Panel>
            </section>
        </div>
    );
}
