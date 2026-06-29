import { createHash } from "node:crypto";
import { Hono } from "hono";
import type { Context } from "hono";
import type { API } from "../../../dist/apis.js";
import { getSession, listSessions } from "../sessions.ts";
import {
    getAgentJob,
    getActionQueueItem,
    deleteInviteSourceGroup,
    getGroupCandidate,
    getInviteCandidate,
    getPhoneLead,
    getProfileSet,
    getZaloAccount,
    loadAgentJobs,
    loadActionQueue,
    loadConversationEvents,
    loadCustomerStageHistory,
    loadGroupCandidates,
    loadGroupMembers,
    loadInviteCandidates,
    loadInviteEvents,
    loadInviteSourceGroups,
    loadInviteTargetGroups,
    loadNotifications,
    loadPhoneLeads,
    loadProfileSets,
    loadZaloAccounts,
    makePhase1Id,
    saveAgentJob,
    saveActionQueueItem,
    saveConversationEvent,
    saveCustomerStageHistory,
    saveGroupCandidate,
    saveGroupCandidates,
    saveGroupMembers,
    saveInviteCandidates,
    saveInviteEvent,
    saveInviteSourceGroups,
    saveInviteTargetGroups,
    saveLeadSource,
    saveNotification,
    savePhoneLead,
    savePhoneLeads,
    saveProfileSet,
    saveZaloAccount,
    type Phase1ActionStatus,
    type Phase1ActionType,
    type Phase1AccountRole,
    type Phase1AccountStatus,
    type Phase1AgentJobStatus,
    type Phase1AgentJobType,
    type Phase1CustomerStage,
    type Phase1TargetType,
    type StoredAgentJob,
    type StoredActionQueueItem,
    type StoredConversationEvent,
    type StoredGroupCandidate,
    type StoredGroupMember,
    type StoredInviteCandidate,
    type StoredInviteEvent,
    type StoredInviteSourceGroup,
    type StoredInviteTargetGroup,
    type StoredNotification,
    type StoredProfileSet,
    type StoredZaloAccount,
} from "../store.ts";
import {
    buildInviteCandidates,
    classifyInviteCluster,
    isInternalInviteTarget,
    isSafeZaloGroupLink,
    mapSourceToTarget,
    normalizeInviteCluster,
    normalizeInviteName,
} from "../phase1-invite-workflow.ts";

type JsonRecord = Record<string, unknown>;
type SessionApi = API & Record<string, (...args: unknown[]) => Promise<unknown> | unknown>;
type GenderCode = "male" | "female" | "unknown";

const THREAD_TYPE_USER = 0;
const THREAD_TYPE_GROUP = 1;
const SLA_MINUTES = Number(process.env.ZALO_PHASE1_SLA_MINUTES ?? 10);
const ACTION_RUNNING_TIMEOUT_MS = Number(process.env.ZALO_PHASE1_ACTION_RUNNING_TIMEOUT_MS ?? 15 * 60 * 1000);
const ZALOCRM_SYNC_TIMEOUT_MS = Number(process.env.ZALOCRM_SYNC_TIMEOUT_MS ?? 10_000);
const WORKER_ID = `phase1_${process.pid}_${Math.random().toString(36).slice(2, 8)}`;

const ACCOUNT_ROLES: Phase1AccountRole[] = ["scan", "friend", "invite", "group_care", "inbox_sale", "cskh"];
const ACCOUNT_STATUSES: Phase1AccountStatus[] = ["warming", "active", "limited", "reported", "locked"];
const AGENT_JOB_TYPES: Phase1AgentJobType[] = [
    "discover_sources",
    "inspect_candidates",
    "score_candidates",
    "analyze_care_sample",
    "build_mapping",
    "generate_content",
    "build_queue",
    "run_approved_queue",
    "audit_campaign",
];
const AGENT_JOB_STATUSES: Phase1AgentJobStatus[] = ["queued", "running", "success", "failed", "blocked", "cancelled"];
const CUSTOMER_STAGES: Phase1CustomerStage[] = [
    "new_lead",
    "engaged",
    "sales_ready",
    "ordered",
    "paid",
    "cskh",
    "repeat",
    "lost",
    "opt_out",
];
const ACTION_TYPES: Phase1ActionType[] = [
    "resolve_phone",
    "inspect_group",
    "join_group",
    "scan_group_member",
    "send_message",
    "send_friend_request",
    "invite_group",
    "post_group",
    "update_profile",
];
const TARGET_TYPES: Phase1TargetType[] = ["user", "group", "phone", "group_link"];
const OUTBOUND_ACTIONS = new Set<Phase1ActionType>([
    "join_group",
    "send_message",
    "send_friend_request",
    "invite_group",
    "post_group",
    "update_profile",
]);
const ACTIVE_SEND_STATUSES = new Set<Phase1ActionStatus>(["approved", "running", "success"]);
const CAMPAIGN_RESERVED_STATUSES = new Set<Phase1ActionStatus>(["queued", "approved", "running", "success"]);
const ACTIVE_INVITE_ACTION_STATUSES = new Set<Phase1ActionStatus>(["queued", "approved", "running", "success"]);
const ACTION_QUEUE_EDITABLE_STATUSES = new Set<Phase1ActionStatus>(["queued", "approved"]);
const ACTION_QUEUE_UPDATE_FIELDS = new Set([
    "account_id",
    "accountId",
    "target_type",
    "targetType",
    "target_id",
    "targetId",
    "campaign_id",
    "campaignId",
    "template_id",
    "templateId",
    "payload",
]);
const OUTREACH_RECIPIENT_DEDUPE_STATUSES = new Set<Phase1ActionStatus>([
    "queued",
    "approved",
    "running",
    "success",
    "skipped",
    "failed",
    "blocked",
]);
const OUTREACH_QUEUE_SOURCE_HINTS = ["invite", "safe_direct", "message_campaign"];
const DEFAULT_DAILY_LIMITS: Record<Phase1ActionType, number> = {
    resolve_phone: 300,
    inspect_group: 200,
    join_group: 10,
    scan_group_member: 20,
    send_message: 50,
    send_friend_request: 20,
    invite_group: 20,
    post_group: 3,
    update_profile: 3,
};
const DEFAULT_GROUP_LINK_SCAN_PAGE_LIMIT = Number(process.env.ZALO_PHASE1_GROUP_LINK_SCAN_PAGE_LIMIT ?? 50);
const MIN_FRIEND_REQUEST_DELAY_MS = Number(process.env.ZALO_PHASE1_MIN_FRIEND_REQUEST_DELAY_MS ?? 30_000);
const DEFAULT_FRIEND_REQUEST_DELAY_MS = Number(process.env.ZALO_PHASE1_FRIEND_REQUEST_DELAY_MS ?? 60_000);
const DEFAULT_FRIEND_REQUEST_JITTER_MS = Number(process.env.ZALO_PHASE1_FRIEND_REQUEST_JITTER_MS ?? 15_000);
const MIN_DIRECT_MESSAGE_DELAY_MS = Number(process.env.ZALO_PHASE1_MIN_DIRECT_MESSAGE_DELAY_MS ?? 10_000);
const DEFAULT_DIRECT_MESSAGE_DELAY_MS = Number(process.env.ZALO_PHASE1_DIRECT_MESSAGE_DELAY_MS ?? 15_000);
const DEFAULT_DIRECT_MESSAGE_JITTER_MS = Number(process.env.ZALO_PHASE1_DIRECT_MESSAGE_JITTER_MS ?? 5_000);
const MIN_GROUP_INVITE_DELAY_MS = Number(process.env.ZALO_PHASE1_MIN_GROUP_INVITE_DELAY_MS ?? 30_000);
const DEFAULT_GROUP_INVITE_DELAY_MS = Number(process.env.ZALO_PHASE1_GROUP_INVITE_DELAY_MS ?? 60_000);
const DEFAULT_GROUP_INVITE_JITTER_MS = Number(process.env.ZALO_PHASE1_GROUP_INVITE_JITTER_MS ?? 15_000);

const app = new Hono();

function nowIso(): string {
    return new Date().toISOString();
}

function isRecord(value: unknown): value is JsonRecord {
    return !!value && typeof value === "object" && !Array.isArray(value);
}

function normalizeErrorText(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase();
}

function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

function isRecipientStrangerMessageBlockedError(error: unknown): boolean {
    const message = normalizeErrorText(errorMessage(error));
    if (
        message.includes("khong the nhan tin nhan tu ban")
        || message.includes("khong the nhan tin nhan")
        || message.includes("cannot receive messages from you")
        || message.includes("cannot receive message from you")
    ) {
        return true;
    }
    return (
        (
            message.includes("nguoi la")
            || message.includes("stranger")
        )
        && (
            message.includes("chan")
            || message.includes("block")
            || message.includes("khong gui duoc")
            || message.includes("khong the gui")
            || message.includes("not allow")
            || message.includes("not permitted")
        )
        && (
            message.includes("tin nhan")
            || message.includes("message")
            || message.includes("sms")
        )
    );
}

async function readJson(c: Context): Promise<JsonRecord> {
    try {
        const body = await c.req.json();
        return isRecord(body) ? body : {};
    } catch {
        return {};
    }
}

function toStringArray(value: unknown): string[] {
    if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
    if (typeof value === "string") return value.split(/\r?\n|,/).map((item) => item.trim()).filter(Boolean);
    return [];
}

function normalizePhone(phone: string): string {
    const digits = phone.replace(/[^\d]/g, "");
    if (/^[1-9]\d{8}$/.test(digits)) return `84${digits}`;
    if (digits.startsWith("0")) return `84${digits.slice(1)}`;
    return digits;
}

function normalizePhoneList(value: unknown): string[] {
    return Array.from(new Set(toStringArray(value).map(normalizePhone).filter(Boolean)));
}

