import { useEffect, useState } from "react";
import { CheckCircle2, Code2, Play, RefreshCw } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { ActionQueueItem, QueueWorkbenchFilters } from "../campaignTypes";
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
          mode: "action";
          actionId: string;
      }
    | {
          mode: "account";
          accountId: string;
      };

function isSamePendingRun(current: PendingRun | undefined, next: PendingRun) {
    if (!current || current.mode !== next.mode) return false;
    if (current.mode === "action" && next.mode === "action") return current.actionId === next.actionId;
    if (current.mode === "account" && next.mode === "account") return current.accountId === next.accountId;
    return false;
}

export function QueueWorkbench({ initialFilters = {} }: QueueWorkbenchProps) {
    const [items, setItems] = useState<ActionQueueItem[]>([]);
    const [status, setStatus] = useState(initialFilters.status ?? "");
    const [accountId, setAccountId] = useState(initialFilters.accountId ?? "");
    const [campaignId, setCampaignId] = useState(initialFilters.campaignId ?? "");
    const [type, setType] = useState(initialFilters.type ?? "");
    const [search, setSearch] = useState(initialFilters.search ?? "");
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [detailId, setDetailId] = useState("");
    const [pendingRun, setPendingRun] = useState<PendingRun>();
    const [message, setMessage] = useState("Tải hàng đợi để kiểm lỗi và chạy từng account.");

    async function loadQueue(successMessage?: string) {
        try {
            const data = await campaignApi.actionQueue();
            setItems(data);
            setPendingRun(undefined);
            setSelectedIds((current) => new Set([...current].filter((id) => data.some((item) => item.action_id === id))));
            setMessage(successMessage ?? `Đã tải ${data.length} action.`);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    useEffect(() => {
        void loadQueue();
    }, []);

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
            setMessage(`Run-next result: ${JSON.stringify(result).slice(0, 240)}`);
            await loadQueue();
        } catch (error) {
            setPendingRun(undefined);
            setMessage(errorMessage(error));
        }
    }

    async function runAction(actionId: string) {
        const nextRun: PendingRun = { mode: "action", actionId };
        if (!isSamePendingRun(pendingRun, nextRun)) {
            setPendingRun(nextRun);
            setMessage(`Xác nhận chạy ${actionId}. Bấm Xác nhận chạy ${actionId} để chạy thật.`);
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
    const filteredCounts = filtered.reduce<Record<string, number>>((acc, item) => {
        acc[item.status] = (acc[item.status] ?? 0) + 1;
        return acc;
    }, {});
    const filteredQueuedCount = filteredCounts.queued ?? 0;
    const filteredIssueCount = (filteredCounts.failed ?? 0) + (filteredCounts.blocked ?? 0);
    const pendingAccountRun = pendingRun?.mode === "account" && pendingRun.accountId === accountId.trim();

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
                    <label>
                        Account ID để run-next
                        <input
                            value={accountId}
                            onChange={(event) => {
                                setPendingRun(undefined);
                                setAccountId(event.target.value);
                            }}
                            placeholder="638758290572055343"
                        />
                    </label>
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
                        <Button icon={<RefreshCw size={16} aria-hidden="true" />} onClick={() => void loadQueue()}>
                            Làm mới
                        </Button>
                        <Button
                            variant={pendingAccountRun ? "danger" : "primary"}
                            icon={<Play size={16} aria-hidden="true" />}
                            onClick={runNext}
                        >
                            {pendingAccountRun ? "Xác nhận run next" : "Run next"}
                        </Button>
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
                        <button type="button" onClick={() => setStatus(status === "failed" ? "" : "failed")}>
                            <span>Lỗi / bị chặn</span>
                            <strong>{failedCount}</strong>
                            <small>{counts.failed ?? 0} lỗi + {counts.blocked ?? 0} chặn</small>
                        </button>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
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
                                return (
                                    <tr key={item.action_id}>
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
                                            <Badge tone={statusTone(item.status)}>{item.status}</Badge>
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
                                                <Button
                                                    variant={pendingActionRun ? "danger" : "secondary"}
                                                    className="compact-button"
                                                    icon={<Play size={14} aria-hidden="true" />}
                                                    onClick={() => void runAction(item.action_id)}
                                                    aria-label={`${pendingActionRun ? "Xác nhận chạy" : "Chạy"} ${item.action_id}`}
                                                >
                                                    {pendingActionRun ? "Xác nhận chạy" : "Chạy"}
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
