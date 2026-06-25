import { useEffect, useState } from "react";
import {
    Database,
    Download,
    ListChecks,
    MessageCircle,
    RefreshCcw,
    SearchCheck,
    Send,
    UploadCloud,
    UserPlus,
} from "lucide-react";
import { ApiError, apiRequest } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type {
    GroupCandidate,
    GroupMember,
    GroupMemberGenderEnrichResult,
    GroupScanProgress,
    Phase1Account,
    QueueWorkbenchFilters,
} from "../campaignTypes";
import { CUSTOMER_STAGE_OPTIONS, csvDataHref } from "./workbenchUtils";

type GroupsWorkbenchProps = {
    onOpenFriendRequest?: (groupId: string) => void;
    onOpenFriendRequestUid?: (uid: string) => void;
    onOpenGroupInvite?: (groupId: string) => void;
    onOpenGroupInviteUid?: (uid: string) => void;
    onOpenMessage?: (groupId: string) => void;
    onOpenMessageUid?: (uid: string) => void;
    onOpenQueueReview?: (filters: QueueWorkbenchFilters) => void;
};

type SharedGroupMemberDataset = {
    title: string;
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

function parseCsv(value: string) {
    return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
}

function positiveNumber(value: string, fallback: number) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function metric(value: unknown) {
    return typeof value === "number" ? value : 0;
}

function formatDateTime(value: string | undefined) {
    if (!value) return "-";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN", { hour12: false });
}

function formatGenderEnrichMessage(result: GroupMemberGenderEnrichResult, dryRun: boolean) {
    if (dryRun) {
        return `Dò giới tính thử OK: chọn ${metric(result.selected)}/${metric(result.requested)} UID. Đã có giới tính ${metric(result.known_gender)}.`;
    }
    const failed = Array.isArray(result.failed) ? result.failed.length : 0;
    return [
        `Cập nhật giới tính xong: đã cập nhật ${metric(result.updated)}.`,
        `Bổ sung ${metric(result.enriched_gender)}, chưa rõ ${metric(result.unknown_gender)}.`,
        failed ? `Lỗi ${failed} nhóm.` : "",
    ]
        .filter(Boolean)
        .join(" ");
}

function groupIdentifier(group: GroupCandidate) {
    return group.group_id || group.group_link;
}

function upsertGroupCandidate(groups: GroupCandidate[], updated: GroupCandidate) {
    return groups.map((group) =>
        group.group_link === updated.group_link || (!!updated.group_id && group.group_id === updated.group_id)
            ? updated
            : group,
    );
}

function queueFiltersFromActions(
    actions: GroupCandidateInspectResultShape[],
    campaignId: string,
): QueueWorkbenchFilters | undefined {
    if (!actions.length) return undefined;
    const action = actions[0];
    return {
        campaignId: action.campaign_id || campaignId,
        type: "inspect_group",
        status: action.status || "queued",
    };
}

function queueFiltersFromAction(
    action: GroupCandidateInspectResultShape | undefined,
    campaignId: string,
    type: string,
): QueueWorkbenchFilters | undefined {
    if (!action) return undefined;
    return {
        campaignId: action.campaign_id || campaignId,
        type,
        status: action.status || "queued",
    };
}

type GroupCandidateInspectResultShape = {
    campaign_id?: string;
    status?: string;
};

function accountOptionLabel(account: Phase1Account) {
    return [account.display_name, account.account_id, account.role, account.status].filter(Boolean).join(" - ");
}

function groupMemberDatasetTitle(groupId: string) {
    return `Thành viên nhóm chiến dịch${groupId ? ` · ${groupId}` : ""}`;
}

function groupMemberDatasetRows(members: GroupMember[]) {
    return members.map((member) => ({
        group_id: member.group_id || "",
        zalo_uid: member.zalo_uid || "",
        name: member.name || "",
        gender: member.gender || "unknown",
        source_id: member.source_id || "",
        stage: member.stage || "",
        tags: Array.isArray(member.tags) ? member.tags.join("|") : "",
        created_at: member.created_at || "",
        updated_at: member.updated_at || "",
    }));
}

export function GroupsWorkbench({
    onOpenFriendRequest,
    onOpenFriendRequestUid,
    onOpenGroupInvite,
    onOpenGroupInviteUid,
    onOpenMessage,
    onOpenMessageUid,
    onOpenQueueReview,
}: GroupsWorkbenchProps) {
    const [linksText, setLinksText] = useState("");
    const [accountId, setAccountId] = useState("");
    const [accountSuggestions, setAccountSuggestions] = useState<Phase1Account[]>([]);
    const [accountListMessage, setAccountListMessage] = useState("Đang tải account...");
    const [campaignId, setCampaignId] = useState("");
    const [sourceId, setSourceId] = useState("");
    const [keywordsText, setKeywordsText] = useState("");
    const [painSignalsText, setPainSignalsText] = useState("");
    const [inspectLimit, setInspectLimit] = useState("10");
    const [scanGroupId, setScanGroupId] = useState("");
    const [scanMaxMembers, setScanMaxMembers] = useState("1000");
    const [scanJoinBeforeScan, setScanJoinBeforeScan] = useState(false);
    const [scoreGroupId, setScoreGroupId] = useState("");
    const [activityScore, setActivityScore] = useState("0");
    const [leaderScore, setLeaderScore] = useState("0");
    const [painScore, setPainScore] = useState("0");
    const [duplicatePenalty, setDuplicatePenalty] = useState("0");
    const [recommendedAction, setRecommendedAction] = useState("");
    const [memberGroupId, setMemberGroupId] = useState("");
    const [memberSearch, setMemberSearch] = useState("");
    const [members, setMembers] = useState<GroupMember[]>([]);
    const [memberMessage, setMemberMessage] = useState("Tải thành viên sau khi action quét đã chạy xong.");
    const [genderLimit, setGenderLimit] = useState("200");
    const [genderMessage, setGenderMessage] = useState("Dò thử giới tính trước khi cập nhật.");
    const [stageCustomerId, setStageCustomerId] = useState("");
    const [stageValue, setStageValue] = useState("engaged");
    const [stageReason, setStageReason] = useState("");
    const [stageOperator, setStageOperator] = useState("");
    const [stageStrict, setStageStrict] = useState(false);
    const [stageMessage, setStageMessage] = useState("Chọn UID thành viên để cập nhật stage CRM.");
    const [groups, setGroups] = useState<GroupCandidate[]>([]);
    const [progress, setProgress] = useState<GroupScanProgress>();
    const [message, setMessage] = useState("Nhập link nhóm trước, sau đó queue kiểm tra.");
    const [lastQueueFilters, setLastQueueFilters] = useState<QueueWorkbenchFilters>();
    const [busy, setBusy] = useState(false);

    async function loadGroups(successMessage?: string) {
        try {
            const [nextGroups, nextProgress] = await Promise.all([
                campaignApi.groupCandidates(),
                campaignApi.groupCandidateProgress(),
            ]);
            setGroups(Array.isArray(nextGroups) ? nextGroups : []);
            setProgress(nextProgress);
            if (!scanGroupId.trim() && Array.isArray(nextGroups) && nextGroups[0]) {
                const firstIdentifier = groupIdentifier(nextGroups[0]);
                setScanGroupId(firstIdentifier);
                if (!memberGroupId.trim()) setMemberGroupId(firstIdentifier);
                if (!scoreGroupId.trim()) setScoreGroupId(firstIdentifier);
            }
            if (successMessage) setMessage(successMessage);
        } catch (error) {
            setMessage(errorMessage(error));
        }
    }

    async function loadProgress() {
        try {
            setProgress(await campaignApi.groupCandidateProgress());
        } catch {
            setProgress(undefined);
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
        void loadGroups();
        void loadAccounts();
    }, []);

    function prefillScoreGroup(group: GroupCandidate) {
        setScoreGroupId(groupIdentifier(group));
    }

    function prefillScanGroup(group: GroupCandidate) {
        const identifier = groupIdentifier(group);
        setScanGroupId(identifier);
        if (group.group_id) setMemberGroupId(group.group_id);
    }

    async function importGroups() {
        if (!linksText.trim()) {
            setMessage("Nhập ít nhất một link nhóm trước.");
            return;
        }
        setBusy(true);
        setLastQueueFilters(undefined);
        try {
            const result = await campaignApi.importGroupCandidates({
                text: linksText,
                source_id: sourceId.trim() || undefined,
                campaign_id: campaignId.trim() || undefined,
                keywords: parseCsv(keywordsText),
                pain_signals: parseCsv(painSignalsText),
            });
            const importedGroups = result.group_candidates ?? [];
            setGroups(importedGroups);
            if (!scanGroupId.trim() && importedGroups[0]) {
                const firstIdentifier = groupIdentifier(importedGroups[0]);
                setScanGroupId(firstIdentifier);
                if (!memberGroupId.trim()) setMemberGroupId(firstIdentifier);
                if (!scoreGroupId.trim()) setScoreGroupId(firstIdentifier);
            }
            setMessage(`Đã nhập ${metric(result.imported)} nhóm.`);
            await loadProgress();
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function queueInspect() {
        const links = parseLines(linksText);
        if (!accountId.trim()) {
            setMessage("Nhập tài khoản kiểm tra trước.");
            return;
        }
        if (!links.length) {
            setMessage("Nhập link nhóm cần kiểm tra trước.");
            return;
        }
        setBusy(true);
        setLastQueueFilters(undefined);
        try {
            const result = await campaignApi.inspectGroupCandidates({
                account_id: accountId.trim(),
                links,
                campaign_id: campaignId.trim() || undefined,
                limit: positiveNumber(inspectLimit, 10),
                run: false,
            });
            const nextMessage = `Đã xếp hàng ${metric(result.enqueued)} action inspect_group.`;
            setMessage(nextMessage);
            setLastQueueFilters(queueFiltersFromActions(result.actions ?? [], campaignId.trim()));
            await loadGroups(nextMessage);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function queueScanMembers() {
        if (!accountId.trim()) {
            setMessage("Nhập tài khoản kiểm tra trước.");
            return;
        }
        if (!scanGroupId.trim()) {
            setMessage("Nhập ID nhóm hoặc link nhóm cần quét trước.");
            return;
        }
        setBusy(true);
        setLastQueueFilters(undefined);
        try {
            const result = await campaignApi.scanGroupMembers(scanGroupId.trim(), {
                account_id: accountId.trim(),
                campaign_id: campaignId.trim() || undefined,
                max_members: positiveNumber(scanMaxMembers, 1000),
                join_before_scan: scanJoinBeforeScan,
                run: false,
            });
            const nextMessage = result.action
                ? "Đã xếp hàng 1 action scan_group_member."
                : "Đã gửi yêu cầu xếp hàng quét thành viên.";
            setMessage(nextMessage);
            setMemberGroupId(scanGroupId.trim());
            setLastQueueFilters(queueFiltersFromAction(result.action, campaignId.trim(), "scan_group_member"));
            await loadGroups(nextMessage);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function convertLinksToMembers() {
        const links = parseLines(linksText);
        if (!accountId.trim()) {
            setMessage("Nhập tài khoản kiểm tra trước.");
            return;
        }
        if (!links.length) {
            setMessage("Nhập link nhóm cần inspect và quét trước.");
            return;
        }
        setBusy(true);
        setLastQueueFilters(undefined);
        setMessage("Đang inspect và quét thành viên...");
        try {
            const result = await campaignApi.convertGroupCandidateMembers({
                account_id: accountId.trim(),
                text: linksText,
                source_id: sourceId.trim() || undefined,
                campaign_id: campaignId.trim() || undefined,
                keywords: parseCsv(keywordsText),
                pain_signals: parseCsv(painSignalsText),
                max_members: positiveNumber(scanMaxMembers, 1000),
                join_before_scan: scanJoinBeforeScan,
            });
            const nextMembers = Array.isArray(result.group_members) ? result.group_members : [];
            const groupIds = Array.from(new Set(nextMembers.map((member) => member.group_id).filter(Boolean)));
            if (groupIds.length === 1) setMemberGroupId(groupIds[0]);
            setMembers(nextMembers);
            setMemberMessage(`Đã tải ${metric(nextMembers.length)} thành viên từ workflow.`);
            setLastQueueFilters(queueFiltersFromAction(result.scanned?.[0], campaignId.trim(), "scan_group_member"));
            const nextMessage = `Đã chuyển ${metric(result.imported)} nhóm, lấy được ${metric(nextMembers.length)} thành viên.`;
            await loadGroups(nextMessage);
        } catch (error) {
            setMessage(`Chuyển link nhóm lỗi: ${errorMessage(error)}`);
        } finally {
            setBusy(false);
        }
    }

    async function scoreGroup() {
        if (!scoreGroupId.trim()) {
            setMessage("Nhập ID nhóm hoặc link nhóm cần chấm điểm trước.");
            return;
        }
        setBusy(true);
        setLastQueueFilters(undefined);
        try {
            const updated = await campaignApi.scoreGroupCandidate(scoreGroupId.trim(), {
                activity_score: positiveNumber(activityScore, 0),
                leader_score: positiveNumber(leaderScore, 0),
                pain_score: positiveNumber(painScore, 0),
                duplicate_penalty: positiveNumber(duplicatePenalty, 0),
                recommended_action: recommendedAction.trim() || undefined,
            });
            const identifier = updated.group_id || updated.group_link || scoreGroupId.trim();
            setGroups((current) => upsertGroupCandidate(current, updated));
            setMessage(`Điểm nhóm ${identifier}: ${metric(updated.score)}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function loadMembers() {
        setBusy(true);
        try {
            const nextMembers = await campaignApi.groupMembers(memberGroupId.trim() || undefined);
            setMembers(Array.isArray(nextMembers) ? nextMembers : []);
            setMemberMessage(`Đã tải ${metric(nextMembers.length)} thành viên.`);
        } catch (error) {
            setMemberMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function enrichGender(dryRun: boolean) {
        if (!accountId.trim()) {
            setGenderMessage("Nhập tài khoản kiểm tra trước.");
            return;
        }
        setBusy(true);
        try {
            const groupId = memberGroupId.trim();
            const result = await campaignApi.enrichGroupMemberGender({
                account_id: accountId.trim(),
                group_id: groupId || undefined,
                limit: positiveNumber(genderLimit, 200),
                dry_run: dryRun,
            });
            setGenderMessage(formatGenderEnrichMessage(result, dryRun));
            if (!dryRun) {
                const nextMembers = await campaignApi.groupMembers(groupId || undefined);
                setMembers(Array.isArray(nextMembers) ? nextMembers : []);
                setMemberMessage(`Đã tải ${metric(nextMembers.length)} thành viên.`);
            }
        } catch (error) {
            setGenderMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    function prefillStageFromMember(member: GroupMember) {
        setStageCustomerId(member.zalo_uid);
        setStageValue(member.stage || "engaged");
        setStageMessage(`Đã chọn UID ${member.zalo_uid} để cập nhật giai đoạn.`);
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
            const nextMembers = await campaignApi.groupMembers(memberGroupId.trim() || undefined);
            setMembers(Array.isArray(nextMembers) ? nextMembers : []);
            setMemberMessage(`Đã tải ${metric(nextMembers.length)} thành viên.`);
        } catch (error) {
            setStageMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function publishVisibleMembersDataset() {
        if (!visibleMembers.length) {
            setMemberMessage("Không có thành viên đang hiển thị để lưu dataset.");
            return;
        }

        setBusy(true);
        try {
            const title = groupMemberDatasetTitle(memberGroupId.trim());
            const saved = await apiRequest<SharedGroupMemberDataset>("/ui/tools/datasets", {
                method: "POST",
                body: {
                    accountId: accountId.trim(),
                    accountLabel: accountId.trim() || "Phase 1",
                    method: "phase1_group_members",
                    title,
                    createdAt: new Date().toISOString(),
                    columns: [
                        "group_id",
                        "zalo_uid",
                        "name",
                        "gender",
                        "source_id",
                        "stage",
                        "tags",
                        "created_at",
                        "updated_at",
                    ],
                    rows: groupMemberDatasetRows(visibleMembers),
                },
            });
            setMemberMessage(`Đã lưu dataset review: ${saved.title || title}.`);
        } catch (error) {
            setMemberMessage(`Lưu dataset lỗi: ${errorMessage(error)}`);
        } finally {
            setBusy(false);
        }
    }

    const visibleMembers = members
        .filter((member) => {
            const search = memberSearch.trim().toLowerCase();
            if (!search) return true;
            return [
                member.group_id,
                member.zalo_uid,
                member.name,
                member.gender,
                member.stage,
                member.source_id,
                ...(member.tags ?? []),
            ]
                .map((value) => String(value || "").toLowerCase())
                .join(" ")
                .includes(search);
        })
        .sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || "")));
    const groupCandidatesCsvHref = csvDataHref(groups);
    const memberExportUrl = campaignApi.groupMembersCsvUrl(memberGroupId.trim() || undefined);

    return (
        <section className="workbench-grid">
            <Panel title="Nhóm" description="Nhập link nhóm nguồn, queue kiểm tra hoặc chạy workflow quét khi cần.">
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
                        Link nhóm
                        <textarea
                            value={linksText}
                            onChange={(event) => setLinksText(event.target.value)}
                            rows={7}
                            placeholder={"https://zalo.me/g/abc\nhttps://zalo.me/g/def"}
                        />
                    </label>
                    <div className="invite-enqueue-grid">
                        <label>
                            Tài khoản kiểm tra
                            <input
                                list="campaign-account-options"
                                value={accountId}
                                onChange={(event) => setAccountId(event.target.value)}
                                placeholder="bot_1"
                            />
                        </label>
                        <label>
                            Mã chiến dịch nhóm
                            <input
                                value={campaignId}
                                onChange={(event) => setCampaignId(event.target.value)}
                                placeholder="groups_june"
                            />
                        </label>
                        <label>
                            Nguồn
                            <input
                                value={sourceId}
                                onChange={(event) => setSourceId(event.target.value)}
                                placeholder="source_june"
                            />
                        </label>
                        <label>
                            Giới hạn kiểm tra
                            <input
                                value={inspectLimit}
                                onChange={(event) => setInspectLimit(event.target.value)}
                                inputMode="numeric"
                            />
                        </label>
                        <label>
                            Từ khóa/ngách
                            <input
                                value={keywordsText}
                                onChange={(event) => setKeywordsText(event.target.value)}
                                placeholder="healthy, mẹ bỉm"
                            />
                        </label>
                        <label>
                            Tín hiệu nhu cầu
                            <input
                                value={painSignalsText}
                                onChange={(event) => setPainSignalsText(event.target.value)}
                                placeholder="đau họng, bé biếng ăn"
                            />
                        </label>
                    </div>
                    <Badge tone={accountSuggestions.length ? "success" : "neutral"}>{accountListMessage}</Badge>
                    <div className="button-row">
                        <Button icon={<UploadCloud size={16} />} onClick={() => void importGroups()} disabled={busy}>
                            Nhập link nhóm
                        </Button>
                        <Button
                            variant="primary"
                            icon={<SearchCheck size={16} />}
                            onClick={() => void queueInspect()}
                            disabled={busy}
                        >
                            Xếp hàng kiểm tra
                        </Button>
                        <Button icon={<RefreshCcw size={16} />} onClick={() => void loadGroups()} disabled={busy}>
                            Làm mới
                        </Button>
                    </div>
                    <div className="form-stack group-scan-controls">
                        <div className="invite-enqueue-grid">
                            <label>
                                Nhóm cần quét
                                <input
                                    value={scanGroupId}
                                    onChange={(event) => setScanGroupId(event.target.value)}
                                    placeholder="group_id hoặc link nhóm"
                                    list="group-scan-options"
                                />
                            </label>
                            <datalist id="group-scan-options">
                                {groups.map((group) => (
                                    <option key={group.group_link} value={groupIdentifier(group)}>
                                        {group.name || group.group_link}
                                    </option>
                                ))}
                            </datalist>
                            <label>
                                Tối đa thành viên
                                <input
                                    value={scanMaxMembers}
                                    onChange={(event) => setScanMaxMembers(event.target.value)}
                                    inputMode="numeric"
                                />
                            </label>
                            <label className="inline-checkbox">
                                <input
                                    type="checkbox"
                                    checked={scanJoinBeforeScan}
                                    onChange={(event) => setScanJoinBeforeScan(event.target.checked)}
                                />
                                Vào nhóm trước khi quét
                            </label>
                        </div>
                        <div className="button-row">
                            <Button
                                variant="primary"
                                icon={<SearchCheck size={16} />}
                                onClick={() => void queueScanMembers()}
                                disabled={busy}
                            >
                                Xếp hàng quét thành viên
                            </Button>
                            <Button
                                icon={<RefreshCcw size={16} />}
                                onClick={() => void convertLinksToMembers()}
                                disabled={busy}
                            >
                                Chạy inspect + quét ngay
                            </Button>
                        </div>
                    </div>
                    <div className="form-stack group-score-controls">
                        <div className="invite-enqueue-grid">
                            <label>
                                Nhóm cần chấm điểm
                                <input
                                    value={scoreGroupId}
                                    onChange={(event) => setScoreGroupId(event.target.value)}
                                    placeholder="group_id hoặc link nhóm"
                                    list="group-scan-options"
                                />
                            </label>
                            <label>
                                Điểm hoạt động
                                <input
                                    value={activityScore}
                                    onChange={(event) => setActivityScore(event.target.value)}
                                    inputMode="numeric"
                                />
                            </label>
                            <label>
                                Điểm leader
                                <input
                                    value={leaderScore}
                                    onChange={(event) => setLeaderScore(event.target.value)}
                                    inputMode="numeric"
                                />
                            </label>
                            <label>
                                Điểm nhu cầu
                                <input
                                    value={painScore}
                                    onChange={(event) => setPainScore(event.target.value)}
                                    inputMode="numeric"
                                />
                            </label>
                            <label>
                                Trừ trùng lặp
                                <input
                                    value={duplicatePenalty}
                                    onChange={(event) => setDuplicatePenalty(event.target.value)}
                                    inputMode="numeric"
                                />
                            </label>
                            <label>
                                Khuyến nghị
                                <input
                                    value={recommendedAction}
                                    onChange={(event) => setRecommendedAction(event.target.value)}
                                    placeholder="scan_members"
                                />
                            </label>
                        </div>
                        <div className="button-row">
                            <Button icon={<ListChecks size={16} />} onClick={() => void scoreGroup()} disabled={busy}>
                                Cập nhật điểm nhóm
                            </Button>
                        </div>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                <div className="content-review-summary" aria-label="Group candidate progress">
                    <Badge tone="neutral">{metric(progress?.total_groups)} total</Badge>
                    <Badge tone="info">{metric(progress?.inspected_groups)} inspected</Badge>
                    <Badge tone="success">{metric(progress?.joined_groups)} joined</Badge>
                    <Badge tone="neutral">{metric(progress?.member_rows)} members</Badge>
                    <Badge tone={metric(progress?.queued_actions) ? "warning" : "neutral"}>
                        {metric(progress?.queued_actions)} queued
                    </Badge>
                </div>
                <div className="button-row">
                    <a
                        className="ui-button ui-button-secondary group-candidate-export-link"
                        href={groupCandidatesCsvHref}
                        download="phase1-group-candidates.csv"
                    >
                        <span className="ui-button-icon">
                            <Download size={16} aria-hidden="true" />
                        </span>
                        <span>Tải CSV nhóm ứng viên</span>
                    </a>
                    {onOpenQueueReview && lastQueueFilters ? (
                        <Button icon={<ListChecks size={16} />} onClick={() => onOpenQueueReview(lastQueueFilters)}>
                            {lastQueueFilters.type === "scan_group_member"
                                ? "Mở hàng đợi quét"
                                : "Mở hàng đợi kiểm tra"}
                        </Button>
                    ) : null}
                </div>
                <TableWrap>
                    <table className="data-table group-candidate-table">
                        <thead>
                            <tr>
                                <th>Link</th>
                                <th>Group</th>
                                <th>Members</th>
                                <th>Score</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {groups.slice(0, 20).map((group) => (
                                <tr key={group.group_link}>
                                    <td>
                                        {group.group_link}
                                        <span>{group.source_id || "chưa có nguồn"}</span>
                                    </td>
                                    <td>
                                        {group.name || "Chưa kiểm tra"}
                                        <span>{group.group_id || "chưa có ID"}</span>
                                    </td>
                                    <td>{metric(group.member_count)}</td>
                                    <td>{metric(group.score)}</td>
                                    <td>{group.status || "new"}</td>
                                    <td>
                                        <div className="button-row">
                                            <Badge tone="neutral">{group.recommended_action || "inspect"}</Badge>
                                            {groupIdentifier(group) ? (
                                                <Button
                                                    icon={<ListChecks size={16} aria-hidden="true" />}
                                                    onClick={() => prefillScoreGroup(group)}
                                                    aria-label={`Chấm điểm từ nhóm ${groupIdentifier(group)}`}
                                                >
                                                    Chấm điểm
                                                </Button>
                                            ) : null}
                                            {groupIdentifier(group) ? (
                                                <Button
                                                    icon={<SearchCheck size={16} aria-hidden="true" />}
                                                    onClick={() => prefillScanGroup(group)}
                                                    aria-label={`Quét thành viên từ nhóm ${groupIdentifier(group)}`}
                                                >
                                                    Quét thành viên
                                                </Button>
                                            ) : null}
                                            {group.group_id && onOpenFriendRequest ? (
                                                <Button
                                                    icon={<UserPlus size={16} aria-hidden="true" />}
                                                    onClick={() => onOpenFriendRequest(group.group_id || "")}
                                                    aria-label={`Kết bạn từ nhóm ${group.group_id}`}
                                                >
                                                    Kết bạn
                                                </Button>
                                            ) : null}
                                            {group.group_id && onOpenGroupInvite ? (
                                                <Button
                                                    icon={<Send size={16} aria-hidden="true" />}
                                                    onClick={() => onOpenGroupInvite(group.group_id || "")}
                                                    aria-label={`Nguồn mời từ nhóm ${group.group_id}`}
                                                >
                                                    Nguồn mời
                                                </Button>
                                            ) : null}
                                            {group.group_id && onOpenMessage ? (
                                                <Button
                                                    icon={<MessageCircle size={16} aria-hidden="true" />}
                                                    onClick={() => onOpenMessage(group.group_id || "")}
                                                    aria-label={`Nhắn tin từ nhóm ${group.group_id}`}
                                                >
                                                    Nhắn tin
                                                </Button>
                                            ) : null}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {!groups.length ? (
                                <tr>
                                    <td colSpan={6}>Chưa có nhóm ứng viên.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
                <div className="form-stack group-member-list">
                    <div className="invite-enqueue-grid">
                        <label>
                            Nhóm đã quét
                            <input
                                value={memberGroupId}
                                onChange={(event) => setMemberGroupId(event.target.value)}
                                placeholder="group_id"
                                list="group-scan-options"
                            />
                        </label>
                        <label>
                            Tìm thành viên
                            <input
                                value={memberSearch}
                                onChange={(event) => setMemberSearch(event.target.value)}
                                placeholder="UID, tên, giới tính, stage"
                            />
                        </label>
                    </div>
                    <div className="button-row">
                        <Button icon={<RefreshCcw size={16} />} onClick={() => void loadMembers()} disabled={busy}>
                            Tải thành viên
                        </Button>
                        <a className="ui-button ui-button-secondary group-member-export-link" href={memberExportUrl} download>
                            <span className="ui-button-icon">
                                <Download size={16} aria-hidden="true" />
                            </span>
                            <span>Tải CSV thành viên</span>
                        </a>
                        <Button
                            icon={<Database size={16} />}
                            onClick={() => void publishVisibleMembersDataset()}
                            disabled={busy || !visibleMembers.length}
                        >
                            Lưu dataset thành viên
                        </Button>
                        <Badge tone="neutral">{memberMessage}</Badge>
                        <Badge tone={visibleMembers.length ? "info" : "neutral"}>
                            Hiển thị {visibleMembers.length} thành viên
                        </Badge>
                    </div>
                    <div className="invite-enqueue-grid">
                        <label>
                            Giới hạn giới tính
                            <input
                                value={genderLimit}
                                onChange={(event) => setGenderLimit(event.target.value)}
                                inputMode="numeric"
                            />
                        </label>
                    </div>
                    <div className="button-row">
                        <Button
                            icon={<SearchCheck size={16} />}
                            onClick={() => void enrichGender(true)}
                            disabled={busy}
                        >
                            Dò thử giới tính
                        </Button>
                        <Button
                            variant="primary"
                            icon={<RefreshCcw size={16} />}
                            onClick={() => void enrichGender(false)}
                            disabled={busy}
                        >
                            Cập nhật giới tính
                        </Button>
                        <Badge tone="info">{genderMessage}</Badge>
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
                            <Button
                                icon={<ListChecks size={16} />}
                                onClick={() => void updateCustomerStage()}
                                disabled={busy}
                            >
                                Lưu giai đoạn
                            </Button>
                            <Badge tone="info">{stageMessage}</Badge>
                        </div>
                    </div>
                    <TableWrap>
                        <table className="data-table group-member-table">
                            <thead>
                                <tr>
                                    <th>Group</th>
                                    <th>UID</th>
                                    <th>Tên</th>
                                    <th>Giới tính</th>
                                    <th>Stage</th>
                                    <th>Nguồn</th>
                                    <th>Cập nhật</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibleMembers.slice(0, 100).map((member) => (
                                    <tr key={`${member.group_id}:${member.zalo_uid}`}>
                                        <td>{member.group_id}</td>
                                        <td>{member.zalo_uid}</td>
                                        <td>{member.name || "-"}</td>
                                        <td>{member.gender || "unknown"}</td>
                                        <td>{member.stage || "new_lead"}</td>
                                        <td>{member.source_id || "-"}</td>
                                        <td>{formatDateTime(member.updated_at)}</td>
                                        <td>
                                            <div className="button-row">
                                                {member.zalo_uid && onOpenMessageUid ? (
                                                    <Button
                                                        icon={<MessageCircle size={16} aria-hidden="true" />}
                                                        onClick={() => onOpenMessageUid(member.zalo_uid)}
                                                        aria-label={`Nhắn UID ${member.zalo_uid}`}
                                                    >
                                                        Nhắn UID
                                                    </Button>
                                                ) : null}
                                                {member.zalo_uid && onOpenFriendRequestUid ? (
                                                    <Button
                                                        icon={<UserPlus size={16} aria-hidden="true" />}
                                                        onClick={() => onOpenFriendRequestUid(member.zalo_uid)}
                                                        aria-label={`Kết bạn UID ${member.zalo_uid}`}
                                                    >
                                                        Kết bạn UID
                                                    </Button>
                                                ) : null}
                                                {member.zalo_uid && onOpenGroupInviteUid ? (
                                                    <Button
                                                        icon={<Send size={16} aria-hidden="true" />}
                                                        onClick={() => onOpenGroupInviteUid(member.zalo_uid)}
                                                        aria-label={`Mời nhóm UID ${member.zalo_uid}`}
                                                    >
                                                        Mời nhóm
                                                    </Button>
                                                ) : null}
                                                {member.zalo_uid ? (
                                                    <Button
                                                        icon={<ListChecks size={16} aria-hidden="true" />}
                                                        onClick={() => prefillStageFromMember(member)}
                                                        aria-label={`Cập nhật giai đoạn UID ${member.zalo_uid}`}
                                                    >
                                                        Stage
                                                    </Button>
                                                ) : null}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {!visibleMembers.length ? (
                                    <tr>
                                        <td colSpan={8}>Chưa có thành viên đã quét.</td>
                                    </tr>
                                ) : null}
                            </tbody>
                        </table>
                    </TableWrap>
                </div>
            </Panel>
        </section>
    );
}
