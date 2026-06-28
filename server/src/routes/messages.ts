import { randomUUID } from "node:crypto";
import { access, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Hono } from "hono";
import { z } from "zod";
import type { API } from "../../../dist/apis.js";
import { suggestConversationReply } from "../chat.ts";
import { normalizeStoredMessage, normalizeStoredMessages } from "../messages.ts";
import { sessionMiddleware } from "../middleware/session.ts";
import { getSession } from "../sessions.ts";
import {
    deleteMessageDraft,
    getAccountSnapshot,
    getMessageDraft,
    getMessageThreadState,
    getMessageStats,
    hideStoredMessage,
    loadMessageConversations,
    loadMessageSyncRuns,
    loadMessages,
    loadRecentMessagesByTime,
    loadThreadLocalMsgIdMap,
    saveMessageSyncRun,
    saveMessageThreadIdentities,
    saveMessageDraft,
    saveSyncedMessages,
    updateMessageThreadState,
    type StoredMessageThreadIdentity,
    type StoredMessageConversationFilters,
    type StoredMessageDraftWarning,
    updateStoredMessage,
    type StoredMessageSyncRun,
    type StoredMessageThreadType,
    type StoredSyncedMessage,
} from "../store.ts";

type MessagesEnv = { Variables: { api: API } };
type SyncTarget = { threadId: string; threadType: StoredMessageThreadType };
type BrowserUploadFile = {
    name: string;
    type: string;
    size: number;
    arrayBuffer: () => Promise<ArrayBuffer>;
};
type PersistedMessageFile = {
    path: string;
    attachment: Record<string, unknown>;
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const MESSAGE_UPLOAD_DIR = join(__dirname, "..", "..", "data", "message-uploads");

const SyncBodySchema = z.object({
    mode: z.enum(["thread", "groups", "known_threads"]).default("groups"),
    threadId: z.string().trim().min(1).optional(),
    threadType: z.enum(["user", "group"]).default("group"),
    limitPerThread: z.coerce.number().int().min(1).max(500).default(50),
    maxThreads: z.coerce.number().int().min(1).max(200).default(25),
});

const RecentSyncBodySchema = z.object({
    threadIdLocalMsgId: z.record(z.union([z.string(), z.number()])).optional(),
    maxBatches: z.coerce.number().int().min(1).max(50).default(20),
    resetLocalMap: z.boolean().default(false),
    background: z.boolean().default(false),
});

const ResolveThreadIdentityTargetSchema = z.object({
    threadId: z.string().trim().min(1),
    threadType: z.enum(["user", "group"]),
});

const ResolveThreadIdentitiesSchema = z.object({
    threads: z.array(ResolveThreadIdentityTargetSchema).max(200).optional(),
    limit: z.coerce.number().int().min(1).max(200).default(100),
});

type RecentSyncBody = z.infer<typeof RecentSyncBodySchema>;
type ResolveThreadIdentityTarget = z.infer<typeof ResolveThreadIdentityTargetSchema>;
type RecentSyncResult = {
    run: StoredMessageSyncRun;
    counts: StoredMessageSyncRun["recent_counts"];
    more: number;
    batches: number;
    stats: ReturnType<typeof getMessageStats>;
};
type RecentSyncJob = {
    accountId: string;
    api: API;
    body: RecentSyncBody;
    run: StoredMessageSyncRun;
    enqueuedAt: string;
    startedAt?: string;
};

const UpdateMessageSchema = z.object({
    hidden: z.boolean().optional(),
    pinned: z.boolean().optional(),
    tags: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
    note: z.string().max(500).optional(),
});

const ThreadStateSchema = z.object({
    handled: z.boolean().optional(),
    pinned: z.boolean().optional(),
    tags: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
    note: z.string().trim().max(500).optional(),
    handledBy: z.string().trim().max(120).optional(),
});

const DraftWarningSchema = z.object({
    code: z.enum(["placeholder", "mojibake", "generic_salutation", "length"]),
    severity: z.literal("warning"),
    message: z.string().trim().min(1).max(240),
});

const MessageDraftBodySchema = z.object({
    content: z.string().max(5000),
    templateId: z.string().trim().min(1).max(120).optional(),
    warnings: z.array(DraftWarningSchema).max(20).default([]),
});

const SendTextSchema = z.object({
    text: z.string().trim().min(1).max(5000),
});

const SendMultipartTextSchema = z.object({
    text: z.string().trim().max(5000).default(""),
});

const AiSuggestSchema = z.object({
    instruction: z.string().trim().max(1000).optional(),
});

const app = new Hono<MessagesEnv>();

app.get("/media/:fileName", async (c) => {
    const fileName = c.req.param("fileName");
    if (basename(fileName) !== fileName) return c.text("Invalid media path", 400);

    const filePath = join(MESSAGE_UPLOAD_DIR, fileName);
    try {
        await access(filePath);
        const body = await readFile(filePath);
        const contentType = mimeFromExtension(fileName);
        return new Response(body, {
            headers: {
                "Content-Type": contentType,
                "Content-Disposition": `inline; filename="${safeFileName(fileName)}"`,
                "Cache-Control": "private, max-age=86400",
            },
        });
    } catch {
        return c.text("Media not found", 404);
    }
});

function parseBoolean(value: string | undefined): boolean | undefined {
    if (value === undefined) return undefined;
    if (["1", "true", "yes", "on"].includes(value.toLowerCase())) return true;
    if (["0", "false", "no", "off"].includes(value.toLowerCase())) return false;
    return undefined;
}

function parseThreadTypeParam(value: string): StoredMessageThreadType | null {
    if (value === "user" || value === "group") return value;
    return null;
}

function parseLimit(value: string | undefined, fallback: number): number {
    const parsed = Number(value ?? fallback);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.max(1, Math.min(500, Math.floor(parsed)));
}

function parseOffset(value: string | undefined): number {
    const parsed = Number(value ?? 0);
    if (!Number.isFinite(parsed)) return 0;
    return Math.max(0, Math.floor(parsed));
}

function isBrowserUploadFile(value: unknown): value is BrowserUploadFile {
    return !!value
        && typeof value === "object"
        && "arrayBuffer" in value
        && typeof (value as { arrayBuffer?: unknown }).arrayBuffer === "function"
        && "name" in value
        && "size" in value;
}

function safeFileName(value: string): string {
    const name = basename(value || "attachment").replace(/[^\w.\-() ]+/g, "_").replace(/\s+/g, "_");
    return name || "attachment";
}

function normalizeMediaUrl(fileName: string): string {
    return `/messages/media/${encodeURIComponent(fileName)}`;
}

function mimeFromExtension(fileName: string): string {
    const ext = extname(fileName).toLowerCase().replace(".", "");
    const map: Record<string, string> = {
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        webp: "image/webp",
        gif: "image/gif",
        mp4: "video/mp4",
        pdf: "application/pdf",
        txt: "text/plain; charset=utf-8",
        csv: "text/csv; charset=utf-8",
        json: "application/json; charset=utf-8",
        doc: "application/msword",
        docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        xls: "application/vnd.ms-excel",
        xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ppt: "application/vnd.ms-powerpoint",
        pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        zip: "application/zip",
        rar: "application/vnd.rar",
    };
    return map[ext] ?? "application/octet-stream";
}

function isImageFile(fileName: string, mimeType: string): boolean {
    return mimeType.startsWith("image/") || ["jpg", "jpeg", "png", "webp", "gif"].includes(extname(fileName).toLowerCase().slice(1));
}

function isVideoFile(fileName: string, mimeType: string): boolean {
    return mimeType.startsWith("video/") || extname(fileName).toLowerCase() === ".mp4";
}

async function persistMessageUploads(values: unknown[]): Promise<PersistedMessageFile[]> {
    const files = values.filter(isBrowserUploadFile).filter((file) => file.size > 0);
    if (!files.length) return [];

    await mkdir(MESSAGE_UPLOAD_DIR, { recursive: true });

    const persisted: PersistedMessageFile[] = [];
    for (const file of files) {
        const originalName = safeFileName(file.name || "attachment");
        const storedName = `${Date.now()}_${randomUUID()}_${originalName}`;
        const path = join(MESSAGE_UPLOAD_DIR, storedName);
        const buffer = Buffer.from(await file.arrayBuffer());
        await writeFile(path, buffer);

        const mimeType = file.type || mimeFromExtension(originalName);
        const url = normalizeMediaUrl(storedName);
        const ext = extname(originalName).toLowerCase().replace(".", "");
        persisted.push({
            path,
            attachment: {
                title: originalName,
                description: `${file.size} bytes`,
                href: url,
                thumb: isImageFile(originalName, mimeType) ? url : "",
                childnumber: 0,
                action: "",
                params: JSON.stringify({
                    fileSize: String(file.size),
                    fileExt: ext,
                    mimeType,
                    local: true,
                    video: isVideoFile(originalName, mimeType),
                }),
                type: mimeType,
            },
        });
    }
    return persisted;
}

async function removePersistedFiles(files: PersistedMessageFile[]) {
    await Promise.all(files.map((file) => unlink(file.path).catch(() => undefined)));
}

function makeSyncRun(accountId: string, body: z.infer<typeof SyncBodySchema>): StoredMessageSyncRun {
    return {
        sync_id: `msg_sync_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        account_id: accountId,
        thread_id: body.threadId,
        thread_type: body.threadType,
        mode: body.mode,
        status: "running",
        requested_limit: body.limitPerThread,
        scanned_threads: 0,
        fetched: 0,
        inserted: 0,
        updated: 0,
        duplicates: 0,
        errors: [],
        started_at: new Date().toISOString(),
    };
}

function makeRecentSyncRun(accountId: string, maxBatches: number): StoredMessageSyncRun {
    return {
        sync_id: `msg_sync_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        account_id: accountId,
        mode: "recent",
        status: "running",
        requested_limit: maxBatches,
        scanned_threads: 0,
        fetched: 0,
        inserted: 0,
        updated: 0,
        duplicates: 0,
        errors: [],
        started_at: new Date().toISOString(),
    };
}

function parseThreadIdLocalMsgId(value: unknown): Record<string, string | number> {
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};

    const result: Record<string, string | number> = {};
    for (const [key, rawValue] of Object.entries(value)) {
        if (typeof rawValue === "string" || typeof rawValue === "number") {
            result[key] = rawValue;
        }
    }
    return result;
}