function getString(body: JsonRecord, key: string): string | undefined {
    const value = body[key];
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function getAnyString(body: JsonRecord, keys: string[]): string | undefined {
    for (const key of keys) {
        const value = getString(body, key);
        if (value) return value;
    }
    return undefined;
}

function getAnyValue(body: JsonRecord, keys: string[]): unknown {
    for (const key of keys) {
        const value = body[key];
        if (value !== undefined && value !== null && value !== "") return value;
    }
    return undefined;
}

function hasAnyKey(body: JsonRecord, keys: string[]): boolean {
    return keys.some((key) => Object.prototype.hasOwnProperty.call(body, key));
}

type ParsedActionQueuePatch = Partial<
    Pick<StoredActionQueueItem, "account_id" | "target_type" | "target_id" | "campaign_id" | "template_id" | "payload">
>;

function optionalPatchString(body: JsonRecord, keys: string[], label: string): { value?: string; error?: string } {
    const raw = getAnyValue(body, keys);
    if (raw === undefined || raw === null || raw === "") return { value: undefined };
    if (typeof raw !== "string") return { error: `${label} must be a string` };
    return { value: raw.trim() };
}

function parseActionQueuePatch(body: JsonRecord): { patch?: ParsedActionQueuePatch; error?: string } {
    const unsupported = Object.keys(body).filter((key) => !ACTION_QUEUE_UPDATE_FIELDS.has(key));
    if (unsupported.length) return { error: `Unsupported action queue fields: ${unsupported.join(", ")}` };

    const patch: ParsedActionQueuePatch = {};

    if (hasAnyKey(body, ["account_id", "accountId"])) {
        const { value, error } = optionalPatchString(body, ["account_id", "accountId"], "account_id");
        if (error) return { error };
        if (!value) return { error: "account_id must be a non-empty string" };
        patch.account_id = value;
    }

    if (hasAnyKey(body, ["target_type", "targetType"])) {
        const { value, error } = optionalPatchString(body, ["target_type", "targetType"], "target_type");
        if (error) return { error };
        if (!value || !TARGET_TYPES.includes(value as Phase1TargetType)) {
            return { error: `target_type must be one of: ${TARGET_TYPES.join(", ")}` };
        }
        patch.target_type = value as Phase1TargetType;
    }

    if (hasAnyKey(body, ["target_id", "targetId"])) {
        const { value, error } = optionalPatchString(body, ["target_id", "targetId"], "target_id");
        if (error) return { error };
        if (!value) return { error: "target_id must be a non-empty string" };
        patch.target_id = value;
    }

    if (hasAnyKey(body, ["campaign_id", "campaignId"])) {
        const { value, error } = optionalPatchString(body, ["campaign_id", "campaignId"], "campaign_id");
        if (error) return { error };
        patch.campaign_id = value;
    }

    if (hasAnyKey(body, ["template_id", "templateId"])) {
        const { value, error } = optionalPatchString(body, ["template_id", "templateId"], "template_id");
        if (error) return { error };
        patch.template_id = value;
    }

    if (Object.prototype.hasOwnProperty.call(body, "payload")) {
        if (!isRecord(body.payload)) return { error: "payload must be a JSON object" };
        patch.payload = body.payload;
    }

    if (!Object.keys(patch).length) return { error: "At least one editable action field is required" };

    return { patch };
}

function positiveNumber(value: unknown, fallback: number): number {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : fallback;
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeUidList(value: unknown): string[] {
    return Array.from(new Set(
        toStringArray(value)
            .map((item) => item.replace(/[^\d]/g, ""))
            .filter((item) => /^\d{5,}$/.test(item)),
    ));
}

function normalizeAccountIdList(value: unknown): string[] {
    return Array.from(new Set(toStringArray(value)));
}

function getBoolean(body: JsonRecord, key: string, fallback = false): boolean {
    const value = body[key];
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
        const normalized = value.trim().toLowerCase();
        if (["true", "1", "yes", "y", "on"].includes(normalized)) return true;
        if (["false", "0", "no", "n", "off"].includes(normalized)) return false;
    }
    return fallback;
}

function normalizeAttachmentPaths(value: unknown): string[] {
    return Array.from(new Set(toStringArray(value).filter(Boolean)));
}

function resolveFriendRequestDelayMs(value: unknown): number {
    const requested = positiveNumber(value, DEFAULT_FRIEND_REQUEST_DELAY_MS);
    return Math.max(requested, MIN_FRIEND_REQUEST_DELAY_MS);
}

function resolveFriendRequestJitterMs(value: unknown): number {
    const requested = Number(value ?? DEFAULT_FRIEND_REQUEST_JITTER_MS);
    return Number.isFinite(requested) && requested > 0 ? requested : 0;
}

function resolveDirectMessageDelayMs(value: unknown): number {
    const requested = positiveNumber(value, DEFAULT_DIRECT_MESSAGE_DELAY_MS);
    return Math.max(requested, MIN_DIRECT_MESSAGE_DELAY_MS);
}

function resolveDirectMessageJitterMs(value: unknown): number {
    const requested = Number(value ?? DEFAULT_DIRECT_MESSAGE_JITTER_MS);
    return Number.isFinite(requested) && requested > 0 ? requested : 0;
}

function resolveGroupInviteDelayMs(value: unknown): number {
    const requested = positiveNumber(value, DEFAULT_GROUP_INVITE_DELAY_MS);
    return Math.max(requested, MIN_GROUP_INVITE_DELAY_MS);
}

function resolveGroupInviteJitterMs(value: unknown): number {
    const requested = Number(value ?? DEFAULT_GROUP_INVITE_JITTER_MS);
    return Number.isFinite(requested) && requested > 0 ? requested : 0;
}

function parseThreadType(body: JsonRecord): "user" | "group" {
    const value = getAnyValue(body, ["thread_type", "threadType", "type", "chatType"]);
    const text = typeof value === "string" ? value.toLowerCase() : value;
    if (text === "group" || text === "group_event" || text === "room" || value === 1) return "group";
    if (body.group_id || body.groupId || body.grid || body.gridId) return "group";
    return "user";
}

function getNumber(body: JsonRecord, key: string): number | undefined {
    const value = body[key];
    return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function contentHash(value: unknown): string | undefined {
    if (value === undefined || value === null) return undefined;
    const text = typeof value === "string" ? value : JSON.stringify(value);
    if (!text.trim()) return undefined;
    return createHash("sha256").update(text.trim().toLowerCase()).digest("hex");
}

function csvEscape(value: unknown): string {
    const text = value === undefined || value === null
        ? ""
        : typeof value === "object" ? JSON.stringify(value) : String(value);
    return `"${text.replace(/"/g, "\"\"")}"`;
}

function rowsToCsv(rows: JsonRecord[]): string {
    const columns = Array.from(rows.reduce<Set<string>>((set, row) => {
        Object.keys(row).forEach((key) => set.add(key));
        return set;
    }, new Set()));
    return `${columns.map(csvEscape).join(",")}\n${rows.map((row) =>
        columns.map((column) => csvEscape(row[column])).join(",")
    ).join("\n")}`;
}

function parseDelimitedRows(text: string, delimiter?: string, headerRow?: number): { headers: string[]; rows: JsonRecord[] } {
    const normalizedText = text.replace(/^\uFEFF/, "");
    const firstLine = normalizedText.split(/\r?\n/).find((line) => line.trim()) ?? "";
    const separator = delimiter ?? ((firstLine.match(/\t/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? "\t" : ",");
    const table: string[][] = [];
    let row: string[] = [];
    let cell = "";
    let inQuotes = false;

    for (let i = 0; i < normalizedText.length; i += 1) {
        const char = normalizedText[i];
        const next = normalizedText[i + 1];

        if (char === "\"") {
            if (inQuotes && next === "\"") {
                cell += "\"";
                i += 1;
            } else {
                inQuotes = !inQuotes;
            }
            continue;
        }

        if (!inQuotes && char === separator) {
            row.push(cell);
            cell = "";
            continue;
        }

        if (!inQuotes && (char === "\n" || char === "\r")) {
            if (char === "\r" && next === "\n") i += 1;
            row.push(cell);
            if (row.some((value) => value.trim())) table.push(row);
            row = [];
            cell = "";
            continue;
        }

        cell += char;
    }

    row.push(cell);
    if (row.some((value) => value.trim())) table.push(row);

    const requestedHeaderIndex = headerRow && headerRow > 0 ? Math.floor(headerRow) - 1 : undefined;
    const inferredHeaderIndex = requestedHeaderIndex ?? table
        .slice(0, Math.min(table.length, 10))
        .reduce((bestIndex, currentRow, currentIndex, rows) => {
            const currentCount = currentRow.filter((value) => value.trim()).length;
            const bestCount = rows[bestIndex]?.filter((value) => value.trim()).length ?? 0;
            return currentCount > bestCount ? currentIndex : bestIndex;
        }, 0);
    const headers = (table[inferredHeaderIndex] ?? []).map((value, index) => value.trim() || `column_${index + 1}`);
    const rows = table.slice(inferredHeaderIndex + 1).map((values) => {
        const record: JsonRecord = {};
        headers.forEach((header, index) => {
            record[header] = values[index]?.trim() ?? "";
        });
        return record;
    }).filter((record) => Object.values(record).some((value) => String(value ?? "").trim()));

    return { headers, rows };
}

function googleSheetCsvUrl(input: string, explicitGid?: string): string {
    const trimmed = input.trim();
    if (!trimmed) throw new Error("spreadsheet_url required");
    let spreadsheetId = "";
    let gid = explicitGid;

    try {
        const url = new URL(trimmed);
        const match = url.pathname.match(/\/spreadsheets\/d\/([^/]+)/);
        spreadsheetId = match?.[1] ?? "";
        gid = gid || url.searchParams.get("gid") || url.hash.match(/gid=(\d+)/)?.[1];
    } catch {
        spreadsheetId = trimmed;
    }

    if (!spreadsheetId) throw new Error("Cannot parse Google Sheets spreadsheet id");
    const params = new URLSearchParams({ format: "csv" });
    if (gid) params.set("gid", gid);
    return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/export?${params.toString()}`;
}

type ParsedGoogleSheetRows = {
    export_url: string;
    headers: string[];
    rows: JsonRecord[];
    total_rows: number;
    returned_rows: number;
};

async function fetchGoogleSheetRows(
    spreadsheetUrl: string,
    gid: string | undefined,
    options: { delimiter?: string; headerRow?: number; limit?: number; label?: string } = {},
): Promise<ParsedGoogleSheetRows> {
    const exportUrl = googleSheetCsvUrl(spreadsheetUrl, gid);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    try {
        const response = await fetch(exportUrl, {
            headers: { "user-agent": "zca-js-template-import/1.0" },
            signal: controller.signal,
        });
        const text = await response.text();
        if (!response.ok) {
            throw new Error(`${options.label ?? "Google Sheet CSV export"} failed: HTTP ${response.status}`);
        }
        if (/^\s*</.test(text)) {
            throw new Error(
                `${options.label ?? "Google Sheet"} did not return CSV. Check sharing permissions or paste data manually.`,
            );
        }
        const parsed = parseDelimitedRows(text, options.delimiter, options.headerRow);
        const limit = Math.min(Math.floor(positiveNumber(options.limit, 5000)), 5000);
        return {
            export_url: exportUrl,
            headers: parsed.headers,
            rows: parsed.rows.slice(0, limit),
            total_rows: parsed.rows.length,
            returned_rows: Math.min(parsed.rows.length, limit),
        };
    } finally {
        clearTimeout(timeout);
    }
}

const ZALO_POSTING_WORKBOOK_TABS = {
    overview: { key: "overview", title: "01_TỔNG QUAN GR ZALO", gid: "0" },
    detailedPlan: { key: "detailed_plan", title: "KeHoach_ChiTiet", gid: "210618001" },
    pillars: { key: "pillars", title: "02_Pillars", gid: "367565558" },
    templateCatalog: { key: "template_catalog", title: "03_MauDeal", gid: "1781962732" },
    schedules: [
        { key: "Lich_MuaLe", title: "Lich_MuaLe", gid: "2016475413" },
        { key: "Lich_MuaGom", title: "Lich_MuaGom", gid: "475307951" },
        { key: "Lich_LMTD", title: "Lich_LMTD", gid: "612133055" },
        { key: "Lich_LMDiemBan", title: "Lich_LMDiemBan", gid: "2060865448" },
        { key: "Lich_Membership", title: "Lich_Membership", gid: "967343229" },
        { key: "Lich_BYT_Official", title: "Lich_BYT_Official", gid: "1666846862" },
        { key: "Lich_KiemTien", title: "Lich_KiemTien", gid: "1076225189" },
        { key: "Lich_HomNayBep", title: "Lich_HomNayBep", gid: "438540849" },
    ],
} as const;

const WORKBOOK_OVERVIEW_INHERITED_KEYS = [
    "NỘI DUNG TRONG NHÓM",
    "TẦN SUẤT ĐĂNG BÀI",
    "KHUNG GIỜ ĐĂNG BÀI",
    "GROUP NGUỒN LẤY THÔNG TIN ĐĂNG BÀI",
];

function workbookCellText(row: JsonRecord | undefined, keys: string[]): string {
    if (!row) return "";
    const variables = templateVariablesFromRecord(row);
    for (const key of keys) {
        const value = templateVariableLookup(variables, key);
        if (value !== undefined && value !== null && String(value).trim()) return String(value).trim();
    }
    return "";
}

function mergeWorkbookVariables(...records: Array<JsonRecord | undefined>): Record<string, string> {
    return records.reduce<Record<string, string>>((merged, record) => ({
        ...merged,
        ...templateVariablesFromRecord(record),
    }), {});
}

function inferWorkbookScheduleTab(...values: string[]): string {
    const text = normalizeInviteName(values.filter(Boolean).join(" "));
    if (!text) return "";
    if (text.includes("diem ban") || text.includes("doi tac") || text.includes("chu shop")) return "Lich_LMDiemBan";
    if (text.includes("mua gom")) return "Lich_MuaGom";
    if (text.includes("mua le") || text.includes("mua buon")) return "Lich_MuaLe";
    if (text.includes("membership") || text.includes("thanh vien")) return "Lich_Membership";
    if (text.includes("official") || text.includes("chinh thuc")) return "Lich_BYT_Official";
    if (text.includes("kiem tien") || text.includes("affiliate") || text.includes("ctv")) return "Lich_KiemTien";
    if (text.includes("hom nay bep")) return "Lich_HomNayBep";
    if (text.includes("lien minh tieu dung thong minh") || text.includes("lien minh tieu dung")) return "Lich_LMTD";
    return "";
}

function normalizeWorkbookScheduleRow(
    row: JsonRecord,
    tab: (typeof ZALO_POSTING_WORKBOOK_TABS.schedules)[number],
    index: number,
    templateCatalogById: Map<string, JsonRecord>,
): JsonRecord {
    const templateId = workbookCellText(row, ["Template ID", "TemplateID", "template_id"]);
    const catalogRow = templateId ? templateCatalogById.get(normalizeInviteName(templateId)) : undefined;
    const formMessage = workbookCellText(row, ["Form mẫu tin nhắn", "Form mau tin nhan", "Khung tin nhắn copy nhanh"])
        || workbookCellText(catalogRow, ["Khung tin nhắn copy nhanh"]);
    const posterPrompt = workbookCellText(row, ["Prompt generate ảnh poster", "Prompt poster đi kèm"])
        || workbookCellText(catalogRow, ["Prompt poster đi kèm"]);

    return {
        ...row,
        schedule_key: tab.key,
        schedule_tab: tab.title,
        schedule_gid: tab.gid,
        schedule_row_index: index + 1,
        template_id: templateId,
        form_message: formMessage,
        poster_prompt: posterPrompt,
        template_catalog_message: workbookCellText(catalogRow, ["Khung tin nhắn copy nhanh"]),
        template_catalog_applies_to: workbookCellText(catalogRow, ["Dùng cho"]),
    };
}

function buildWorkbookOverviewRows(rows: JsonRecord[]): JsonRecord[] {
    const inheritedByFixedName = new Map<string, Record<string, string>>();
    return rows.map((row) => {
        const fixedName = workbookCellText(row, ["TÊN CỐ ĐỊNH", "Ten co dinh"]);
        const fixedKey = normalizeInviteName(fixedName);
        const inherited = fixedKey ? inheritedByFixedName.get(fixedKey) ?? {} : {};
        const filled: JsonRecord = { ...row };

        for (const key of WORKBOOK_OVERVIEW_INHERITED_KEYS) {
            const direct = workbookCellText(row, [key]);
            if (direct) {
                inherited[key] = direct;
            } else if (inherited[key]) {
                filled[key] = inherited[key];
            }
        }

        if (fixedKey) inheritedByFixedName.set(fixedKey, { ...inherited });
        return filled;
    });
}

function matchWorkbookAppGroups(groupName: string, groupLink: string): JsonRecord[] {
    const normalizedName = normalizeInviteName(groupName);
    const normalizedLink = groupLink.trim().toLowerCase();
    return loadInviteSourceGroups()
        .filter((sourceGroup) => {
            const sourceName = normalizeInviteName(sourceGroup.source_group_name);
            const sourceLink = String(sourceGroup.source_link ?? "").trim().toLowerCase();
            return (
                (!!normalizedLink && sourceLink === normalizedLink)
                || (!!normalizedName && sourceName === normalizedName)
            );
        })
        .slice(0, 5)
        .map((sourceGroup) => ({
            source_group_id: sourceGroup.source_group_id,
            source_group_name: sourceGroup.source_group_name,
            source_link: sourceGroup.source_link,
            source_account: sourceGroup.source_account,
            status: sourceGroup.status,
        }));
}

function actionContent(action: StoredActionQueueItem): unknown {
    if (action.type === "send_message" || action.type === "post_group") {
        return {
            message: action.payload?.message ?? action.payload?.msg ?? action.payload?.content,
            attachments: action.payload?.attachments ?? action.payload?.attachment_paths,
            template_variables: action.payload?.template_variables
                ?? action.payload?.templateVariables
                ?? action.payload?.variables,
        };
    }
    if (action.type === "send_friend_request") return action.payload?.message ?? action.payload?.msg;
    if (action.type === "invite_group") return action.payload?.message ?? action.payload?.group_id ?? action.payload?.group_ids;
    if (action.type === "update_profile") return action.payload;
    return undefined;
}

function buildDefaultAccount(accountId: string): StoredZaloAccount {
    const session = getSession(accountId);
    const timestamp = nowIso();
    return {
        account_id: accountId,
        role: "scan",
        status: "active",
        daily_limits: DEFAULT_DAILY_LIMITS,
        risk_flags: [],
        own_id: session?.ownId,
        display_name: session?.displayName,
        created_at: timestamp,
        updated_at: timestamp,
    };
}

function getOrCreateAccount(accountId: string): StoredZaloAccount | undefined {
    const existing = getZaloAccount(accountId);
    if (existing) return existing;
    if (!getSession(accountId)) return undefined;
    return saveZaloAccount(buildDefaultAccount(accountId));
}

function listMergedAccounts(): StoredZaloAccount[] {
    const stored = loadZaloAccounts();
    const byId = new Map(stored.map((account) => [account.account_id, account]));
    for (const session of listSessions()) {
        const existing = byId.get(session.accountId);
        if (existing) {
            byId.set(session.accountId, {
                ...existing,
                own_id: existing.own_id ?? session.ownId,
                display_name: existing.display_name ?? session.displayName,
            });
            continue;
        }
        byId.set(session.accountId, buildDefaultAccount(session.accountId));
    }
    return Array.from(byId.values()).sort((left, right) => left.account_id.localeCompare(right.account_id));
}

function buildLeadSource(body: JsonRecord, defaultType: string): string | undefined {
    const sourceId = getString(body, "source_id");
    const rawRef = getString(body, "raw_ref");
    const sourceType = getString(body, "source_type") ?? defaultType;
    const campaignId = getString(body, "campaign_id");
    const qualityScore = getNumber(body, "quality_score");
    if (!sourceId && !rawRef && !campaignId) return sourceId;

    const id = sourceId ?? makePhase1Id("src");
    const timestamp = nowIso();
    saveLeadSource({
        source_id: id,
        type: sourceType,
        campaign_id: campaignId,
        raw_ref: rawRef,
        quality_score: qualityScore,
        created_at: timestamp,
        updated_at: timestamp,
    });
    return id;
}

function extractUserId(raw: unknown): string | undefined {
    if (!isRecord(raw)) return undefined;
    const direct = raw.userId ?? raw.uid ?? raw.zalo_uid ?? raw.id;
    return direct === undefined || direct === null ? undefined : String(direct);
}

function extractDisplayName(raw: unknown): string | undefined {
    if (!isRecord(raw)) return undefined;
    const value = raw.displayName ?? raw.zaloName ?? raw.name;
    return typeof value === "string" && value.trim() ? value : undefined;
}

function extractFriendStatus(raw: unknown): string | undefined {
    if (!isRecord(raw)) return undefined;
    const value = raw.isFriend ?? raw.is_friend ?? raw.friend_status;
    return value === undefined || value === null ? undefined : String(value);
}

function normalizeGenderCode(value: unknown): GenderCode | undefined {
    if (value === undefined || value === null || value === "") return undefined;
    if (value === 0 || value === "0") return "male";
    if (value === 1 || value === "1") return "female";

    const text = String(value).trim().toLowerCase();
    if (["male", "m", "man", "nam"].includes(text)) return "male";
    if (["female", "f", "woman", "nu", "nữ"].includes(text)) return "female";
    if (["unknown", "other", "-1", "2"].includes(text)) return "unknown";
    return undefined;
}

function extractGenderCode(raw: unknown): GenderCode | undefined {
    if (!isRecord(raw)) return undefined;
    return normalizeGenderCode(raw.gender ?? raw.sex ?? raw.gender_code ?? raw.genderCode);
}

function genderLabel(gender?: GenderCode): string {
    if (gender === "male") return "nam";
    if (gender === "female") return "nữ";
    return "không rõ";
}

function genderSalutation(gender?: GenderCode): string {
    if (gender === "male") return "anh";
    if (gender === "female") return "chị";
    return "bạn";
}

function extractProfileMap(raw: unknown): Record<string, unknown> {
    if (!isRecord(raw)) return {};
    const changedProfiles = isRecord(raw.changed_profiles) ? raw.changed_profiles : undefined;
    const profiles = isRecord(raw.profiles) ? raw.profiles : undefined;
    if (changedProfiles) return changedProfiles;
    if (profiles) return profiles;
    return {};
}

function pickProfileForUid(raw: unknown, uid: string): unknown {
    const profiles = extractProfileMap(raw);
    return profiles[uid] ?? profiles[`${uid}_0`] ?? Object.entries(profiles).find(([key]) => key.split("_")[0] === uid)?.[1];
}

function chunkItems<T>(items: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let index = 0; index < items.length; index += size) {
        chunks.push(items.slice(index, index + size));
    }
    return chunks;
}

function updateStoredGroupMemberProfiles(
    uids: string[],
    profileByUid: Map<string, unknown>,
    sourceGroupId?: string,
): StoredGroupMember[] {
    const timestamp = nowIso();
    const uidSet = new Set(uids);
    const updates = loadGroupMembers()
        .filter((member) => uidSet.has(member.zalo_uid) && (!sourceGroupId || member.group_id === sourceGroupId))
        .map((member) => {
            const profile = profileByUid.get(member.zalo_uid);
            const gender = extractGenderCode(profile) ?? member.gender ?? "unknown";
            return {
                ...member,
                name: member.name ?? extractDisplayName(profile),
                gender,
                gender_raw: isRecord(profile) ? profile.gender ?? profile.sex ?? profile.gender_code ?? profile.genderCode : undefined,
                gender_updated_at: timestamp,
                raw: isRecord(member.raw) ? { ...member.raw, profile_enriched: profile } : profile ?? member.raw,
                updated_at: timestamp,
            };
        });

    if (updates.length) saveGroupMembers(updates);
    return updates;
}

function extractGroupMembersFromRaw(raw: unknown, groupId: string, sourceId?: string): StoredGroupMember[] {
    if (!isRecord(raw)) return [];
    const currentMems = Array.isArray(raw.currentMems) ? raw.currentMems : [];
    const timestamp = nowIso();
    const members: StoredGroupMember[] = [];
    for (const item of currentMems) {
        if (!isRecord(item)) continue;
        const uid = item.id ?? item.uid ?? item.userId ?? item.zalo_uid;
        if (uid === undefined || uid === null) continue;
        const name = item.dName ?? item.zaloName ?? item.displayName ?? item.name;
        members.push({
            group_id: groupId,
            zalo_uid: String(uid).split("_")[0],
            name: typeof name === "string" ? name : undefined,
            source_id: sourceId,
            stage: "new_lead",
            tags: [],
            raw: item,
            created_at: timestamp,
            updated_at: timestamp,
        });
    }
    return members;
}

function isGroupLink(value: string): boolean {
    return /^https?:\/\/zalo\.me\/g\/[A-Za-z0-9]+/i.test(value.trim());
}

function buildGroupCandidateFromLinkInfo(
    link: string,
    raw: unknown,
    existing: StoredGroupCandidate | undefined,
    sourceId?: string,
): StoredGroupCandidate {
    const data: JsonRecord = isRecord(raw) ? raw : {};
    const timestamp = nowIso();
    return {
        group_link: existing?.group_link ?? link,
        group_id: data.groupId === undefined ? existing?.group_id : String(data.groupId),
        name: typeof data.name === "string" ? data.name : existing?.name,
        member_count: typeof data.totalMember === "number" ? data.totalMember : existing?.member_count,
        keywords: existing?.keywords ?? [],
        score: existing?.score,
        score_breakdown: existing?.score_breakdown,
        status: "inspected",
        source_id: sourceId ?? existing?.source_id,
        recommended_action: existing?.recommended_action,
        raw,
        created_at: existing?.created_at ?? timestamp,
        updated_at: timestamp,
    };
}

async function inspectGroupLink(api: SessionApi, link: string, sourceId?: string): Promise<StoredGroupCandidate> {
    const raw = await api.getGroupLinkInfo({ link, memberPage: 1 });
    return saveGroupCandidate(buildGroupCandidateFromLinkInfo(link, raw, getGroupCandidate(link), sourceId));
}

async function scanMembersFromGroupLink(
    api: SessionApi,
    link: string,
    groupId: string,
    sourceId: string | undefined,
    maxMembers: number,
): Promise<{ members: StoredGroupMember[]; totalCandidates: number; pageCount: number }> {
    const members = new Map<string, StoredGroupMember>();
    let totalCandidates = 0;
    let page = 1;

    while (page <= DEFAULT_GROUP_LINK_SCAN_PAGE_LIMIT && members.size < maxMembers) {
        const raw = await api.getGroupLinkInfo({ link, memberPage: page });
        const data: JsonRecord = isRecord(raw) ? raw : {};
        const resolvedGroupId = data.groupId === undefined ? groupId : String(data.groupId);
        const pageMembers = extractGroupMembersFromRaw(raw, resolvedGroupId, sourceId);
        for (const member of pageMembers) {
            if (members.size >= maxMembers) break;
            members.set(member.zalo_uid, member);
        }
        if (typeof data.totalMember === "number") totalCandidates = data.totalMember;
        if (Number(data.hasMoreMember) !== 1 || !pageMembers.length) break;
        page += 1;
    }

    return {
        members: Array.from(members.values()),
        totalCandidates: totalCandidates || members.size,
        pageCount: page,
    };
}

function canonicalCustomerIds(customerId: string): Set<string> {
    const trimmed = customerId.trim();
    const ids = new Set([trimmed]);
    const normalizedPhone = normalizePhone(trimmed);
    if (normalizedPhone) ids.add(normalizedPhone);
    if (trimmed.endsWith("_0")) ids.add(trimmed.slice(0, -2));
    return ids;
}

function getApiForAction(action: StoredActionQueueItem): SessionApi | undefined {
    return getSession(action.account_id)?.api as SessionApi | undefined;
}

function todayPrefix(): string {
    return new Date().toISOString().slice(0, 10);
}

function parseTimeMs(value?: string): number | undefined {
    if (!value) return undefined;
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : undefined;
}

function isStaleRunningAction(action: StoredActionQueueItem, nowMs = Date.now()): boolean {
    if (action.status !== "running") return false;
    const startedMs = parseTimeMs(action.started_at ?? action.updated_at);
    return startedMs !== undefined && nowMs - startedMs > ACTION_RUNNING_TIMEOUT_MS;
}

function recoverStaleRunningActions(): StoredActionQueueItem[] {
    const recovered: StoredActionQueueItem[] = [];
    for (const action of loadActionQueue()) {
        if (!isStaleRunningAction(action)) continue;
        recovered.push(
            updateActionFailure(
                action,
                "failed",
                `Running action timed out after ${ACTION_RUNNING_TIMEOUT_MS}ms`,
            ),
        );
    }
    return recovered;
}

function getDailyLimit(account: StoredZaloAccount, type: Phase1ActionType): number {
    return account.daily_limits?.[type] ?? DEFAULT_DAILY_LIMITS[type];
}

function canRunAction(action: StoredActionQueueItem): { ok: true } | { ok: false; status: Phase1ActionStatus; reason: string } {
    recoverStaleRunningActions();

    const account = getOrCreateAccount(action.account_id);
    if (!account) return { ok: false, status: "blocked", reason: `Account "${action.account_id}" is not logged in or configured` };

    if (account.status === "limited" || account.status === "reported" || account.status === "locked") {
        return { ok: false, status: "blocked", reason: `Account status is ${account.status}` };
    }

    if (OUTBOUND_ACTIONS.has(action.type) && account.status !== "active") {
        return { ok: false, status: "blocked", reason: "Outbound actions require an active account" };
    }

    if (OUTBOUND_ACTIONS.has(action.type) && action.status !== "approved") {
        return { ok: false, status: "blocked", reason: "Outbound action must be approved before execution" };
    }

    if (
        action.type === "send_message"
        && loadZaloAccounts().some((item) => item.account_id === action.target_id || item.own_id === action.target_id)
    ) {
        return { ok: false, status: "skipped", reason: "Recipient is an internal sender account" };
    }

    const today = todayPrefix();
    const executedToday = loadActionQueue().filter(
        (item) =>
            item.account_id === action.account_id
            && item.type === action.type
            && (
                (item.status === "success" && !!item.executed_at?.startsWith(today))
                || (
                    item.status === "running"
                    && !isStaleRunningAction(item)
                    && !!(item.started_at ?? item.updated_at)?.startsWith(today)
                )
            ),
    ).length;
    if (executedToday >= getDailyLimit(account, action.type)) {
        return { ok: false, status: "blocked", reason: `Daily limit reached for ${action.type}` };
    }

    if (OUTBOUND_ACTIONS.has(action.type) && action.content_hash) {
        const duplicateTarget = loadActionQueue().find(
            (item) =>
                item.action_id !== action.action_id
                && ACTIVE_SEND_STATUSES.has(item.status)
                && item.target_id === action.target_id
                && item.content_hash === action.content_hash,
        );
        if (duplicateTarget) {
            return { ok: false, status: "skipped", reason: "Duplicate content for this target" };
        }

        const sameCampaignTargets = new Set(
            loadActionQueue()
                .filter(
                    (item) =>
                        (
                            item.status === "success"
                            || (item.status === "running" && !isStaleRunningAction(item))
                        )
                        && item.content_hash === action.content_hash
                        && item.campaign_id === action.campaign_id
                        && !!(item.executed_at ?? item.started_at ?? item.updated_at)?.startsWith(today),
                )
                .map((item) => item.target_id),
        );
        const maxBroadcast = Number(action.payload?.max_same_content_per_day ?? 20);
        if (sameCampaignTargets.size >= maxBroadcast) {
            return { ok: false, status: "blocked", reason: "Same content broadcast guardrail reached" };
        }
    }

    return { ok: true };
}

function inviteCandidateIdFromAction(action: StoredActionQueueItem): string | undefined {
    const value = action.payload?.invite_candidate_id;
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function inviteCandidateTargetLinkProblem(candidate: StoredInviteCandidate): string | undefined {
    if (!candidate.target_link?.trim()) return "missing_target_link";
    if (!isSafeZaloGroupLink(candidate.target_link)) return "unsafe_target_link";
    return undefined;
}

function activeInviteActionForCandidate(candidateId: string): StoredActionQueueItem | undefined {
    return loadActionQueue().find(
        (action) =>
            inviteCandidateIdFromAction(action) === candidateId
            && ACTIVE_INVITE_ACTION_STATUSES.has(action.status),
    );
}

type OutreachRecipientDedupeInput = {
    action_id?: string;
    type: Phase1ActionType;
    account_id: string;
    target_type: Phase1TargetType;
    target_id: string;
    campaign_id?: string;
    payload?: Record<string, unknown>;
    created_at?: string;
    updated_at?: string;
};

function allowDuplicateOutreachRecipient(payload: Record<string, unknown> | undefined): boolean {
    if (!payload) return false;
    return getBoolean(payload, "allow_duplicate_recipient", getBoolean(payload, "allowDuplicateRecipient", false));
}

function isOutreachRecipientDedupeAction(action: OutreachRecipientDedupeInput): boolean {
    if (action.type !== "send_message" || action.target_type !== "user" || !action.target_id) return false;
    const payload = isRecord(action.payload) ? action.payload : {};
    if (allowDuplicateOutreachRecipient(payload)) return false;

    const queueSource = typeof payload.queue_source === "string" ? payload.queue_source.toLowerCase() : "";
    return Boolean(
        typeof payload.invite_candidate_id === "string"
        || typeof payload.target_group_id === "string"
        || typeof payload.target_group_link === "string"
        || OUTREACH_QUEUE_SOURCE_HINTS.some((hint) => queueSource.includes(hint))
    );
}

function dedupeSortKey(action: Pick<StoredActionQueueItem, "action_id" | "created_at" | "updated_at">): string {
    return `${action.created_at || action.updated_at || ""}:${action.action_id}`;
}

function findOutreachRecipientConflict(
    action: OutreachRecipientDedupeInput,
    options: { priorOnly?: boolean } = {},
): StoredActionQueueItem | undefined {
    if (!isOutreachRecipientDedupeAction(action)) return undefined;
    const actionSortKey = `${action.created_at || action.updated_at || ""}:${action.action_id || ""}`;

    return loadActionQueue()
        .filter((existing) =>
            existing.action_id !== action.action_id
            && existing.target_id === action.target_id
            && OUTREACH_RECIPIENT_DEDUPE_STATUSES.has(existing.status)
            && isOutreachRecipientDedupeAction(existing)
            && (!options.priorOnly || dedupeSortKey(existing) < actionSortKey)
        )
        .sort((left, right) => dedupeSortKey(left).localeCompare(dedupeSortKey(right)))[0];
}

function outreachRecipientConflictReason(conflict: StoredActionQueueItem): string {
    return `Duplicate outreach recipient: target already has send_message action ${conflict.action_id}`
        + ` on account ${conflict.account_id} with status ${conflict.status}`;
}

function outreachRecipientConflictPayload(conflict: StoredActionQueueItem): JsonRecord {
    return {
        skipped_reason: "duplicate_outreach_recipient",
        duplicate_action_id: conflict.action_id,
        duplicate_account_id: conflict.account_id,
        duplicate_status: conflict.status,
        duplicate_created_at: conflict.created_at,
        duplicate_updated_at: conflict.updated_at,
    };
}

function relinkInviteCandidateToExistingAction(
    candidate: StoredInviteCandidate,
    action: StoredActionQueueItem,
    timestamp: string,
): StoredInviteCandidate {
    const actionTimestamp = action.executed_at ?? action.started_at ?? action.approved_at ?? action.updated_at ?? timestamp;
    const status = action.status === "success" ? "sent" : "queued";
    const updated = saveInviteCandidate({
        ...candidate,
        approval_status: status,
        action_id: action.action_id,
        queued_at: candidate.queued_at ?? action.approved_at ?? action.created_at,
        sent_at: status === "sent" ? candidate.sent_at ?? actionTimestamp : candidate.sent_at,
        updated_at: timestamp,
    });
    saveInviteWorkflowEvent({
        candidate_id: updated.candidate_id,
        event_type: status === "sent" ? "sent" : "queued",
        event_payload: {
            action_id: action.action_id,
            action_status: action.status,
            relinked_existing_action: true,
        },
    });
    return updated;
}

function syncInviteCandidateForAction(action: StoredActionQueueItem): StoredInviteCandidate | undefined {
    const candidateId = inviteCandidateIdFromAction(action);
    if (!candidateId) return undefined;

    const candidate = getInviteCandidate(candidateId);
    if (!candidate) return undefined;

    const timestamp = action.executed_at ?? action.updated_at ?? nowIso();
    const eventPayload = {
        action_id: action.action_id,
        action_status: action.status,
        reason: action.reason,
        error: action.error,
    };

    if (action.status === "success") {
        if (candidate.approval_status === "sent" && candidate.sent_at) return candidate;
        const updated = saveInviteCandidate({
            ...candidate,
            approval_status: "sent",
            sent_at: candidate.sent_at ?? timestamp,
            updated_at: timestamp,
        });
        saveInviteWorkflowEvent({ candidate_id: updated.candidate_id, event_type: "sent", event_payload: eventPayload });
        return updated;
    }

    if (action.status === "failed" || action.status === "blocked") {
        if (candidate.approval_status === "failed" && candidate.failed_at) return candidate;
        const updated = saveInviteCandidate({
            ...candidate,
            approval_status: "failed",
            failed_at: candidate.failed_at ?? timestamp,
            updated_at: timestamp,
        });
        saveInviteWorkflowEvent({ candidate_id: updated.candidate_id, event_type: "failed", event_payload: eventPayload });
        return updated;
    }

    if (action.status === "skipped") {
        if (candidate.approval_status === "skipped" && candidate.skipped_at) return candidate;
        const updated = saveInviteCandidate({
            ...candidate,
            approval_status: "skipped",
            skipped_at: candidate.skipped_at ?? timestamp,
            reason: action.reason ?? candidate.reason,
            updated_at: timestamp,
        });
        saveInviteWorkflowEvent({ candidate_id: updated.candidate_id, event_type: "skipped", event_payload: eventPayload });
        return updated;
    }

    return undefined;
}

function saveActionQueueItemAndSyncInvite(action: StoredActionQueueItem): StoredActionQueueItem {
    const saved = saveActionQueueItem(action);
    syncInviteCandidateForAction(saved);
    return saved;
}

function claimActionForRun(action: StoredActionQueueItem): StoredActionQueueItem | undefined {
    const latest = getActionQueueItem(action.action_id) ?? action;
    if (latest.status === "running" && !isStaleRunningAction(latest)) return undefined;
    if (latest.status === "running" && isStaleRunningAction(latest)) {
        updateActionFailure(latest, "failed", `Running action timed out after ${ACTION_RUNNING_TIMEOUT_MS}ms`);
        return undefined;
    }

    const timestamp = nowIso();
    return saveActionQueueItem({
        ...latest,
        status: "running",
        started_at: timestamp,
        updated_at: timestamp,
        claimed_by: WORKER_ID,
        attempt_count: (latest.attempt_count ?? 0) + 1,
    });
}

function updateActionFailure(
    action: StoredActionQueueItem,
    status: Phase1ActionStatus,
    reason: string,
    result?: unknown,
): StoredActionQueueItem {
    const updated = {
        ...action,
        status,
        reason,
        result,
        error: status === "failed" || status === "blocked" ? reason : action.error,
        updated_at: nowIso(),
        executed_at: action.executed_at ?? nowIso(),
    };
    saveActionQueueItemAndSyncInvite(updated);
    if (status === "failed" || status === "blocked") {
        saveNotification({
            notification_id: makePhase1Id("noti"),
            type: "queue_failed",
            owner: getZaloAccount(action.account_id)?.owner,
            account_id: action.account_id,
            message: `Phase1 action ${action.action_id} ${status}: ${reason}`,
            status: "sent",
            created_at: nowIso(),
            metadata: { action_id: action.action_id },
        });
    }
    return updated;
}

async function executeAction(action: StoredActionQueueItem): Promise<StoredActionQueueItem> {
    const latest = getActionQueueItem(action.action_id) ?? action;
    const guard = canRunAction(latest);
    if (guard.ok === false) return updateActionFailure(latest, guard.status, guard.reason);

    const running = claimActionForRun(latest);
    if (!running) {
        return updateActionFailure(latest, "blocked", "Action is already claimed by another worker");
    }

    const recipientConflict = findOutreachRecipientConflict(running, { priorOnly: true });
    if (recipientConflict) {
        return updateActionFailure(
            running,
            "skipped",
            outreachRecipientConflictReason(recipientConflict),
            outreachRecipientConflictPayload(recipientConflict),
        );
    }

    const api = getApiForAction(running);
    if (!api) return updateActionFailure(running, "blocked", `No active session for account "${running.account_id}"`);

    try {
        let result: unknown;
        switch (running.type) {
            case "resolve_phone": {
                const phone = normalizePhone(running.target_id);
                const useBulk = running.payload?.use_bulk !== false && typeof api.getMultiUsersByPhones === "function";
                const raw = useBulk ? await api.getMultiUsersByPhones(phone) : await api.findUser(phone);
                const resolved = isRecord(raw) && isRecord(raw[phone]) ? raw[phone] : raw;
                const existing = getPhoneLead(phone);
                const timestamp = nowIso();
                savePhoneLead({
                    phone,
                    source_id: existing?.source_id,
                    zalo_uid: extractUserId(resolved),
                    profile_name: extractDisplayName(resolved),
                    friend_status: extractFriendStatus(resolved),
                    segment: existing?.segment,
                    stage: existing?.stage ?? "new_lead",
                    last_touch_at: existing?.last_touch_at,
                    next_follow_up_at: existing?.next_follow_up_at,
                    raw: resolved,
                    created_at: existing?.created_at ?? timestamp,
                    updated_at: timestamp,
                });
                result = resolved;
                break;
            }
            case "inspect_group": {
                const link = String(running.payload?.group_link ?? running.target_id);
                const sourceId = typeof running.payload?.source_id === "string" ? running.payload.source_id : undefined;
                const candidate = await inspectGroupLink(api, link, sourceId);
                result = candidate.raw;
                break;
            }
            case "join_group": {
                const link = String(running.payload?.group_link ?? running.target_id);
                result = await api.joinGroupLink(link);
                const existing = getGroupCandidate(link);
                if (existing) {
                    saveGroupCandidate({
                        ...existing,
                        status: "joined",
                        raw: { inspected: existing.raw, join_result: result },
                        updated_at: nowIso(),
                    });
                }
                break;
            }
            case "scan_group_member": {
                const identifier = running.target_id;
                let candidate = getGroupCandidate(identifier);
                const payloadGroupLink = typeof running.payload?.group_link === "string" ? running.payload.group_link : undefined;
                const groupLink = payloadGroupLink ?? candidate?.group_link ?? (isGroupLink(identifier) ? identifier : undefined);
                if (!candidate && groupLink) candidate = getGroupCandidate(groupLink);
                let groupId = candidate?.group_id ?? (isGroupLink(identifier) ? "" : identifier);
                const sourceId = typeof running.payload?.source_id === "string"
                    ? running.payload.source_id
                    : candidate?.source_id;
                let members: StoredGroupMember[] = [];
                let totalCandidates = 0;
                let fallbackReason: string | undefined;

                if (groupLink && !groupId) {
                    candidate = await inspectGroupLink(api, groupLink, sourceId);
                    groupId = candidate.group_id ?? "";
                }

                try {
                    if (!groupId) throw new Error("Cannot resolve group_id from group link");
                    const info = await api.getGroupInfo(groupId);
                    const infoMap = isRecord(info) && isRecord(info.gridInfoMap) ? info.gridInfoMap : {};
                    const group: JsonRecord = isRecord(infoMap[groupId]) ? infoMap[groupId] : {};
                    const memberIds = Array.isArray(group.memVerList)
                        ? group.memVerList.map((item: unknown) => String(item).split("_")[0]).filter(Boolean)
                        : [];
                    const maxMembers = positiveNumber(running.payload?.max_members, memberIds.length);
                    const selected = memberIds.slice(0, maxMembers);
                    const membersRaw = selected.length ? await api.getGroupMembersInfo(selected) : { profiles: {} };
                    const profiles = isRecord(membersRaw) && isRecord(membersRaw.profiles) ? membersRaw.profiles : {};
                    const timestamp = nowIso();
                    members = Object.entries(profiles).map(([uid, profile]) => ({
                        group_id: groupId,
                        zalo_uid: uid.split("_")[0],
                        name: extractDisplayName(profile),
                        source_id: sourceId,
                        stage: "new_lead",
                        tags: [],
                        raw: profile,
                        created_at: timestamp,
                        updated_at: timestamp,
                    }));
                    totalCandidates = memberIds.length;
                    if (!members.length) {
                        const maxMembers = positiveNumber(running.payload?.max_members, 1000);
                        if (groupLink) {
                            const fallback = await scanMembersFromGroupLink(api, groupLink, groupId, sourceId, maxMembers);
                            if (fallback.members.length) {
                                fallbackReason = `getGroupInfo returned no member profiles; used group link currentMems fallback (${fallback.pageCount} pages)`;
                                members = fallback.members;
                                totalCandidates = fallback.totalCandidates;
                            }
                        } else {
                            const fallbackMembers = extractGroupMembersFromRaw(candidate?.raw, groupId, sourceId);
                            if (fallbackMembers.length) {
                                fallbackReason = "getGroupInfo returned no member profiles; used group link currentMems fallback";
                                members = fallbackMembers.slice(0, maxMembers);
                                totalCandidates = fallbackMembers.length;
                            }
                        }
                    }
                } catch (error) {
                    fallbackReason = error instanceof Error ? error.message : String(error);
                    const maxMembers = positiveNumber(running.payload?.max_members, 1000);
                    if (groupLink && groupId) {
                        const fallback = await scanMembersFromGroupLink(api, groupLink, groupId, sourceId, maxMembers);
                        members = fallback.members;
                        totalCandidates = fallback.totalCandidates;
                        if (members.length) {
                            fallbackReason = `${fallbackReason}; used group link currentMems fallback (${fallback.pageCount} pages)`;
                        }
                    } else {
                        members = extractGroupMembersFromRaw(candidate?.raw, groupId || identifier, sourceId).slice(0, maxMembers);
                        totalCandidates = members.length;
                    }
                }

                const timestamp = nowIso();
                saveGroupMembers(members.map((member) => ({ ...member, updated_at: timestamp })));
                result = { group_id: groupId, scanned: members.length, total_candidates: totalCandidates, fallback_reason: fallbackReason };
                break;
            }
            case "send_message": {
                const messageTemplate = String(running.payload?.message ?? running.payload?.msg ?? "");
                const rendered = await renderMessageForAction(api, running, messageTemplate);
                const message = rendered.message;
                const attachments = normalizeAttachmentPaths(running.payload?.attachments ?? running.payload?.attachment_paths);
                result = await api.sendMessage(
                    attachments.length ? { msg: message, attachments } : message,
                    running.target_id,
                    THREAD_TYPE_USER,
                );
                saveConversationEvent({
                    event_id: makePhase1Id("evt"),
                    account_id: running.account_id,
                    thread_id: running.target_id,
                    thread_type: "user",
                    direction: "outbound",
                    message_text: message,
                    attachments: attachments.length ? attachments : undefined,
                    campaign_id: running.campaign_id,
                    raw: { action_id: running.action_id, result, message_template: messageTemplate, variables: rendered.variables },
                    created_at: nowIso(),
                });
                break;
            }
            case "post_group": {
                const messageTemplate = String(running.payload?.message ?? running.payload?.msg ?? "");
                const rendered = renderGroupPostForAction(running, messageTemplate);
                const message = rendered.message;
                const attachments = normalizeAttachmentPaths(running.payload?.attachments ?? running.payload?.attachment_paths);
                result = await api.sendMessage(
                    attachments.length ? { msg: message, attachments } : message,
                    running.target_id,
                    THREAD_TYPE_GROUP,
                );
                saveConversationEvent({
                    event_id: makePhase1Id("evt"),
                    account_id: running.account_id,
                    thread_id: running.target_id,
                    thread_type: "group",
                    direction: "outbound",
                    message_text: message,
                    attachments: attachments.length ? attachments : undefined,
                    campaign_id: running.campaign_id,
                    raw: { action_id: running.action_id, result, message_template: messageTemplate, variables: rendered.variables },
                    created_at: nowIso(),
                });
                break;
            }
            case "send_friend_request": {
                const message = String(running.payload?.message ?? running.payload?.msg ?? "");
                result = await api.sendFriendRequest(message, running.target_id);
                break;
            }
            case "invite_group": {
                const groupIds = toStringArray(running.payload?.group_ids ?? running.payload?.group_id);
                result = await api.inviteUserToGroups(running.target_id, groupIds);
                break;
            }
            case "update_profile": {
                const profileSetId = typeof running.payload?.profile_set_id === "string" ? running.payload.profile_set_id : undefined;
                const profileSet = profileSetId ? getProfileSet(profileSetId) : undefined;
                const response: JsonRecord = {};
                const avatarPath = String(running.payload?.avatar_path ?? profileSet?.avatar_path ?? "");
                const bio = String(running.payload?.bio ?? profileSet?.bio ?? "");
                if (avatarPath) response.avatar = await api.changeAccountAvatar(avatarPath);
                if (bio && typeof api.updateProfileBio === "function") response.bio = await api.updateProfileBio(bio);
                if (isRecord(running.payload?.profile)) {
                    response.profile = await api.updateProfile({
                        profile: running.payload.profile,
                    } as Parameters<API["updateProfile"]>[0]);
                }
                result = response;
                break;
            }
        }

        return saveActionQueueItemAndSyncInvite({
            ...running,
            status: "success",
            result,
            reason: undefined,
            error: undefined,
            executed_at: nowIso(),
            updated_at: nowIso(),
        });
    } catch (error) {
        const reason = errorMessage(error);
        if (running.type === "send_message" && isRecipientStrangerMessageBlockedError(error)) {
            return updateActionFailure(
                running,
                "skipped",
                `Recipient blocks stranger messages: ${reason}`,
                { skipped_reason: "recipient_blocks_stranger_messages", error: reason },
            );
        }
        return updateActionFailure(running, "failed", reason);
    }
}

function createAction(input: {
    type: Phase1ActionType;
    account_id: string;
    target_type: Phase1TargetType;
    target_id: string;
    campaign_id?: string;
    template_id?: string;
    payload?: Record<string, unknown>;
}): StoredActionQueueItem {
    const timestamp = nowIso();
    const action: StoredActionQueueItem = {
        action_id: makePhase1Id("act"),
        type: input.type,
        account_id: input.account_id,
        target_type: input.target_type,
        target_id: input.target_id,
        campaign_id: input.campaign_id,
        template_id: input.template_id,
        payload: input.payload,
        status: "queued",
        content_hash: contentHash(actionContent({ ...input, action_id: "", status: "queued", created_at: "", updated_at: "" })),
        created_at: timestamp,
        updated_at: timestamp,
    };
    return saveActionQueueItem(action);
}

async function executeActionsSequential(actions: StoredActionQueueItem[]): Promise<StoredActionQueueItem[]> {
    const executed: StoredActionQueueItem[] = [];
    for (const action of actions) {
        const result = await executeAction(action);
        executed.push(result);
        if (
            result.status === "failed"
            && typeof result.error === "string"
            && /thử lại vào|retry|rate|too many|quá nhiều|quota|limit/i.test(result.error)
        ) {
            break;
        }
    }
    return executed;
}

async function executeActionsSequentialWithDelay(
    actions: StoredActionQueueItem[],
    delayMs: number,
    jitterMs: number,
): Promise<StoredActionQueueItem[]> {
    const executed: StoredActionQueueItem[] = [];
    for (const [index, action] of actions.entries()) {
        const result = await executeAction(action);
        executed.push(result);
        if (
            result.status === "failed"
            && typeof result.error === "string"
            && /retry|rate|too many|spam|limit|quota/i.test(result.error)
        ) {
            break;
        }
        if (index < actions.length - 1) {
            const jitter = jitterMs ? Math.floor(Math.random() * jitterMs) : 0;
            await sleep(delayMs + jitter);
        }
    }
    return executed;
}

function nextRunnableAction(accountId?: string): StoredActionQueueItem | undefined {
    recoverStaleRunningActions();
    return loadActionQueue()
        .filter((action) => !accountId || action.account_id === accountId)
        .filter((action) => action.status === "approved" || (!OUTBOUND_ACTIONS.has(action.type) && action.status === "queued"))
        .sort((left, right) => left.created_at.localeCompare(right.created_at))[0];
}

function countBy<T extends string>(items: T[]): Record<string, number> {
    return items.reduce<Record<string, number>>((acc, item) => {
        acc[item] = (acc[item] ?? 0) + 1;
        return acc;
    }, {});
}

function refreshSlaNotifications(): StoredNotification[] {
    const existing = loadNotifications();
    const existingKeys = new Set(
        existing
            .filter((item) => item.type === "sla_overdue")
            .map((item) => `${item.account_id ?? ""}:${item.thread_id ?? ""}`),
    );
    const cutoff = Date.now() - SLA_MINUTES * 60 * 1000;
    const created: StoredNotification[] = [];
    const latestByThread = new Map<string, StoredConversationEvent>();

    for (const event of loadConversationEvents()) {
        const key = `${event.account_id}:${event.thread_id}`;
        const current = latestByThread.get(key);
        if (!current || Date.parse(event.created_at) > Date.parse(current.created_at)) {
            latestByThread.set(key, event);
        }
    }

    for (const [key, event] of latestByThread) {
        if (event.direction !== "inbound") continue;
        if (Date.parse(event.created_at) > cutoff) continue;
        if (existingKeys.has(key)) continue;
        existingKeys.add(key);
        created.push(
            saveNotification({
                notification_id: makePhase1Id("noti"),
                type: "sla_overdue",
                owner: getZaloAccount(event.account_id)?.owner,
                account_id: event.account_id,
                thread_id: event.thread_id,
                message: `Inbox ${event.thread_id} is over ${SLA_MINUTES} minutes SLA`,
                status: "sent",
                created_at: nowIso(),
                metadata: { event_id: event.event_id },
            }),
        );
    }

    return created;
}

function buildGroupScanProgress() {
    const groups = loadGroupCandidates();
    const members = loadGroupMembers();
    const actions = loadActionQueue().filter((action) =>
        action.type === "inspect_group" || action.type === "join_group" || action.type === "scan_group_member"
    );
    const scannedGroupIds = new Set(members.map((member) => member.group_id));
    const inspected = groups.filter((group) => group.status !== "new" || !!group.group_id).length;
    const joined = groups.filter((group) => group.status === "joined").length;
    const scannedGroups = groups.filter((group) => group.group_id && scannedGroupIds.has(group.group_id)).length;
    const total = groups.length;

    return {
        total_groups: total,
        inspected_groups: inspected,
        joined_groups: joined,
        scanned_groups: scannedGroups,
        scanned_members: members.length,
        inspect_percent: total ? Math.round((inspected / total) * 100) : 0,
        scan_percent: total ? Math.round((scannedGroups / total) * 100) : 0,
        pending_actions: actions.filter((action) => action.status === "queued" || action.status === "approved").length,
        running_actions: actions.filter((action) => action.status === "running").length,
        by_status: countBy(groups.map((group) => group.status)),
        by_action_status: countBy(actions.map((action) => action.status)),
    };
}

function buildFriendRequestStats(accountId?: string) {
    const today = todayPrefix();
    const actions = loadActionQueue().filter((action) =>
        action.type === "send_friend_request" && (!accountId || action.account_id === accountId)
    );
    const accounts = listMergedAccounts()
        .filter((account) => !accountId || account.account_id === accountId)
        .map((account) => {
            const accountActions = actions.filter((action) => action.account_id === account.account_id);
            const sentToday = accountActions.filter((action) =>
                action.status === "success" && !!action.executed_at?.startsWith(today)
            ).length;
            const limit = getDailyLimit(account, "send_friend_request");
            return {
                account_id: account.account_id,
                display_name: account.display_name,
                status: account.status,
                daily_limit: limit,
                sent_today: sentToday,
                remaining_today: Math.max(0, limit - sentToday),
                queued: accountActions.filter((action) => action.status === "queued").length,
                approved: accountActions.filter((action) => action.status === "approved").length,
                running: accountActions.filter((action) => action.status === "running").length,
                success: accountActions.filter((action) => action.status === "success").length,
                failed: accountActions.filter((action) => action.status === "failed" || action.status === "blocked").length,
            };
        });

    return {
        total: actions.length,
        by_status: countBy(actions.map((action) => action.status)),
        pending: actions.filter((action) => action.status === "queued" || action.status === "approved").length,
        running: actions.filter((action) => action.status === "running").length,
        success: actions.filter((action) => action.status === "success").length,
        failed: actions.filter((action) => action.status === "failed" || action.status === "blocked").length,
        today: {
            sent: actions.filter((action) => action.status === "success" && !!action.executed_at?.startsWith(today)).length,
            failed: actions.filter((action) =>
                (action.status === "failed" || action.status === "blocked") && !!action.executed_at?.startsWith(today)
            ).length,
        },
        accounts,
    };
}

function inviteGroupIds(action: StoredActionQueueItem): string[] {
    return toStringArray(action.payload?.group_ids ?? action.payload?.group_id);
}

function inviteActionTimestamp(action: StoredActionQueueItem): string {
    return action.executed_at ?? action.started_at ?? action.approved_at ?? action.updated_at ?? action.created_at;
}

function isQuotaLikeInviteError(action: StoredActionQueueItem): boolean {
    const text = `${action.error ?? ""} ${action.reason ?? ""}`;
    return /MAX_QUOTA|quota|rate|too many|quá nhiều|limit/i.test(text);
}

function buildGroupInviteStats(accountId?: string, recentLimit = 50) {
    recoverStaleRunningActions();

    const today = todayPrefix();
    const actions = loadActionQueue().filter((action) =>
        action.type === "invite_group" && (!accountId || action.account_id === accountId)
    );
    const failedStatuses = new Set<Phase1ActionStatus>(["failed", "blocked"]);
    const isFailed = (action: StoredActionQueueItem) => failedStatuses.has(action.status);
    const accountsById = new Map(listMergedAccounts().map((account) => [account.account_id, account]));
    const accountIds = new Set<string>([
        ...Array.from(accountsById.keys()).filter((id) => !accountId || id === accountId),
        ...actions.map((action) => action.account_id),
    ]);
    const accounts = Array.from(accountIds)
        .map((id) => {
            const account = accountsById.get(id) ?? getZaloAccount(id);
            const accountActions = actions.filter((action) => action.account_id === id);
            const sentToday = accountActions.filter((action) =>
                action.status === "success" && !!action.executed_at?.startsWith(today)
            ).length;
            const failedToday = accountActions.filter((action) =>
                isFailed(action) && !!(action.executed_at ?? action.updated_at)?.startsWith(today)
            ).length;
            const quotaErrors = accountActions.filter(isQuotaLikeInviteError).length;
            const lastFailed = accountActions
                .filter((action) => isFailed(action) && (action.error || action.reason))
                .sort((left, right) => inviteActionTimestamp(right).localeCompare(inviteActionTimestamp(left)))[0];
            const lastActionAt = accountActions
                .map(inviteActionTimestamp)
                .sort((left, right) => right.localeCompare(left))[0];
            const dailyLimit = account ? getDailyLimit(account, "invite_group") : DEFAULT_DAILY_LIMITS.invite_group;

            return {
                account_id: id,
                display_name: account?.display_name,
                own_id: account?.own_id,
                status: account?.status ?? "unknown",
                session_active: !!getSession(id),
                daily_limit: dailyLimit,
                sent_today: sentToday,
                failed_today: failedToday,
                remaining_today: Math.max(0, dailyLimit - sentToday),
                total: accountActions.length,
                by_status: countBy(accountActions.map((action) => action.status)),
                queued: accountActions.filter((action) => action.status === "queued").length,
                approved: accountActions.filter((action) => action.status === "approved").length,
                running: accountActions.filter((action) => action.status === "running").length,
                success: accountActions.filter((action) => action.status === "success").length,
                failed: accountActions.filter(isFailed).length,
                quota_errors: quotaErrors,
                last_action_at: lastActionAt,
                last_error: lastFailed?.error ?? lastFailed?.reason,
            };
        })
        .sort((left, right) =>
            Number(right.total || 0) - Number(left.total || 0)
            || String(right.last_action_at ?? "").localeCompare(String(left.last_action_at ?? ""))
            || left.account_id.localeCompare(right.account_id)
        );
    const recent = actions
        .slice()
        .sort((left, right) => inviteActionTimestamp(right).localeCompare(inviteActionTimestamp(left)))
        .slice(0, Math.min(Math.floor(positiveNumber(recentLimit, 50)), 200))
        .map((action) => {
            const account = accountsById.get(action.account_id) ?? getZaloAccount(action.account_id);
            return {
                action_id: action.action_id,
                account_id: action.account_id,
                display_name: account?.display_name,
                status: action.status,
                target_uid: action.target_id,
                target_group_ids: inviteGroupIds(action),
                source_group_id: typeof action.payload?.source_group_id === "string" ? action.payload.source_group_id : undefined,
                campaign_id: action.campaign_id,
                created_at: action.created_at,
                approved_at: action.approved_at,
                started_at: action.started_at,
                executed_at: action.executed_at,
                updated_at: action.updated_at,
                error: action.error,
                reason: action.reason,
                quota_like_error: isQuotaLikeInviteError(action),
            };
        });

    return {
        total: actions.length,
        by_status: countBy(actions.map((action) => action.status)),
        pending: actions.filter((action) => action.status === "queued" || action.status === "approved").length,
        running: actions.filter((action) => action.status === "running").length,
        success: actions.filter((action) => action.status === "success").length,
        failed: actions.filter(isFailed).length,
        quota_errors: actions.filter(isQuotaLikeInviteError).length,
        today: {
            sent: actions.filter((action) => action.status === "success" && !!action.executed_at?.startsWith(today)).length,
            failed: actions.filter((action) => isFailed(action) && !!(action.executed_at ?? action.updated_at)?.startsWith(today)).length,
            quota_errors: actions.filter((action) =>
                isQuotaLikeInviteError(action) && !!(action.executed_at ?? action.updated_at)?.startsWith(today)
            ).length,
        },
        accounts,
        recent,
    };
}

function messageCampaignContentHash(message: string, attachments: string[]): string | undefined {
    return contentHash({ message, attachments });
}

function messageCampaignDeliveryKey(
    campaignId: string,
    targetId: string,
    templateId?: string,
    messageHash?: string,
): string {
    return `${campaignId}:${templateId ? `tpl:${templateId}` : `hash:${messageHash ?? ""}`}:${targetId}`;
}

function actionMessageCampaignDeliveryKey(action: StoredActionQueueItem): string | undefined {
    if (action.type !== "send_message" || !action.campaign_id) return undefined;
    return messageCampaignDeliveryKey(action.campaign_id, action.target_id, action.template_id, action.content_hash);
}

function normalizeTemplateVariableKey(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");
}

function messageTemplateKeys(template: string): string[] {
    return Array.from(new Set(
        Array.from(template.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g))
            .map((match) => String(match[1] ?? "").trim())
            .filter(Boolean),
    ));
}

function templateVariableText(value: unknown): string | undefined {
    if (value === undefined || value === null) return undefined;
    if (typeof value === "string") return value;
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
    if (typeof value === "boolean") return value ? "true" : "false";
    if (value instanceof Date) return value.toISOString();
    if (Array.isArray(value)) return value.map((item) => templateVariableText(item)).filter(Boolean).join(", ");
    if (typeof value === "object") return JSON.stringify(value);
    return undefined;
}

function templateVariablesFromRecord(value: unknown): Record<string, string> {
    if (!isRecord(value)) return {};
    const variables: Record<string, string> = {};
    for (const [key, rawValue] of Object.entries(value)) {
        const text = templateVariableText(rawValue);
        if (text !== undefined) variables[key] = text;
    }
    return variables;
}

function templateVariablesFromPayload(payload: Record<string, unknown> | undefined): Record<string, string> {
    if (!payload) return {};
    return {
        ...templateVariablesFromRecord(payload.template_variables),
        ...templateVariablesFromRecord(payload.templateVariables),
        ...templateVariablesFromRecord(payload.variables),
        ...templateVariablesFromRecord(payload.template_row),
        ...templateVariablesFromRecord(payload.templateRow),
    };
}

function templateVariablesFromBody(body: JsonRecord): Record<string, string> {
    return {
        ...templateVariablesFromRecord(body.template_variables),
        ...templateVariablesFromRecord(body.templateVariables),
        ...templateVariablesFromRecord(body.variables),
    };
}

function templateVariableLookup(variables: Record<string, string>, key: string): string | undefined {
    if (Object.prototype.hasOwnProperty.call(variables, key)) return variables[key];
    const normalizedKey = normalizeTemplateVariableKey(key);
    if (!normalizedKey) return undefined;
    for (const [variableKey, value] of Object.entries(variables)) {
        if (normalizeTemplateVariableKey(variableKey) === normalizedKey) return value;
    }
    return undefined;
}

function renderMessageTemplate(template: string, variables: Record<string, string>): string {
    return template.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (_match, rawKey: string) =>
        templateVariableLookup(variables, String(rawKey ?? "").trim()) ?? "",
    );
}

function unresolvedMessageTemplateKeys(template: string, variables: Record<string, string>): string[] {
    return messageTemplateKeys(template).filter((key) => templateVariableLookup(variables, key) === undefined);
}

function templateVariablesByTarget(value: unknown, targetKeys: string[]): Map<string, Record<string, string>> {
    const rows = Array.isArray(value)
        ? value.filter(isRecord)
        : isRecord(value)
            ? Object.entries(value)
                .map(([targetId, row]) => isRecord(row) ? { target_id: targetId, ...row } : { target_id: targetId, value: row })
            : [];
    const result = new Map<string, Record<string, string>>();
    for (const row of rows) {
        const variables = templateVariablesFromRecord(row);
        const targetId = targetKeys
            .map((key) => templateVariableLookup(variables, key))
            .find((item) => !!item);
        if (targetId) result.set(targetId, variables);
    }
    return result;
}

function targetTemplateVariables(
    targetId: string,
    globalVariables: Record<string, string>,
    variablesByTarget: Map<string, Record<string, string>>,
): Record<string, string> {
    return {
        ...globalVariables,
        ...(variablesByTarget.get(targetId) ?? {}),
    };
}

function hasTemplateVariables(variables: Record<string, string>): boolean {
    return Object.keys(variables).length > 0;
}

function baseActionTemplateVariables(action: StoredActionQueueItem): Record<string, string> {
    return {
        account_id: action.account_id,
        target_id: action.target_id,
        target_type: action.target_type,
        campaign_id: action.campaign_id ?? "",
        template_id: action.template_id ?? "",
        action_id: action.action_id,
    };
}

function findGroupMemberForTarget(uid: string, sourceGroupId?: string): StoredGroupMember | undefined {
    const members = loadGroupMembers()
        .filter((member) => member.zalo_uid === uid && (!sourceGroupId || member.group_id === sourceGroupId))
        .sort((left, right) => String(right.updated_at ?? "").localeCompare(String(left.updated_at ?? "")));
    return members[0];
}

function firstNameOf(name?: string): string {
    const parts = String(name ?? "").trim().split(/\s+/).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : "";
}

async function renderMessageForAction(
    api: SessionApi,
    action: StoredActionQueueItem,
    template: string,
): Promise<{ message: string; variables: Record<string, string> }> {
    const keys = messageTemplateKeys(template);
    const customVariables = templateVariablesFromPayload(action.payload);
    if (!keys.length) return { message: template, variables: customVariables };

    const sourceGroupId = typeof action.payload?.source_group_id === "string" ? action.payload.source_group_id : undefined;
    const member = findGroupMemberForTarget(action.target_id, sourceGroupId);
    let profile: unknown = member?.raw;
    let name = member?.name ?? extractDisplayName(profile) ?? "";
    let gender = member?.gender ?? extractGenderCode(profile);
    const needsProfile = keys.some((key) =>
        ["name", "display_name", "first_name", "gender", "gender_code", "salutation", "pronoun", "anh_chi"].includes(key)
    );

    if (needsProfile && (!gender || !name) && typeof api.getUserInfo === "function") {
        try {
            const raw = await api.getUserInfo(action.target_id);
            const fetchedProfile = pickProfileForUid(raw, action.target_id);
            if (fetchedProfile) {
                profile = fetchedProfile;
                name = name || extractDisplayName(fetchedProfile) || "";
                gender = gender ?? extractGenderCode(fetchedProfile);
                updateStoredGroupMemberProfiles([action.target_id], new Map([[action.target_id, fetchedProfile]]), sourceGroupId);
            }
        } catch {
            // Message rendering should not block sending when profile enrichment is unavailable.
        }
    }

    const resolvedGender = gender ?? "unknown";
    const displayName = name || extractDisplayName(profile) || "";
    const variables: Record<string, string> = {
        ...baseActionTemplateVariables(action),
        zalo_uid: action.target_id,
        uid: action.target_id,
        group_id: sourceGroupId ?? "",
        name: displayName,
        display_name: displayName,
        first_name: firstNameOf(displayName),
        gender: genderLabel(resolvedGender),
        gender_code: resolvedGender,
        salutation: genderSalutation(resolvedGender),
        pronoun: genderSalutation(resolvedGender),
        anh_chi: genderSalutation(resolvedGender),
        ...customVariables,
    };

    return { message: renderMessageTemplate(template, variables), variables };
}

function groupTemplateVariablesForAction(action: StoredActionQueueItem): Record<string, string> {
    const group = loadInviteSourceGroups().find((item) => item.source_group_id === action.target_id);
    return {
        ...baseActionTemplateVariables(action),
        group_id: action.target_id,
        source_group_id: action.target_id,
        group_name: group?.source_group_name ?? action.target_id,
        source_group_name: group?.source_group_name ?? "",
        source_link: group?.source_link ?? "",
        source_account: group?.source_account ?? "",
        owner_account: group?.source_account ?? "",
        canonical_cluster: group?.canonical_cluster ?? "",
        classification: group?.classification ?? "",
        priority: group?.priority ?? "",
        recommended_target_group: group?.recommended_target_group ?? "",
        matched_target_group_id: group?.matched_target_group_id ?? "",
        member_count: group?.member_count !== undefined ? String(group.member_count) : "",
        conversion_score: group?.conversion_score !== undefined ? String(group.conversion_score) : "",
        access_status: group?.access_status ?? "",
        status: group?.status ?? "",
        ...templateVariablesFromPayload(action.payload),
    };
}

function renderGroupPostForAction(action: StoredActionQueueItem, template: string): { message: string; variables: Record<string, string> } {
    const variables = groupTemplateVariablesForAction(action);
    return { message: renderMessageTemplate(template, variables), variables };
}

function resolveMessageCampaignAccounts(body: JsonRecord): {
    accounts: StoredZaloAccount[];
    rejected: JsonRecord[];
} {
    const requestedIds = normalizeAccountIdList(
        body.account_ids ?? body.accountIds ?? body.accounts ?? body.account_id ?? body.accountId,
    );
    const ids = requestedIds.length
        ? requestedIds
        : listMergedAccounts()
            .filter((account) => account.status === "active")
            .map((account) => account.account_id);
    const accounts: StoredZaloAccount[] = [];
    const rejected: JsonRecord[] = [];

    for (const accountId of ids) {
        const session = getSession(accountId);
        const account = getOrCreateAccount(accountId) ?? getZaloAccount(accountId);
        if (!account) {
            rejected.push({ account_id: accountId, reason: "not_configured" });
            continue;
        }
        if (account.status !== "active") {
            rejected.push({ account_id: accountId, status: account.status, reason: "not_active" });
            continue;
        }

        accounts.push({
            ...account,
            own_id: account.own_id ?? session?.ownId,
            display_name: account.display_name ?? session?.displayName,
        });
    }

    return { accounts, rejected };
}

function validateActiveInviteSendingAccount(
    accountId: string,
): { ok: true; account: StoredZaloAccount } | { ok: false; reason: string } {
    const account = getOrCreateAccount(accountId);
    if (!account) return { ok: false, reason: "not_configured" };
    if (account.status !== "active") return { ok: false, reason: `account_status_${account.status}` };
    const session = getSession(account.account_id);
    if (!session) return { ok: false, reason: "no_active_session" };

    return {
        ok: true,
        account: {
            ...account,
            own_id: account.own_id ?? session.ownId,
            display_name: account.display_name ?? session.displayName,
        },
    };
}

function accountMessageCapacity(account: StoredZaloAccount, perAccountLimit: number): JsonRecord {
    recoverStaleRunningActions();

    const today = todayPrefix();
    const accountActions = loadActionQueue().filter((action) =>
        action.account_id === account.account_id && action.type === "send_message"
    );
    const sentToday = accountActions.filter((action) =>
        action.status === "success" && !!action.executed_at?.startsWith(today)
    ).length;
    const pendingReserved = accountActions.filter((action) =>
        action.status === "queued"
        || action.status === "approved"
        || (action.status === "running" && !isStaleRunningAction(action))
    ).length;
    const dailyLimit = getDailyLimit(account, "send_message");
    const remainingDaily = Math.max(0, dailyLimit - sentToday - pendingReserved);
    return {
        account_id: account.account_id,
        display_name: account.display_name,
        status: account.status,
        daily_limit: dailyLimit,
        sent_today: sentToday,
        pending_reserved: pendingReserved,
        remaining_today: Math.max(0, dailyLimit - sentToday),
        campaign_capacity: Math.max(0, Math.min(perAccountLimit, remainingDaily)),
        session_active: !!getSession(account.account_id),
    };
}

function buildMessageCampaignStats(campaignId?: string) {
    const actions = loadActionQueue().filter((action) =>
        action.type === "send_message"
        && !!action.campaign_id
        && (!campaignId || action.campaign_id === campaignId)
    );
    const byCampaign = new Map<string, StoredActionQueueItem[]>();

    for (const action of actions) {
        const id = action.campaign_id ?? "";
        byCampaign.set(id, [...(byCampaign.get(id) ?? []), action]);
    }

    const campaigns = Array.from(byCampaign.entries())
        .map(([id, campaignActions]) => {
            const targetIds = new Set(campaignActions.map((action) => action.target_id));
            const sorted = campaignActions.slice().sort((left, right) =>
                String(left.created_at).localeCompare(String(right.created_at))
            );
            const byAccount = Array.from(
                campaignActions.reduce<Map<string, StoredActionQueueItem[]>>((map, action) => {
                    map.set(action.account_id, [...(map.get(action.account_id) ?? []), action]);
                    return map;
                }, new Map()),
            ).map(([accountId, accountActions]) => ({
                account_id: accountId,
                display_name: getZaloAccount(accountId)?.display_name,
                total: accountActions.length,
                by_status: countBy(accountActions.map((action) => action.status)),
                pending: accountActions.filter((action) =>
                    action.status === "queued" || action.status === "approved" || action.status === "running"
                ).length,
                sent: accountActions.filter((action) => action.status === "success").length,
                failed: accountActions.filter((action) => action.status === "failed" || action.status === "blocked").length,
            }));

            return {
                campaign_id: id,
                total: campaignActions.length,
                unique_targets: targetIds.size,
                by_status: countBy(campaignActions.map((action) => action.status)),
                by_account: byAccount,
                templates: countBy(campaignActions.map((action) => action.template_id ?? "default")),
                pending: campaignActions.filter((action) =>
                    action.status === "queued" || action.status === "approved" || action.status === "running"
                ).length,
                sent: campaignActions.filter((action) => action.status === "success").length,
                failed: campaignActions.filter((action) => action.status === "failed" || action.status === "blocked").length,
                skipped: campaignActions.filter((action) => action.status === "skipped").length,
                created_at: sorted[0]?.created_at,
                updated_at: campaignActions
                    .map((action) => action.updated_at)
                    .sort((left, right) => String(right).localeCompare(String(left)))[0],
            };
        })
        .sort((left, right) => String(right.updated_at ?? "").localeCompare(String(left.updated_at ?? "")));

    return campaignId
        ? campaigns[0] ?? {
            campaign_id: campaignId,
            total: 0,
            unique_targets: 0,
            by_status: {},
            by_account: [],
            templates: {},
            pending: 0,
            sent: 0,
            failed: 0,
            skipped: 0,
        }
        : {
            total_campaigns: campaigns.length,
            campaigns,
        };
}

const INVITE_APPROVAL_BLOCKING_RISK_FLAGS = new Set([
    "target_not_ready",
    "missing_target_link",
    "mapping_needs_review",
]);

function sha256Prefix(value: string, length = 12): string {
    return createHash("sha256").update(value).digest("hex").slice(0, length);
}

function textValue(value: unknown): string | undefined {
    if (typeof value === "string") {
        const trimmed = value.trim();
        return trimmed ? trimmed : undefined;
    }
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
    if (typeof value === "boolean") return value ? "true" : "false";
    return undefined;
}

function inviteStringArray(value: unknown): string[] {
    if (Array.isArray(value)) return value.map(textValue).filter((item): item is string => !!item);
    if (typeof value === "string") return value.split(/\r?\n|,|\|/).map((item) => item.trim()).filter(Boolean);
    const single = textValue(value);
    return single ? [single] : [];
}

function getInviteString(row: JsonRecord, keys: string[]): string | undefined {
    for (const key of keys) {
        const value = textValue(row[key]);
        if (value) return value;
    }
    return undefined;
}

function parseInviteBoolean(value: unknown, fallback = false): boolean {
    if (typeof value === "boolean") return value;
    if (typeof value === "number" && Number.isFinite(value)) return value !== 0;
    if (typeof value === "string") {
        const normalized = normalizeInviteName(value);
        if (["true", "1", "yes", "y", "on", "co", "x", "ready", "done", "hoan thanh"].includes(normalized)) {
            return true;
        }
        if (["false", "0", "no", "n", "off", "khong", "chua", "not ready"].includes(normalized)) return false;
    }
    return fallback;
}

function getInviteBoolean(row: JsonRecord, keys: string[], fallback = false): boolean {
    for (const key of keys) {
        if (row[key] !== undefined && row[key] !== null && row[key] !== "") {
            return parseInviteBoolean(row[key], fallback);
        }
    }
    return fallback;
}

function getInviteNumber(row: JsonRecord, keys: string[]): number | undefined {
    for (const key of keys) {
        const value = row[key];
        if (typeof value === "number" && Number.isFinite(value)) return value;
        if (typeof value === "string" && value.trim()) {
            const match = value.trim().replace(/,/g, ".").match(/-?\d+(?:\.\d+)?/);
            if (match) {
                const parsed = Number(match[0]);
                if (Number.isFinite(parsed)) return parsed;
            }
        }
    }
    return undefined;
}

function inviteRows(body: JsonRecord): JsonRecord[] {
    return Array.isArray(body.rows) ? body.rows.filter(isRecord) : [];
}

const INVITE_TARGET_ID_KEYS = ["target_group_id", "targetGroupId", "group_id", "groupId", "id"];
const INVITE_TARGET_NAME_KEYS = ["Tên nhóm", "target_group_name", "targetGroupName", "name"];
const INVITE_TARGET_LINK_KEYS = ["Link nhóm", "target_link", "targetLink", "link"];
const INVITE_TARGET_LINK_ENABLED_KEYS = [
    "Bật link nhóm",
    "is_link_enabled",
    "isLinkEnabled",
    "link_enabled",
    "linkEnabled",
];
const INVITE_TARGET_STATUS_KEYS = ["Trạng thái kéo nhóm", "traffic_status", "trafficStatus", "status"];
const INVITE_SOURCE_ID_KEYS = ["group_id", "groupId", "source_group_id", "sourceGroupId", "id"];
const INVITE_SOURCE_NAME_KEYS = ["name", "source_group_name", "sourceGroupName"];
const INVITE_SOURCE_LINK_KEYS = ["link", "source_link", "sourceLink"];
const INVITE_SOURCE_STATUS_KEYS = ["status", "source_status", "sourceStatus"];

function hasInviteValue(row: JsonRecord, keys: string[]): boolean {
    return keys.some((key) => row[key] !== undefined && row[key] !== null && row[key] !== "");
}

function isInviteTargetRowBlank(row: JsonRecord): boolean {
    return !getInviteString(row, INVITE_TARGET_ID_KEYS)
        && !getInviteString(row, INVITE_TARGET_NAME_KEYS)
        && !getInviteString(row, INVITE_TARGET_LINK_KEYS);
}

function isInviteSourceRowBlank(row: JsonRecord): boolean {
    return !getInviteString(row, INVITE_SOURCE_ID_KEYS)
        && !getInviteString(row, INVITE_SOURCE_NAME_KEYS)
        && !getInviteString(row, INVITE_SOURCE_LINK_KEYS);
}

function resolveInviteTargetId(row: JsonRecord, targetGroupName: string, targetLink: string): string {
    const explicitId = getInviteString(row, INVITE_TARGET_ID_KEYS);
    if (explicitId) return explicitId;
    const name = targetGroupName.trim();
    const normalizedName = normalizeInviteName(name);
    if (name) return `tg_${sha256Prefix(normalizedName || name)}`;
    const link = targetLink.trim();
    if (link) return `tg_${sha256Prefix(link)}`;
    throw new Error("target_group_id requires target group name or link");
}

function resolveInviteTargetTrafficStatus(
    row: JsonRecord,
    targetLink: string,
    isLinkEnabled: boolean,
    existing?: StoredInviteTargetGroup,
): StoredInviteTargetGroup["traffic_status"] {
    const status = getInviteString(row, INVITE_TARGET_STATUS_KEYS);
    const normalized = normalizeInviteName(status);
    if (normalized === "paused" || normalized.includes("tam dung")) return "paused";
    if (normalized === "ready" || normalized.includes("san sang")) return "ready";
    if (normalized === "not ready" || normalized === "not_ready" || normalized.includes("chua")) return "not_ready";

    const linkChanged = hasInviteValue(row, INVITE_TARGET_LINK_KEYS) && targetLink !== (existing?.target_link ?? "");
    const linkEnabledChanged = hasInviteValue(row, INVITE_TARGET_LINK_ENABLED_KEYS)
        && isLinkEnabled !== (existing?.is_link_enabled ?? false);
    if (existing?.traffic_status === "paused" && !linkChanged && !linkEnabledChanged) return "paused";

    return targetLink && isLinkEnabled ? "ready" : "not_ready";
}

function buildInviteTargetGroupFromRow(
    row: JsonRecord,
    existingById: Map<string, StoredInviteTargetGroup>,
    timestamp: string,
): StoredInviteTargetGroup {
    const explicitId = getInviteString(row, INVITE_TARGET_ID_KEYS);
    const existingForId = explicitId ? existingById.get(explicitId) : undefined;
    const rowTargetName = getInviteString(row, INVITE_TARGET_NAME_KEYS);
    const rowTargetLink = getInviteString(row, INVITE_TARGET_LINK_KEYS);
    const targetGroupNameForId = rowTargetName
        ?? existingForId?.target_group_name
        ?? explicitId
        ?? "";
    const targetGroupId = explicitId ?? resolveInviteTargetId(row, targetGroupNameForId, rowTargetLink ?? "");
    const existing = existingById.get(targetGroupId);
    const targetGroupName = rowTargetName
        ?? existing?.target_group_name
        ?? existingForId?.target_group_name
        ?? explicitId
        ?? "";
    const targetLink = rowTargetLink
        ?? existing?.target_link
        ?? existingForId?.target_link
        ?? "";
    const isLinkEnabled = getInviteBoolean(
        row,
        INVITE_TARGET_LINK_ENABLED_KEYS,
        existing?.is_link_enabled ?? false,
    );
    const explicitCluster = getInviteString(row, [
        "canonical_cluster",
        "canonicalCluster",
        "cluster",
        "target_cluster",
        "targetCluster",
    ]);

    return {
        target_group_id: targetGroupId,
        target_group_name: targetGroupName,
        target_link: targetLink,
        canonical_cluster: explicitCluster ? normalizeInviteCluster(explicitCluster) : classifyInviteCluster(targetGroupName),
        owner_account: getInviteString(row, ["Nick cầm trưởng nhóm", "owner_account", "ownerAccount"])
            ?? existing?.owner_account,
        is_permission_ready: getInviteBoolean(
            row,
            ["Phân quyền", "is_permission_ready", "isPermissionReady", "permission_ready", "permissionReady"],
            existing?.is_permission_ready ?? false,
        ),
        is_setting_ready: getInviteBoolean(
            row,
            ["Setting nhóm", "is_setting_ready", "isSettingReady", "setting_ready", "settingReady"],
            existing?.is_setting_ready ?? false,
        ),
        is_description_ready: getInviteBoolean(
            row,
            ["Mô tả nhóm", "is_description_ready", "isDescriptionReady", "description_ready", "descriptionReady"],
            existing?.is_description_ready ?? false,
        ),
        is_link_enabled: isLinkEnabled,
        is_avatar_ready: getInviteBoolean(
            row,
            ["Avatar chuẩn SEO", "is_avatar_ready", "isAvatarReady", "avatar_ready", "avatarReady"],
            existing?.is_avatar_ready ?? false,
        ),
        is_content_ready: getInviteBoolean(
            row,
            ["Content nuôi nhóm", "is_content_ready", "isContentReady", "content_ready", "contentReady"],
            existing?.is_content_ready ?? false,
        ),
        is_pull_content_ready: getInviteBoolean(
            row,
            [
                "Content kéo nhóm",
                "is_pull_content_ready",
                "isPullContentReady",
                "pull_content_ready",
                "pullContentReady",
            ],
            existing?.is_pull_content_ready ?? false,
        ),
        traffic_status: resolveInviteTargetTrafficStatus(row, targetLink, isLinkEnabled, existing),
        raw: row,
        created_at: existing?.created_at ?? timestamp,
        updated_at: timestamp,
    };
}

function resolveInviteSourceId(row: JsonRecord, sourceGroupName: string, sourceLink: string): string {
    const explicitId = getInviteString(row, INVITE_SOURCE_ID_KEYS);
    if (explicitId) return explicitId;
    return `sg_${sha256Prefix(sourceLink || sourceGroupName)}`;
}

function explicitInviteSourceStatus(row: JsonRecord): StoredInviteSourceGroup["status"] | undefined {
    const status = getInviteString(row, INVITE_SOURCE_STATUS_KEYS);
    const normalized = normalizeInviteName(status);
    if (normalized === "active") return "active";
    if (normalized === "needs review" || normalized === "needs_review") return "needs_review";
    if (normalized === "paused" || normalized.includes("tam dung")) return "paused";
    if (normalized === "rejected" || normalized.includes("tu choi") || normalized.includes("reject")) return "rejected";
    return undefined;
}

function buildInviteSourceGroupFromRow(
    row: JsonRecord,
    targetGroups: StoredInviteTargetGroup[],
    existingById: Map<string, StoredInviteSourceGroup>,
    timestamp: string,
): StoredInviteSourceGroup {
    const sourceGroupName = getInviteString(row, INVITE_SOURCE_NAME_KEYS);
    const sourceLink = getInviteString(row, INVITE_SOURCE_LINK_KEYS) ?? "";
    const sourceGroupId = resolveInviteSourceId(row, sourceGroupName ?? "", sourceLink);
    const existing = existingById.get(sourceGroupId);
    const accountValue = row.accounts ?? row.source_account ?? row.sourceAccount;
    const sourceAccount = inviteStringArray(accountValue).join(",") || existing?.source_account;
    const classification = getInviteString(row, ["classification", "class"]);
    const targetCluster = getInviteString(row, ["target_cluster", "targetCluster", "canonical_cluster", "cluster"]);
    const recommendedTargetGroup = getInviteString(row, [
        "recommended_target_group",
        "recommendedTargetGroup",
        "recommended_target",
        "recommendedTarget",
    ]);
    const matchedTargetIdKeys = [
        "matched_target_group_id",
        "matchedTargetGroupId",
        "target_group_id",
        "targetGroupId",
    ];
    const explicitMatchedTargetId = getInviteString(row, matchedTargetIdKeys);
    const explicitMatchedTargetProvided = matchedTargetIdKeys.some((key) =>
        Object.prototype.hasOwnProperty.call(row, key),
    );
    const shouldClearMatchedTarget = explicitMatchedTargetProvided && !explicitMatchedTargetId;
    const baseSource: StoredInviteSourceGroup = {
        source_group_id: sourceGroupId,
        source_group_name: sourceGroupName ?? existing?.source_group_name,
        source_link: sourceLink || existing?.source_link,
        source_account: sourceAccount,
        classification: classification ?? existing?.classification,
        priority: getInviteString(row, ["priority"]) ?? existing?.priority,
        canonical_cluster: normalizeInviteCluster(targetCluster ?? classification ?? existing?.canonical_cluster),
        recommended_target_group: recommendedTargetGroup ?? existing?.recommended_target_group,
        matched_target_group_id: shouldClearMatchedTarget
            ? undefined
            : explicitMatchedTargetId ?? existing?.matched_target_group_id,
        conversion_score: getInviteNumber(row, ["conversion_score", "conversionScore"]) ?? existing?.conversion_score,
        member_count: getInviteNumber(row, ["member_count", "memberCount"]) ?? existing?.member_count,
        access_status: getInviteString(row, ["access_status", "accessStatus"]) ?? existing?.access_status,
        matched_keywords: inviteStringArray(row.matched_keywords ?? row.matchedKeywords ?? existing?.matched_keywords),
        status: existing?.status ?? "needs_review",
        pause_reason: existing?.pause_reason,
        raw: row,
        created_at: existing?.created_at ?? timestamp,
        updated_at: timestamp,
    };
    const mapping = mapSourceToTarget(baseSource, targetGroups);
    const preservedStatus = explicitInviteSourceStatus(row);
    const manualStatus = existing && (existing.status === "paused" || existing.status === "rejected")
        ? existing.status
        : undefined;
    const matchedTargetGroupId = shouldClearMatchedTarget
        ? undefined
        : mapping.target?.target_group_id
            ?? explicitMatchedTargetId
            ?? existing?.matched_target_group_id;

    return {
        ...baseSource,
        matched_target_group_id: matchedTargetGroupId,
        status: preservedStatus ?? manualStatus ?? (mapping.target && !mapping.needsReview ? "active" : "needs_review"),
    };
}

function inviteSourceGroupRowFromBody(body: JsonRecord, existing?: StoredInviteSourceGroup): JsonRecord {
    const tags = body.tags ?? body.matched_keywords ?? body.matchedKeywords;
    const targetGroupIdKeys = ["matched_target_group_id", "matchedTargetGroupId", "target_group_id", "targetGroupId"];
    const hasTargetGroupIdField = targetGroupIdKeys.some((key) =>
        Object.prototype.hasOwnProperty.call(body, key),
    );
    const targetGroupId = getAnyString(body, targetGroupIdKeys);
    const targetGroupName = getAnyString(body, [
        "recommended_target_group",
        "recommendedTargetGroup",
        "target_group_name",
        "targetGroupName",
    ]);

    return {
        source_group_id: existing?.source_group_id ?? getAnyString(body, INVITE_SOURCE_ID_KEYS),
        source_group_name: getAnyString(body, INVITE_SOURCE_NAME_KEYS) ?? existing?.source_group_name,
        source_link: getAnyString(body, INVITE_SOURCE_LINK_KEYS) ?? existing?.source_link,
        source_account: getAnyString(body, ["source_account", "sourceAccount", "accounts"]) ?? existing?.source_account,
        classification: getAnyString(body, ["classification", "class"]) ?? existing?.classification,
        priority: getAnyString(body, ["priority", "importance", "importance_tag", "importanceTag"]) ?? existing?.priority,
        target_cluster: getAnyString(body, ["target_cluster", "targetCluster", "canonical_cluster", "cluster"])
            ?? existing?.canonical_cluster,
        recommended_target_group: targetGroupName ?? existing?.recommended_target_group,
        matched_target_group_id: hasTargetGroupIdField ? targetGroupId : existing?.matched_target_group_id,
        conversion_score: getInviteNumber(body, ["conversion_score", "conversionScore"]) ?? existing?.conversion_score,
        member_count: getInviteNumber(body, ["member_count", "memberCount"]) ?? existing?.member_count,
        access_status: getAnyString(body, ["access_status", "accessStatus"]) ?? existing?.access_status,
        matched_keywords: inviteStringArray(tags ?? existing?.matched_keywords),
        status: getAnyString(body, INVITE_SOURCE_STATUS_KEYS) ?? existing?.status,
        raw: { ...(isRecord(existing?.raw) ? existing.raw : {}), ...body },
    };
}

function validateInviteSourceGroupRow(row: JsonRecord, targetGroups: StoredInviteTargetGroup[]): string | undefined {
    const link = getInviteString(row, INVITE_SOURCE_LINK_KEYS);
    if (link && !isSafeZaloGroupLink(link)) return "source_link must be a valid https://zalo.me/g/... group link";
    if (!getInviteString(row, INVITE_SOURCE_ID_KEYS) && !getInviteString(row, INVITE_SOURCE_LINK_KEYS)) {
        return "source_link required";
    }
    const matchedTargetGroupId = getInviteString(row, [
        "matched_target_group_id",
        "matchedTargetGroupId",
        "target_group_id",
        "targetGroupId",
    ]);
    if (matchedTargetGroupId) {
        const target = targetGroups.find((item) => item.target_group_id === matchedTargetGroupId);
        if (target && isInternalInviteTarget(target)) {
            return "matched_target_group_id points to an internal CDTET group";
        }
    }
    return undefined;
}

function scanActionGroupId(action: StoredActionQueueItem): string {
    const resultGroupId = isRecord(action.result) ? getAnyString(action.result, ["group_id", "groupId"]) : undefined;
    return resultGroupId ?? action.target_id;
}

function buildInviteSourceAccountIdsBySourceId(
    sourceGroups: StoredInviteSourceGroup[],
    accountIds: string[],
): Map<string, string[]> | undefined {
    const allowedAccountIds = new Set(accountIds.map((item) => item.trim()).filter(Boolean));
    if (!allowedAccountIds.size) return undefined;

    const scannedAccountsByGroupId = new Map<string, string[]>();
    const scanActions = loadActionQueue()
        .filter((action) =>
            action.type === "scan_group_member"
            && action.status === "success"
            && allowedAccountIds.has(action.account_id)
        )
        .sort((left, right) =>
            String(right.executed_at ?? right.started_at ?? right.updated_at ?? right.created_at)
                .localeCompare(String(left.executed_at ?? left.started_at ?? left.updated_at ?? left.created_at))
        );

    for (const action of scanActions) {
        const groupId = scanActionGroupId(action);
        const existing = scannedAccountsByGroupId.get(groupId) ?? [];
        if (!existing.includes(action.account_id)) {
            scannedAccountsByGroupId.set(groupId, [...existing, action.account_id]);
        }
    }

    const sourceAccountIdsBySourceId = new Map<string, string[]>();
    for (const source of sourceGroups) {
        const explicitAccountIds = inviteStringArray(source.source_account)
            .filter((accountId) => allowedAccountIds.has(accountId));
        const scannedAccountIds = scannedAccountsByGroupId.get(source.source_group_id) ?? [];
        const sourceAccountIds = explicitAccountIds.length ? explicitAccountIds : scannedAccountIds;
        if (sourceAccountIds.length) {
            sourceAccountIdsBySourceId.set(source.source_group_id, sourceAccountIds);
        }
    }

    return sourceAccountIdsBySourceId.size ? sourceAccountIdsBySourceId : undefined;
}

function saveInviteCandidate(candidate: StoredInviteCandidate): StoredInviteCandidate {
    saveInviteCandidates([candidate]);
    return getInviteCandidate(candidate.candidate_id) ?? candidate;
}

function saveInviteWorkflowEvent(input: {
    candidate_id: string;
    event_type: StoredInviteEvent["event_type"];
    operator?: string;
    event_payload?: Record<string, unknown>;
}): StoredInviteEvent {
    return saveInviteEvent({
        event_id: makePhase1Id("ive"),
        candidate_id: input.candidate_id,
        event_type: input.event_type,
        operator: input.operator,
        event_payload: input.event_payload,
        created_at: nowIso(),
    });
}

function buildInviteCandidateStats() {
    const candidates = loadInviteCandidates();
    const today = todayPrefix();

    return {
        total: candidates.length,
        by_status: countBy(candidates.map((candidate) => candidate.approval_status)),
        by_cluster: countBy(candidates.map((candidate) => candidate.template_key)),
        by_target_group: countBy(candidates.map((candidate) => candidate.target_group_id)),
        by_source_group: countBy(candidates.map((candidate) => candidate.source_group_id)),
        by_account: countBy(candidates.map((candidate) => candidate.sending_account_id ?? "unassigned")),
        generated_today: candidates.filter((candidate) => candidate.created_at.startsWith(today)).length,
        queued_today: candidates.filter((candidate) => candidate.queued_at?.startsWith(today)).length,
        sent_today: candidates.filter((candidate) => candidate.sent_at?.startsWith(today)).length,
        failed_today: candidates.filter((candidate) => candidate.failed_at?.startsWith(today)).length,
    };
}

function buildDashboard() {
    refreshSlaNotifications();
    const accounts = listMergedAccounts();
    const phoneLeads = loadPhoneLeads();
    const groups = loadGroupCandidates();
    const actions = loadActionQueue();
    const events = loadConversationEvents();
    const notifications = loadNotifications();
    const agentJobs = loadAgentJobs({ limit: 500 });
    const groupScanProgress = buildGroupScanProgress();
    const friendRequestStats = buildFriendRequestStats();
    const groupInviteStats = buildGroupInviteStats(undefined, 25);
    const messageCampaignStats = buildMessageCampaignStats();

    const stageItems: Phase1CustomerStage[] = [
        ...phoneLeads.map((lead) => lead.stage),
        ...loadGroupMembers().map((member) => member.stage),
    ];

    return {
        generated_at: nowIso(),
        accounts: {
            total: accounts.length,
            by_status: countBy(accounts.map((account) => account.status)),
            risk: accounts.filter((account) => account.risk_flags.length || account.status !== "active").length,
        },
        phone_leads: {
            total: phoneLeads.length,
            resolved: phoneLeads.filter((lead) => !!lead.zalo_uid).length,
            by_stage: countBy(phoneLeads.map((lead) => lead.stage)),
        },
        group_candidates: {
            total: groups.length,
            inspected: groups.filter((group) => group.status === "inspected" || !!group.group_id).length,
            priority: groups.filter((group) => group.status === "priority").length,
            scanned_members: loadGroupMembers().length,
            by_status: countBy(groups.map((group) => group.status)),
            progress: groupScanProgress,
        },
        action_queue: {
            total: actions.length,
            by_status: countBy(actions.map((action) => action.status)),
            by_type: countBy(actions.map((action) => action.type)),
        },
        agent_jobs: {
            total: agentJobs.length,
            queued: agentJobs.filter((job) => job.status === "queued").length,
            running: agentJobs.filter((job) => job.status === "running").length,
            by_status: countBy(agentJobs.map((job) => job.status)),
            by_type: countBy(agentJobs.map((job) => job.type)),
        },
        friend_requests: friendRequestStats,
        group_invites: groupInviteStats,
        message_campaigns: messageCampaignStats,
        inbox: {
            inbound_total: events.filter((event) => event.direction === "inbound").length,
            new_notifications: notifications.filter((item) => item.type === "new_inbox" && item.status === "sent").length,
            sla_overdue: notifications.filter((item) => item.type === "sla_overdue" && item.status === "sent").length,
        },
        notifications: {
            total: notifications.length,
            by_type: countBy(notifications.map((item) => item.type)),
            by_status: countBy(notifications.map((item) => item.status)),
        },
        stage_funnel: countBy(stageItems),
        template_performance: actions.reduce<Record<string, { success: number; failed: number; total: number }>>((acc, action) => {
            if (!action.template_id) return acc;
            const item = acc[action.template_id] ?? { success: 0, failed: 0, total: 0 };
            item.total += 1;
            if (action.status === "success") item.success += 1;
            if (action.status === "failed" || action.status === "blocked") item.failed += 1;
            acc[action.template_id] = item;
            return acc;
        }, {}),
    };
}

function parseAgentJobType(value: unknown): Phase1AgentJobType | undefined {
    return typeof value === "string" && AGENT_JOB_TYPES.includes(value as Phase1AgentJobType)
        ? value as Phase1AgentJobType
        : undefined;
}

function parseAgentJobStatus(value: unknown): Phase1AgentJobStatus | undefined {
    return typeof value === "string" && AGENT_JOB_STATUSES.includes(value as Phase1AgentJobStatus)
        ? value as Phase1AgentJobStatus
        : undefined;
}

function normalizeAgentJobPriority(value: unknown): number {
    const priority = Number(value ?? 0);
    if (!Number.isFinite(priority)) return 0;
    return Math.max(0, Math.min(100, Math.floor(priority)));
}

function normalizeRecord(value: unknown): Record<string, unknown> | undefined {
    return isRecord(value) ? value : undefined;
}

function dependencyJobsSucceeded(job: StoredAgentJob): boolean {
    if (!job.depends_on?.length) return true;
    return job.depends_on.every((jobId) => getAgentJob(jobId)?.status === "success");
}

function claimableAgentJobs(body: JsonRecord): StoredAgentJob[] {
    const agentId = getString(body, "agent_id") ?? getString(body, "agentId") ?? getString(body, "claimed_by");
    const campaignId = getString(body, "campaign_id");
    const requestedTypes = new Set(
        toStringArray(body.types ?? body.type)
            .map(parseAgentJobType)
            .filter((type): type is Phase1AgentJobType => !!type),
    );
    const limit = Number(body.limit ?? 50);
    return loadAgentJobs({ status: "queued", campaignId, limit })
        .filter((job) => !requestedTypes.size || requestedTypes.has(job.type))
        .filter((job) => !job.assigned_agent || !agentId || job.assigned_agent === agentId)
        .filter(dependencyJobsSucceeded);
}

function patchAgentJobStatus(
    job: StoredAgentJob,
    status: Phase1AgentJobStatus,
    body: JsonRecord,
): StoredAgentJob {
    const timestamp = nowIso();
    const output = normalizeRecord(body.output);
    const actionIds = toStringArray(body.action_ids ?? body.actionIds);
    return saveAgentJob({
        ...job,
        status,
        output: output ?? job.output,
        action_ids: actionIds.length ? actionIds : job.action_ids,
        error: getString(body, "error") ?? job.error,
        reason: getString(body, "reason") ?? job.reason,
        updated_at: timestamp,
        completed_at: status === "success" || status === "failed" || status === "blocked" || status === "cancelled"
            ? timestamp
            : job.completed_at,
    });
}

app.get("/agent-jobs", (c) => {
    const status = parseAgentJobStatus(c.req.query("status"));
    const type = parseAgentJobType(c.req.query("type"));
    const limit = Number(c.req.query("limit") ?? 200);
    return c.json({
        ok: true,
        data: loadAgentJobs({
            status,
            type,
            campaignId: c.req.query("campaign_id") ?? c.req.query("campaignId"),
            assignedAgent: c.req.query("assigned_agent") ?? c.req.query("assignedAgent"),
            limit,
        }),
    });
});

app.post("/agent-jobs", async (c) => {
    const body = await readJson(c);
    const type = parseAgentJobType(body.type);
    if (!type) return c.json({ ok: false, error: `type must be one of: ${AGENT_JOB_TYPES.join(", ")}` }, 400);

    const timestamp = nowIso();
    const status = parseAgentJobStatus(body.status) ?? "queued";
    const job: StoredAgentJob = {
        job_id: getString(body, "job_id") ?? getString(body, "jobId") ?? makePhase1Id("job"),
        type,
        status,
        priority: normalizeAgentJobPriority(body.priority),
        campaign_id: getString(body, "campaign_id"),
        account_id: getString(body, "account_id"),
        source_id: getString(body, "source_id"),
        assigned_agent: getString(body, "assigned_agent") ?? getString(body, "assignedAgent"),
        requested_by: getString(body, "requested_by") ?? getString(body, "requestedBy"),
        claimed_by: getString(body, "claimed_by") ?? getString(body, "claimedBy"),
        input: normalizeRecord(body.input ?? body.payload),
        output: normalizeRecord(body.output),
        reason: getString(body, "reason"),
        depends_on: toStringArray(body.depends_on ?? body.dependsOn),
        action_ids: toStringArray(body.action_ids ?? body.actionIds),
        created_at: timestamp,
        updated_at: timestamp,
        started_at: status === "running" ? timestamp : undefined,
        completed_at: ["success", "failed", "blocked", "cancelled"].includes(status) ? timestamp : undefined,
        attempt_count: status === "running" ? 1 : 0,
    };
    return c.json({ ok: true, data: saveAgentJob(job) });
});

app.post("/agent-jobs/claim", async (c) => {
    const body = await readJson(c);
    const agentId = getString(body, "agent_id") ?? getString(body, "agentId") ?? getString(body, "claimed_by");
    if (!agentId) return c.json({ ok: false, error: "agent_id required" }, 400);

    const requestedJobId = getString(body, "job_id") ?? getString(body, "jobId");
    const job = requestedJobId ? getAgentJob(requestedJobId) : claimableAgentJobs(body)[0];
    if (!job) return c.json({ ok: false, error: "No claimable agent job found" }, 404);
    if (job.status !== "queued") return c.json({ ok: false, error: `Job status is ${job.status}` }, 409);
    if (job.assigned_agent && job.assigned_agent !== agentId) {
        return c.json({ ok: false, error: `Job is assigned to ${job.assigned_agent}` }, 409);
    }
    if (!dependencyJobsSucceeded(job)) {
        return c.json({ ok: false, error: "Job dependencies are not successful yet" }, 409);
    }

    const timestamp = nowIso();
    const claimed = saveAgentJob({
        ...job,
        status: "running",
        assigned_agent: job.assigned_agent ?? agentId,
        claimed_by: agentId,
        started_at: timestamp,
        updated_at: timestamp,
        attempt_count: (job.attempt_count ?? 0) + 1,
    });
    return c.json({ ok: true, data: claimed });
});

app.get("/agent-jobs/:jobId", (c) => {
    const job = getAgentJob(c.req.param("jobId"));
    if (!job) return c.json({ ok: false, error: "Agent job not found" }, 404);
    return c.json({ ok: true, data: job });
});

app.post("/agent-jobs/:jobId/complete", async (c) => {
    const job = getAgentJob(c.req.param("jobId"));
    if (!job) return c.json({ ok: false, error: "Agent job not found" }, 404);
    return c.json({ ok: true, data: patchAgentJobStatus(job, "success", await readJson(c)) });
});

app.post("/agent-jobs/:jobId/fail", async (c) => {
    const job = getAgentJob(c.req.param("jobId"));
    if (!job) return c.json({ ok: false, error: "Agent job not found" }, 404);
    return c.json({ ok: true, data: patchAgentJobStatus(job, "failed", await readJson(c)) });
});

app.post("/agent-jobs/:jobId/block", async (c) => {
    const job = getAgentJob(c.req.param("jobId"));
    if (!job) return c.json({ ok: false, error: "Agent job not found" }, 404);
    return c.json({ ok: true, data: patchAgentJobStatus(job, "blocked", await readJson(c)) });
});

app.post("/agent-jobs/:jobId/cancel", async (c) => {
    const job = getAgentJob(c.req.param("jobId"));
    if (!job) return c.json({ ok: false, error: "Agent job not found" }, 404);
    return c.json({ ok: true, data: patchAgentJobStatus(job, "cancelled", await readJson(c)) });
});

app.post("/agent-jobs/:jobId/requeue", async (c) => {
    const body = await readJson(c);
    const job = getAgentJob(c.req.param("jobId"));
    if (!job) return c.json({ ok: false, error: "Agent job not found" }, 404);
    const timestamp = nowIso();
    const updated = saveAgentJob({
        ...job,
        status: "queued",
        priority: normalizeAgentJobPriority(body.priority ?? job.priority),
        assigned_agent: getString(body, "assigned_agent") ?? getString(body, "assignedAgent") ?? job.assigned_agent,
        claimed_by: undefined,
        error: undefined,
        reason: getString(body, "reason") ?? job.reason,
        updated_at: timestamp,
        started_at: undefined,
        completed_at: undefined,
    });
    return c.json({ ok: true, data: updated });
});

app.get("/accounts", (c) => c.json({ ok: true, data: listMergedAccounts() }));

app.post("/template-sheet/rows", async (c) => {
    const body = await readJson(c);
    const rawText = getAnyString(body, ["text", "csv", "tsv"]);
    const delimiter = getAnyString(body, ["delimiter", "separator"]);
    const limit = Math.min(Math.floor(positiveNumber(body.limit, 1000)), 5000);
    let source = "pasted";
    let text = rawText ?? "";
    let exportUrl: string | undefined;

    if (!text) {
        const spreadsheetUrl = getAnyString(body, ["spreadsheet_url", "spreadsheetUrl", "url"]);
        if (!spreadsheetUrl) return c.json({ ok: false, error: "spreadsheet_url or text required" }, 400);
        exportUrl = googleSheetCsvUrl(spreadsheetUrl, getAnyString(body, ["gid", "sheet_id", "sheetId"]));
        source = "google_sheet_csv";

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15_000);
        try {
            const response = await fetch(exportUrl, {
                headers: { "user-agent": "zca-js-template-import/1.0" },
                signal: controller.signal,
            });
            text = await response.text();
            if (!response.ok) {
                return c.json({
                    ok: false,
                    error: `Google Sheet CSV export failed: HTTP ${response.status}`,
                    data: { export_url: exportUrl },
                }, 502);
            }
            if (/^\s*</.test(text)) {
                return c.json({
                    ok: false,
                    error: "Google Sheet did not return CSV. Check sharing permissions or paste CSV/TSV manually.",
                    data: { export_url: exportUrl },
                }, 422);
            }
        } catch (error) {
            return c.json({
                ok: false,
                error: error instanceof Error ? error.message : String(error),
                data: { export_url: exportUrl },
            }, 502);
        } finally {
            clearTimeout(timeout);
        }
    }

    const parsed = parseDelimitedRows(
        text,
        delimiter === "\\t" ? "\t" : delimiter,
        getNumber(body, "header_row") ?? getNumber(body, "headerRow"),
    );
    return c.json({
        ok: true,
        data: {
            source,
            export_url: exportUrl,
            headers: parsed.headers,
            rows: parsed.rows.slice(0, limit),
            total_rows: parsed.rows.length,
            returned_rows: Math.min(parsed.rows.length, limit),
        },
    });
});

app.post("/template-workbook/plan", async (c) => {
    const body = await readJson(c);
    const spreadsheetUrl = getAnyString(body, ["spreadsheet_url", "spreadsheetUrl", "url"]);
    if (!spreadsheetUrl) return c.json({ ok: false, error: "spreadsheet_url required" }, 400);

    const limitGroups = Math.min(Math.floor(positiveNumber(body.limit_groups ?? body.limitGroups, 500)), 2000);
    const limitScheduleRows = Math.min(
        Math.floor(positiveNumber(body.limit_schedule_rows ?? body.limitScheduleRows, 500)),
        5000,
    );

    try {
        const scheduleTabsConfig = ZALO_POSTING_WORKBOOK_TABS.schedules;
        const [
            overviewSheet,
            detailedPlanSheet,
            pillarsSheet,
            templateCatalogSheet,
            ...scheduleSheets
        ] = await Promise.all([
            fetchGoogleSheetRows(spreadsheetUrl, ZALO_POSTING_WORKBOOK_TABS.overview.gid, {
                limit: 5000,
                label: ZALO_POSTING_WORKBOOK_TABS.overview.title,
            }),
            fetchGoogleSheetRows(spreadsheetUrl, ZALO_POSTING_WORKBOOK_TABS.detailedPlan.gid, {
                limit: 5000,
                label: ZALO_POSTING_WORKBOOK_TABS.detailedPlan.title,
            }),
            fetchGoogleSheetRows(spreadsheetUrl, ZALO_POSTING_WORKBOOK_TABS.pillars.gid, {
                limit: 1000,
                label: ZALO_POSTING_WORKBOOK_TABS.pillars.title,
            }),
            fetchGoogleSheetRows(spreadsheetUrl, ZALO_POSTING_WORKBOOK_TABS.templateCatalog.gid, {
                limit: 2000,
                label: ZALO_POSTING_WORKBOOK_TABS.templateCatalog.title,
            }),
            ...scheduleTabsConfig.map((tab) => fetchGoogleSheetRows(spreadsheetUrl, tab.gid, {
                limit: limitScheduleRows,
                label: tab.title,
            })),
        ]);

        const templateCatalog = templateCatalogSheet.rows.map((row) => ({
            ...row,
            template_id: workbookCellText(row, ["Template ID", "TemplateID", "template_id"]),
            applies_to: workbookCellText(row, ["Dùng cho", "Dung cho", "applies_to"]),
            message_template: workbookCellText(row, ["Khung tin nhắn copy nhanh", "Khung tin nhan copy nhanh"]),
            poster_prompt: workbookCellText(row, ["Prompt poster đi kèm", "Prompt poster di kem"]),
        }));
        const templateCatalogById = new Map<string, JsonRecord>();
        for (const template of templateCatalog) {
            const templateId = workbookCellText(template, ["template_id", "Template ID"]);
            if (templateId) templateCatalogById.set(normalizeInviteName(templateId), template);
        }

        const scheduleTabs = scheduleTabsConfig.map((tab, index) => {
            const sheet = scheduleSheets[index];
            const rows = (sheet?.rows ?? []).map((row, rowIndex) =>
                normalizeWorkbookScheduleRow(row, tab, rowIndex, templateCatalogById),
            );
            return {
                key: tab.key,
                title: tab.title,
                gid: tab.gid,
                headers: sheet?.headers ?? [],
                rows,
                total_rows: sheet?.total_rows ?? rows.length,
                returned_rows: rows.length,
            };
        });
        const scheduleRowsByTab = new Map(scheduleTabs.map((tab) => [tab.title, tab.rows]));

        const planByGroupName = new Map<string, JsonRecord>();
        for (const row of detailedPlanSheet.rows) {
            const groupName = workbookCellText(row, ["Nhóm Zalo final", "Nhom Zalo final", "TÊN NHÓM ZALO final"]);
            if (groupName) planByGroupName.set(normalizeInviteName(groupName), row);
        }

        const overviewRows = buildWorkbookOverviewRows(overviewSheet.rows);
        const allGroups = overviewRows
            .map((row, index) => {
                const groupName = workbookCellText(row, ["TÊN NHÓM ZALO final", "Nhóm Zalo final", "Nhom Zalo final"]);
                const groupLink = workbookCellText(row, ["LINK NHÓM ZALO", "Link nhóm Zalo", "source_link"]);
                if (!groupName && !groupLink) return undefined;

                const fixedGroupName = workbookCellText(row, ["TÊN CỐ ĐỊNH", "Ten co dinh"]);
                const detailedPlan = planByGroupName.get(normalizeInviteName(groupName));
                const branch = workbookCellText(detailedPlan, ["Nhánh vận hành", "Nhanh van hanh"]) || fixedGroupName;
                const scheduleTab = workbookCellText(detailedPlan, ["Tab lịch chi tiết", "Tab lich chi tiet"])
                    || inferWorkbookScheduleTab(
                        branch,
                        fixedGroupName,
                        groupName,
                        workbookCellText(row, ["NỘI DUNG TRONG NHÓM"]),
                    );
                const scheduleRows = scheduleTab ? scheduleRowsByTab.get(scheduleTab) ?? [] : [];
                const firstSchedule = scheduleRows.find((scheduleRow) =>
                    workbookCellText(scheduleRow, ["form_message", "Form mẫu tin nhắn"]),
                ) ?? scheduleRows[0];
                const matchedAppGroups = matchWorkbookAppGroups(groupName, groupLink);
                const workbookGroupId = `wb_${sha256Prefix(groupName || groupLink || String(index + 1))}`;
                const variables = {
                    ...mergeWorkbookVariables(row, detailedPlan),
                    workbook_group_id: workbookGroupId,
                    workbook_group_name: groupName,
                    group_name: groupName,
                    source_group_name: groupName,
                    group_link: groupLink,
                    source_link: groupLink,
                    group_type: fixedGroupName,
                    fixed_group_name: fixedGroupName,
                    branch,
                    schedule_tab: scheduleTab,
                    "Nhóm Zalo final": groupName,
                    "TÊN NHÓM ZALO final": groupName,
                    "LINK NHÓM ZALO": groupLink,
                    "Tab lịch chi tiết": scheduleTab,
                    "Nhánh vận hành": branch,
                };

                return {
                    workbook_group_id: workbookGroupId,
                    row_index: index + 1,
                    group_name: groupName,
                    group_link: groupLink,
                    fixed_group_name: fixedGroupName,
                    area: workbookCellText(row, ["KHU VỰC CỤ THỂ", "Khu vực cụ thể"]),
                    note: workbookCellText(row, ["GHI CHÚ", "Ghi chú"]),
                    content_focus: workbookCellText(row, ["NỘI DUNG TRONG NHÓM"]),
                    frequency: workbookCellText(row, ["TẦN SUẤT ĐĂNG BÀI"]),
                    preferred_times: workbookCellText(row, ["KHUNG GIỜ ĐĂNG BÀI"]),
                    source_info: workbookCellText(row, ["GROUP NGUỒN LẤY THÔNG TIN ĐĂNG BÀI"]),
                    branch,
                    objective: workbookCellText(detailedPlan, ["Mục tiêu", "Muc tieu"]),
                    cta: workbookCellText(detailedPlan, ["CTA/chuyển đổi", "CTA/chuyen doi"]),
                    schedule_tab: scheduleTab,
                    schedule_row_count: scheduleRows.length,
                    first_template_id: workbookCellText(firstSchedule, ["template_id", "Template ID"]),
                    first_form_message: workbookCellText(firstSchedule, ["form_message", "Form mẫu tin nhắn"]),
                    matched_app_groups: matchedAppGroups,
                    executable: matchedAppGroups.length > 0,
                    variables,
                    overview: row,
                    detailed_plan: detailedPlan ?? {},
                };
            })
            .filter((row): row is JsonRecord => !!row);

        const groupsWithSchedule = allGroups.filter((group) =>
            typeof group.schedule_tab === "string" && group.schedule_tab.trim(),
        ).length;
        const groupsWithAppMatch = allGroups.filter((group) =>
            Array.isArray(group.matched_app_groups) && group.matched_app_groups.length,
        ).length;
        const warnings: string[] = [];
        if (allGroups.length > limitGroups) {
            warnings.push(`Returned first ${limitGroups} of ${allGroups.length} workbook groups.`);
        }
        if (groupsWithSchedule < allGroups.length) {
            warnings.push(`${allGroups.length - groupsWithSchedule} group rows did not resolve to a Lich_* schedule tab.`);
        }
        if (groupsWithAppMatch < allGroups.length) {
            warnings.push(
                `${allGroups.length - groupsWithAppMatch} workbook groups have no matching app group ID; they can be previewed but not sent until mapped.`,
            );
        }

        return c.json({
            ok: true,
            data: {
                source: {
                    spreadsheet_url: spreadsheetUrl,
                    tabs: {
                        overview: ZALO_POSTING_WORKBOOK_TABS.overview,
                        detailed_plan: ZALO_POSTING_WORKBOOK_TABS.detailedPlan,
                        pillars: ZALO_POSTING_WORKBOOK_TABS.pillars,
                        template_catalog: ZALO_POSTING_WORKBOOK_TABS.templateCatalog,
                        schedules: scheduleTabsConfig,
                    },
                },
                stats: {
                    group_count: allGroups.length,
                    returned_group_count: Math.min(allGroups.length, limitGroups),
                    linked_group_count: allGroups.filter((group) =>
                        typeof group.group_link === "string" && group.group_link,
                    ).length,
                    executable_group_count: groupsWithAppMatch,
                    schedule_tab_count: scheduleTabs.length,
                    schedule_row_count: scheduleTabs.reduce((sum, tab) => sum + Number(tab.total_rows || 0), 0),
                    template_count: templateCatalog.length,
                    pillar_count: pillarsSheet.rows.length,
                },
                warnings,
                groups: allGroups.slice(0, limitGroups),
                schedule_tabs: scheduleTabs,
                template_catalog: templateCatalog,
                pillars: pillarsSheet.rows.map((row) => ({
                    ...row,
                    group_type: workbookCellText(row, ["Loại group", "Loai group"]),
                    frequency: workbookCellText(row, ["Tần suất", "Tan suat"]),
                    preferred_times: workbookCellText(row, ["Khung giờ", "Khung gio"]),
                    content_pillars: workbookCellText(row, ["Content pillar chính", "Content pillar chinh"]),
                    nurture_goal: workbookCellText(row, ["Mục tiêu nuôi dưỡng", "Muc tieu nuoi duong"]),
                    source_info: workbookCellText(row, ["Nguồn thông tin", "Nguon thong tin"]),
                })),
            },
        });
    } catch (error) {
        return c.json({
            ok: false,
            error: error instanceof Error ? error.message : String(error),
        }, 502);
    }
});

app.patch("/accounts/:accountId/role", async (c) => {
    const body = await readJson(c);
    const role = getString(body, "role");
    if (!role || !ACCOUNT_ROLES.includes(role as Phase1AccountRole)) {
        return c.json({ ok: false, error: `role must be one of: ${ACCOUNT_ROLES.join(", ")}` }, 400);
    }
    const accountId = c.req.param("accountId");
    const existing = getOrCreateAccount(accountId) ?? buildDefaultAccount(accountId);
    const updated = saveZaloAccount({ ...existing, role: role as Phase1AccountRole, updated_at: nowIso() });
    return c.json({ ok: true, data: updated });
});

app.patch("/accounts/:accountId/status", async (c) => {
    const body = await readJson(c);
    const status = getString(body, "status");
    if (!status || !ACCOUNT_STATUSES.includes(status as Phase1AccountStatus)) {
        return c.json({ ok: false, error: `status must be one of: ${ACCOUNT_STATUSES.join(", ")}` }, 400);
    }
    const accountId = c.req.param("accountId");
    const existing = getOrCreateAccount(accountId) ?? buildDefaultAccount(accountId);
    const riskFlags = toStringArray(body.risk_flags ?? existing.risk_flags);
    const updated = saveZaloAccount({
        ...existing,
        status: status as Phase1AccountStatus,
        risk_flags: riskFlags,
        last_health_check_at: nowIso(),
        updated_at: nowIso(),
    });
    return c.json({ ok: true, data: updated });
});

app.post("/profile-sets", async (c) => {
    const body = await readJson(c);
    const timestamp = nowIso();
    const profileSet: StoredProfileSet = {
        profile_set_id: getString(body, "profile_set_id") ?? makePhase1Id("profile"),
        campaign_id: getString(body, "campaign_id"),
        avatar_path: getString(body, "avatar_path"),
        display_name: getString(body, "display_name"),
        bio: getString(body, "bio"),
        target_segment: getString(body, "target_segment"),
        opening_script_id: getString(body, "opening_script_id"),
        created_at: timestamp,
        updated_at: timestamp,
    };
    return c.json({ ok: true, data: saveProfileSet(profileSet) });
});

app.post("/accounts/:accountId/apply-profile-set", async (c) => {
    const body = await readJson(c);
    const accountId = c.req.param("accountId");
    const profileSetId = getString(body, "profile_set_id");
    if (!profileSetId) return c.json({ ok: false, error: "profile_set_id required" }, 400);
    const profileSet = getProfileSet(profileSetId);
    if (!profileSet) return c.json({ ok: false, error: `Profile set "${profileSetId}" not found` }, 404);
    const existing = getOrCreateAccount(accountId) ?? buildDefaultAccount(accountId);
    const account = saveZaloAccount({ ...existing, profile_set_id: profileSetId, updated_at: nowIso() });
    const action = createAction({
        type: "update_profile",
        account_id: accountId,
        target_type: "user",
        target_id: account.own_id ?? accountId,
        campaign_id: profileSet.campaign_id,
        template_id: profileSet.opening_script_id,
        payload: { profile_set_id: profileSetId, avatar_path: profileSet.avatar_path, bio: profileSet.bio },
    });
    return c.json({ ok: true, data: { account, action } });
});

app.get("/profile-sets", (c) => c.json({ ok: true, data: loadProfileSets() }));

app.post("/phone-leads/import", async (c) => {
    const body = await readJson(c);
    const sourceId = buildLeadSource(body, "phone_list");
    const phones = normalizePhoneList(body.phones ?? body.text);
    const timestamp = nowIso();
    const segment = getString(body, "segment");
    const imported = savePhoneLeads(
        phones.map((phone) => {
            const existing = getPhoneLead(phone);
            return {
                phone,
                source_id: sourceId ?? existing?.source_id,
                zalo_uid: existing?.zalo_uid,
                profile_name: existing?.profile_name,
                friend_status: existing?.friend_status,
                segment: segment ?? existing?.segment,
                stage: existing?.stage ?? "new_lead",
                last_touch_at: existing?.last_touch_at,
                next_follow_up_at: existing?.next_follow_up_at,
                raw: existing?.raw,
                created_at: existing?.created_at ?? timestamp,
                updated_at: timestamp,
            };
        }),
    );
    return c.json({ ok: true, data: { imported: imported.length, phone_leads: imported } });
});

app.post("/phone-leads/resolve", async (c) => {
    const body = await readJson(c);
    const accountId = getString(body, "account_id") ?? getString(body, "accountId");
    if (!accountId) return c.json({ ok: false, error: "account_id required" }, 400);
    const requestedPhones = normalizePhoneList(body.phones);
    const limit = Number(body.limit ?? (requestedPhones.length || 50));
    const candidates = requestedPhones.length
        ? requestedPhones.map((phone) => getPhoneLead(phone) ?? { phone })
        : loadPhoneLeads().filter((lead) => !lead.zalo_uid).slice(0, limit);
    const actions = candidates.slice(0, limit).map((lead) =>
        createAction({
            type: "resolve_phone",
            account_id: accountId,
            target_type: "phone",
            target_id: normalizePhone(lead.phone),
            campaign_id: getString(body, "campaign_id"),
            payload: { use_bulk: body.use_bulk !== false },
        }),
    );
    const executed = body.run === true ? await executeActionsSequential(actions) : [];
    return c.json({ ok: true, data: { enqueued: actions.length, actions, executed } });
});

app.post("/phone-leads/convert", async (c) => {
    const body = await readJson(c);
    const accountId = getString(body, "account_id") ?? getString(body, "accountId");
    if (!accountId) return c.json({ ok: false, error: "account_id required" }, 400);

    const sourceId = buildLeadSource(body, "phone_list");
    const phones = normalizePhoneList(body.phones ?? body.text);
    const timestamp = nowIso();
    const segment = getString(body, "segment");
    const imported = savePhoneLeads(
        phones.map((phone) => {
            const existing = getPhoneLead(phone);
            return {
                phone,
                source_id: sourceId ?? existing?.source_id,
                zalo_uid: existing?.zalo_uid,
                profile_name: existing?.profile_name,
                friend_status: existing?.friend_status,
                segment: segment ?? existing?.segment,
                stage: existing?.stage ?? "new_lead",
                last_touch_at: existing?.last_touch_at,
                next_follow_up_at: existing?.next_follow_up_at,
                raw: existing?.raw,
                created_at: existing?.created_at ?? timestamp,
                updated_at: timestamp,
            };
        }),
    );
    const limit = Number(body.limit ?? phones.length);
    const actions = imported.slice(0, limit).map((lead) =>
        createAction({
            type: "resolve_phone",
            account_id: accountId,
            target_type: "phone",
            target_id: normalizePhone(lead.phone),
            campaign_id: getString(body, "campaign_id"),
            payload: { use_bulk: body.use_bulk !== false },
        }),
    );
    const executed = await executeActionsSequential(actions);
    const phone_leads = phones.map((phone) => getPhoneLead(phone)).filter(Boolean);
    return c.json({
        ok: true,
        data: {
            imported: imported.length,
            enqueued: actions.length,
            executed,
            phone_leads,
        },
    });
});

app.get("/phone-leads", (c) => c.json({ ok: true, data: loadPhoneLeads() }));

app.get("/phone-leads/:phone", (c) => {
    const phone = normalizePhone(c.req.param("phone"));
    const lead = getPhoneLead(phone);
    if (!lead) return c.json({ ok: false, error: `Phone lead "${phone}" not found` }, 404);
    return c.json({ ok: true, data: lead });
});

app.post("/group-candidates/import", async (c) => {
    const body = await readJson(c);
    const sourceId = buildLeadSource(body, "zalo_group");
    const links = Array.from(new Set(toStringArray(body.links ?? body.text)));
    const timestamp = nowIso();
    const keywords = toStringArray(body.keywords);
    const candidates = saveGroupCandidates(
        links.map((link) => {
            const existing = getGroupCandidate(link);
            return {
                group_link: link,
                group_id: existing?.group_id,
                name: existing?.name,
                member_count: existing?.member_count,
                keywords: keywords.length ? keywords : existing?.keywords ?? [],
                score: existing?.score,
                score_breakdown: existing?.score_breakdown,
                status: existing?.status ?? "new",
                source_id: sourceId ?? existing?.source_id,
                recommended_action: existing?.recommended_action,
                raw: existing?.raw,
                created_at: existing?.created_at ?? timestamp,
                updated_at: timestamp,
            };
        }),
    );
    return c.json({ ok: true, data: { imported: candidates.length, group_candidates: candidates } });
});

app.post("/group-candidates/inspect", async (c) => {
    const body = await readJson(c);
    const accountId = getString(body, "account_id") ?? getString(body, "accountId");
    if (!accountId) return c.json({ ok: false, error: "account_id required" }, 400);
    const links = toStringArray(body.links ?? body.group_links);
    const candidates = links.length
        ? links.map((link) => getGroupCandidate(link) ?? { group_link: link })
        : loadGroupCandidates().filter((candidate) => candidate.status === "new");
    const limit = Number(body.limit ?? (candidates.length || 50));
    const actions = candidates.slice(0, limit).map((candidate) =>
        createAction({
            type: "inspect_group",
            account_id: accountId,
            target_type: "group_link",
            target_id: candidate.group_link,
            campaign_id: getString(body, "campaign_id"),
            payload: { group_link: candidate.group_link, member_page: body.member_page ?? 1 },
        }),
    );
    const executed = body.run === true ? await executeActionsSequential(actions) : [];
    return c.json({ ok: true, data: { enqueued: actions.length, actions, executed } });
});

app.post("/group-candidates/convert-members", async (c) => {
    const body = await readJson(c);
    const accountId = getString(body, "account_id") ?? getString(body, "accountId");
    if (!accountId) return c.json({ ok: false, error: "account_id required" }, 400);

    const sourceId = buildLeadSource(body, "zalo_group");
    const links = Array.from(new Set(toStringArray(body.links ?? body.group_links ?? body.text)));
    const timestamp = nowIso();
    const keywords = toStringArray(body.keywords);
    const campaignId = getString(body, "campaign_id");
    const maxMembers = Number(body.max_members ?? 1000);
    const shouldJoinGroup = body.join_group === true || body.joinBeforeScan === true || body.join_before_scan === true;
    const joinDelayMs = Math.max(positiveNumber(body.join_delay_ms ?? body.joinDelayMs, 30_000), 10_000);

    const candidates = saveGroupCandidates(
        links.map((link) => {
            const existing = getGroupCandidate(link);
            return {
                group_link: link,
                group_id: existing?.group_id,
                name: existing?.name,
                member_count: existing?.member_count,
                keywords: keywords.length ? keywords : existing?.keywords ?? [],
                score: existing?.score,
                score_breakdown: existing?.score_breakdown,
                status: existing?.status ?? "new",
                source_id: sourceId ?? existing?.source_id,
                recommended_action: existing?.recommended_action,
                raw: existing?.raw,
                created_at: existing?.created_at ?? timestamp,
                updated_at: timestamp,
            };
        }),
    );

    const inspectActions = candidates.map((candidate) =>
        createAction({
            type: "inspect_group",
            account_id: accountId,
            target_type: "group_link",
            target_id: candidate.group_link,
            campaign_id: campaignId,
            payload: { group_link: candidate.group_link, member_page: body.member_page ?? 1 },
        }),
    );
    const inspected = await executeActionsSequential(inspectActions);

    const joinActions = shouldJoinGroup
        ? inspected
            .map((action) => getGroupCandidate(String(action.payload?.group_link ?? action.target_id)))
            .filter((candidate): candidate is StoredGroupCandidate => !!candidate?.group_link)
            .map((candidate) =>
                createAction({
                    type: "join_group",
                    account_id: accountId,
                    target_type: "group_link",
                    target_id: candidate.group_link,
                    campaign_id: campaignId,
                    payload: { group_link: candidate.group_link, source_id: candidate.source_id },
                }),
            )
        : [];
    const joined = shouldJoinGroup
        ? await executeActionsSequentialWithDelay(
            joinActions.map((action) =>
                saveActionQueueItem({
                    ...action,
                    status: "approved",
                    approved_at: nowIso(),
                    updated_at: nowIso(),
                }),
            ),
            joinDelayMs,
            0,
        )
        : [];

    const scanActions = inspected
        .map((action) => getGroupCandidate(String(action.payload?.group_link ?? action.target_id)))
        .filter((candidate): candidate is StoredGroupCandidate => !!candidate?.group_id)
        .map((candidate) =>
            createAction({
                type: "scan_group_member",
                account_id: accountId,
                target_type: "group",
                target_id: String(candidate.group_id),
                campaign_id: campaignId,
                payload: { source_id: candidate.source_id, max_members: maxMembers, group_link: candidate.group_link },
            }),
        );
    const scanned = await executeActionsSequential(scanActions);
    const groupIds = new Set(scanActions.map((action) => action.target_id));
    const group_members = loadGroupMembers().filter((member) => groupIds.has(member.group_id));

    return c.json({
        ok: true,
        data: {
            imported: candidates.length,
            inspected,
            joined,
            scanned,
            group_members,
        },
    });
});

app.post("/group-candidates/:groupId/score", async (c) => {
    const body = await readJson(c);
    const identifier = c.req.param("groupId");
    const candidate = getGroupCandidate(identifier);
    if (!candidate) return c.json({ ok: false, error: `Group candidate "${identifier}" not found` }, 404);
    const memberScore = Math.min(3, Math.floor((candidate.member_count ?? 0) / 300));
    const keywordScore = candidate.keywords.length ? 3 : 0;
    const activityScore = Number(body.activity_score ?? 0);
    const leaderScore = Number(body.leader_score ?? 0);
    const painScore = Number(body.pain_score ?? 0);
    const duplicatePenalty = Math.max(0, Number(body.duplicate_penalty ?? 0));
    const breakdown = {
        member_count: memberScore,
        keyword_match: keywordScore,
        activity_recent: activityScore,
        leader_fit: leaderScore,
        pain_signal: painScore,
        duplicate_penalty: -duplicatePenalty,
    };
    const score = Math.max(0, memberScore + keywordScore + activityScore + leaderScore + painScore - duplicatePenalty);
    const updated: StoredGroupCandidate = {
        ...candidate,
        score,
        score_breakdown: breakdown,
        status: score >= 7 ? "priority" : candidate.status,
        recommended_action: typeof body.recommended_action === "string" ? body.recommended_action : candidate.recommended_action,
        updated_at: nowIso(),
    };
    return c.json({ ok: true, data: saveGroupCandidate(updated) });
});

app.post("/group-candidates/:groupId/scan-members", async (c) => {
    const body = await readJson(c);
    const accountId = getString(body, "account_id") ?? getString(body, "accountId");
    if (!accountId) return c.json({ ok: false, error: "account_id required" }, 400);
    const identifier = c.req.param("groupId");
    const candidate = getGroupCandidate(identifier);
    const groupLink = candidate?.group_link ?? (isGroupLink(identifier) ? identifier : undefined);
    const groupId = candidate?.group_id ?? identifier;
    const shouldJoinGroup = body.join_group === true || body.joinBeforeScan === true || body.join_before_scan === true;
    const joinDelayMs = Math.max(positiveNumber(body.join_delay_ms ?? body.joinDelayMs, 30_000), 10_000);
    const joined = shouldJoinGroup && groupLink && body.run === true
        ? await executeActionsSequentialWithDelay(
            [
                saveActionQueueItem({
                    ...createAction({
                        type: "join_group",
                        account_id: accountId,
                        target_type: "group_link",
                        target_id: groupLink,
                        campaign_id: getString(body, "campaign_id"),
                        payload: { source_id: candidate?.source_id, group_link: groupLink },
                    }),
                    status: "approved",
                    approved_at: nowIso(),
                    updated_at: nowIso(),
                }),
            ],
            joinDelayMs,
            0,
        )
        : [];
    const action = createAction({
        type: "scan_group_member",
        account_id: accountId,
        target_type: groupLink && !candidate?.group_id ? "group_link" : "group",
        target_id: groupId,
        campaign_id: getString(body, "campaign_id"),
        payload: { source_id: candidate?.source_id, max_members: body.max_members, group_link: groupLink },
    });
    const executed = body.run === true ? await executeAction(action) : undefined;
    return c.json({ ok: true, data: { action, joined, executed } });
});

app.get("/group-candidates", (c) => c.json({ ok: true, data: loadGroupCandidates() }));

app.get("/group-candidates/progress", (c) => c.json({ ok: true, data: buildGroupScanProgress() }));

app.get("/group-members", (c) => {
    const groupId = c.req.query("group_id") ?? c.req.query("groupId");
    return c.json({ ok: true, data: loadGroupMembers(groupId) });
});

app.post("/group-members/enrich-gender", async (c) => {
    const body = await readJson(c);
    const accountId = getAnyString(body, ["account_id", "accountId"]);
    if (!accountId) return c.json({ ok: false, error: "account_id required" }, 400);

    const groupId = getAnyString(body, ["group_id", "groupId"]);
    const inputUids = normalizeUidList(body.uids ?? body.user_ids ?? body.userIds ?? body.target_ids ?? body.targetIds);
    const sourceMembers = groupId ? loadGroupMembers(groupId) : loadGroupMembers();
    const rawUids = inputUids.length ? inputUids : sourceMembers.map((member) => member.zalo_uid);
    const session = getSession(accountId);
    const sessionOwnId = session?.ownId;
    const limit = Math.floor(positiveNumber(body.limit, rawUids.length));
    const uids = Array.from(new Set(rawUids)).filter((uid) => uid && uid !== sessionOwnId).slice(0, limit);
    if (!uids.length) return c.json({ ok: false, error: "No UID to enrich" }, 400);

    const existingGender = new Set(
        sourceMembers
            .filter((member) => uids.includes(member.zalo_uid) && member.gender && member.gender !== "unknown")
            .map((member) => member.zalo_uid),
    );
    if (getBoolean(body, "dry_run", getBoolean(body, "dryRun", false))) {
        return c.json({
            ok: true,
            data: {
                mode: "dry_run",
                account_id: accountId,
                group_id: groupId,
                requested: rawUids.length,
                selected: uids.length,
                known_gender: existingGender.size,
                uids: uids.slice(0, 100),
                variables: ["{{salutation}}", "{{gender}}", "{{gender_code}}", "{{name}}", "{{first_name}}", "{{zalo_uid}}"],
            },
        });
    }

    const api = session?.api as SessionApi | undefined;
    if (!api) return c.json({ ok: false, error: `No active session for account "${accountId}"` }, 404);
    if (typeof api.getUserInfo !== "function") return c.json({ ok: false, error: "getUserInfo is not available" }, 400);

    const batchSize = Math.min(Math.floor(positiveNumber(body.batch_size ?? body.batchSize, 50)), 100);
    const profileByUid = new Map<string, unknown>();
    const failed: JsonRecord[] = [];

    for (const chunk of chunkItems(uids, batchSize)) {
        try {
            const raw = await api.getUserInfo(chunk);
            for (const uid of chunk) {
                const profile = pickProfileForUid(raw, uid);
                if (profile) profileByUid.set(uid, profile);
            }
        } catch (error) {
            failed.push({ uids: chunk, error: error instanceof Error ? error.message : String(error) });
        }
    }

    const updated = updateStoredGroupMemberProfiles(uids, profileByUid, groupId);
    const enriched = updated.filter((member) => member.gender && member.gender !== "unknown").length;

    return c.json({
        ok: true,
        data: {
            account_id: accountId,
            group_id: groupId,
            requested: rawUids.length,
            selected: uids.length,
            fetched_profiles: profileByUid.size,
            updated: updated.length,
            enriched_gender: enriched,
            unknown_gender: updated.filter((member) => member.gender === "unknown").length,
            failed,
            variables: ["{{salutation}}", "{{gender}}", "{{gender_code}}", "{{name}}", "{{first_name}}", "{{zalo_uid}}"],
        },
    });
});

app.get("/group-members.csv", (c) => {
    const groupId = c.req.query("group_id") ?? c.req.query("groupId");
    const rows = loadGroupMembers(groupId).map((member) => ({
        group_id: member.group_id,
        zalo_uid: member.zalo_uid,
        name: member.name,
        gender: member.gender,
        gender_updated_at: member.gender_updated_at,
        source_id: member.source_id,
        stage: member.stage,
        tags: member.tags.join("|"),
        created_at: member.created_at,
        updated_at: member.updated_at,
    }));
    const filename = groupId ? `phase1-group-members-${groupId}.csv` : "phase1-group-members.csv";
    return new Response(rowsToCsv(rows), {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="${filename.replace(/[^a-zA-Z0-9_.-]/g, "_")}"`,
        },
    });
});

