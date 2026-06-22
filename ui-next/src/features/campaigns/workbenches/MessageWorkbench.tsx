import { useState } from "react";
import { Button, Panel } from "../../../shared/ui";
import { unresolvedTemplateTokens } from "./workbenchUtils";

export function MessageWorkbench() {
    const [template, setTemplate] = useState("Chào {{first_name}}, mình gửi bạn thông tin nhóm phù hợp.");
    const unresolved = unresolvedTemplateTokens(template);

    return (
        <section className="workbench-grid">
            <Panel title="Nhắn tin" description="Audience, template, dry-run và approval campaign.">
                <div className="form-stack">
                    <label>
                        Template
                        <textarea value={template} onChange={(event) => setTemplate(event.target.value)} rows={7} />
                    </label>
                    <Button variant="primary" disabled={unresolved.length > 0}>
                        Dry-run campaign
                    </Button>
                </div>
            </Panel>
            <Panel title="Preview & validation" description="Dry-run bị khóa nếu template còn placeholder chưa render.">
                {unresolved.length ? (
                    <div className="validation-danger">Unresolved placeholders: {unresolved.join(", ")}</div>
                ) : (
                    <div className="validation-success">Template đã sẵn sàng dry-run.</div>
                )}
            </Panel>
        </section>
    );
}
