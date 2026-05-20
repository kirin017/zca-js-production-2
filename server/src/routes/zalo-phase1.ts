import { createHash } from "node:crypto";
import { Hono } from "hono";
import type { Context } from "hono";
import type { API } from "../../../dist/apis.js";
import { getSession, listSessions } from "../sessions.ts";
import {
    getActionQueueItem,
    getGroupCandidate,
    getPhoneLead,
    getProfileSet,
    getZaloAccount,
    loadActionQueue,
    loadConversationEvents,
    loadCustomerStageHistory,
    loadGroupCandidates,
    loadGroupMembers,
    loadNotifications,
    loadPhoneLeads,
    loadProfileSets,
    loadZaloAccounts,
    makePhase1Id,
    saveActionQueueItem,
    saveConversationEvent,
    saveCustomerStageHistory,
    saveGroupCandidate,
    saveGroupCandidates,
    saveGroupMembers,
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
    type Phase1CustomerStage,
    type Phase1TargetType,
    type StoredActionQueueItem,
    type StoredConversationEvent,
    type StoredGroupCandidate,
    type StoredGroupMember,
    type StoredNotification,
    type StoredProfileSet,
    type StoredZaloAccount,
} from "../store.ts";

type JsonRecord = Record<string, unknown>;
type SessionApi = API & Record<string, (...args: unknown[]) => Promise<unknown> | unknown>;

const THREAD_TYPE_USER = 0;
const THREAD_TYPE_GROUP = 1;
const SLA_MINUTES = Number(process.env.ZALO_PHASE1_SLA_MINUTES ?? 10);
const ACTION_RUNNING_TIMEOUT_MS = Number(process.env.ZALO_PHASE1_ACTION_RUNNING_TIMEOUT_MS ?? 15 * 60 * 1000);
const ZALOCRM_SYNC_TIMEOUT_MS = Number(process.env.ZALOCRM_SYNC_TIMEOUT_MS ?? 10_000);
const WORKER_ID = `phase1_${process.pid}_${Math.random().toString(36).slice(2, 8)}`;

const ACCOUNT_ROLES: Phase1AccountRole[] = ["scan", "friend", "invite", "group_care", "inbox_sale", "cskh"];
const ACCOUNT_STATUSES: Phase1AccountStatus[] = ["warming", "active", "limited", "reported", "locked"];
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
    "scan_group_member",
    "send_message",
    "send_friend_request",
    "invite_group",
    "post_group",
    "update_profile",
];
const TARGET_TYPES: Phase1TargetType[] = ["user", "group", "phone", "group_link"];
const OUTBOUND_ACTIONS = new Set<Phase1ActionType>([
    "send_message",
    "send_friend_request",
    "invite_group",
    "post_group",
    "update_profile",
]);
const ACTIVE_SEND_STATUSES = new Set<Phase1ActionStatus>(["approved", "running", "success"]);
const DEFAULT_DAILY_LIMITS: Record<Phase1ActionType, number> = {
    resolve_phone: 300,
    inspect_group: 200,
    scan_group_member: 20,
    send_message: 50,
    send_friend_request: 20,
    invite_group: 20,
    post_group: 3,
    update_profile: 3,
};

const app = new Hono();

function nowIso(): string {
    return new Date().toISOString();
}

