import { useEffect, useState } from "react";
import { Ban, CheckCircle2, Edit3, Eye, ListChecks, ListPlus, RefreshCcw, Save } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type {
    InviteCandidate,
    InviteCandidateStats,
    InviteEvent,
    InviteSourceGroup,
    InviteTargetGroup,
    Phase1Account,
    QueueWorkbenchFilters,
} from "../campaignTypes";

type InviteWorkbenchProps = {
    onOpenQueueReview?: (filters: QueueWorkbenchFilters) => void;
};

type InviteQueueAction = {
    campaign_id?: unknown;
    campaignId?: unknown;
    status?: unknown;
    type?: unknown;
};

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function parseLines(value: string) {
    return value
        .split(/\r?\n|,/)
        .map((line) => line.trim())
        .filter(Boolean);
}

function positiveNumber(value: string, fallback: number) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function metric(value: unknown) {
    return typeof value === "number" ? value : 0;
}

function formatDateTime(value: string | undefined) {
    if (!value) return "-";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN", { hour12: false });
}

function isStatsLike(value: unknown): value is InviteCandidateStats {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function candidateRecipient(candidate: InviteCandidate) {
    return candidate.recipient_display_name || candidate.recipient_name || candidate.candidate_id;
}

function candidateUid(candidate: InviteCandidate) {
    return candidate.recipient_id || candidate.recipient_uid || "missing uid";
}

function canApprove(candidate: InviteCandidate) {
    return candidate.approval_status === "pending" || candidate.approval_status === "paused";
}

function canSkip(candidate: InviteCandidate) {
    return ["pending", "approved", "queued", "paused"].includes(candidate.approval_status || "");
}

function safeZaloLink(link?: string) {
    if (!link?.trim()) return undefined;
    try {
        const url = new URL(link.trim());
        if (url.protocol !== "https:" || !["zalo.me", "www.zalo.me"].includes(url.hostname)) return undefined;
        return url.toString();
    } catch {
        return undefined;
    }
}

function uniqueClusters(sourceGroups: InviteSourceGroup[], targetGroups: InviteTargetGroup[]) {
    return Array.from(
        new Set(
            [...sourceGroups, ...targetGroups]
                .map((group) => group.canonical_cluster?.trim())
                .filter((cluster): cluster is string => Boolean(cluster)),
        ),
    ).sort((left, right) => left.localeCompare(right));
}

function firstInviteQueueAction(result: Record<string, unknown>) {
    const actions = result.actions;
    if (!Array.isArray(actions)) return undefined;
    return actions.find((action): action is InviteQueueAction => Boolean(action) && typeof action === "object");
}

function inviteQueueFiltersFromResult(
    result: Record<string, unknown>,
    fallbackCampaignId: string,
): QueueWorkbenchFilters {
    const action = firstInviteQueueAction(result);
    const campaignId =
        (typeof action?.campaign_id === "string" && action.campaign_id) ||
        (typeof action?.campaignId === "string" && action.campaignId) ||
        fallbackCampaignId;
    const type = typeof action?.type === "string" && action.type ? action.type : "send_message";
    const status = typeof action?.status === "string" && action.status ? action.status : "approved";

    return {
        ...(campaignId ? { campaignId } : {}),
        type,
        status,
    };
}

function topRecordEntry(record: Record<string, number> | undefined) {
    return Object.entries(record ?? {}).sort((left, right) => Number(right[1] || 0) - Number(left[1] || 0))[0];
}

function accountOptionLabel(account: Phase1Account) {
    return [account.display_name, account.account_id, account.role, account.status].filter(Boolean).join(" - ");
}

export function InviteWorkbench({ onOpenQueueReview }: InviteWorkbenchProps) {
    const [campaignId, setCampaignId] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [limit, setLimit] = useState("100");
    const [clusterFilter, setClusterFilter] = useState("");
    const [accountIdsText, setAccountIdsText] = useState("");
    const [sourceGroupIdsText, setSourceGroupIdsText] = useState("");
    const [targetGroupIdsText, setTargetGroupIdsText] = useState("");
    const [perSourceLimit, setPerSourceLimit] = useState("10");
    const [accountSuggestions, setAccountSuggestions] = useState<Phase1Account[]>([]);
    const [accountListMessage, setAccountListMessage] = useState("Đang tải account...");
    const [enqueueAccountId, setEnqueueAccountId] = useState("");
    const [enqueueLimit, setEnqueueLimit] = useState("10");
    const [enqueueDelayMs, setEnqueueDelayMs] = useState("15000");
    const [enqueueJitterMs, setEnqueueJitterMs] = useState("5000");
    const [skipReason, setSkipReason] = useState("Operator skipped invite candidate");
    const [candidates, setCandidates] = useState<InviteCandidate[]>([]);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [editorCandidateId, setEditorCandidateId] = useState("");
    const [messageDraft, setMessageDraft] = useState("");
    const [message, setMessage] = useState("Tạo hoặc tải ứng viên trước khi duyệt.");
    const [busy, setBusy] = useState(false);
    const [sourceGroups, setSourceGroups] = useState<InviteSourceGroup[]>([]);
    const [targetGroups, setTargetGroups] = useState<InviteTargetGroup[]>([]);
    const [inviteStats, setInviteStats] = useState<InviteCandidateStats>();
    const [inviteEvents, setInviteEvents] = useState<InviteEvent[]>([]);
    const [lastInviteQueueFilters, setLastInviteQueueFilters] = useState<QueueWorkbenchFilters | undefined>();

    async function loadInviteOverview() {
        try {
            const [nextStats, nextEvents] = await Promise.all([
                campaignApi.inviteCandidateStats(),
                campaignApi.inviteEvents(100),
            ]);
            setInviteStats(isStatsLike(nextStats) ? nextStats : undefined);
            setInviteEvents(Array.isArray(nextEvents) ? nextEvents : []);
        } catch {
            setInviteStats(undefined);
            setInviteEvents([]);
        }
    }

    async function loadCandidates(successMessage?: string) {
        try {
            const query = new URLSearchParams();
            if (campaignId.trim()) query.set("campaign_id", campaignId.trim());
            if (statusFilter) query.set("status", statusFilter);
            query.set("limit", String(positiveNumber(limit, 100)));
            const data = await campaignApi.inviteCandidates(query);
            setCandidates(data);
            const candidateIds = new Set(data.map((candidate) => candidate.candidate_id));
            setSelectedIds((current) => current.filter((candidateId) => candidateIds.has(candidateId)));
            if (editorCandidateId && !candidateIds.has(editorCandidateId)) {
                setEditorCandidateId("");
                setMessageDraft("");
            }
            setMessage(successMessage ?? `Đã tải ${data.length} ứng viên.`);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    async function refreshInviteReview(successMessage?: string) {
        await Promise.all([loadCandidates(successMessage), loadInviteOverview()]);
    }

    async function loadAccounts() {
        try {
            const nextAccounts = await campaignApi.phase1Accounts();
            const safeAccounts = Array.isArray(nextAccounts) ? nextAccounts : [];
            setAccountSuggestions(safeAccounts);
            setAccountListMessage(
                safeAccounts.length ? `${safeAccounts.length} account sẵn sàng chọn` : "Chưa có account để gợi ý",
            );
        } catch (error) {
            setAccountSuggestions([]);
            setAccountListMessage(`Không tải được account: ${errorMessage(error)}`);
        }
    }

    useEffect(() => {
        void refreshInviteReview();
        void loadAccounts();
        void Promise.all([campaignApi.sourceGroups(), campaignApi.targetGroups()])
            .then(([nextSourceGroups, nextTargetGroups]) => {
                setSourceGroups(nextSourceGroups);
                setTargetGroups(nextTargetGroups);
            })
            .catch(() => {
                setSourceGroups([]);
                setTargetGroups([]);
            });
    }, []);

    function selectCandidate(candidate: InviteCandidate, checked: boolean) {
        setSelectedIds((current) => {
            if (!checked) return current.filter((candidateId) => candidateId !== candidate.candidate_id);
            if (current.includes(candidate.candidate_id)) return current;
            return [...current, candidate.candidate_id];
        });
        if (checked && !editorCandidateId) {
            setEditorCandidateId(candidate.candidate_id);
            setMessageDraft(candidate.message_text || "");
        }
    }

    function selectVisibleCandidates(checked: boolean, visibleCandidates: InviteCandidate[]) {
        if (!checked) {
            setSelectedIds([]);
            return;
        }
        setSelectedIds(visibleCandidates.map((candidate) => candidate.candidate_id));
        const first = visibleCandidates[0];
        if (first) {
            setEditorCandidateId(first.candidate_id);
            setMessageDraft(first.message_text || "");
        }
    }

    function chooseEditorCandidate(candidateId: string) {
        setEditorCandidateId(candidateId);
        const candidate = candidates.find((item) => item.candidate_id === candidateId);
        setMessageDraft(candidate?.message_text || "");
    }

    function sourceGroupIdsForCluster(cluster: string) {
        return sourceGroups
            .filter(
                (group) =>
                    group.canonical_cluster === cluster && group.status !== "paused" && group.status !== "rejected",
            )
            .map((group) => group.source_group_id)
            .filter(Boolean);
    }

    function targetGroupIdsForCluster(cluster: string) {
        return targetGroups
            .filter((group) => group.canonical_cluster === cluster && group.traffic_status !== "paused")
            .map((group) => group.target_group_id)
            .filter(Boolean);
    }

    async function generateCandidates(dryRun: boolean) {
        if (!campaignId.trim()) {
            setMessage("Nhập campaign id trước khi tạo ứng viên.");
            return;
        }
        const manualSourceGroupIds = parseLines(sourceGroupIdsText);
        const manualTargetGroupIds = parseLines(targetGroupIdsText);
        const useClusterMapping = clusterFilter && !manualSourceGroupIds.length && !manualTargetGroupIds.length;
        const sourceGroupIds = useClusterMapping ? sourceGroupIdsForCluster(clusterFilter) : manualSourceGroupIds;
        const targetGroupIds = useClusterMapping ? targetGroupIdsForCluster(clusterFilter) : manualTargetGroupIds;
        if (useClusterMapping && (!sourceGroupIds.length || !targetGroupIds.length)) {
            setMessage(`Không có đủ nhóm nguồn/đích khớp cụm ${clusterFilter}.`);
            return;
        }
        setBusy(true);
        try {
            const result = await campaignApi.generateInviteCandidates({
                campaign_id: campaignId.trim(),
                account_ids: parseLines(accountIdsText),
                source_group_ids: sourceGroupIds,
                target_group_ids: targetGroupIds,
                per_source_limit: positiveNumber(perSourceLimit, 10),
                dry_run: dryRun,
            });
            const generated = typeof result.generated === "number" ? result.generated : 0;
            setMessage(dryRun ? `Dry-run hoàn tất: ${generated} ứng viên.` : `Đã lưu ${generated} ứng viên pending.`);
            if (!dryRun) await refreshInviteReview(`Đã lưu ${generated} ứng viên pending.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function approveCandidate(candidate: InviteCandidate, overrideRisk = false) {
        setBusy(true);
        try {
            await campaignApi.approveInviteCandidate(candidate.candidate_id, {
                override_risk: overrideRisk,
                sending_account_id: candidate.sending_account_id,
            });
            await refreshInviteReview(`Đã duyệt ${candidate.candidate_id}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function skipCandidate(candidate: InviteCandidate) {
        setBusy(true);
        try {
            await campaignApi.skipInviteCandidate(
                candidate.candidate_id,
                skipReason.trim() || "Operator skipped invite candidate",
            );
            await refreshInviteReview(`Đã bỏ qua ${candidate.candidate_id}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function approveSelectedCandidates() {
        const selectedCandidates = candidates.filter((candidate) => selectedIds.includes(candidate.candidate_id));
        if (!selectedCandidates.length) {
            setMessage("Chọn ít nhất một ứng viên để duyệt.");
            return;
        }
        setBusy(true);
        let approved = 0;
        const failures: string[] = [];
        try {
            for (const candidate of selectedCandidates) {
                if (!canApprove(candidate)) {
                    failures.push(`${candidate.candidate_id}: trạng thái không thể duyệt`);
                    continue;
                }
                try {
                    await campaignApi.approveInviteCandidate(candidate.candidate_id, {
                        override_risk: false,
                        sending_account_id: candidate.sending_account_id,
                    });
                    approved += 1;
                } catch (error) {
                    failures.push(`${candidate.candidate_id}: ${errorMessage(error)}`);
                }
            }
            setSelectedIds([]);
            const suffix = failures.length ? ` Lỗi ${failures.length}: ${failures.slice(0, 3).join(" | ")}` : "";
            await refreshInviteReview(`Đã duyệt ${approved}/${selectedCandidates.length} ứng viên đã chọn.${suffix}`);
        } finally {
            setBusy(false);
        }
    }

    async function skipSelectedCandidates() {
        const selectedCandidates = candidates.filter((candidate) => selectedIds.includes(candidate.candidate_id));
        if (!selectedCandidates.length) {
            setMessage("Chọn ít nhất một ứng viên để bỏ qua.");
            return;
        }
        setBusy(true);
        let skipped = 0;
        const failures: string[] = [];
        const reason = skipReason.trim() || "Operator skipped invite candidate";
        try {
            for (const candidate of selectedCandidates) {
                if (!canSkip(candidate)) {
                    failures.push(`${candidate.candidate_id}: trạng thái không thể bỏ qua`);
                    continue;
                }
                try {
                    await campaignApi.skipInviteCandidate(candidate.candidate_id, reason);
                    skipped += 1;
                } catch (error) {
                    failures.push(`${candidate.candidate_id}: ${errorMessage(error)}`);
                }
            }
            setSelectedIds([]);
            const suffix = failures.length ? ` Lỗi ${failures.length}: ${failures.slice(0, 3).join(" | ")}` : "";
            await refreshInviteReview(`Đã bỏ qua ${skipped}/${selectedCandidates.length} ứng viên đã chọn.${suffix}`);
        } finally {
            setBusy(false);
        }
    }

    async function saveMessageDraft() {
        if (!editorCandidateId) {
            setMessage("Chọn candidate để sửa tin trước.");
            return;
        }
        if (!messageDraft.trim()) {
            setMessage("Message đang sửa không được để trống.");
            return;
        }
        setBusy(true);
        try {
            await campaignApi.updateInviteCandidateMessage(editorCandidateId, messageDraft.trim());
            await refreshInviteReview(`Đã cập nhật message ${editorCandidateId}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function enqueueApproved() {
        setBusy(true);
        try {
            const result = await campaignApi.enqueueApprovedInvites({
                campaign_id: campaignId.trim() || undefined,
                account_id: enqueueAccountId.trim() || undefined,
                limit: positiveNumber(enqueueLimit, 10),
                delay_ms: positiveNumber(enqueueDelayMs, 15000),
                jitter_ms: Math.max(0, Number(enqueueJitterMs) || 0),
            });
            const enqueued = typeof result.enqueued === "number" ? result.enqueued : 0;
            setLastInviteQueueFilters(
                enqueued > 0 ? inviteQueueFiltersFromResult(result, campaignId.trim()) : undefined,
            );
            await refreshInviteReview(`Đã xếp hàng ${enqueued} action approved; chưa chạy gửi.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    const riskyCount = candidates.filter((candidate) => candidate.risk_flags?.length).length;
    const approvedCount = candidates.filter((candidate) => candidate.approval_status === "approved").length;
    const pendingCount = candidates.filter((candidate) => candidate.approval_status === "pending").length;
    const statusStats = inviteStats?.by_status ?? {};
    const topCluster = topRecordEntry(inviteStats?.by_cluster);
    const readyTargetCount = targetGroups.filter((group) => group.traffic_status === "ready").length;
    const activeSourceCount = sourceGroups.filter((group) => group.status === "active").length;
    const clusterOptions = uniqueClusters(sourceGroups, targetGroups);
    const selectedClusterSourceCount = clusterFilter ? sourceGroupIdsForCluster(clusterFilter).length : 0;
    const selectedClusterTargetCount = clusterFilter ? targetGroupIdsForCluster(clusterFilter).length : 0;
    const visibleCandidates = candidates.slice(0, 50);
    const selectedCount = selectedIds.length;
    const allVisibleSelected =
        visibleCandidates.length > 0 &&
        visibleCandidates.every((candidate) => selectedIds.includes(candidate.candidate_id));
    const editorCandidates = selectedIds.length
        ? candidates.filter((candidate) => selectedIds.includes(candidate.candidate_id))
        : candidates;

    return (
        <section className="workbench-grid">
            <Panel title="Kéo thành viên" description="Generate, lọc và rà soát ứng viên trước khi xếp hàng gửi.">
                <div className="form-stack">
                    <datalist id="campaign-account-options">
                        {accountSuggestions.map((account) => (
                            <option
                                key={account.account_id}
                                value={account.account_id}
                                label={accountOptionLabel(account)}
                            />
                        ))}
                    </datalist>
                    <label>
                        Campaign ID
                        <input
                            value={campaignId}
                            onChange={(event) => {
                                setCampaignId(event.target.value);
                                setLastInviteQueueFilters(undefined);
                            }}
                            placeholder="invite_pull_june"
                        />
                    </label>
                    <div className="invite-filter-grid">
                        <label>
                            Cụm vận hành
                            <select value={clusterFilter} onChange={(event) => setClusterFilter(event.target.value)}>
                                <option value="">Nhập source/target thủ công</option>
                                {clusterOptions.map((cluster) => (
                                    <option key={cluster} value={cluster}>
                                        {cluster}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Lọc trạng thái
                            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                                <option value="">Tất cả</option>
                                <option value="pending">pending</option>
                                <option value="approved">approved</option>
                                <option value="queued">queued</option>
                                <option value="skipped">skipped</option>
                                <option value="sent">sent</option>
                                <option value="failed">failed</option>
                                <option value="paused">paused</option>
                            </select>
                        </label>
                    </div>
                    {clusterFilter ? (
                        <p className="muted-text">
                            Cụm {clusterFilter}: {selectedClusterSourceCount} nguồn / {selectedClusterTargetCount} đích.
                        </p>
                    ) : null}
                    <div className="invite-filter-grid">
                        <label>
                            Tải tối đa
                            <input
                                value={limit}
                                onChange={(event) => setLimit(event.target.value)}
                                inputMode="numeric"
                            />
                        </label>
                        <label>
                            Per-source limit
                            <input
                                value={perSourceLimit}
                                onChange={(event) => setPerSourceLimit(event.target.value)}
                                inputMode="numeric"
                            />
                        </label>
                    </div>
                    <label>
                        Source group IDs
                        <textarea
                            value={sourceGroupIdsText}
                            onChange={(event) => setSourceGroupIdsText(event.target.value)}
                            rows={3}
                            placeholder="src_healthy"
                        />
                    </label>
                    <label>
                        Target group IDs
                        <textarea
                            value={targetGroupIdsText}
                            onChange={(event) => setTargetGroupIdsText(event.target.value)}
                            rows={3}
                            placeholder="tg_healthy"
                        />
                    </label>
                    <label>
                        Account IDs
                        <textarea
                            value={accountIdsText}
                            onChange={(event) => setAccountIdsText(event.target.value)}
                            rows={3}
                            placeholder="bot_1"
                        />
                    </label>
                    <div className="button-row">
                        <Button icon={<Eye size={16} />} onClick={() => generateCandidates(true)} disabled={busy}>
                            Xem thử ứng viên
                        </Button>
                        <Button
                            variant="primary"
                            icon={<Save size={16} />}
                            onClick={() => generateCandidates(false)}
                            disabled={busy}
                        >
                            Lưu ứng viên pending
                        </Button>
                        <Button icon={<RefreshCcw size={16} />} onClick={() => refreshInviteReview()} disabled={busy}>
                            Tải ứng viên
                        </Button>
                    </div>
                </div>
            </Panel>
            <Panel title="Review & enqueue" description={message}>
                <div className="invite-review-summary" aria-label="Invite workflow overview">
                    <Badge tone="neutral">{metric(inviteStats?.total)} ứng viên</Badge>
                    <Badge tone="warning">{metric(statusStats.pending)} chờ duyệt</Badge>
                    <Badge tone="success">{metric(statusStats.approved)} đã duyệt</Badge>
                    <Badge tone="info">{metric(statusStats.queued)} đã xếp hàng</Badge>
                    <Badge tone="neutral">
                        {activeSourceCount} / {readyTargetCount} nguồn-đích sẵn sàng
                    </Badge>
                    <Badge tone="neutral">Hôm nay sinh {metric(inviteStats?.generated_today)}</Badge>
                    <Badge tone="neutral">Gửi {metric(inviteStats?.sent_today)}</Badge>
                    {topCluster ? (
                        <Badge tone="info">
                            Top cụm {topCluster[0]} {metric(topCluster[1])}
                        </Badge>
                    ) : null}
                </div>
                <div className="invite-event-list" aria-label="Invite workflow timeline">
                    {inviteEvents.slice(0, 5).map((event) => (
                        <div className="invite-event-item" key={event.event_id}>
                            <strong>{event.event_type}</strong>
                            <span>{event.candidate_id}</span>
                            <span>{event.operator || "system"}</span>
                            <span>{formatDateTime(event.created_at)}</span>
                        </div>
                    ))}
                    {!inviteEvents.length ? <p className="muted-text">Chưa có sự kiện kéo thành viên.</p> : null}
                </div>
                <div className="invite-review-summary" aria-label="Invite candidate review summary">
                    <Badge tone="warning">Pending {pendingCount}</Badge>
                    <Badge tone="success">Approved {approvedCount}</Badge>
                    <Badge tone={riskyCount ? "warning" : "success"}>Risk {riskyCount}</Badge>
                    <Badge tone={selectedCount ? "info" : "neutral"}>Selected {selectedCount}</Badge>
                </div>
                <div className="invite-enqueue-grid">
                    <label>
                        Tài khoản enqueue
                        <input
                            list="campaign-account-options"
                            value={enqueueAccountId}
                            onChange={(event) => setEnqueueAccountId(event.target.value)}
                            placeholder="bot_1"
                        />
                    </label>
                    <label>
                        Enqueue limit
                        <input
                            value={enqueueLimit}
                            onChange={(event) => setEnqueueLimit(event.target.value)}
                            inputMode="numeric"
                        />
                    </label>
                    <label>
                        Delay ms
                        <input
                            value={enqueueDelayMs}
                            onChange={(event) => setEnqueueDelayMs(event.target.value)}
                            inputMode="numeric"
                        />
                    </label>
                    <label>
                        Jitter ms
                        <input
                            value={enqueueJitterMs}
                            onChange={(event) => setEnqueueJitterMs(event.target.value)}
                            inputMode="numeric"
                        />
                    </label>
                </div>
                <Badge tone={accountSuggestions.length ? "success" : "neutral"}>{accountListMessage}</Badge>
                <label>
                    Lý do bỏ qua
                    <input value={skipReason} onChange={(event) => setSkipReason(event.target.value)} />
                </label>
                <div className="invite-message-editor">
                    <label>
                        Candidate để sửa tin
                        <select
                            value={editorCandidateId}
                            onChange={(event) => chooseEditorCandidate(event.target.value)}
                        >
                            <option value="">Chọn candidate</option>
                            {editorCandidates.map((candidate) => (
                                <option key={candidate.candidate_id} value={candidate.candidate_id}>
                                    {candidate.candidate_id} · {candidateRecipient(candidate)}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Message đang sửa
                        <textarea
                            value={messageDraft}
                            onChange={(event) => setMessageDraft(event.target.value)}
                            rows={4}
                            placeholder="Nội dung tin nhắn mời nhóm"
                        />
                    </label>
                    <Button icon={<Edit3 size={16} />} onClick={saveMessageDraft} disabled={busy || !editorCandidateId}>
                        Lưu message
                    </Button>
                </div>
                <div className="button-row invite-review-actions">
                    <Button icon={<RefreshCcw size={16} />} onClick={() => refreshInviteReview()} disabled={busy}>
                        Làm mới review
                    </Button>
                    <Button
                        icon={<CheckCircle2 size={16} />}
                        onClick={approveSelectedCandidates}
                        disabled={busy || !selectedCount}
                    >
                        Duyệt đã chọn
                    </Button>
                    <Button
                        variant="danger"
                        icon={<Ban size={16} />}
                        onClick={skipSelectedCandidates}
                        disabled={busy || !selectedCount}
                    >
                        Bỏ qua đã chọn
                    </Button>
                    <Button variant="primary" icon={<ListPlus size={16} />} onClick={enqueueApproved} disabled={busy}>
                        Xếp hàng approved
                    </Button>
                    {onOpenQueueReview && lastInviteQueueFilters ? (
                        <Button
                            icon={<ListChecks size={16} />}
                            onClick={() => onOpenQueueReview(lastInviteQueueFilters)}
                            disabled={busy}
                        >
                            Mở hàng đợi invite
                        </Button>
                    ) : null}
                </div>
                <TableWrap>
                    <table className="data-table invite-review-table">
                        <thead>
                            <tr>
                                <th>
                                    <label className="table-checkbox-label">
                                        <input
                                            type="checkbox"
                                            aria-label="Chọn tất cả ứng viên hiển thị"
                                            checked={allVisibleSelected}
                                            onChange={(event) =>
                                                selectVisibleCandidates(event.target.checked, visibleCandidates)
                                            }
                                        />
                                    </label>
                                </th>
                                <th>Trạng thái</th>
                                <th>Ứng viên</th>
                                <th>Nhóm đích</th>
                                <th>Account</th>
                                <th>Risk</th>
                                <th>Message</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleCandidates.map((candidate) => (
                                <tr key={candidate.candidate_id}>
                                    <td>
                                        <input
                                            type="checkbox"
                                            aria-label={`Chọn ${candidate.candidate_id}`}
                                            checked={selectedIds.includes(candidate.candidate_id)}
                                            onChange={(event) => selectCandidate(candidate, event.target.checked)}
                                        />
                                    </td>
                                    <td>{candidate.approval_status || "pending"}</td>
                                    <td>
                                        <strong>{candidateRecipient(candidate)}</strong>
                                        <span>{candidateUid(candidate)}</span>
                                    </td>
                                    <td>
                                        <strong>
                                            {candidate.target_group_name ||
                                                candidate.target_group_id ||
                                                "Chưa có target"}
                                        </strong>
                                        <span>
                                            {candidate.target_group_id || candidate.target_link || "missing target"}
                                        </span>
                                        {safeZaloLink(candidate.target_link) ? (
                                            <a
                                                className="inline-link"
                                                href={safeZaloLink(candidate.target_link)}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                Mở link
                                            </a>
                                        ) : null}
                                    </td>
                                    <td>{candidate.sending_account_id || "unassigned"}</td>
                                    <td>
                                        <div className="invite-risk-list">
                                            {candidate.risk_flags?.length ? (
                                                candidate.risk_flags.map((flag) => (
                                                    <Badge key={flag} tone="warning">
                                                        {flag}
                                                    </Badge>
                                                ))
                                            ) : (
                                                <Badge tone="success">OK</Badge>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <p className="invite-message-preview">
                                            {candidate.message_text || "Chưa có message"}
                                        </p>
                                        <span>{candidate.template_key || candidate.campaign_id || ""}</span>
                                    </td>
                                    <td>
                                        <div className="table-action-row">
                                            <Button
                                                className="compact-button"
                                                icon={<CheckCircle2 size={14} />}
                                                onClick={() => approveCandidate(candidate)}
                                                disabled={busy || !canApprove(candidate)}
                                            >
                                                Duyệt
                                            </Button>
                                            <Button
                                                className="compact-button"
                                                icon={<CheckCircle2 size={14} />}
                                                onClick={() => approveCandidate(candidate, true)}
                                                disabled={
                                                    busy || !canApprove(candidate) || !candidate.risk_flags?.length
                                                }
                                            >
                                                Override
                                            </Button>
                                            <Button
                                                className="compact-button"
                                                variant="danger"
                                                icon={<Ban size={14} />}
                                                onClick={() => skipCandidate(candidate)}
                                                disabled={busy || !canSkip(candidate)}
                                            >
                                                Bỏ qua
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {!candidates.length ? (
                                <tr>
                                    <td colSpan={8}>Chưa có ứng viên phù hợp bộ lọc.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
            </Panel>
        </section>
    );
}