function setThreadLocalMsgId(
    target: Record<string, string | number>,
    threadId: unknown,
    localMsgId: unknown,
): number {
    if (typeof threadId !== "string" || !threadId.trim()) return 0;
    if (typeof localMsgId !== "string" && typeof localMsgId !== "number") return 0;
    if (localMsgId === "") return 0;

    const normalizedThreadId = threadId.trim();
    if (target[normalizedThreadId] === localMsgId) return 0;
    target[normalizedThreadId] = localMsgId;
    return 1;
}

function getStoredLocalMsgId(message: StoredSyncedMessage): string | number | undefined {
    return message.msg_id ?? message.real_msg_id ?? message.cli_msg_id ?? message.action_id;
}

function mergeRecentThreadMap(
    target: Record<string, string | number>,
    messages: StoredSyncedMessage[],
    clearUnreads: unknown[],
): number {
    let changed = 0;

    for (const item of clearUnreads) {
        if (!item || typeof item !== "object" || Array.isArray(item)) continue;
        const clearUnread = item as { idTo?: unknown; lastMsgId?: unknown };
        changed += setThreadLocalMsgId(target, clearUnread.idTo, clearUnread.lastMsgId);
    }

    for (const message of messages) {
        changed += setThreadLocalMsgId(target, message.thread_id, getStoredLocalMsgId(message));
    }

    return changed;
}

