import { useEffect, useState } from "react";
import { ApiError } from "../../../shared/api/client";
import { Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { InviteCandidate } from "../campaignTypes";

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

export function InviteWorkbench() {
    const [campaignId, setCampaignId] = useState("");
    const [candidates, setCandidates] = useState<InviteCandidate[]>([]);
    const [message, setMessage] = useState("Tạo hoặc tải ứng viên trước khi duyệt.");

    async function loadCandidates() {
        try {
            const data = await campaignApi.inviteCandidates();
            setCandidates(data);
            setMessage(`Đã tải ${data.length} ứng viên.`);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    useEffect(() => {
        void loadCandidates();
    }, []);

    async function generateCandidates() {
        if (!campaignId.trim()) {
            setMessage("Nhập campaign id trước khi tạo ứng viên.");
            return;
        }
        try {
            const result = await campaignApi.generateInviteCandidates({ campaign_id: campaignId.trim(), dry_run: true });
            setMessage(`Dry-run hoàn tất: ${JSON.stringify(result)}`);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    const riskyCount = candidates.filter((candidate) => candidate.risk_flags?.length).length;

    return (
        <section className="workbench-grid">
            <Panel title="Kéo thành viên" description="Generate ứng viên bằng dry-run trước, sau đó duyệt và enqueue.">
                <div className="form-stack">
                    <label>
                        Campaign ID
                        <input
                            value={campaignId}
                            onChange={(event) => setCampaignId(event.target.value)}
                            placeholder="invite_pull_june"
                        />
                    </label>
                    <div className="button-row">
                        <Button variant="primary" onClick={generateCandidates}>
                            Xem thử ứng viên
                        </Button>
                        <Button onClick={loadCandidates}>Tải ứng viên</Button>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={`${message} Risk flags: ${riskyCount}.`}>
                <TableWrap>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Ứng viên</th>
                                <th>Target</th>
                                <th>Trạng thái</th>
                                <th>Risk</th>
                            </tr>
                        </thead>
                        <tbody>
                            {candidates.slice(0, 50).map((candidate) => (
                                <tr key={candidate.candidate_id}>
                                    <td>{candidate.recipient_name || candidate.recipient_uid || candidate.candidate_id}</td>
                                    <td>{candidate.target_group_id || "Chưa có target"}</td>
                                    <td>{candidate.approval_status || "pending"}</td>
                                    <td>{candidate.risk_flags?.join(", ") || "OK"}</td>
                                </tr>
                            ))}
                            {!candidates.length ? (
                                <tr>
                                    <td colSpan={4}>Chưa có ứng viên.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
            </Panel>
        </section>
    );
}
