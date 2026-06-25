import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Copy, Library, ListChecks, ListPlus, Pencil, RefreshCcw, Save, WandSparkles, X } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type {
    ActionQueueItem,
    ContentReviewBatchResult,
    ContentReviewCellUpdate,
    ContentReviewLibraryItem,
    ContentReviewLibraryUpdate,
    InviteSourceGroup,
    Phase1Account,
    QueueWorkbenchFilters,
    TemplateWorkbookGroup,
    TemplateWorkbookPlan,
    TemplateWorkbookScheduleRow,
} from "../campaignTypes";
import {
    CONTENT_REVIEW_REQUIRED_HEADERS,
    parseContentReviewRowsFromText,
    summarizeContentReviewRows,
} from "./contentReviewModel";
import {
    filterSourceGroups,
    findTemplateRowForGroup,
    parseTemplateRowsText,
    templateVariableLookup,
    unresolvedTemplateTokens,
} from "./workbenchUtils";

type PostWorkbenchProps = {
    onOpenQueueReview?: (filters: QueueWorkbenchFilters) => void;
};

type ContentReviewStatus = NonNullable<ContentReviewLibraryItem["review_status"]>;

const contentReviewStatusOptions: Array<{ value: ContentReviewStatus; label: string }> = [
    { value: "pending_review", label: "Chờ MKT" },
    { value: "approved", label: "Đã duyệt" },
    { value: "needs_changes", label: "Cần sửa" },
];
const contentSchedulePageSize = 20;

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function formatCellValue(update: ContentReviewCellUpdate) {
    if (typeof update.value === "boolean") return update.value ? "TRUE" : "FALSE";
    return update.value;
}

function scheduleSortKey(item: ContentReviewLibraryItem) {
    const date = item.post_date?.trim();
    const time = item.post_time?.trim();
    if (!date) return `9999-12-31 ${time || "99:99"} ${item.content_id}`;
    return `${date} ${time || "99:99"} ${item.content_id}`;
}

function formatSchedule(item: ContentReviewLibraryItem) {
    const date = item.post_date?.trim();
    const time = item.post_time?.trim();
    if (date && time) return `${date} · ${time}`;
    if (date) return date;
    if (time) return time;
    return "-";
}

function formatSavedAt(value: string | undefined) {
    return value?.trim() || "-";
}

function contentReviewStatus(item: ContentReviewLibraryItem): ContentReviewStatus {
    return item.review_status || "pending_review";
}

function contentReviewStatusLabel(status: ContentReviewStatus) {
    return contentReviewStatusOptions.find((option) => option.value === status)?.label ?? status;
}

function contentReviewStatusTone(status: ContentReviewStatus) {
    if (status === "approved") return "success";
    if (status === "needs_changes") return "warning";
    return "neutral";
}

function contentScheduleSearchText(item: ContentReviewLibraryItem) {
    return [
        item.content_id,
        item.post_date,
        item.post_time,
        item.target_group_name,
        item.target_group_link,
        item.target_audience_note,
        item.generated_content,
        item.source_post_excerpt,
        item.source_sheet_row_number,
        item.review_note,
        contentReviewStatusLabel(contentReviewStatus(item)),
        contentReviewStatus(item),
        item.saved_at,
        item.updated_at,
    ].filter(Boolean).join(" ").toLowerCase();
}

function contentReviewNoteRows(item: ContentReviewLibraryItem) {
    return [
        item.review_note?.trim() ? { label: "Ghi chú", value: item.review_note.trim() } : undefined,
        item.target_audience_note?.trim()
            ? { label: "Audience", value: item.target_audience_note.trim() }
            : undefined,
        item.source_post_excerpt?.trim() ? { label: "Nguồn", value: item.source_post_excerpt.trim() } : undefined,
        typeof item.source_sheet_row_number === "number"
            ? { label: "Sheet row", value: `Sheet row ${item.source_sheet_row_number}` }
            : undefined,
    ].filter((row): row is { label: string; value: string } => Boolean(row));
}

function emptyContentReviewStatusCounts(): Record<ContentReviewStatus, number> {
    return {
        pending_review: 0,
        approved: 0,
        needs_changes: 0,
    };
}

function contentScheduleDaySummaries(items: ContentReviewLibraryItem[]) {
    const summaries = new Map<
        string,
        {
            date: string;
            total: number;
            missingTime: number;
            missingTarget: number;
            times: string[];
            statusCounts: Record<ContentReviewStatus, number>;
        }
    >();

    for (const item of items) {
        const date = item.post_date?.trim() ?? "";
        const time = item.post_time?.trim() || "chưa có giờ";
        const summary = summaries.get(date) ?? {
            date,
            total: 0,
            missingTime: 0,
            missingTarget: 0,
            times: [],
            statusCounts: emptyContentReviewStatusCounts(),
        };

        summary.total += 1;
        if (!item.post_time?.trim()) summary.missingTime += 1;
        if (!item.target_group_name?.trim() && !item.target_group_link?.trim()) summary.missingTarget += 1;
        if (!summary.times.includes(time)) summary.times.push(time);
        summary.statusCounts[contentReviewStatus(item)] += 1;
        summaries.set(date, summary);
    }

    return Array.from(summaries.values());
}

function parseLines(value: string) {
    return value.split(/\r?\n|,/).map((line) => line.trim()).filter(Boolean);
}

function groupOwner(group: InviteSourceGroup) {
    return group.source_account || group.owner_account || "Chưa có account";
}

function accountOptionLabel(account: Phase1Account) {
    return [account.display_name, account.account_id, account.role, account.status].filter(Boolean).join(" - ");
}

function normalizeGroupLink(value: string | undefined) {
    return value?.trim().replace(/\/+$/, "").toLowerCase() || "";
}

function normalizeGroupName(value: string | undefined) {
    return value?.trim().replace(/\s+/g, " ").toLowerCase() || "";
}

function findSinglePostGroupMatch(item: ContentReviewLibraryItem, groups: InviteSourceGroup[]) {
    const targetLink = normalizeGroupLink(item.target_group_link);
    if (targetLink) {
        const linkMatches = groups.filter((group) => normalizeGroupLink(group.source_group_link) === targetLink);
        if (linkMatches.length === 1) return linkMatches[0];
    }

    const targetName = normalizeGroupName(item.target_group_name);
    if (targetName) {
        const nameMatches = groups.filter((group) => normalizeGroupName(group.source_group_name) === targetName);
        if (nameMatches.length === 1) return nameMatches[0];
    }

    return undefined;
}

function workbookText(row: Record<string, unknown> | undefined, keys: string[]) {
    if (!row) return "";
    for (const key of keys) {
        const value = row[key];
        if (value !== undefined && value !== null && String(value).trim()) return String(value).trim();
    }
    return "";
}

function workbookGroups(plan: TemplateWorkbookPlan | undefined) {
    return Array.isArray(plan?.groups) ? plan.groups : [];
}

function workbookScheduleTabs(plan: TemplateWorkbookPlan | undefined) {
    return Array.isArray(plan?.schedule_tabs) ? plan.schedule_tabs : [];
}

function workbookScheduleRowsForGroup(plan: TemplateWorkbookPlan | undefined, group: TemplateWorkbookGroup | undefined) {
    if (!group) return [];
    const tabName = group.schedule_tab?.trim();
    if (!tabName) return [];
    const tab = workbookScheduleTabs(plan).find((item) => item.title === tabName || item.key === tabName);
    return tab?.rows ?? [];
}

function workbookScheduleValue(row: TemplateWorkbookScheduleRow, index: number) {
    const tab = workbookText(row, ["schedule_tab", "schedule_key"]) || "schedule";
    return `${tab}::${String(row.schedule_row_index ?? index + 1)}`;
}

function workbookScheduleLabel(row: TemplateWorkbookScheduleRow, index: number) {
    const day = workbookText(row, ["Ngày", "Ngay"]);
    const week = workbookText(row, ["Tuần", "Tuan"]);
    const time = workbookText(row, ["Khung giờ", "Khung gio"]);
    const templateId = workbookText(row, ["template_id", "Template ID"]);
    const topic = workbookText(row, ["Chủ đề cụ thể", "Chu de cu the"]);
    const parts = [day, week, time, templateId, topic].filter(Boolean);
    return parts.length ? parts.join(" · ") : `Dòng lịch ${index + 1}`;
}