app.get("/friend-requests/stats", (c) => {
    const accountId = c.req.query("account_id") ?? c.req.query("accountId");
    return c.json({ ok: true, data: buildFriendRequestStats(accountId) });
});

app.get("/group-invites/stats", (c) => {
    const accountId = c.req.query("account_id") ?? c.req.query("accountId");
    const limit = Math.floor(positiveNumber(c.req.query("limit"), 50));
    return c.json({ ok: true, data: buildGroupInviteStats(accountId, limit) });
});

app.post("/invite-target-groups/import", async (c) => {
    const body = await readJson(c);
    const rows = inviteRows(body);
    if (!rows.length) return c.json({ ok: false, error: "rows must contain at least one invite target group" }, 400);
    const validRows = rows.filter((row) => !isInviteTargetRowBlank(row));
    if (!validRows.length) return c.json({ ok: false, error: "rows do not contain any valid invite target group" }, 400);

    const timestamp = nowIso();
    const existingById = new Map(loadInviteTargetGroups().map((group) => [group.target_group_id, group]));
    const groups = validRows.map((row) => buildInviteTargetGroupFromRow(row, existingById, timestamp));
    saveInviteTargetGroups(groups);

    return c.json({
        ok: true,
        data: {
            imported: groups.length,
            ready: groups.filter((group) => group.traffic_status === "ready").length,
            not_ready: groups.filter((group) => group.traffic_status === "not_ready").length,
            groups,
        },
    });
});

