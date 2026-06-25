import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ListChecks, Play, RefreshCw } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type {
    MessageBatchRequest,
    MessageBatchResult,
    MessageCampaignDryRunRequest,
    MessageCampaignDryRunResult,
    MessageCampaignQueueResult,
    MessageCampaignStats,
    MessageCampaignStatsResponse,
    Phase1Account,
    QueueWorkbenchFilters,
} from "../campaignTypes";
import { parseTemplateRowsText, templateVariableLookup, unresolvedTemplateTokens } from "./workbenchUtils";

type MessageWorkbenchProps = {
    initialQuickGroupId?: string;
    initialQuickUidsText?: string;
    onOpenQueueReview?: (filters: QueueWorkbenchFilters) => void;
};

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function parseLines(value: string) {
    return Array.from(new Set(value.split(/\r?\n|,/).map((line) => line.trim()).filter(Boolean)));
}

function numberValue(value: string) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function uidFromTemplateRow(row: Record<string, string>) {
    const uidKeys = ["zalo_uid", "uid", "target_id", "targetId", "user_id", "userId"];
    return uidKeys.map((key) => templateVariableLookup(row, key)?.trim()).find(Boolean);
}

function isMessageCampaignStats(stats: MessageCampaignStatsResponse): stats is MessageCampaignStats {
    return "campaign_id" in stats;
}

function messageCampaignStatsItems(stats?: MessageCampaignStatsResponse): MessageCampaignStats[] {
    if (!stats) return [];
    if (isMessageCampaignStats(stats)) return stats.campaign_id ? [stats] : [];
    return stats.campaigns ?? [];
}

function selectMessageCampaignStats(stats: MessageCampaignStatsResponse | undefined, campaignId: string) {
    const campaigns = messageCampaignStatsItems(stats);
    const normalizedCampaignId = campaignId.trim();
    if (!normalizedCampaignId) return campaigns[0];
    return campaigns.find((campaign) => campaign.campaign_id === normalizedCampaignId) ?? campaigns[0];
}

function formatDateTime(value?: string) {
    if (!value) return "Chưa có";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString("vi-VN");
}

function accountOptionLabel(account: Phase1Account) {
    return [account.display_name, account.account_id, account.role, account.status].filter(Boolean).join(" - ");
}

