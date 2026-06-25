import { useEffect, useMemo, useState } from "react";
import { ListChecks, RefreshCw, Save, UserCog } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type {
    Phase1Account,
    Phase1AccountRole,
    Phase1AccountStatus,
    ProfileSet,
    ProfileSetCreateRequest,
    QueueWorkbenchFilters,
} from "../campaignTypes";

type ProfileSetsWorkbenchProps = {
    onOpenQueueReview?: (filters: QueueWorkbenchFilters) => void;
};

type ProfileSetDraft = {
    profile_set_id: string;
    campaign_id: string;
    display_name: string;
    avatar_path: string;
    bio: string;
    target_segment: string;
    opening_script_id: string;
};

const emptyDraft: ProfileSetDraft = {
    profile_set_id: "",
    campaign_id: "",
    display_name: "",
    avatar_path: "",
    bio: "",
    target_segment: "",
    opening_script_id: "",
};

const accountRoles: Phase1AccountRole[] = ["scan", "friend", "invite", "group_care", "inbox_sale", "cskh"];

const accountStatuses: Phase1AccountStatus[] = ["warming", "active", "limited", "reported", "locked"];

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function clean(value: string) {
    const text = value.trim();
    return text || undefined;
}

function accountLabel(account: Phase1Account) {
    return [account.display_name, account.account_id].filter(Boolean).join(" · ") || account.account_id;
}

function accountTone(status: Phase1Account["status"]) {
    if (status === "active") return "success";
    if (status === "limited" || status === "reported" || status === "locked") return "danger";
    return "neutral";
}

function profileLabel(profile: ProfileSet) {
    return profile.display_name || profile.profile_set_id;
}

function parseRiskFlags(value: string) {
    return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
}

function formatDateTime(value?: string) {
    if (!value) return "-";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString("vi-VN", { hour12: false });
}

function profileBody(draft: ProfileSetDraft): ProfileSetCreateRequest {
    return {
        profile_set_id: clean(draft.profile_set_id),
        campaign_id: clean(draft.campaign_id),
        display_name: clean(draft.display_name),
        avatar_path: clean(draft.avatar_path),
        bio: clean(draft.bio),
        target_segment: clean(draft.target_segment),
        opening_script_id: clean(draft.opening_script_id),
    };
}