app.get("/invite-target-groups", (c) => c.json({ ok: true, data: loadInviteTargetGroups() }));

app.post("/invite-source-groups/import", async (c) => {
    const body = await readJson(c);
    const rows = inviteRows(body);
    if (!rows.length) return c.json({ ok: false, error: "rows must contain at least one invite source group" }, 400);
    const validRows = rows.filter((row) => !isInviteSourceRowBlank(row));
    if (!validRows.length) return c.json({ ok: false, error: "rows do not contain any valid invite source group" }, 400);

    const timestamp = nowIso();
    const targetGroups = loadInviteTargetGroups();
    const existingById = new Map(loadInviteSourceGroups().map((group) => [group.source_group_id, group]));
    const groups = validRows.map((row) => buildInviteSourceGroupFromRow(row, targetGroups, existingById, timestamp));
    saveInviteSourceGroups(groups);

    return c.json({
        ok: true,
        data: {
            imported: groups.length,
            matched: groups.filter((group) => !!group.matched_target_group_id).length,
            needs_review: groups.filter((group) => group.status === "needs_review").length,
            groups,
        },
    });
});

app.get("/invite-source-groups", (c) => c.json({ ok: true, data: loadInviteSourceGroups() }));

app.post("/invite-source-groups", async (c) => {
    const body = await readJson(c);
    const timestamp = nowIso();
    const existingById = new Map(loadInviteSourceGroups().map((group) => [group.source_group_id, group]));
    const row = inviteSourceGroupRowFromBody(body);
    const targetGroups = loadInviteTargetGroups();
    const validationError = validateInviteSourceGroupRow(row, targetGroups);
    if (validationError) return c.json({ ok: false, error: validationError }, 400);

    const group = buildInviteSourceGroupFromRow(row, targetGroups, existingById, timestamp);
    saveInviteSourceGroups([group]);

    return c.json({ ok: true, data: { group, groups: loadInviteSourceGroups() } });
});