function uniqueTargets(targets: SyncTarget[], maxThreads: number): SyncTarget[] {
    const seen = new Set<string>();
    const result: SyncTarget[] = [];
    for (const target of targets) {
        const key = `${target.threadType}:${target.threadId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        result.push(target);
        if (result.length >= maxThreads) break;
    }
    return result;
}

function uniqueIdentityTargets(targets: ResolveThreadIdentityTarget[]): ResolveThreadIdentityTarget[] {
    const seen = new Set<string>();
    const result: ResolveThreadIdentityTarget[] = [];
    for (const target of targets) {
        const key = `${target.threadType}:${target.threadId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        result.push(target);
    }
    return result;
}

function recordValue(value: unknown): Record<string, unknown> | undefined {
    return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function cleanString(value: unknown): string | undefined {
    if (value === undefined || value === null) return undefined;
    const text = String(value).trim();
    return text ? text : undefined;
}

function firstString(...values: unknown[]): string | undefined {
    for (const value of values) {
        const text = cleanString(value);
        if (text) return text;
    }
    return undefined;
}

function userProfileFromResponse(response: unknown, userId: string): Record<string, unknown> | undefined {
    const root = recordValue(response);
    const changedProfiles = recordValue(root?.changed_profiles);
    if (!changedProfiles) return undefined;

    const direct = recordValue(changedProfiles[userId]) ?? recordValue(changedProfiles[`${userId}_0`]);
    if (direct) return direct;

    for (const [key, value] of Object.entries(changedProfiles)) {
        const profile = recordValue(value);
        if (key === userId || key.startsWith(`${userId}_`) || cleanString(profile?.userId) === userId) {
            return profile;
        }
    }

    return undefined;
}

function groupInfoFromResponse(response: unknown, groupId: string): Record<string, unknown> | undefined {
    const root = recordValue(response);
    const gridInfoMap = recordValue(root?.gridInfoMap);
    return recordValue(gridInfoMap?.[groupId]);
}

function identityFromUserProfile(
    accountId: string,
    threadId: string,
    profile: Record<string, unknown> | undefined,
    resolvedAt: string,
): StoredMessageThreadIdentity | undefined {
    const label = firstString(profile?.displayName, profile?.zaloName, profile?.username, profile?.name);
    const avatar = firstString(profile?.avatar, profile?.avatar_25, profile?.fullAvt, profile?.avt);
    if (!label && !avatar) return undefined;

    return {
        account_id: accountId,
        thread_id: threadId,
        thread_type: "user",
        label,
        avatar,
        source: "api",
        resolved_at: resolvedAt,
    };
}

function identityFromGroupInfo(
    accountId: string,
    threadId: string,
    group: Record<string, unknown> | undefined,
    resolvedAt: string,
): StoredMessageThreadIdentity | undefined {
    const label = firstString(group?.name, group?.displayName);
    const avatar = firstString(group?.avt, group?.fullAvt, group?.avatar);
    if (!label && !avatar) return undefined;

    return {
        account_id: accountId,
        thread_id: threadId,
        thread_type: "group",
        label,
        avatar,
        source: "api",
        resolved_at: resolvedAt,
    };
}

async function getGroupTargets(api: API, accountId: string, maxThreads: number): Promise<SyncTarget[]> {
    const snapshotGroups = getAccountSnapshot(accountId)?.groups?.items ?? [];
    const storedTargets = snapshotGroups
        .map((group) => String(group.groupId || "").trim())
        .filter(Boolean)
        .map((threadId) => ({ threadId, threadType: "group" as const }));

    if (storedTargets.length) return uniqueTargets(storedTargets, maxThreads);

    const response = await api.getAllGroups();
    const groupIds = Object.keys(response.gridVerMap ?? {});
    return uniqueTargets(groupIds.map((threadId) => ({ threadId, threadType: "group" as const })), maxThreads);
}

function getKnownGroupTargets(accountId: string, maxThreads: number): SyncTarget[] {
    const messages = loadMessages({
        accountId,
        threadType: "group",
        includeHidden: true,
        limit: 500,
    }).items;
    return uniqueTargets(messages.map((message) => ({ threadId: message.thread_id, threadType: "group" })), maxThreads);
}

async function getSyncTargets(api: API, accountId: string, body: z.infer<typeof SyncBodySchema>): Promise<SyncTarget[]> {
    if (body.mode === "thread") {
        if (!body.threadId) throw new Error("threadId is required when mode is thread.");
        return [{ threadId: body.threadId, threadType: body.threadType }];
    }

    if (body.mode === "known_threads") {
        const known = getKnownGroupTargets(accountId, body.maxThreads);
        if (known.length) return known;
    }

    return getGroupTargets(api, accountId, body.maxThreads);
}

app.get("/inbox/conversations", (c) => {
    const threadType = c.req.query("threadType");
    const status = c.req.query("status");
    const limit = parseLimit(c.req.query("limit"), 50);
    const offset = parseOffset(c.req.query("offset"));
    const filters: StoredMessageConversationFilters = {
        accountId: c.req.query("accountId"),
        threadType: threadType === "user" || threadType === "group" ? threadType : undefined,
        status: status === "handled" || status === "unhandled" || status === "all" ? status : undefined,
        q: c.req.query("q"),
        pinned: parseBoolean(c.req.query("pinned")),
        limit,
        offset,
    };
    const result = loadMessageConversations(filters);
    return c.json({ ok: true, data: { ...result, limit, offset } });
});

app.get("/:accountId/thread/:threadType/:threadId", (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid threadType" }, 400);

    const limit = parseLimit(c.req.query("limit"), 100);
    const offset = parseOffset(c.req.query("offset"));
    const result = loadMessages({
        accountId,
        threadType,
        threadId: c.req.param("threadId"),
        includeHidden: parseBoolean(c.req.query("includeHidden")),
        limit,
        offset,
    });
    return c.json({
        ok: true,
        data: {
            ...result,
            state: getMessageThreadState(accountId, threadType, c.req.param("threadId")),
            limit,
            offset,
        },
    });
});

app.patch("/:accountId/thread/:threadType/:threadId", async (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid threadType" }, 400);

    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON body" }, 400); }

    const parsed = ThreadStateSchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const { handledBy, ...patch } = parsed.data;
    const updated = updateMessageThreadState(accountId, threadType, c.req.param("threadId"), {
        ...patch,
        handled_by: handledBy,
    });
    return c.json({ ok: true, data: updated });
});

app.post("/:accountId/thread/:threadType/:threadId/ai-suggest", async (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid threadType" }, 400);

    let body: unknown = {};
    const rawBody = await c.req.text();
    if (rawBody.trim()) {
        try {
            body = JSON.parse(rawBody);
        } catch {
            return c.json({ ok: false, error: "Invalid JSON body" }, 400);
        }
    }

    const parsed = AiSuggestSchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    try {
        const messages = loadRecentMessagesByTime({
            accountId,
            threadType,
            threadId: c.req.param("threadId"),
            includeHidden: false,
            limit: 30,
        }).items;
        const text = await suggestConversationReply({
            accountId,
            threadId: c.req.param("threadId"),
            threadType,
            messages,
            instruction: parsed.data.instruction,
        });
        return c.json({ ok: true, data: { text } });
    } catch (err) {
        return c.json({ ok: false, error: err instanceof Error ? err.message : String(err) }, 500);
    }
});

app.get("/drafts/:accountId/:threadType/:threadId", (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid threadType" }, 400);

    const draft = getMessageDraft(accountId, threadType, c.req.param("threadId"));
    return c.json({ ok: true, data: draft ?? null });
});

app.put("/drafts/:accountId/:threadType/:threadId", async (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid threadType" }, 400);

    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON body" }, 400); }

    const parsed = MessageDraftBodySchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const draft = saveMessageDraft({
        accountId,
        threadType,
        threadId: c.req.param("threadId"),
        content: parsed.data.content,
        templateId: parsed.data.templateId,
        warnings: parsed.data.warnings as StoredMessageDraftWarning[],
    });
    return c.json({ ok: true, data: draft });
});

app.delete("/drafts/:accountId/:threadType/:threadId", (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid threadType" }, 400);

    const deleted = deleteMessageDraft(accountId, threadType, c.req.param("threadId"));
    return c.json({ ok: true, data: { deleted } });
});

app.get("/sync/recent/queue", (c) => {
    return c.json({ ok: true, data: getRecentSyncQueueSnapshot(c.req.query("accountId")) });
});

app.use("/:accountId", sessionMiddleware);
app.use("/:accountId/*", sessionMiddleware);

app.post("/:accountId/thread-identities/resolve", async (c) => {
    const accountId = c.req.param("accountId");
    const api = c.get("api");

    let body: unknown;
    try { body = await c.req.json(); } catch { body = {}; }

    const parsed = ResolveThreadIdentitiesSchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const requestedTargets = parsed.data.threads?.length
        ? parsed.data.threads
        : loadMessageConversations({ accountId, status: "all", limit: parsed.data.limit }).items.map((conversation) => ({
            threadId: conversation.thread_id,
            threadType: conversation.thread_type,
        }));
    const targets = uniqueIdentityTargets(requestedTargets);
    const resolvedAt = new Date().toISOString();
    const identities: StoredMessageThreadIdentity[] = [];
    const failed: Array<ResolveThreadIdentityTarget & { error: string }> = [];

    const userIds = targets.filter((target) => target.threadType === "user").map((target) => target.threadId);
    if (userIds.length) {
        try {
            const response = await api.getUserInfo(userIds);
            for (const userId of userIds) {
                const identity = identityFromUserProfile(
                    accountId,
                    userId,
                    userProfileFromResponse(response, userId),
                    resolvedAt,
                );
                if (identity) identities.push(identity);
                else failed.push({ threadId: userId, threadType: "user", error: "Không tìm thấy tên Zalo cho UID này." });
            }
        } catch (err) {
            const error = err instanceof Error ? err.message : String(err);
            failed.push(...userIds.map((threadId) => ({ threadId, threadType: "user" as const, error })));
        }
    }

    const groupIds = targets.filter((target) => target.threadType === "group").map((target) => target.threadId);
    if (groupIds.length) {
        try {
            const response = await api.getGroupInfo(groupIds);
            for (const groupId of groupIds) {
                const identity = identityFromGroupInfo(
                    accountId,
                    groupId,
                    groupInfoFromResponse(response, groupId),
                    resolvedAt,
                );
                if (identity) identities.push(identity);
                else failed.push({ threadId: groupId, threadType: "group", error: "Không tìm thấy tên nhóm." });
            }
        } catch (err) {
            const error = err instanceof Error ? err.message : String(err);
            failed.push(...groupIds.map((threadId) => ({ threadId, threadType: "group" as const, error })));
        }
    }

    const saved = saveMessageThreadIdentities(identities);
    return c.json({
        ok: true,
        data: {
            requested: targets.length,
            resolved: saved,
            failed,
        },
    });
});

async function fetchGroupHistory(api: API, groupId: string, limit: number): Promise<{
    messages: unknown[];
    cursor?: { lastActionId?: string; lastActionIdOther?: string };
}> {
    const messages: unknown[] = [];
    let cursor: { lastActionId?: string; lastActionIdOther?: string } | undefined;
    let remaining = limit;

    while (remaining > 0) {
        const batchSize = Math.min(50, remaining);
        const response = await api.getGroupChatHistory(groupId, batchSize, cursor);
        const groupMessages = Array.isArray(response.groupMsgs) ? response.groupMsgs : [];
        messages.push(...groupMessages);

        const nextCursor = {
            lastActionId: response.lastActionId,
            lastActionIdOther: response.lastActionIdOther,
        };
        remaining -= groupMessages.length || batchSize;

        if (!response.more || !nextCursor.lastActionId || nextCursor.lastActionId === cursor?.lastActionId) {
            cursor = nextCursor;
            break;
        }

        cursor = nextCursor;
    }

    return { messages, cursor };
}

async function syncTarget(api: API, accountId: string, target: SyncTarget, limit: number): Promise<{
    fetched: number;
    inserted: number;
    updated: number;
    duplicates: number;
    cursor?: { lastActionId?: string; lastActionIdOther?: string };
}> {
    const session = getSession(accountId);
    if (target.threadType === "user") {
        throw new Error(
            "ZCA hiện chưa có API đọc lịch sử cũ cho DM. DM sẽ được lưu khi listener nhận message/old_messages.",
        );
    }

    const history = await fetchGroupHistory(api, target.threadId, limit);
    const normalized = normalizeStoredMessages(accountId, session?.ownId, history.messages, target.threadType);
    const saved = saveSyncedMessages(normalized);
    return {
        fetched: normalized.length,
        inserted: saved.inserted,
        updated: saved.updated,
        duplicates: saved.duplicates,
        cursor: history.cursor,
    };
}

function boundedEnvInt(name: string, fallback: number, min: number, max: number): number {
    const parsed = Number(process.env[name] ?? fallback);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.max(min, Math.min(max, Math.floor(parsed)));
}

function recentSyncMaxConcurrent(): number {
    return boundedEnvInt("MESSAGE_RECENT_SYNC_MAX_CONCURRENT", 2, 1, 8);
}

function recentSyncMaxPending(): number {
    return boundedEnvInt("MESSAGE_RECENT_SYNC_MAX_PENDING", 100, 1, 500);
}

const recentSyncQueue: RecentSyncJob[] = [];
const recentSyncRunningByAccount = new Map<string, RecentSyncJob>();
let recentSyncPumpScheduled = false;

function recentSyncJobView(job: RecentSyncJob, status: "queued" | "running", position?: number) {
    return {
        syncId: job.run.sync_id,
        accountId: job.accountId,
        status,
        position,
        maxBatches: job.body.maxBatches,
        enqueuedAt: job.enqueuedAt,
        startedAt: job.startedAt,
    };
}

function getRecentSyncQueueSnapshot(accountId?: string) {
    const running = Array.from(recentSyncRunningByAccount.values())
        .filter((job) => !accountId || job.accountId === accountId)
        .map((job) => recentSyncJobView(job, "running"));
    const queued = recentSyncQueue
        .map((job, index) => recentSyncJobView(job, "queued", index + 1))
        .filter((job) => !accountId || job.accountId === accountId);

    return {
        maxConcurrent: recentSyncMaxConcurrent(),
        runningCount: running.length,
        queuedCount: queued.length,
        pendingCount: running.length + queued.length,
        running,
        queued,
    };
}

function scheduleRecentSyncQueue(): void {
    if (recentSyncPumpScheduled) return;
    recentSyncPumpScheduled = true;
    queueMicrotask(() => {
        recentSyncPumpScheduled = false;
        pumpRecentSyncQueue();
    });
}

function enqueueRecentSync(accountId: string, api: API, body: RecentSyncBody): {
    accepted: boolean;
    run: StoredMessageSyncRun;
    queue: ReturnType<typeof getRecentSyncQueueSnapshot>;
} {
    const existing = recentSyncRunningByAccount.get(accountId) ?? recentSyncQueue.find((job) => job.accountId === accountId);
    if (existing) {
        return {
            accepted: false,
            run: existing.run,
            queue: getRecentSyncQueueSnapshot(accountId),
        };
    }

    if (recentSyncQueue.length >= recentSyncMaxPending()) {
        throw new Error(`Hàng đợi đồng bộ hội thoại đã đạt giới hạn ${recentSyncMaxPending()} job.`);
    }

    const run = makeRecentSyncRun(accountId, body.maxBatches);
    saveMessageSyncRun(run);
    recentSyncQueue.push({
        accountId,
        api,
        body,
        run,
        enqueuedAt: new Date().toISOString(),
    });
    scheduleRecentSyncQueue();

    return {
        accepted: true,
        run,
        queue: getRecentSyncQueueSnapshot(accountId),
    };
}

function pumpRecentSyncQueue(): void {
    const pending = recentSyncQueue.splice(0);
    for (const job of pending) {
        if (recentSyncRunningByAccount.size >= recentSyncMaxConcurrent()) {
            recentSyncQueue.push(job);
            continue;
        }

        if (recentSyncRunningByAccount.has(job.accountId)) {
            recentSyncQueue.push(job);
            continue;
        }

        job.startedAt = new Date().toISOString();
        recentSyncRunningByAccount.set(job.accountId, job);
        void runRecentSyncJob(job);
    }
}

async function runRecentSyncJob(job: RecentSyncJob): Promise<void> {
    try {
        await performRecentSync(job.accountId, job.api, job.body, job.run);
    } catch (err) {
        job.run.status = "failed";
        job.run.finished_at = new Date().toISOString();
        job.run.errors.push({ message: err instanceof Error ? err.message : String(err) });
        saveMessageSyncRun(job.run);
    } finally {
        recentSyncRunningByAccount.delete(job.accountId);
        scheduleRecentSyncQueue();
    }
}

async function performRecentSync(
    accountId: string,
    api: API,
    body: RecentSyncBody,
    run: StoredMessageSyncRun,
): Promise<RecentSyncResult> {
    const session = getSession(accountId);
    const providedThreadMap = parseThreadIdLocalMsgId(body.threadIdLocalMsgId);
    const threadIdLocalMsgId = body.resetLocalMap
        ? { ...providedThreadMap }
        : { ...loadThreadLocalMsgIdMap(accountId), ...providedThreadMap };
    const counts = { msgs: 0, groupMsgs: 0, pageMsgs: 0, clearUnreads: 0 };
    const threadKeys = new Set<string>();
    let more = 0;
    let batches = 0;

    try {
        for (let batch = 0; batch < body.maxBatches; batch += 1) {
            const response = await api.getRecentMessages(threadIdLocalMsgId);
            const userMessages = normalizeStoredMessages(accountId, session?.ownId, response.msgs, "user");
            const groupMessages = normalizeStoredMessages(accountId, session?.ownId, response.groupMsgs, "group");
            const pageMessages = normalizeStoredMessages(accountId, session?.ownId, response.pageMsgs);
            const normalized = [...userMessages, ...groupMessages, ...pageMessages];
            const saved = saveSyncedMessages(normalized);
            const changedMapEntries = mergeRecentThreadMap(threadIdLocalMsgId, normalized, response.clearUnreads);

            batches += 1;
            counts.msgs += response.msgs.length;
            counts.groupMsgs += response.groupMsgs.length;
            counts.pageMsgs += response.pageMsgs.length;
            counts.clearUnreads += response.clearUnreads.length;
            run.fetched += normalized.length;
            run.inserted += saved.inserted;
            run.updated += saved.updated;
            run.duplicates += saved.duplicates;
            run.cursor = {
                lastActionId: response.lastActionId,
                lastActionIdOther: response.lastActionIdOther,
            };
            more = response.more;

            for (const message of normalized) {
                threadKeys.add(`${message.thread_type}:${message.thread_id}`);
            }

            if (!response.more) break;

            if (!normalized.length && !changedMapEntries) {
                run.errors.push({
                    message: "Zalo báo còn dữ liệu nhưng không trả thêm mốc hội thoại; đã dừng để tránh lặp batch.",
                });
                break;
            }
        }

        if (more) {
            run.errors.push({
                message: `Đã dừng sau ${body.maxBatches} batch; Zalo vẫn báo còn dữ liệu.`,
            });
        }

        run.status = run.errors.length ? "partial" : "success";
        run.scanned_threads = threadKeys.size;
        run.finished_at = new Date().toISOString();
        run.recent_counts = counts;
        saveMessageSyncRun(run);
    } catch (err) {
        run.status = "failed";
        run.finished_at = new Date().toISOString();
        run.errors.push({ message: err instanceof Error ? err.message : String(err) });
        saveMessageSyncRun(run);
    }

    return {
        run,
        counts: run.recent_counts ?? counts,
        more,
        batches,
        stats: getMessageStats(accountId),
    };
}

app.get("/:accountId/stats", (c) => {
    const accountId = c.req.param("accountId");
    return c.json({ ok: true, data: getMessageStats(accountId) });
});

app.post("/:accountId/thread/:threadType/:threadId/send", async (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid threadType" }, 400);

    const contentType = c.req.header("content-type") ?? "";
    let text = "";
    let attachments: PersistedMessageFile[] = [];

    if (contentType.includes("multipart/form-data")) {
        let form: FormData;
        try {
            form = await c.req.formData();
        } catch {
            return c.json({ ok: false, error: "Invalid multipart body" }, 400);
        }

        const parsed = SendMultipartTextSchema.safeParse({ text: form.get("text") ?? "" });
        if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);
        text = parsed.data.text;
        attachments = await persistMessageUploads([
            ...form.getAll("attachments"),
            ...form.getAll("files"),
        ]);
    } else {
        let body: unknown;
        try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON body" }, 400); }

        const parsed = SendTextSchema.safeParse(body);
        if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);
        text = parsed.data.text;
    }

    if (!text && !attachments.length) {
        return c.json({ ok: false, error: "Text or attachment is required" }, 400);
    }

    const api = c.get("api");
    const threadId = c.req.param("threadId");
    const threadTypeCode = threadType === "group" ? 1 : 0;
    try {
        const localAttachments = attachments.map((file) => file.attachment);
        const response = await api.sendMessage({
            msg: text,
            attachments: attachments.length ? attachments.map((file) => file.path) : undefined,
        }, threadId, threadTypeCode);
        const sentAt = new Date().toISOString();
        const rawResponse = response && typeof response === "object" && !Array.isArray(response)
            ? response as Record<string, unknown>
            : {};
        const messagePayload = rawResponse.message && typeof rawResponse.message === "object" && !Array.isArray(rawResponse.message)
            ? rawResponse.message as Record<string, unknown>
            : rawResponse;
        const normalized = normalizeStoredMessage(
            accountId,
            getSession(accountId)?.ownId,
            {
                isSelf: true,
                threadId,
                type: threadTypeCode,
                data: {
                    ...messagePayload,
                    idTo: threadId,
                    uidFrom: "0",
                    msg: text,
                    content: text || localAttachments[0] || "",
                    attachments: localAttachments.length ? localAttachments : undefined,
                    msgType: localAttachments.length
                        ? localAttachments.some((item) => String(item.type || "").startsWith("image/"))
                            ? "chat.photo"
                            : "share.file"
                        : undefined,
                    ts: Date.now(),
                },
            },
            threadType,
            sentAt,
        );
        const saved = normalized ? saveSyncedMessages([normalized]) : undefined;
        return c.json({ ok: true, data: { response, message: saved?.items[0] } });
    } catch (err) {
        await removePersistedFiles(attachments);
        return c.json({ ok: false, error: err instanceof Error ? err.message : String(err) }, 500);
    }
});

