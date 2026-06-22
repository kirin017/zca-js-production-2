import { useEffect, useState } from "react";
import { ApiError } from "../../../shared/api/client";
import { Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { ActionQueueItem } from "../campaignTypes";
import { filterQueueItems } from "./workbenchUtils";

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

export function QueueWorkbench() {
    const [items, setItems] = useState<ActionQueueItem[]>([]);
    const [status, setStatus] = useState("");
    const [accountId, setAccountId] = useState("");
    const [message, setMessage] = useState("Tải hàng đợi để kiểm lỗi và chạy từng account.");

    async function loadQueue() {
        try {
            const data = await campaignApi.actionQueue();
            setItems(data);
            setMessage(`Đã tải ${data.length} action.`);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    useEffect(() => {
        void loadQueue();
    }, []);

    async function runNext() {
        if (!accountId.trim()) {
            setMessage("Nhập account id trước khi chạy action tiếp theo.");
            return;
        }
        try {
            const result = await campaignApi.runNextAction(accountId.trim());
            setMessage(`Run-next result: ${JSON.stringify(result).slice(0, 240)}`);
            await loadQueue();
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    const filtered = filterQueueItems(items, { status, accountId });

    return (
        <section className="workbench-grid">
            <Panel title="Hàng đợi/Kiểm lỗi" description="Broad execution chỉ nằm ở màn này và cần account rõ ràng.">
                <div className="form-stack">
                    <label>
                        Account ID để run-next
                        <input
                            value={accountId}
                            onChange={(event) => setAccountId(event.target.value)}
                            placeholder="638758290572055343"
                        />
                    </label>
                    <label>
                        Lọc trạng thái
                        <select value={status} onChange={(event) => setStatus(event.target.value)}>
                            <option value="">Tất cả</option>
                            <option value="queued">queued</option>
                            <option value="approved">approved</option>
                            <option value="running">running</option>
                            <option value="failed">failed</option>
                            <option value="blocked">blocked</option>
                            <option value="skipped">skipped</option>
                        </select>
                    </label>
                    <div className="button-row">
                        <Button onClick={loadQueue}>Làm mới</Button>
                        <Button variant="primary" onClick={runNext}>
                            Run next
                        </Button>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                <TableWrap>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Action</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Account</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.slice(0, 100).map((item) => (
                                <tr key={item.action_id}>
                                    <td>{item.action_id}</td>
                                    <td>{item.type}</td>
                                    <td>{item.status}</td>
                                    <td>{item.account_id || "Chưa có"}</td>
                                </tr>
                            ))}
                            {!filtered.length ? (
                                <tr>
                                    <td colSpan={4}>Không có action phù hợp.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
            </Panel>
        </section>
    );
}
