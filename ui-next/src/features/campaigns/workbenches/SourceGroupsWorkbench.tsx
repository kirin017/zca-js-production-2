import { useEffect, useState } from "react";
import { Pencil, Plus, RefreshCcw, Save, Trash2, UploadCloud, X } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { InviteSourceGroup, InviteTargetGroup } from "../campaignTypes";
import { filterSourceGroups, parseTemplateRowsText } from "./workbenchUtils";

type SourceGroupStatus = NonNullable<InviteSourceGroup["status"]>;

const SOURCE_GROUP_STATUSES: SourceGroupStatus[] = ["active", "needs_review", "paused", "rejected"];
const SOURCE_GROUP_PRIORITIES = ["High", "Medium", "Side pool", "Exclude"] as const;
const INVITE_TARGET_CLUSTERS = [
    "GR SĂN SALE",
    "GR KIẾM TIỀN",
    "GR ĂN LÀNH - SỐNG KHỎE",
    "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
] as const;
const DEFAULT_STATUS: SourceGroupStatus = "active";
const DEFAULT_PRIORITY = "Medium";
const DEFAULT_SOURCE_IMPORT_ROWS = JSON.stringify(
    {
        rows: [
            {
                source_group_id: "src_healthy",
                source_group_name: "Healthy moms",
                canonical_cluster: "GR ĂN LÀNH - SỐNG KHỎE",
                matched_target_group_id: "tg_healthy",
                status: "needs_review",
            },
        ],
    },
    null,
    2,
);

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function normalizeText(value: string) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[đĐ]/g, "d")
        .toLowerCase();
}

function isInternalTarget(target: InviteTargetGroup) {
    return [target.target_group_id, target.target_group_name, target.target_link, target.owner_account].some((value) =>
        normalizeText(String(value ?? "")).includes("cdtet"),
    );
}

function sourceStatus(value?: string): SourceGroupStatus {
    return SOURCE_GROUP_STATUSES.includes(value as SourceGroupStatus) ? (value as SourceGroupStatus) : DEFAULT_STATUS;
}

function sourcePriority(value?: string): string {
    if (value && SOURCE_GROUP_PRIORITIES.some((item) => item === value)) return value;
    return DEFAULT_PRIORITY;
}

function sourceLink(group: InviteSourceGroup) {
    return group.source_group_link || group.source_link || "";
}

function normalizeSourceImportRows(rows: Record<string, string>[]) {
    return rows.map((row) => {
        if (!row.source_group_link || row.source_link) return row;
        return {
            ...row,
            source_link: row.source_group_link,
        };
    });
}

