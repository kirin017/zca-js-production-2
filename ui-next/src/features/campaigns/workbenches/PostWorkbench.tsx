import { useMemo, useState } from "react";
import { BookOpenCheck, Library, Save, WandSparkles } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { ContentReviewBatchResult, ContentReviewCellUpdate, ContentReviewLibraryItem } from "../campaignTypes";
import {
    CONTENT_REVIEW_REQUIRED_HEADERS,
    parseContentReviewRowsFromText,
    summarizeContentReviewRows,
} from "./contentReviewModel";
import { unresolvedTemplateTokens } from "./workbenchUtils";

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function formatCellValue(update: ContentReviewCellUpdate) {
    if (typeof update.value === "boolean") return update.value ? "TRUE" : "FALSE";
    return update.value;
}

const defaultContentReviewRows = `${CONTENT_REVIEW_REQUIRED_HEADERS.join("\t")}\n`;

export function PostWorkbench() {
    const [sheetUrl, setSheetUrl] = useState("");
    const [message, setMessage] = useState("Load workbook trước khi queue bài đăng.");
    const [draft, setDraft] = useState("[DEAL HÔM NAY] {{tên sản phẩm}} - giá {{giá deal}}");
    const [contentRowsText, setContentRowsText] = useState(defaultContentReviewRows);
    const [contentReviewMessage, setContentReviewMessage] = useState("Paste rows copied from Google Sheet.");
    const [contentReviewResult, setContentReviewResult] = useState<ContentReviewBatchResult | undefined>();
    const [contentLibrary, setContentLibrary] = useState<ContentReviewLibraryItem[]>([]);
    const [writeBack, setWriteBack] = useState(false);
    const [webhookUrl, setWebhookUrl] = useState("");
    const [spreadsheetId, setSpreadsheetId] = useState("");
    const [sheetName, setSheetName] = useState("Content Review");
    const [contentReviewBusy, setContentReviewBusy] = useState<"generate" | "finalize" | "library" | undefined>();

    const unresolved = unresolvedTemplateTokens(draft);
    const parsedContentRows = useMemo(() => parseContentReviewRowsFromText(contentRowsText), [contentRowsText]);
    const contentSummary = useMemo(() => summarizeContentReviewRows(parsedContentRows.rows), [parsedContentRows.rows]);

    async function loadWorkbook() {
        if (!sheetUrl.trim()) {
            setMessage("Nhập Google Sheet URL hoặc public CSV URL.");
            return;
        }
        try {
            const result = await campaignApi.templateWorkbookPlan({ url: sheetUrl.trim() });
            setMessage(`Workbook loaded: ${JSON.stringify(result).slice(0, 240)}`);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    function contentReviewRequest() {
        return {
            rows: parsedContentRows.rows,
            writeBack,
            sheet: writeBack
                ? {
                      webhookUrl: webhookUrl.trim(),
                      spreadsheetId: spreadsheetId.trim() || undefined,
                      sheetName: sheetName.trim() || undefined,
                  }
                : undefined,
        };
    }

    async function generateContentReview() {
        if (!parsedContentRows.rows.length) {
            setContentReviewMessage("Paste at least one Sheet data row before generating.");
            return;
        }
        if (writeBack && !webhookUrl.trim()) {
            setContentReviewMessage("Webhook URL is required when write-back is enabled.");
            return;
        }

        setContentReviewBusy("generate");
        try {
            const result = await campaignApi.generateContentReview(contentReviewRequest());
            setContentReviewResult(result);
            setContentReviewMessage(
                `Generated ${result.counts.generated}; skipped ${result.counts.skipped}; errors ${result.counts.errors}.`,
            );
        } catch (error) {
            setContentReviewMessage(errorMessage(error));
        } finally {
            setContentReviewBusy(undefined);
        }
    }

    async function finalizeContentReview() {
        if (!parsedContentRows.rows.length) {
            setContentReviewMessage("Paste approved Sheet rows before finalizing.");
            return;
        }
        if (writeBack && !webhookUrl.trim()) {
            setContentReviewMessage("Webhook URL is required when write-back is enabled.");
            return;
        }

        setContentReviewBusy("finalize");
        try {
            const result = await campaignApi.finalizeContentReview(contentReviewRequest());
            setContentReviewResult(result);
            setContentReviewMessage(
                `Saved ${result.counts.saved}; skipped ${result.counts.skipped}; errors ${result.counts.errors}.`,
            );
        } catch (error) {
            setContentReviewMessage(errorMessage(error));
        } finally {
            setContentReviewBusy(undefined);
        }
    }

    async function loadContentReviewLibrary() {
        setContentReviewBusy("library");
        try {
            const library = await campaignApi.contentReviewLibrary();
            setContentLibrary(library);
            setContentReviewMessage(`Loaded ${library.length} saved content item${library.length === 1 ? "" : "s"}.`);
        } catch (error) {
            setContentReviewMessage(errorMessage(error));
        } finally {
            setContentReviewBusy(undefined);
        }
    }

    return (
        <section className="workbench-grid post-workbench-grid">
            <Panel title="Đăng bài" description="Workbook -> schedule row -> rendered preview -> queue post.">
                <div className="form-stack">
                    <label>
                        Workbook URL
                        <input
                            value={sheetUrl}
                            onChange={(event) => setSheetUrl(event.target.value)}
                            placeholder="https://docs.google.com/spreadsheets/d/demo-sheet-id/edit"
                        />
                    </label>
                    <label>
                        Draft preview
                        <textarea value={draft} onChange={(event) => setDraft(event.target.value)} rows={6} />
                    </label>
                    <Button variant="primary" onClick={loadWorkbook}>
                        Load workbook
                    </Button>
                </div>
            </Panel>
            <Panel
                title="MKT content review"
                description="Paste Sheet rows, generate one draft per row, then save approved rows to the library."
            >
                <div className="form-stack">
                    <label>
                        Sheet rows
                        <textarea
                            value={contentRowsText}
                            onChange={(event) => setContentRowsText(event.target.value)}
                            rows={8}
                            spellCheck={false}
                        />
                    </label>
                    <div className="content-review-summary" aria-label="Content review row summary">
                        <Badge tone="info">{contentSummary.total} rows</Badge>
                        <Badge tone="success">{contentSummary.generateReady} ready to generate</Badge>
                        <Badge tone="warning">{contentSummary.finalizeReady} ready to save</Badge>
                        <Badge tone="neutral">{contentSummary.alreadySaved} saved</Badge>
                    </div>
                    {parsedContentRows.missingHeaders.length ? (
                        <div className="validation-danger">
                            Missing headers: {parsedContentRows.missingHeaders.join(", ")}
                        </div>
                    ) : null}
                    <label className="inline-checkbox">
                        <input
                            type="checkbox"
                            checked={writeBack}
                            onChange={(event) => setWriteBack(event.target.checked)}
                        />
                        Write back to Google Sheet webhook
                    </label>
                    {writeBack ? (
                        <div className="content-review-sheet-grid">
                            <label>
                                Webhook URL
                                <input
                                    value={webhookUrl}
                                    onChange={(event) => setWebhookUrl(event.target.value)}
                                    placeholder="https://script.google.com/macros/s/AKfycbxExample/exec"
                                />
                            </label>
                            <label>
                                Spreadsheet ID
                                <input
                                    value={spreadsheetId}
                                    onChange={(event) => setSpreadsheetId(event.target.value)}
                                    placeholder="sheet-id"
                                />
                            </label>
                            <label>
                                Sheet name
                                <input value={sheetName} onChange={(event) => setSheetName(event.target.value)} />
                            </label>
                        </div>
                    ) : null}
                    <div className="button-row content-review-actions">
                        <Button
                            variant="primary"
                            icon={<WandSparkles size={16} />}
                            onClick={generateContentReview}
                            disabled={contentReviewBusy === "generate"}
                        >
                            Generate drafts
                        </Button>
                        <Button
                            icon={<Save size={16} />}
                            onClick={finalizeContentReview}
                            disabled={contentReviewBusy === "finalize"}
                        >
                            Finalize approved
                        </Button>
                        <Button
                            variant="ghost"
                            icon={<Library size={16} />}
                            onClick={loadContentReviewLibrary}
                            disabled={contentReviewBusy === "library"}
                        >
                            Load library
                        </Button>
                    </div>
                </div>
            </Panel>
            <Panel
                title="Preview & validation"
                description={`${message} Content review: ${contentReviewMessage}`}
                actions={
                    <Badge tone={contentReviewResult?.counts.errors ? "danger" : "neutral"}>
                        {contentReviewResult ? `${contentReviewResult.updates.length} updates` : "No review run"}
                    </Badge>
                }
            >
                {unresolved.length ? (
                    <div className="validation-danger">Unresolved placeholders: {unresolved.join(", ")}</div>
                ) : (
                    <div className="validation-success">Không còn placeholder dạng double-curly.</div>
                )}
                {contentReviewResult ? (
                    <div className="content-review-result">
                        <div className="content-review-summary">
                            <Badge tone="success">Generated {contentReviewResult.counts.generated}</Badge>
                            <Badge tone="info">Saved {contentReviewResult.counts.saved}</Badge>
                            <Badge tone="warning">Skipped {contentReviewResult.counts.skipped}</Badge>
                            <Badge tone={contentReviewResult.counts.errors ? "danger" : "neutral"}>
                                Errors {contentReviewResult.counts.errors}
                            </Badge>
                        </div>
                        <div className="data-table-wrap">
                            <table className="data-table content-review-table">
                                <thead>
                                    <tr>
                                        <th>Row</th>
                                        <th>Field</th>
                                        <th>Value</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {contentReviewResult.updates.slice(0, 12).map((update, index) => (
                                        <tr key={`${update.rowNumber}-${update.header}-${index}`}>
                                            <td>{update.rowNumber}</td>
                                            <td>{update.header}</td>
                                            <td>{formatCellValue(update)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : null}
                <div className="content-review-library">
                    <h3>
                        <BookOpenCheck size={16} /> Saved library
                    </h3>
                    {contentLibrary.length ? (
                        <div className="data-table-wrap">
                            <table className="data-table content-review-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Group</th>
                                        <th>Saved</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {contentLibrary.slice(0, 10).map((item) => (
                                        <tr key={item.content_id}>
                                            <td>{item.content_id}</td>
                                            <td>{item.target_group_name || "-"}</td>
                                            <td>{item.saved_at || "-"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="muted-text">No saved content loaded yet.</p>
                    )}
                </div>
            </Panel>
        </section>
    );
}
