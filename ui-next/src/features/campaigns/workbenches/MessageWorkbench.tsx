import { useMemo, useState } from "react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type {
    MessageCampaignDryRunRequest,
    MessageCampaignDryRunResult,
    MessageCampaignQueueResult,
    QueueWorkbenchFilters,
} from "../campaignTypes";
import { parseTemplateRowsText, templateVariableLookup, unresolvedTemplateTokens } from "./workbenchUtils";

type MessageWorkbenchProps = {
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

export function MessageWorkbench({ onOpenQueueReview }: MessageWorkbenchProps) {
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
    const [message, setMessage] = useState("Nhập audience và chạy dry-run trước khi tạo queue.");
    const [busy, setBusy] = useState(false);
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

    return (
        <section className="workbench-grid">
            <Panel title="Nhắn tin" description="Audience, template, dry-run và approval campaign.">
                <div className="form-stack">
                    <label>
                        Campaign ID
                        <input value={campaignId} onChange={(event) => setCampaignId(event.target.value)} />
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
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                {unresolved.length ? (
                    <div className="validation-danger">Unresolved placeholders: {unresolved.join(", ")}</div>
                ) : (
                    <div className="validation-success">Template đã sẵn sàng dry-run.</div>
                )}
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
