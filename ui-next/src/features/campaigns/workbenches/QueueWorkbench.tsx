import { useEffect, useState } from "react";
import { CheckCircle2, Code2, Pencil, Play, PlusCircle, RefreshCw, Save, X } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type {
    ActionQueueCreateRequest,
    ActionQueueItem,
    ActionQueueStats,
    ActionQueueUpdateRequest,
    Phase1Account,
    QueueWorkbenchFilters,
} from "../campaignTypes";
import { filterQueueItems } from "./workbenchUtils";

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function statusTone(status: ActionQueueItem["status"]) {
    if (status === "success") return "success";
    if (status === "failed" || status === "blocked") return "danger";
    if (status === "running" || status === "approved") return "warning";
    return "neutral";
}

function formatDateTime(value?: string) {
    if (!value) return "Chưa có";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString("vi-VN");
}

function summarizeResult(value: unknown) {
    if (!value) return "";
    return JSON.stringify(value).slice(0, 120);
}

type QueueWorkbenchProps = {
    initialFilters?: QueueWorkbenchFilters;
};

type PendingRun =
    | {
          mode: "global";
      }
    | {
          mode: "action";
          actionId: string;
      }
    | {
          mode: "account";
          accountId: string;
      };

type ActionEditDraft = {
    account_id: string;
    campaign_id: string;
    template_id: string;
    target_type: string;
    target_id: string;
    payloadText: string;
};

type ActionCreateDraft = ActionEditDraft & {
    type: string;
};

const emptyActionEditDraft: ActionEditDraft = {
    account_id: "",
    campaign_id: "",
    template_id: "",
    target_type: "user",
    target_id: "",
    payloadText: "{}",
};
const emptyActionCreateDraft: ActionCreateDraft = {
    type: "send_message",
    ...emptyActionEditDraft,
};
const STALE_RUNNING_MS = 15 * 60 * 1000;
const DEFAULT_QUEUE_AUTO_REFRESH_MS = 15000;
const QUEUE_AUTO_REFRESH_OPTIONS = [
    { value: "5000", label: "5 giây" },
    { value: "10000", label: "10 giây" },
    { value: "15000", label: "15 giây" },
    { value: "30000", label: "30 giây" },
    { value: "60000", label: "60 giây" },
] as const;

function parseAutoRefreshIntervalMs(value: string) {
    const parsed = Number(value);
    return QUEUE_AUTO_REFRESH_OPTIONS.some((option) => Number(option.value) === parsed)
        ? parsed
        : DEFAULT_QUEUE_AUTO_REFRESH_MS;
}

function isSamePendingRun(current: PendingRun | undefined, next: PendingRun) {
    if (!current || current.mode !== next.mode) return false;
    if (current.mode === "global" && next.mode === "global") return true;
    if (current.mode === "action" && next.mode === "action") return current.actionId === next.actionId;
    if (current.mode === "account" && next.mode === "account") return current.accountId === next.accountId;
    return false;
}

function isEditableAction(item: ActionQueueItem) {
    return item.status === "queued" || item.status === "approved";
}

function isRetryAction(item: ActionQueueItem | undefined) {
    return item?.status === "failed" || item?.status === "blocked";
}

function isStaleRunningAction(item: ActionQueueItem) {
    if (item.status !== "running" || !item.started_at) return false;
    const startedAt = new Date(item.started_at).getTime();
    return Number.isFinite(startedAt) && Date.now() - startedAt > STALE_RUNNING_MS;
}

function isDuplicateQueueIssue(item: ActionQueueItem) {
    const issueText = [item.reason, item.error].filter(Boolean).join(" ").toLowerCase();
    return issueText.includes("duplicate") || issueText.includes("trùng");
}

function queueIssueHints(item: ActionQueueItem) {
    const hints: Array<{ label: string; tone: "stale" | "duplicate" }> = [];
    if (isStaleRunningAction(item)) hints.push({ label: "chạy quá lâu", tone: "stale" });
    if (isDuplicateQueueIssue(item)) hints.push({ label: "trùng / bỏ qua", tone: "duplicate" });
    return hints;
}

function queueRowClassName(item: ActionQueueItem) {
    if (item.status === "failed" || item.status === "blocked") return "queue-row-failed";
    if (isStaleRunningAction(item)) return "queue-row-stale";
    if (isDuplicateQueueIssue(item)) return "queue-row-duplicate";
    return undefined;
}

