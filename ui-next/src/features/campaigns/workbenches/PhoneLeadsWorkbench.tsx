import { useEffect, useState } from "react";
import { Download, Eye, ListChecks, Play, RefreshCw, SearchCheck, UploadCloud } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { Phase1Account, PhoneLead, QueueWorkbenchFilters } from "../campaignTypes";
import { CUSTOMER_STAGE_OPTIONS, csvDataHref } from "./workbenchUtils";

type PhoneLeadsWorkbenchProps = {
    onOpenQueueReview?: (filters: QueueWorkbenchFilters) => void;
};

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function parseLines(value: string) {
    return value
        .split(/\r?\n|,/)
        .map((line) => line.trim())
        .filter(Boolean);
}

function positiveNumber(value: string, fallback: number) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function metric(value: unknown) {
    return typeof value === "number" ? value : 0;
}

function formatDateTime(value?: string) {
    if (!value) return "-";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString("vi-VN", { hour12: false });
}

function leadHaystack(lead: PhoneLead) {
    return [
        lead.phone,
        lead.zalo_uid,
        lead.profile_name,
        lead.friend_status,
        lead.segment,
        lead.stage,
        lead.source_id,
    ]
        .map((value) => String(value || "").toLowerCase())
        .join(" ");
}

function accountOptionLabel(account: Phase1Account) {
    return [account.display_name, account.account_id, account.role, account.status].filter(Boolean).join(" - ");
}