app.patch("/invite-source-groups/:sourceGroupId", async (c) => {
    const sourceGroupId = c.req.param("sourceGroupId");
    const existing = loadInviteSourceGroups().find((group) => group.source_group_id === sourceGroupId);
    if (!existing) return c.json({ ok: false, error: "Source group not found" }, 404);

    const body = await readJson(c);
    const timestamp = nowIso();
    const existingById = new Map(loadInviteSourceGroups().map((group) => [group.source_group_id, group]));
    const row = inviteSourceGroupRowFromBody({ ...body, source_group_id: sourceGroupId }, existing);
    const targetGroups = loadInviteTargetGroups();
    const validationError = validateInviteSourceGroupRow(row, targetGroups);
    if (validationError) return c.json({ ok: false, error: validationError }, 400);

    const group = buildInviteSourceGroupFromRow(row, targetGroups, existingById, timestamp);
    saveInviteSourceGroups([group]);

    return c.json({ ok: true, data: { group, groups: loadInviteSourceGroups() } });
});

app.delete("/invite-source-groups/:sourceGroupId", (c) => {
    const sourceGroupId = c.req.param("sourceGroupId");
    const deleted = deleteInviteSourceGroup(sourceGroupId);
    if (!deleted) return c.json({ ok: false, error: "Source group not found" }, 404);
    return c.json({ ok: true, data: { deleted: true, source_group_id: sourceGroupId, groups: loadInviteSourceGroups() } });
});

