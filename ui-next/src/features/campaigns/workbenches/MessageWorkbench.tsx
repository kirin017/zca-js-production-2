import { useState } from "react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { MessageCampaignDryRunResult } from "../campaignTypes";
import { unresolvedTemplateTokens } from "./workbenchUtils";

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

export function MessageWorkbench() {
    const [campaignId, setCampaignId] = useState("");
    const [uidsText, setUidsText] = useState("");
    const [accountIdsText, setAccountIdsText] = useState("");
    const [limit, setLimit] = useState("100");
    const [perAccountLimit, setPerAccountLimit] = useState("20");
    const [template, setTemplate] = useState("Chào {{first_name}}, mình gửi bạn thông tin nhóm phù hợp.");
    const [result, setResult] = useState<MessageCampaignDryRunResult | undefined>();
    const [message, setMessage] = useState("Nhập audience và chạy dry-run trước khi tạo queue.");
    const [busy, setBusy] = useState(false);
    const unresolved = unresolvedTemplateTokens(template);

    async function runDryRun() {
        const uids = parseLines(uidsText);
        const accountIds = parseLines(accountIdsText);
        if (!campaignId.trim()) {
            setMessage("Nhập Campaign ID trước khi dry-run.");
            return;
        }
        if (!uids.length) {
            setMessage("Nhập ít nhất một UID để dry-run.");
            return;
        }
        if (!template.trim()) {
            setMessage("Nhập nội dung template trước khi dry-run.");
            return;
        }

        setBusy(true);
        try {
            const nextResult = await campaignApi.dryRunMessageCampaign({
                campaign_id: campaignId.trim(),
                message: template.trim(),
                uids,
                ...(accountIds.length ? { account_ids: accountIds } : {}),
                limit: numberValue(limit),
                per_account_limit: numberValue(perAccountLimit),
            });
            setResult(nextResult);
            setMessage(
                `Dry-run selected ${nextResult.selected ?? 0} of ${nextResult.unique_targets ?? uids.length} unique targets.`,
            );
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
                    <Button variant="primary" onClick={runDryRun} disabled={busy}>
                        Dry-run campaign
                    </Button>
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
            </Panel>
        </section>
    );
}