export function MessageWorkbench({
    initialQuickGroupId = "",
    initialQuickUidsText = "",
    onOpenQueueReview,
}: MessageWorkbenchProps) {
    const [campaignId, setCampaignId] = useState("");
    const [uidsText, setUidsText] = useState("");
    const [accountIdsText, setAccountIdsText] = useState("");
    const [limit, setLimit] = useState("100");
    const [perAccountLimit, setPerAccountLimit] = useState("20");
    const [template, setTemplate] = useState("Chào {{first_name}}, mình gửi bạn thông tin nhóm phù hợp.");
    const [templateRowsText, setTemplateRowsText] = useState("zalo_uid\tTên nhóm\tGhi chú\n");
    const [attachmentPathsText, setAttachmentPathsText] = useState("");
    const [result, setResult] = useState<MessageCampaignDryRunResult | undefined>();
    const [queueResult, setQueueResult] = useState<MessageCampaignQueueResult | undefined>();
    const [campaignStats, setCampaignStats] = useState<MessageCampaignStatsResponse | undefined>();
    const [message, setMessage] = useState("Nhập audience và chạy dry-run trước khi tạo queue.");
    const [busy, setBusy] = useState(false);
    const [statsBusy, setStatsBusy] = useState(false);
    const [approveBusy, setApproveBusy] = useState(false);
    const [runBusy, setRunBusy] = useState(false);
    const [confirmCampaignRun, setConfirmCampaignRun] = useState(false);
    const [campaignRunAccountId, setCampaignRunAccountId] = useState("");
    const [campaignRunCount, setCampaignRunCount] = useState("1");
    const [campaignRunDelayMs, setCampaignRunDelayMs] = useState("15000");
    const [campaignRunJitterMs, setCampaignRunJitterMs] = useState("5000");
    const [accountSuggestions, setAccountSuggestions] = useState<Phase1Account[]>([]);
    const [accountListMessage, setAccountListMessage] = useState("Đang tải account...");
    const [quickAccountId, setQuickAccountId] = useState("");
    const [quickGroupId, setQuickGroupId] = useState(initialQuickGroupId);
    const [quickUidsText, setQuickUidsText] = useState(initialQuickUidsText);
    const [quickCampaignId, setQuickCampaignId] = useState("");
    const [quickTemplateId, setQuickTemplateId] = useState("");
    const [quickLimit, setQuickLimit] = useState("5");
    const [quickDelayMs, setQuickDelayMs] = useState("15000");
    const [quickJitterMs, setQuickJitterMs] = useState("5000");
    const [quickMaxSameContentPerDay, setQuickMaxSameContentPerDay] = useState("20");
    const [quickMessageText, setQuickMessageText] = useState("Xin chào {{first_name}}");
    const [quickAttachmentPathsText, setQuickAttachmentPathsText] = useState("");
    const [quickResult, setQuickResult] = useState<MessageBatchResult | undefined>();
    const [quickStatus, setQuickStatus] = useState("Dry-run quick batch trước khi tạo queue approved.");
    const [quickBusy, setQuickBusy] = useState(false);
    const parsedTemplateRows = useMemo(() => parseTemplateRowsText(templateRowsText), [templateRowsText]);
    const rowUids = useMemo(
        () => Array.from(new Set(parsedTemplateRows.rows.map(uidFromTemplateRow).filter((uid): uid is string => Boolean(uid)))),
        [parsedTemplateRows.rows],
    );
    const sampleTemplateVariables = {
        salutation: "anh/chị",
        gender: "unknown",
        gender_code: "unknown",
        name: "Tên Zalo",
        first_name: "Tên",
        zalo_uid: rowUids[0] ?? "zalo_uid",
        uid: rowUids[0] ?? "uid",
        ...(parsedTemplateRows.rows[0] ?? {}),
    };
    const unresolved = unresolvedTemplateTokens(template, sampleTemplateVariables);
    const selectedCampaignStats = selectMessageCampaignStats(campaignStats, campaignId);
    const selectedCampaignId = selectedCampaignStats?.campaign_id || campaignId.trim();
    const queuedActionCount =
        selectedCampaignStats?.by_status?.queued ?? selectedCampaignStats?.pending ?? 0;
    const approvedActionCount = selectedCampaignStats?.by_status?.approved ?? 0;
    const queueReviewStatus = queuedActionCount ? "queued" : approvedActionCount ? "approved" : undefined;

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
        void loadAccounts();
    }, []);

    function buildMessageCampaignRequest(): MessageCampaignDryRunRequest | undefined {
        const uids = parseLines(uidsText);
        const effectiveUids = uids.length ? uids : rowUids;
        const accountIds = parseLines(accountIdsText);
        const attachmentPaths = parseLines(attachmentPathsText);
        if (!campaignId.trim()) {
            setMessage("Nhập Campaign ID trước khi dry-run.");
            return;
        }
        if (!effectiveUids.length) {
            setMessage("Nhập UID list hoặc placeholder rows có cột zalo_uid/uid để dry-run.");
            return;
        }
        if (!template.trim()) {
            setMessage("Nhập nội dung template trước khi dry-run.");
            return;
        }
        if (parsedTemplateRows.error) {
            setMessage(`Dữ liệu placeholder theo UID lỗi: ${parsedTemplateRows.error}`);
            return;
        }

        return {
            campaign_id: campaignId.trim(),
            message: template.trim(),
            uids: effectiveUids,
            ...(accountIds.length ? { account_ids: accountIds } : {}),
            limit: numberValue(limit),
            per_account_limit: numberValue(perAccountLimit),
            ...(attachmentPaths.length ? { attachment_paths: attachmentPaths } : {}),
            ...(parsedTemplateRows.rows.length ? { template_rows: parsedTemplateRows.rows } : {}),
        };
    }

    function buildQuickBatchRequest(dryRun: boolean): MessageBatchRequest | undefined {
        const accountId = quickAccountId.trim();
        const groupId = quickGroupId.trim();
        const uids = parseLines(quickUidsText);
        const attachmentPaths = parseLines(quickAttachmentPathsText);
        const quickMessage = quickMessageText.trim();

        if (!accountId) {
            setQuickStatus("Nhập account gửi quick batch trước.");
            return;
        }
        if (!groupId && !uids.length) {
            setQuickStatus("Nhập group ID đã quét hoặc UID list trước.");
            return;
        }
        if (!quickMessage) {
            setQuickStatus("Nhập nội dung quick batch trước.");
            return;
        }

        return {
            account_id: accountId,
            ...(groupId ? { group_id: groupId } : {}),
            ...(uids.length ? { uids } : {}),
            limit: numberValue(quickLimit),
            delay_ms: numberValue(quickDelayMs),
            jitter_ms: numberValue(quickJitterMs),
            ...(quickCampaignId.trim() ? { campaign_id: quickCampaignId.trim() } : {}),
            ...(quickTemplateId.trim() ? { template_id: quickTemplateId.trim() } : {}),
            message: quickMessage,
            ...(attachmentPaths.length ? { attachment_paths: attachmentPaths } : {}),
            max_same_content_per_day: numberValue(quickMaxSameContentPerDay),
            dry_run: dryRun,
            run: false,
            ...(dryRun ? {} : { auto_approve: false }),
        };
    }

    function quickBatchSelectedCount(result: MessageBatchResult) {
        return result.selected ?? result.enqueued ?? result.actions?.length ?? result.uids?.length ?? 0;
    }

    async function runQuickBatchDryRun() {
        const request = buildQuickBatchRequest(true);
        if (!request) return;

        setQuickBusy(true);
        try {
            const nextResult = await campaignApi.messageBatch(request);
            setQuickResult(nextResult);
            setQuickStatus(`Quick batch dry-run: ${quickBatchSelectedCount(nextResult)}/${nextResult.requested ?? 0} UID.`);
        } catch (error) {
            setQuickStatus(errorMessage(error));
        } finally {
            setQuickBusy(false);
        }
    }

    async function createQuickBatchQueue() {
        const request = buildQuickBatchRequest(false);
        if (!request) return;

        setQuickBusy(true);
        try {
            const nextResult = await campaignApi.messageBatch(request);
            setQuickResult(nextResult);
            setQuickStatus(`Đã tạo ${quickBatchSelectedCount(nextResult)} action send_message queued.`);
        } catch (error) {
            setQuickStatus(errorMessage(error));
        } finally {
            setQuickBusy(false);
        }
    }

    async function refreshCampaignStats() {
        setStatsBusy(true);
        setConfirmCampaignRun(false);
        try {
            const nextStats = await campaignApi.messageCampaignStats(campaignId.trim() || undefined);
            const selectedStats = selectMessageCampaignStats(nextStats, campaignId);
            setCampaignStats(nextStats);
            setMessage(
                selectedStats
                    ? `Đã tải số liệu campaign ${selectedStats.campaign_id}.`
                    : "Chưa có hàng đợi chiến dịch tin nhắn.",
            );
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setStatsBusy(false);
        }
    }

    async function runDryRun() {
        const request = buildMessageCampaignRequest();
        if (!request) return;

        setBusy(true);
        try {
            const nextResult = await campaignApi.dryRunMessageCampaign(request);
            setResult(nextResult);
            setQueueResult(undefined);
            setMessage(
                `Dry-run selected ${nextResult.selected ?? 0} of ${nextResult.unique_targets ?? request.uids.length} unique targets.`,
            );
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function createMessageCampaignQueue() {
        const request = buildMessageCampaignRequest();
        if (!request) return;
        if (unresolved.length) {
            setMessage(`Còn placeholder chưa có dữ liệu: ${unresolved.map((key) => `{{${key}}}`).join(" ")}`);
            return;
        }

        setBusy(true);
        try {
            const nextResult = await campaignApi.createMessageCampaign(request);
            setQueueResult(nextResult);
            setMessage(`Đã tạo ${nextResult.enqueued ?? nextResult.actions?.length ?? 0} job nhắn tin chờ duyệt.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function approveMessageCampaignQueue() {
        const targetCampaignId = selectedCampaignStats?.campaign_id || campaignId.trim();
        if (!targetCampaignId) {
            setMessage("Nhập Campaign ID hoặc tải số liệu campaign trước khi duyệt.");
            return;
        }

        setApproveBusy(true);
        setConfirmCampaignRun(false);
        try {
            const nextResult = await campaignApi.approveMessageCampaign(targetCampaignId);
            if (nextResult.stats) {
                setCampaignStats(nextResult.stats);
            }
            setMessage(`Đã duyệt ${nextResult.approved ?? nextResult.actions?.length ?? 0} action đang chờ.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setApproveBusy(false);
        }
    }

    async function runMessageCampaignNext() {
        const targetCampaignId = selectedCampaignStats?.campaign_id || campaignId.trim();
        if (!targetCampaignId) {
            setMessage("Nhập Campaign ID hoặc tải số liệu campaign trước khi chạy.");
            return;
        }

        const count = numberValue(campaignRunCount) ?? 1;
        const request = {
            ...(campaignRunAccountId.trim() ? { account_id: campaignRunAccountId.trim() } : {}),
            count,
            ...(numberValue(campaignRunDelayMs) ? { delay_ms: numberValue(campaignRunDelayMs) } : {}),
            ...(numberValue(campaignRunJitterMs) ? { jitter_ms: numberValue(campaignRunJitterMs) } : {}),
        };

        if (!confirmCampaignRun) {
            setConfirmCampaignRun(true);
            setMessage(
                `Xác nhận chạy ${count} action approved cho campaign ${targetCampaignId}${
                    request.account_id ? ` bằng ${request.account_id}` : ""
                }. Bấm Xác nhận chạy campaign để chạy live.`,
            );
            return;
        }

        setRunBusy(true);
        try {
            const result = await campaignApi.runMessageCampaign(targetCampaignId, request);
            if (result.stats) {
                setCampaignStats(result.stats);
            }
            const executed = result.executed ?? [];
            const successCount = executed.filter((action) => action.status === "success").length;
            setConfirmCampaignRun(false);
            setMessage(`Đã chạy ${executed.length} action, thành công ${successCount}.`);
        } catch (error) {
            setConfirmCampaignRun(false);
            setMessage(errorMessage(error));
        } finally {
            setRunBusy(false);
        }
    }

    function openMessageCampaignQueueReview() {
        if (!onOpenQueueReview || !selectedCampaignId) return;
        onOpenQueueReview({
            campaignId: selectedCampaignId,
            type: "send_message",
            ...(queueReviewStatus ? { status: queueReviewStatus } : {}),
        });
    }

    function openQuickBatchQueueReview() {
        if (!onOpenQueueReview) return;
        const actionCampaignId = quickResult?.actions?.find((action) => action.campaign_id)?.campaign_id;
        onOpenQueueReview({
            ...(actionCampaignId || quickCampaignId.trim() ? { campaignId: actionCampaignId || quickCampaignId.trim() } : {}),
            type: "send_message",
            status: "queued",
        });
    }

    return (
        <section className="workbench-grid message-workbench-grid">
            <Panel title="Nhắn tin" description="Audience, template, dry-run và approval campaign.">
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
                                setConfirmCampaignRun(false);
                            }}
                        />
                    </label>
                    <label>
                        UID list
                        <textarea
                            value={uidsText}
                            onChange={(event) => setUidsText(event.target.value)}
                            rows={5}
                            placeholder={"1234567890\n2345678901"}
                        />
                    </label>
                    <div className="post-template-data-block">
                        <header>
                            <h3>Dữ liệu placeholder theo UID</h3>
                            <Badge tone={parsedTemplateRows.rows.length ? "info" : "neutral"}>
                                {parsedTemplateRows.rows.length} UID row{parsedTemplateRows.rows.length === 1 ? "" : "s"}
                            </Badge>
                        </header>
                        <label>
                            UID placeholder rows CSV/TSV/JSON
                            <textarea
                                value={templateRowsText}
                                onChange={(event) => setTemplateRowsText(event.target.value)}
                                rows={4}
                                spellCheck={false}
                                placeholder={"zalo_uid\tTên nhóm\tGhi chú\n1234567890\tSTARLAKE\tƯu tiên deal sáng"}
                            />
                        </label>
                        {parsedTemplateRows.error ? (
                            <div className="validation-danger">Dữ liệu placeholder lỗi: {parsedTemplateRows.error}</div>
                        ) : (
                            <p className="muted-text">
                                Có thể để trống UID list nếu dữ liệu có cột zalo_uid hoặc uid.
                            </p>
                        )}
                    </div>
                    <label>
                        Account IDs
                        <textarea
                            value={accountIdsText}
                            onChange={(event) => setAccountIdsText(event.target.value)}
                            rows={3}
                            placeholder={"bot1\nbot2"}
                        />
                    </label>
                    <Badge tone={accountSuggestions.length ? "success" : "neutral"}>{accountListMessage}</Badge>
                    <div className="message-campaign-limits">
                        <label>
                            Limit
                            <input value={limit} onChange={(event) => setLimit(event.target.value)} type="number" min="1" />
                        </label>
                        <label>
                            Per-account limit
                            <input
                                value={perAccountLimit}
                                onChange={(event) => setPerAccountLimit(event.target.value)}
                                type="number"
                                min="1"
                            />
                        </label>
                    </div>
                    <label>
                        Template
                        <textarea value={template} onChange={(event) => setTemplate(event.target.value)} rows={7} />
                    </label>
                    <label>
                        Attachment paths
                        <textarea
                            value={attachmentPathsText}
                            onChange={(event) => setAttachmentPathsText(event.target.value)}
                            rows={3}
                            placeholder={"D:/assets/post-a.png\nD:/assets/post-b.png"}
                        />
                    </label>
                    <div className="button-row">
                        <Button variant="primary" onClick={runDryRun} disabled={busy}>
                            Dry-run campaign
                        </Button>
                        <Button onClick={createMessageCampaignQueue} disabled={busy}>
                            Tạo hàng đợi chờ duyệt
                        </Button>
                        <Button
                            icon={<RefreshCw size={16} aria-hidden="true" />}
                            onClick={refreshCampaignStats}
                            disabled={statsBusy}
                        >
                            Làm mới số liệu
                        </Button>
                    </div>
                </div>
            </Panel>
            <Panel title="Quick batch tin nhắn" description={quickStatus}>
                <div className="form-stack">
                    <div className="message-campaign-limits">
                        <label>
                            Quick batch account
                            <input
                                list="campaign-account-options"
                                value={quickAccountId}
                                onChange={(event) => setQuickAccountId(event.target.value)}
                                placeholder="bot_1"
                            />
                        </label>
                        <label>
                            Quick batch group ID
                            <input value={quickGroupId} onChange={(event) => setQuickGroupId(event.target.value)} />
                        </label>
                    </div>
                    <label>
                        Quick batch UID list
                        <textarea
                            value={quickUidsText}
                            onChange={(event) => setQuickUidsText(event.target.value)}
                            rows={4}
                            placeholder={"uid_1\nuid_2\nuid_3"}
                        />
                    </label>
                    <div className="message-campaign-limits">
                        <label>
                            Quick batch campaign
                            <input value={quickCampaignId} onChange={(event) => setQuickCampaignId(event.target.value)} />
                        </label>
                        <label>
                            Quick batch template ID
                            <input value={quickTemplateId} onChange={(event) => setQuickTemplateId(event.target.value)} />
                        </label>
                    </div>
                    <div className="message-campaign-limits quick-batch-limits">
                        <label>
                            Quick batch limit
                            <input
                                value={quickLimit}
                                onChange={(event) => setQuickLimit(event.target.value)}
                                type="number"
                                min="1"
                            />
                        </label>
                        <label>
                            Quick batch delay ms
                            <input
                                value={quickDelayMs}
                                onChange={(event) => setQuickDelayMs(event.target.value)}
                                type="number"
                                min="10000"
                            />
                        </label>
                        <label>
                            Quick batch jitter ms
                            <input
                                value={quickJitterMs}
                                onChange={(event) => setQuickJitterMs(event.target.value)}
                                type="number"
                                min="0"
                            />
                        </label>
                        <label>
                            Quick batch same content/day
                            <input
                                value={quickMaxSameContentPerDay}
                                onChange={(event) => setQuickMaxSameContentPerDay(event.target.value)}
                                type="number"
                                min="1"
                            />
                        </label>
                    </div>
                    <label>
                        Quick batch message
                        <textarea
                            value={quickMessageText}
                            onChange={(event) => setQuickMessageText(event.target.value)}
                            rows={5}
                        />
                    </label>
                    <label>
                        Quick batch attachments
                        <textarea
                            value={quickAttachmentPathsText}
                            onChange={(event) => setQuickAttachmentPathsText(event.target.value)}
                            rows={2}
                            placeholder={"D:/assets/dm.png"}
                        />
                    </label>
                    <div className="button-row">
                        <Button variant="primary" onClick={runQuickBatchDryRun} disabled={quickBusy}>
                            Dry-run quick batch
                        </Button>
                        <Button onClick={createQuickBatchQueue} disabled={quickBusy}>
                            Tạo queued quick queue
                        </Button>
                        {onOpenQueueReview && quickResult?.actions?.length ? (
                            <Button
                                icon={<ListChecks size={16} aria-hidden="true" />}
                                onClick={openQuickBatchQueueReview}
                            >
                                Mở queued quick queue
                            </Button>
                        ) : null}
                    </div>
                    {quickResult ? (
                        <div className="message-campaign-preview quick-batch-preview">
                            <div className="content-review-summary" aria-label="Quick batch summary">
                                <Badge tone={quickResult.mode === "dry_run" ? "info" : "success"}>
                                    {quickBatchSelectedCount(quickResult)} selected
                                </Badge>
                                <Badge tone="neutral">{quickResult.requested ?? 0} requested</Badge>
                                <Badge tone="neutral">{quickResult.source || "uids"}</Badge>
                                <Badge tone="warning">{quickResult.rate_limit?.remaining_today ?? "-"} còn hôm nay</Badge>
                            </div>
                            {quickResult.attachments?.length ? (
                                <p className="muted-text">
                                    Attachments: {quickResult.attachments.length} · {quickResult.attachments.slice(0, 3).join(", ")}
                                </p>
                            ) : null}
                            {quickResult.rendered_preview?.length ? (
                                <div className="message-campaign-rendered-preview">
                                    {quickResult.rendered_preview.slice(0, 5).map((preview) => (
                                        <article key={preview.uid}>
                                            <strong>{preview.uid}</strong>
                                            <p>{preview.message}</p>
                                            {preview.unresolved?.length ? (
                                                <span>Unresolved: {preview.unresolved.join(", ")}</span>
                                            ) : null}
                                        </article>
                                    ))}
                                </div>
                            ) : null}
                            {quickResult.actions?.length ? (
                                <div className="message-campaign-rendered-preview">
                                    <article>
                                        <strong>Queued review</strong>
                                        <p>
                                            {quickResult.actions.length} action queued ·{" "}
                                            {quickResult.actions.slice(0, 4).map((action) => action.action_id).join(" · ")}
                                        </p>
                                    </article>
                                </div>
                            ) : null}
                        </div>
                    ) : null}
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                {unresolved.length ? (
                    <div className="validation-danger">Unresolved placeholders: {unresolved.join(", ")}</div>
                ) : (
                    <div className="validation-success">Template đã sẵn sàng dry-run.</div>
                )}
                {selectedCampaignStats ? (
                    <div className="message-campaign-stats" aria-label="Số liệu chiến dịch tin nhắn">
                        <header>
                            <div>
                                <h3>Số liệu chiến dịch</h3>
                                <p className="muted-text">{selectedCampaignStats.campaign_id}</p>
                            </div>
                            <Badge tone={selectedCampaignStats.pending ? "warning" : "success"}>
                                {selectedCampaignStats.pending ?? 0} đang chờ
                            </Badge>
                        </header>
                        <div className="content-review-summary">
                            <Badge tone="info">
                                {selectedCampaignStats.unique_targets ?? 0} mục tiêu / {selectedCampaignStats.total ?? 0} action
                            </Badge>
                            <Badge tone={selectedCampaignStats.sent ? "success" : "neutral"}>
                                {selectedCampaignStats.sent ?? 0} đã gửi
                            </Badge>
                            <Badge tone={selectedCampaignStats.failed ? "danger" : "neutral"}>
                                {selectedCampaignStats.failed ?? 0} lỗi
                            </Badge>
                            <Badge tone={selectedCampaignStats.skipped ? "warning" : "neutral"}>
                                {selectedCampaignStats.skipped ?? 0} bỏ qua
                            </Badge>
                            <Badge tone="neutral">
                                {`${selectedCampaignStats.by_status?.queued ?? 0} queued / ${
                                    selectedCampaignStats.by_status?.approved ?? 0
                                } approved`}
                            </Badge>
                        </div>
                        <p className="muted-text">
                            queued {selectedCampaignStats.by_status?.queued ?? 0} / approved{" "}
                            {selectedCampaignStats.by_status?.approved ?? 0} / running{" "}
                            {selectedCampaignStats.by_status?.running ?? 0} · cập nhật{" "}
                            {formatDateTime(selectedCampaignStats.updated_at)}
                        </p>
                        <div className="button-row message-campaign-stats-actions">
                            <Button
                                icon={<CheckCircle2 size={16} aria-hidden="true" />}
                                onClick={approveMessageCampaignQueue}
                                disabled={approveBusy || !selectedCampaignId || !queuedActionCount}
                            >
                                Duyệt campaign
                            </Button>
                            {onOpenQueueReview ? (
                                <Button
                                    icon={<ListChecks size={16} aria-hidden="true" />}
                                    onClick={openMessageCampaignQueueReview}
                                    disabled={!selectedCampaignId}
                                >
                                    Mở hàng đợi campaign
                                </Button>
                            ) : null}
                        </div>
                        <div className="message-campaign-limits message-campaign-run-controls">
                            <label>
                                Campaign run account
                                <input
                                    list="campaign-account-options"
                                    value={campaignRunAccountId}
                                    onChange={(event) => {
                                        setCampaignRunAccountId(event.target.value);
                                        setConfirmCampaignRun(false);
                                    }}
                                    placeholder="bot1"
                                />
                            </label>
                            <label>
                                Campaign run count
                                <input
                                    value={campaignRunCount}
                                    onChange={(event) => {
                                        setCampaignRunCount(event.target.value);
                                        setConfirmCampaignRun(false);
                                    }}
                                    type="number"
                                    min="1"
                                />
                            </label>
                            <label>
                                Campaign run delay ms
                                <input
                                    value={campaignRunDelayMs}
                                    onChange={(event) => {
                                        setCampaignRunDelayMs(event.target.value);
                                        setConfirmCampaignRun(false);
                                    }}
                                    type="number"
                                    min="10000"
                                />
                            </label>
                            <label>
                                Campaign run jitter ms
                                <input
                                    value={campaignRunJitterMs}
                                    onChange={(event) => {
                                        setCampaignRunJitterMs(event.target.value);
                                        setConfirmCampaignRun(false);
                                    }}
                                    type="number"
                                    min="0"
                                />
                            </label>
                        </div>
                        <div className="button-row message-campaign-stats-actions">
                            <Button
                                variant={confirmCampaignRun ? "danger" : "secondary"}
                                icon={<Play size={16} aria-hidden="true" />}
                                onClick={runMessageCampaignNext}
                                disabled={runBusy || !selectedCampaignId || !approvedActionCount}
                            >
                                {confirmCampaignRun ? "Xác nhận chạy campaign" : "Chạy campaign"}
                            </Button>
                        </div>
                        {selectedCampaignStats.by_account?.length ? (
                            <TableWrap>
                                <table className="data-table message-campaign-table">
                                    <thead>
                                        <tr>
                                            <th>Account</th>
                                            <th>Total</th>
                                            <th>Trạng thái</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedCampaignStats.by_account.slice(0, 8).map((account) => (
                                            <tr key={account.account_id}>
                                                <td>
                                                    {account.display_name || account.account_id}
                                                    {account.display_name ? <span>{account.account_id}</span> : null}
                                                </td>
                                                <td>{account.total ?? 0}</td>
                                                <td>
                                                    {account.pending ?? 0} chờ / {account.sent ?? 0} gửi /{" "}
                                                    {account.failed ?? 0} lỗi
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </TableWrap>
                        ) : null}
                    </div>
                ) : campaignStats ? (
                    <p className="muted-text">Chưa có hàng đợi chiến dịch tin nhắn.</p>
                ) : null}
                {result ? (
                    <div className="message-campaign-preview">
                        <div className="content-review-summary" aria-label="Message campaign dry-run summary">
                            <Badge tone="success">Selected {result.selected ?? 0}</Badge>
                            <Badge tone="info">Unique {result.unique_targets ?? 0}</Badge>
                            <Badge tone="warning">Skipped duplicate {result.skipped_duplicate ?? 0}</Badge>
                            <Badge tone="neutral">Not assigned {result.not_assigned ?? 0}</Badge>
                        </div>
                        <p className="muted-text">
                            Selected {result.selected ?? 0} of {result.unique_targets ?? 0} unique targets.
                        </p>
                        {result.attachments?.length ? (
                            <p className="muted-text">
                                Attachments: {result.attachments.length} · {result.attachments.slice(0, 3).join(", ")}
                            </p>
                        ) : null}
                        {result.accounts?.length ? (
                            <TableWrap>
                                <table className="data-table message-campaign-table">
                                    <thead>
                                        <tr>
                                            <th>Account</th>
                                            <th>Assigned</th>
                                            <th>Capacity</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {result.accounts.map((account) => (
                                            <tr key={account.account_id}>
                                                <td>{account.account_id}</td>
                                                <td>{account.assigned ?? 0}</td>
                                                <td>{account.campaign_capacity ?? "-"}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </TableWrap>
                        ) : null}
                        <div className="message-campaign-rendered-preview">
                            {result.rendered_preview?.length ? (
                                result.rendered_preview.map((preview) => (
                                    <article key={`${preview.uid}-${preview.account_id ?? ""}`}>
                                        <strong>
                                            {preview.uid} · {preview.account_id || "unassigned"}
                                        </strong>
                                        <p>{preview.message}</p>
                                        {preview.unresolved?.length ? (
                                            <span>Unresolved: {preview.unresolved.join(", ")}</span>
                                        ) : null}
                                    </article>
                                ))
                            ) : (
                                <p className="muted-text">No rendered preview returned.</p>
                            )}
                        </div>
                    </div>
                ) : null}
                {queueResult ? (
                    <div className="message-campaign-rendered-preview">
                        <article>
                            <strong>Hàng đợi chờ duyệt</strong>
                            <p>
                                Đã tạo {queueResult.enqueued ?? queueResult.actions?.length ?? 0} job cho campaign{" "}
                                {queueResult.campaign_id}.
                            </p>
                            {queueResult.actions?.length ? (
                                <span>
                                    {queueResult.actions
                                        .slice(0, 5)
                                        .map((action) => `${action.action_id}: ${action.status}`)
                                        .join(" · ")}
                                </span>
                            ) : null}
                            {onOpenQueueReview ? (
                                <div className="button-row">
                                    <Button
                                        onClick={() =>
                                            onOpenQueueReview({
                                                campaignId: queueResult.campaign_id,
                                                type: "send_message",
                                                status: "queued",
                                            })
                                        }
                                    >
                                        Mở hàng đợi kiểm lỗi
                                    </Button>
                                </div>
                            ) : null}
                        </article>
                    </div>
                ) : null}
            </Panel>
        </section>
    );
}
