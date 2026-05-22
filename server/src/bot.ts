import type { Message } from "../../dist/models/index.js";
import type { API } from "../../dist/apis.js";
import type { AttachmentSource } from "../../dist/index.js";
import type { ChatMessage } from "./chat.ts";
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { agentLoop, connectMcp, connectPayosMcp, getMcpStatus, getPayosMcpStatus } from "./chat.ts";
import { releaseListener, retainListener } from "./listener-manager.ts";
import { getSession } from "./sessions.ts";
import {
    appendBotLog,
    getAccountSnapshot,
    getBotThreadMemory,
    getBotUserMemory,
    saveBotThreadMemory,
    saveBotUserMemory,
    type StoredBotMemoryEntity,
    type StoredBotUserMemory,
} from "./store.ts";
import {
    buildPaymentQrAttachment,
    createManagedPaymentLink,
    formatPaymentSummary,
    refreshManagedPayment,
} from "./payos.ts";
import {
    appendResearchItems,
    detectResearchCommand,
    getResearchCommandPrefixes,
    isResearchCaptureEnabled,
    shouldReplyOnAutoCapture,
    shouldReplyOnCommandCapture,
    type ResearchItem,
} from "./research-sheets.ts";

type ConversationTurn = {
    role: "user" | "assistant";
    content: string;
    createdAt: string;
    senderId?: string;
    senderName?: string;
};

type BotRuntime = {
    accountId: string;
    api: API;
    consumerId: string;
    startedAt: string;
    startedBy: "ui";
    running: boolean;
    pendingThreads: Set<string>;
    processedMessages: number;
    lastMessageAt?: string;
    lastReplyAt?: string;
    lastError?: string;
    lastInputPreview?: string;
    threadHistory: Map<string, ConversationTurn[]>;
    threadSummaries: Map<string, string[]>;
    handler: (message: Message) => void;
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const botRuntimes = new Map<string, BotRuntime>();
const MAX_THREAD_TURNS = 12;
const THREAD_TURNS_TO_KEEP_AFTER_SUMMARY = 6;
const MAX_THREAD_SUMMARY_LINES = 16;
const MAX_RELEVANT_FRIENDS = 8;
const MAX_RELEVANT_GROUPS = 8;
const MAX_USER_MEMORY_SUMMARY_LINES = 10;
const MAX_USER_MEMORY_ENTITIES = 12;
const LONG_TASK_ACK_DELAY_MS = 1800;
const BOT_EXPORT_DIR = join(__dirname, "..", "data", "bot-exports");
const STOP_WORDS = new Set([
    "anh", "chi", "em", "toi", "tao", "mày", "may", "ban", "minh", "nhe", "nha", "voi", "va", "la", "co", "cho",
    "tren", "trong", "them", "vao", "nhom", "ket", "ban", "chua", "roi", "giup", "dum", "duoc", "gi", "nao", "do",
    "day", "kia", "nay", "ay", "cua", "da", "hay", "lam", "tao", "qr", "pay", "status", "check",
]);

function writeBotLog(
    runtime: Pick<BotRuntime, "accountId">,
    level: "info" | "warn" | "error",
    event: string,
    message: string,
    extra: {
        threadId?: string;
        threadType?: number;
        meta?: Record<string, unknown>;
    } = {},
): void {
    appendBotLog({
        accountId: runtime.accountId,
        level,
        event,
        message,
        threadId: extra.threadId,
        threadType: extra.threadType,
        meta: extra.meta,
    });
}

function getThreadKey(message: Message): string {
    return `${message.type}:${message.threadId}`;
}

function preview(text: string, limit: number = 160): string {
    const normalized = text.replace(/\s+/g, " ").trim();
    return normalized.length > limit ? `${normalized.slice(0, limit)}...` : normalized;
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === "object" && !Array.isArray(value);
}

function collectMessageContentParts(value: unknown, parts: Set<string>, depth: number = 0): void {
    if (depth > 3 || value == null) return;

    if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed) return;

        parts.add(trimmed);
        if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
            try {
                collectMessageContentParts(JSON.parse(trimmed), parts, depth + 1);
            } catch {
                // keep the raw string when it is not valid JSON
            }
        }
        return;
    }

    if (Array.isArray(value)) {
        for (const item of value) {
            collectMessageContentParts(item, parts, depth + 1);
        }
        return;
    }

    if (!isObjectRecord(value)) return;

    for (const key of ["msg", "text", "title", "description", "desc", "href", "link", "url", "content", "name"]) {
        if (key in value) {
            collectMessageContentParts(value[key], parts, depth + 1);
        }
    }

    if ("params" in value) {
        collectMessageContentParts(value.params, parts, depth + 1);
    }

    if ("item" in value) {
        collectMessageContentParts(value.item, parts, depth + 1);
    }
}

function getMessageTextContent(message: Message): string {
    const parts = new Set<string>();
    collectMessageContentParts(message.data.content, parts);
    collectMessageContentParts(message.data.notify, parts);
    return Array.from(parts).join("\n").trim();
}

