import { useEffect, useState } from "react";
import { Plus, RefreshCcw } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { InviteSourceGroup } from "../campaignTypes";
import { filterSourceGroups } from "./workbenchUtils";

export function SourceGroupsWorkbench() {
    const [groups, setGroups] = useState<InviteSourceGroup[]>([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [link, setLink] = useState("");
    const [name, setName] = useState("");
    const [message, setMessage] = useState("Chưa tải nhóm nguồn.");

    async function loadGroups() {
        try {
            setMessage("Đang tải nhóm nguồn...");
            const data = await campaignApi.sourceGroups();
            setGroups(data);
            setMessage(`Đã tải ${data.length} nhóm nguồn.`);
        } catch (error) {
            setMessage(error instanceof ApiError ? error.message : String(error));
        }
    }

    useEffect(() => {
        void loadGroups();
    }, []);

    async function createGroup() {
        if (!link.trim()) {
            setMessage("Nhập link nhóm nguồn trước khi lưu.");
            return;
        }
        const result = await campaignApi.createSourceGroup({
            source_group_link: link.trim(),
            source_group_name: name.trim() || undefined,
            status: "active",
        });
        setGroups(result.groups);
        setLink("");
        setName("");
        setMessage(`Đã lưu nhóm nguồn ${result.group.source_group_id}.`);
    }

    const filtered = filterSourceGroups(groups, { search, status });

    return (
        <section className="workbench-grid">
            <Panel title="Nguồn nhóm" description="Thêm, lọc và kiểm tra kho nhóm nguồn trước khi kéo thành viên.">
                <div className="form-stack">
                    <label>
                        Link nhóm
                        <input
                            value={link}
                            onChange={(event) => setLink(event.target.value)}
                            placeholder="https://zalo.me/g/healthy-demo"
                        />
                    </label>
                    <label>
                        Tên gợi nhớ
                        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Healthy moms" />
                    </label>
                    <div className="button-row">
                        <Button variant="primary" icon={<Plus size={16} />} onClick={createGroup}>
                            Lưu nhóm nguồn
                        </Button>
                        <Button icon={<RefreshCcw size={16} />} onClick={loadGroups}>
                            Làm mới
                        </Button>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                <div className="filter-row">
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Tìm nhóm, cluster, account"
                    />
                    <select value={status} onChange={(event) => setStatus(event.target.value)}>
                        <option value="">Tất cả trạng thái</option>
                        <option value="active">active</option>
                        <option value="needs_review">needs_review</option>
                        <option value="paused">paused</option>
                        <option value="rejected">rejected</option>
                    </select>
                </div>
                <TableWrap>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Nguồn</th>
                                <th>Trạng thái</th>
                                <th>Ưu tiên</th>
                                <th>Mapping</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((group) => (
                                <tr key={group.source_group_id}>
                                    <td>
                                        <strong>{group.source_group_name || group.source_group_id}</strong>
                                        <span>{group.source_group_link || group.source_group_id}</span>
                                    </td>
                                    <td>{group.status || "active"}</td>
                                    <td>{group.priority || "normal"}</td>
                                    <td>{group.matched_target_group_id || "Chưa map"}</td>
                                </tr>
                            ))}
                            {!filtered.length ? (
                                <tr>
                                    <td colSpan={4}>Không có nhóm nguồn phù hợp bộ lọc.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
            </Panel>
        </section>
    );
}
