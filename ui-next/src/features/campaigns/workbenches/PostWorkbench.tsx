import { useState } from "react";
import { ApiError } from "../../../shared/api/client";
import { Button, Panel } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import { unresolvedTemplateTokens } from "./workbenchUtils";

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

export function PostWorkbench() {
    const [sheetUrl, setSheetUrl] = useState("");
    const [message, setMessage] = useState("Load workbook trước khi queue bài đăng.");
    const [draft, setDraft] = useState("[DEAL HÔM NAY] {{tên sản phẩm}} - giá {{giá deal}}");

    const unresolved = unresolvedTemplateTokens(draft);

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

    return (
        <section className="workbench-grid">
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
            <Panel title="Preview & validation" description={message}>
                {unresolved.length ? (
                    <div className="validation-danger">Unresolved placeholders: {unresolved.join(", ")}</div>
                ) : (
                    <div className="validation-success">Không còn placeholder dạng double-curly.</div>
                )}
            </Panel>
        </section>
    );
}