app.post("/invite-candidates/generate", async (c) => {
    const body = await readJson(c);
    const campaignId = getAnyString(body, ["campaign_id", "campaignId"]);
    if (!campaignId) return c.json({ ok: false, error: "campaign_id required" }, 400);

    const { accounts, rejected } = resolveMessageCampaignAccounts(body);
    if (!accounts.length) {
        return c.json({ ok: false, error: "No active sending accounts available", data: { rejected_accounts: rejected } }, 400);
    }

    const sourceGroupIds = new Set(inviteStringArray(body.source_group_ids ?? body.sourceGroupIds));
    const targetGroupIds = new Set(inviteStringArray(body.target_group_ids ?? body.targetGroupIds));
    const sourceGroups = loadInviteSourceGroups()
        .filter((group) => !sourceGroupIds.size || sourceGroupIds.has(group.source_group_id));
    const targetGroups = loadInviteTargetGroups()
        .filter((group) => !targetGroupIds.size || targetGroupIds.has(group.target_group_id));
    const accountIds = accounts.map((account) => account.account_id);
    const perSourceLimit = Math.min(
        Math.floor(positiveNumber(body.per_source_limit ?? body.perSourceLimit, 10)),
        30,
    );
    const dryRun = getBoolean(body, "dry_run", getBoolean(body, "dryRun", false));
    const result = buildInviteCandidates({
        campaignId,
        sourceGroups,
        targetGroups,
        groupMembers: loadGroupMembers(),
        existingCandidates: loadInviteCandidates(),
        accountIds,
        sourceAccountIdsBySourceId: buildInviteSourceAccountIdsBySourceId(sourceGroups, accountIds),
        perSourceLimit,
        nowIso: nowIso(),
        makeId: makePhase1Id,
    });

    if (dryRun) {
        return c.json({
            ok: true,
            data: {
                mode: "dry_run",
                campaign_id: campaignId,
                generated: result.candidates.length,
                skipped: result.skipped,
                candidates: result.candidates,
            },
        });
    }

    saveInviteCandidates(result.candidates);
    for (const candidate of result.candidates) {
        saveInviteWorkflowEvent({
            candidate_id: candidate.candidate_id,
            event_type: "generated",
            event_payload: {
                campaign_id: candidate.campaign_id,
                source_group_id: candidate.source_group_id,
                target_group_id: candidate.target_group_id,
            },
        });
    }

    return c.json({
        ok: true,
        data: {
            campaign_id: campaignId,
            generated: result.candidates.length,
            skipped: result.skipped,
            candidates: result.candidates,
        },
    });
});