function templateVariableText(value: unknown) {
    if (value === undefined || value === null) return undefined;
    if (typeof value === "string") return value;
    if (typeof value === "number" || typeof value === "boolean") return String(value);
    return undefined;
}

function templateVariablesFromRecord(value: unknown) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const variables: Record<string, string> = {};
    for (const [key, rawValue] of Object.entries(value)) {
        const text = templateVariableText(rawValue);
        if (text !== undefined) variables[key] = text;
    }
    return variables;
}

function workbookTemplateVariables(
    group: TemplateWorkbookGroup,
    schedule: TemplateWorkbookScheduleRow,
    appMatch: { source_group_id?: string; source_group_name?: string; source_link?: string } | undefined,
) {
    const variables: Record<string, string> = {
        ...templateVariablesFromRecord(group.variables),
        ...templateVariablesFromRecord(group.overview),
        ...templateVariablesFromRecord(group.detailed_plan),
        ...templateVariablesFromRecord(schedule),
        workbook_group_id: group.workbook_group_id,
        workbook_group_name: group.group_name ?? "",
        group_name: group.group_name ?? "",
        source_group_name: group.group_name ?? "",
        group_link: group.group_link ?? "",
        source_link: group.group_link ?? "",
        group_type: group.fixed_group_name ?? "",
        fixed_group_name: group.fixed_group_name ?? "",
        schedule_tab: group.schedule_tab ?? schedule.schedule_tab ?? "",
        form_message: schedule.form_message ?? "",
        poster_prompt: schedule.poster_prompt ?? "",
        "Nhóm Zalo final": group.group_name ?? "",
        "TÊN NHÓM ZALO final": group.group_name ?? "",
        "LINK NHÓM ZALO": group.group_link ?? "",
        "Tab lịch chi tiết": group.schedule_tab ?? schedule.schedule_tab ?? "",
        "Form mẫu tin nhắn": schedule.form_message ?? "",
        "Prompt generate ảnh poster": schedule.poster_prompt ?? "",
    };

    if (appMatch?.source_group_id) {
        variables.group_id = appMatch.source_group_id;
        variables.source_group_id = appMatch.source_group_id;
        variables.app_source_group_id = appMatch.source_group_id;
        variables.app_source_group_name = appMatch.source_group_name ?? "";
        variables.app_source_link = appMatch.source_link ?? "";
    }

    return variables;
}

function sourceGroupTemplateVariables(groupId: string, groups: InviteSourceGroup[]) {
    const group = groups.find((item) => item.source_group_id === groupId);
    const sourceLink = group?.source_group_link ?? (group as { source_link?: string } | undefined)?.source_link ?? "";
    return {
        group_id: groupId,
        source_group_id: groupId,
        group_name: group?.source_group_name ?? groupId,
        source_group_name: group?.source_group_name ?? "",
        source_link: sourceLink,
        source_account: groupOwner(group ?? ({ source_group_id: groupId } as InviteSourceGroup)),
        owner_account: groupOwner(group ?? ({ source_group_id: groupId } as InviteSourceGroup)),
        canonical_cluster: group?.canonical_cluster ?? "",
        classification: (group as { classification?: string } | undefined)?.classification ?? "",
        priority: group?.priority ?? "",
        recommended_target_group: (group as { recommended_target_group?: string } | undefined)?.recommended_target_group ?? "",
        matched_target_group_id: group?.matched_target_group_id ?? "",
        member_count: group?.member_count !== undefined ? String(group.member_count) : "",
        conversion_score: group?.conversion_score !== undefined ? String(group.conversion_score) : "",
        access_status: (group as { access_status?: string } | undefined)?.access_status ?? "",
        status: group?.status ?? "",
    };
}

function postTemplateVariablesForGroup(
    groupId: string,
    groups: InviteSourceGroup[],
    variablesByGroup: Record<string, Record<string, string>>,
    templateRows: Record<string, string>[],
    matchColumn: string,
) {
    const group = groups.find((item) => item.source_group_id === groupId);
    return {
        ...sourceGroupTemplateVariables(groupId, groups),
        ...(variablesByGroup[groupId] ?? {}),
        ...(findTemplateRowForGroup(
            { groupId, groupName: group?.source_group_name },
            templateRows,
            matchColumn,
        ) ?? {}),
    };
}

function renderTemplateWithVariables(message: string, variables: Record<string, string>) {
    return message.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (_match, rawKey: string) =>
        templateVariableLookup(variables, String(rawKey ?? "").trim()) ?? "",
    );
}