export function PhoneLeadsWorkbench({ onOpenQueueReview }: PhoneLeadsWorkbenchProps) {
    const [phonesText, setPhonesText] = useState("");
    const [accountId, setAccountId] = useState("");
    const [accountSuggestions, setAccountSuggestions] = useState<Phase1Account[]>([]);
    const [accountListMessage, setAccountListMessage] = useState("Đang tải account...");
    const [sourceId, setSourceId] = useState("");
    const [campaignId, setCampaignId] = useState("");
    const [segment, setSegment] = useState("");
    const [limit, setLimit] = useState("50");
    const [search, setSearch] = useState("");
    const [resolvedFilter, setResolvedFilter] = useState("all");
    const [leads, setLeads] = useState<PhoneLead[]>([]);
    const [lastQueueFilters, setLastQueueFilters] = useState<QueueWorkbenchFilters>();
    const [confirmLiveConvert, setConfirmLiveConvert] = useState(false);
    const [busy, setBusy] = useState(false);
    const [detailBusyPhone, setDetailBusyPhone] = useState("");
    const [selectedPhone, setSelectedPhone] = useState("");
    const [stageCustomerId, setStageCustomerId] = useState("");
    const [stageValue, setStageValue] = useState("engaged");
    const [stageReason, setStageReason] = useState("");
    const [stageOperator, setStageOperator] = useState("");
    const [stageStrict, setStageStrict] = useState(false);
    const [stageMessage, setStageMessage] = useState("Chọn khách trong bảng để cập nhật stage CRM.");
    const [message, setMessage] = useState("Nhập SĐT trước, sau đó lưu hoặc xếp hàng dò Zalo.");

    async function loadLeads(successMessage?: string) {
        try {
            const data = await campaignApi.phoneLeads();
            setLeads(Array.isArray(data) ? data : []);
            if (successMessage) setMessage(successMessage);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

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
        void loadLeads();
        void loadAccounts();
    }, []);

    async function importPhones() {
        if (!phonesText.trim()) {
            setMessage("Nhập ít nhất một số điện thoại trước.");
            return;
        }

        setBusy(true);
        setConfirmLiveConvert(false);
        setLastQueueFilters(undefined);
        try {
            const result = await campaignApi.importPhoneLeads({
                text: phonesText,
                source_id: sourceId.trim() || undefined,
                campaign_id: campaignId.trim() || undefined,
                segment: segment.trim() || undefined,
            });
            setLeads(Array.isArray(result.phone_leads) ? result.phone_leads : []);
            setMessage(`Đã nhập ${metric(result.imported)} số.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function queueResolvePhones() {
        if (!accountId.trim()) {
            setMessage("Nhập tài khoản dò Zalo trước.");
            return;
        }

        const phones = parseLines(phonesText);
        if (!phones.length && !leads.some((lead) => !lead.zalo_uid)) {
            setMessage("Nhập SĐT hoặc tải danh sách còn chưa dò trước.");
            return;
        }

        setBusy(true);
        setConfirmLiveConvert(false);
        setLastQueueFilters(undefined);
        try {
            const result = await campaignApi.resolvePhoneLeads({
                account_id: accountId.trim(),
                phones: phones.length ? phones : undefined,
                campaign_id: campaignId.trim() || undefined,
                limit: positiveNumber(limit, phones.length || 50),
                run: false,
            });
            const nextMessage = `Đã xếp hàng ${metric(result.enqueued)} action resolve_phone.`;
            setMessage(nextMessage);
            setLastQueueFilters({
                campaignId: campaignId.trim(),
                type: "resolve_phone",
                status: "queued",
            });
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function runLiveConvert() {
        const phones = parseLines(phonesText);
        if (!accountId.trim()) {
            setMessage("Nhập tài khoản dò Zalo trước.");
            return;
        }
        if (!phones.length) {
            setMessage("Nhập ít nhất một số điện thoại trước khi chạy dò live.");
            return;
        }
        if (!confirmLiveConvert) {
            setConfirmLiveConvert(true);
            setMessage(
                `Xác nhận chạy dò SĐT sang Zalo cho ${phones.length} số. Bấm Xác nhận dò SĐT → Zalo để chạy live.`,
            );
            return;
        }

        setBusy(true);
        setLastQueueFilters(undefined);
        try {
            const result = await campaignApi.convertPhoneLeads({
                account_id: accountId.trim(),
                text: phonesText,
                source_id: sourceId.trim() || undefined,
                campaign_id: campaignId.trim() || undefined,
                segment: segment.trim() || undefined,
                limit: positiveNumber(limit, phones.length),
            });
            const nextLeads = Array.isArray(result.phone_leads) ? result.phone_leads : [];
            const resolvedCount = nextLeads.filter((lead) => lead.zalo_uid).length;
            setLeads(nextLeads);
            setConfirmLiveConvert(false);
            setMessage(`Đã dò ${metric(result.imported)} SĐT, hiện có ${resolvedCount} Zalo.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function openLeadDetail(phone: string) {
        try {
            setDetailBusyPhone(phone);
            const detail = await campaignApi.phoneLead(phone);
            setLeads((current) =>
                current.some((lead) => lead.phone === detail.phone)
                    ? current.map((lead) => (lead.phone === detail.phone ? detail : lead))
                    : [detail, ...current],
            );
            setSelectedPhone(detail.phone);
            setMessage(`Đã tải detail SĐT ${detail.phone}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setDetailBusyPhone("");
        }
    }

    function prefillStageFromLead(lead: PhoneLead) {
        const customerId = lead.zalo_uid || lead.phone;
        setStageCustomerId(customerId);
        setStageValue(lead.stage || "engaged");
        setStageMessage(`Đã chọn ${customerId} để cập nhật giai đoạn.`);
    }

    async function updateCustomerStage() {
        const customerId = stageCustomerId.trim();
        if (!customerId) {
            setStageMessage("Nhập UID hoặc SĐT cần cập nhật giai đoạn trước.");
            return;
        }
        setBusy(true);
        try {
            const result = await campaignApi.updateCustomerStage(customerId, {
                stage: stageValue,
                reason: stageReason.trim() || undefined,
                operator: stageOperator.trim() || undefined,
                strict: stageStrict,
            });
            const phoneLeadCount = result.updated.phone_lead ? 1 : 0;
            setStageMessage(
                `Đã cập nhật giai đoạn: khách SĐT=${phoneLeadCount}, thành viên nhóm=${metric(result.updated.group_members)}.`,
            );
            await loadLeads();
        } catch (error) {
            setStageMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    const visibleLeads = leads
        .filter((lead) => {
            if (resolvedFilter === "resolved" && !lead.zalo_uid) return false;
            if (resolvedFilter === "unresolved" && lead.zalo_uid) return false;
            const searchText = search.trim().toLowerCase();
            return searchText ? leadHaystack(lead).includes(searchText) : true;
        })
        .sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || "")));
    const resolvedCount = leads.filter((lead) => lead.zalo_uid).length;
    const unresolvedCount = leads.length - resolvedCount;
    const selectedLead = leads.find((lead) => lead.phone === selectedPhone);
    const phoneLeadsCsvHref = csvDataHref(leads);

    return (
        <section className="workbench-grid">
            <Panel title="Khách SĐT" description="Nhập số điện thoại, phân khúc và queue dò Zalo để team kiểm trước.">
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
                        Số điện thoại
                        <textarea
                            value={phonesText}
                            onChange={(event) => {
                                setPhonesText(event.target.value);
                                setConfirmLiveConvert(false);
                            }}
                            rows={8}
                            placeholder={"0901000001\n0912000002"}
                        />
                    </label>
                    <div className="invite-enqueue-grid">
                        <label>
                            Tài khoản dò Zalo
                            <input
                                list="campaign-account-options"
                                value={accountId}
                                onChange={(event) => {
                                    setAccountId(event.target.value);
                                    setConfirmLiveConvert(false);
                                }}
                                placeholder="bot_1"
                            />
                        </label>
                        <label>
                            Nguồn SĐT
                            <input
                                value={sourceId}
                                onChange={(event) => {
                                    setSourceId(event.target.value);
                                    setConfirmLiveConvert(false);
                                }}
                                placeholder="source_phone"
                            />
                        </label>
                        <label>
                            Campaign SĐT
                            <input
                                value={campaignId}
                                onChange={(event) => {
                                    setCampaignId(event.target.value);
                                    setConfirmLiveConvert(false);
                                }}
                                placeholder="phone_june"
                            />
                        </label>
                        <label>
                            Phân khúc SĐT
                            <input
                                value={segment}
                                onChange={(event) => {
                                    setSegment(event.target.value);
                                    setConfirmLiveConvert(false);
                                }}
                                placeholder="mẹ bỉm"
                            />
                        </label>
                        <label>
                            Giới hạn dò
                            <input
                                value={limit}
                                onChange={(event) => {
                                    setLimit(event.target.value);
                                    setConfirmLiveConvert(false);
                                }}
                                inputMode="numeric"
                            />
                        </label>
                    </div>
                    <Badge tone={accountSuggestions.length ? "success" : "neutral"}>{accountListMessage}</Badge>
                    <div className="button-row">
                        <Button icon={<UploadCloud size={16} />} onClick={() => void importPhones()} disabled={busy}>
                            Nhập SĐT
                        </Button>
                        <Button
                            variant="primary"
                            icon={<SearchCheck size={16} />}
                            onClick={() => void queueResolvePhones()}
                            disabled={busy}
                        >
                            Xếp hàng dò Zalo
                        </Button>
                        <Button icon={<RefreshCw size={16} />} onClick={() => void loadLeads()} disabled={busy}>
                            Làm mới
                        </Button>
                        <Button
                            variant={confirmLiveConvert ? "danger" : "secondary"}
                            icon={<Play size={16} />}
                            onClick={() => void runLiveConvert()}
                            disabled={busy}
                        >
                            {confirmLiveConvert ? "Xác nhận dò SĐT → Zalo" : "Chạy dò SĐT → Zalo"}
                        </Button>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                <div className="content-review-summary" aria-label="Phone lead summary">
                    <Badge tone="neutral">{leads.length} tổng</Badge>
                    <Badge tone="success">{resolvedCount} đã dò</Badge>
                    <Badge tone={unresolvedCount ? "warning" : "neutral"}>{unresolvedCount} chưa dò</Badge>
                    <Badge tone="info">Hiển thị {visibleLeads.length}</Badge>
                </div>
                <div className="invite-enqueue-grid">
                    <label>
                        Tìm khách SĐT
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="SĐT, UID, tên, nguồn"
                        />
                    </label>
                    <label>
                        Trạng thái dò
                        <select value={resolvedFilter} onChange={(event) => setResolvedFilter(event.target.value)}>
                            <option value="all">Tất cả</option>
                            <option value="unresolved">Chưa dò</option>
                            <option value="resolved">Đã dò</option>
                        </select>
                    </label>
                </div>
                <div className="form-stack customer-stage-controls">
                    <div className="invite-enqueue-grid">
                        <label>
                            UID/SĐT cần cập nhật giai đoạn
                            <input
                                value={stageCustomerId}
                                onChange={(event) => setStageCustomerId(event.target.value)}
                                placeholder="uid hoặc số điện thoại"
                            />
                        </label>
                        <label>
                            Giai đoạn mới
                            <select value={stageValue} onChange={(event) => setStageValue(event.target.value)}>
                                {CUSTOMER_STAGE_OPTIONS.map((stage) => (
                                    <option key={stage} value={stage}>
                                        {stage}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Lý do cập nhật
                            <input
                                value={stageReason}
                                onChange={(event) => setStageReason(event.target.value)}
                                placeholder="đã phản hồi, đã mua..."
                            />
                        </label>
                        <label>
                            Người cập nhật
                            <input
                                value={stageOperator}
                                onChange={(event) => setStageOperator(event.target.value)}
                                placeholder="mkt_lead"
                            />
                        </label>
                        <label className="inline-checkbox">
                            <input
                                type="checkbox"
                                checked={stageStrict}
                                onChange={(event) => setStageStrict(event.target.checked)}
                            />
                            Strict match
                        </label>
                    </div>
                    <div className="button-row">
                        <Button icon={<ListChecks size={16} />} onClick={() => void updateCustomerStage()} disabled={busy}>
                            Lưu giai đoạn
                        </Button>
                        <Badge tone="info">{stageMessage}</Badge>
                    </div>
                </div>
                <div className="button-row">
                    <a
                        className="ui-button ui-button-secondary phone-lead-export-link"
                        href={phoneLeadsCsvHref}
                        download="phase1-phone-leads.csv"
                    >
                        <span className="ui-button-icon">
                            <Download size={16} aria-hidden="true" />
                        </span>
                        <span>Tải CSV khách SĐT</span>
                    </a>
                    {onOpenQueueReview && lastQueueFilters ? (
                        <Button icon={<ListChecks size={16} />} onClick={() => onOpenQueueReview(lastQueueFilters)}>
                            Mở hàng đợi dò SĐT
                        </Button>
                    ) : null}
                </div>
                <TableWrap>
                    <table className="data-table phone-lead-table">
                        <thead>
                            <tr>
                                <th>SĐT</th>
                                <th>Zalo UID</th>
                                <th>Tên</th>
                                <th>Bạn bè</th>
                                <th>Phân khúc</th>
                                <th>Giai đoạn</th>
                                <th>Nguồn</th>
                                <th>Cập nhật</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleLeads.slice(0, 100).map((lead) => (
                                <tr key={lead.phone}>
                                    <td>{lead.phone}</td>
                                    <td>{lead.zalo_uid || "-"}</td>
                                    <td>{lead.profile_name || "-"}</td>
                                    <td>{lead.friend_status || "-"}</td>
                                    <td>{lead.segment || "-"}</td>
                                    <td>{lead.stage || "new_lead"}</td>
                                    <td>{lead.source_id || "-"}</td>
                                    <td>{formatDateTime(lead.updated_at)}</td>
                                    <td>
                                        <div className="button-row">
                                            <Button
                                                className="compact-button"
                                                icon={<Eye size={14} aria-hidden="true" />}
                                                onClick={() => void openLeadDetail(lead.phone)}
                                                disabled={detailBusyPhone === lead.phone}
                                                aria-label={`Mở detail SĐT ${lead.phone}`}
                                            >
                                                Detail
                                            </Button>
                                            <Button
                                                className="compact-button"
                                                icon={<ListChecks size={14} aria-hidden="true" />}
                                                onClick={() => prefillStageFromLead(lead)}
                                                aria-label={`Cập nhật giai đoạn SĐT ${lead.phone}`}
                                            >
                                                Stage
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {!visibleLeads.length ? (
                                <tr>
                                    <td colSpan={9}>Không có khách SĐT phù hợp.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
                {selectedLead ? (
                    <div className="queue-json-panel phone-lead-detail-panel">
                        <h3>JSON khách SĐT</h3>
                        <pre>{JSON.stringify(selectedLead, null, 2)}</pre>
                    </div>
                ) : null}
            </Panel>
        </section>
    );
}