app.get("/:accountId/sync-runs", (c) => {
    const accountId = c.req.param("accountId");
    const limit = Number(c.req.query("limit") ?? 50);
    return c.json({ ok: true, data: loadMessageSyncRuns(accountId, limit) });
});

app.post("/:accountId/sync", async (c) => {
    const accountId = c.req.param("accountId");
    const api = c.get("api");

    let body: unknown;
    try { body = await c.req.json(); } catch { body = {}; }

    const parsed = SyncBodySchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const run = makeSyncRun(accountId, parsed.data);
    saveMessageSyncRun(run);

    try {
        const targets = await getSyncTargets(api, accountId, parsed.data);
        if (!targets.length) {
            run.status = "failed";
            run.finished_at = new Date().toISOString();
            run.errors.push({ message: "Không tìm thấy hội thoại nhóm để đồng bộ." });
            saveMessageSyncRun(run);
            return c.json({ ok: false, error: run.errors[0]?.message, data: run }, 404);
        }

        for (const target of targets) {
            run.scanned_threads += 1;
            try {
                const result = await syncTarget(api, accountId, target, parsed.data.limitPerThread);
                run.fetched += result.fetched;
                run.inserted += result.inserted;
                run.updated += result.updated;
                run.duplicates += result.duplicates;
                run.cursor = result.cursor;
            } catch (err) {
                run.errors.push({
                    thread_id: target.threadId,
                    thread_type: target.threadType,
                    message: err instanceof Error ? err.message : String(err),
                });
            }
        }

        run.status = run.errors.length ? (run.fetched ? "partial" : "failed") : "success";
        run.finished_at = new Date().toISOString();
        saveMessageSyncRun(run);

        return c.json({
            ok: run.status !== "failed",
            data: {
                run,
                stats: getMessageStats(accountId),
            },
        }, run.status === "failed" ? 422 : 200);
    } catch (err) {
        run.status = "failed";
        run.finished_at = new Date().toISOString();
        run.errors.push({ message: err instanceof Error ? err.message : String(err) });
        saveMessageSyncRun(run);
        return c.json({ ok: false, error: run.errors.at(-1)?.message, data: run }, 500);
    }
});