function extractUrls(text: string): string[] {
    const matches = text.match(/https?:\/\/[^\s<>"')\]]+/g) ?? [];
    return Array.from(new Set(matches.map((item) => item.replace(/[),.;!?]+$/g, ""))));
}

function stripResearchCommand(text: string): string {
    const trimmed = text.trim();
    const lower = trimmed.toLowerCase();
    const prefixes = getResearchCommandPrefixes();
    const matched = prefixes.find((prefix) => lower === prefix || lower.startsWith(`${prefix} `));
    return matched ? trimmed.slice(matched.length).trim() : trimmed;
}

function inferResearchType(url: string, text: string): string {
    const normalizedText = normalizeLookup(text);
    let hostname = "";
    try {
        hostname = new URL(url).hostname.toLowerCase();
    } catch {
        return "Other";
    }

    if (hostname.includes("github.com")) return "GitHub Repo";
    if (hostname.includes("facebook.com") || hostname.includes("fb.watch")) return "Facebook Post";
    if (hostname.includes("youtube.com") || hostname.includes("youtu.be") || hostname.includes("tiktok.com")) return "Video";
    if (hostname.includes("drive.google.com") || hostname.includes("docs.google.com")) return "Google Drive";
    if (/bao gia|quote|quotation|pricing|bang gia/.test(normalizedText)) return "Quote/Bao gia";
    if (/\.(pdf)(?:$|[?#])/i.test(url)) return "PDF";
    if (/\.(png|jpe?g|webp|gif)(?:$|[?#])/i.test(url)) return "Image";
    return "Article";
}

function inferResearchDepartment(text: string, url: string): string {
    const normalized = normalizeLookup(`${text} ${url}`);
    const rules: Array<[RegExp, string]> = [
        [/(kho van|logistic|shipping|ship|giao hang|van chuyen|fulfill|warehouse)/, "Kho van"],
        [/(bao gia|bang gia|quote|quotation|pricing|gia si|gia von|supplier|nha cung cap)/, "Bao gia"],
        [/(marketing|ads|quang cao|facebook|tiktok|koc|kol|seo|content|campaign|creative)/, "Marketing"],
        [/(github|repo|code|source|api|backend|frontend|bug|pull request|sdk)/, "Code"],
        [/(tech|technical|system|infra|server|database|ai|automation|tool|mcp)/, "Tech"],
        [/(sales|ban hang|crm|khach hang|lead|deal)/, "Sales"],
        [/(van hanh|operation|ops|quy trinh|process|sop)/, "Van hanh"],
        [/(tai chinh|finance|ke toan|invoice|hoa don|payment|thanh toan)/, "Tai chinh"],
    ];
    return rules.find(([pattern]) => pattern.test(normalized))?.[1] ?? "Khac";
}

function extractResearchTags(text: string, url: string, department: string, documentType: string): string[] {
    const tags = new Set<string>();
    tags.add(department);
    tags.add(documentType);

    for (const match of text.match(/#[\p{L}\p{N}_-]+/gu) ?? []) {
        tags.add(match.slice(1));
    }

    try {
        const hostname = new URL(url).hostname.replace(/^www\./, "");
        if (hostname) tags.add(hostname);
    } catch {
        // ignore invalid URL when adding host tag
    }

    return Array.from(tags).slice(0, 12);
}

function inferResearchTitle(text: string, url: string): string {
    const content = stripResearchCommand(text);
    const firstUsefulLine = content
        .split(/\r?\n/)
        .map((line) => line.replace(url, "").trim())
        .find((line) => line && !/^https?:\/\//i.test(line));
    if (firstUsefulLine) return preview(firstUsefulLine, 120);

    try {
        const parsed = new URL(url);
        const path = decodeURIComponent(parsed.pathname.replace(/^\/+|\/+$/g, ""));
        return preview(path || parsed.hostname.replace(/^www\./, ""), 120);
    } catch {
        return preview(url, 120);
    }
}

function buildResearchItems(runtime: BotRuntime, message: Message, text: string): ResearchItem[] {
    const urls = extractUrls(text);
    if (!urls.length) return [];

    const now = new Date().toISOString();
    return urls.map((url) => {
        const documentType = inferResearchType(url, text);
        const department = inferResearchDepartment(text, url);
        return {
            createdAt: now,
            accountId: runtime.accountId,
            threadType: formatThreadType(message.type),
            threadId: message.threadId,
            senderId: message.data.uidFrom,
            senderName: message.data.dName || undefined,
            title: inferResearchTitle(text, url),
            url,
            documentType,
            department,
            tags: extractResearchTags(text, url, department, documentType),
            status: "Inbox",
            priority: "Medium",
            summary: "",
            sourceText: preview(stripResearchCommand(text), 500),
        };
    });
}

async function captureResearchIfNeeded(runtime: BotRuntime, message: Message, text: string): Promise<{
    captured: boolean;
    command: boolean;
    count: number;
    replyText?: string;
}> {
    const command = detectResearchCommand(text);
    if (!command && !isResearchCaptureEnabled()) return { captured: false, command, count: 0 };

    const items = buildResearchItems(runtime, message, text);
    if (!items.length) {
        return {
            captured: false,
            command,
            count: 0,
            replyText: command ? "Chua thay link nao de luu vao research sheet." : undefined,
        };
    }

    await appendResearchItems(items);
    const replyText = [
        `Da luu ${items.length} link vao research sheet.`,
        ...items.slice(0, 3).map((item) => `- ${item.title} [${item.department} / ${item.documentType}]`),
        items.length > 3 ? `- ... va ${items.length - 3} link khac` : "",
    ].filter(Boolean).join("\n");

    return {
        captured: true,
        command,
        count: items.length,
        replyText,
    };
}

function extractLastGroupLink(text: string): string | undefined {
    const groupLinks = extractUrls(text).filter((item) => /https?:\/\/zalo\.me\/g\/[A-Za-z0-9]+/i.test(item));
    return groupLinks.at(-1);
}

function normalizeLookup(text: string | undefined): string {
    return (text ?? "")
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();
}

function extractLookupTerms(texts: string[]): string[] {
    const terms = new Set<string>();
    for (const text of texts) {
        for (const match of text.match(/\d{4,}/g) ?? []) {
            terms.add(match);
        }
        for (const raw of normalizeLookup(text).split(/[^\p{L}\p{N}]+/u)) {
            const token = raw.trim();
            if (!token || token.length < 2 || STOP_WORDS.has(token)) continue;
            terms.add(token);
        }
    }
    return Array.from(terms);
}

function formatThreadType(type: number): string {
    return type === 1 ? "group" : "user";
}

function getThreadHistory(runtime: BotRuntime, threadKey: string): ConversationTurn[] {
    return runtime.threadHistory.get(threadKey) ?? [];
}

function appendThreadTurn(runtime: BotRuntime, threadKey: string, turn: ConversationTurn): void {
    const next = [...getThreadHistory(runtime, threadKey), turn].slice(-MAX_THREAD_TURNS);
    runtime.threadHistory.set(threadKey, next);
}

function getThreadSummary(runtime: BotRuntime, threadKey: string): string[] {
    return runtime.threadSummaries.get(threadKey) ?? [];
}

function mergeUniqueLines(existing: string[], additions: string[], limit: number): string[] {
    const next = [...existing];
    for (const line of additions.map((item) => item.trim()).filter(Boolean)) {
        const idx = next.indexOf(line);
        if (idx >= 0) next.splice(idx, 1);
        next.push(line);
    }
    return next.slice(-limit);
}

function summarizeTurns(turns: ConversationTurn[]): string[] {
    return turns
        .map((turn) => `${turn.role === "user" ? "User" : "Bot"}: ${preview(turn.content, 140)}`)
        .filter(Boolean)
        .slice(-8);
}

function inferPendingTask(text: string): string | undefined {
    const normalized = normalizeLookup(text);
    if (!normalized) return undefined;
    if (/(lap|tao).{0,20}nhom/.test(normalized)) return "dang tao nhom";
    if (/(them|add).{0,20}(vao )?nhom/.test(normalized)) return "dang them nguoi vao nhom";
    if (/(ket ban|ban be|friend)/.test(normalized)) return "dang kiem tra hoac xu ly ket ban";
    if (/(qr|thanh toan|pay)/.test(normalized)) return "dang xu ly thanh toan";
    return undefined;
}

function buildRecentRequestLine(text: string): string {
    return `Yeu cau gan day: ${preview(text, 120)}`;
}

function upsertMemoryEntity(
    entities: StoredBotMemoryEntity[],
    entity: StoredBotMemoryEntity,
): StoredBotMemoryEntity[] {
    const next = [...entities];
    const idx = next.findIndex((item) => item.type === entity.type && item.key === entity.key);
    if (idx >= 0) next[idx] = entity;
    else next.push(entity);
    next.sort((left, right) => right.lastMentionedAt.localeCompare(left.lastMentionedAt));
    return next.slice(0, MAX_USER_MEMORY_ENTITIES);
}

function buildUserMemoryPrompt(memory: StoredBotUserMemory | undefined): string {
    if (!memory) {
        return "- Chua co user memory persisted cho nguoi gui nay.";
    }

    const lines = [
        `- User memory cap nhat luc: ${memory.updatedAt}.`,
        memory.displayName ? `- Ten goi nho: ${memory.displayName}.` : "",
        memory.pendingTask ? `- Pending task: ${memory.pendingTask}.` : "",
        memory.summary.length ? `- Tom tat user memory:\n${memory.summary.map((item) => `  * ${item}`).join("\n")}` : "",
        memory.recentEntities.length
            ? `- Entities da luu:\n${memory.recentEntities
                .map((item) => `  * ${item.type}: ${item.label}${item.value ? ` (${item.value})` : ""}`)
                .join("\n")}`
            : "",
    ].filter(Boolean);

    return lines.join("\n");
}

type SnapshotContext = {
    snapshotFound: boolean;
    accountLabel?: string;
    currentGroupName?: string;
    totalFriends: number;
    totalGroups: number;
    relevantFriends: Array<{
        userId?: string;
        displayName?: string;
        zaloName?: string;
        username?: string;
        status?: string;
    }>;
    relevantGroups: Array<{
        groupId?: string;
        name?: string;
        totalMember?: number;
    }>;
};

type ExportIntent =
    | { kind: "friends" }
    | { kind: "groups" }
    | { kind: "group_members"; groupId?: string; groupNameHint?: string; groupLink?: string };

function resolveSnapshotContext(runtime: BotRuntime, message: Message, history: ConversationTurn[]): SnapshotContext {
    const snapshot = getAccountSnapshot(runtime.accountId);
    if (!snapshot) {
        return {
            snapshotFound: false,
            totalFriends: 0,
            totalGroups: 0,
            relevantFriends: [],
            relevantGroups: [],
        };
    }

    const textsForLookup = [...history.map((turn) => turn.content), getMessageTextContent(message), message.data.dName || ""];
    const terms = extractLookupTerms(textsForLookup);

    const relevantFriends = (snapshot.friends?.items ?? [])
        .map((friend) => {
            const haystack = normalizeLookup([
                friend.displayName,
                friend.zaloName,
                friend.username,
                friend.userId,
            ].filter(Boolean).join(" "));
            const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0);
            return { friend, score };
        })
        .filter((item) => item.score > 0)
        .sort((left, right) => right.score - left.score)
        .slice(0, MAX_RELEVANT_FRIENDS)
        .map((item) => item.friend);

    const relevantGroups = (snapshot.groups?.items ?? [])
        .map((group) => {
            const haystack = normalizeLookup([group.name, group.groupId].filter(Boolean).join(" "));
            const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0)
                + (group.groupId === message.threadId ? 5 : 0);
            return { group, score };
        })
        .filter((item) => item.score > 0)
        .sort((left, right) => right.score - left.score)
        .slice(0, MAX_RELEVANT_GROUPS)
        .map((item) => item.group);

    const currentGroup = (snapshot.groups?.items ?? []).find((group) => group.groupId === message.threadId);

    return {
        snapshotFound: true,
        accountLabel: snapshot.profile?.displayName || snapshot.profile?.zaloName || snapshot.displayName || snapshot.ownId || runtime.accountId,
        currentGroupName: currentGroup?.name,
        totalFriends: snapshot.friends?.total ?? 0,
        totalGroups: snapshot.groups?.total ?? 0,
        relevantFriends,
        relevantGroups,
    };
}

function escapeCsv(value: unknown): string {
    const text = String(value ?? "");
    if (text.includes("\"") || text.includes(",") || text.includes("\n")) {
        return `"${text.replace(/"/g, "\"\"")}"`;
    }
    return text;
}

function makeSafeFilePart(value: string): string {
    return value
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase() || "export";
}

function parseExportIntent(
    content: string,
    message: Message,
    snapshotContext: SnapshotContext,
    history: ConversationTurn[] = [],
): ExportIntent | null {
    const normalized = normalizeLookup(content);
    const safeHistory = Array.isArray(history) ? history : [];
    const contextText = [...safeHistory.slice(-6).map((turn) => turn.content), content].join("\n");
    const contextNormalized = normalizeLookup(contextText);
    const groupLink = extractLastGroupLink(contextText);
    const wantsExport = /(xuat|export|tai|loc).{0,12}(csv|danh sach|ds|thanh vien)/.test(normalized)
        || /(file|csv)/.test(normalized)
        || /(danh sach thanh vien|thanh vien nhom|member list|group member)/.test(normalized);
    if (!wantsExport) return null;

    if (/(ban be|friends?)/.test(normalized)) {
        return { kind: "friends" };
    }

    if (/(thanh vien nhom|danh sach thanh vien|member(s)? group|group member|ds tv nhom)/.test(normalized)) {
        if (message.type === 1) {
            return {
                kind: "group_members",
                groupId: message.threadId,
                groupNameHint: snapshotContext.currentGroupName,
            };
        }

        const firstGroup = snapshotContext.relevantGroups[0];
        return {
            kind: "group_members",
            groupId: groupLink ? undefined : firstGroup?.groupId,
            groupNameHint: groupLink ? undefined : firstGroup?.name,
            groupLink,
        };
    }

    if (/(file|csv|xuat|export|tai)/.test(normalized)) {
        if (
            message.type === 1
            || /((loc|xuat).{0,24}(thanh vien|member)|danh sach thanh vien|thanh vien nhom|group member)/.test(contextNormalized)
            || !!groupLink
        ) {
            if (message.type === 1) {
                return {
                    kind: "group_members",
                    groupId: message.threadId,
                    groupNameHint: snapshotContext.currentGroupName,
                    groupLink,
                };
            }

            const firstGroup = snapshotContext.relevantGroups[0];
            return {
                kind: "group_members",
            groupId: groupLink ? undefined : firstGroup?.groupId,
            groupNameHint: groupLink ? undefined : firstGroup?.name,
            groupLink,
        };
        }
    }

    if (/(danh sach nhom|ds nhom|cac nhom|list group|groups?)/.test(normalized)) {
        return { kind: "groups" };
    }

    return null;
}

async function cleanupExportFiles(): Promise<void> {
    await mkdir(BOT_EXPORT_DIR, { recursive: true });
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const entries = await readdir(BOT_EXPORT_DIR).catch(() => []);
    await Promise.all(
        entries.map(async (name) => {
            const filePath = join(BOT_EXPORT_DIR, name);
            try {
                const info = await stat(filePath);
                if (info.mtimeMs < cutoff) {
                    await rm(filePath, { force: true });
                }
            } catch {
                // ignore stale export cleanup failures
            }
        }),
    );
}

async function writeExportFile(prefix: string, content: string): Promise<string> {
    await cleanupExportFiles();
    const filePath = join(BOT_EXPORT_DIR, `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.csv`);
    await writeFile(filePath, content, "utf-8");
    return filePath;
}

async function createFriendsCsv(runtime: BotRuntime): Promise<{ path: string; message: string }> {
    const snapshot = getAccountSnapshot(runtime.accountId);
    const items = snapshot?.friends?.items ?? [];
    if (!items.length) {
        throw new Error("Chua co du lieu ban be da sync. Hay dong bo ban be truoc.");
    }

    const rows = [
        ["user_id", "display_name", "zalo_name", "username", "status", "avatar"],
        ...items.map((item) => [
            item.userId,
            item.displayName ?? "",
            item.zaloName ?? "",
            item.username ?? "",
            item.status ?? "",
            item.avatar ?? "",
        ]),
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\n");
    const label = snapshot?.profile?.displayName || snapshot?.profile?.zaloName || runtime.accountId;
    return {
        path: await writeExportFile(`${makeSafeFilePart(label)}-friends`, csv),
        message: `Minh gui file CSV danh sach ban be roi. Tong cong ${items.length} ban.`,
    };
}

async function createGroupsCsv(runtime: BotRuntime): Promise<{ path: string; message: string }> {
    const snapshot = getAccountSnapshot(runtime.accountId);
    const items = snapshot?.groups?.items ?? [];
    if (!items.length) {
        throw new Error("Chua co du lieu nhom da sync. Hay dong bo nhom truoc.");
    }

    const rows = [
        ["group_id", "name", "total_member", "type", "avatar"],
        ...items.map((item) => [
            item.groupId,
            item.name,
            item.totalMember ?? "",
            item.type ?? "",
            item.avatar ?? "",
        ]),
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\n");
    const label = snapshot?.profile?.displayName || snapshot?.profile?.zaloName || runtime.accountId;
    return {
        path: await writeExportFile(`${makeSafeFilePart(label)}-groups`, csv),
        message: `Minh gui file CSV danh sach nhom roi. Tong cong ${items.length} nhom.`,
    };
}

async function createGroupMembersCsv(
    runtime: BotRuntime,
    message: Message,
    intent: Extract<ExportIntent, { kind: "group_members" }>,
): Promise<{ path: string; message: string }> {
    let groupId = intent.groupId;
    let groupNameHint = intent.groupNameHint;
    let linkPreviewMembers:
        | Array<{
            id: string;
            dName: string;
            zaloName: string;
            avatar: string;
            accountStatus: number;
            type: number;
        }>
        | undefined;
    let totalMemberFromLink: number | undefined;

    if (intent.groupLink) {
        const linkInfo = await runtime.api.getGroupLinkInfo({ link: intent.groupLink });
        groupId = linkInfo.groupId;
        groupNameHint = linkInfo.name || groupNameHint;
        linkPreviewMembers = linkInfo.currentMems;
        totalMemberFromLink = linkInfo.totalMember;
    }

    if (!groupId) {
        throw new Error("Chua xac dinh duoc nhom nao de xuat thanh vien. Ban gui them ten nhom hoac link nhom giup minh.");
    }

    try {
        const groupInfo = await runtime.api.getGroupInfo(groupId);
        const group = groupInfo.gridInfoMap?.[groupId];
        const memberIds = Array.isArray(group?.memVerList)
            ? group.memVerList.map((item) => String(item).replace(/_0$/, "")).filter(Boolean)
            : [];
        if (!memberIds.length) {
            throw new Error("Khong lay duoc danh sach thanh vien cua nhom nay.");
        }

        const membersInfo = await runtime.api.getGroupMembersInfo(memberIds);
        const profiles = Object.values(membersInfo.profiles ?? {});
        const rows = [
            ["member_id", "display_name", "zalo_name", "global_id", "account_status", "type", "avatar"],
            ...profiles.map((item) => [
                item.id,
                item.displayName ?? "",
                item.zaloName ?? "",
                item.globalId ?? "",
                item.accountStatus ?? "",
                item.type ?? "",
                item.avatar ?? "",
            ]),
        ];
        const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\n");
        const groupName = group?.name || groupNameHint || (message.type === 1 ? "nhom-hien-tai" : groupId);
        return {
            path: await writeExportFile(`${makeSafeFilePart(groupName)}-members`, csv),
            message: `Minh gui file CSV thanh vien nhom ${groupName} roi. Tong cong ${profiles.length} thanh vien.`,
        };
    } catch (error) {
        if (!linkPreviewMembers?.length) {
            throw error;
        }

        const rows = [
            ["member_id", "display_name", "zalo_name", "account_status", "type", "avatar"],
            ...linkPreviewMembers.map((item) => [
                item.id,
                item.dName ?? "",
                item.zaloName ?? "",
                item.accountStatus ?? "",
                item.type ?? "",
                item.avatar ?? "",
            ]),
        ];
        const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\n");
        const groupName = groupNameHint || groupId;
        return {
            path: await writeExportFile(`${makeSafeFilePart(groupName)}-members-preview`, csv),
            message:
                `Minh gui file CSV preview thanh vien nhom ${groupName} roi. `
                + `Hien lay duoc ${linkPreviewMembers.length}${totalMemberFromLink ? `/${totalMemberFromLink}` : ""} thanh vien tu link preview.`,
        };
    }
}

async function handleExportIntent(
    runtime: BotRuntime,
    message: Message,
    intent: ExportIntent,
): Promise<string> {
    const result = intent.kind === "friends"
        ? await createFriendsCsv(runtime)
        : intent.kind === "groups"
            ? await createGroupsCsv(runtime)
            : await createGroupMembersCsv(runtime, message, intent);

    await sendReply(runtime.api, message, result.message, result.path);
    return result.message;
}

function ensureThreadMemoryLoaded(runtime: BotRuntime, message: Message): void {
    const threadKey = getThreadKey(message);
    if (runtime.threadHistory.has(threadKey) && runtime.threadSummaries.has(threadKey)) return;

    const stored = getBotThreadMemory(runtime.accountId, threadKey);
    runtime.threadHistory.set(threadKey, stored?.recentTurns ?? []);
    runtime.threadSummaries.set(threadKey, stored?.summary ?? []);
}

function compressThreadMemory(runtime: BotRuntime, threadKey: string): void {
    const turns = getThreadHistory(runtime, threadKey);
    if (turns.length <= MAX_THREAD_TURNS) return;

    const overflowCount = Math.max(0, turns.length - THREAD_TURNS_TO_KEEP_AFTER_SUMMARY);
    const overflowTurns = turns.slice(0, overflowCount);
    const remainingTurns = turns.slice(overflowCount);
    const nextSummary = mergeUniqueLines(
        getThreadSummary(runtime, threadKey),
        summarizeTurns(overflowTurns),
        MAX_THREAD_SUMMARY_LINES,
    );

    runtime.threadSummaries.set(threadKey, nextSummary);
    runtime.threadHistory.set(threadKey, remainingTurns);
}

function persistThreadMemory(runtime: BotRuntime, message: Message): void {
    const threadKey = getThreadKey(message);
    compressThreadMemory(runtime, threadKey);
    saveBotThreadMemory({
        accountId: runtime.accountId,
        threadKey,
        threadId: message.threadId,
        threadType: message.type,
        userId: message.data.uidFrom,
        userName: message.data.dName || undefined,
        summary: getThreadSummary(runtime, threadKey),
        recentTurns: getThreadHistory(runtime, threadKey),
        updatedAt: new Date().toISOString(),
    });
}

function updateUserMemory(
    runtime: BotRuntime,
    message: Message,
    userText: string,
    assistantText: string,
    snapshotContext: SnapshotContext,
): void {
    const userId = message.data.uidFrom;
    if (!userId) return;

    const now = new Date().toISOString();
    const existing = getBotUserMemory(runtime.accountId, userId);
    const summaryAdditions = [buildRecentRequestLine(userText)];
    const pendingTask = inferPendingTask(userText) ?? existing?.pendingTask;

    if (snapshotContext.relevantFriends.length > 0) {
        summaryAdditions.push(
            `Ban be lien quan gan day: ${snapshotContext.relevantFriends
                .slice(0, 3)
                .map((friend) => friend.displayName || friend.zaloName || friend.username || friend.userId)
                .filter(Boolean)
                .join(", ")}`,
        );
    }
    if (snapshotContext.relevantGroups.length > 0) {
        summaryAdditions.push(
            `Nhom lien quan gan day: ${snapshotContext.relevantGroups
                .slice(0, 3)
                .map((group) => group.name || group.groupId)
                .filter(Boolean)
                .join(", ")}`,
        );
    }
    if (assistantText) {
        summaryAdditions.push(`Bot da tra loi: ${preview(assistantText, 120)}`);
    }

    let recentEntities = existing?.recentEntities ?? [];
    for (const phone of userText.match(/\d{6,}/g) ?? []) {
        recentEntities = upsertMemoryEntity(recentEntities, {
            type: "phone",
            key: phone,
            label: phone,
            value: phone,
            source: "chat",
            lastMentionedAt: now,
        });
    }
    if (pendingTask) {
        recentEntities = upsertMemoryEntity(recentEntities, {
            type: "intent",
            key: pendingTask,
            label: pendingTask,
            value: pendingTask,
            source: "chat",
            lastMentionedAt: now,
        });
    }
    for (const friend of snapshotContext.relevantFriends.slice(0, 5)) {
        const key = friend.userId || friend.username || normalizeLookup(friend.displayName || friend.zaloName);
        if (!key) continue;
        recentEntities = upsertMemoryEntity(recentEntities, {
            type: "person",
            key,
            label: friend.displayName || friend.zaloName || friend.username || key,
            value: friend.userId || friend.username,
            source: "snapshot",
            lastMentionedAt: now,
        });
    }
    for (const group of snapshotContext.relevantGroups.slice(0, 5)) {
        const key = group.groupId || normalizeLookup(group.name);
        if (!key) continue;
        recentEntities = upsertMemoryEntity(recentEntities, {
            type: "group",
            key,
            label: group.name || key,
            value: group.groupId,
            source: "snapshot",
            lastMentionedAt: now,
        });
    }

    saveBotUserMemory({
        accountId: runtime.accountId,
        userId,
        displayName: message.data.dName || existing?.displayName,
        summary: mergeUniqueLines(existing?.summary ?? [], summaryAdditions, MAX_USER_MEMORY_SUMMARY_LINES),
        pendingTask,
        recentEntities,
        updatedAt: now,
    });
}

function formatFriendSummary(friend: {
    userId?: string;
    displayName?: string;
    zaloName?: string;
    username?: string;
    status?: string;
}): string {
    return [
        friend.displayName || friend.zaloName || friend.username || friend.userId || "Unknown",
        friend.userId ? `uid=${friend.userId}` : "",
        friend.username ? `username=${friend.username}` : "",
        friend.status ? `status=${friend.status}` : "",
    ].filter(Boolean).join(" | ");
}

function formatGroupSummary(group: {
    groupId?: string;
    name?: string;
    totalMember?: number;
}): string {
    return [
        group.name || group.groupId || "Unknown group",
        group.groupId ? `gid=${group.groupId}` : "",
        typeof group.totalMember === "number" ? `members=${group.totalMember}` : "",
    ].filter(Boolean).join(" | ");
}

function buildAccountContext(
    runtime: BotRuntime,
    message: Message,
    history: ConversationTurn[],
    snapshotContext: SnapshotContext,
    userMemory: StoredBotUserMemory | undefined,
): string {
    if (!snapshotContext.snapshotFound) {
        return [
            "Bo sung ngu canh:",
            `- Day la thread ${formatThreadType(message.type)} cua nguoi gui ${message.data.dName || message.data.uidFrom}.`,
            "- Khong co snapshot friends/groups da sync cho account nay.",
            buildUserMemoryPrompt(userMemory),
            "- Hay nho ngu canh cac cau truoc trong cung thread va khong hoi lai thong tin da xuat hien ro trong hoi thoai.",
        ].join("\n");
    }

    return [
        "Bo sung ngu canh de tra loi thong minh hon:",
        `- Account hien tai: ${snapshotContext.accountLabel || runtime.accountId}.`,
        `- Thread hien tai: ${formatThreadType(message.type)}${snapshotContext.currentGroupName ? ` (${snapshotContext.currentGroupName})` : ""}.`,
        `- Nguoi gui hien tai: ${message.data.dName || message.data.uidFrom} (${message.data.uidFrom}).`,
        `- Friends da sync: ${snapshotContext.totalFriends}. Groups da sync: ${snapshotContext.totalGroups}.`,
        snapshotContext.relevantFriends.length
            ? `- Ban be lien quan tu data da sync:\n${snapshotContext.relevantFriends.map((friend) => `  * ${formatFriendSummary(friend)}`).join("\n")}`
            : "- Khong tim thay ban be nao trong data da sync khop voi ten/so dang duoc nhac toi.",
        snapshotContext.relevantGroups.length
            ? `- Nhom lien quan tu data da sync:\n${snapshotContext.relevantGroups.map((group) => `  * ${formatGroupSummary(group)}`).join("\n")}`
            : "- Khong tim thay nhom nao trong data da sync khop voi ngu canh hien tai.",
        `- Thread summary persisted:\n${getThreadSummary(runtime, getThreadKey(message)).map((item) => `  * ${item}`).join("\n") || "  * Chua co."}`,
        buildUserMemoryPrompt(userMemory),
        "- Uu tien dung memory cua cuoc hoi thoai nay. Neu user noi 'Nam', 'Huy', 'nhom do', hay map voi nhung thuc the vua xuat hien truoc do.",
        "- Neu data da co san trong memory hoac snapshot thi khong hoi lai mot cach may moc.",
    ].join("\n");
}

function toZaloPlainText(text: string): string {
    return text
        .replace(/```([\s\S]*?)```/g, (_, code: string) => code.trim())
        .replace(/`([^`]+)`/g, "$1")
        .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, "$1 $2")
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/^\s*>\s?/gm, "")
        .replace(/^\s*[-*+]\s+/gm, "• ")
        .replace(/^\s*\d+\.\s+/gm, "")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/__([^_]+)__/g, "$1")
        .replace(/\*([^*\n]+)\*/g, "$1")
        .replace(/_([^_\n]+)_/g, "$1")
        .replace(/~~([^~]+)~~/g, "$1")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

function splitReply(text: string, maxChars: number = 900): string[] {
    const normalized = toZaloPlainText(text);
    if (!normalized) return ["Xin loi, toi chua tao duoc cau tra loi phu hop."];

    const chunks: string[] = [];
    let rest = normalized;
    while (rest.length > maxChars) {
        const candidate = rest.slice(0, maxChars);
        const splitAt = Math.max(candidate.lastIndexOf("\n"), candidate.lastIndexOf(". "), candidate.lastIndexOf(" "));
        const finalIndex = splitAt > Math.floor(candidate.length * 0.5) ? splitAt + 1 : candidate.length;
        chunks.push(rest.slice(0, finalIndex).trim());
        rest = rest.slice(finalIndex).trim();
    }
    if (rest) chunks.push(rest);
    return chunks;
}

function extractQrCodeFromToolResult(result: string): string | undefined {
    try {
        const parsed = JSON.parse(result) as unknown;
        const contentItems = Array.isArray(parsed) ? parsed : [parsed];

        for (const item of contentItems) {
            if (!item || typeof item !== "object") continue;

            const text = "text" in item && typeof item.text === "string" ? item.text : undefined;
            if (!text) continue;

            const payload = JSON.parse(text) as { record?: { qrCode?: string } };
            const qrCode = payload.record?.qrCode;
            if (qrCode) return qrCode;
        }
    } catch {
        // ignore malformed tool output
    }

    return undefined;
}

async function sendReply(
    api: API,
    message: Message,
    text: string,
    firstAttachment?: AttachmentSource,
): Promise<void> {
    const chunks = splitReply(text);
    for (const [index, chunk] of chunks.entries()) {
        if (index === 0) {
            await api.sendMessage(
                firstAttachment
                    ? { msg: chunk, quote: message.data, attachments: [firstAttachment] }
                    : { msg: chunk, quote: message.data },
                message.threadId,
                message.type,
            );
        } else {
            await api.sendMessage(chunk, message.threadId, message.type);
        }
    }
}

async function sendInterimAck(runtime: BotRuntime, message: Message): Promise<void> {
    const ackText = "Mình đã nhận được thông tin rồi, đang xử lý. Xong mình sẽ báo lại kết quả ngay.";
    await runtime.api.sendMessage({ msg: ackText, quote: message.data }, message.threadId, message.type);
    const messageText = getMessageTextContent(message);
    writeBotLog(runtime, "info", "long_task_ack_sent", "Da gui thong bao dang xu ly", {
        threadId: message.threadId,
        threadType: message.type,
        meta: {
            inputPreview: preview(messageText),
        },
    });
}

async function runWithInterimAck<T>(
    runtime: BotRuntime,
    message: Message,
    task: () => Promise<T>,
): Promise<{ result: T; ackSent: boolean }> {
    let ackSent = false;
    let ackPromise: Promise<void> | null = null;
    const timer = setTimeout(() => {
        ackPromise = sendInterimAck(runtime, message)
            .then(() => {
                ackSent = true;
            })
            .catch((error) => {
                writeBotLog(runtime, "warn", "long_task_ack_failed", error instanceof Error ? error.message : String(error), {
                    threadId: message.threadId,
                    threadType: message.type,
                });
            });
    }, LONG_TASK_ACK_DELAY_MS);

    try {
        const result = await task();
        clearTimeout(timer);
        if (ackPromise) await ackPromise;
        return { result, ackSent };
    } catch (error) {
        clearTimeout(timer);
        if (ackPromise) await ackPromise;
        throw error;
    }
}

async function buildReply(
    runtime: BotRuntime,
    message: Message,
): Promise<{ text: string; qrAttachment?: Awaited<ReturnType<typeof buildPaymentQrAttachment>> }> {
    ensureThreadMemoryLoaded(runtime, message);
    const content = getMessageTextContent(message);
    const threadKey = getThreadKey(message);
    const threadHistory = getThreadHistory(runtime, threadKey);
    const snapshotContext = resolveSnapshotContext(runtime, message, threadHistory);
    const userMemory = getBotUserMemory(runtime.accountId, message.data.uidFrom);
    const history: ChatMessage[] = [
        {
            role: "user" as const,
            content: [
                "Thong tin bo sung cho cuoc hoi thoai:",
                buildAccountContext(runtime, message, threadHistory, snapshotContext, userMemory),
            ].join("\n"),
        },
        ...threadHistory.map((turn) => ({
            role: turn.role,
            content: turn.role === "user"
                ? [
                    `Sender name: ${turn.senderName || turn.senderId || "Unknown"}`,
                    `Sender id: ${turn.senderId || "Unknown"}`,
                    turn.content,
                ].join("\n")
                : turn.content,
        })),
        {
            role: "user" as const,
            content: [
                `Thread type: ${formatThreadType(message.type)}`,
                `Sender name: ${message.data.dName || message.data.uidFrom}`,
                `Sender id: ${message.data.uidFrom}`,
                "",
                content,
            ].join("\n"),
        },
    ];

    let reply = "";
    let paymentQrAttachment: Awaited<ReturnType<typeof buildPaymentQrAttachment>> | undefined;
    for await (const event of agentLoop(runtime.accountId, history, {
        payment: {
            accountId: runtime.accountId,
            threadId: message.threadId,
            threadType: message.type,
            customerId: message.data.uidFrom,
            customerName: message.data.dName || undefined,
        },
    })) {
        if (event.type === "tool_result" && event.name === "create_payment_link" && typeof event.result === "string") {
            const qrCode = extractQrCodeFromToolResult(event.result);
            if (qrCode) paymentQrAttachment = await buildPaymentQrAttachment(qrCode);
        }
        if (event.type === "done") {
            reply = String(event.content ?? "");
        }
    }

    return {
        text: toZaloPlainText(reply) || "Xin loi, toi chua tao duoc cau tra loi phu hop.",
        qrAttachment: paymentQrAttachment,
    };
}

type PaymentCommand =
    | { kind: "create"; amount: number; description: string }
    | { kind: "status"; identifier: string };

type FriendRequestCommand = {
    userId: string;
    message: string;
};

function parsePaymentCommand(content: string): PaymentCommand | null {
    const trimmed = content.trim();
    const createMatch = trimmed.match(/^\/?(pay|payment|qr|thanhtoan|thanh-toan)\s+([\d.,]+)(?:\s+(.+))?$/i);
    if (createMatch) {
        const amount = Number(createMatch[2].replace(/[.,]/g, ""));
        if (Number.isFinite(amount) && amount > 0) {
            return {
                kind: "create",
                amount: Math.round(amount),
                description: createMatch[3]?.trim() || "Thanh toan",
            };
        }
    }

    const statusMatch = trimmed.match(/^\/?(paystatus|paymentstatus|trangthai|status)\s+(.+)$/i);
    if (statusMatch) {
        return {
            kind: "status",
            identifier: statusMatch[2].trim(),
        };
    }

    return null;
}

function parseFriendRequestCommand(content: string): FriendRequestCommand | null {
    const trimmed = content.trim();
    const directMatch = trimmed.match(/^\/?(ketban|ket-ban|addfriend|add-friend|friend)\s+(\d{5,})(?:\s+([\s\S]+))?$/i);
    if (directMatch) {
        return {
            userId: directMatch[2],
            message: directMatch[3]?.trim() || "Xin chao, minh muon ket ban voi ban.",
        };
    }

    const normalized = normalizeLookup(trimmed);
    if (/^\/?ket\s+ban\s+\d/.test(normalized)) {
        const uidMatch = trimmed.match(/\b(\d{8,})\b/);
        const userId = uidMatch?.[1];
        if (userId) {
            const trailing = trimmed.slice(trimmed.indexOf(userId) + userId.length).trim();
            return {
                userId,
                message: trailing || "Xin chao, minh muon ket ban voi ban.",
            };
        }
    }

    if (!/(ket ban|add friend|gui loi moi ket ban|send friend request)/.test(normalized)) return null;
    if (!/(uid|user id|userid|zalo id)/.test(normalized)) return null;

    const uidMatch = trimmed.match(/(?:uid|user\s*id|userid|zalo\s*id)\D{0,12}(\d{5,})/i)
        ?? trimmed.match(/\b(\d{8,})\b/);
    const userId = uidMatch?.[1];
    if (!userId) return null;

    const messageMatch = trimmed.match(/(?:loi nhan|lời nhắn|message|msg|noi dung|nội dung)\s*[:：-]?\s*([\s\S]+)$/i);
    return {
        userId,
        message: messageMatch?.[1]?.trim() || "Xin chao, minh muon ket ban voi ban.",
    };
}

async function handlePaymentCommand(runtime: BotRuntime, message: Message, command: PaymentCommand): Promise<string> {
    if (command.kind === "create") {
        writeBotLog(runtime, "info", "payment_create_requested", `Tao QR thanh toan ${command.amount} VND`, {
            threadId: message.threadId,
            threadType: message.type,
            meta: {
                description: command.description,
                senderId: message.data.uidFrom,
                senderName: message.data.dName || undefined,
            },
        });
        const { record } = await createManagedPaymentLink(
            {
                amount: command.amount,
                description: command.description,
            },
            {
                accountId: runtime.accountId,
                threadId: message.threadId,
                threadType: message.type,
                customerId: message.data.uidFrom,
                customerName: message.data.dName || undefined,
            },
        );

        const qrAttachment = record.qrCode ? await buildPaymentQrAttachment(record.qrCode) : undefined;
        const replyText = formatPaymentSummary(record);
        await sendReply(runtime.api, message, replyText, qrAttachment);
        writeBotLog(runtime, "info", "payment_created", `Da gui QR thanh toan cho don ${record.orderCode}`, {
            threadId: message.threadId,
            threadType: message.type,
            meta: {
                orderCode: record.orderCode,
                amount: record.amount,
                status: record.status,
            },
        });
        runtime.lastReplyAt = new Date().toISOString();
        runtime.lastError = undefined;
        return replyText;
    }

    writeBotLog(runtime, "info", "payment_status_requested", `Kiem tra trang thai thanh toan ${command.identifier}`, {
        threadId: message.threadId,
        threadType: message.type,
    });
    const { record } = await refreshManagedPayment(command.identifier, {
        accountId: runtime.accountId,
        threadId: message.threadId,
        threadType: message.type,
    });
    const replyText = formatPaymentSummary(record);
    await sendReply(runtime.api, message, replyText);
    writeBotLog(runtime, "info", "payment_status_sent", `Da gui trang thai thanh toan ${record.orderCode}: ${record.status}`, {
        threadId: message.threadId,
        threadType: message.type,
        meta: {
            orderCode: record.orderCode,
            status: record.status,
        },
    });
    runtime.lastReplyAt = new Date().toISOString();
    runtime.lastError = undefined;
    return replyText;
}

async function handleFriendRequestCommand(
    runtime: BotRuntime,
    message: Message,
    command: FriendRequestCommand,
): Promise<string> {
    writeBotLog(runtime, "info", "friend_request_requested", `Gui loi moi ket ban toi UID ${command.userId}`, {
        threadId: message.threadId,
        threadType: message.type,
        meta: {
            targetUserId: command.userId,
            requestMessage: command.message,
            senderId: message.data.uidFrom,
            senderName: message.data.dName || undefined,
        },
    });

    await runtime.api.sendFriendRequest(command.message, command.userId);
    const replyText = [
        "Da gui loi moi ket ban Zalo.",
        `UID: ${command.userId}`,
        `Loi nhan: ${command.message}`,
    ].join("\n");
    await sendReply(runtime.api, message, replyText);
    writeBotLog(runtime, "info", "friend_request_sent", `Da gui loi moi ket ban toi UID ${command.userId}`, {
        threadId: message.threadId,
        threadType: message.type,
        meta: {
            targetUserId: command.userId,
        },
    });
    runtime.lastReplyAt = new Date().toISOString();
    runtime.lastError = undefined;
    return replyText;
}

async function processIncomingMessage(runtime: BotRuntime, message: Message): Promise<void> {
    if (message.isSelf) return;

    const messageText = getMessageTextContent(message);
    if (!messageText) return;

    ensureThreadMemoryLoaded(runtime, message);
    const threadKey = getThreadKey(message);
    if (runtime.pendingThreads.has(threadKey)) return;

    runtime.pendingThreads.add(threadKey);
    runtime.lastMessageAt = new Date().toISOString();
    runtime.lastInputPreview = preview(messageText);
    writeBotLog(runtime, "info", "message_received", "Nhan tin nhan moi", {
        threadId: message.threadId,
        threadType: message.type,
        meta: {
            senderId: message.data.uidFrom,
            senderName: message.data.dName || undefined,
            preview: preview(messageText),
        },
    });

    let ackSent = false;
    try {
        await runtime.api.sendTypingEvent(message.threadId, message.type).catch(() => {
            // ignore typing failures
        });

        try {
            const researchCapture = await captureResearchIfNeeded(runtime, message, messageText);
            if (researchCapture.captured) {
                writeBotLog(runtime, "info", "research_link_captured", "Da luu link research vao Google Sheet", {
                    threadId: message.threadId,
                    threadType: message.type,
                    meta: {
                        count: researchCapture.count,
                        command: researchCapture.command,
                    },
                });
            }

            const shouldReply = researchCapture.command
                ? shouldReplyOnCommandCapture()
                : shouldReplyOnAutoCapture();
            if (researchCapture.replyText && shouldReply) {
                await sendReply(runtime.api, message, researchCapture.replyText);
            }

            if (researchCapture.command) {
                const replyText = researchCapture.replyText || "Da xu ly lenh luu research.";
                appendThreadTurn(runtime, threadKey, {
                    role: "user",
                    content: messageText,
                    createdAt: new Date().toISOString(),
                    senderId: message.data.uidFrom,
                    senderName: message.data.dName || undefined,
                });
                appendThreadTurn(runtime, threadKey, {
                    role: "assistant",
                    content: replyText,
                    createdAt: new Date().toISOString(),
                });
                const snapshotContext = resolveSnapshotContext(runtime, message, getThreadHistory(runtime, threadKey));
                persistThreadMemory(runtime, message);
                updateUserMemory(runtime, message, messageText, replyText, snapshotContext);
                runtime.processedMessages += 1;
                runtime.lastReplyAt = new Date().toISOString();
                runtime.lastError = undefined;
                return;
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            writeBotLog(runtime, "warn", "research_link_capture_failed", errorMessage, {
                threadId: message.threadId,
                threadType: message.type,
                meta: {
                    inputPreview: preview(messageText),
                },
            });
            if (detectResearchCommand(messageText)) {
                return;
            }
        }

        const threadHistory = getThreadHistory(runtime, threadKey);
        const exportSnapshotContext = resolveSnapshotContext(runtime, message, threadHistory);
        const exportIntent = parseExportIntent(messageText, message, exportSnapshotContext, threadHistory);
        if (exportIntent) {
            const exportResult = await runWithInterimAck(runtime, message, async () => {
                return await handleExportIntent(runtime, message, exportIntent);
            });
            const replyText = exportResult.result;
            ackSent = exportResult.ackSent;
            appendThreadTurn(runtime, threadKey, {
                role: "user",
                content: messageText,
                createdAt: new Date().toISOString(),
                senderId: message.data.uidFrom,
                senderName: message.data.dName || undefined,
            });
            appendThreadTurn(runtime, threadKey, {
                role: "assistant",
                content: replyText,
                createdAt: new Date().toISOString(),
            });
            persistThreadMemory(runtime, message);
            updateUserMemory(runtime, message, messageText, replyText, exportSnapshotContext);
            writeBotLog(runtime, "info", "csv_export_sent", "Da gui file CSV", {
                threadId: message.threadId,
                threadType: message.type,
                meta: {
                    exportKind: exportIntent.kind,
                    replyPreview: preview(replyText),
                },
            });
            runtime.processedMessages += 1;
            runtime.lastReplyAt = new Date().toISOString();
            runtime.lastError = undefined;
            return;
        }

        const paymentCommand = parsePaymentCommand(messageText);
        if (paymentCommand) {
            const paymentResult = await runWithInterimAck(runtime, message, async () => {
                return await handlePaymentCommand(runtime, message, paymentCommand);
            });
            const replyText = paymentResult.result;
            ackSent = paymentResult.ackSent;
            appendThreadTurn(runtime, threadKey, {
                role: "user",
                content: messageText,
                createdAt: new Date().toISOString(),
                senderId: message.data.uidFrom,
                senderName: message.data.dName || undefined,
            });
            appendThreadTurn(runtime, threadKey, {
                role: "assistant",
                content: replyText,
                createdAt: new Date().toISOString(),
            });
            const snapshotContext = resolveSnapshotContext(runtime, message, getThreadHistory(runtime, threadKey));
            persistThreadMemory(runtime, message);
            updateUserMemory(runtime, message, messageText, replyText, snapshotContext);
            runtime.processedMessages += 1;
            writeBotLog(runtime, "info", "message_processed", "Da xu ly lenh thanh toan", {
                threadId: message.threadId,
                threadType: message.type,
            });
            return;
        }

        const friendRequestCommand = parseFriendRequestCommand(messageText);
        if (friendRequestCommand) {
            const friendResult = await runWithInterimAck(runtime, message, async () => {
                return await handleFriendRequestCommand(runtime, message, friendRequestCommand);
            });
            const replyText = friendResult.result;
            ackSent = friendResult.ackSent;
            appendThreadTurn(runtime, threadKey, {
                role: "user",
                content: messageText,
                createdAt: new Date().toISOString(),
                senderId: message.data.uidFrom,
                senderName: message.data.dName || undefined,
            });
            appendThreadTurn(runtime, threadKey, {
                role: "assistant",
                content: replyText,
                createdAt: new Date().toISOString(),
            });
            const snapshotContext = resolveSnapshotContext(runtime, message, getThreadHistory(runtime, threadKey));
            persistThreadMemory(runtime, message);
            updateUserMemory(runtime, message, messageText, replyText, snapshotContext);
            runtime.processedMessages += 1;
            writeBotLog(runtime, "info", "message_processed", "Da xu ly lenh ket ban bang UID", {
                threadId: message.threadId,
                threadType: message.type,
                meta: {
                    targetUserId: friendRequestCommand.userId,
                },
            });
            return;
        }

        const replyResult = await runWithInterimAck(runtime, message, async () => {
            const reply = await buildReply(runtime, message);
            await sendReply(runtime.api, message, reply.text, reply.qrAttachment);
            return reply;
        });
        const reply = replyResult.result;
        ackSent = replyResult.ackSent;
        appendThreadTurn(runtime, threadKey, {
            role: "user",
            content: messageText,
            createdAt: new Date().toISOString(),
            senderId: message.data.uidFrom,
            senderName: message.data.dName || undefined,
        });
        appendThreadTurn(runtime, threadKey, {
            role: "assistant",
            content: reply.text,
            createdAt: new Date().toISOString(),
        });
        const snapshotContext = resolveSnapshotContext(runtime, message, getThreadHistory(runtime, threadKey));
        persistThreadMemory(runtime, message);
        updateUserMemory(runtime, message, messageText, reply.text, snapshotContext);
        writeBotLog(runtime, "info", "reply_sent", "Da gui phan hoi", {
            threadId: message.threadId,
            threadType: message.type,
            meta: {
                inputPreview: preview(messageText),
                replyPreview: preview(reply.text),
                hasQrAttachment: !!reply.qrAttachment,
            },
        });

        runtime.processedMessages += 1;
        runtime.lastReplyAt = new Date().toISOString();
        runtime.lastError = undefined;
    } catch (error) {
        runtime.lastError = error instanceof Error ? error.message : String(error);
        if (ackSent) {
            await sendReply(
                runtime.api,
                message,
                "Minh da nhan yeu cau nhung xu ly chua xong vi gap loi. Ban thu lai giup minh nhe.",
            ).catch(() => {
                // ignore secondary failure while reporting error
            });
        }
        writeBotLog(runtime, "error", "message_failed", runtime.lastError, {
            threadId: message.threadId,
            threadType: message.type,
            meta: {
                inputPreview: preview(messageText),
            },
        });
    } finally {
        runtime.pendingThreads.delete(threadKey);
    }
}

export function getBotStatus(accountId?: string):
    | Record<string, Omit<BotRuntime, "api" | "handler" | "pendingThreads" | "consumerId" | "threadHistory" | "threadSummaries"> & { mcpConnected: boolean; toolCount: number }>
    | (Omit<BotRuntime, "api" | "handler" | "pendingThreads" | "consumerId" | "threadHistory" | "threadSummaries"> & { mcpConnected: boolean; toolCount: number })
    | null {
    const mcpStatus = getMcpStatus();
    const payosStatus = getPayosMcpStatus();

    const serialize = (runtime: BotRuntime) => ({
        accountId: runtime.accountId,
        startedAt: runtime.startedAt,
        startedBy: runtime.startedBy,
        running: runtime.running,
        processedMessages: runtime.processedMessages,
        lastMessageAt: runtime.lastMessageAt,
        lastReplyAt: runtime.lastReplyAt,
        lastError: runtime.lastError,
        lastInputPreview: runtime.lastInputPreview,
        mcpConnected: !!mcpStatus[runtime.accountId] || payosStatus.connected,
        toolCount: (mcpStatus[runtime.accountId]?.toolCount ?? 0) + payosStatus.toolCount,
    });

    if (accountId) {
        const runtime = botRuntimes.get(accountId);
        return runtime ? serialize(runtime) : null;
    }

    return Object.fromEntries(Array.from(botRuntimes.entries()).map(([id, runtime]) => [id, serialize(runtime)]));
}

export async function startBot(accountId: string): Promise<ReturnType<typeof getBotStatus>> {
    const existing = botRuntimes.get(accountId);
    if (existing) return getBotStatus(accountId);

    const session = getSession(accountId);
    if (!session) throw new Error(`Account "${accountId}" not found`);

    try {
        await connectMcp(accountId);
    } catch (error) {
        console.warn(`[bot] Zalo MCP connect failed for "${accountId}": ${error instanceof Error ? error.message : String(error)}`);
    }

    try {
        await connectPayosMcp();
    } catch (error) {
        console.warn(`[bot] PayOS MCP connect failed: ${error instanceof Error ? error.message : String(error)}`);
    }

    const runtime: BotRuntime = {
        accountId,
        api: session.api,
        consumerId: `bot:${accountId}`,
        startedAt: new Date().toISOString(),
        startedBy: "ui",
        running: true,
        pendingThreads: new Set<string>(),
        processedMessages: 0,
        threadHistory: new Map<string, ConversationTurn[]>(),
        threadSummaries: new Map<string, string[]>(),
        handler: (message) => {
            void processIncomingMessage(runtime, message);
        },
    };

    session.api.listener.on("message", runtime.handler);
    retainListener(accountId, session.api, runtime.consumerId);
    botRuntimes.set(accountId, runtime);
    writeBotLog(runtime, "info", "bot_started", "Da bat bot", {
        meta: {
            startedBy: runtime.startedBy,
        },
    });
    return getBotStatus(accountId);
}

export async function stopBot(accountId: string): Promise<ReturnType<typeof getBotStatus>> {
    const runtime = botRuntimes.get(accountId);
    if (!runtime) return null;

    runtime.running = false;
    runtime.api.listener.off("message", runtime.handler);
    releaseListener(accountId, runtime.api, runtime.consumerId);
    botRuntimes.delete(accountId);
    writeBotLog(runtime, "warn", "bot_stopped", "Da dung bot");
    return null;
}
