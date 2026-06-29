import {
    Download,
    FileText,
    KeyRound,
    Play,
    PlugZap,
    Plus,
    RefreshCcw,
    Square,
    Trash2,
    Unplug,
    UserMinus,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ApiError } from "../../shared/api/client";
import { Badge, Button, Panel } from "../../shared/ui";
import { AccountQrPanel } from "./AccountQrPanel";
import { useAccountContext } from "./AccountContext";
import {
    accountDisplayName,
    accountStatusLabel,
    buildAccountExportPayload,
    filterAccounts,
    getAccountSummary,
    type AccountFilter,
} from "./accountHubModel";
import {
    accountOperationsApi,
    buildAccountExportUrl,
    type ManagedAccountDetail,
    type ManagedAccountFriend,
    type ManagedAccountGroup,
    type ManagedAccountOverview,
    type ManagedBotLog,
    type ManagedBotStatus,
    type ManagedAccountSnapshot,
    type ManagedAccountSyncSource,
    type ManagedAccountSyncTarget,
    type ProfileSet,
    type ProfileSetCreateInput,
    type ProxyEntry,
} from "./accountOperationsApi";
import {
    PHASE1_ACCOUNT_ROLES,
    PHASE1_ACCOUNT_STATUSES,
    type AccountSummary,
    type Phase1AccountRole,
    type Phase1AccountStatus,
} from "./accountTypes";

type ActionStatus = "idle" | "loading" | "success" | "error";

type PendingRemoveFriend = {
    friendId: string;
    label: string;
};

const filters: Array<{ id: AccountFilter; label: string }> = [
    { id: "all", label: "Tất cả" },
    { id: "active", label: "Sẵn sàng" },
    { id: "offline", label: "Cần đăng nhập" },
    { id: "stored", label: "Đã lưu" },
    { id: "proxied", label: "Dùng proxy" },
];

const syncTargetOptions: Array<{ id: ManagedAccountSyncTarget; label: string }> = [
    { id: "status", label: "Trạng thái" },
    { id: "friends", label: "Bạn bè" },
    { id: "groups", label: "Nhóm" },
];

const roleLabels: Record<Phase1AccountRole, string> = {
    scan: "Quét nhóm",
    friend: "Kết bạn",
    invite: "Mời nhóm",
    group_care: "Chăm nhóm",
    inbox_sale: "Chốt tin nhắn",
    cskh: "CSKH",
};

const statusLabels: Record<Phase1AccountStatus, string> = {
    warming: "Làm ấm",
    active: "Sẵn sàng",
    limited: "Bị giới hạn",
    reported: "Bị báo cáo",
    locked: "Bị khóa",
};

const exportOptions = [
    { target: "friends", format: "csv", label: "Xuất bạn bè CSV" },
    { target: "friends", format: "json", label: "Xuất bạn bè JSON" },
    { target: "groups", format: "csv", label: "Xuất nhóm CSV" },
    { target: "groups", format: "json", label: "Xuất nhóm JSON" },
] as const;

function accountTone(account: AccountSummary) {
    if (account.active) return "success";
    if (account.hasStoredCredentials) return "warning";
    return "neutral";
}

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === "object" && !Array.isArray(value);
}

function isCookiePayload(value: unknown): value is Record<string, unknown> | Array<Record<string, unknown>> {
    if (Array.isArray(value)) return value.every(isObjectRecord);
    return isObjectRecord(value);
}

function formatTime(value?: string) {
    if (!value) return "Chưa có thời gian";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(date);
}

function accountMeta(account: AccountSummary) {
    return [account.accountId, account.ownId ? `Mã Zalo ${account.ownId}` : undefined].filter(Boolean).join(" · ");
}

function isProxyEntry(value: unknown): value is ProxyEntry {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const proxy = value as Partial<ProxyEntry>;
    return typeof proxy.id === "string" && typeof proxy.label === "string" && typeof proxy.url === "string";
}

function proxyLabel(proxy: ProxyEntry) {
    return proxy.label && proxy.label !== proxy.id ? `${proxy.label} · ${proxy.url}` : `${proxy.id} · ${proxy.url}`;
}

function actionTone(status: ActionStatus) {
    if (status === "success") return "success";
    if (status === "error") return "danger";
    if (status === "loading") return "info";
    return "neutral";
}

function botBadgeTone(running: boolean, status: ActionStatus) {
    if (status === "error") return "danger";
    if (status === "loading") return "info";
    return running ? "success" : "neutral";
}

function logThreadLabel(log: ManagedBotLog) {
    if (!log.threadId) return undefined;
    if (log.threadType === 1) return `Luồng ${log.threadId} · nhóm`;
    if (log.threadType === 0) return `Luồng ${log.threadId} · người dùng`;
    return `Luồng ${log.threadId}`;
}

function logLevelLabel(log: ManagedBotLog) {
    return (log.level || "info").toUpperCase();
}

function isManagedFriend(value: unknown): value is ManagedAccountFriend {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    return typeof (value as ManagedAccountFriend).userId === "string";
}

function isManagedGroup(value: unknown): value is ManagedAccountGroup {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const group = value as ManagedAccountGroup;
    return typeof group.groupId === "string" && typeof group.name === "string";
}

function snapshotFriends(snapshot: ManagedAccountSnapshot | undefined) {
    return Array.isArray(snapshot?.friends?.items) ? snapshot.friends.items.filter(isManagedFriend) : [];
}

function snapshotGroups(snapshot: ManagedAccountSnapshot | undefined) {
    return Array.isArray(snapshot?.groups?.items) ? snapshot.groups.items.filter(isManagedGroup) : [];
}

function friendLabel(friend: ManagedAccountFriend) {
    return friend.displayName || friend.zaloName || friend.username || friend.userId;
}

function isManagedAccountOverview(value: unknown): value is ManagedAccountOverview {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    return typeof (value as ManagedAccountOverview).accountId === "string";
}

function isProfileSet(value: unknown): value is ProfileSet {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    return typeof (value as ProfileSet).profile_set_id === "string";
}

function readinessConditionTone(account: ManagedAccountOverview) {
    if (!account.active) return "danger";
    if (account.accountCondition?.ok === true) return "success";
    if (account.accountCondition?.message === "Chưa kiểm tra") return "neutral";
    return "warning";
}

function readinessConditionLabel(account: ManagedAccountOverview) {
    if (!account.active) return "Cần QR lại";
    if (account.accountCondition?.ok === true) return "Ổn định";
    if (account.accountCondition?.message === "Chưa kiểm tra") return "Chưa kiểm tra";
    return "Cần kiểm tra";
}

function readinessBotLabel(account: ManagedAccountOverview) {
    if (account.bot?.running) return `Bot đang chạy · ${account.bot.processedMessages ?? 0} phản hồi`;
    return account.active ? "Bot đang tắt" : "Bot tạm dừng";
}

function downloadAccountJson(account: AccountSummary) {
    const payload = buildAccountExportPayload(account);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `${account.accountId}-account.json`;
    anchor.click();
    URL.revokeObjectURL(url);
}