app.post("/:accountId/sync/recent", async (c) => {
    const accountId = c.req.param("accountId");
    const api = c.get("api");

    let body: unknown;
    try { body = await c.req.json(); } catch { body = {}; }

    const parsed = RecentSyncBodySchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    if (parsed.data.background) {
        try {
            const enqueued = enqueueRecentSync(accountId, api, parsed.data);
            return c.json({
                ok: true,
                data: {
                    run: enqueued.run,
                    accepted: enqueued.accepted,
                    queue: enqueued.queue,
                },
            }, enqueued.accepted ? 202 : 200);
        } catch (err) {
            return c.json({ ok: false, error: err instanceof Error ? err.message : String(err) }, 429);
        }
    }

    const run = makeRecentSyncRun(accountId, parsed.data.maxBatches);
    saveMessageSyncRun(run);
    const result = await performRecentSync(accountId, api, parsed.data, run);
    if (result.run.status === "failed") {
        return c.json({ ok: false, error: result.run.errors.at(-1)?.message, data: result.run }, 500);
    }

    return c.json({
        ok: true,
        data: result,
    });
});

app.get("/:accountId", (c) => {
    const accountId = c.req.param("accountId");
    const threadType = c.req.query("threadType") as StoredMessageThreadType | undefined;
    const direction = c.req.query("direction") as "inbound" | "outbound" | undefined;
    const limit = Number(c.req.query("limit") ?? 100);
    const offset = Number(c.req.query("offset") ?? 0);
    const result = loadMessages({
        accountId,
        q: c.req.query("q"),
        threadId: c.req.query("threadId"),
        threadType: threadType === "user" || threadType === "group" ? threadType : undefined,
        direction: direction === "inbound" || direction === "outbound" ? direction : undefined,
        includeHidden: parseBoolean(c.req.query("includeHidden")),
        pinned: parseBoolean(c.req.query("pinned")),
        from: c.req.query("from"),
        to: c.req.query("to"),
        limit,
        offset,
    });

    return c.json({
        ok: true,
        data: {
            ...result,
            limit,
            offset,
        },
    });
});

app.patch("/:accountId/:messageId", async (c) => {
    const accountId = c.req.param("accountId");
    const messageId = c.req.param("messageId");

    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON body" }, 400); }

    const parsed = UpdateMessageSchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const updated = updateStoredMessage(accountId, messageId, parsed.data);
    if (!updated) return c.json({ ok: false, error: "Không tìm thấy tin nhắn." }, 404);
    return c.json({ ok: true, data: updated });
});

app.delete("/:accountId/:messageId", (c) => {
    const accountId = c.req.param("accountId");
    const messageId = c.req.param("messageId");
    const updated = hideStoredMessage(accountId, messageId);
    if (!updated) return c.json({ ok: false, error: "Không tìm thấy tin nhắn." }, 404);
    return c.json({ ok: true, data: updated });
});

export default app;
