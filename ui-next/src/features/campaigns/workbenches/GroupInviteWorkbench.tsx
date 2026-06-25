import { useEffect, useState } from "react";
import { Eye, ListChecks, RefreshCcw, UserPlus } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type {
    GroupInviteBatchResult,
    GroupInviteStats,
    InviteSourceGroup,
    InviteTargetGroup,
    Phase1Account,
    QueueWorkbenchFilters,
} from "../campaignTypes";

type GroupInviteWorkbenchProps = {
    initialSourceGroupId?: string;
    initialUidsText?: string;
    onOpenQueueReview?: (filters: QueueWorkbenchFilters) => void;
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

function resultSummary(result: GroupInviteBatchResult, dryRun: boolean) {
    const requested = metric(result.requested);
    const selected = metric(result.selected ?? result.enqueued);
    const rate = result.rate_limit ?? {};
    const status = result.actions?.find((action) => action.status)?.status || "queued";
    const base = dryRun
        ? `Xem thử OK: chọn ${selected}/${requested} UID.`
        : `Đã tạo ${selected} action invite_group ${status}.`;
    return [
        base,
        `Nguồn ${result.source || "uids"} · nhóm đích ${result.target_group_id || "chưa có"}`,
        `Delay ${metric(rate.delay_ms)}ms · jitter ${metric(rate.jitter_ms)}ms · còn hôm nay ${metric(rate.remaining_today)}`,
    ].join(" ");
}

function queueFiltersFromResult(result: GroupInviteBatchResult, campaignId: string): QueueWorkbenchFilters | undefined {
    if (!result.actions?.length) return undefined;
    const action = result.actions[0];
    return {
        campaignId: action.campaign_id || campaignId,
        type: "invite_group",
        status: action.status || "queued",
    };
}

function accountOptionLabel(account: Phase1Account) {
    return [account.display_name, account.account_id, account.role, account.status].filter(Boolean).join(" - ");
}

function targetGroupOptionLabel(group: InviteTargetGroup) {
    return [group.target_group_name, group.target_group_id, group.canonical_cluster, group.traffic_status]
        .filter(Boolean)
        .join(" - ");
}

function sourceGroupOptionLabel(group: InviteSourceGroup) {
    return [group.source_group_name, group.source_group_id, group.canonical_cluster, group.status].filter(Boolean).join(" - ");
}

export function GroupInviteWorkbench({
    initialSourceGroupId = "",
    initialUidsText = "",
    onOpenQueueReview,
}: GroupInviteWorkbenchProps) {
    const [accountId, setAccountId] = useState("");
    const [accountSuggestions, setAccountSuggestions] = useState<Phase1Account[]>([]);
    const [accountListMessage, setAccountListMessage] = useState("Đang tải account...");
    const [targetGroupSuggestions, setTargetGroupSuggestions] = useState<InviteTargetGroup[]>([]);
    const [sourceGroupSuggestions, setSourceGroupSuggestions] = useState<InviteSourceGroup[]>([]);
    const [groupListMessage, setGroupListMessage] = useState("Đang tải nhóm...");
    const [targetGroupId, setTargetGroupId] = useState("");
    const [sourceGroupId, setSourceGroupId] = useState(initialSourceGroupId);
    const [uidsText, setUidsText] = useState(initialUidsText);
    const [limit, setLimit] = useState("5");
    const [delayMs, setDelayMs] = useState("60000");
    const [jitterMs, setJitterMs] = useState("15000");
    const [campaignId, setCampaignId] = useState("");
    const [stats, setStats] = useState<GroupInviteStats>();
    const [lastResult, setLastResult] = useState<GroupInviteBatchResult>();
    const [lastQueueFilters, setLastQueueFilters] = useState<QueueWorkbenchFilters>();
    const [message, setMessage] = useState("Xem thử trước khi tạo queue mời nhóm.");
    const [busy, setBusy] = useState(false);

    async function loadStats(successMessage?: string) {
        try {
            const nextStats = await campaignApi.groupInviteStats();
            setStats(nextStats);
            if (successMessage) setMessage(successMessage);
        } catch (error) {
            setStats(undefined);
            setMessage(errorMessage(error));
        }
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

    async function loadGroupSuggestions() {
        try {
            const [nextTargets, nextSources] = await Promise.all([campaignApi.targetGroups(), campaignApi.sourceGroups()]);
            const safeTargets = Array.isArray(nextTargets) ? nextTargets : [];
            const safeSources = Array.isArray(nextSources) ? nextSources : [];
            setTargetGroupSuggestions(safeTargets);
            setSourceGroupSuggestions(safeSources);
            setGroupListMessage(`${safeTargets.length} nhóm đích / ${safeSources.length} nguồn gợi ý`);
        } catch (error) {
            setTargetGroupSuggestions([]);
            setSourceGroupSuggestions([]);
            setGroupListMessage(`Không tải được nhóm gợi ý: ${errorMessage(error)}`);
        }
    }

    useEffect(() => {
        void loadStats();
        void loadAccounts();
        void loadGroupSuggestions();
    }, []);

    function buildBody(dryRun: boolean) {
        return {
            account_id: accountId.trim(),
            target_group_id: targetGroupId.trim(),
            source_group_id: sourceGroupId.trim() || undefined,
            uids: parseLines(uidsText),
            limit: positiveNumber(limit, 5),
            delay_ms: positiveNumber(delayMs, 60000),
            jitter_ms: Math.max(0, Number(jitterMs) || 0),
            campaign_id: campaignId.trim() || undefined,
            dry_run: dryRun,
            run: false,
            ...(dryRun ? {} : { auto_approve: false }),
        };
    }

    async function submitBatch(dryRun: boolean) {
        if (!accountId.trim()) {
            setMessage("Nhập tài khoản mời trước.");
            return;
        }
        if (!targetGroupId.trim()) {
            setMessage("Nhập ID nhóm đích trước.");
            return;
        }
        if (!sourceGroupId.trim() && !parseLines(uidsText).length) {
            setMessage("Nhập UID cần mời hoặc source group đã quét.");
            return;
        }

        setBusy(true);
        setLastQueueFilters(undefined);
        try {
            const result = await campaignApi.groupInviteBatch(buildBody(dryRun));
            setLastResult(result);
            setMessage(resultSummary(result, dryRun));
            if (!dryRun) {
                setLastQueueFilters(queueFiltersFromResult(result, campaignId.trim()));
                await loadStats(resultSummary(result, dryRun));
            }
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    const statusCounts = stats?.by_status ?? {};
    const recent = stats?.recent ?? [];

    return (
        <section className="workbench-grid">
            <Panel
                title="Mời nhóm"
                description="Preview và tạo queue invite_group; không chạy trực tiếp trong màn này."
            >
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
                    <datalist id="campaign-target-group-options">
                        {targetGroupSuggestions.map((group) => (
                            <option
                                key={group.target_group_id}
                                value={group.target_group_id}
                                label={targetGroupOptionLabel(group)}
                            />
                        ))}
                    </datalist>
                    <datalist id="campaign-source-group-options">
                        {sourceGroupSuggestions.map((group) => (
                            <option
                                key={group.source_group_id}
                                value={group.source_group_id}
                                label={sourceGroupOptionLabel(group)}
                            />
                        ))}
                    </datalist>
                    <label>
                        Tài khoản mời
                        <input
                            list="campaign-account-options"
                            value={accountId}
                            onChange={(event) => setAccountId(event.target.value)}
                            placeholder="bot_1"
                        />
                    </label>
                    <Badge tone={accountSuggestions.length ? "success" : "neutral"}>{accountListMessage}</Badge>
                    <label>
                        ID nhóm đích
                        <input
                            list="campaign-target-group-options"
                            value={targetGroupId}
                            onChange={(event) => setTargetGroupId(event.target.value)}
                            placeholder="4213078906177653637"
                        />
                    </label>
                    <label>
                        Source group đã quét
                        <input
                            list="campaign-source-group-options"
                            value={sourceGroupId}
                            onChange={(event) => setSourceGroupId(event.target.value)}
                            placeholder="src_healthy hoặc group_id"
                        />
                    </label>
                    <Badge tone={targetGroupSuggestions.length || sourceGroupSuggestions.length ? "success" : "neutral"}>
                        {groupListMessage}
                    </Badge>
                    <label>
                        UID cần mời
                        <textarea
                            value={uidsText}
                            onChange={(event) => setUidsText(event.target.value)}
                            rows={5}
                            placeholder={"111111111\n222222222"}
                        />
                    </label>
                    <div className="invite-enqueue-grid">
                        <label>
                            Giới hạn
                            <input
                                value={limit}
                                onChange={(event) => setLimit(event.target.value)}
                                inputMode="numeric"
                            />
                        </label>
                        <label>
                            Delay ms
                            <input
                                value={delayMs}
                                onChange={(event) => setDelayMs(event.target.value)}
                                inputMode="numeric"
                            />
                        </label>
                        <label>
                            Jitter ms
                            <input
                                value={jitterMs}
                                onChange={(event) => setJitterMs(event.target.value)}
                                inputMode="numeric"
                            />
                        </label>
                        <label>
                            Campaign mời nhóm
                            <input
                                value={campaignId}
                                onChange={(event) => setCampaignId(event.target.value)}
                                placeholder="group_invite_june"
                            />
                        </label>
                    </div>
                    <div className="button-row">
                        <Button icon={<Eye size={16} />} onClick={() => void submitBatch(true)} disabled={busy}>
                            Xem thử mời nhóm
                        </Button>
                        <Button
                            variant="primary"
                            icon={<UserPlus size={16} />}
                            onClick={() => void submitBatch(false)}
                            disabled={busy}
                        >
                            Tạo queue mời nhóm
                        </Button>
                        <Button icon={<RefreshCcw size={16} />} onClick={() => void loadStats()} disabled={busy}>
                            Làm mới stats
                        </Button>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                <div className="content-review-summary" aria-label="Group invite queue summary">
                    <Badge tone="neutral">{metric(stats?.total)} total</Badge>
                    <Badge tone={metric(stats?.pending) ? "warning" : "neutral"}>
                        {metric(stats?.pending)} pending
                    </Badge>
                    <Badge tone="success">{metric(stats?.success)} success</Badge>
                    <Badge tone={metric(stats?.failed) ? "danger" : "neutral"}>{metric(stats?.failed)} failed</Badge>
                    <Badge tone="info">{metric(statusCounts.approved)} approved</Badge>
                </div>
                {lastResult?.uids?.length ? (
                    <div className="queue-json-panel">
                        <h3>UID preview</h3>
                        <pre>{lastResult.uids.slice(0, 20).join("\n")}</pre>
                    </div>
                ) : null}
                <div className="button-row">
                    {onOpenQueueReview && lastQueueFilters ? (
                        <Button icon={<ListChecks size={16} />} onClick={() => onOpenQueueReview(lastQueueFilters)}>
                            Mở hàng đợi invite_group
                        </Button>
                    ) : null}
                </div>
                <TableWrap>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Action</th>
                                <th>Account</th>
                                <th>Status</th>
                                <th>Target</th>
                                <th>Campaign</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recent.slice(0, 10).map((item, index) => (
                                <tr key={String(item.action_id ?? index)}>
                                    <td>{String(item.action_id ?? "recent")}</td>
                                    <td>{String(item.account_id ?? item.display_name ?? "chưa có")}</td>
                                    <td>{String(item.status ?? "unknown")}</td>
                                    <td>{String(item.target_uid ?? item.target_id ?? "chưa có")}</td>
                                    <td>{String(item.campaign_id ?? "chưa có")}</td>
                                </tr>
                            ))}
                            {!recent.length ? (
                                <tr>
                                    <td colSpan={5}>Chưa có lịch sử invite_group.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
            </Panel>
        </section>
    );
}