app.post("/invite-candidates/enqueue-approved", async (c) => {
    const body = await readJson(c);
    const campaignId = getAnyString(body, ["campaign_id", "campaignId"]);
    const accountId = getAnyString(body, ["account_id", "accountId"]);
    const limit = Math.min(Math.floor(positiveNumber(body.limit, 10)), 30);
    const delayMs = resolveDirectMessageDelayMs(body.delay_ms ?? body.delayMs);
    const jitterMs = resolveDirectMessageJitterMs(body.jitter_ms ?? body.jitterMs);
    const approvedCandidates = loadInviteCandidates()
        .filter((candidate) =>
            candidate.approval_status === "approved"
            && !candidate.action_id
            && (!campaignId || candidate.campaign_id === campaignId)
            && (!accountId || !candidate.sending_account_id || candidate.sending_account_id === accountId)
        )
        .sort((left, right) => {
            const approvedSort = String(left.approved_at ?? left.updated_at)
                .localeCompare(String(right.approved_at ?? right.updated_at));
            return approvedSort || left.updated_at.localeCompare(right.updated_at);
        });
    const selectedCandidates = approvedCandidates.slice(0, limit);
    const needsFallbackAccount = selectedCandidates.some((candidate) => !candidate.sending_account_id);
    const resolved = needsFallbackAccount ? resolveMessageCampaignAccounts(body) : { accounts: [], rejected: [] };
    const fallbackAccounts: StoredZaloAccount[] = [];
    const rejectedFallbackAccounts = resolved.rejected.slice();

    for (const account of resolved.accounts) {
        const validation = validateActiveInviteSendingAccount(account.account_id);
        if (validation.ok) {
            fallbackAccounts.push(validation.account);
            continue;
        }
        rejectedFallbackAccounts.push({ account_id: account.account_id, reason: validation.reason });
    }

    if (needsFallbackAccount && !fallbackAccounts.length) {
        return c.json({
            ok: false,
            error: "No active sending accounts available for unassigned invite candidates",
            data: { rejected_accounts: rejectedFallbackAccounts },
        }, 400);
    }

    const timestamp = nowIso();
    const actions: StoredActionQueueItem[] = [];
    const queuedCandidates: StoredInviteCandidate[] = [];
    const skippedCandidates: JsonRecord[] = [];
    let accountIndex = 0;

    for (const candidate of selectedCandidates) {
        const targetLinkProblem = inviteCandidateTargetLinkProblem(candidate);
        if (targetLinkProblem) {
            skippedCandidates.push({
                candidate_id: candidate.candidate_id,
                target_group_id: candidate.target_group_id,
                reason: targetLinkProblem,
            });
            continue;
        }

        const existingAction = activeInviteActionForCandidate(candidate.candidate_id);
        if (existingAction) {
            relinkInviteCandidateToExistingAction(candidate, existingAction, timestamp);
            skippedCandidates.push({
                candidate_id: candidate.candidate_id,
                action_id: existingAction.action_id,
                action_status: existingAction.status,
                reason: "active_invite_action_exists",
            });
            continue;
        }

        let actionAccountId: string | undefined;
        if (candidate.sending_account_id) {
            const validation = validateActiveInviteSendingAccount(candidate.sending_account_id);
            if (!validation.ok) {
                skippedCandidates.push({
                    candidate_id: candidate.candidate_id,
                    account_id: candidate.sending_account_id,
                    reason: validation.reason,
                });
                continue;
            }
            actionAccountId = validation.account.account_id;
        } else {
            actionAccountId = fallbackAccounts[accountIndex % fallbackAccounts.length]?.account_id;
            accountIndex += 1;
        }

        if (!actionAccountId) {
            skippedCandidates.push({ candidate_id: candidate.candidate_id, reason: "no_active_sending_account" });
            continue;
        }

        const actionPayload = {
            message: candidate.message_text,
            source_group_id: candidate.source_group_id,
            target_group_id: candidate.target_group_id,
            target_group_link: candidate.target_link,
            invite_candidate_id: candidate.candidate_id,
            queue_source: "invite_workflow",
            batch_delay_ms: delayMs,
            batch_jitter_ms: jitterMs,
            max_same_content_per_day: 20,
        };
        const recipientConflict = findOutreachRecipientConflict({
            type: "send_message",
            account_id: actionAccountId,
            target_type: "user",
            target_id: candidate.recipient_id,
            campaign_id: candidate.campaign_id,
            payload: actionPayload,
        });
        if (recipientConflict) {
            const reason = outreachRecipientConflictReason(recipientConflict);
            const conflictPayload = outreachRecipientConflictPayload(recipientConflict);
            const skippedCandidate = saveInviteCandidate({
                ...candidate,
                approval_status: "skipped",
                sending_account_id: candidate.sending_account_id ?? actionAccountId,
                skipped_at: candidate.skipped_at ?? timestamp,
                reason,
                updated_at: timestamp,
            });
            saveInviteWorkflowEvent({
                candidate_id: skippedCandidate.candidate_id,
                event_type: "skipped",
                event_payload: conflictPayload,
            });
            skippedCandidates.push({
                candidate_id: skippedCandidate.candidate_id,
                recipient_id: skippedCandidate.recipient_id,
                reason: "duplicate_outreach_recipient",
                ...conflictPayload,
            });
            continue;
        }

        const action = createAction({
            type: "send_message",
            account_id: actionAccountId,
            target_type: "user",
            target_id: candidate.recipient_id,
            campaign_id: candidate.campaign_id,
            template_id: candidate.template_key,
            payload: actionPayload,
        });
        const approvedAction = saveActionQueueItem({
            ...action,
            status: "approved",
            approved_at: timestamp,
            updated_at: timestamp,
        });
        const queuedCandidate = saveInviteCandidate({
            ...candidate,
            approval_status: "queued",
            sending_account_id: candidate.sending_account_id ?? actionAccountId,
            action_id: approvedAction.action_id,
            queued_at: timestamp,
            updated_at: timestamp,
        });

        saveInviteWorkflowEvent({
            candidate_id: queuedCandidate.candidate_id,
            event_type: "queued",
            event_payload: { action_id: approvedAction.action_id, account_id: actionAccountId },
        });
        actions.push(approvedAction);
        queuedCandidates.push(queuedCandidate);
    }

    const run = getBoolean(body, "run", false);
    const executed = run ? await executeActionsSequentialWithDelay(actions, delayMs, jitterMs) : [];
    const latestCandidates = new Map(
        queuedCandidates.map((candidate) => [
            candidate.candidate_id,
            getInviteCandidate(candidate.candidate_id) ?? candidate,
        ]),
    );

    return c.json({
        ok: true,
        data: {
            requested: selectedCandidates.length,
            enqueued: actions.length,
            actions,
            executed,
            candidates: queuedCandidates.map((candidate) => latestCandidates.get(candidate.candidate_id) ?? candidate),
            skipped: skippedCandidates,
            rate_limit: {
                delay_ms: delayMs,
                jitter_ms: jitterMs,
                min_delay_ms: MIN_DIRECT_MESSAGE_DELAY_MS,
            },
        },
    });
});

app.get("/invite-candidates/stats", (c) => c.json({ ok: true, data: buildInviteCandidateStats() }));

app.get("/invite-candidates", (c) => {
    const status = c.req.query("status");
    const campaignId = c.req.query("campaign_id") ?? c.req.query("campaignId");
    const sourceGroupId = c.req.query("source_group_id") ?? c.req.query("sourceGroupId");
    const targetGroupId = c.req.query("target_group_id") ?? c.req.query("targetGroupId");
    const cluster = c.req.query("cluster");
    const limit = Math.floor(positiveNumber(c.req.query("limit"), Number.MAX_SAFE_INTEGER));
    const normalizedCluster = cluster ? normalizeInviteCluster(cluster) : undefined;
    const candidates = loadInviteCandidates()
        .filter((candidate) => !status || candidate.approval_status === status)
        .filter((candidate) => !campaignId || candidate.campaign_id === campaignId)
        .filter((candidate) => !sourceGroupId || candidate.source_group_id === sourceGroupId)
        .filter((candidate) => !targetGroupId || candidate.target_group_id === targetGroupId)
        .filter((candidate) => !normalizedCluster || candidate.template_key === normalizedCluster)
        .sort((left, right) => right.updated_at.localeCompare(left.updated_at))
        .slice(0, limit);

    return c.json({ ok: true, data: candidates });
});

app.post("/invite-candidates/:candidateId/approve", async (c) => {
    const body = await readJson(c);
    const candidateId = c.req.param("candidateId");
    const candidate = getInviteCandidate(candidateId);
    if (!candidate) return c.json({ ok: false, error: `Invite candidate "${candidateId}" not found` }, 404);
    if (candidate.action_id) {
        return c.json({
            ok: false,
            error: "Invite candidate is already queued and cannot be approved again",
            data: { action_id: candidate.action_id },
        }, 400);
    }

    const overrideRisk = getBoolean(body, "override_risk", getBoolean(body, "overrideRisk", false));
    const targetLinkProblem = inviteCandidateTargetLinkProblem(candidate);
    if (targetLinkProblem) {
        return c.json({
            ok: false,
            error: "Invite candidate target link is missing or unsafe",
            data: {
                candidate_id: candidate.candidate_id,
                target_group_id: candidate.target_group_id,
                reason: targetLinkProblem,
            },
        }, 400);
    }

    const existingAction = activeInviteActionForCandidate(candidate.candidate_id);
    if (existingAction) {
        const updated = relinkInviteCandidateToExistingAction(candidate, existingAction, nowIso());
        return c.json({
            ok: false,
            error: "Invite candidate already has an active queued action",
            data: {
                candidate: updated,
                action_id: existingAction.action_id,
                action_status: existingAction.status,
            },
        }, 409);
    }

    const blockingRiskFlags = candidate.risk_flags.filter((flag) => INVITE_APPROVAL_BLOCKING_RISK_FLAGS.has(flag));
    if (blockingRiskFlags.length && !overrideRisk) {
        return c.json({
            ok: false,
            error: "Invite candidate has blocking risk flags",
            data: { risk_flags: blockingRiskFlags },
        }, 400);
    }

    const timestamp = nowIso();
    const sendingAccountId = getAnyString(body, ["sending_account_id", "sendingAccountId", "account_id", "accountId"]);
    const sendingAccount = sendingAccountId ? validateActiveInviteSendingAccount(sendingAccountId) : undefined;
    if (sendingAccount?.ok === false) {
        return c.json({
            ok: false,
            error: "Invalid sending account for invite candidate approval",
            data: { account_id: sendingAccountId, reason: sendingAccount.reason },
        }, 400);
    }

    const updated = saveInviteCandidate({
        ...candidate,
        approval_status: "approved",
        sending_account_id: sendingAccount?.account.account_id ?? candidate.sending_account_id,
        approved_at: timestamp,
        updated_at: timestamp,
    });
    saveInviteWorkflowEvent({
        candidate_id: updated.candidate_id,
        event_type: "approved",
        operator: getAnyString(body, ["operator"]),
        event_payload: { sending_account_id: updated.sending_account_id, override_risk: overrideRisk },
    });

    return c.json({ ok: true, data: updated });
});

app.post("/invite-candidates/:candidateId/skip", async (c) => {
    const body = await readJson(c);
    const candidateId = c.req.param("candidateId");
    const candidate = getInviteCandidate(candidateId);
    if (!candidate) return c.json({ ok: false, error: `Invite candidate "${candidateId}" not found` }, 404);

    const timestamp = nowIso();
    const reason = getAnyString(body, ["reason", "skip_reason", "skipReason"]);
    const skipReason = reason ?? "Invite candidate skipped by operator";
    let actionSyncedCandidate = false;

    if (candidate.action_id) {
        const action = getActionQueueItem(candidate.action_id);
        if (!action) {
            return c.json({
                ok: false,
                error: "Cannot skip a candidate because its linked action is missing",
                data: { action_id: candidate.action_id },
            }, 409);
        }

        if (action.status === "running" || action.status === "success" || action.status === "failed" || action.status === "blocked") {
            return c.json({
                ok: false,
                error: "Cannot skip a candidate after its linked action has started, succeeded, failed, or blocked",
                data: { action_id: action.action_id, action_status: action.status },
            }, 400);
        }

        if (action.status === "queued" || action.status === "approved") {
            saveActionQueueItemAndSyncInvite({
                ...action,
                status: "skipped",
                reason: skipReason,
                updated_at: timestamp,
            });
            actionSyncedCandidate = true;
        } else if (action.status === "skipped") {
            syncInviteCandidateForAction(action);
            actionSyncedCandidate = true;
        }
    }

    const candidateAfterActionSkip = getInviteCandidate(candidateId) ?? candidate;
    const updated = saveInviteCandidate({
        ...candidateAfterActionSkip,
        approval_status: "skipped",
        skipped_at: candidateAfterActionSkip.skipped_at ?? timestamp,
        reason: skipReason,
        updated_at: timestamp,
    });
    if (!actionSyncedCandidate) {
        saveInviteWorkflowEvent({
            candidate_id: updated.candidate_id,
            event_type: "skipped",
            operator: getAnyString(body, ["operator"]),
            event_payload: { reason: skipReason },
        });
    }

    return c.json({ ok: true, data: updated });
});

app.post("/invite-candidates/:candidateId/message", async (c) => {
    const body = await readJson(c);
    const candidateId = c.req.param("candidateId");
    const candidate = getInviteCandidate(candidateId);
    if (!candidate) return c.json({ ok: false, error: `Invite candidate "${candidateId}" not found` }, 404);
    if (candidate.action_id) {
        return c.json({
            ok: false,
            error: "Cannot edit a candidate after it has been queued; skip/cancel it first",
            data: { action_id: candidate.action_id },
        }, 400);
    }

    const message = getAnyString(body, ["message", "message_text", "messageText"]);
    if (!message) return c.json({ ok: false, error: "message required" }, 400);

    const updated = saveInviteCandidate({
        ...candidate,
        message_text: message,
        updated_at: nowIso(),
    });
    saveInviteWorkflowEvent({
        candidate_id: updated.candidate_id,
        event_type: "message_edited",
        operator: getAnyString(body, ["operator"]),
    });

    return c.json({ ok: true, data: updated });
});

app.get("/invite-events", (c) => {
    const candidateId = c.req.query("candidate_id") ?? c.req.query("candidateId");
    const limit = Math.floor(positiveNumber(c.req.query("limit"), Number.MAX_SAFE_INTEGER));
    const events = loadInviteEvents(candidateId)
        .sort((left, right) => right.created_at.localeCompare(left.created_at))
        .slice(0, limit);

    return c.json({ ok: true, data: events });
});

app.get("/message-campaigns", (c) => c.json({ ok: true, data: buildMessageCampaignStats() }));

app.get("/message-campaigns/:campaignId", (c) =>
    c.json({ ok: true, data: buildMessageCampaignStats(c.req.param("campaignId")) })
);

app.post("/message-campaigns", async (c) => {
    const body = await readJson(c);
    const campaignId = getAnyString(body, ["campaign_id", "campaignId"]);
    if (!campaignId) return c.json({ ok: false, error: "campaign_id required" }, 400);

    const message = getAnyString(body, ["message", "msg", "text"]);
    if (!message) return c.json({ ok: false, error: "message required" }, 400);

    const attachmentPaths = normalizeAttachmentPaths(
        body.attachment_paths
            ?? body.attachmentPaths
            ?? body.image_paths
            ?? body.imagePaths
            ?? body.attachments
            ?? body.images,
    );
    const groupId = getAnyString(body, ["group_id", "groupId"]);
    const inputUids = normalizeUidList(body.uids ?? body.user_ids ?? body.userIds ?? body.target_ids ?? body.targetIds ?? body.text_uids);
    const rawUids = inputUids.length
        ? inputUids
        : groupId
            ? normalizeUidList(loadGroupMembers(groupId).map((member) => member.zalo_uid))
            : [];
    if (!rawUids.length) {
        return c.json({ ok: false, error: "uids, user_ids, target_ids, or group_id must provide at least one UID" }, 400);
    }

    const { accounts, rejected } = resolveMessageCampaignAccounts(body);
    if (!accounts.length) {
        return c.json({ ok: false, error: "No active sending accounts available", data: { rejected_accounts: rejected } }, 400);
    }

    const requestedLimit = Math.floor(positiveNumber(body.limit, rawUids.length));
    const perAccountLimit = Math.floor(positiveNumber(body.per_account_limit ?? body.perAccountLimit, Number.MAX_SAFE_INTEGER));
    const delayMs = resolveDirectMessageDelayMs(body.delay_ms ?? body.delayMs);
    const jitterMs = resolveDirectMessageJitterMs(body.jitter_ms ?? body.jitterMs);
    const templateId = getAnyString(body, ["template_id", "templateId"]);
    const globalTemplateVariables = templateVariablesFromBody(body);
    const templateVariablesByUid = templateVariablesByTarget(
        body.template_variables_by_uid
            ?? body.templateVariablesByUid
            ?? body.variables_by_uid
            ?? body.variablesByUid
            ?? body.template_rows
            ?? body.templateRows
            ?? body.rows,
        ["zalo_uid", "uid", "target_id", "targetId", "user_id", "userId"],
    );
    const maxSameContentPerDay = positiveNumber(
        body.max_same_content_per_day ?? body.maxSameContentPerDay,
        Math.max(1, requestedLimit),
    );
    const autoApprove = getBoolean(body, "auto_approve", getBoolean(body, "autoApprove", true));
    const dryRun = getBoolean(body, "dry_run", getBoolean(body, "dryRun", false));
    const messageHash = messageCampaignContentHash(message, attachmentPaths);

    const existingKeys = new Set(
        loadActionQueue()
            .filter((action) =>
                action.type === "send_message"
                && action.campaign_id === campaignId
                && CAMPAIGN_RESERVED_STATUSES.has(action.status)
            )
            .map(actionMessageCampaignDeliveryKey)
            .filter((key): key is string => !!key),
    );
    const seenKeys = new Set(existingKeys);
    const ownIds = new Set(accounts.map((account) => account.own_id).filter((id): id is string => !!id));
    const uniqueUids = Array.from(new Set(rawUids));
    const capacityRows = accounts.map((account) => accountMessageCapacity(account, perAccountLimit));
    const capacityByAccount = new Map(capacityRows.map((row) => [String(row.account_id), Number(row.campaign_capacity ?? 0)]));
    const assignments: Array<{ uid: string; account_id: string }> = [];
    const skippedDuplicate: string[] = [];
    const skippedPriorOutreach: JsonRecord[] = [];
    const skippedOwnId: string[] = [];
    const notAssigned: string[] = [];
    let accountIndex = 0;

    for (const uid of uniqueUids) {
        if (assignments.length >= requestedLimit) break;
        if (ownIds.has(uid)) {
            skippedOwnId.push(uid);
            continue;
        }

        const key = messageCampaignDeliveryKey(campaignId, uid, templateId, messageHash);
        if (seenKeys.has(key)) {
            skippedDuplicate.push(uid);
            continue;
        }

        const recipientConflict = findOutreachRecipientConflict({
            type: "send_message",
            account_id: "",
            target_type: "user",
            target_id: uid,
            campaign_id: campaignId,
            payload: {
                message,
                source_group_id: groupId,
                attachments: attachmentPaths,
                queue_source: "message_campaign",
            },
        });
        if (recipientConflict) {
            skippedPriorOutreach.push({
                uid,
                reason: "duplicate_outreach_recipient",
                ...outreachRecipientConflictPayload(recipientConflict),
            });
            continue;
        }

        let assigned: StoredZaloAccount | undefined;
        for (let offset = 0; offset < accounts.length; offset += 1) {
            const index = (accountIndex + offset) % accounts.length;
            const account = accounts[index];
            const capacity = capacityByAccount.get(account.account_id) ?? 0;
            if (capacity <= 0) continue;
            assigned = account;
            capacityByAccount.set(account.account_id, capacity - 1);
            accountIndex = (index + 1) % accounts.length;
            break;
        }

        if (!assigned) {
            notAssigned.push(uid);
            continue;
        }

        seenKeys.add(key);
        assignments.push({ uid, account_id: assigned.account_id });
    }

    const plan = {
        campaign_id: campaignId,
        template_id: templateId,
        source: inputUids.length ? "uids" : "group_members",
        group_id: groupId,
        requested: rawUids.length,
        unique_targets: uniqueUids.length,
        selected: assignments.length,
        skipped_duplicate: skippedDuplicate.length,
        skipped_prior_outreach: skippedPriorOutreach.length,
        skipped_own_id: skippedOwnId.length,
        not_assigned: notAssigned.length,
        rejected_accounts: rejected,
        accounts: capacityRows.map((row) => ({
            ...row,
            assigned: assignments.filter((assignment) => assignment.account_id === row.account_id).length,
        })),
        preview: {
            assignments: assignments.slice(0, 100),
            duplicate_uids: skippedDuplicate.slice(0, 100),
            prior_outreach_uids: skippedPriorOutreach.slice(0, 100),
            not_assigned_uids: notAssigned.slice(0, 100),
        },
        rate_limit: {
            delay_ms: delayMs,
            jitter_ms: jitterMs,
            min_delay_ms: MIN_DIRECT_MESSAGE_DELAY_MS,
            per_account_limit: perAccountLimit,
            max_same_content_per_day: maxSameContentPerDay,
        },
        message,
        template_variables: messageTemplateKeys(message),
        supported_variables: [
            "{{salutation}}",
            "{{gender}}",
            "{{gender_code}}",
            "{{name}}",
            "{{first_name}}",
            "{{zalo_uid}}",
            "any {{spreadsheet_header}} from template_variables",
        ],
        custom_template_variable_count: Object.keys(globalTemplateVariables).length,
        custom_template_target_count: templateVariablesByUid.size,
        rendered_preview: assignments.slice(0, 10).map((assignment) => {
            const variables = {
                account_id: assignment.account_id,
                target_id: assignment.uid,
                target_type: "user",
                zalo_uid: assignment.uid,
                uid: assignment.uid,
                group_id: groupId ?? "",
                ...targetTemplateVariables(assignment.uid, globalTemplateVariables, templateVariablesByUid),
            };
            return {
                uid: assignment.uid,
                account_id: assignment.account_id,
                message: renderMessageTemplate(message, variables),
                unresolved: unresolvedMessageTemplateKeys(message, variables),
                variables,
            };
        }),
        attachments: attachmentPaths,
        auto_approve: autoApprove,
    };

    if (dryRun) return c.json({ ok: true, data: { mode: "dry_run", ...plan } });

    const actions = assignments.map((assignment) => {
        const variables = targetTemplateVariables(assignment.uid, globalTemplateVariables, templateVariablesByUid);
        return createAction({
            type: "send_message",
            account_id: assignment.account_id,
            target_type: "user",
            target_id: assignment.uid,
            campaign_id: campaignId,
            template_id: templateId,
            payload: {
                message,
                max_same_content_per_day: maxSameContentPerDay,
                batch_delay_ms: delayMs,
                batch_jitter_ms: jitterMs,
                source_group_id: groupId,
                attachments: attachmentPaths,
                queue_source: "message_campaign",
                ...(hasTemplateVariables(variables) ? { template_variables: variables } : {}),
            },
        });
    });
    const savedActions = autoApprove
        ? actions.map((action) =>
            saveActionQueueItem({
                ...action,
                status: "approved",
                approved_at: nowIso(),
                updated_at: nowIso(),
            }),
        )
        : actions;

    return c.json({
        ok: true,
        data: {
            ...plan,
            enqueued: savedActions.length,
            actions: savedActions,
            stats: buildMessageCampaignStats(campaignId),
        },
    });
});

app.post("/message-campaigns/:campaignId/approve", async (c) => {
    const body = await readJson(c);
    const campaignId = c.req.param("campaignId");
    const accountId = getAnyString(body, ["account_id", "accountId"]);
    const limit = Math.floor(positiveNumber(body.limit, Number.MAX_SAFE_INTEGER));
    const actions = loadActionQueue()
        .filter((action) =>
            action.type === "send_message"
            && action.campaign_id === campaignId
            && action.status === "queued"
            && (!accountId || action.account_id === accountId)
        )
        .sort((left, right) => left.created_at.localeCompare(right.created_at))
        .slice(0, limit);
    const approved = actions.map((action) =>
        saveActionQueueItem({ ...action, status: "approved", approved_at: nowIso(), updated_at: nowIso() })
    );
    return c.json({ ok: true, data: { campaign_id: campaignId, approved: approved.length, actions: approved, stats: buildMessageCampaignStats(campaignId) } });
});

app.post("/message-campaigns/:campaignId/run-next", async (c) => {
    const body = await readJson(c);
    const campaignId = c.req.param("campaignId");
    const accountId = getAnyString(body, ["account_id", "accountId"]);
    const count = Math.min(Math.floor(positiveNumber(body.count ?? body.limit, 1)), 100);
    const actions = loadActionQueue()
        .filter((action) =>
            action.type === "send_message"
            && action.campaign_id === campaignId
            && action.status === "approved"
            && (!accountId || action.account_id === accountId)
        )
        .sort((left, right) => left.created_at.localeCompare(right.created_at))
        .slice(0, count);

    if (!actions.length) return c.json({ ok: false, error: "No approved campaign action found" }, 404);

    const delayMs = resolveDirectMessageDelayMs(body.delay_ms ?? body.delayMs ?? actions[0]?.payload?.batch_delay_ms);
    const jitterMs = resolveDirectMessageJitterMs(body.jitter_ms ?? body.jitterMs ?? actions[0]?.payload?.batch_jitter_ms);
    const executed = await executeActionsSequentialWithDelay(actions, delayMs, jitterMs);
    return c.json({
        ok: true,
        data: {
            campaign_id: campaignId,
            requested: count,
            executed,
            stats: buildMessageCampaignStats(campaignId),
            rate_limit: {
                delay_ms: delayMs,
                jitter_ms: jitterMs,
                min_delay_ms: MIN_DIRECT_MESSAGE_DELAY_MS,
            },
        },
    });
});