export function SourceGroupsWorkbench() {
    const [groups, setGroups] = useState<InviteSourceGroup[]>([]);
    const [targets, setTargets] = useState<InviteTargetGroup[]>([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [priority, setPriority] = useState("");
    const [editingId, setEditingId] = useState("");
    const [link, setLink] = useState("");
    const [name, setName] = useState("");
    const [formStatus, setFormStatus] = useState<SourceGroupStatus>(DEFAULT_STATUS);
    const [formPriority, setFormPriority] = useState(DEFAULT_PRIORITY);
    const [targetId, setTargetId] = useState("");
    const [targetGroupFormId, setTargetGroupFormId] = useState("");
    const [targetGroupName, setTargetGroupName] = useState("");
    const [targetCluster, setTargetCluster] = useState("");
    const [targetLink, setTargetLink] = useState("");
    const [targetLinkEnabled, setTargetLinkEnabled] = useState(true);
    const [sourceImportRowsText, setSourceImportRowsText] = useState(DEFAULT_SOURCE_IMPORT_ROWS);
    const [message, setMessage] = useState("Chưa tải nhóm nguồn.");

    async function loadGroups(successMessage?: string) {
        try {
            setMessage("Đang tải nhóm nguồn...");
            const [sourceGroupsResponse, targetGroupsResponse] = await Promise.all([
                campaignApi.sourceGroups(),
                campaignApi.targetGroups(),
            ]);
            const sourceGroups = Array.isArray(sourceGroupsResponse) ? sourceGroupsResponse : [];
            const targetGroups = Array.isArray(targetGroupsResponse) ? targetGroupsResponse : [];
            setGroups(sourceGroups);
            setTargets(targetGroups);
            setMessage(successMessage ?? `Đã tải ${sourceGroups.length} nhóm nguồn.`);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    useEffect(() => {
        void loadGroups();
    }, []);

    const publicTargets = targets
        .filter((target) => !isInternalTarget(target))
        .sort((a, b) =>
            String(a.target_group_name || a.target_group_id).localeCompare(
                String(b.target_group_name || b.target_group_id),
            ),
        );

    function targetLabel(groupTargetId?: string) {
        if (!groupTargetId) return "Chưa map";
        const target = targets.find((item) => item.target_group_id === groupTargetId);
        if (!target) return groupTargetId;
        if (isInternalTarget(target)) return "Nhóm nội bộ bị chặn";
        return target.target_group_name || target.target_group_id;
    }

    function resetForm() {
        setEditingId("");
        setLink("");
        setName("");
        setFormStatus(DEFAULT_STATUS);
        setFormPriority(DEFAULT_PRIORITY);
        setTargetId("");
    }

    function resetTargetForm() {
        setTargetGroupFormId("");
        setTargetGroupName("");
        setTargetCluster("");
        setTargetLink("");
        setTargetLinkEnabled(true);
    }

    async function saveGroup() {
        if (!editingId && !link.trim()) {
            setMessage("Nhập link nhóm nguồn trước khi lưu.");
            return;
        }

        const body: Partial<InviteSourceGroup> = {
            source_link: link.trim() || undefined,
            source_group_name: name.trim() || undefined,
            status: formStatus,
            priority: formPriority,
            matched_target_group_id: targetId,
        };

        try {
            const result = editingId
                ? await campaignApi.updateSourceGroup(editingId, body)
                : await campaignApi.createSourceGroup(body);
            setGroups(result.groups);
            resetForm();
            setMessage(
                editingId
                    ? `Đã cập nhật nhóm nguồn ${result.group.source_group_id}.`
                    : `Đã lưu nhóm nguồn ${result.group.source_group_id}.`,
            );
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    function editGroup(group: InviteSourceGroup) {
        setEditingId(group.source_group_id);
        setLink(sourceLink(group));
        setName(group.source_group_name || "");
        setFormStatus(sourceStatus(group.status));
        setFormPriority(sourcePriority(group.priority));
        setTargetId(
            publicTargets.some((target) => target.target_group_id === group.matched_target_group_id)
                ? group.matched_target_group_id || ""
                : "",
        );
        setMessage(`Đang sửa nhóm nguồn ${group.source_group_name || group.source_group_id}.`);
    }

    async function quickUpdate(group: InviteSourceGroup, patch: Partial<InviteSourceGroup>) {
        try {
            const result = await campaignApi.updateSourceGroup(group.source_group_id, patch);
            setGroups(result.groups);
            setMessage(`Đã cập nhật nhóm nguồn ${result.group.source_group_id}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    async function deleteGroup(group: InviteSourceGroup) {
        try {
            const result = await campaignApi.deleteSourceGroup(group.source_group_id);
            setGroups(result.groups);
            if (editingId === group.source_group_id) resetForm();
            setMessage(`Đã xóa nhóm nguồn ${result.source_group_id}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    async function importTargetGroup() {
        if (!targetGroupFormId.trim() || !targetGroupName.trim()) {
            setMessage("Nhập ID và tên nhóm đích trước khi import.");
            return;
        }

        try {
            const result = await campaignApi.importTargetGroups({
                rows: [
                    {
                        target_group_id: targetGroupFormId.trim(),
                        target_group_name: targetGroupName.trim(),
                        canonical_cluster: targetCluster || undefined,
                        target_link: targetLink.trim() || undefined,
                        is_link_enabled: targetLinkEnabled,
                    },
                ],
            });
            if (Array.isArray(result.groups)) setTargets(result.groups);
            resetTargetForm();
            setMessage(
                `Đã import ${result.imported} nhóm đích · ready ${result.ready} · chưa sẵn sàng ${result.not_ready}.`,
            );
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    async function importSourceGroups() {
        const parsed = parseTemplateRowsText(sourceImportRowsText);
        if (parsed.error) {
            setMessage(`Dữ liệu nhóm nguồn lỗi: ${parsed.error}`);
            return;
        }
        if (!parsed.rows.length) {
            setMessage("Dán ít nhất một dòng nhóm nguồn trước khi import.");
            return;
        }

        try {
            const result = await campaignApi.importSourceGroups({
                rows: normalizeSourceImportRows(parsed.rows),
            });
            if (Array.isArray(result.groups)) setGroups(result.groups);
            setMessage(
                `Đã import ${result.imported} nhóm nguồn · matched ${result.matched} · cần review ${result.needs_review}.`,
            );
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    const filtered = filterSourceGroups(groups, { search, status, priority });
    const matchedCount = groups.filter((group) => group.matched_target_group_id).length;
    const reviewCount = groups.filter((group) => group.status === "needs_review").length;

    return (
        <section className="workbench-grid source-group-workbench">
            <Panel
                title={editingId ? "Sửa nhóm nguồn" : "Nguồn nhóm"}
                description="Thêm, map và kiểm tra kho nhóm nguồn trước khi kéo thành viên."
            >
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
                        <input
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Healthy moms"
                        />
                    </label>
                    <div className="source-group-form-grid">
                        <label>
                            Trạng thái form
                            <select
                                value={formStatus}
                                onChange={(event) => setFormStatus(sourceStatus(event.target.value))}
                            >
                                {SOURCE_GROUP_STATUSES.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Ưu tiên
                            <select
                                value={formPriority}
                                onChange={(event) => setFormPriority(sourcePriority(event.target.value))}
                            >
                                {SOURCE_GROUP_PRIORITIES.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <label>
                        Mapping nhóm đích
                        <select value={targetId} onChange={(event) => setTargetId(event.target.value)}>
                            <option value="">Chưa map</option>
                            {publicTargets.map((target) => (
                                <option key={target.target_group_id} value={target.target_group_id}>
                                    {target.target_group_name || target.target_group_id}
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="button-row">
                        <Button
                            variant="primary"
                            icon={editingId ? <Save size={16} /> : <Plus size={16} />}
                            onClick={saveGroup}
                        >
                            {editingId ? "Cập nhật nhóm nguồn" : "Lưu nhóm nguồn"}
                        </Button>
                        {editingId ? (
                            <Button icon={<X size={16} />} onClick={resetForm}>
                                Hủy sửa
                            </Button>
                        ) : null}
                        <Button icon={<RefreshCcw size={16} />} onClick={() => void loadGroups()}>
                            Làm mới
                        </Button>
                    </div>
                    <div className="target-group-import-block">
                        <header>
                            <h3>Nhóm đích</h3>
                            <Badge tone="neutral">{publicTargets.length} nhóm có thể map</Badge>
                        </header>
                        <div className="target-group-form-grid">
                            <label>
                                ID nhóm đích
                                <input
                                    value={targetGroupFormId}
                                    onChange={(event) => setTargetGroupFormId(event.target.value)}
                                    placeholder="tg_healthy"
                                />
                            </label>
                            <label>
                                Tên nhóm đích
                                <input
                                    value={targetGroupName}
                                    onChange={(event) => setTargetGroupName(event.target.value)}
                                    placeholder="Ăn lành mỗi ngày"
                                />
                            </label>
                            <label>
                                Cụm nhóm đích
                                <select
                                    value={targetCluster}
                                    onChange={(event) => setTargetCluster(event.target.value)}
                                >
                                    <option value="">Chọn cụm</option>
                                    {INVITE_TARGET_CLUSTERS.map((item) => (
                                        <option key={item} value={item}>
                                            {item}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                Link nhóm đích
                                <input
                                    value={targetLink}
                                    onChange={(event) => setTargetLink(event.target.value)}
                                    placeholder="https://zalo.me/g/xxxx"
                                />
                            </label>
                        </div>
                        <div className="button-row target-group-actions">
                            <label className="inline-checkbox">
                                <input
                                    type="checkbox"
                                    checked={targetLinkEnabled}
                                    onChange={(event) => setTargetLinkEnabled(event.target.checked)}
                                />
                                <span>Cho phép dùng link mời</span>
                            </label>
                            <Button
                                variant="primary"
                                icon={<UploadCloud size={16} />}
                                onClick={() => void importTargetGroup()}
                            >
                                Import nhóm đích
                            </Button>
                        </div>
                        {publicTargets.length ? (
                            <div className="target-group-list" aria-label="Nhóm đích đang dùng">
                                {publicTargets.slice(0, 8).map((target) => (
                                    <span key={target.target_group_id} className="target-group-pill">
                                        <strong>{target.target_group_name || target.target_group_id}</strong>
                                        <small>{target.canonical_cluster || target.target_group_id}</small>
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="muted-text">Chưa có nhóm đích công khai để map.</p>
                        )}
                    </div>
                    <div className="target-group-import-block">
                        <header>
                            <h3>Import nhóm nguồn</h3>
                            <Badge tone="neutral">{parseTemplateRowsText(sourceImportRowsText).rows.length} dòng</Badge>
                        </header>
                        <label>
                            Dữ liệu nhóm nguồn CSV/TSV/JSON
                            <textarea
                                value={sourceImportRowsText}
                                onChange={(event) => setSourceImportRowsText(event.target.value)}
                                rows={7}
                                placeholder='{"rows":[{"source_group_id":"src_healthy","source_group_name":"Healthy moms"}]}'
                            />
                        </label>
                        <div className="button-row target-group-actions">
                            <Button
                                variant="primary"
                                icon={<UploadCloud size={16} />}
                                onClick={() => void importSourceGroups()}
                            >
                                Import nhóm nguồn hàng loạt
                            </Button>
                        </div>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                <div className="invite-review-summary" aria-label="Tóm tắt nhóm nguồn">
                    <Badge tone="info">{groups.length} nguồn</Badge>
                    <Badge tone={reviewCount ? "warning" : "success"}>{reviewCount} cần review</Badge>
                    <Badge tone={matchedCount ? "success" : "neutral"}>{matchedCount} đã map</Badge>
                    <Badge tone="neutral">{publicTargets.length} nhóm đích</Badge>
                </div>
                <div className="filter-row source-group-filter-row">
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
                    <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                        <option value="">Tất cả ưu tiên</option>
                        {SOURCE_GROUP_PRIORITIES.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>
                <TableWrap>
                    <table className="data-table source-group-table">
                        <thead>
                            <tr>
                                <th>Nguồn</th>
                                <th>Trạng thái</th>
                                <th>Ưu tiên</th>
                                <th>Mapping</th>
                                <th>Metrics</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((group) => (
                                <tr key={group.source_group_id}>
                                    <td>
                                        <strong>{group.source_group_name || group.source_group_id}</strong>
                                        <span>{sourceLink(group) || group.source_group_id}</span>
                                        <span>{group.canonical_cluster || "Chưa phân cụm"}</span>
                                        <span>{group.source_account || group.owner_account || "Chưa có account"}</span>
                                    </td>
                                    <td>
                                        <select
                                            aria-label={`Trạng thái ${group.source_group_id}`}
                                            value={sourceStatus(group.status)}
                                            onChange={(event) =>
                                                void quickUpdate(group, { status: sourceStatus(event.target.value) })
                                            }
                                        >
                                            {SOURCE_GROUP_STATUSES.map((item) => (
                                                <option key={item} value={item}>
                                                    {item}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td>
                                        <select
                                            aria-label={`Ưu tiên ${group.source_group_id}`}
                                            value={sourcePriority(group.priority)}
                                            onChange={(event) =>
                                                void quickUpdate(group, { priority: event.target.value })
                                            }
                                        >
                                            {SOURCE_GROUP_PRIORITIES.map((item) => (
                                                <option key={item} value={item}>
                                                    {item}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td>
                                        <select
                                            aria-label={`Mapping ${group.source_group_id}`}
                                            value={
                                                publicTargets.some(
                                                    (target) =>
                                                        target.target_group_id === group.matched_target_group_id,
                                                )
                                                    ? group.matched_target_group_id
                                                    : ""
                                            }
                                            onChange={(event) =>
                                                void quickUpdate(group, { matched_target_group_id: event.target.value })
                                            }
                                        >
                                            <option value="">Chưa map</option>
                                            {publicTargets.map((target) => (
                                                <option key={target.target_group_id} value={target.target_group_id}>
                                                    {target.target_group_name || target.target_group_id}
                                                </option>
                                            ))}
                                        </select>
                                        <span>{targetLabel(group.matched_target_group_id)}</span>
                                    </td>
                                    <td>
                                        {typeof group.member_count === "number"
                                            ? `${group.member_count} members`
                                            : "Chưa có member"}
                                        <span>
                                            Score{" "}
                                            {typeof group.conversion_score === "number"
                                                ? group.conversion_score
                                                : "n/a"}
                                        </span>
                                        {group.matched_keywords?.length ? (
                                            <span>{group.matched_keywords.join(", ")}</span>
                                        ) : null}
                                    </td>
                                    <td>
                                        <div className="table-action-row">
                                            <Button
                                                className="compact-button"
                                                icon={<Pencil size={14} aria-hidden="true" />}
                                                onClick={() => editGroup(group)}
                                                aria-label={`Sửa ${group.source_group_id}`}
                                            >
                                                Sửa
                                            </Button>
                                            <Button
                                                className="compact-button"
                                                variant="danger"
                                                icon={<Trash2 size={14} aria-hidden="true" />}
                                                onClick={() => void deleteGroup(group)}
                                                aria-label={`Xóa ${group.source_group_id}`}
                                            >
                                                Xóa
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {!filtered.length ? (
                                <tr>
                                    <td colSpan={6}>Không có nhóm nguồn phù hợp bộ lọc.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
            </Panel>
        </section>
    );
}
