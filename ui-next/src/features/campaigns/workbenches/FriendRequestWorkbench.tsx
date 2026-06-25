import { useEffect, useState } from "react";
import { Eye, ListChecks, RefreshCcw, UserPlus } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type {
    FriendRequestBatchResult,
    FriendRequestStats,
    GroupCandidate,
    Phase1Account,
    QueueWorkbenchFilters,
} from "../campaignTypes";

type FriendRequestWorkbenchProps = {
    initialGroupId?: string;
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

function resultSummary(result: FriendRequestBatchResult, dryRun: boolean) {
    const requested = metric(result.requested);
    const selected = metric(result.selected ?? result.enqueued);
    const rate = result.rate_limit ?? {};
    const status = result.actions?.find((action) => action.status)?.status || "queued";
    const base = dryRun
        ? `Xem thử OK: chọn ${selected}/${requested} UID.`
        : `Đã tạo ${selected} action send_friend_request ${status}.`;

    return [
        base,
        `Nguồn ${result.source || "uids"} · nhóm đã quét ${result.group_id || "chưa có"}`,
        `Delay ${metric(rate.delay_ms)}ms · jitter ${metric(rate.jitter_ms)}ms · còn hôm nay ${metric(rate.remaining_today)}`,
    ].join(" ");
}

function queueFiltersFromResult(
    result: FriendRequestBatchResult,
    campaignId: string,
): QueueWorkbenchFilters | undefined {
    if (!result.actions?.length) return undefined;
    const action = result.actions[0];
    return {
        campaignId: action.campaign_id || campaignId,
        type: "send_friend_request",
        status: action.status || "queued",
    };
}

function accountOptionLabel(account: Phase1Account) {
    return [account.display_name, account.account_id, account.role, account.status].filter(Boolean).join(" - ");
}

function groupCandidateIdentifier(group: GroupCandidate) {
    return group.group_id || group.group_link;
}

function groupCandidateOptionLabel(group: GroupCandidate) {
    return [group.name, groupCandidateIdentifier(group), group.status, group.source_id].filter(Boolean).join(" - ");
}

export function FriendRequestWorkbench({
    initialGroupId = "",
    initialUidsText = "",
    onOpenQueueReview,
}: FriendRequestWorkbenchProps) {
    const [accountId, setAccountId] = useState("");
    const [accountSuggestions, setAccountSuggestions] = useState<Phase1Account[]>([]);
    const [accountListMessage, setAccountListMessage] = useState("Đang tải account...");
    const [groupSuggestions, setGroupSuggestions] = useState<GroupCandidate[]>([]);
    const [groupListMessage, setGroupListMessage] = useState("Đang tải nhóm...");
    const [groupId, setGroupId] = useState(initialGroupId);
    const [uidsText, setUidsText] = useState(initialUidsText);
    const [limit, setLimit] = useState("5");
    const [delayMs, setDelayMs] = useState("60000");
    const [jitterMs, setJitterMs] = useState("15000");
    const [campaignId, setCampaignId] = useState("");
    const [friendMessage, setFriendMessage] = useState("");
    const [stats, setStats] = useState<FriendRequestStats>();
    const [lastResult, setLastResult] = useState<FriendRequestBatchResult>();
    const [lastQueueFilters, setLastQueueFilters] = useState<QueueWorkbenchFilters>();
    const [message, setMessage] = useState("Xem thử trước khi tạo queue kết bạn.");
    const [busy, setBusy] = useState(false);

    async function loadStats(successMessage?: string) {
        try {
            const nextStats = await campaignApi.friendRequestStats();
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

    async function loadGroups() {
        try {
            const nextGroups = await campaignApi.groupCandidates();
            const safeGroups = Array.isArray(nextGroups) ? nextGroups : [];
            setGroupSuggestions(safeGroups);
            setGroupListMessage(safeGroups.length ? `${safeGroups.length} nhóm đã quét gợi ý` : "Chưa có nhóm để gợi ý");
        } catch (error) {
            setGroupSuggestions([]);
            setGroupListMessage(`Không tải được nhóm: ${errorMessage(error)}`);
        }
    }

    useEffect(() => {
        void loadStats();
        void loadAccounts();
        void loadGroups();
    }, []);

    function buildBody(dryRun: boolean) {
        return {
            account_id: accountId.trim(),
            group_id: groupId.trim() || undefined,
            uids: parseLines(uidsText),
            limit: positiveNumber(limit, 5),
            delay_ms: positiveNumber(delayMs, 60000),
            jitter_ms: Math.max(0, Number(jitterMs) || 0),
            campaign_id: campaignId.trim() || undefined,
            message: friendMessage.trim() || undefined,
            dry_run: dryRun,
            run: false,
            ...(dryRun ? {} : { auto_approve: false }),
        };
    }

    async function submitBatch(dryRun: boolean) {
        if (!accountId.trim()) {
            setMessage("Nhập tài khoản kết bạn trước.");
            return;
        }
        if (!groupId.trim() && !parseLines(uidsText).length) {
            setMessage("Nhập UID kết bạn hoặc nhóm đã quét.");
            return;
        }

        setBusy(true);
        setLastQueueFilters(undefined);
        try {
            const result = await campaignApi.friendRequestBatch(buildBody(dryRun));
            const nextMessage = resultSummary(result, dryRun);
            setLastResult(result);
            setMessage(nextMessage);
            if (!dryRun) {
                setLastQueueFilters(queueFiltersFromResult(result, campaignId.trim()));
                await loadStats(nextMessage);
            }
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    const statusCounts = stats?.by_status ?? {};
    const statsAccounts = stats?.accounts ?? [];

    return (
        <section className="workbench-grid">
            <Panel
                title="Kết bạn"
                description="Preview và tạo queue send_friend_request; không chạy trực tiếp trong màn này."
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
                    <datalist id="friend-request-group-options">
                        {groupSuggestions.map((group) => (
                            <option
                                key={groupCandidateIdentifier(group)}
                                value={groupCandidateIdentifier(group)}
                                label={groupCandidateOptionLabel(group)}
                            />
                        ))}
                    </datalist>
                    <label>
                        Tài khoản kết bạn
                        <input
                            list="campaign-account-options"
                            value={accountId}
                            onChange={(event) => setAccountId(event.target.value)}
                            placeholder="bot_1"
                        />
                    </label>
                    <Badge tone={accountSuggestions.length ? "success" : "neutral"}>{accountListMessage}</Badge>
                    <label>
                        Nhóm đã quét
                        <input
                            list="friend-request-group-options"
                            value={groupId}
                            onChange={(event) => setGroupId(event.target.value)}
                            placeholder="src_healthy hoặc group_id"
                        />
                    </label>
                    <Badge tone={groupSuggestions.length ? "success" : "neutral"}>{groupListMessage}</Badge>
                    <label>
                        UID kết bạn
                        <textarea
                            value={uidsText}
                            onChange={(event) => setUidsText(event.target.value)}
                            rows={5}
                            placeholder={"111111111\n222222222"}
                        />
                    </label>
                    <div className="invite-enqueue-grid">
                        <label>
                            Giới hạn kết bạn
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
                            Campaign kết bạn
                            <input
                                value={campaignId}
                                onChange={(event) => setCampaignId(event.target.value)}
                                placeholder="friend_june"
                            />
                        </label>
                    </div>
                    <label>
                        Tin nhắn kết bạn
                        <textarea
                            value={friendMessage}
                            onChange={(event) => setFriendMessage(event.target.value)}
                            rows={4}
                            placeholder="Xin chào, mình muốn kết bạn."
                        />
                    </label>
                    <div className="button-row friend-request-action-row">
                        <Button icon={<Eye size={16} />} onClick={() => void submitBatch(true)} disabled={busy}>
                            Xem thử kết bạn
                        </Button>
                        <Button
                            variant="primary"
                            icon={<UserPlus size={16} />}
                            onClick={() => void submitBatch(false)}
                            disabled={busy}
                        >
                            Tạo queue kết bạn
                        </Button>
                        <Button icon={<RefreshCcw size={16} />} onClick={() => void loadStats()} disabled={busy}>
                            Làm mới stats
                        </Button>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                <div className="content-review-summary" aria-label="Friend request queue summary">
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
                            Mở hàng đợi kết bạn
                        </Button>
                    ) : null}
                </div>
                <div className="friend-request-account-list">
                    {statsAccounts.slice(0, 10).map((item, index) => (
                        <article className="friend-request-account-card" key={String(item.account_id ?? index)}>
                            <header>
                                <strong>{String(item.display_name ?? item.account_id ?? "chưa có")}</strong>
                                <Badge tone="neutral">{String(item.status ?? "unknown")}</Badge>
                            </header>
                            <dl className="friend-request-account-metrics">
                                <div>
                                    <dt>Còn hôm nay</dt>
                                    <dd>{String(item.remaining_today ?? "0")}</dd>
                                </div>
                                <div>
                                    <dt>Queue</dt>
                                    <dd>
                                        {String(item.queued ?? "0")} queued
                                        <span>{String(item.approved ?? "0")} approved</span>
                                    </dd>
                                </div>
                                <div>
                                    <dt>Kết quả</dt>
                                    <dd>
                                        {String(item.success ?? "0")} success
                                        <span>{String(item.failed ?? "0")} failed</span>
                                    </dd>
                                </div>
                            </dl>
                        </article>
                    ))}
                    {!statsAccounts.length ? (
                        <p className="muted-text">Chưa có thống kê send_friend_request theo tài khoản.</p>
                    ) : null}
                </div>
            </Panel>
        </section>
    );
}