app.post("/messages/batch", async (c) => {
    const body = await readJson(c);
    const accountId = getString(body, "account_id") ?? getString(body, "accountId");
    if (!accountId) return c.json({ ok: false, error: "account_id required" }, 400);
    if (!getSession(accountId)) return c.json({ ok: false, error: `No active session for account "${accountId}"` }, 404);

    const message = getString(body, "message") ?? getString(body, "msg") ?? getString(body, "text");
    if (!message) return c.json({ ok: false, error: "message required" }, 400);
    const attachmentPaths = normalizeAttachmentPaths(
        body.attachment_paths
            ?? body.attachmentPaths
            ?? body.image_paths
            ?? body.imagePaths
            ?? body.attachments
            ?? body.images,
    );

    const groupId = getString(body, "group_id") ?? getString(body, "groupId");
    const inputUids = normalizeUidList(body.uids ?? body.user_ids ?? body.userIds ?? body.target_ids ?? body.targetIds);
    const rawUids = inputUids.length
        ? inputUids
        : groupId
            ? normalizeUidList(loadGroupMembers(groupId).map((member) => member.zalo_uid))
            : [];
    if (!rawUids.length) {
        return c.json({ ok: false, error: "uids, user_ids, userIds, target_ids, targetIds, or group_id must provide at least one UID" }, 400);
    }

    const account = getOrCreateAccount(accountId);
    const dailyLimit = account ? getDailyLimit(account, "send_message") : DEFAULT_DAILY_LIMITS.send_message;
    const today = todayPrefix();
    const sentToday = loadActionQueue().filter(
        (item) =>
            item.account_id === accountId
            && item.type === "send_message"
            && item.status === "success"
            && !!item.executed_at?.startsWith(today),
    ).length;
    const remainingToday = Math.max(0, dailyLimit - sentToday);
    if (remainingToday <= 0) {
        return c.json({ ok: false, error: "Daily message limit reached", data: { daily_limit: dailyLimit, sent_today: sentToday } }, 429);
    }

    const requestedLimit = positiveNumber(body.limit, dailyLimit);
    const limit = Math.min(requestedLimit, remainingToday, rawUids.length);
    const sessionOwnId = getSession(accountId)?.ownId;
    const uids = rawUids.filter((uid) => uid !== sessionOwnId).slice(0, limit);
    if (!uids.length) return c.json({ ok: false, error: "No valid target UID after filtering" }, 400);

    const delayMs = resolveDirectMessageDelayMs(body.delay_ms ?? body.delayMs);
    const jitterMs = resolveDirectMessageJitterMs(body.jitter_ms ?? body.jitterMs);
    const campaignId = getString(body, "campaign_id") ?? getString(body, "campaignId");
    const templateId = getString(body, "template_id") ?? getString(body, "templateId");
    const globalTemplateVariables = templateVariablesFromBody(body);
    const templateVariablesByUid = templateVariablesByTarget(
        body.template_variables_by_uid
            ?? body.templateVariablesByUid
            ?? body.variables_by_uid
            ?? body.variablesByUid
            ?? body.template_rows
            ?? body.templateRows
            ?? body.rows,
        ["zalo_uid", "uid", "target_id", "targetId", "user_id", "userId"],
    );
    const maxSameContentPerDay = positiveNumber(body.max_same_content_per_day ?? body.maxSameContentPerDay, Math.min(20, dailyLimit));
    const autoApprove = getBoolean(body, "auto_approve", getBoolean(body, "autoApprove", true));

    if (body.dry_run === true || body.dryRun === true) {
        return c.json({
            ok: true,
            data: {
                mode: "dry_run",
                requested: rawUids.length,
                selected: uids.length,
                source: inputUids.length ? "uids" : "group_members",
                group_id: groupId,
                uids,
                rate_limit: {
                    delay_ms: delayMs,
                    jitter_ms: jitterMs,
                    min_delay_ms: MIN_DIRECT_MESSAGE_DELAY_MS,
                    daily_limit: dailyLimit,
                    remaining_today: remainingToday,
                    max_same_content_per_day: maxSameContentPerDay,
                },
                message,
                template_variables: messageTemplateKeys(message),
                supported_variables: [
                    "{{salutation}}",
                    "{{gender}}",
                    "{{gender_code}}",
                    "{{name}}",
                    "{{first_name}}",
                    "{{zalo_uid}}",
                    "any {{spreadsheet_header}} from template_variables",
                ],
                custom_template_variable_count: Object.keys(globalTemplateVariables).length,
                custom_template_target_count: templateVariablesByUid.size,
                rendered_preview: uids.slice(0, 10).map((uid) => {
                    const variables = {
                        account_id: accountId,
                        target_id: uid,
                        target_type: "user",
                        zalo_uid: uid,
                        uid,
                        group_id: groupId ?? "",
                        ...targetTemplateVariables(uid, globalTemplateVariables, templateVariablesByUid),
                    };
                    return {
                        uid,
                        message: renderMessageTemplate(message, variables),
                        unresolved: unresolvedMessageTemplateKeys(message, variables),
                        variables,
                    };
                }),
                attachments: attachmentPaths,
            },
        });
    }

    const actions = uids.map((uid) => {
        const variables = targetTemplateVariables(uid, globalTemplateVariables, templateVariablesByUid);
        return createAction({
            type: "send_message",
            account_id: accountId,
            target_type: "user",
            target_id: uid,
            campaign_id: campaignId,
            template_id: templateId,
            payload: {
                message,
                max_same_content_per_day: maxSameContentPerDay,
                batch_delay_ms: delayMs,
                batch_jitter_ms: jitterMs,
                source_group_id: groupId,
                attachments: attachmentPaths,
                ...(hasTemplateVariables(variables) ? { template_variables: variables } : {}),
            },
        });
    });

    const queuedActions = autoApprove
        ? actions.map((action) =>
            saveActionQueueItem({
                ...action,
                status: "approved",
                approved_at: nowIso(),
                updated_at: nowIso(),
            }),
        )
        : actions;
    const executed = body.run === true && autoApprove
        ? await executeActionsSequentialWithDelay(queuedActions, delayMs, jitterMs)
        : [];

    return c.json({
        ok: true,
        data: {
            requested: rawUids.length,
            enqueued: queuedActions.length,
            source: inputUids.length ? "uids" : "group_members",
            group_id: groupId,
            actions: queuedActions,
            executed,
            auto_approve: autoApprove,
            rate_limit: {
                delay_ms: delayMs,
                jitter_ms: jitterMs,
                min_delay_ms: MIN_DIRECT_MESSAGE_DELAY_MS,
                daily_limit: dailyLimit,
                remaining_today: remainingToday,
                max_same_content_per_day: maxSameContentPerDay,
            },
            attachments: attachmentPaths,
        },
    });
});

app.post("/group-invites/batch", async (c) => {
    const body = await readJson(c);
    const accountId = getString(body, "account_id") ?? getString(body, "accountId");
    if (!accountId) return c.json({ ok: false, error: "account_id required" }, 400);

    const session = getSession(accountId);
    if (!session) return c.json({ ok: false, error: `No active session for account "${accountId}"` }, 404);

    const targetGroupId = getString(body, "target_group_id") ?? getString(body, "targetGroupId");
    if (!targetGroupId) return c.json({ ok: false, error: "target_group_id required" }, 400);

    const sourceGroupId = getString(body, "source_group_id") ?? getString(body, "sourceGroupId");
    const inputUids = normalizeUidList(
        body.uids
            ?? body.user_ids
            ?? body.userIds
            ?? body.target_ids
            ?? body.targetIds
            ?? body.text,
    );
    const sourceUids = sourceGroupId
        ? normalizeUidList(loadGroupMembers(sourceGroupId).map((member) => member.zalo_uid))
        : [];
    const rawUids = normalizeUidList([...sourceUids, ...inputUids]);
    if (!rawUids.length) {
        return c.json({ ok: false, error: "source_group_id or uids must provide at least one UID" }, 400);
    }

    const account = getOrCreateAccount(accountId);
    const dailyLimit = account ? getDailyLimit(account, "invite_group") : DEFAULT_DAILY_LIMITS.invite_group;
    const today = todayPrefix();
    const invitedToday = loadActionQueue().filter(
        (item) =>
            item.account_id === accountId
            && item.type === "invite_group"
            && item.status === "success"
            && !!item.executed_at?.startsWith(today),
    ).length;
    const remainingToday = Math.max(0, dailyLimit - invitedToday);
    if (remainingToday <= 0) {
        return c.json({
            ok: false,
            error: "Daily group invite limit reached",
            data: { daily_limit: dailyLimit, invited_today: invitedToday },
        }, 429);
    }

    const requestedLimit = Math.floor(positiveNumber(body.limit, Math.min(5, dailyLimit)));
    const limit = Math.min(requestedLimit, remainingToday, rawUids.length);
    const uids = rawUids.filter((uid) => uid !== session.ownId).slice(0, limit);
    if (!uids.length) return c.json({ ok: false, error: "No valid target UID after filtering" }, 400);

    const delayMs = resolveGroupInviteDelayMs(body.delay_ms ?? body.delayMs);
    const jitterMs = resolveGroupInviteJitterMs(body.jitter_ms ?? body.jitterMs);
    const campaignId = getString(body, "campaign_id") ?? getString(body, "campaignId");
    const source = sourceGroupId && inputUids.length ? "mixed" : sourceGroupId ? "group_members" : "uids";
    const autoApprove = getBoolean(body, "auto_approve", getBoolean(body, "autoApprove", true));

    if (body.dry_run === true || body.dryRun === true) {
        return c.json({
            ok: true,
            data: {
                mode: "dry_run",
                requested: rawUids.length,
                selected: uids.length,
                source,
                target_group_id: targetGroupId,
                source_group_id: sourceGroupId,
                uids,
                rate_limit: {
                    delay_ms: delayMs,
                    jitter_ms: jitterMs,
                    min_delay_ms: MIN_GROUP_INVITE_DELAY_MS,
                    daily_limit: dailyLimit,
                    remaining_today: remainingToday,
                },
            },
        });
    }

    const actions = uids.map((uid) =>
        createAction({
            type: "invite_group",
            account_id: accountId,
            target_type: "user",
            target_id: uid,
            campaign_id: campaignId,
            payload: {
                group_id: targetGroupId,
                source_group_id: sourceGroupId,
                batch_delay_ms: delayMs,
                batch_jitter_ms: jitterMs,
            },
        }),
    );

    const queuedActions = autoApprove
        ? actions.map((action) =>
            saveActionQueueItem({
                ...action,
                status: "approved",
                approved_at: nowIso(),
                updated_at: nowIso(),
            }),
        )
        : actions;
    const executed = body.run === true && autoApprove
        ? await executeActionsSequentialWithDelay(queuedActions, delayMs, jitterMs)
        : [];

    return c.json({
        ok: true,
        data: {
            requested: rawUids.length,
            enqueued: queuedActions.length,
            source,
            target_group_id: targetGroupId,
            source_group_id: sourceGroupId,
            actions: queuedActions,
            executed,
            auto_approve: autoApprove,
            rate_limit: {
                delay_ms: delayMs,
                jitter_ms: jitterMs,
                min_delay_ms: MIN_GROUP_INVITE_DELAY_MS,
                daily_limit: dailyLimit,
                remaining_today: remainingToday,
            },
        },
    });
});

app.post("/friend-requests/batch", async (c) => {
    const body = await readJson(c);
    const accountId = getString(body, "account_id") ?? getString(body, "accountId");
    if (!accountId) return c.json({ ok: false, error: "account_id required" }, 400);
    if (!getSession(accountId)) return c.json({ ok: false, error: `No active session for account "${accountId}"` }, 404);

    const groupId = getString(body, "group_id") ?? getString(body, "groupId");
    const inputUids = normalizeUidList(body.uids ?? body.user_ids ?? body.userIds ?? body.text);
    const rawUids = inputUids.length
        ? inputUids
        : groupId
            ? normalizeUidList(loadGroupMembers(groupId).map((member) => member.zalo_uid))
            : [];
    if (!rawUids.length) {
        return c.json({ ok: false, error: "uids, user_ids, userIds, text, or group_id must provide at least one UID" }, 400);
    }

    const account = getOrCreateAccount(accountId);
    const dailyLimit = account ? getDailyLimit(account, "send_friend_request") : DEFAULT_DAILY_LIMITS.send_friend_request;
    const today = todayPrefix();
    const sentToday = loadActionQueue().filter(
        (item) =>
            item.account_id === accountId
            && item.type === "send_friend_request"
            && item.status === "success"
            && !!item.executed_at?.startsWith(today),
    ).length;
    const remainingToday = Math.max(0, dailyLimit - sentToday);
    if (remainingToday <= 0) {
        return c.json({ ok: false, error: "Daily friend request limit reached", data: { daily_limit: dailyLimit, sent_today: sentToday } }, 429);
    }
    const requestedLimit = positiveNumber(body.limit, dailyLimit);
    const limit = Math.min(requestedLimit, remainingToday, rawUids.length);
    const sessionOwnId = getSession(accountId)?.ownId;
    const uids = rawUids.filter((uid) => uid !== sessionOwnId).slice(0, limit);
    if (!uids.length) return c.json({ ok: false, error: "No valid target UID after filtering" }, 400);

    const message = getString(body, "message")
        ?? getString(body, "msg")
        ?? "Xin chao, minh muon ket ban voi ban.";
    const delayMs = resolveFriendRequestDelayMs(body.delay_ms ?? body.delayMs);
    const jitterMs = resolveFriendRequestJitterMs(body.jitter_ms ?? body.jitterMs);
    const campaignId = getString(body, "campaign_id") ?? getString(body, "campaignId");
    const templateId = getString(body, "template_id") ?? getString(body, "templateId");
    const maxSameContentPerDay = positiveNumber(body.max_same_content_per_day ?? body.maxSameContentPerDay, dailyLimit);
    const autoApprove = getBoolean(body, "auto_approve", getBoolean(body, "autoApprove", true));

    if (body.dry_run === true || body.dryRun === true) {
        return c.json({
            ok: true,
            data: {
                mode: "dry_run",
                requested: rawUids.length,
                selected: uids.length,
                source: inputUids.length ? "uids" : "group_members",
                group_id: groupId,
                uids,
                rate_limit: {
                    delay_ms: delayMs,
                    jitter_ms: jitterMs,
                    min_delay_ms: MIN_FRIEND_REQUEST_DELAY_MS,
                    daily_limit: dailyLimit,
                    remaining_today: remainingToday,
                },
                message,
            },
        });
    }

    const actions = uids.map((uid) =>
        createAction({
            type: "send_friend_request",
            account_id: accountId,
            target_type: "user",
            target_id: uid,
            campaign_id: campaignId,
            template_id: templateId,
            payload: {
                message,
                max_same_content_per_day: maxSameContentPerDay,
                batch_delay_ms: delayMs,
                batch_jitter_ms: jitterMs,
            },
        }),
    );

    const queuedActions = autoApprove
        ? actions.map((action) =>
            saveActionQueueItem({
                ...action,
                status: "approved",
                approved_at: nowIso(),
                updated_at: nowIso(),
            }),
        )
        : actions;
    const executed = body.run === true && autoApprove
        ? await executeActionsSequentialWithDelay(queuedActions, delayMs, jitterMs)
        : [];

    return c.json({
        ok: true,
        data: {
            requested: rawUids.length,
            enqueued: queuedActions.length,
            source: inputUids.length ? "uids" : "group_members",
            group_id: groupId,
            actions: queuedActions,
            executed,
            auto_approve: autoApprove,
            rate_limit: {
                delay_ms: delayMs,
                jitter_ms: jitterMs,
                min_delay_ms: MIN_FRIEND_REQUEST_DELAY_MS,
                daily_limit: dailyLimit,
                remaining_today: remainingToday,
            },
        },
    });
});

app.post("/action-queue", async (c) => {
    const body = await readJson(c);
    const type = getString(body, "type");
    const accountId = getString(body, "account_id") ?? getString(body, "accountId");
    const targetType = getString(body, "target_type");
    const targetId = getString(body, "target_id");
    if (!type || !ACTION_TYPES.includes(type as Phase1ActionType)) {
        return c.json({ ok: false, error: `type must be one of: ${ACTION_TYPES.join(", ")}` }, 400);
    }
    if (!accountId || !targetType || !targetId || !TARGET_TYPES.includes(targetType as Phase1TargetType)) {
        return c.json({ ok: false, error: "account_id, target_type, and target_id are required" }, 400);
    }
    const payload = isRecord(body.payload) ? body.payload : {};
    const recipientConflict = findOutreachRecipientConflict({
        type: type as Phase1ActionType,
        account_id: accountId,
        target_type: targetType as Phase1TargetType,
        target_id: targetId,
        campaign_id: getString(body, "campaign_id"),
        payload,
    });
    if (recipientConflict) {
        return c.json({
            ok: false,
            error: outreachRecipientConflictReason(recipientConflict),
            data: outreachRecipientConflictPayload(recipientConflict),
        }, 409);
    }
    const action = createAction({
        type: type as Phase1ActionType,
        account_id: accountId,
        target_type: targetType as Phase1TargetType,
        target_id: targetId,
        campaign_id: getString(body, "campaign_id"),
        template_id: getString(body, "template_id"),
        payload,
    });
    return c.json({ ok: true, data: action });
});

app.patch("/action-queue/:actionId", async (c) => {
    const action = getActionQueueItem(c.req.param("actionId"));
    if (!action) return c.json({ ok: false, error: "Action not found" }, 404);
    if (!ACTION_QUEUE_EDITABLE_STATUSES.has(action.status)) {
        return c.json({ ok: false, error: "Only queued or approved actions can be edited" }, 409);
    }

    const body = await readJson(c);
    const parsed = parseActionQueuePatch(body);
    if (!parsed.patch) return c.json({ ok: false, error: parsed.error ?? "Invalid action update" }, 400);

    const updated: StoredActionQueueItem = {
        ...action,
        ...parsed.patch,
        updated_at: nowIso(),
    };
    updated.content_hash = contentHash(actionContent(updated));

    return c.json({ ok: true, data: saveActionQueueItemAndSyncInvite(updated) });
});

app.post("/action-queue/:actionId/approve", (c) => {
    const action = getActionQueueItem(c.req.param("actionId"));
    if (!action) return c.json({ ok: false, error: "Action not found" }, 404);
    const approved = saveActionQueueItem({ ...action, status: "approved", approved_at: nowIso(), updated_at: nowIso() });
    return c.json({ ok: true, data: approved });
});

app.post("/action-queue/run-next", async (c) => {
    const body = await readJson(c);
    const actionId = getString(body, "action_id");
    const action = actionId ? getActionQueueItem(actionId) : nextRunnableAction(getString(body, "account_id"));
    if (!action) return c.json({ ok: false, error: "No runnable action found" }, 404);
    return c.json({ ok: true, data: await executeAction(action) });
});

app.get("/action-queue", (c) => c.json({ ok: true, data: loadActionQueue() }));

app.get("/action-queue/stats", (c) => {
    const actions = loadActionQueue();
    return c.json({
        ok: true,
        data: {
            total: actions.length,
            by_status: countBy(actions.map((action) => action.status)),
            by_type: countBy(actions.map((action) => action.type)),
        },
    });
});

app.post("/webhooks/zalo-event", async (c) => {
    const body = await readJson(c);
    const accountId = getAnyString(body, ["account_id", "accountId"]) ?? "unknown";
    const threadId = getAnyString(body, ["thread_id", "threadId", "group_id", "groupId", "grid", "gridId", "uidFrom", "senderId"]) ?? "unknown";
    const threadType = parseThreadType(body);
    const direction = body.direction === "outbound" ? "outbound" : "inbound";
    const event: StoredConversationEvent = {
        event_id: getAnyString(body, ["event_id", "eventId"]) ?? makePhase1Id("evt"),
        account_id: accountId,
        thread_id: threadId,
        thread_type: threadType,
        direction,
        message_text: getAnyString(body, ["message_text", "messageText", "text", "message", "msg", "body"]),
        attachments: Array.isArray(body.attachments) ? body.attachments : undefined,
        campaign_id: getAnyString(body, ["campaign_id", "campaignId"]),
        source_id: getAnyString(body, ["source_id", "sourceId"]),
        zalo_crm_thread_url: getAnyString(body, ["zalo_crm_thread_url", "zaloCrmThreadUrl"]),
        raw: body,
        created_at: getAnyString(body, ["created_at", "createdAt"]) ?? nowIso(),
    };
    const saved = saveConversationEvent(event);
    let notification: StoredNotification | undefined;
    if (saved.direction === "inbound") {
        notification = saveNotification({
            notification_id: makePhase1Id("noti"),
            type: "new_inbox",
            owner: getZaloAccount(accountId)?.owner,
            account_id: accountId,
            thread_id: threadId,
            message: `New Zalo inbox on ${accountId}/${threadId}`,
            status: "sent",
            created_at: nowIso(),
            metadata: { event_id: saved.event_id },
        });
    }
    return c.json({ ok: true, data: { event: saved, notification } });
});

app.get("/zalo-crm/config", (c) =>
    c.json({
        ok: true,
        data: {
            base_url_configured: !!process.env.ZALOCRM_BASE_URL,
            base_url: process.env.ZALOCRM_BASE_URL ? "[configured]" : "",
            sync_path: process.env.ZALOCRM_SYNC_PATH ?? "/api/zca-js/conversations/sync",
            mock_allowed: process.env.ZALOCRM_SYNC_ALLOW_MOCK === "true",
            has_secret: !!process.env.ZALOCRM_SYNC_SECRET,
            has_org_id: !!process.env.ZALOCRM_ORG_ID,
            has_api_key: !!process.env.ZALOCRM_API_KEY,
            timeout_ms: ZALOCRM_SYNC_TIMEOUT_MS,
        },
    }),
);

app.post("/zalo-crm/sync-conversation", async (c) => {
    const body = await readJson(c);
    const eventId = getAnyString(body, ["event_id", "eventId"]);
    const accountId = getAnyString(body, ["account_id", "accountId"]);
    const event = eventId ? loadConversationEvents().find((item) => item.event_id === eventId) : undefined;
    if (event && accountId && event.account_id !== accountId) {
        return c.json(
            { ok: false, error: `event_id ${eventId} belongs to account ${event.account_id}` },
            400,
        );
    }
    const payload = event ?? body;
    const baseUrl = process.env.ZALOCRM_BASE_URL;
    if (!baseUrl) {
        const data = { mode: "mock", payload, warning: "ZALOCRM_BASE_URL not configured; conversation was not synced" };
        if (process.env.ZALOCRM_SYNC_ALLOW_MOCK === "true") {
            return c.json({ ok: true, data });
        }
        return c.json({ ok: false, error: data.warning, data }, 424);
    }

    const path = process.env.ZALOCRM_SYNC_PATH ?? "/api/zca-js/conversations/sync";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), ZALOCRM_SYNC_TIMEOUT_MS);
    try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (process.env.ZALOCRM_SYNC_SECRET) headers["x-zalocrm-sync-secret"] = process.env.ZALOCRM_SYNC_SECRET;
        if (process.env.ZALOCRM_ORG_ID) headers["x-zalocrm-org-id"] = process.env.ZALOCRM_ORG_ID;
        if (process.env.ZALOCRM_API_KEY) headers["x-api-key"] = process.env.ZALOCRM_API_KEY;

        const response = await fetch(new URL(path, baseUrl), {
            method: "POST",
            headers,
            body: JSON.stringify(payload),
            signal: controller.signal,
        });
        const text = await response.text();
        let data: unknown = {};
        if (text.trim()) {
            try {
                data = JSON.parse(text);
            } catch {
                data = { raw: text.slice(0, 2000) };
            }
        }
        return c.json(
            { ok: response.ok, data, status: response.status, status_text: response.statusText },
            response.ok ? 200 : 502,
        );
    } catch (error) {
        const aborted = error instanceof Error && error.name === "AbortError";
        return c.json(
            {
                ok: false,
                error: aborted
                    ? `ZaloCRM sync timed out after ${ZALOCRM_SYNC_TIMEOUT_MS}ms`
                    : error instanceof Error ? error.message : String(error),
            },
            aborted ? 504 : 502,
        );
    } finally {
        clearTimeout(timeout);
    }
});

app.post("/notifications/test", async (c) => {
    const body = await readJson(c);
    const notification = saveNotification({
        notification_id: makePhase1Id("noti"),
        type: (getString(body, "type") as StoredNotification["type"] | undefined) ?? "new_inbox",
        owner: getString(body, "owner"),
        account_id: getString(body, "account_id"),
        thread_id: getString(body, "thread_id"),
        message: getString(body, "message") ?? "Phase1 test notification",
        status: "sent",
        created_at: nowIso(),
        metadata: isRecord(body.metadata) ? body.metadata : undefined,
    });
    return c.json({ ok: true, data: notification });
});

app.get("/notifications", (c) => {
    refreshSlaNotifications();
    return c.json({ ok: true, data: loadNotifications() });
});

app.get("/conversation-events", (c) => c.json({ ok: true, data: loadConversationEvents() }));

app.get("/customer-stage-history", (c) => c.json({ ok: true, data: loadCustomerStageHistory() }));

app.patch("/customers/:customerId/stage", async (c) => {
    const body = await readJson(c);
    const stage = getString(body, "stage") ?? getString(body, "new_stage");
    if (!stage || !CUSTOMER_STAGES.includes(stage as Phase1CustomerStage)) {
        return c.json({ ok: false, error: `stage must be one of: ${CUSTOMER_STAGES.join(", ")}` }, 400);
    }
    const customerId = c.req.param("customerId");
    const customerIds = canonicalCustomerIds(customerId);
    const phoneLead = Array.from(customerIds).map((id) => getPhoneLead(id)).find(Boolean);
    const groupMembers = loadGroupMembers().filter((member) => customerIds.has(member.zalo_uid));
    const strict = body.strict === true || c.req.query("strict") === "true";
    if (strict && !phoneLead && !groupMembers.length) {
        return c.json({ ok: false, error: `Customer "${customerId}" not found in phone_leads or group_members` }, 404);
    }
    const oldStage = phoneLead?.stage ?? groupMembers[0]?.stage;
    if (phoneLead) {
        savePhoneLead({ ...phoneLead, stage: stage as Phase1CustomerStage, updated_at: nowIso() });
    }
    if (groupMembers.length) {
        saveGroupMembers(groupMembers.map((member) => ({ ...member, stage: stage as Phase1CustomerStage, updated_at: nowIso() })));
    }
    const history = saveCustomerStageHistory({
        history_id: makePhase1Id("stage"),
        customer_id: customerId,
        old_stage: oldStage,
        new_stage: stage as Phase1CustomerStage,
        reason: getString(body, "reason"),
        operator: getString(body, "operator"),
        created_at: nowIso(),
    });
    return c.json({
        ok: true,
        data: {
            history,
            updated: {
                phone_lead: !!phoneLead,
                group_members: groupMembers.length,
            },
        },
    });
});

app.get("/dashboard", (c) => c.json({ ok: true, data: buildDashboard() }));

export default app;