function payloadToText(payload: ActionQueueItem["payload"]) {
    return JSON.stringify(payload ?? {}, null, 2);
}

function statCount(stats: ActionQueueStats | undefined, status: string) {
    return stats?.by_status?.[status] ?? 0;
}

function hasBackendStats(stats: ActionQueueStats | undefined) {
    if (!stats) return false;
    return (
        Number.isFinite(stats.total) ||
        Object.keys(stats.by_status ?? {}).length > 0 ||
        Object.keys(stats.by_type ?? {}).length > 0
    );
}

function topQueueType(stats: ActionQueueStats | undefined) {
    return Object.entries(stats?.by_type ?? {}).sort((left, right) => right[1] - left[1])[0];
}

function accountOptionLabel(account: Phase1Account) {
    return [account.display_name, account.account_id, account.role, account.status].filter(Boolean).join(" - ");
}

export function QueueWorkbench({ initialFilters = {} }: QueueWorkbenchProps) {
    const [items, setItems] = useState<ActionQueueItem[]>([]);
    const [queueStats, setQueueStats] = useState<ActionQueueStats>();
    const [queueStatsMessage, setQueueStatsMessage] = useState("");
    const [accounts, setAccounts] = useState<Phase1Account[]>([]);
    const [accountListMessage, setAccountListMessage] = useState("Đang tải account...");
    const [status, setStatus] = useState(initialFilters.status ?? "");
    const [accountId, setAccountId] = useState(initialFilters.accountId ?? "");
    const [campaignId, setCampaignId] = useState(initialFilters.campaignId ?? "");
    const [type, setType] = useState(initialFilters.type ?? "");
    const [search, setSearch] = useState(initialFilters.search ?? "");
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [detailId, setDetailId] = useState("");
    const [createDraft, setCreateDraft] = useState<ActionCreateDraft>(emptyActionCreateDraft);
    const [creatingAction, setCreatingAction] = useState(false);
    const [editingId, setEditingId] = useState("");
    const [editDraft, setEditDraft] = useState<ActionEditDraft>(emptyActionEditDraft);
    const [savingEdit, setSavingEdit] = useState(false);
    const [pendingRun, setPendingRun] = useState<PendingRun>();
    const [message, setMessage] = useState("Tải hàng đợi để kiểm lỗi và chạy từng account.");
    const [autoRefresh, setAutoRefresh] = useState(false);
    const [autoRefreshInterval, setAutoRefreshInterval] = useState(String(DEFAULT_QUEUE_AUTO_REFRESH_MS));

    async function loadQueue(successMessage?: string, options: { preservePendingRun?: boolean } = {}) {
        try {
            const data = await campaignApi.actionQueue();
            setItems(data);
            if (!options.preservePendingRun) setPendingRun(undefined);
            setSelectedIds((current) => new Set([...current].filter((id) => data.some((item) => item.action_id === id))));
            setEditingId((current) => (current && data.some((item) => item.action_id === current) ? current : ""));
            setMessage(successMessage ?? `Đã tải ${data.length} action.`);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    async function loadQueueStats() {
        try {
            setQueueStats(await campaignApi.actionQueueStats());
            setQueueStatsMessage("");
        } catch (error) {
            setQueueStats(undefined);
            setQueueStatsMessage(errorMessage(error));
        }
    }

    async function loadAccounts() {
        try {
            const data = await campaignApi.phase1Accounts();
            const nextAccounts = Array.isArray(data) ? data : [];
            setAccounts(nextAccounts);
            setAccountListMessage(
                nextAccounts.length ? `${nextAccounts.length} account sẵn sàng chọn` : "Chưa có account để gợi ý",
            );
        } catch (error) {
            setAccounts([]);
            setAccountListMessage(`Không tải được account: ${errorMessage(error)}`);
        }
    }

    useEffect(() => {
        void loadQueue();
        void loadQueueStats();
        void loadAccounts();
    }, []);

    useEffect(() => {
        if (!autoRefresh) return undefined;

        const intervalMs = parseAutoRefreshIntervalMs(autoRefreshInterval);
        const intervalId = window.setInterval(() => {
            if (typeof document !== "undefined" && document.hidden) return;
            void loadQueue(undefined, { preservePendingRun: true });
            void loadQueueStats();
        }, intervalMs);

        return () => window.clearInterval(intervalId);
    }, [autoRefresh, autoRefreshInterval]);

    async function runNextGlobal() {
        const nextRun: PendingRun = { mode: "global" };
        if (!isSamePendingRun(pendingRun, nextRun)) {
            setPendingRun(nextRun);
            setMessage("Xác nhận chạy action tiếp theo toàn hệ thống. Bấm Xác nhận run next global để chạy thật.");
            return;
        }
        try {
            const result = await campaignApi.runNextAnyAction();
            setPendingRun(undefined);
            await loadQueue(`Global run-next result: ${JSON.stringify(result).slice(0, 240)}`);
        } catch (error) {
            setPendingRun(undefined);
            setMessage(errorMessage(error));
        }
    }

    async function runNext() {
        const trimmedAccountId = accountId.trim();
        if (!trimmedAccountId) {
            setPendingRun(undefined);
            setMessage("Nhập account id trước khi chạy action tiếp theo.");
            return;
        }
        const nextRun: PendingRun = { mode: "account", accountId: trimmedAccountId };
        if (!isSamePendingRun(pendingRun, nextRun)) {
            setPendingRun(nextRun);
            setMessage(`Xác nhận run next cho ${trimmedAccountId}. Bấm Xác nhận run next để chạy thật.`);
            return;
        }
        try {
            const result = await campaignApi.runNextAction(trimmedAccountId);
            setPendingRun(undefined);
            await loadQueue(`Run-next result: ${JSON.stringify(result).slice(0, 240)}`);
        } catch (error) {
            setPendingRun(undefined);
            setMessage(errorMessage(error));
        }
    }

    async function runAction(actionId: string) {
        const nextRun: PendingRun = { mode: "action", actionId };
        if (!isSamePendingRun(pendingRun, nextRun)) {
            const runVerb = isRetryAction(items.find((item) => item.action_id === actionId)) ? "chạy lại" : "chạy";
            setPendingRun(nextRun);
            setMessage(`Xác nhận ${runVerb} ${actionId}. Bấm Xác nhận ${runVerb} ${actionId} để chạy thật.`);
            return;
        }
        try {
            const result = await campaignApi.runAction(actionId);
            setPendingRun(undefined);
            await loadQueue(`Đã chạy ${actionId}: ${JSON.stringify(result).slice(0, 180)}`);
        } catch (error) {
            setPendingRun(undefined);
            setMessage(errorMessage(error));
        }
    }

    function startEditingAction(item: ActionQueueItem) {
        setPendingRun(undefined);
        setEditingId(item.action_id);
        setDetailId(item.action_id);
        setEditDraft({
            account_id: item.account_id ?? "",
            campaign_id: item.campaign_id ?? "",
            template_id: item.template_id ?? "",
            target_type: item.target_type ?? "user",
            target_id: item.target_id ?? "",
            payloadText: payloadToText(item.payload),
        });
        setMessage(`Đang sửa action ${item.action_id}. Save chỉ cập nhật hàng đợi, không tự duyệt/chạy.`);
    }

    function closeActionEditor() {
        setEditingId("");
        setEditDraft(emptyActionEditDraft);
        setSavingEdit(false);
    }

    async function createManualAction() {
        let payload: unknown;
        try {
            payload = JSON.parse(createDraft.payloadText.trim() || "{}");
        } catch (error) {
            setMessage(`Payload JSON không hợp lệ: ${errorMessage(error)}`);
            return;
        }

        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            setMessage("Payload JSON phải là object.");
            return;
        }

        const body: ActionQueueCreateRequest = {
            type: createDraft.type.trim(),
            account_id: createDraft.account_id.trim(),
            campaign_id: createDraft.campaign_id.trim() || undefined,
            template_id: createDraft.template_id.trim() || undefined,
            target_type: createDraft.target_type.trim(),
            target_id: createDraft.target_id.trim(),
            payload: payload as Record<string, unknown>,
        };

        if (!body.type || !body.account_id || !body.target_type || !body.target_id) {
            setMessage("Type, account, target type và target id là bắt buộc trước khi tạo action.");
            return;
        }

        try {
            setCreatingAction(true);
            const created = await campaignApi.createAction(body);
            setItems((current) => [created, ...current.filter((item) => item.action_id !== created.action_id)]);
            setDetailId(created.action_id);
            setCreateDraft(emptyActionCreateDraft);
            setMessage(`Đã tạo action ${created.action_id} chờ duyệt.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setCreatingAction(false);
        }
    }

    async function saveActionEdit() {
        if (!editingId) return;
        let payload: unknown;
        try {
            payload = JSON.parse(editDraft.payloadText.trim() || "{}");
        } catch (error) {
            setMessage(`Payload JSON không hợp lệ: ${errorMessage(error)}`);
            return;
        }

        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            setMessage("Payload JSON phải là object.");
            return;
        }

        const body: ActionQueueUpdateRequest = {
            account_id: editDraft.account_id.trim(),
            campaign_id: editDraft.campaign_id.trim() || undefined,
            template_id: editDraft.template_id.trim() || undefined,
            target_type: editDraft.target_type.trim(),
            target_id: editDraft.target_id.trim(),
            payload: payload as Record<string, unknown>,
        };

        if (!body.account_id || !body.target_type || !body.target_id) {
            setMessage("Account, target type và target id là bắt buộc trước khi lưu action.");
            return;
        }

        try {
            setSavingEdit(true);
            const updated = await campaignApi.updateAction(editingId, body);
            setItems((current) => current.map((item) => (item.action_id === updated.action_id ? updated : item)));
            setDetailId(updated.action_id);
            setEditDraft({
                account_id: updated.account_id ?? "",
                campaign_id: updated.campaign_id ?? "",
                template_id: updated.template_id ?? "",
                target_type: updated.target_type ?? "user",
                target_id: updated.target_id ?? "",
                payloadText: payloadToText(updated.payload),
            });
            setMessage(`Đã cập nhật action ${updated.action_id}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setSavingEdit(false);
        }
    }

    async function approveAction(actionId: string) {
        try {
            await campaignApi.approveAction(actionId);
            await loadQueue(`Đã duyệt ${actionId}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    async function approveSelected() {
        const selectedQueuedIds = items
            .filter((item) => selectedIds.has(item.action_id) && item.status === "queued")
            .map((item) => item.action_id);
        if (!selectedQueuedIds.length) {
            setMessage("Chọn ít nhất một action queued để duyệt.");
            return;
        }

        let approved = 0;
        for (const actionId of selectedQueuedIds) {
            try {
                await campaignApi.approveAction(actionId);
                approved += 1;
            } catch (error) {
                setMessage(`Duyệt ${actionId} lỗi: ${errorMessage(error)}`);
                await loadQueue();
                return;
            }
        }

        setSelectedIds(new Set());
        await loadQueue(`Đã duyệt ${approved}/${selectedQueuedIds.length} action đã chọn.`);
    }

    const filtered = filterQueueItems(items, { status, accountId, campaignId, type, search });
    const visibleIds = filtered.map((item) => item.action_id);
    const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
    const selectedCount = selectedIds.size;
    const detailItem = items.find((item) => item.action_id === detailId);
    const queueTypes = Array.from(new Set(items.map((item) => item.type))).sort();
    const counts = items.reduce<Record<string, number>>((acc, item) => {
        acc[item.status] = (acc[item.status] ?? 0) + 1;
        return acc;
    }, {});
    const pendingCount = (counts.queued ?? 0) + (counts.approved ?? 0);
    const doneCount = counts.success ?? 0;
    const failedCount = (counts.failed ?? 0) + (counts.blocked ?? 0);
    const skippedCount = counts.skipped ?? 0;
    const filteredCounts = filtered.reduce<Record<string, number>>((acc, item) => {
        acc[item.status] = (acc[item.status] ?? 0) + 1;
        return acc;
    }, {});
    const filteredQueuedCount = filteredCounts.queued ?? 0;
    const filteredIssueCount = (filteredCounts.failed ?? 0) + (filteredCounts.blocked ?? 0);
    const pendingAccountRun = pendingRun?.mode === "account" && pendingRun.accountId === accountId.trim();
    const backendTotal = Number.isFinite(queueStats?.total) ? queueStats?.total ?? 0 : items.length;
    const backendQueuedCount = statCount(queueStats, "queued");
    const backendIssueCount = statCount(queueStats, "failed") + statCount(queueStats, "blocked");
    const backendTopType = topQueueType(queueStats);
    const pendingGlobalRun = pendingRun?.mode === "global";

    function toggleSelected(actionId: string, checked: boolean) {
        setSelectedIds((current) => {
            const next = new Set(current);
            if (checked) next.add(actionId);
            else next.delete(actionId);
            return next;
        });
    }

    function toggleVisible(checked: boolean) {
        setSelectedIds((current) => {
            const next = new Set(current);
            for (const id of visibleIds) {
                if (checked) next.add(id);
                else next.delete(id);
            }
            return next;
        });
    }

    return (
        <section className="workbench-grid">
            <Panel
                title="Hàng đợi/Kiểm lỗi"
                description="Broad execution chỉ nằm ở màn này và cần account rõ ràng."
            >
                <div className="form-stack">
                    <datalist id="queue-account-options">
                        {accounts.map((account) => (
                            <option
                                key={account.account_id}
                                value={account.account_id}
                                label={accountOptionLabel(account)}
                            />
                        ))}
                    </datalist>
                    <label>
                        Account ID để run-next
                        <input
                            list="queue-account-options"
                            value={accountId}
                            onChange={(event) => {
                                setPendingRun(undefined);
                                setAccountId(event.target.value);
                            }}
                            placeholder="638758290572055343"
                        />
                    </label>
                    <Badge tone={accounts.length ? "success" : "neutral"}>{accountListMessage}</Badge>
                    <label>
                        Campaign ID
                        <input
                            value={campaignId}
                            onChange={(event) => setCampaignId(event.target.value)}
                            placeholder="camp_june"
                        />
                    </label>
                    <label>
                        Lọc trạng thái
                        <select value={status} onChange={(event) => setStatus(event.target.value)}>
                            <option value="">Tất cả</option>
                            <option value="queued">queued</option>
                            <option value="approved">approved</option>
                            <option value="running">running</option>
                            <option value="failed">failed</option>
                            <option value="blocked">blocked</option>
                            <option value="issues">failed + blocked</option>
                            <option value="skipped">skipped</option>
                        </select>
                    </label>
                    <label>
                        Lọc loại
                        <select value={type} onChange={(event) => setType(event.target.value)}>
                            <option value="">Tất cả</option>
                            {queueTypes.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Tìm action
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="action, target, template, lỗi"
                        />
                    </label>
                    <div className="button-row">
                        <Button
                            icon={<RefreshCw size={16} aria-hidden="true" />}
                            onClick={() => {
                                void loadQueue();
                                void loadQueueStats();
                            }}
                        >
                            Làm mới
                        </Button>
                        <Button
                            variant={pendingAccountRun ? "danger" : "primary"}
                            icon={<Play size={16} aria-hidden="true" />}
                            onClick={runNext}
                        >
                            {pendingAccountRun ? "Xác nhận run next" : "Run next"}
                        </Button>
                        <Button
                            variant={pendingGlobalRun ? "danger" : "secondary"}
                            icon={<Play size={16} aria-hidden="true" />}
                            onClick={() => void runNextGlobal()}
                        >
                            {pendingGlobalRun ? "Xác nhận run next global" : "Run next global"}
                        </Button>
                        <label className="inline-checkbox queue-auto-refresh-toggle">
                            <input
                                type="checkbox"
                                checked={autoRefresh}
                                onChange={(event) => setAutoRefresh(event.target.checked)}
                            />
                            <span>Tự làm mới hàng đợi</span>
                        </label>
                        <label className="queue-auto-refresh-interval">
                            Chu kỳ tự làm mới
                            <select
                                value={autoRefreshInterval}
                                onChange={(event) => setAutoRefreshInterval(event.target.value)}
                            >
                                {QUEUE_AUTO_REFRESH_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <div className="queue-create-panel" aria-label="Tạo action queued thủ công">
                        <header>
                            <div>
                                <p className="eyebrow">Manual queued action</p>
                                <h3>Tạo action chờ duyệt</h3>
                            </div>
                            <Badge tone="warning">queued only</Badge>
                        </header>
                        <div className="queue-edit-grid">
                            <label>
                                New action type
                                <select
                                    value={createDraft.type}
                                    onChange={(event) =>
                                        setCreateDraft((current) => ({ ...current, type: event.target.value }))
                                    }
                                >
                                    <option value="send_message">send_message</option>
                                    <option value="post_group">post_group</option>
                                    <option value="invite_group">invite_group</option>
                                    <option value="send_friend_request">send_friend_request</option>
                                    <option value="inspect_group">inspect_group</option>
                                    <option value="resolve_phone">resolve_phone</option>
                                </select>
                            </label>
                            <label>
                                New action account
                                <input
                                    list="queue-account-options"
                                    value={createDraft.account_id}
                                    onChange={(event) =>
                                        setCreateDraft((current) => ({ ...current, account_id: event.target.value }))
                                    }
                                    placeholder="bot_1"
                                />
                            </label>
                            <label>
                                New action campaign
                                <input
                                    value={createDraft.campaign_id}
                                    onChange={(event) =>
                                        setCreateDraft((current) => ({ ...current, campaign_id: event.target.value }))
                                    }
                                    placeholder="camp_manual"
                                />
                            </label>
                            <label>
                                New action template
                                <input
                                    value={createDraft.template_id}
                                    onChange={(event) =>
                                        setCreateDraft((current) => ({ ...current, template_id: event.target.value }))
                                    }
                                    placeholder="tmpl_optional"
                                />
                            </label>
                            <label>
                                New action target type
                                <select
                                    value={createDraft.target_type}
                                    onChange={(event) =>
                                        setCreateDraft((current) => ({ ...current, target_type: event.target.value }))
                                    }
                                >
                                    <option value="user">user</option>
                                    <option value="group">group</option>
                                    <option value="phone">phone</option>
                                    <option value="group_link">group_link</option>
                                </select>
                            </label>
                            <label>
                                New action target id
                                <input
                                    value={createDraft.target_id}
                                    onChange={(event) =>
                                        setCreateDraft((current) => ({ ...current, target_id: event.target.value }))
                                    }
                                    placeholder="uid hoặc group id"
                                />
                            </label>
                        </div>
                        <label className="queue-edit-payload">
                            New action payload JSON
                            <textarea
                                value={createDraft.payloadText}
                                onChange={(event) =>
                                    setCreateDraft((current) => ({ ...current, payloadText: event.target.value }))
                                }
                            />
                        </label>
                        <div className="queue-edit-actions">
                            <Button
                                variant="primary"
                                icon={<PlusCircle size={16} aria-hidden="true" />}
                                onClick={() => void createManualAction()}
                                disabled={creatingAction}
                            >
                                Create queued action
                            </Button>
                            <Badge tone="neutral">review before approval</Badge>
                        </div>
                    </div>
                    <div className="queue-bulk-panel">
                        <Badge tone={selectedCount ? "info" : "neutral"}>{selectedCount} đã chọn</Badge>
                        <Button onClick={() => toggleVisible(true)} disabled={!visibleIds.length}>
                            Chọn kết quả lọc
                        </Button>
                        <Button onClick={() => toggleVisible(false)} disabled={!selectedCount}>
                            Bỏ chọn
                        </Button>
                        <Button icon={<CheckCircle2 size={16} aria-hidden="true" />} onClick={approveSelected}>
                            Duyệt đã chọn
                        </Button>
                    </div>
                    {hasBackendStats(queueStats) || queueStatsMessage ? (
                        <div className="queue-backend-stats" aria-label="Tóm tắt backend hàng đợi">
                            <div>
                                <span>Backend queue</span>
                                <strong>{backendTotal} action</strong>
                            </div>
                            <Badge tone={backendQueuedCount ? "warning" : "neutral"}>
                                {backendQueuedCount} queued backend
                            </Badge>
                            <Badge tone={backendIssueCount ? "danger" : "neutral"}>
                                {backendIssueCount} lỗi/chặn backend
                            </Badge>
                            {backendTopType ? (
                                <Badge tone="info">
                                    {backendTopType[0]} {backendTopType[1]}
                                </Badge>
                            ) : null}
                            {queueStatsMessage ? <span className="validation-danger">{queueStatsMessage}</span> : null}
                        </div>
                    ) : null}
                    <div className="queue-filter-summary" aria-label="Tóm tắt kết quả lọc">
                        <Badge tone={filtered.length === items.length ? "neutral" : "info"}>
                            Kết quả lọc {filtered.length}/{items.length} action
                        </Badge>
                        <Badge tone={filteredQueuedCount ? "warning" : "neutral"}>
                            {filteredQueuedCount} queued trong lọc
                        </Badge>
                        <Badge tone={filteredIssueCount ? "danger" : "neutral"}>
                            {filteredIssueCount} lỗi/chặn trong lọc
                        </Badge>
                    </div>
                    <div className="queue-kpi-grid" aria-label="Tóm tắt hàng đợi">
                        <button type="button" onClick={() => setStatus(status === "queued" ? "" : "queued")}>
                            <span>Đang chờ</span>
                            <strong>{pendingCount}</strong>
                            <small>{counts.queued ?? 0} chờ + {counts.approved ?? 0} đã duyệt</small>
                        </button>
                        <button type="button" onClick={() => setStatus(status === "running" ? "" : "running")}>
                            <span>Đang chạy</span>
                            <strong>{counts.running ?? 0}</strong>
                            <small>Worker đang xử lý</small>
                        </button>
                        <button type="button" onClick={() => setStatus(status === "success" ? "" : "success")}>
                            <span>Thành công</span>
                            <strong>{doneCount}</strong>
                            <small>Đã hoàn tất</small>
                        </button>
                        <button type="button" onClick={() => setStatus(status === "issues" ? "" : "issues")}>
                            <span>Lỗi / bị chặn</span>
                            <strong>{failedCount}</strong>
                            <small>{counts.failed ?? 0} lỗi + {counts.blocked ?? 0} chặn</small>
                        </button>
                        <button type="button" onClick={() => setStatus(status === "skipped" ? "" : "skipped")}>
                            <span>Bỏ qua</span>
                            <strong>{skippedCount}</strong>
                            <small>{skippedCount} action đã bỏ qua</small>
                        </button>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                {editingId ? (
                    <div className="queue-edit-panel" aria-label={`Sửa action ${editingId}`}>
                        <header>
                            <div>
                                <p className="eyebrow">Edit queued action</p>
                                <h3>{editingId}</h3>
                            </div>
                            <Button icon={<X size={16} aria-hidden="true" />} onClick={closeActionEditor}>
                                Đóng
                            </Button>
                        </header>
                        <div className="queue-edit-grid">
                            <label>
                                Edit action account
                                <input
                                    list="queue-account-options"
                                    value={editDraft.account_id}
                                    onChange={(event) =>
                                        setEditDraft((current) => ({ ...current, account_id: event.target.value }))
                                    }
                                />
                            </label>
                            <label>
                                Edit action campaign
                                <input
                                    value={editDraft.campaign_id}
                                    onChange={(event) =>
                                        setEditDraft((current) => ({ ...current, campaign_id: event.target.value }))
                                    }
                                />
                            </label>
                            <label>
                                Edit action template
                                <input
                                    value={editDraft.template_id}
                                    onChange={(event) =>
                                        setEditDraft((current) => ({ ...current, template_id: event.target.value }))
                                    }
                                />
                            </label>
                            <label>
                                Edit action target type
                                <select
                                    value={editDraft.target_type}
                                    onChange={(event) =>
                                        setEditDraft((current) => ({ ...current, target_type: event.target.value }))
                                    }
                                >
                                    <option value="user">user</option>
                                    <option value="group">group</option>
                                    <option value="phone">phone</option>
                                    <option value="group_link">group_link</option>
                                </select>
                            </label>
                            <label>
                                Edit action target id
                                <input
                                    value={editDraft.target_id}
                                    onChange={(event) =>
                                        setEditDraft((current) => ({ ...current, target_id: event.target.value }))
                                    }
                                />
                            </label>
                        </div>
                        <label className="queue-edit-payload">
                            Edit action payload JSON
                            <textarea
                                value={editDraft.payloadText}
                                onChange={(event) =>
                                    setEditDraft((current) => ({ ...current, payloadText: event.target.value }))
                                }
                            />
                        </label>
                        <div className="queue-edit-actions">
                            <Button
                                variant="primary"
                                icon={<Save size={16} aria-hidden="true" />}
                                onClick={() => void saveActionEdit()}
                                disabled={savingEdit}
                            >
                                Save action edit
                            </Button>
                            <Badge tone="neutral">queued/approved only</Badge>
                        </div>
                    </div>
                ) : null}
                <TableWrap>
                    <table className="data-table queue-review-table">
                        <thead>
                            <tr>
                                <th>
                                    <label className="table-checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={allVisibleSelected}
                                            onChange={(event) => toggleVisible(event.target.checked)}
                                            aria-label="Chọn tất cả action đang hiển thị"
                                        />
                                    </label>
                                </th>
                                <th>Action</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Thao tác</th>
                                <th>Campaign</th>
                                <th>Account</th>
                                <th>Target</th>
                                <th>Updated</th>
                                <th>Validation</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.slice(0, 100).map((item) => {
                                const pendingActionRun =
                                    pendingRun?.mode === "action" && pendingRun.actionId === item.action_id;
                                const issueHints = queueIssueHints(item);
                                const runActionLabel = pendingActionRun
                                    ? `Xác nhận ${isRetryAction(item) ? "chạy lại" : "chạy"}`
                                    : isRetryAction(item)
                                        ? "Chạy lại"
                                        : "Chạy";
                                return (
                                    <tr key={item.action_id} className={queueRowClassName(item)}>
                                        <td>
                                            <label className="table-checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.has(item.action_id)}
                                                    onChange={(event) =>
                                                        toggleSelected(item.action_id, event.target.checked)
                                                    }
                                                    aria-label={`Chọn ${item.action_id}`}
                                                />
                                            </label>
                                        </td>
                                        <td>
                                            <strong>{item.action_id}</strong>
                                            <span>{item.template_id || "Chưa có template"}</span>
                                        </td>
                                        <td>{item.type}</td>
                                        <td>
                                            <div className="queue-status-cell">
                                                <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                                                {issueHints.map((hint) => (
                                                    <span
                                                        key={hint.label}
                                                        className={`queue-status-hint queue-status-hint-${hint.tone}`}
                                                    >
                                                        {hint.label}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="table-action-row">
                                                {item.status === "queued" ? (
                                                    <Button
                                                        className="compact-button"
                                                        icon={<CheckCircle2 size={14} aria-hidden="true" />}
                                                        onClick={() => void approveAction(item.action_id)}
                                                    >
                                                        Duyệt
                                                    </Button>
                                                ) : null}
                                                {isEditableAction(item) ? (
                                                    <Button
                                                        className="compact-button"
                                                        icon={<Pencil size={14} aria-hidden="true" />}
                                                        onClick={() => startEditingAction(item)}
                                                        aria-label={`Sửa action ${item.action_id}`}
                                                    >
                                                        Sửa
                                                    </Button>
                                                ) : null}
                                                <Button
                                                    variant={pendingActionRun ? "danger" : "secondary"}
                                                    className="compact-button"
                                                    icon={<Play size={14} aria-hidden="true" />}
                                                    onClick={() => void runAction(item.action_id)}
                                                    aria-label={`${runActionLabel} ${item.action_id}`}
                                                >
                                                    {runActionLabel}
                                                </Button>
                                                <Button
                                                    className="compact-button"
                                                    icon={<Code2 size={14} aria-hidden="true" />}
                                                    onClick={() => setDetailId(item.action_id)}
                                                    aria-label={`Xem JSON ${item.action_id}`}
                                                >
                                                    JSON
                                                </Button>
                                            </div>
                                        </td>
                                        <td>{item.campaign_id || "Chưa có"}</td>
                                        <td>{item.account_id || "Chưa có"}</td>
                                        <td>
                                            {item.target_type || "target"}
                                            <span>{item.target_id || "Chưa có"}</span>
                                        </td>
                                        <td>{formatDateTime(item.updated_at)}</td>
                                        <td>
                                            {item.error || item.reason || summarizeResult(item.result) || "Không có lỗi"}
                                        </td>
                                    </tr>
                                );
                            })}
                            {!filtered.length ? (
                                <tr>
                                    <td colSpan={10}>Không có action phù hợp.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
                <div className="queue-json-panel">
                    <h3>JSON thao tác</h3>
                    {detailItem ? (
                        <pre>{JSON.stringify(detailItem, null, 2)}</pre>
                    ) : (
                        <p className="muted-text">Chọn JSON ở một dòng để kiểm payload, lỗi và kết quả raw.</p>
                    )}
                </div>
            </Panel>
        </section>
    );
}