export function AccountsPage() {
    const { accounts, selectedAccount, selectedAccountId, status, error, selectAccount, refreshAccounts } =
        useAccountContext();
    const [filter, setFilter] = useState<AccountFilter>("all");
    const [query, setQuery] = useState("");
    const [actionStatus, setActionStatus] = useState<ActionStatus>("idle");
    const [actionMessage, setActionMessage] = useState<string | undefined>();
    const [pendingRemoveId, setPendingRemoveId] = useState<string | undefined>();
    const [proxies, setProxies] = useState<ProxyEntry[]>([]);
    const [proxyStatus, setProxyStatus] = useState<ActionStatus>("idle");
    const [proxyMessage, setProxyMessage] = useState("Đang tải danh sách proxy.");
    const [readinessAccounts, setReadinessAccounts] = useState<ManagedAccountOverview[]>([]);
    const [readinessStatus, setReadinessStatus] = useState<ActionStatus>("idle");
    const [readinessMessage, setReadinessMessage] = useState("Đang tải bảng kiểm tra tài khoản.");
    const [selectedProxyUrl, setSelectedProxyUrl] = useState("");
    const [newProxyId, setNewProxyId] = useState("");
    const [newProxyUrl, setNewProxyUrl] = useState("");
    const [newProxyLabel, setNewProxyLabel] = useState("");
    const [newLoginProxyUrl, setNewLoginProxyUrl] = useState("");
    const [reloginProxyUrl, setReloginProxyUrl] = useState("");
    const [cookieAccountId, setCookieAccountId] = useState("");
    const [cookieCredentialsJson, setCookieCredentialsJson] = useState("");
    const [cookieImei, setCookieImei] = useState("");
    const [cookieUserAgent, setCookieUserAgent] = useState("");
    const [cookieJson, setCookieJson] = useState("");
    const [cookieLanguage, setCookieLanguage] = useState("");
    const [cookieProxyUrl, setCookieProxyUrl] = useState("");
    const [cookieLoginStatus, setCookieLoginStatus] = useState<ActionStatus>("idle");
    const [cookieLoginMessage, setCookieLoginMessage] = useState("Đăng nhập bằng cookie chưa bắt đầu.");
    const [syncSource, setSyncSource] = useState<ManagedAccountSyncSource>("api");
    const [syncTargets, setSyncTargets] = useState<Set<ManagedAccountSyncTarget>>(
        () => new Set(["status", "friends", "groups"]),
    );
    const [syncStatus, setSyncStatus] = useState<ActionStatus>("idle");
    const [syncMessage, setSyncMessage] = useState("Chưa đồng bộ dữ liệu trong phiên này.");
    const [syncSnapshot, setSyncSnapshot] = useState<ManagedAccountSnapshot | undefined>();
    const [snapshotStatus, setSnapshotStatus] = useState<ActionStatus>("idle");
    const [snapshotMessage, setSnapshotMessage] = useState("Chưa tải dữ liệu đã lưu trong phiên này.");
    const [snapshotDetail, setSnapshotDetail] = useState<ManagedAccountDetail | undefined>();
    const [friendRemoveStatus, setFriendRemoveStatus] = useState<ActionStatus>("idle");
    const [friendRemoveMessage, setFriendRemoveMessage] = useState<string | undefined>();
    const [pendingRemoveFriend, setPendingRemoveFriend] = useState<PendingRemoveFriend | undefined>();
    const [botStatus, setBotStatus] = useState<ActionStatus>("idle");
    const [botMessage, setBotMessage] = useState("Chưa tải log bot trong phiên này.");
    const [botRuntime, setBotRuntime] = useState<ManagedBotStatus | undefined>();
    const [botLogs, setBotLogs] = useState<ManagedBotLog[]>([]);
    const [profileSets, setProfileSets] = useState<ProfileSet[]>([]);
    const [profileStatus, setProfileStatus] = useState<ActionStatus>("idle");
    const [profileMessage, setProfileMessage] = useState("Đang tải bộ hồ sơ chiến dịch.");
    const [roleDraft, setRoleDraft] = useState<Phase1AccountRole>("scan");
    const [statusDraft, setStatusDraft] = useState<Phase1AccountStatus>("active");
    const [riskFlagsDraft, setRiskFlagsDraft] = useState("");
    const [selectedProfileSetId, setSelectedProfileSetId] = useState("");
    const [profileCampaignId, setProfileCampaignId] = useState("");
    const [profileDisplayName, setProfileDisplayName] = useState("");
    const [profileBio, setProfileBio] = useState("");
    const [profileTargetSegment, setProfileTargetSegment] = useState("");
    const [profileScriptId, setProfileScriptId] = useState("");

    const summary = useMemo(() => getAccountSummary(accounts), [accounts]);
    const visibleAccounts = useMemo(() => filterAccounts(accounts, { filter, query }), [accounts, filter, query]);
    const proxyOptions = useMemo(() => {
        const options = [...proxies];
        if (selectedAccount?.proxyUrl && !options.some((proxy) => proxy.url === selectedAccount.proxyUrl)) {
            options.unshift({
                id: "current-account-proxy",
                label: "Proxy hiện tại",
                url: selectedAccount.proxyUrl,
            });
        }
        return options;
    }, [proxies, selectedAccount?.proxyUrl]);
    const newLoginProxyOptions = useMemo(
        () => proxies.map((proxy) => ({ value: proxy.url, label: proxyLabel(proxy) })),
        [proxies],
    );
    const reloginProxyOptions = useMemo(
        () => proxyOptions.map((proxy) => ({ value: proxy.url, label: proxyLabel(proxy) })),
        [proxyOptions],
    );
    const previewSnapshot = snapshotDetail?.snapshot ?? syncSnapshot;
    const previewFriends = snapshotFriends(previewSnapshot);
    const previewGroups = snapshotGroups(previewSnapshot);

    async function loadProxies() {
        setProxyStatus("loading");
        try {
            const entries = await accountOperationsApi.listProxies();
            const safeEntries = Array.isArray(entries) ? entries.filter(isProxyEntry) : [];
            setProxies(safeEntries);
            setProxyStatus("success");
            setProxyMessage(`${safeEntries.length} proxy đã lưu.`);
        } catch (proxyError) {
            setProxies([]);
            setProxyStatus("error");
            setProxyMessage(errorMessage(proxyError));
        }
    }

    async function loadReadinessOverview() {
        setReadinessStatus("loading");
        try {
            const overview = await accountOperationsApi.listOverview();
            const overviewAccounts = Array.isArray(overview.accounts)
                ? overview.accounts.filter(isManagedAccountOverview)
                : [];
            const overviewProxies = Array.isArray(overview.proxies) ? overview.proxies.filter(isProxyEntry) : [];

            setReadinessAccounts(overviewAccounts);
            if (overviewProxies.length) setProxies(overviewProxies);
            setReadinessStatus("success");
            setReadinessMessage(`${overviewAccounts.length} tài khoản trong bảng kiểm tra.`);
        } catch (readinessError) {
            setReadinessAccounts([]);
            setReadinessStatus("error");
            setReadinessMessage(errorMessage(readinessError));
        }
    }

    async function loadProfileSets() {
        setProfileStatus("loading");
        try {
            const sets = await accountOperationsApi.listProfileSets();
            const safeSets = Array.isArray(sets) ? sets.filter(isProfileSet) : [];
            setProfileSets(safeSets);
            setProfileStatus("success");
            setProfileMessage(`${safeSets.length} bộ hồ sơ đã lưu.`);
        } catch (profileError) {
            setProfileSets([]);
            setProfileStatus("error");
            setProfileMessage(errorMessage(profileError));
        }
    }

    useEffect(() => {
        void loadProxies();
        void loadReadinessOverview();
        void loadProfileSets();
    }, []);

    useEffect(() => {
        setSelectedProxyUrl(selectedAccount?.proxyUrl ?? "");
        setReloginProxyUrl(selectedAccount?.proxyUrl ?? "");
        setRoleDraft(selectedAccount?.role ?? "scan");
        setStatusDraft(selectedAccount?.status ?? "active");
        setRiskFlagsDraft((selectedAccount?.risk_flags ?? []).join(", "));
        setSelectedProfileSetId(selectedAccount?.profile_set_id ?? "");
    }, [
        selectedAccount?.accountId,
        selectedAccount?.profile_set_id,
        selectedAccount?.proxyUrl,
        selectedAccount?.risk_flags,
        selectedAccount?.role,
        selectedAccount?.status,
    ]);

    useEffect(() => {
        if (selectedProfileSetId && !profileSets.some((profileSet) => profileSet.profile_set_id === selectedProfileSetId)) {
            setSelectedProfileSetId("");
        }
    }, [profileSets, selectedProfileSetId]);

    useEffect(() => {
        if (newLoginProxyUrl && !proxies.some((proxy) => proxy.url === newLoginProxyUrl)) {
            setNewLoginProxyUrl("");
        }
        if (cookieProxyUrl && !proxies.some((proxy) => proxy.url === cookieProxyUrl)) {
            setCookieProxyUrl("");
        }
    }, [cookieProxyUrl, newLoginProxyUrl, proxies]);

    useEffect(() => {
        if (reloginProxyUrl && !proxyOptions.some((proxy) => proxy.url === reloginProxyUrl)) {
            setReloginProxyUrl("");
        }
    }, [proxyOptions, reloginProxyUrl]);

    useEffect(() => {
        setSyncSnapshot(undefined);
        setSyncStatus("idle");
        setSyncMessage("Chưa đồng bộ dữ liệu trong phiên này.");
        setSnapshotDetail(undefined);
        setSnapshotStatus("idle");
        setSnapshotMessage("Chưa tải dữ liệu đã lưu trong phiên này.");
        setFriendRemoveStatus("idle");
        setFriendRemoveMessage(undefined);
        setPendingRemoveFriend(undefined);
    }, [selectedAccount?.accountId]);

    useEffect(() => {
        setBotRuntime(selectedAccount?.bot ?? undefined);
        setBotLogs([]);
        setBotStatus("idle");
        setBotMessage("Chưa tải log bot trong phiên này.");
    }, [selectedAccount?.accountId]);

    function toggleSyncTarget(target: ManagedAccountSyncTarget) {
        setSyncTargets((currentTargets) => {
            const nextTargets = new Set(currentTargets);
            if (nextTargets.has(target)) {
                nextTargets.delete(target);
            } else {
                nextTargets.add(target);
            }
            return nextTargets;
        });
    }

    function selectedSyncTargets() {
        return syncTargetOptions.map((option) => option.id).filter((target) => syncTargets.has(target));
    }

    async function handleRefresh() {
        setActionStatus("loading");
        setActionMessage(undefined);

        try {
            await refreshAccounts();
            await loadReadinessOverview();
            setActionStatus("success");
            setActionMessage("Đã tải lại danh sách tài khoản.");
        } catch (refreshError) {
            setActionStatus("error");
            setActionMessage(errorMessage(refreshError));
        }
    }

    function handleExport(account: AccountSummary) {
        try {
            downloadAccountJson(account);
            setActionStatus("success");
            setActionMessage(`Đã export JSON cho ${account.accountId}.`);
        } catch (exportError) {
            setActionStatus("error");
            setActionMessage(errorMessage(exportError));
        }
    }

    async function handleRemove(accountId: string) {
        setActionStatus("loading");
        setActionMessage(undefined);

        try {
            await accountOperationsApi.remove(accountId);
            setPendingRemoveId(undefined);
            await refreshAccounts();
            await loadReadinessOverview();
            setActionStatus("success");
            setActionMessage(`Đã xóa ${accountId}.`);
        } catch (removeError) {
            setActionStatus("error");
            setActionMessage(errorMessage(removeError));
        }
    }

    async function handleNewQrLoginDone(result?: Record<string, unknown>) {
        const accountId = typeof result?.accountId === "string" ? result.accountId : undefined;
        await refreshAccounts();
        await loadReadinessOverview();
        if (accountId) selectAccount(accountId);
    }

    async function handleReloginDone() {
        await refreshAccounts();
        await loadReadinessOverview();
    }

    function autoFillCookieCredentials() {
        const raw = cookieCredentialsJson.trim();
        if (!raw) {
            setCookieLoginStatus("error");
            setCookieLoginMessage("Dán dữ liệu đăng nhập JSON trước khi tự điền.");
            return;
        }

        let parsed: unknown;
        try {
            parsed = JSON.parse(raw);
        } catch {
            setCookieLoginStatus("error");
            setCookieLoginMessage("Dữ liệu đăng nhập JSON không hợp lệ.");
            return;
        }

        if (!isObjectRecord(parsed)) {
            setCookieLoginStatus("error");
            setCookieLoginMessage("Dữ liệu đăng nhập JSON phải là object.");
            return;
        }

        let filled = 0;
        if (typeof parsed.imei === "string") {
            setCookieImei(parsed.imei);
            filled += 1;
        }
        if (typeof parsed.userAgent === "string") {
            setCookieUserAgent(parsed.userAgent);
            filled += 1;
        }
        if (typeof parsed.language === "string") {
            setCookieLanguage(parsed.language);
            filled += 1;
        }
        if (isCookiePayload(parsed.cookie)) {
            setCookieJson(JSON.stringify(parsed.cookie, null, 2));
            filled += 1;
        }

        setCookieLoginStatus(filled ? "success" : "error");
        setCookieLoginMessage(
            filled ? "Đã tự điền dữ liệu đăng nhập." : "Dữ liệu đăng nhập JSON chưa có imei, userAgent hoặc cookie.",
        );
    }

    function parsedCookiePayload() {
        try {
            const parsed = JSON.parse(cookieJson.trim());
            if (!isCookiePayload(parsed)) {
                throw new Error("Cookie JSON phải là object hoặc array object.");
            }
            return parsed;
        } catch {
            setCookieLoginStatus("error");
            setCookieLoginMessage("Cookie JSON không hợp lệ.");
            return undefined;
        }
    }

    async function handleCookieLogin() {
        const accountId = cookieAccountId.trim();
        const imei = cookieImei.trim();
        const userAgent = cookieUserAgent.trim();
        if (!accountId || !imei || !userAgent || !cookieJson.trim()) {
            setCookieLoginStatus("error");
            setCookieLoginMessage("Vui lòng điền account ID, IMEI, user agent và cookie JSON.");
            return;
        }

        const cookie = parsedCookiePayload();
        if (!cookie) return;

        setCookieLoginStatus("loading");
        setCookieLoginMessage("Đang đăng nhập bằng cookie...");
        try {
            const result = await accountOperationsApi.loginWithCookie({
                accountId,
                imei,
                userAgent,
                cookie,
                language: cookieLanguage.trim() || undefined,
                proxyUrl: cookieProxyUrl || undefined,
            });
            await refreshAccounts();
            await loadReadinessOverview();
            selectAccount(result.accountId);
            setCookieLoginStatus("success");
            setCookieLoginMessage(`Đăng nhập cookie thành công: ${result.displayName || result.accountId}.`);
            setCookieAccountId("");
            setCookieJson("");
            setCookieCredentialsJson("");
            setCookieImei("");
            setCookieUserAgent("");
            setCookieLanguage("");
            setCookieProxyUrl("");
        } catch (loginError) {
            setCookieLoginStatus("error");
            setCookieLoginMessage(errorMessage(loginError));
        }
    }

    async function handleAddProxy() {
        const id = newProxyId.trim();
        const url = newProxyUrl.trim();
        const label = newProxyLabel.trim();
        if (!id || !url) {
            setProxyStatus("error");
            setProxyMessage("Mã proxy và địa chỉ proxy là bắt buộc.");
            return;
        }

        setProxyStatus("loading");
        try {
            const saved = await accountOperationsApi.addProxy({
                id,
                url,
                label: label || undefined,
            });
            setNewProxyId("");
            setNewProxyUrl("");
            setNewProxyLabel("");
            setSelectedProxyUrl(saved.url);
            await loadProxies();
            setProxyStatus("success");
            setProxyMessage(`Đã lưu proxy ${saved.id}.`);
        } catch (proxyError) {
            setProxyStatus("error");
            setProxyMessage(errorMessage(proxyError));
        }
    }

    async function handleDeleteProxy(proxyId: string) {
        setProxyStatus("loading");
        try {
            const removed = proxies.find((proxy) => proxy.id === proxyId);
            await accountOperationsApi.deleteProxy(proxyId);
            if (removed?.url === selectedProxyUrl) setSelectedProxyUrl("");
            await loadProxies();
            setProxyStatus("success");
            setProxyMessage(`Đã xóa proxy ${proxyId}.`);
        } catch (proxyError) {
            setProxyStatus("error");
            setProxyMessage(errorMessage(proxyError));
        }
    }

    async function handleApplyProxy(proxyUrl?: string) {
        if (!selectedAccount) {
            setProxyStatus("error");
            setProxyMessage("Chọn tài khoản trước khi áp dụng proxy.");
            return;
        }

        setProxyStatus("loading");
        try {
            await accountOperationsApi.applyProxy(selectedAccount.accountId, proxyUrl);
            await refreshAccounts();
            await loadReadinessOverview();
            setProxyStatus("success");
            setProxyMessage(`Đã cập nhật proxy cho ${selectedAccount.accountId}.`);
        } catch (proxyError) {
            setProxyStatus("error");
            setProxyMessage(errorMessage(proxyError));
        }
    }

    async function handleUpdateRole() {
        if (!selectedAccount) {
            setProfileStatus("error");
            setProfileMessage("Chọn tài khoản trước khi cập nhật vai trò.");
            return;
        }

        setProfileStatus("loading");
        try {
            await accountOperationsApi.updateRole(selectedAccount.accountId, roleDraft);
            await refreshAccounts();
            await loadReadinessOverview();
            setProfileStatus("success");
            setProfileMessage(`Đã cập nhật vai trò ${selectedAccount.accountId} thành ${roleDraft}.`);
        } catch (profileError) {
            setProfileStatus("error");
            setProfileMessage(errorMessage(profileError));
        }
    }

    function parsedRiskFlags() {
        return Array.from(
            new Set(
                riskFlagsDraft
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
            ),
        );
    }

    async function handleUpdateStatus() {
        if (!selectedAccount) {
            setProfileStatus("error");
            setProfileMessage("Chọn tài khoản trước khi cập nhật trạng thái.");
            return;
        }

        setProfileStatus("loading");
        try {
            await accountOperationsApi.updateStatus(selectedAccount.accountId, {
                status: statusDraft,
                risk_flags: parsedRiskFlags(),
            });
            await refreshAccounts();
            await loadReadinessOverview();
            setProfileStatus("success");
            setProfileMessage(`Đã cập nhật trạng thái ${selectedAccount.accountId} thành ${statusDraft}.`);
        } catch (profileError) {
            setProfileStatus("error");
            setProfileMessage(errorMessage(profileError));
        }
    }

    function profileSetInput(): ProfileSetCreateInput {
        return {
            campaign_id: profileCampaignId.trim() || undefined,
            display_name: profileDisplayName.trim() || undefined,
            bio: profileBio.trim() || undefined,
            target_segment: profileTargetSegment.trim() || undefined,
            opening_script_id: profileScriptId.trim() || undefined,
        };
    }

    async function handleCreateProfileSet() {
        const input = profileSetInput();
        if (!input.display_name && !input.campaign_id) {
            setProfileStatus("error");
            setProfileMessage("Nhập tên bộ hồ sơ hoặc campaign trước khi tạo.");
            return;
        }

        setProfileStatus("loading");
        try {
            const saved = await accountOperationsApi.createProfileSet(input);
            setProfileSets((current) => [saved, ...current.filter((item) => item.profile_set_id !== saved.profile_set_id)]);
            setSelectedProfileSetId(saved.profile_set_id);
            setProfileCampaignId("");
            setProfileDisplayName("");
            setProfileBio("");
            setProfileTargetSegment("");
            setProfileScriptId("");
            setProfileStatus("success");
            setProfileMessage(`Đã tạo bộ hồ sơ ${saved.profile_set_id}.`);
        } catch (profileError) {
            setProfileStatus("error");
            setProfileMessage(errorMessage(profileError));
        }
    }

    async function handleApplyProfileSet() {
        if (!selectedAccount) {
            setProfileStatus("error");
            setProfileMessage("Chọn tài khoản trước khi áp dụng bộ hồ sơ.");
            return;
        }
        if (!selectedProfileSetId) {
            setProfileStatus("error");
            setProfileMessage("Chọn bộ hồ sơ trước khi áp dụng.");
            return;
        }

        setProfileStatus("loading");
        try {
            const result = await accountOperationsApi.applyProfileSet(selectedAccount.accountId, selectedProfileSetId);
            await refreshAccounts();
            setProfileStatus("success");
            setProfileMessage(`Đã xếp hàng cập nhật hồ sơ: ${result.action?.action_id ?? "action mới"}.`);
        } catch (profileError) {
            setProfileStatus("error");
            setProfileMessage(errorMessage(profileError));
        }
    }

    async function handleSyncAccount() {
        if (!selectedAccount) {
            setSyncStatus("error");
            setSyncMessage("Chọn tài khoản trước khi đồng bộ.");
            return;
        }

        const targets = selectedSyncTargets();
        if (!targets.length) {
            setSyncStatus("error");
            setSyncMessage("Chọn ít nhất một mục đồng bộ.");
            return;
        }

        setSyncStatus("loading");
        try {
            const snapshot = await accountOperationsApi.syncAccount(selectedAccount.accountId, {
                source: syncSource,
                targets,
            });
            setSyncSnapshot(snapshot);
            setSnapshotDetail(undefined);
            setPendingRemoveFriend(undefined);
            await refreshAccounts();
            await loadReadinessOverview();
            setSyncStatus("success");
            setSyncMessage(`Đã đồng bộ dữ liệu cho ${selectedAccount.accountId}.`);
        } catch (syncError) {
            setSyncStatus("error");
            setSyncMessage(errorMessage(syncError));
        }
    }

    async function handleLoadSavedSnapshot() {
        if (!selectedAccount) {
            setSnapshotStatus("error");
            setSnapshotMessage("Chọn tài khoản trước khi tải dữ liệu đã lưu.");
            return;
        }

        setSnapshotStatus("loading");
        try {
            const detail = await accountOperationsApi.detail(selectedAccount.accountId);
            setSnapshotDetail({
                session: detail.session,
                snapshot: detail.snapshot,
                mcp: detail.mcp,
                bot: detail.bot,
                botLogs: detail.botLogs,
            });
            setPendingRemoveFriend(undefined);
            setSnapshotStatus("success");
            setSnapshotMessage(`Đã tải dữ liệu đã lưu cho ${selectedAccount.accountId}.`);
        } catch (snapshotError) {
            setSnapshotDetail(undefined);
            setSnapshotStatus("error");
            setSnapshotMessage(errorMessage(snapshotError));
        }
    }

    async function handleRemoveFriend() {
        if (!selectedAccount || !pendingRemoveFriend) {
            setFriendRemoveStatus("error");
            setFriendRemoveMessage("Chọn bạn bè trong dữ liệu đã lưu trước khi loại.");
            return;
        }
        if (!selectedAccount.active) {
            setFriendRemoveStatus("error");
            setFriendRemoveMessage("Tài khoản đang offline. Quét QR lại trước khi loại bạn.");
            return;
        }

        const accountId = selectedAccount.accountId;
        const friend = pendingRemoveFriend;

        setFriendRemoveStatus("loading");
        try {
            const snapshot = await accountOperationsApi.removeFriend(accountId, { friendId: friend.friendId });
            setSyncSnapshot(snapshot);
            setSnapshotDetail((currentDetail) => (currentDetail ? { ...currentDetail, snapshot } : currentDetail));
            setPendingRemoveFriend(undefined);
            await refreshAccounts();
            await loadReadinessOverview();
            setFriendRemoveStatus("success");
            setFriendRemoveMessage(`Đã loại ${friend.label} khỏi bạn bè của ${accountId}.`);
        } catch (removeError) {
            setFriendRemoveStatus("error");
            setFriendRemoveMessage(errorMessage(removeError));
        }
    }

    async function handleLoadBotLogs() {
        if (!selectedAccount) {
            setBotStatus("error");
            setBotMessage("Chọn tài khoản trước khi tải log bot.");
            return;
        }

        setBotStatus("loading");
        try {
            const data = await accountOperationsApi.getBotLogs(selectedAccount.accountId);
            setBotRuntime(data.bot ?? selectedAccount.bot ?? undefined);
            setBotLogs(Array.isArray(data.botLogs) ? data.botLogs : []);
            setBotStatus("success");
            setBotMessage(`${Array.isArray(data.botLogs) ? data.botLogs.length : 0} dòng log bot.`);
        } catch (botError) {
            setBotStatus("error");
            setBotMessage(errorMessage(botError));
        }
    }

    async function handleStartBot() {
        if (!selectedAccount) {
            setBotStatus("error");
            setBotMessage("Chọn tài khoản trước khi bật bot.");
            return;
        }
        if (!selectedAccount.active) {
            setBotStatus("error");
            setBotMessage("Tài khoản đang offline. Quét QR lại trước khi bật bot.");
            return;
        }

        setBotStatus("loading");
        try {
            const nextRuntime = await accountOperationsApi.startBot(selectedAccount.accountId);
            await refreshAccounts();
            await loadReadinessOverview();
            setBotRuntime(nextRuntime);
            setBotStatus("success");
            setBotMessage(`Đã bật bot cho ${selectedAccount.accountId}.`);
        } catch (botError) {
            setBotStatus("error");
            setBotMessage(errorMessage(botError));
        }
    }

    async function handleStopBot() {
        if (!selectedAccount) {
            setBotStatus("error");
            setBotMessage("Chọn tài khoản trước khi dừng bot.");
            return;
        }

        setBotStatus("loading");
        try {
            await accountOperationsApi.stopBot(selectedAccount.accountId);
            await refreshAccounts();
            await loadReadinessOverview();
            setBotRuntime((currentRuntime) => ({ ...currentRuntime, running: false }));
            setBotStatus("success");
            setBotMessage(`Đã dừng bot cho ${selectedAccount.accountId}.`);
        } catch (botError) {
            setBotStatus("error");
            setBotMessage(errorMessage(botError));
        }
    }

    async function handleClearBotLogs() {
        if (!selectedAccount) {
            setBotStatus("error");
            setBotMessage("Chọn tài khoản trước khi xóa log bot.");
            return;
        }

        setBotStatus("loading");
        try {
            await accountOperationsApi.clearBotLogs(selectedAccount.accountId);
            setBotLogs([]);
            setBotStatus("success");
            setBotMessage(`Đã xóa log bot cho ${selectedAccount.accountId}.`);
        } catch (botError) {
            setBotStatus("error");
            setBotMessage(errorMessage(botError));
        }
    }

    const effectiveBotRuntime = botRuntime ?? selectedAccount?.bot ?? undefined;
    const botRunning = !!effectiveBotRuntime?.running;

    return (
        <div className="accounts-page">
            <header className="campaign-hero accounts-hero">
                <p className="eyebrow">Quản trị tài khoản</p>
                <h1>Quản lý tài khoản</h1>
                <p>Theo dõi tài khoản Zalo, thêm bằng QR, đăng nhập lại, gắn proxy và xuất dữ liệu khi cần.</p>
            </header>

            <section className="account-summary-grid" aria-label="Tổng quan tài khoản">
                <article className="account-stat">
                    <strong>{summary.total} tổng</strong>
                    <span>Tất cả tài khoản</span>
                </article>
                <article className="account-stat">
                    <strong>{summary.active} sẵn sàng</strong>
                    <span>Có thể dùng để làm việc</span>
                </article>
                <article className="account-stat">
                    <strong>{summary.offline} cần đăng nhập</strong>
                    <span>Cần kiểm tra hoặc quét QR lại</span>
                </article>
                <article className="account-stat">
                    <strong>{summary.storedCredentials} đã lưu</strong>
                    <span>Có đăng nhập đã lưu</span>
                </article>
                <article className="account-stat">
                    <strong>{summary.proxied} dùng proxy</strong>
                    <span>Đã gắn proxy</span>
                </article>
            </section>

            <Panel
                title="Bảng kiểm tra tài khoản"
                description={readinessMessage}
                actions={
                    <Button
                        type="button"
                        icon={<RefreshCcw size={16} aria-hidden="true" />}
                        disabled={readinessStatus === "loading"}
                        onClick={() => void loadReadinessOverview()}
                    >
                        {readinessStatus === "loading" ? "Đang tải kiểm tra" : "Làm mới kiểm tra"}
                    </Button>
                }
            >
                <div className="account-readiness-board" aria-label="Bảng kiểm tra tài khoản">
                    {readinessStatus === "error" ? <div className="validation-danger">{readinessMessage}</div> : null}
                    {readinessAccounts.length ? (
                        readinessAccounts.map((account) => {
                            const selected = account.accountId === selectedAccountId;
                            const displayName = account.displayName || account.ownId || account.accountId;
                            const zaloToolCount = account.connectionStatus?.zaloToolCount ?? 0;
                            const payosToolCount = account.connectionStatus?.payos
                                ? (account.connectionStatus.payosToolCount ?? 0)
                                : 0;

                            return (
                                <article
                                    key={account.accountId}
                                    className={`account-readiness-card${selected ? " active" : ""}`}
                                >
                                    <header>
                                        <div>
                                            <strong>{displayName}</strong>
                                            <span>{account.ownId || account.accountId}</span>
                                        </div>
                                        <Badge tone={readinessConditionTone(account)}>
                                            {readinessConditionLabel(account)}
                                        </Badge>
                                    </header>
                                    <div className="account-readiness-metrics" aria-label={`${displayName} readiness`}>
                                        <span>
                                            <strong>{account.friendsTotal ?? 0} bạn bè</strong>
                                            <small>Snapshot</small>
                                        </span>
                                        <span>
                                            <strong>{account.groupsTotal ?? 0} nhóm</strong>
                                            <small>Snapshot</small>
                                        </span>
                                    </div>
                                    <div className="account-readiness-chips">
                                        <span>Công cụ Zalo {zaloToolCount}</span>
                                        <span>Thanh toán {payosToolCount}</span>
                                    </div>
                                    <p
                                        className={
                                            account.bot?.running ? "account-readiness-good" : "account-readiness-muted"
                                        }
                                    >
                                        {readinessBotLabel(account)}
                                    </p>
                                    <p className="account-readiness-condition">
                                        {account.accountCondition?.message || "Chưa kiểm tra"}
                                    </p>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => selectAccount(account.accountId)}
                                    >
                                        Xem {displayName}
                                    </Button>
                                </article>
                            );
                        })
                    ) : readinessStatus === "loading" ? (
                        <div className="account-state">Đang tải bảng kiểm tra tài khoản...</div>
                    ) : (
                        <div className="account-state">Chưa có dữ liệu kiểm tra tài khoản.</div>
                    )}
                </div>
            </Panel>

            <section className="accounts-layout" aria-label="Quản lý tài khoản">
                <section className="accounts-column accounts-list-column" aria-label="Danh sách tài khoản">
                    <AccountQrPanel
                        mode="login"
                        proxyUrl={newLoginProxyUrl}
                        proxyOptions={newLoginProxyOptions}
                        onProxyUrlChange={setNewLoginProxyUrl}
                        onDone={(result) => void handleNewQrLoginDone(result)}
                    />
                    <Panel
                        title="Đăng nhập bằng cookie (nâng cao)"
                        description={cookieLoginMessage}
                        actions={<Badge tone={actionTone(cookieLoginStatus)}>{cookieLoginStatus}</Badge>}
                    >
                        <div className="form-stack account-cookie-login-panel">
                            <label>
                                Dữ liệu đăng nhập JSON
                                <textarea
                                    rows={4}
                                    value={cookieCredentialsJson}
                                    onChange={(event) => setCookieCredentialsJson(event.target.value)}
                                    placeholder='{"imei":"...","userAgent":"...","cookie":[...]}'
                                />
                            </label>
                            <Button
                                type="button"
                                icon={<FileText size={16} aria-hidden="true" />}
                                disabled={cookieLoginStatus === "loading"}
                                onClick={autoFillCookieCredentials}
                            >
                                Tự điền dữ liệu đăng nhập
                            </Button>
                            <div className="account-cookie-grid">
                                <label>
                                    Mã tài khoản nội bộ
                                    <input
                                        value={cookieAccountId}
                                        onChange={(event) => setCookieAccountId(event.target.value)}
                                        placeholder="bot-cookie"
                                    />
                                </label>
                                <label>
                                    IMEI
                                    <input value={cookieImei} onChange={(event) => setCookieImei(event.target.value)} />
                                </label>
                                <label>
                                    User agent
                                    <input
                                        value={cookieUserAgent}
                                        onChange={(event) => setCookieUserAgent(event.target.value)}
                                    />
                                </label>
                                <label>
                                    Language
                                    <input
                                        value={cookieLanguage}
                                        onChange={(event) => setCookieLanguage(event.target.value)}
                                        placeholder="vi"
                                    />
                                </label>
                            </div>
                            <label>
                                Cookie JSON
                                <textarea
                                    rows={5}
                                    value={cookieJson}
                                    onChange={(event) => setCookieJson(event.target.value)}
                                    placeholder='[{"name":"zpsid","value":"..."}]'
                                />
                            </label>
                            <label>
                                Proxy cho cookie login
                                <select value={cookieProxyUrl} onChange={(event) => setCookieProxyUrl(event.target.value)}>
                                    <option value="">Không dùng proxy</option>
                                    {newLoginProxyOptions.map((option) => (
                                        <option key={`${option.value}-${option.label}`} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <Button
                                type="button"
                                variant="primary"
                                icon={<KeyRound size={16} aria-hidden="true" />}
                                disabled={cookieLoginStatus === "loading"}
                                onClick={() => void handleCookieLogin()}
                            >
                                Đăng nhập cookie
                            </Button>
                        </div>
                    </Panel>
                    <Panel
                        title="Danh sách tài khoản"
                        description={`${visibleAccounts.length} tài khoản trong bộ lọc.`}
                    >
                        <div className="form-stack">
                            {status === "loading" ? <div className="account-state">Đang tải tài khoản...</div> : null}
                            {status === "error" ? (
                                <div className="validation-danger">
                                    Không tải được tài khoản: {error ?? "lỗi không xác định"}
                                </div>
                            ) : null}
                            {status === "success" && accounts.length === 0 ? (
                                <div className="account-state">
                                    Chưa có tài khoản. Dùng QR đăng nhập ở panel phía trên để thêm tài khoản mới.
                                </div>
                            ) : null}
                            <label>
                                Tìm tài khoản
                                <input
                                    value={query}
                                    placeholder="Tên, mã tài khoản, mã Zalo, IP, proxy"
                                    onChange={(event) => setQuery(event.target.value)}
                                />
                            </label>
                            <div className="button-row account-filter-row">
                                {filters.map((item) => (
                                    <Button
                                        key={item.id}
                                        type="button"
                                        className={filter === item.id ? "active" : ""}
                                        aria-pressed={filter === item.id}
                                        onClick={() => setFilter(item.id)}
                                    >
                                        {item.label}
                                    </Button>
                                ))}
                            </div>
                            <div role="list" aria-label="Tài khoản">
                                {visibleAccounts.map((account) => (
                                    <div key={account.accountId} role="listitem">
                                        <button
                                            type="button"
                                            className={
                                                account.accountId === selectedAccountId
                                                    ? "account-button active"
                                                    : "account-button"
                                            }
                                            onClick={() => selectAccount(account.accountId)}
                                        >
                                            <span className="account-button-main">
                                                <strong>{accountDisplayName(account)}</strong>
                                                <span>{accountMeta(account)}</span>
                                                <span>{account.proxyUrl ? "Có proxy" : "Không proxy"}</span>
                                            </span>
                                            <Badge tone={accountTone(account)}>{accountStatusLabel(account)}</Badge>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Panel>
                </section>

                <section className="accounts-column accounts-detail-column" aria-label="Chi tiết và thao tác tài khoản">
                    <Panel
                        title={selectedAccount ? accountDisplayName(selectedAccount) : "Chưa chọn tài khoản"}
                        description={
                            selectedAccount ? selectedAccount.accountId : "Chọn một tài khoản để xem chi tiết."
                        }
                    >
                        {selectedAccount ? (
                            <div className="account-detail-grid">
                                <span>Trạng thái</span>
                                <strong>{accountStatusLabel(selectedAccount)}</strong>
                                <span>Mã Zalo</span>
                                <strong>{selectedAccount.ownId ?? "Chưa có mã Zalo"}</strong>
                                <span>IP</span>
                                <strong>{selectedAccount.ip ?? "Chưa có IP"}</strong>
                                <span>Proxy</span>
                                <strong>{selectedAccount.proxyUrl ?? "Không proxy"}</strong>
                                <span>Lần đăng nhập</span>
                                <strong>{formatTime(selectedAccount.loginAt)}</strong>
                                <span>Lưu đăng nhập</span>
                                <strong>
                                    {selectedAccount.hasStoredCredentials
                                        ? formatTime(selectedAccount.storedLoginAt)
                                        : "Không"}
                                </strong>
                            </div>
                        ) : (
                            <div className="account-state">Chưa có tài khoản đang chọn.</div>
                        )}
                    </Panel>

                    <Panel
                        title="Hồ sơ chiến dịch"
                        description={profileMessage}
                        actions={<Badge tone={actionTone(profileStatus)}>Chờ duyệt</Badge>}
                    >
                        <div className="form-stack account-profile-panel">
                            {profileStatus === "error" ? <div className="validation-danger">{profileMessage}</div> : null}
                            <div className="account-profile-role-row">
                                <label>
                                    Vai trò chiến dịch
                                    <select
                                        value={roleDraft}
                                        disabled={!selectedAccount || profileStatus === "loading"}
                                        onChange={(event) => setRoleDraft(event.target.value as Phase1AccountRole)}
                                    >
                                        {PHASE1_ACCOUNT_ROLES.map((role) => (
                                            <option key={role} value={role}>
                                                {roleLabels[role]}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <Button
                                    type="button"
                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || profileStatus === "loading"}
                                    onClick={() => void handleUpdateRole()}
                                >
                                    Lưu vai trò
                                </Button>
                            </div>
                            <div className="account-profile-status-row">
                                <label>
                                    Trạng thái chiến dịch
                                    <select
                                        value={statusDraft}
                                        disabled={!selectedAccount || profileStatus === "loading"}
                                        onChange={(event) => setStatusDraft(event.target.value as Phase1AccountStatus)}
                                    >
                                        {PHASE1_ACCOUNT_STATUSES.map((accountStatus) => (
                                            <option key={accountStatus} value={accountStatus}>
                                                {statusLabels[accountStatus]}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label>
                                    Cờ cần chú ý
                                    <input
                                        value={riskFlagsDraft}
                                        disabled={!selectedAccount || profileStatus === "loading"}
                                        onChange={(event) => setRiskFlagsDraft(event.target.value)}
                                        placeholder="daily_limit, manual_review"
                                    />
                                </label>
                                <Button
                                    type="button"
                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || profileStatus === "loading"}
                                    onClick={() => void handleUpdateStatus()}
                                >
                                    Lưu trạng thái
                                </Button>
                            </div>
                            <label>
                                Bộ hồ sơ áp dụng
                                <select
                                    value={selectedProfileSetId}
                                    disabled={!selectedAccount || profileStatus === "loading"}
                                    onChange={(event) => setSelectedProfileSetId(event.target.value)}
                                >
                                    <option value="">-- Chọn bộ hồ sơ --</option>
                                    {profileSets.map((profileSet) => (
                                        <option key={profileSet.profile_set_id} value={profileSet.profile_set_id}>
                                            {profileSet.display_name || profileSet.profile_set_id}
                                            {profileSet.campaign_id ? ` · ${profileSet.campaign_id}` : ""}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <div className="button-row">
                                <Button
                                    type="button"
                                    variant="primary"
                                    icon={<FileText size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || !selectedProfileSetId || profileStatus === "loading"}
                                    onClick={() => void handleApplyProfileSet()}
                                >
                                    Áp dụng bộ hồ sơ
                                </Button>
                                <Button
                                    type="button"
                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                    disabled={profileStatus === "loading"}
                                    onClick={() => void loadProfileSets()}
                                >
                                    Làm mới bộ hồ sơ
                                </Button>
                            </div>
                            <div className="account-profile-list" aria-label="Bộ hồ sơ đã lưu">
                                {profileSets.length ? (
                                    profileSets.slice(0, 4).map((profileSet) => (
                                        <article key={profileSet.profile_set_id}>
                                            <strong>{profileSet.display_name || profileSet.profile_set_id}</strong>
                                            <span>{profileSet.profile_set_id}</span>
                                            {profileSet.campaign_id ? <small>{profileSet.campaign_id}</small> : null}
                                        </article>
                                    ))
                                ) : (
                                    <div className="account-state">Chưa có bộ hồ sơ đã lưu.</div>
                                )}
                            </div>
                            <div className="account-profile-create-grid">
                                <label>
                                    Mã chiến dịch
                                    <input
                                        value={profileCampaignId}
                                        onChange={(event) => setProfileCampaignId(event.target.value)}
                                        placeholder="camp_june"
                                    />
                                </label>
                                <label>
                                    Tên bộ hồ sơ
                                    <input
                                        value={profileDisplayName}
                                        onChange={(event) => setProfileDisplayName(event.target.value)}
                                        placeholder="BYT Seller"
                                    />
                                </label>
                                <label>
                                    Giới thiệu hồ sơ
                                    <input
                                        value={profileBio}
                                        onChange={(event) => setProfileBio(event.target.value)}
                                        placeholder="Cham soc khach hang"
                                    />
                                </label>
                                <label>
                                    Tệp khách
                                    <input
                                        value={profileTargetSegment}
                                        onChange={(event) => setProfileTargetSegment(event.target.value)}
                                        placeholder="healthy"
                                    />
                                </label>
                                <label>
                                    Script mở đầu
                                    <input
                                        value={profileScriptId}
                                        onChange={(event) => setProfileScriptId(event.target.value)}
                                        placeholder="script_1"
                                    />
                                </label>
                            </div>
                            <Button
                                type="button"
                                icon={<Plus size={16} aria-hidden="true" />}
                                disabled={profileStatus === "loading"}
                                onClick={() => void handleCreateProfileSet()}
                            >
                                Tạo bộ hồ sơ
                            </Button>
                        </div>
                    </Panel>

                    <Panel title="Thao tác an toàn" description="Chỉ thực hiện khi người vận hành bấm xác nhận.">
                        <div className="form-stack">
                            {actionMessage ? (
                                <div className={actionStatus === "error" ? "validation-danger" : "validation-success"}>
                                    {actionMessage}
                                </div>
                            ) : null}
                            <div className="button-row">
                                <Button
                                    type="button"
                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                    onClick={() => void handleRefresh()}
                                >
                                    Tải lại
                                </Button>
                                <Button
                                    type="button"
                                    icon={<Download size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount}
                                    onClick={() => selectedAccount && handleExport(selectedAccount)}
                                >
                                    Xuất cấu hình
                                </Button>
                                <Button
                                    type="button"
                                    variant="danger"
                                    icon={<Trash2 size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || actionStatus === "loading"}
                                    onClick={() => selectedAccount && setPendingRemoveId(selectedAccount.accountId)}
                                >
                                    Xóa tài khoản
                                </Button>
                            </div>
                            {pendingRemoveId ? (
                                <div className="validation-danger account-confirm-panel">
                                    <p>
                                        Xóa tài khoản sẽ gỡ phiên đăng nhập, dữ liệu đăng nhập đã lưu và dữ liệu đồng bộ
                                        nếu hệ thống tìm thấy.
                                    </p>
                                    <Button
                                        type="button"
                                        variant="danger"
                                        disabled={actionStatus === "loading"}
                                        onClick={() => void handleRemove(pendingRemoveId)}
                                    >
                                        Xác nhận xóa {pendingRemoveId}
                                    </Button>
                                </div>
                            ) : null}
                        </div>
                    </Panel>

                    <Panel
                        title="Đồng bộ dữ liệu"
                        description={syncMessage}
                        actions={<Badge tone={actionTone(syncStatus)}>{syncSource.toUpperCase()}</Badge>}
                    >
                        <div className="form-stack account-sync-panel">
                            <label>
                                Nguồn đồng bộ
                                <select
                                    value={syncSource}
                                    disabled={!selectedAccount || syncStatus === "loading"}
                                    onChange={(event) => setSyncSource(event.target.value as ManagedAccountSyncSource)}
                                >
                                    <option value="api">API</option>
                                    <option value="mcp">MCP</option>
                                </select>
                            </label>
                            <div className="account-sync-targets" aria-label="Mục đồng bộ">
                                {syncTargetOptions.map((target) => (
                                    <label key={target.id}>
                                        <input
                                            type="checkbox"
                                            checked={syncTargets.has(target.id)}
                                            disabled={syncStatus === "loading"}
                                            onChange={() => toggleSyncTarget(target.id)}
                                        />
                                        <span>{target.label}</span>
                                    </label>
                                ))}
                            </div>
                            <div className="button-row account-sync-actions">
                                <Button
                                    type="button"
                                    variant="primary"
                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || syncStatus === "loading"}
                                    onClick={() => void handleSyncAccount()}
                                >
                                    {syncStatus === "loading" ? "Đang đồng bộ" : "Đồng bộ dữ liệu"}
                                </Button>
                                <Button
                                    type="button"
                                    icon={<FileText size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || snapshotStatus === "loading"}
                                    onClick={() => void handleLoadSavedSnapshot()}
                                >
                                    {snapshotStatus === "loading" ? "Đang tải dữ liệu" : "Tải dữ liệu đã lưu"}
                                </Button>
                            </div>
                            {snapshotMessage ? (
                                <div className={snapshotStatus === "error" ? "validation-danger" : "account-state"}>
                                    {snapshotMessage}
                                </div>
                            ) : null}
                            {syncSnapshot ? (
                                <div className="account-sync-result" aria-label="Kết quả đồng bộ">
                                    <article>
                                        <span>Trạng thái</span>
                                        <strong>
                                            {syncSnapshot.lastStatus?.message ??
                                                (syncSnapshot.lastStatus ? "Đã cập nhật trạng thái" : "Chưa đồng bộ")}
                                        </strong>
                                        <small>{formatTime(syncSnapshot.lastStatus?.checkedAt)}</small>
                                    </article>
                                    <article>
                                        <span>Bạn bè</span>
                                        <strong>{syncSnapshot.friends?.total ?? 0} bạn bè</strong>
                                        <small>{formatTime(syncSnapshot.friends?.syncedAt)}</small>
                                    </article>
                                    <article>
                                        <span>Nhóm</span>
                                        <strong>{syncSnapshot.groups?.total ?? 0} nhóm</strong>
                                        <small>{formatTime(syncSnapshot.groups?.syncedAt)}</small>
                                    </article>
                                </div>
                            ) : null}
                            {previewSnapshot ? (
                                <div className="account-snapshot-preview" aria-label="Dữ liệu đã lưu">
                                    <div className="account-snapshot-summary">
                                        <article>
                                            <span>Bạn bè</span>
                                            <strong>
                                                {previewSnapshot.friends?.total ?? previewFriends.length} bạn bè đã lưu
                                            </strong>
                                            <small>
                                                {formatTime(previewSnapshot.friends?.syncedAt)}
                                                {previewSnapshot.friends?.source
                                                    ? ` · ${previewSnapshot.friends.source}`
                                                    : ""}
                                            </small>
                                        </article>
                                        <article>
                                            <span>Nhóm</span>
                                            <strong>
                                                {previewSnapshot.groups?.total ?? previewGroups.length} nhóm đã lưu
                                            </strong>
                                            <small>
                                                {formatTime(previewSnapshot.groups?.syncedAt)}
                                                {previewSnapshot.groups?.source
                                                    ? ` · ${previewSnapshot.groups.source}`
                                                    : ""}
                                            </small>
                                        </article>
                                    </div>
                                    <div className="account-snapshot-lists">
                                        <section aria-label="Bạn bè trong dữ liệu đã lưu">
                                            <h3>Bạn bè gần đây</h3>
                                            {friendRemoveMessage ? (
                                                <div
                                                    className={
                                                        friendRemoveStatus === "error"
                                                            ? "validation-danger"
                                                            : "account-state"
                                                    }
                                                >
                                                    {friendRemoveMessage}
                                                </div>
                                            ) : null}
                                            {pendingRemoveFriend ? (
                                                <div className="validation-danger account-confirm-panel account-friend-confirm">
                                                    <p>
                                                        Loại {pendingRemoveFriend.label} khỏi danh sách bạn bè của{" "}
                                                        {selectedAccount?.accountId ?? "tài khoản này"}?
                                                    </p>
                                                    <div className="button-row">
                                                        <Button
                                                            type="button"
                                                            variant="danger"
                                                            disabled={friendRemoveStatus === "loading"}
                                                            onClick={() => void handleRemoveFriend()}
                                                        >
                                                            Xác nhận loại {pendingRemoveFriend.label}
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            disabled={friendRemoveStatus === "loading"}
                                                            onClick={() => setPendingRemoveFriend(undefined)}
                                                        >
                                                            Hủy
                                                        </Button>
                                                    </div>
                                                </div>
                                            ) : null}
                                            {previewFriends.length ? (
                                                previewFriends.slice(0, 5).map((friend) => {
                                                    const label = friendLabel(friend);

                                                    return (
                                                        <article key={friend.userId} className="account-snapshot-row">
                                                            <div className="account-snapshot-row-main">
                                                                <strong>{label}</strong>
                                                                <span>
                                                                    {friend.username || friend.status || friend.userId}
                                                                </span>
                                                            </div>
                                                            <Button
                                                                type="button"
                                                                variant="danger"
                                                                icon={<UserMinus size={16} aria-hidden="true" />}
                                                                disabled={
                                                                    !selectedAccount?.active ||
                                                                    friendRemoveStatus === "loading"
                                                                }
                                                                onClick={() => {
                                                                    setFriendRemoveStatus("idle");
                                                                    setFriendRemoveMessage(undefined);
                                                                    setPendingRemoveFriend({
                                                                        friendId: friend.userId,
                                                                        label,
                                                                    });
                                                                }}
                                                            >
                                                                Loại bạn {label}
                                                            </Button>
                                                        </article>
                                                    );
                                                })
                                            ) : (
                                                <div className="account-state">Chưa có danh sách bạn bè đã lưu.</div>
                                            )}
                                        </section>
                                        <section aria-label="Nhóm trong dữ liệu đã lưu">
                                            <h3>Nhóm gần đây</h3>
                                            {previewGroups.length ? (
                                                previewGroups.slice(0, 5).map((group) => (
                                                    <article key={group.groupId}>
                                                        <strong>{group.name}</strong>
                                                        <span>
                                                            {group.totalMember !== undefined
                                                                ? `${group.totalMember} thành viên`
                                                                : group.groupId}
                                                        </span>
                                                    </article>
                                                ))
                                            ) : (
                                                <div className="account-state">Chưa có danh sách nhóm đã lưu.</div>
                                            )}
                                        </section>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </Panel>

                    <Panel
                        title="Xuất dữ liệu"
                        description="Tải danh sách bạn bè hoặc nhóm đã đồng bộ từ hệ thống."
                    >
                        <div className="account-export-grid">
                            {exportOptions.map((option) => (
                                <a
                                    key={`${option.target}-${option.format}`}
                                    className={`ui-button ui-button-secondary account-export-link${
                                        selectedAccount ? "" : " disabled"
                                    }`}
                                    href={
                                        selectedAccount
                                            ? buildAccountExportUrl(
                                                  selectedAccount.accountId,
                                                  option.target,
                                                  option.format,
                                              )
                                            : "#"
                                    }
                                    aria-disabled={!selectedAccount}
                                    onClick={(event) => {
                                        if (!selectedAccount) event.preventDefault();
                                    }}
                                >
                                    <span className="ui-button-icon">
                                        <Download size={16} aria-hidden="true" />
                                    </span>
                                    <span>{option.label}</span>
                                </a>
                            ))}
                        </div>
                    </Panel>

                    <Panel
                        title="Bot trả lời tin nhắn"
                        description={botMessage}
                        actions={
                            <Badge tone={botBadgeTone(botRunning, botStatus)}>
                                {botRunning ? "Đang chạy" : "Đang dừng"}
                            </Badge>
                        }
                    >
                        <div className="form-stack account-bot-panel">
                            <div className="account-bot-metrics" aria-label="Tổng quan bot">
                                <article>
                                    <span>Tin đã xử lý</span>
                                    <strong>{effectiveBotRuntime?.processedMessages ?? 0}</strong>
                                </article>
                                <article>
                                    <span>Phản hồi gần nhất</span>
                                    <strong>{formatTime(effectiveBotRuntime?.lastReplyAt)}</strong>
                                </article>
                                <article>
                                    <span>Lỗi gần nhất</span>
                                    <strong>{effectiveBotRuntime?.lastError || "Không có"}</strong>
                                </article>
                            </div>
                            <div className="button-row account-bot-actions">
                                <Button
                                    type="button"
                                    icon={<FileText size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || botStatus === "loading"}
                                    onClick={() => void handleLoadBotLogs()}
                                >
                                    Tải log bot
                                </Button>
                                {botRunning ? (
                                    <Button
                                        type="button"
                                        variant="danger"
                                        icon={<Square size={16} aria-hidden="true" />}
                                        disabled={!selectedAccount || botStatus === "loading"}
                                        onClick={() => void handleStopBot()}
                                    >
                                        Dừng bot
                                    </Button>
                                ) : (
                                    <Button
                                        type="button"
                                        variant="primary"
                                        icon={<Play size={16} aria-hidden="true" />}
                                        disabled={!selectedAccount?.active || botStatus === "loading"}
                                        onClick={() => void handleStartBot()}
                                    >
                                        Bật bot
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    icon={<Trash2 size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || botStatus === "loading"}
                                    onClick={() => void handleClearBotLogs()}
                                >
                                    Xóa log bot
                                </Button>
                            </div>
                            <div className="account-bot-log-list" aria-label="Nhật ký bot">
                                {botLogs.length ? (
                                    botLogs.map((log, index) => (
                                        <article
                                            key={log.id ?? `${log.createdAt ?? "log"}-${index}`}
                                            className="account-bot-log-row"
                                        >
                                            <div className="account-bot-log-meta">
                                                <span>{logLevelLabel(log)}</span>
                                                <strong>{log.event || "sự kiện"}</strong>
                                                <small>{formatTime(log.createdAt)}</small>
                                            </div>
                                            <p>{log.message || "Không có nội dung log."}</p>
                                            {logThreadLabel(log) ? <small>{logThreadLabel(log)}</small> : null}
                                        </article>
                                    ))
                                ) : (
                                    <div className="account-state">Chưa có log bot cho tài khoản này.</div>
                                )}
                            </div>
                        </div>
                    </Panel>

                    <Panel
                        id="account-proxy-panel"
                        className="account-proxy-target"
                        tabIndex={-1}
                        title="Proxy tài khoản"
                        description={proxyMessage}
                        actions={
                            <Badge tone={proxyStatus === "error" ? "danger" : "neutral"}>{proxies.length} proxy</Badge>
                        }
                    >
                        <div className="form-stack account-proxy-panel">
                            <label>
                                Proxy đã lưu
                                <select
                                    value={selectedProxyUrl}
                                    disabled={!selectedAccount}
                                    onChange={(event) => setSelectedProxyUrl(event.target.value)}
                                >
                                    <option value="">Không dùng proxy</option>
                                    {proxyOptions.map((proxy) => (
                                        <option key={`${proxy.id}-${proxy.url}`} value={proxy.url}>
                                            {proxyLabel(proxy)}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <div className="button-row account-proxy-actions">
                                <Button
                                    type="button"
                                    variant="primary"
                                    icon={<PlugZap size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || proxyStatus === "loading"}
                                    onClick={() => void handleApplyProxy(selectedProxyUrl)}
                                >
                                    Áp dụng proxy
                                </Button>
                                <Button
                                    type="button"
                                    icon={<Unplug size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || proxyStatus === "loading"}
                                    onClick={() => void handleApplyProxy(undefined)}
                                >
                                    Bỏ proxy
                                </Button>
                                <Button
                                    type="button"
                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                    disabled={proxyStatus === "loading"}
                                    onClick={() => void loadProxies()}
                                >
                                    Tải proxy
                                </Button>
                            </div>
                            <div className="account-proxy-list" aria-label="Danh sách proxy đã lưu">
                                {proxies.length ? (
                                    proxies.map((proxy) => (
                                        <article key={proxy.id} className="account-proxy-row">
                                            <div>
                                                <strong>{proxy.label || proxy.id}</strong>
                                                <span>{proxy.url}</span>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                icon={<Trash2 size={16} aria-hidden="true" />}
                                                disabled={proxyStatus === "loading"}
                                                onClick={() => void handleDeleteProxy(proxy.id)}
                                            >
                                                Xóa proxy {proxy.id}
                                            </Button>
                                        </article>
                                    ))
                                ) : (
                                    <div className="account-state">Chưa có proxy đã lưu.</div>
                                )}
                            </div>
                            <div className="account-proxy-form" aria-label="Thêm proxy mới">
                                <label>
                                    Mã proxy
                                    <input value={newProxyId} onChange={(event) => setNewProxyId(event.target.value)} />
                                </label>
                                <label>
                                    Địa chỉ proxy
                                    <input
                                        value={newProxyUrl}
                                        placeholder="http://user:pass@host:port"
                                        onChange={(event) => setNewProxyUrl(event.target.value)}
                                    />
                                </label>
                                <label>
                                    Tên proxy
                                    <input
                                        value={newProxyLabel}
                                        onChange={(event) => setNewProxyLabel(event.target.value)}
                                    />
                                </label>
                                <Button
                                    type="button"
                                    icon={<Plus size={16} aria-hidden="true" />}
                                    disabled={proxyStatus === "loading"}
                                    onClick={() => void handleAddProxy()}
                                >
                                    Lưu proxy mới
                                </Button>
                            </div>
                        </div>
                    </Panel>

                    {selectedAccount ? (
                        <AccountQrPanel
                            accountId={selectedAccount.accountId}
                            proxyUrl={reloginProxyUrl}
                            proxyOptions={reloginProxyOptions}
                            onProxyUrlChange={setReloginProxyUrl}
                            onDone={() => void handleReloginDone()}
                        />
                    ) : null}
                </section>
            </section>
        </div>
    );
}