function tsvCell(value: unknown) {
    const text = value === undefined || value === null ? "" : String(value);
    return /[\t\r\n"]/.test(text) ? `"${text.replace(/"/g, "\"\"")}"` : text;
}

function templateRowsToTsv(headers: string[], rows: Record<string, string>[]) {
    const orderedHeaders = headers.length
        ? headers
        : Array.from(rows.reduce((set, row) => {
            Object.keys(row).forEach((key) => set.add(key));
            return set;
        }, new Set<string>()));
    if (!orderedHeaders.length) return "";
    return [
        orderedHeaders.map(tsvCell).join("\t"),
        ...rows.map((row) => orderedHeaders.map((header) => tsvCell(row[header] ?? "")).join("\t")),
    ].join("\n");
}

function postQueueFiltersFromActions(actions: ActionQueueItem[], fallbackCampaignId: string): QueueWorkbenchFilters {
    const action = actions.find((item) => item.type === "post_group") ?? actions[0];
    const campaignId = action?.campaign_id || fallbackCampaignId;

    return {
        ...(campaignId ? { campaignId } : {}),
        type: "post_group",
        status: action?.status || "queued",
    };
}

const defaultContentReviewRows = `${CONTENT_REVIEW_REQUIRED_HEADERS.join("\t")}\n`;
const defaultPostTemplateRows = "Nhóm Zalo final\tCTA/chuyển đổi\n";

export function PostWorkbench({ onOpenQueueReview }: PostWorkbenchProps) {
    const [sheetUrl, setSheetUrl] = useState("");
    const [message, setMessage] = useState("Load workbook trước khi queue bài đăng.");
    const [draft, setDraft] = useState("[DEAL HÔM NAY] {{tên sản phẩm}} - giá {{giá deal}}");
    const [workbookPlan, setWorkbookPlan] = useState<TemplateWorkbookPlan | undefined>();
    const [workbookBusy, setWorkbookBusy] = useState(false);
    const [selectedWorkbookGroupId, setSelectedWorkbookGroupId] = useState("");
    const [selectedWorkbookScheduleValue, setSelectedWorkbookScheduleValue] = useState("");
    const [postGroups, setPostGroups] = useState<InviteSourceGroup[]>([]);
    const [postGroupSearch, setPostGroupSearch] = useState("");
    const [selectedPostGroupIds, setSelectedPostGroupIds] = useState<string[]>([]);
    const [accountSuggestions, setAccountSuggestions] = useState<Phase1Account[]>([]);
    const [accountListMessage, setAccountListMessage] = useState("Đang tải account...");
    const [postAccountId, setPostAccountId] = useState("");
    const [postCampaignId, setPostCampaignId] = useState("");
    const [postMessage, setPostMessage] = useState("");
    const [postAttachmentsText, setPostAttachmentsText] = useState("");
    const [postTemplateVariablesByGroup, setPostTemplateVariablesByGroup] = useState<Record<string, Record<string, string>>>({});
    const [postTemplateRowsText, setPostTemplateRowsText] = useState(defaultPostTemplateRows);
    const [postTemplateMatchColumn, setPostTemplateMatchColumn] = useState("Nhóm Zalo final");
    const [postTemplateSheetUrl, setPostTemplateSheetUrl] = useState("");
    const [postTemplateRowLimit, setPostTemplateRowLimit] = useState(1000);
    const [postTemplateSheetBusy, setPostTemplateSheetBusy] = useState(false);
    const [postTemplateSheetMessage, setPostTemplateSheetMessage] = useState("Paste dữ liệu hoặc nạp từ Sheet public.");
    const [postQueueMessage, setPostQueueMessage] = useState("Tải nhóm trước khi tạo hàng đợi đăng bài.");
    const [postQueueBusy, setPostQueueBusy] = useState(false);
    const [lastPostQueueFilters, setLastPostQueueFilters] = useState<QueueWorkbenchFilters | undefined>();
    const [contentRowsText, setContentRowsText] = useState(defaultContentReviewRows);
    const [contentReviewMessage, setContentReviewMessage] = useState("Paste rows copied from Google Sheet.");
    const [contentReviewResult, setContentReviewResult] = useState<ContentReviewBatchResult | undefined>();
    const [contentLibrary, setContentLibrary] = useState<ContentReviewLibraryItem[]>([]);
    const [contentLibraryLoaded, setContentLibraryLoaded] = useState(false);
    const [contentLibraryEditId, setContentLibraryEditId] = useState("");
    const [contentLibraryEditDraft, setContentLibraryEditDraft] = useState<ContentReviewLibraryUpdate>({});
    const [writeBack, setWriteBack] = useState(false);
    const [webhookUrl, setWebhookUrl] = useState("");
    const [spreadsheetId, setSpreadsheetId] = useState("");
    const [sheetName, setSheetName] = useState("Content Review");
    const [contentScheduleDate, setContentScheduleDate] = useState("");
    const [contentScheduleStatus, setContentScheduleStatus] = useState("");
    const [contentScheduleSearch, setContentScheduleSearch] = useState("");
    const [contentScheduleVisibleCount, setContentScheduleVisibleCount] = useState(contentSchedulePageSize);
    const [contentReviewBusy, setContentReviewBusy] = useState<
        "generate" | "finalize" | "library" | "library-save" | undefined
    >();

    const draftUnresolved = unresolvedTemplateTokens(draft);
    const parsedPostTemplateRows = useMemo(() => parseTemplateRowsText(postTemplateRowsText), [postTemplateRowsText]);
    const parsedContentRows = useMemo(() => parseContentReviewRowsFromText(contentRowsText), [contentRowsText]);
    const contentSummary = useMemo(() => summarizeContentReviewRows(parsedContentRows.rows), [parsedContentRows.rows]);
    const contentReviewSchedule = useMemo(
        () => [...contentLibrary].sort((left, right) => scheduleSortKey(left).localeCompare(scheduleSortKey(right))),
        [contentLibrary],
    );
    const contentScheduleDays = useMemo(
        () => contentScheduleDaySummaries(contentReviewSchedule),
        [contentReviewSchedule],
    );
    const filteredContentReviewSchedule = useMemo(() => {
        const date = contentScheduleDate.trim();
        const status = contentScheduleStatus.trim();
        const search = contentScheduleSearch.trim().toLowerCase();
        return contentReviewSchedule.filter((item) => {
            if (date && item.post_date?.trim() !== date) return false;
            if (status && contentReviewStatus(item) !== status) return false;
            if (search && !contentScheduleSearchText(item).includes(search)) return false;
            return true;
        });
    }, [contentReviewSchedule, contentScheduleDate, contentScheduleSearch, contentScheduleStatus]);
    const visibleContentReviewSchedule = useMemo(
        () => filteredContentReviewSchedule.slice(0, contentScheduleVisibleCount),
        [contentScheduleVisibleCount, filteredContentReviewSchedule],
    );
    const hasMoreContentReviewSchedule = visibleContentReviewSchedule.length < filteredContentReviewSchedule.length;
    const editingContentItem = useMemo(
        () => contentReviewSchedule.find((item) => item.content_id === contentLibraryEditId),
        [contentLibraryEditId, contentReviewSchedule],
    );
    const workbookGroupOptions = useMemo(() => workbookGroups(workbookPlan), [workbookPlan]);
    const selectedWorkbookGroup = useMemo(
        () =>
            workbookGroupOptions.find((group) => group.workbook_group_id === selectedWorkbookGroupId) ??
            workbookGroupOptions[0],
        [selectedWorkbookGroupId, workbookGroupOptions],
    );
    const workbookScheduleRows = useMemo(
        () => workbookScheduleRowsForGroup(workbookPlan, selectedWorkbookGroup),
        [selectedWorkbookGroup, workbookPlan],
    );
    const selectedWorkbookSchedule = useMemo(
        () =>
            workbookScheduleRows.find((row, index) => workbookScheduleValue(row, index) === selectedWorkbookScheduleValue) ??
            workbookScheduleRows[0],
        [selectedWorkbookScheduleValue, workbookScheduleRows],
    );
    const filteredPostGroups = useMemo(
        () => filterSourceGroups(postGroups, { search: postGroupSearch }),
        [postGroupSearch, postGroups],
    );
    const postTemplatePreview = useMemo(() => {
        const postText = postMessage.trim();
        if (!postText) return [];
        const groupIds = selectedPostGroupIds.length
            ? selectedPostGroupIds
            : filteredPostGroups.slice(0, 3).map((group) => group.source_group_id);
        return groupIds.slice(0, 5).map((groupId) => {
            const variables = postTemplateVariablesForGroup(
                groupId,
                postGroups,
                postTemplateVariablesByGroup,
                parsedPostTemplateRows.rows,
                postTemplateMatchColumn,
            );
            return {
                groupId,
                label: variables.source_group_name || groupId,
                unresolved: unresolvedTemplateTokens(postText, variables),
                rendered: renderTemplateWithVariables(postText, variables),
            };
        });
    }, [
        filteredPostGroups,
        parsedPostTemplateRows.rows,
        postGroups,
        postMessage,
        postTemplateMatchColumn,
        postTemplateVariablesByGroup,
        selectedPostGroupIds,
    ]);

    async function loadPostGroups(successMessage?: string) {
        try {
            const groups = await campaignApi.sourceGroups();
            const nextGroups = Array.isArray(groups) ? groups : [];
            setPostGroups(nextGroups);
            const groupIds = new Set(nextGroups.map((group) => group.source_group_id));
            setSelectedPostGroupIds((current) => current.filter((groupId) => groupIds.has(groupId)));
            setPostQueueMessage(successMessage ?? `Đã tải ${nextGroups.length} nhóm có thể queue đăng bài.`);
        } catch (error) {
            setPostQueueMessage(errorMessage(error));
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
        void loadPostGroups();
        void loadAccounts();
        void loadContentReviewLibrary();
    }, []);

    useEffect(() => {
        setContentScheduleVisibleCount(contentSchedulePageSize);
    }, [contentLibrary, contentScheduleDate, contentScheduleSearch, contentScheduleStatus]);

    function togglePostGroup(groupId: string, checked: boolean) {
        setSelectedPostGroupIds((current) => {
            if (!checked) return current.filter((item) => item !== groupId);
            if (current.includes(groupId)) return current;
            return [...current, groupId];
        });
    }

    async function enqueuePostGroupActions() {
        const accountId = postAccountId.trim();
        const postText = postMessage.trim();
        const attachments = parseLines(postAttachmentsText);
        if (!accountId) {
            setPostQueueMessage("Nhập tài khoản đăng trước khi tạo hàng đợi.");
            return;
        }
        if (!selectedPostGroupIds.length) {
            setPostQueueMessage("Chọn ít nhất một nhóm để tạo hàng đợi đăng bài.");
            return;
        }
        if (!postText && !attachments.length) {
            setPostQueueMessage("Nhập nội dung đăng hoặc attachment path.");
            return;
        }

        const unresolvedByGroup = postText
            ? selectedPostGroupIds
                .map((groupId) => {
                    const variables = postTemplateVariablesForGroup(
                        groupId,
                        postGroups,
                        postTemplateVariablesByGroup,
                        parsedPostTemplateRows.rows,
                        postTemplateMatchColumn,
                    );
                    const unresolved = unresolvedTemplateTokens(postText, variables);
                    return {
                        groupId,
                        label: variables.source_group_name || groupId,
                        unresolved,
                    };
                })
                .filter((item) => item.unresolved.length)
            : [];
        if (unresolvedByGroup.length) {
            const detail = unresolvedByGroup
                .slice(0, 4)
                .map((item) => `${item.label}: ${item.unresolved.map((key) => `{{${key}}}`).join(" ")}`)
                .join("\n");
            setPostQueueMessage(`Còn placeholder chưa có dữ liệu:\n${detail}`);
            return;
        }

        setPostQueueBusy(true);
        let created = 0;
        const errors: string[] = [];
        const createdActions: ActionQueueItem[] = [];
        const campaignId = postCampaignId.trim();
        try {
            for (const groupId of selectedPostGroupIds) {
                try {
                    const templateVariables = postTemplateVariablesForGroup(
                        groupId,
                        postGroups,
                        postTemplateVariablesByGroup,
                        parsedPostTemplateRows.rows,
                        postTemplateMatchColumn,
                    );
                    const action = await campaignApi.createAction({
                        type: "post_group",
                        account_id: accountId,
                        target_type: "group",
                        target_id: groupId,
                        campaign_id: campaignId || undefined,
                        payload: {
                            message: postText,
                            attachments,
                            ...(postText && unresolvedTemplateTokens(postText).length
                                ? { template_variables: templateVariables }
                                : {}),
                        },
                    });
                    createdActions.push(action);
                    created += 1;
                } catch (error) {
                    if (errors.length < 3) errors.push(`${groupId}: ${errorMessage(error)}`);
                }
            }
            const suffix = errors.length ? ` Lỗi ${errors.length}: ${errors.join(" | ")}` : "";
            setLastPostQueueFilters(
                createdActions.length ? postQueueFiltersFromActions(createdActions, campaignId) : undefined,
            );
            setPostQueueMessage(`Đã tạo ${created} job đăng bài chờ duyệt.${suffix}`);
        } finally {
            setPostQueueBusy(false);
        }
    }

    async function loadPostTemplateSheetRows() {
        const url = postTemplateSheetUrl.trim();
        if (!url) {
            setPostTemplateSheetMessage("Nhập link Google Sheet hoặc CSV public.");
            return;
        }

        setPostTemplateSheetBusy(true);
        setPostTemplateSheetMessage("Đang nạp placeholder từ URL...");
        try {
            const result = await campaignApi.templateSheetRows({
                spreadsheet_url: url,
                limit: postTemplateRowLimit,
            });
            const headers = Array.isArray(result.headers) ? result.headers : [];
            const rows = Array.isArray(result.rows) ? result.rows : [];
            setPostTemplateRowsText(templateRowsToTsv(headers, rows));
            setPostTemplateSheetMessage(
                `Đã nạp ${result.returned_rows ?? rows.length}/${result.total_rows ?? rows.length} dòng placeholder từ ${result.source ?? "sheet"}.`,
            );
        } catch (error) {
            setPostTemplateSheetMessage(
                `Nạp sheet lỗi: ${errorMessage(error)}. Nếu sheet chưa public, hãy copy vùng dữ liệu rồi paste CSV/TSV vào ô bên dưới.`,
            );
        } finally {
            setPostTemplateSheetBusy(false);
        }
    }

    async function loadWorkbook() {
        if (!sheetUrl.trim()) {
            setMessage("Nhập Google Sheet URL hoặc public CSV URL.");
            return;
        }
        setWorkbookBusy(true);
        try {
            const result = await campaignApi.templateWorkbookPlan({ url: sheetUrl.trim() });
            const groups = workbookGroups(result);
            const firstGroup = groups[0];
            const firstRows = workbookScheduleRowsForGroup(result, firstGroup);
            setWorkbookPlan(result);
            setSelectedWorkbookGroupId(firstGroup?.workbook_group_id ?? "");
            setSelectedWorkbookScheduleValue(firstRows[0] ? workbookScheduleValue(firstRows[0], 0) : "");
            setMessage(
                `Đã nạp ${result.stats?.group_count ?? groups.length} nhóm, ${result.stats?.schedule_row_count ?? 0} dòng lịch.`,
            );
        } catch (error) {
            setWorkbookPlan(undefined);
            setMessage(errorMessage(error));
        } finally {
            setWorkbookBusy(false);
        }
    }

    function selectWorkbookGroup(groupId: string) {
        const group = workbookGroupOptions.find((item) => item.workbook_group_id === groupId);
        const rows = workbookScheduleRowsForGroup(workbookPlan, group);
        setSelectedWorkbookGroupId(groupId);
        setSelectedWorkbookScheduleValue(rows[0] ? workbookScheduleValue(rows[0], 0) : "");
    }

    function applyWorkbookSchedule() {
        const group = selectedWorkbookGroup;
        const schedule = selectedWorkbookSchedule;
        if (!group) {
            setPostQueueMessage("Nạp workbook và chọn nhóm trước khi áp dòng lịch.");
            return;
        }
        if (!schedule) {
            setPostQueueMessage("Nhóm workbook này chưa có dòng lịch.");
            return;
        }

        const nextMessage = workbookText(schedule, ["form_message", "Form mẫu tin nhắn", "template_catalog_message"]);
        if (!nextMessage) {
            setPostQueueMessage("Dòng lịch workbook chưa có nội dung bài đăng.");
            return;
        }

        const matchedIds = (group.matched_app_groups ?? [])
            .map((item) => item.source_group_id?.trim())
            .filter((item): item is string => Boolean(item));
        setPostMessage(nextMessage);
        setPostCampaignId((current) => current.trim() || group.workbook_group_id);
        if (group.group_name?.trim()) setPostGroupSearch(group.group_name.trim());
        if (matchedIds.length) {
            setSelectedPostGroupIds((current) => Array.from(new Set([...current, ...matchedIds])));
            setPostTemplateVariablesByGroup((current) => {
                const next = { ...current };
                for (const match of group.matched_app_groups ?? []) {
                    if (!match.source_group_id) continue;
                    next[match.source_group_id] = workbookTemplateVariables(group, schedule, match);
                }
                return next;
            });
        }
        setPostQueueMessage(
            `Đã áp dòng lịch workbook cho ${group.group_name || group.workbook_group_id}.` +
                (matchedIds.length ? ` Đã chọn ${matchedIds.length} group app đã map.` : " Chưa có group app đã map."),
        );
    }

    function contentReviewRequest() {
        return {
            rows: parsedContentRows.rows,
            writeBack,
            sheet: writeBack
                ? {
                      webhookUrl: webhookUrl.trim(),
                      spreadsheetId: spreadsheetId.trim() || undefined,
                      sheetName: sheetName.trim() || undefined,
                  }
                : undefined,
        };
    }

    async function generateContentReview() {
        if (!parsedContentRows.rows.length) {
            setContentReviewMessage("Paste at least one Sheet data row before generating.");
            return;
        }
        if (writeBack && !webhookUrl.trim()) {
            setContentReviewMessage("Webhook URL is required when write-back is enabled.");
            return;
        }

        setContentReviewBusy("generate");
        try {
            const result = await campaignApi.generateContentReview(contentReviewRequest());
            setContentReviewResult(result);
            setContentReviewMessage(
                `Generated ${result.counts.generated}; skipped ${result.counts.skipped}; errors ${result.counts.errors}.`,
            );
        } catch (error) {
            setContentReviewMessage(errorMessage(error));
        } finally {
            setContentReviewBusy(undefined);
        }
    }

    async function finalizeContentReview() {
        if (!parsedContentRows.rows.length) {
            setContentReviewMessage("Paste approved Sheet rows before finalizing.");
            return;
        }
        if (writeBack && !webhookUrl.trim()) {
            setContentReviewMessage("Webhook URL is required when write-back is enabled.");
            return;
        }

        setContentReviewBusy("finalize");
        try {
            const result = await campaignApi.finalizeContentReview(contentReviewRequest());
            setContentReviewResult(result);
            setContentReviewMessage(
                `Saved ${result.counts.saved}; skipped ${result.counts.skipped}; errors ${result.counts.errors}.`,
            );
        } catch (error) {
            setContentReviewMessage(errorMessage(error));
        } finally {
            setContentReviewBusy(undefined);
        }
    }

    async function loadContentReviewLibrary() {
        setContentReviewBusy("library");
        try {
            const library = await campaignApi.contentReviewLibrary();
            const nextLibrary = Array.isArray(library) ? library : [];
            setContentLibrary(nextLibrary);
            setContentLibraryLoaded(true);
            setContentReviewMessage(
                `Loaded ${nextLibrary.length} saved content item${nextLibrary.length === 1 ? "" : "s"}.`,
            );
        } catch (error) {
            setContentReviewMessage(errorMessage(error));
        } finally {
            setContentReviewBusy(undefined);
        }
    }

    function startEditingContentItem(item: ContentReviewLibraryItem) {
        setContentLibraryEditId(item.content_id);
        setContentLibraryEditDraft({
            post_date: item.post_date ?? "",
            post_time: item.post_time ?? "",
            target_group_name: item.target_group_name ?? "",
            target_group_link: item.target_group_link ?? "",
            target_audience_note: item.target_audience_note ?? "",
            generated_content: item.generated_content ?? "",
            review_note: item.review_note ?? "",
            review_status: contentReviewStatus(item),
        });
    }

    function updateContentLibraryEditDraft<K extends keyof ContentReviewLibraryUpdate>(
        key: K,
        value: NonNullable<ContentReviewLibraryUpdate[K]>,
    ) {
        setContentLibraryEditDraft((current) => ({ ...current, [key]: value }));
    }

    function replaceContentLibraryItem(item: ContentReviewLibraryItem) {
        setContentLibrary((current) => current.map((existing) => (existing.content_id === item.content_id ? item : existing)));
        setContentLibraryEditDraft({
            post_date: item.post_date ?? "",
            post_time: item.post_time ?? "",
            target_group_name: item.target_group_name ?? "",
            target_group_link: item.target_group_link ?? "",
            target_audience_note: item.target_audience_note ?? "",
            generated_content: item.generated_content ?? "",
            review_note: item.review_note ?? "",
            review_status: contentReviewStatus(item),
        });
    }

    async function saveContentLibraryEdit() {
        if (!contentLibraryEditId) return;

        const body: ContentReviewLibraryUpdate = {
            post_date: contentLibraryEditDraft.post_date?.trim() ?? "",
            post_time: contentLibraryEditDraft.post_time?.trim() ?? "",
            target_group_name: contentLibraryEditDraft.target_group_name?.trim() ?? "",
            target_group_link: contentLibraryEditDraft.target_group_link?.trim() ?? "",
            target_audience_note: contentLibraryEditDraft.target_audience_note?.trim() ?? "",
            generated_content: contentLibraryEditDraft.generated_content?.trim() ?? "",
            review_note: contentLibraryEditDraft.review_note?.trim() ?? "",
            review_status: contentLibraryEditDraft.review_status ?? "pending_review",
        };

        if (!body.post_date || !body.post_time || !body.target_group_name || !body.generated_content) {
            setContentReviewMessage("Saved content needs date, time, target group, and content before saving.");
            return;
        }

        setContentReviewBusy("library-save");
        try {
            const saved = await campaignApi.updateContentReviewItem(contentLibraryEditId, body);
            replaceContentLibraryItem(saved);
            setContentReviewMessage(`Saved content updated: ${saved.content_id}.`);
        } catch (error) {
            setContentReviewMessage(errorMessage(error));
        } finally {
            setContentReviewBusy(undefined);
        }
    }

    async function updateContentReviewStatus(item: ContentReviewLibraryItem, reviewStatus: ContentReviewStatus) {
        setContentReviewBusy("library-save");
        try {
            const saved = await campaignApi.updateContentReviewItem(item.content_id, { review_status: reviewStatus });
            replaceContentLibraryItem(saved);
            setContentReviewMessage(`MKT review updated: ${saved.content_id} -> ${reviewStatus}.`);
        } catch (error) {
            setContentReviewMessage(errorMessage(error));
        } finally {
            setContentReviewBusy(undefined);
        }
    }

    async function copyContentReviewItem(item: ContentReviewLibraryItem) {
        const content = item.generated_content?.trim();
        if (!content) {
            setContentReviewMessage(`Nội dung ${item.content_id} đang trống.`);
            return;
        }
        if (!globalThis.navigator.clipboard?.writeText) {
            setContentReviewMessage("Clipboard không khả dụng trong trình duyệt hiện tại.");
            return;
        }

        try {
            await globalThis.navigator.clipboard.writeText(content);
            setContentReviewMessage(`Đã copy nội dung ${item.content_id}.`);
        } catch (error) {
            setContentReviewMessage(`Copy nội dung lỗi: ${errorMessage(error)}`);
        }
    }

    function applyContentToPostQueue(item: ContentReviewLibraryItem) {
        if (contentReviewStatus(item) !== "approved") {
            setPostQueueMessage(`MKT phải duyệt ${item.content_id} trước khi đưa vào queue đăng.`);
            return;
        }

        const content = item.generated_content?.trim();
        if (!content) {
            setPostQueueMessage("Nội dung đã lưu đang trống.");
            return;
        }

        const matchedGroup = findSinglePostGroupMatch(item, postGroups);
        const shouldSelectMatch = Boolean(matchedGroup) && selectedPostGroupIds.length === 0;
        setPostMessage(content);
        setPostCampaignId((current) => (current.trim() ? current : item.content_id));
        if (matchedGroup) {
            setPostGroupSearch(matchedGroup.source_group_name || matchedGroup.source_group_id);
        } else if (item.target_group_name?.trim()) {
            setPostGroupSearch(item.target_group_name.trim());
        }
        if (shouldSelectMatch && matchedGroup) {
            setSelectedPostGroupIds([matchedGroup.source_group_id]);
        }

        const matchMessage =
            shouldSelectMatch && matchedGroup
                ? ` Đã chọn nhóm ${matchedGroup.source_group_name || matchedGroup.source_group_id}.`
                : " Chọn nhóm đăng trước khi tạo hàng đợi.";
        setPostQueueMessage(`Đã đưa ${item.content_id} vào nội dung đăng nhóm.${matchMessage}`);
    }

    return (
        <section className="workbench-grid post-workbench-grid">
            <Panel title="Đăng bài" description="Workbook -> schedule row -> rendered preview -> queue post.">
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
                    <div className="post-template-data-block">
                        <header>
                            <h3>Dữ liệu placeholder</h3>
                            <Badge tone={parsedPostTemplateRows.rows.length ? "info" : "neutral"}>
                                {parsedPostTemplateRows.rows.length} dòng
                            </Badge>
                        </header>
                        <div className="post-queue-grid">
                            <label>
                                Placeholder Sheet URL
                                <input
                                    value={postTemplateSheetUrl}
                                    onChange={(event) => setPostTemplateSheetUrl(event.target.value)}
                                    placeholder="https://docs.google.com/spreadsheets/d/demo/edit#gid=0"
                                />
                            </label>
                            <label>
                                Placeholder row limit
                                <input
                                    type="number"
                                    min={1}
                                    max={5000}
                                    value={postTemplateRowLimit}
                                    onChange={(event) => {
                                        const value = Number(event.target.value);
                                        setPostTemplateRowLimit(
                                            Number.isFinite(value) ? Math.max(1, Math.min(5000, value)) : 1000,
                                        );
                                    }}
                                />
                            </label>
                        </div>
                        <div className="button-row">
                            <Button
                                icon={<RefreshCcw size={16} />}
                                onClick={loadPostTemplateSheetRows}
                                disabled={postTemplateSheetBusy}
                            >
                                Nạp placeholder từ URL
                            </Button>
                        </div>
                        <p className="muted-text">{postTemplateSheetMessage}</p>
                        <label>
                            Cột match placeholder
                            <input
                                value={postTemplateMatchColumn}
                                onChange={(event) => setPostTemplateMatchColumn(event.target.value)}
                                placeholder="Nhóm Zalo final"
                            />
                        </label>
                        <label>
                            Dữ liệu placeholder CSV/TSV/JSON
                            <textarea
                                value={postTemplateRowsText}
                                onChange={(event) => setPostTemplateRowsText(event.target.value)}
                                rows={5}
                                spellCheck={false}
                                placeholder={"Nhóm Zalo final\tCTA/chuyển đổi\nNhom An Lanh\tĐặt deal hôm nay"}
                            />
                        </label>
                        {parsedPostTemplateRows.error ? (
                            <div className="validation-danger">Dữ liệu placeholder lỗi: {parsedPostTemplateRows.error}</div>
                        ) : (
                            <p className="muted-text">
                                Đang dùng {parsedPostTemplateRows.rows.length} dòng placeholder đã paste.
                            </p>
                        )}
                    </div>
                    <Button variant="primary" onClick={loadWorkbook} disabled={workbookBusy}>
                        Load workbook
                    </Button>
                    {workbookPlan ? (
                        <div className="post-workbook-block">
                            <header>
                                <h3>Workbook Zalo</h3>
                                <Badge tone={workbookPlan.stats?.executable_group_count ? "success" : "warning"}>
                                    {workbookPlan.stats?.executable_group_count ?? 0} nhóm đã map
                                </Badge>
                            </header>
                            <p className="muted-text">
                                Đã nạp {workbookPlan.stats?.group_count ?? workbookGroupOptions.length} nhóm,{" "}
                                {workbookPlan.stats?.schedule_row_count ?? 0} dòng lịch,{" "}
                                {workbookPlan.stats?.template_count ?? 0} template.
                            </p>
                            {workbookPlan.warnings?.length ? (
                                <div className="validation-warning">{workbookPlan.warnings.slice(0, 2).join(" ")}</div>
                            ) : null}
                            <div className="post-queue-grid">
                                <label>
                                    Nhóm workbook
                                    <select
                                        value={selectedWorkbookGroup?.workbook_group_id ?? ""}
                                        onChange={(event) => selectWorkbookGroup(event.target.value)}
                                    >
                                        {workbookGroupOptions.map((group) => (
                                            <option key={group.workbook_group_id} value={group.workbook_group_id}>
                                                {(group.matched_app_groups?.length ? "[OK] " : "[chưa map] ") +
                                                    (group.group_name || group.workbook_group_id) +
                                                    (group.schedule_tab ? ` · ${group.schedule_tab}` : "")}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label>
                                    Dòng lịch workbook
                                    <select
                                        value={
                                            selectedWorkbookSchedule
                                                ? workbookScheduleValue(
                                                      selectedWorkbookSchedule,
                                                      workbookScheduleRows.indexOf(selectedWorkbookSchedule),
                                                  )
                                                : ""
                                        }
                                        onChange={(event) => setSelectedWorkbookScheduleValue(event.target.value)}
                                    >
                                        {workbookScheduleRows.length ? (
                                            workbookScheduleRows.slice(0, 1000).map((row, index) => (
                                                <option key={workbookScheduleValue(row, index)} value={workbookScheduleValue(row, index)}>
                                                    {workbookScheduleLabel(row, index)}
                                                </option>
                                            ))
                                        ) : (
                                            <option value="">Chưa có dòng lịch cho nhóm này</option>
                                        )}
                                    </select>
                                </label>
                            </div>
                            <div className="button-row post-workbook-actions">
                                <Button icon={<ListPlus size={16} />} onClick={applyWorkbookSchedule}>
                                    Áp dòng lịch vào composer
                                </Button>
                            </div>
                            {selectedWorkbookGroup ? (
                                <p className="muted-text">
                                    Đang chọn {selectedWorkbookGroup.group_name || selectedWorkbookGroup.workbook_group_id}
                                    {selectedWorkbookGroup.frequency ? ` · ${selectedWorkbookGroup.frequency}` : ""}
                                    {selectedWorkbookGroup.matched_app_groups?.length
                                        ? ` · group app: ${selectedWorkbookGroup.matched_app_groups
                                              .map((item) => item.source_group_id || item.source_group_name)
                                              .filter(Boolean)
                                              .join(", ")}`
                                        : " · chưa thấy group app đã map"}
                                </p>
                            ) : null}
                        </div>
                    ) : null}
                    <div className="post-queue-block">
                        <header>
                            <h3>Queue đăng nhóm</h3>
                            <Badge tone={selectedPostGroupIds.length ? "info" : "neutral"}>
                                {selectedPostGroupIds.length} nhóm đã chọn
                            </Badge>
                        </header>
                        <div className="post-queue-grid">
                            <label>
                                Tài khoản đăng
                                <input
                                    list="campaign-account-options"
                                    value={postAccountId}
                                    onChange={(event) => setPostAccountId(event.target.value)}
                                    placeholder="bot_1"
                                />
                            </label>
                            <label>
                                Campaign đăng bài
                                <input
                                    value={postCampaignId}
                                    onChange={(event) => {
                                        setPostCampaignId(event.target.value);
                                        setLastPostQueueFilters(undefined);
                                    }}
                                    placeholder="post_health_june"
                                />
                            </label>
                        </div>
                        <Badge tone={accountSuggestions.length ? "success" : "neutral"}>{accountListMessage}</Badge>
                        <label>
                            Tìm nhóm đăng
                            <input
                                value={postGroupSearch}
                                onChange={(event) => setPostGroupSearch(event.target.value)}
                                placeholder="Tìm tên nhóm, ID, account"
                            />
                        </label>
                        <div className="post-group-picker" aria-label="Nhóm đăng bài">
                            {filteredPostGroups.slice(0, 80).map((group) => (
                                <label key={group.source_group_id} className="post-group-item">
                                    <input
                                        type="checkbox"
                                        checked={selectedPostGroupIds.includes(group.source_group_id)}
                                        onChange={(event) => togglePostGroup(group.source_group_id, event.target.checked)}
                                        aria-label={`Chọn nhóm ${group.source_group_id}`}
                                    />
                                    <span className="post-group-item-body">
                                        <strong>{group.source_group_name || group.source_group_id}</strong>
                                        <span>
                                            {group.source_group_id} · {groupOwner(group)}
                                        </span>
                                    </span>
                                </label>
                            ))}
                            {!filteredPostGroups.length ? (
                                <p className="muted-text">Chưa có nhóm phù hợp. Thêm nhóm ở mục Nguồn nhóm trước.</p>
                            ) : null}
                        </div>
                        <label>
                            Nội dung đăng nhóm
                            <textarea
                                value={postMessage}
                                onChange={(event) => setPostMessage(event.target.value)}
                                rows={5}
                                placeholder="Nội dung sẽ được đưa vào action post_group."
                            />
                        </label>
                        <label>
                            Attachment paths
                            <textarea
                                value={postAttachmentsText}
                                onChange={(event) => setPostAttachmentsText(event.target.value)}
                                rows={3}
                                placeholder="D:/assets/post.png"
                            />
                        </label>
                        <div className="button-row post-queue-actions">
                            <Button
                                icon={<RefreshCcw size={16} />}
                                onClick={() => void loadPostGroups()}
                                disabled={postQueueBusy}
                            >
                                Tải nhóm
                            </Button>
                            <Button
                                variant="primary"
                                icon={<ListPlus size={16} />}
                                onClick={() => void enqueuePostGroupActions()}
                                disabled={postQueueBusy}
                            >
                                Tạo hàng đợi chờ duyệt
                            </Button>
                            {onOpenQueueReview && lastPostQueueFilters ? (
                                <Button
                                    icon={<ListChecks size={16} />}
                                    onClick={() => onOpenQueueReview(lastPostQueueFilters)}
                                    disabled={postQueueBusy}
                                >
                                    Mở hàng đợi post
                                </Button>
                            ) : null}
                        </div>
                        <p className="muted-text">{postQueueMessage}</p>
                    </div>
                </div>
            </Panel>
            <Panel
                title="MKT content review"
                description="Paste Sheet rows, generate one draft per row, then save approved rows to the library."
            >
                <div className="form-stack">
                    <label>
                        Sheet rows
                        <textarea
                            value={contentRowsText}
                            onChange={(event) => setContentRowsText(event.target.value)}
                            rows={8}
                            spellCheck={false}
                        />
                    </label>
                    <div className="content-review-summary" aria-label="Content review row summary">
                        <Badge tone="info">{contentSummary.total} rows</Badge>
                        <Badge tone="success">{contentSummary.generateReady} ready to generate</Badge>
                        <Badge tone="warning">{contentSummary.finalizeReady} ready to save</Badge>
                        <Badge tone="neutral">{contentSummary.alreadySaved} saved</Badge>
                    </div>
                    {parsedContentRows.missingHeaders.length ? (
                        <div className="validation-danger">
                            Missing headers: {parsedContentRows.missingHeaders.join(", ")}
                        </div>
                    ) : null}
                    <label className="inline-checkbox">
                        <input
                            type="checkbox"
                            checked={writeBack}
                            onChange={(event) => setWriteBack(event.target.checked)}
                        />
                        Write back to Google Sheet webhook
                    </label>
                    {writeBack ? (
                        <div className="content-review-sheet-grid">
                            <label>
                                Webhook URL
                                <input
                                    value={webhookUrl}
                                    onChange={(event) => setWebhookUrl(event.target.value)}
                                    placeholder="https://script.google.com/macros/s/AKfycbxExample/exec"
                                />
                            </label>
                            <label>
                                Spreadsheet ID
                                <input
                                    value={spreadsheetId}
                                    onChange={(event) => setSpreadsheetId(event.target.value)}
                                    placeholder="sheet-id"
                                />
                            </label>
                            <label>
                                Sheet name
                                <input value={sheetName} onChange={(event) => setSheetName(event.target.value)} />
                            </label>
                        </div>
                    ) : null}
                    <div className="button-row content-review-actions">
                        <Button
                            variant="primary"
                            icon={<WandSparkles size={16} />}
                            onClick={generateContentReview}
                            disabled={contentReviewBusy === "generate"}
                        >
                            Generate drafts
                        </Button>
                        <Button
                            icon={<Save size={16} />}
                            onClick={finalizeContentReview}
                            disabled={contentReviewBusy === "finalize"}
                        >
                            Finalize approved
                        </Button>
                        <Button
                            variant="ghost"
                            icon={<Library size={16} />}
                            onClick={loadContentReviewLibrary}
                            disabled={contentReviewBusy === "library"}
                        >
                            Load library
                        </Button>
                    </div>
                </div>
            </Panel>
            <Panel
                title="Preview & validation"
                description={`${message} Content review: ${contentReviewMessage}`}
                actions={
                    <Badge tone={contentReviewResult?.counts.errors ? "danger" : "neutral"}>
                        {contentReviewResult ? `${contentReviewResult.updates.length} updates` : "No review run"}
                    </Badge>
                }
            >
                {postMessage.trim() ? (
                    postTemplatePreview.some((item) => item.unresolved.length) ? (
                        <div className="validation-danger">
                            Còn placeholder bài đăng:{" "}
                            {postTemplatePreview
                                .filter((item) => item.unresolved.length)
                                .slice(0, 3)
                                .map((item) => `${item.label}: ${item.unresolved.map((key) => `{{${key}}}`).join(" ")}`)
                                .join(" | ")}
                        </div>
                    ) : (
                        <div className="validation-success">Placeholder bài đăng: OK</div>
                    )
                ) : draftUnresolved.length ? (
                    <div className="validation-danger">Draft còn placeholder: {draftUnresolved.join(", ")}</div>
                ) : (
                    <div className="validation-success">Draft không còn placeholder dạng double-curly.</div>
                )}
                {postTemplatePreview.length ? (
                    <div className="post-template-preview">
                        <h3>Preview đăng nhóm</h3>
                        {postTemplatePreview.map((item) => (
                            <article key={item.groupId}>
                                <strong>{item.label}</strong>
                                {item.unresolved.length ? (
                                    <span>Thiếu: {item.unresolved.map((key) => `{{${key}}}`).join(" ")}</span>
                                ) : (
                                    <span>OK</span>
                                )}
                                <pre>{item.rendered}</pre>
                            </article>
                        ))}
                    </div>
                ) : null}
                {contentReviewResult ? (
                    <div className="content-review-result">
                        <div className="content-review-summary">
                            <Badge tone="success">Generated {contentReviewResult.counts.generated}</Badge>
                            <Badge tone="info">Saved {contentReviewResult.counts.saved}</Badge>
                            <Badge tone="warning">Skipped {contentReviewResult.counts.skipped}</Badge>
                            <Badge tone={contentReviewResult.counts.errors ? "danger" : "neutral"}>
                                Errors {contentReviewResult.counts.errors}
                            </Badge>
                        </div>
                        <div className="data-table-wrap">
                            <table className="data-table content-review-table">
                                <thead>
                                    <tr>
                                        <th>Row</th>
                                        <th>Field</th>
                                        <th>Value</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {contentReviewResult.updates.slice(0, 12).map((update, index) => (
                                        <tr key={`${update.rowNumber}-${update.header}-${index}`}>
                                            <td>{update.rowNumber}</td>
                                            <td>{update.header}</td>
                                            <td>{formatCellValue(update)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : null}
                <div className="content-review-library">
                    <div className="content-review-library-header">
                        <h3>
                            <CalendarClock size={16} /> Posting schedule review
                        </h3>
                        <Badge tone={filteredContentReviewSchedule.length === contentReviewSchedule.length ? "neutral" : "info"}>
                            {filteredContentReviewSchedule.length}/{contentReviewSchedule.length} saved posts
                        </Badge>
                    </div>
                    {contentReviewSchedule.length ? (
                        <>
                            <div className="content-review-schedule-filters">
                                <label>
                                    Lọc ngày đăng
                                    <input
                                        type="date"
                                        value={contentScheduleDate}
                                        onChange={(event) => setContentScheduleDate(event.target.value)}
                                    />
                                </label>
                                <label>
                                    Lọc trạng thái MKT
                                    <select
                                        value={contentScheduleStatus}
                                        onChange={(event) => setContentScheduleStatus(event.target.value)}
                                    >
                                        <option value="">Tất cả trạng thái</option>
                                        {contentReviewStatusOptions.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label>
                                    Tìm lịch đăng
                                    <input
                                        value={contentScheduleSearch}
                                        onChange={(event) => setContentScheduleSearch(event.target.value)}
                                        placeholder="Nhóm, link, nội dung, content ID"
                                    />
                                </label>
                                <Button
                                    variant="ghost"
                                    onClick={() => {
                                        setContentScheduleDate("");
                                        setContentScheduleStatus("");
                                        setContentScheduleSearch("");
                                    }}
                                    disabled={!contentScheduleDate && !contentScheduleStatus && !contentScheduleSearch}
                                >
                                    Xóa lọc
                                </Button>
                            </div>
                            <section className="content-review-daily-board" aria-label="MKT daily schedule board">
                                <header>
                                    <h3>MKT daily schedule board</h3>
                                    <span>{contentReviewSchedule.length} bài đã lưu</span>
                                </header>
                                <div className="content-review-day-list">
                                    {contentScheduleDays.map((summary) => (
                                        <article
                                            key={summary.date || "unscheduled"}
                                            className={
                                                contentScheduleDate && contentScheduleDate === summary.date
                                                    ? "content-review-day-row is-active"
                                                    : "content-review-day-row"
                                            }
                                        >
                                            <div className="content-review-day-main">
                                                <Button
                                                    variant="ghost"
                                                    disabled={!summary.date}
                                                    aria-label={`Lọc ngày ${summary.date || "chưa có ngày"}`}
                                                    onClick={() => setContentScheduleDate(summary.date)}
                                                >
                                                    {summary.date || "Chưa có ngày"}
                                                </Button>
                                                <strong>{summary.total} posts</strong>
                                            </div>
                                            <p>{summary.times.join(", ")}</p>
                                            <div className="content-review-day-badges">
                                                {contentReviewStatusOptions.map((option) =>
                                                    summary.statusCounts[option.value] ? (
                                                        <Button
                                                            key={option.value}
                                                            type="button"
                                                            variant="ghost"
                                                            className="compact-button content-review-status-filter"
                                                            disabled={!summary.date}
                                                            aria-label={`Lọc ${option.label} ngày ${summary.date || "chưa có ngày"}`}
                                                            onClick={() => {
                                                                setContentScheduleDate(summary.date);
                                                                setContentScheduleStatus(option.value);
                                                            }}
                                                        >
                                                            <Badge tone={contentReviewStatusTone(option.value)}>
                                                                {summary.statusCounts[option.value]} {option.label}
                                                            </Badge>
                                                        </Button>
                                                    ) : null,
                                                )}
                                                {summary.missingTime ? (
                                                    <Badge tone="warning">{summary.missingTime} thiếu giờ</Badge>
                                                ) : (
                                                    <Badge tone="success">Đủ giờ</Badge>
                                                )}
                                                {summary.missingTarget ? (
                                                    <Badge tone="warning">{summary.missingTarget} thiếu nhóm/link</Badge>
                                                ) : (
                                                    <Badge tone="success">Đủ nhóm</Badge>
                                                )}
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </section>
                            {editingContentItem ? (
                                <div className="content-review-edit-panel" aria-label="Edit saved content">
                                    <header>
                                        <div>
                                            <p className="eyebrow">Saved content</p>
                                            <h3>{editingContentItem.content_id}</h3>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            icon={<X size={16} />}
                                            onClick={() => {
                                                setContentLibraryEditId("");
                                                setContentLibraryEditDraft({});
                                            }}
                                            disabled={contentReviewBusy === "library-save"}
                                        >
                                            Close edit
                                        </Button>
                                    </header>
                                    <div className="content-review-edit-grid">
                                        <label>
                                            Saved post date
                                            <input
                                                type="date"
                                                value={contentLibraryEditDraft.post_date ?? ""}
                                                onChange={(event) =>
                                                    updateContentLibraryEditDraft("post_date", event.target.value)
                                                }
                                            />
                                        </label>
                                        <label>
                                            Saved post time
                                            <input
                                                type="time"
                                                value={contentLibraryEditDraft.post_time ?? ""}
                                                onChange={(event) =>
                                                    updateContentLibraryEditDraft("post_time", event.target.value)
                                                }
                                            />
                                        </label>
                                        <label>
                                            Saved review status
                                            <select
                                                value={contentLibraryEditDraft.review_status ?? "pending_review"}
                                                onChange={(event) =>
                                                    updateContentLibraryEditDraft(
                                                        "review_status",
                                                        event.target.value as ContentReviewStatus,
                                                    )
                                                }
                                            >
                                                {contentReviewStatusOptions.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                        <label>
                                            Saved target group
                                            <input
                                                value={contentLibraryEditDraft.target_group_name ?? ""}
                                                onChange={(event) =>
                                                    updateContentLibraryEditDraft("target_group_name", event.target.value)
                                                }
                                            />
                                        </label>
                                        <label>
                                            Saved target link
                                            <input
                                                value={contentLibraryEditDraft.target_group_link ?? ""}
                                                onChange={(event) =>
                                                    updateContentLibraryEditDraft("target_group_link", event.target.value)
                                                }
                                            />
                                        </label>
                                    </div>
                                    <label>
                                        Saved audience note
                                        <input
                                            value={contentLibraryEditDraft.target_audience_note ?? ""}
                                            onChange={(event) =>
                                                updateContentLibraryEditDraft("target_audience_note", event.target.value)
                                            }
                                        />
                                    </label>
                                    <label>
                                        Saved content body
                                        <textarea
                                            value={contentLibraryEditDraft.generated_content ?? ""}
                                            onChange={(event) =>
                                                updateContentLibraryEditDraft("generated_content", event.target.value)
                                            }
                                            rows={5}
                                        />
                                    </label>
                                    <label>
                                        Saved review note
                                        <textarea
                                            value={contentLibraryEditDraft.review_note ?? ""}
                                            onChange={(event) =>
                                                updateContentLibraryEditDraft("review_note", event.target.value)
                                            }
                                            rows={3}
                                        />
                                    </label>
                                    <div className="button-row content-review-edit-actions">
                                        <Button
                                            variant="primary"
                                            icon={<Save size={16} />}
                                            onClick={saveContentLibraryEdit}
                                            disabled={contentReviewBusy === "library-save"}
                                        >
                                            Save saved content
                                        </Button>
                                    </div>
                                </div>
                            ) : null}
                            {filteredContentReviewSchedule.length ? (
                                <div className="data-table-wrap">
                                    <table className="data-table content-review-table content-review-schedule-table">
                                        <thead>
                                            <tr>
                                                <th>Schedule</th>
                                                <th>Group</th>
                                                <th>Content</th>
                                                <th>Review</th>
                                                <th>Saved</th>
                                                <th>Queue</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {visibleContentReviewSchedule.map((item) => (
                                                <tr key={item.content_id}>
                                                    <td>
                                                        <strong>{formatSchedule(item)}</strong>
                                                        <span>{item.content_id}</span>
                                                    </td>
                                                    <td>
                                                        {item.target_group_link ? (
                                                            <a className="content-review-group-link" href={item.target_group_link}>
                                                                {item.target_group_name || item.target_group_link}
                                                            </a>
                                                        ) : (
                                                            (item.target_group_name ?? "-")
                                                        )}
                                                    </td>
                                                    <td>
                                                        <p className="content-review-copy-preview">
                                                            {item.generated_content?.trim() || "No generated content saved."}
                                                        </p>
                                                        {contentReviewNoteRows(item).length ? (
                                                            <dl className="content-review-notes">
                                                                {contentReviewNoteRows(item).map((note) => (
                                                                    <div key={`${item.content_id}-${note.label}`}>
                                                                        <dt>{note.label}</dt>
                                                                        <dd>{note.value}</dd>
                                                                    </div>
                                                                ))}
                                                            </dl>
                                                        ) : null}
                                                    </td>
                                                    <td>
                                                        <div className="table-action-row">
                                                            <Badge tone={contentReviewStatusTone(contentReviewStatus(item))}>
                                                                {contentReviewStatusLabel(contentReviewStatus(item))}
                                                            </Badge>
                                                            <Button
                                                                icon={<ListChecks size={16} />}
                                                                onClick={() => void updateContentReviewStatus(item, "approved")}
                                                                disabled={
                                                                    contentReviewBusy === "library-save" ||
                                                                    contentReviewStatus(item) === "approved"
                                                                }
                                                                aria-label={`Duyệt ${item.content_id}`}
                                                            >
                                                                Duyệt
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                icon={<X size={16} />}
                                                                onClick={() => void updateContentReviewStatus(item, "needs_changes")}
                                                                disabled={
                                                                    contentReviewBusy === "library-save" ||
                                                                    contentReviewStatus(item) === "needs_changes"
                                                                }
                                                                aria-label={`Cần sửa ${item.content_id}`}
                                                            >
                                                                Cần sửa
                                                            </Button>
                                                        </div>
                                                    </td>
                                                    <td>{formatSavedAt(item.saved_at)}</td>
                                                    <td>
                                                        <div className="table-action-row">
                                                            <Button
                                                                variant="ghost"
                                                                icon={<Copy size={16} />}
                                                                onClick={() => void copyContentReviewItem(item)}
                                                                disabled={!item.generated_content?.trim()}
                                                                aria-label={`Copy nội dung ${item.content_id}`}
                                                            >
                                                                Copy nội dung
                                                            </Button>
                                                            <Button
                                                                icon={<Pencil size={16} />}
                                                                onClick={() => startEditingContentItem(item)}
                                                                aria-label={`Sửa nội dung ${item.content_id}`}
                                                            >
                                                                Sửa
                                                            </Button>
                                                            <Button
                                                                icon={<ListPlus size={16} />}
                                                                onClick={() => applyContentToPostQueue(item)}
                                                                aria-label={`Dùng nội dung ${item.content_id}`}
                                                            >
                                                                Dùng nội dung
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    <div className="content-review-schedule-footer">
                                        <span>
                                            Đang hiển thị {visibleContentReviewSchedule.length}/
                                            {filteredContentReviewSchedule.length} bài phù hợp.
                                        </span>
                                        {hasMoreContentReviewSchedule ? (
                                            <Button
                                                variant="ghost"
                                                onClick={() =>
                                                    setContentScheduleVisibleCount((current) =>
                                                        Math.min(
                                                            current + contentSchedulePageSize,
                                                            filteredContentReviewSchedule.length,
                                                        ),
                                                    )
                                                }
                                            >
                                                Xem thêm lịch đăng
                                            </Button>
                                        ) : null}
                                    </div>
                                </div>
                            ) : (
                                <p className="muted-text">Không có nội dung đã lưu phù hợp.</p>
                            )}
                        </>
                    ) : contentLibraryLoaded ? (
                        <p className="muted-text">No saved content is saved yet.</p>
                    ) : (
                        <p className="muted-text">No saved content loaded yet.</p>
                    )}
                </div>
            </Panel>
        </section>
    );
}