function isRecord(value: unknown): value is JsonRecord {
    return !!value && typeof value === "object" && !Array.isArray(value);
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

function actionContent(action: StoredActionQueueItem): unknown {
    if (action.type === "send_message" || action.type === "post_group") {
        return action.payload?.message ?? action.payload?.msg ?? action.payload?.content;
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

function extractGroupMembersFromRaw(raw: unknown, groupId: string, sourceId?: string): StoredGroupMember[] {
    if (!isRecord(raw)) return [];
    const currentMems = Array.isArray(raw.currentMems) ? raw.currentMems : [];
    const timestamp = nowIso();
    return currentMems
        .filter(isRecord)
        .map((member) => {
            const uid = member.id ?? member.uid ?? member.userId ?? member.zalo_uid;
            if (uid === undefined || uid === null) return undefined;
            const name = member.dName ?? member.zaloName ?? member.displayName ?? member.name;
            return {
                group_id: groupId,
                zalo_uid: String(uid).split("_")[0],
                name: typeof name === "string" ? name : undefined,
                source_id: sourceId,
                stage: "new_lead" as const,
                tags: [],
                raw: member,
                created_at: timestamp,
                updated_at: timestamp,
            };
        })
        .filter((member): member is StoredGroupMember => !!member);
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
                        ACTIVE_SEND_STATUSES.has(item.status)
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
    saveActionQueueItem(updated);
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
    if (!guard.ok) return updateActionFailure(latest, guard.status, guard.reason);

    const running = claimActionForRun(latest);
    if (!running) {
        return updateActionFailure(latest, "blocked", "Action is already claimed by another worker");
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
                const raw = await api.getGroupLinkInfo({ link, memberPage: Number(running.payload?.member_page ?? 1) });
                const data = isRecord(raw) ? raw : {};
                const existing = getGroupCandidate(link);
                const timestamp = nowIso();
                saveGroupCandidate({
                    group_link: existing?.group_link ?? link,
                    group_id: data.groupId === undefined ? existing?.group_id : String(data.groupId),
                    name: typeof data.name === "string" ? data.name : existing?.name,
                    member_count: typeof data.totalMember === "number" ? data.totalMember : existing?.member_count,
                    keywords: existing?.keywords ?? [],
                    score: existing?.score,
                    score_breakdown: existing?.score_breakdown,
                    status: "inspected",
                    source_id: existing?.source_id,
                    recommended_action: existing?.recommended_action,
                    raw,
                    created_at: existing?.created_at ?? timestamp,
                    updated_at: timestamp,
                });
                result = raw;
                break;
            }
            case "scan_group_member": {
                const groupId = running.target_id;
                const sourceId = typeof running.payload?.source_id === "string" ? running.payload.source_id : undefined;
                const candidate = getGroupCandidate(groupId);
                let members: StoredGroupMember[] = [];
                let totalCandidates = 0;
                let fallbackReason: string | undefined;

                try {
                    const info = await api.getGroupInfo(groupId);
                    const infoMap = isRecord(info) && isRecord(info.gridInfoMap) ? info.gridInfoMap : {};
                    const group = isRecord(infoMap[groupId]) ? infoMap[groupId] : {};
                    const memberIds = Array.isArray(group.memVerList)
                        ? group.memVerList.map((item) => String(item).split("_")[0]).filter(Boolean)
                        : [];
                    const maxMembers = Number(running.payload?.max_members ?? memberIds.length);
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
                        const fallbackMembers = extractGroupMembersFromRaw(candidate?.raw, groupId, sourceId);
                        if (fallbackMembers.length) {
                            fallbackReason = "getGroupInfo returned no member profiles; used group link currentMems fallback";
                            members = fallbackMembers.slice(0, Number(running.payload?.max_members ?? fallbackMembers.length));
                            totalCandidates = fallbackMembers.length;
                        }
                    }
                } catch (error) {
                    fallbackReason = error instanceof Error ? error.message : String(error);
                    members = extractGroupMembersFromRaw(candidate?.raw, groupId, sourceId);
                    const maxMembers = Number(running.payload?.max_members ?? members.length);
                    members = members.slice(0, maxMembers);
                    totalCandidates = members.length;
                }

                const timestamp = nowIso();
                saveGroupMembers(members.map((member) => ({ ...member, updated_at: timestamp })));
                result = { group_id: groupId, scanned: members.length, total_candidates: totalCandidates, fallback_reason: fallbackReason };
                break;
            }
            case "send_message": {
                const message = String(running.payload?.message ?? running.payload?.msg ?? "");
                result = await api.sendMessage(message, running.target_id, THREAD_TYPE_USER);
                saveConversationEvent({
                    event_id: makePhase1Id("evt"),
                    account_id: running.account_id,
                    thread_id: running.target_id,
                    thread_type: "user",
                    direction: "outbound",
                    message_text: message,
                    campaign_id: running.campaign_id,
                    raw: { action_id: running.action_id, result },
                    created_at: nowIso(),
                });
                break;
            }
            case "post_group": {
                const message = String(running.payload?.message ?? running.payload?.msg ?? "");
                result = await api.sendMessage(message, running.target_id, THREAD_TYPE_GROUP);
                saveConversationEvent({
                    event_id: makePhase1Id("evt"),
                    account_id: running.account_id,
                    thread_id: running.target_id,
                    thread_type: "group",
                    direction: "outbound",
                    message_text: message,
                    campaign_id: running.campaign_id,
                    raw: { action_id: running.action_id, result },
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
                const groupIds = running.payload?.group_ids ?? running.payload?.group_id;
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
                if (isRecord(running.payload?.profile)) response.profile = await api.updateProfile(running.payload.profile);
                result = response;
                break;
            }
        }

        return saveActionQueueItem({
            ...running,
            status: "success",
            result,
            reason: undefined,
            error: undefined,
            executed_at: nowIso(),
            updated_at: nowIso(),
        });
    } catch (error) {
        return updateActionFailure(running, "failed", error instanceof Error ? error.message : String(error));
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
            && /thử lại vào|retry|rate|too many|quá nhiều/i.test(result.error)
        ) {
            break;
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

function buildDashboard() {
    refreshSlaNotifications();
    const accounts = listMergedAccounts();
    const phoneLeads = loadPhoneLeads();
    const groups = loadGroupCandidates();
    const actions = loadActionQueue();
    const events = loadConversationEvents();
    const notifications = loadNotifications();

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
        },
        action_queue: {
            total: actions.length,
            by_status: countBy(actions.map((action) => action.status)),
            by_type: countBy(actions.map((action) => action.type)),
        },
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

app.get("/accounts", (c) => c.json({ ok: true, data: listMergedAccounts() }));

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
                payload: { source_id: candidate.source_id, max_members: maxMembers },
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
    const groupId = candidate?.group_id ?? identifier;
    const action = createAction({
        type: "scan_group_member",
        account_id: accountId,
        target_type: "group",
        target_id: groupId,
        campaign_id: getString(body, "campaign_id"),
        payload: { source_id: candidate?.source_id, max_members: body.max_members },
    });
    const executed = body.run === true ? await executeAction(action) : undefined;
    return c.json({ ok: true, data: { action, executed } });
});

app.get("/group-candidates", (c) => c.json({ ok: true, data: loadGroupCandidates() }));

app.get("/group-members", (c) => {
    const groupId = c.req.query("group_id") ?? c.req.query("groupId");
    return c.json({ ok: true, data: loadGroupMembers(groupId) });
});

app.get("/group-members.csv", (c) => {
    const groupId = c.req.query("group_id") ?? c.req.query("groupId");
    const rows = loadGroupMembers(groupId).map((member) => ({
        group_id: member.group_id,
        zalo_uid: member.zalo_uid,
        name: member.name,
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