export function ProfileSetsWorkbench({ onOpenQueueReview }: ProfileSetsWorkbenchProps) {
    const [accounts, setAccounts] = useState<Phase1Account[]>([]);
    const [profileSets, setProfileSets] = useState<ProfileSet[]>([]);
    const [draft, setDraft] = useState<ProfileSetDraft>(emptyDraft);
    const [selectedAccountId, setSelectedAccountId] = useState("");
    const [selectedProfileSetId, setSelectedProfileSetId] = useState("");
    const [roleDraft, setRoleDraft] = useState<Phase1AccountRole>("scan");
    const [statusDraft, setStatusDraft] = useState<Phase1AccountStatus>("warming");
    const [riskFlagsDraft, setRiskFlagsDraft] = useState("");
    const [lastQueueFilters, setLastQueueFilters] = useState<QueueWorkbenchFilters>();
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("Tạo bộ hồ sơ MKT, sau đó queue update_profile để duyệt trước khi chạy.");

    const selectedProfile = useMemo(
        () => profileSets.find((profile) => profile.profile_set_id === selectedProfileSetId),
        [profileSets, selectedProfileSetId],
    );

    const selectedAccount = useMemo(
        () => accounts.find((account) => account.account_id === selectedAccountId),
        [accounts, selectedAccountId],
    );

    const selectedRiskFlagsKey = selectedAccount?.risk_flags?.join(",") ?? "";

    async function loadProfileOps(successMessage?: string) {
        setBusy(true);
        try {
            const [nextAccounts, nextProfileSets] = await Promise.all([
                campaignApi.phase1Accounts(),
                campaignApi.profileSets(),
            ]);
            const safeAccounts = Array.isArray(nextAccounts) ? nextAccounts : [];
            const safeProfileSets = Array.isArray(nextProfileSets) ? nextProfileSets : [];
            setAccounts(safeAccounts);
            setProfileSets(safeProfileSets);
            setSelectedAccountId((current) =>
                current && safeAccounts.some((account) => account.account_id === current)
                    ? current
                    : safeAccounts[0]?.account_id ?? "",
            );
            setSelectedProfileSetId((current) =>
                current && safeProfileSets.some((profile) => profile.profile_set_id === current)
                    ? current
                    : safeProfileSets[0]?.profile_set_id ?? "",
            );
            setMessage(successMessage ?? `Đã tải ${safeAccounts.length} account và ${safeProfileSets.length} profile set.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    useEffect(() => {
        void loadProfileOps();
    }, []);

    useEffect(() => {
        setRoleDraft(selectedAccount?.role ?? "scan");
        setStatusDraft(selectedAccount?.status ?? "warming");
        setRiskFlagsDraft(selectedAccount?.risk_flags?.join(", ") ?? "");
    }, [selectedAccount?.account_id, selectedAccount?.role, selectedAccount?.status, selectedRiskFlagsKey]);

    function updateDraft(key: keyof ProfileSetDraft, value: string) {
        setDraft((current) => ({ ...current, [key]: value }));
    }

    function updateAccountRow(accountUpdate: Phase1Account) {
        setAccounts((current) =>
            current.map((account) =>
                account.account_id === accountUpdate.account_id ? { ...account, ...accountUpdate } : account,
            ),
        );
    }

    async function createProfileSet() {
        const body = profileBody(draft);
        if (!body.display_name && !body.bio && !body.avatar_path) {
            setMessage("Nhập ít nhất tên hiển thị, bio hoặc avatar path trước khi tạo profile set.");
            return;
        }

        setBusy(true);
        setLastQueueFilters(undefined);
        try {
            const saved = await campaignApi.createProfileSet(body);
            setProfileSets((current) => [saved, ...current.filter((item) => item.profile_set_id !== saved.profile_set_id)]);
            setSelectedProfileSetId(saved.profile_set_id);
            setDraft((current) => ({ ...current, profile_set_id: saved.profile_set_id }));
            setMessage(`Đã tạo profile set ${saved.profile_set_id}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function applyProfileSet() {
        if (!selectedAccountId) {
            setMessage("Chọn tài khoản cần áp profile trước.");
            return;
        }
        if (!selectedProfileSetId) {
            setMessage("Chọn profile set trước.");
            return;
        }

        setBusy(true);
        setLastQueueFilters(undefined);
        try {
            const result = await campaignApi.applyProfileSet(selectedAccountId, selectedProfileSetId);
            setAccounts((current) =>
                current.map((account) =>
                    account.account_id === result.account.account_id ? { ...account, ...result.account } : account,
                ),
            );
            const filters: QueueWorkbenchFilters = {
                campaignId: result.action.campaign_id ?? selectedProfile?.campaign_id ?? "",
                type: "update_profile",
                status: result.action.status === "queued" ? "queued" : result.action.status,
            };
            setLastQueueFilters(filters);
            setMessage(`Đã queue update_profile ${result.action.action_id} cho ${selectedAccountId}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function updateRole() {
        if (!selectedAccountId) {
            setMessage("Chọn tài khoản trước khi cập nhật vai trò.");
            return;
        }

        setBusy(true);
        try {
            const updated = await campaignApi.updateAccountRole(selectedAccountId, roleDraft);
            updateAccountRow({ ...updated, account_id: updated.account_id ?? selectedAccountId });
            setMessage(`Đã cập nhật vai trò ${selectedAccountId} thành ${updated.role ?? roleDraft}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function updateStatus() {
        if (!selectedAccountId) {
            setMessage("Chọn tài khoản trước khi cập nhật trạng thái.");
            return;
        }

        setBusy(true);
        try {
            const updated = await campaignApi.updateAccountStatus(selectedAccountId, {
                status: statusDraft,
                risk_flags: parseRiskFlags(riskFlagsDraft),
            });
            updateAccountRow({ ...updated, account_id: updated.account_id ?? selectedAccountId });
            setMessage(`Đã cập nhật trạng thái ${selectedAccountId} thành ${updated.status ?? statusDraft}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="workbench-grid profile-sets-workbench">
            <Panel
                title="Tài khoản chiến dịch"
                description={message}
                actions={
                    <Button icon={<RefreshCw size={16} aria-hidden="true" />} onClick={() => void loadProfileOps()} disabled={busy}>
                        Làm mới
                    </Button>
                }
            >
                <div className="form-stack">
                    <div className="profile-set-grid">
                        <label>
                            Profile set ID
                            <input
                                value={draft.profile_set_id}
                                onChange={(event) => updateDraft("profile_set_id", event.target.value)}
                                placeholder="profile_mkt_june"
                            />
                        </label>
                        <label>
                            Campaign profile
                            <input
                                value={draft.campaign_id}
                                onChange={(event) => updateDraft("campaign_id", event.target.value)}
                                placeholder="camp_mkt"
                            />
                        </label>
                        <label>
                            Tên hiển thị profile
                            <input
                                value={draft.display_name}
                                onChange={(event) => updateDraft("display_name", event.target.value)}
                                placeholder="MKT Bot"
                            />
                        </label>
                        <label>
                            Avatar path profile
                            <input
                                value={draft.avatar_path}
                                onChange={(event) => updateDraft("avatar_path", event.target.value)}
                                placeholder="D:/assets/avatar.png"
                            />
                        </label>
                        <label>
                            Bio profile
                            <textarea
                                value={draft.bio}
                                onChange={(event) => updateDraft("bio", event.target.value)}
                                rows={3}
                                placeholder="Bio ngắn cho tài khoản chiến dịch"
                            />
                        </label>
                        <label>
                            Phân khúc profile
                            <input
                                value={draft.target_segment}
                                onChange={(event) => updateDraft("target_segment", event.target.value)}
                                placeholder="me bim"
                            />
                        </label>
                        <label>
                            Opening script ID profile
                            <input
                                value={draft.opening_script_id}
                                onChange={(event) => updateDraft("opening_script_id", event.target.value)}
                                placeholder="script_welcome"
                            />
                        </label>
                    </div>
                    <div className="button-row">
                        <Button variant="primary" icon={<Save size={16} aria-hidden="true" />} onClick={() => void createProfileSet()} disabled={busy}>
                            Tạo profile set
                        </Button>
                    </div>
                    <div className="profile-set-grid">
                        <label>
                            Tài khoản áp profile
                            <select value={selectedAccountId} onChange={(event) => setSelectedAccountId(event.target.value)}>
                                <option value="">Chọn tài khoản</option>
                                {accounts.map((account) => (
                                    <option key={account.account_id} value={account.account_id}>
                                        {accountLabel(account)}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Chọn profile set
                            <select
                                value={selectedProfileSetId}
                                onChange={(event) => setSelectedProfileSetId(event.target.value)}
                            >
                                <option value="">Chọn profile set</option>
                                {profileSets.map((profile) => (
                                    <option key={profile.profile_set_id} value={profile.profile_set_id}>
                                        {profileLabel(profile)} · {profile.profile_set_id}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <div className="profile-set-grid">
                        <label>
                            Vai trò tài khoản
                            <select
                                value={roleDraft}
                                disabled={!selectedAccountId || busy}
                                onChange={(event) => setRoleDraft(event.target.value as Phase1AccountRole)}
                            >
                                {accountRoles.map((role) => (
                                    <option key={role} value={role}>
                                        {role}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Trạng thái tài khoản
                            <select
                                value={statusDraft}
                                disabled={!selectedAccountId || busy}
                                onChange={(event) => setStatusDraft(event.target.value as Phase1AccountStatus)}
                            >
                                {accountStatuses.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Risk flags tài khoản
                            <input
                                value={riskFlagsDraft}
                                disabled={!selectedAccountId || busy}
                                onChange={(event) => setRiskFlagsDraft(event.target.value)}
                                placeholder="manual_review, daily_limit"
                            />
                        </label>
                    </div>
                    <div className="button-row">
                        <Button
                            variant="primary"
                            icon={<ListChecks size={16} aria-hidden="true" />}
                            onClick={() => void applyProfileSet()}
                            disabled={busy}
                        >
                            Queue cập nhật hồ sơ
                        </Button>
                        <Button icon={<Save size={16} aria-hidden="true" />} onClick={() => void updateRole()} disabled={busy}>
                            Lưu vai trò
                        </Button>
                        <Button icon={<Save size={16} aria-hidden="true" />} onClick={() => void updateStatus()} disabled={busy}>
                            Lưu trạng thái
                        </Button>
                        {lastQueueFilters ? (
                            <Button
                                icon={<UserCog size={16} aria-hidden="true" />}
                                onClick={() => onOpenQueueReview?.(lastQueueFilters)}
                            >
                                Mở Queue update_profile
                            </Button>
                        ) : null}
                    </div>
                </div>
            </Panel>

            <Panel
                title="Profile sets đã lưu"
                description={`${profileSets.length} profile set · ${accounts.length} account chiến dịch`}
                actions={<Badge tone={accounts.some((account) => account.profile_set_id) ? "success" : "neutral"}>review-first</Badge>}
            >
                <div className="form-stack">
                    <TableWrap>
                        <table>
                            <thead>
                                <tr>
                                    <th>Profile</th>
                                    <th>Campaign</th>
                                    <th>Segment</th>
                                    <th>Content</th>
                                    <th>Updated</th>
                                </tr>
                            </thead>
                            <tbody>
                                {profileSets.length ? (
                                    profileSets.map((profile) => (
                                        <tr key={profile.profile_set_id}>
                                            <td>
                                                <strong>{profile.profile_set_id}</strong>
                                                <div className="muted-text">{profile.display_name || "-"}</div>
                                            </td>
                                            <td>{profile.campaign_id || "-"}</td>
                                            <td>{profile.target_segment || "-"}</td>
                                            <td>
                                                <div className="profile-set-copy">
                                                    {profile.bio ? <span>{profile.bio}</span> : null}
                                                    {profile.avatar_path ? <span>{profile.avatar_path}</span> : null}
                                                    {profile.opening_script_id ? <span>{profile.opening_script_id}</span> : null}
                                                </div>
                                            </td>
                                            <td>{formatDateTime(profile.updated_at)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5}>Chưa có profile set.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </TableWrap>
                    <TableWrap>
                        <table>
                            <thead>
                                <tr>
                                    <th>Account</th>
                                    <th>Status</th>
                                    <th>Role</th>
                                    <th>Risk flags</th>
                                    <th>Profile set</th>
                                </tr>
                            </thead>
                            <tbody>
                                {accounts.length ? (
                                    accounts.map((account) => (
                                        <tr key={account.account_id}>
                                            <td>
                                                <strong>{account.display_name || account.account_id}</strong>
                                                <div className="muted-text">{account.account_id}</div>
                                            </td>
                                            <td>
                                                <Badge tone={accountTone(account.status)}>{account.status || "unknown"}</Badge>
                                            </td>
                                            <td>{account.role || "-"}</td>
                                            <td>{account.risk_flags?.length ? account.risk_flags.join(", ") : "-"}</td>
                                            <td>{account.profile_set_id || "-"}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5}>Chưa có account Phase 1.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </TableWrap>
                </div>
            </Panel>
        </section>
    );
}
