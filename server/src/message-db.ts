import "./env.ts";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import type {
    StoredMessageConversationFilters,
    StoredMessageConversationSummary,
    StoredMessageDirection,
    StoredMessageFilters,
    StoredMessageListResult,
    StoredMessageStats,
    StoredMessageSyncRun,
    StoredMessageThreadState,
    StoredMessageThreadType,
    StoredMessageUpsertResult,
    StoredSyncedMessage,
} from "./store.ts";

type DbRow = Record<string, unknown>;
type SqliteRunResult = { changes: number | bigint; lastInsertRowid: number | bigint };
type MessageSortMode = "default" | "time";
type LegacyMessageStore = {
    messages: StoredSyncedMessage[];
    messageSyncRuns: StoredMessageSyncRun[];
    messageThreadStates: StoredMessageThreadState[];
};
type SqliteConversationSummary = Omit<StoredMessageConversationSummary, "thread_label" | "thread_avatar"> & {
    latest_inbound_message?: StoredSyncedMessage;
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR ?? join(__dirname, "..", "data");
const MESSAGE_DB_FILE = join(DATA_DIR, "messages.sqlite");
const MAX_SYNCED_MESSAGES_PER_ACCOUNT = 20000;
const MAX_MESSAGE_SYNC_RUNS_PER_ACCOUNT = 300;

let db: DatabaseSync | null = null;

export function getMessageDbPath(): string {
    return MESSAGE_DB_FILE;
}

export function closeMessageDb(): void {
    db?.close();
    db = null;
}

function getDb(): DatabaseSync {
    if (db) return db;
    mkdirSync(DATA_DIR, { recursive: true });
    db = new DatabaseSync(MESSAGE_DB_FILE);
    initializeMessageDb(db);
    return db;
}

function initializeMessageDb(database: DatabaseSync): void {
    database.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA synchronous = NORMAL;
        PRAGMA busy_timeout = 5000;

        CREATE TABLE IF NOT EXISTS meta (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS messages (
            account_id TEXT NOT NULL,
            message_id TEXT NOT NULL,
            thread_id TEXT NOT NULL,
            thread_type TEXT NOT NULL,
            direction TEXT NOT NULL,
            sender_id TEXT,
            sender_name TEXT,
            sender_avatar TEXT,
            message_text TEXT,
            message_type TEXT,
            status INTEGER,
            timestamp INTEGER,
            sent_at TEXT,
            synced_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            action_id TEXT,
            msg_id TEXT,
            cli_msg_id TEXT,
            real_msg_id TEXT,
            content_kind TEXT,
            attachments_json TEXT,
            quote_json TEXT,
            raw_json TEXT,
            hidden INTEGER,
            pinned INTEGER,
            tags_json TEXT,
            note TEXT,
            sort_value INTEGER NOT NULL,
            message_time TEXT NOT NULL,
            PRIMARY KEY (account_id, message_id)
        );

        CREATE INDEX IF NOT EXISTS idx_messages_account_sort
            ON messages (account_id, sort_value DESC);
        CREATE INDEX IF NOT EXISTS idx_messages_thread_sort
            ON messages (account_id, thread_type, thread_id, sort_value DESC);
        CREATE INDEX IF NOT EXISTS idx_messages_visible_sort
            ON messages (account_id, hidden, sort_value DESC);
        CREATE INDEX IF NOT EXISTS idx_messages_thread_visible
            ON messages (account_id, thread_type, thread_id, hidden);

        CREATE TABLE IF NOT EXISTS message_sync_runs (
            sync_id TEXT PRIMARY KEY,
            account_id TEXT NOT NULL,
            thread_id TEXT,
            thread_type TEXT,
            mode TEXT NOT NULL,
            status TEXT NOT NULL,
            requested_limit INTEGER NOT NULL,
            scanned_threads INTEGER NOT NULL,
            fetched INTEGER NOT NULL,
            inserted INTEGER NOT NULL,
            updated INTEGER NOT NULL,
            duplicates INTEGER NOT NULL,
            errors_json TEXT NOT NULL,
            started_at TEXT NOT NULL,
            finished_at TEXT,
            recent_counts_json TEXT,
            cursor_json TEXT
        );

        CREATE INDEX IF NOT EXISTS idx_message_sync_runs_account_started
            ON message_sync_runs (account_id, started_at DESC);

        CREATE TABLE IF NOT EXISTS message_thread_states (
            account_id TEXT NOT NULL,
            thread_id TEXT NOT NULL,
            thread_type TEXT NOT NULL,
            handled INTEGER NOT NULL,
            pinned INTEGER,
            tags_json TEXT,
            note TEXT,
            handled_at TEXT,
            handled_by TEXT,
            updated_at TEXT NOT NULL,
            PRIMARY KEY (account_id, thread_type, thread_id)
        );

        CREATE INDEX IF NOT EXISTS idx_message_thread_states_account
            ON message_thread_states (account_id, handled, updated_at DESC);
    `);
}

function normalizeMessageLimit(limit?: number): number {
    if (!limit || !Number.isFinite(limit)) return 100;
    return Math.max(1, Math.min(500, Math.floor(limit)));
}

function getMessageSortValue(message: StoredSyncedMessage): number {
    if (typeof message.timestamp === "number" && Number.isFinite(message.timestamp)) return message.timestamp;
    const sentAt = message.sent_at ? Date.parse(message.sent_at) : Number.NaN;
    if (Number.isFinite(sentAt)) return sentAt;
    const syncedAt = Date.parse(message.synced_at);
    return Number.isFinite(syncedAt) ? syncedAt : 0;
}

function getMessageTime(message: StoredSyncedMessage): string {
    return message.sent_at
        ?? (message.timestamp ? new Date(message.timestamp).toISOString() : undefined)
        ?? message.synced_at;
}

function comparableMessage(message: StoredSyncedMessage): string {
    const { synced_at, updated_at, hidden, pinned, tags, note, ...rest } = message;
    void synced_at;
    void updated_at;
    void hidden;
    void pinned;
    void tags;
    void note;
    return JSON.stringify(rest);
}

function jsonText(value: unknown): string | null {
    return value === undefined ? null : JSON.stringify(value);
}

function parseJson<T>(value: unknown): T | undefined {
    if (typeof value !== "string" || !value) return undefined;
    try {
        return JSON.parse(value) as T;
    } catch {
        return undefined;
    }
}

function asString(value: unknown, fallback: string = ""): string {
    return value === undefined || value === null ? fallback : String(value);
}

function asOptionalString(value: unknown): string | undefined {
    if (value === undefined || value === null) return undefined;
    const text = String(value);
    return text ? text : undefined;
}

function asNumber(value: unknown): number | undefined {
    if (value === undefined || value === null || value === "") return undefined;
    const number = Number(value);
    return Number.isFinite(number) ? number : undefined;
}

function asBoolean(value: unknown): boolean | undefined {
    if (value === undefined || value === null) return undefined;
    return Number(value) === 1;
}

function rowToMessage(row: DbRow): StoredSyncedMessage {
    return {
        message_id: asString(row.message_id),
        account_id: asString(row.account_id),
        thread_id: asString(row.thread_id),
        thread_type: asString(row.thread_type) as StoredMessageThreadType,
        direction: asString(row.direction) as StoredMessageDirection,
        sender_id: asOptionalString(row.sender_id),
        sender_name: asOptionalString(row.sender_name),
        sender_avatar: asOptionalString(row.sender_avatar),
        message_text: asOptionalString(row.message_text),
        message_type: asOptionalString(row.message_type),
        status: asNumber(row.status),
        timestamp: asNumber(row.timestamp),
        sent_at: asOptionalString(row.sent_at),
        synced_at: asString(row.synced_at),
        updated_at: asString(row.updated_at),
        action_id: asOptionalString(row.action_id),
        msg_id: asOptionalString(row.msg_id),
        cli_msg_id: asOptionalString(row.cli_msg_id),
        real_msg_id: asOptionalString(row.real_msg_id),
        content_kind: asOptionalString(row.content_kind),
        attachments: parseJson<unknown[]>(row.attachments_json),
        quote: parseJson<unknown>(row.quote_json),
        raw: parseJson<unknown>(row.raw_json),
        hidden: asBoolean(row.hidden),
        pinned: asBoolean(row.pinned),
        tags: parseJson<string[]>(row.tags_json),
        note: asOptionalString(row.note),
    };
}

function messageParams(message: StoredSyncedMessage): unknown[] {
    return [
        message.account_id,
        message.message_id,
        message.thread_id,
        message.thread_type,
        message.direction,
        message.sender_id ?? null,
        message.sender_name ?? null,
        message.sender_avatar ?? null,
        message.message_text ?? null,
        message.message_type ?? null,
        message.status ?? null,
        message.timestamp ?? null,
        message.sent_at ?? null,
        message.synced_at,
        message.updated_at,
        message.action_id ?? null,
        message.msg_id ?? null,
        message.cli_msg_id ?? null,
        message.real_msg_id ?? null,
        message.content_kind ?? null,
        jsonText(message.attachments),
        jsonText(message.quote),
        jsonText(message.raw),
        message.hidden === undefined ? null : message.hidden ? 1 : 0,
        message.pinned === undefined ? null : message.pinned ? 1 : 0,
        jsonText(message.tags),
        message.note ?? null,
        getMessageSortValue(message),
        getMessageTime(message),
    ];
}

function runTransaction<T>(operation: () => T): T {
    const database = getDb();
    database.exec("BEGIN IMMEDIATE");
    try {
        const result = operation();
        database.exec("COMMIT");
        return result;
    } catch (error) {
        database.exec("ROLLBACK");
        throw error;
    }
}

function trimMessagesForAccount(accountId: string): void {
    getDb().prepare(`
        DELETE FROM messages
        WHERE rowid IN (
            SELECT rowid
            FROM messages
            WHERE account_id = ?
            ORDER BY sort_value DESC, updated_at DESC
            LIMIT -1 OFFSET ?
        )
    `).run(accountId, MAX_SYNCED_MESSAGES_PER_ACCOUNT) as SqliteRunResult;
}

export function saveSyncedMessagesToSqlite(messages: StoredSyncedMessage[]): StoredMessageUpsertResult {
    if (!messages.length) return { inserted: 0, updated: 0, duplicates: 0, items: [] };

    return runTransaction(() => {
        const database = getDb();
        const selectExisting = database.prepare(
            "SELECT * FROM messages WHERE account_id = ? AND message_id = ?",
        );
        const insertMessage = database.prepare(`
            INSERT INTO messages (
                account_id, message_id, thread_id, thread_type, direction,
                sender_id, sender_name, sender_avatar, message_text, message_type,
                status, timestamp, sent_at, synced_at, updated_at,
                action_id, msg_id, cli_msg_id, real_msg_id, content_kind,
                attachments_json, quote_json, raw_json, hidden, pinned,
                tags_json, note, sort_value, message_time
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        const updateMessage = database.prepare(`
            UPDATE messages
            SET thread_id = ?, thread_type = ?, direction = ?,
                sender_id = ?, sender_name = ?, sender_avatar = ?, message_text = ?, message_type = ?,
                status = ?, timestamp = ?, sent_at = ?, synced_at = ?, updated_at = ?,
                action_id = ?, msg_id = ?, cli_msg_id = ?, real_msg_id = ?, content_kind = ?,
                attachments_json = ?, quote_json = ?, raw_json = ?, hidden = ?, pinned = ?,
                tags_json = ?, note = ?, sort_value = ?, message_time = ?
            WHERE account_id = ? AND message_id = ?
        `);

        let inserted = 0;
        let updated = 0;
        let duplicates = 0;
        const saved: StoredSyncedMessage[] = [];
        const touchedAccounts = new Set<string>();

        for (const message of messages) {
            touchedAccounts.add(message.account_id);
            const existingRow = selectExisting.get(message.account_id, message.message_id) as DbRow | undefined;
            if (!existingRow) {
                insertMessage.run(...messageParams(message)) as SqliteRunResult;
                inserted += 1;
                saved.push(message);
                continue;
            }

            const existing = rowToMessage(existingRow);
            const merged: StoredSyncedMessage = {
                ...existing,
                ...message,
                hidden: existing.hidden,
                pinned: existing.pinned,
                tags: existing.tags,
                note: existing.note,
                updated_at: new Date().toISOString(),
            };

            if (comparableMessage(existing) === comparableMessage(merged)) {
                duplicates += 1;
            } else {
                updated += 1;
            }

            const params = messageParams(merged);
            updateMessage.run(...params.slice(2), merged.account_id, merged.message_id) as SqliteRunResult;
            saved.push(merged);
        }

        for (const accountId of touchedAccounts) {
            trimMessagesForAccount(accountId);
        }

        return { inserted, updated, duplicates, items: saved };
    });
}

function buildMessageWhere(filters: StoredMessageFilters): { where: string; params: unknown[] } {
    const clauses: string[] = [];
    const params: unknown[] = [];

    if (filters.accountId) {
        clauses.push("account_id = ?");
        params.push(filters.accountId);
    }
    if (!filters.includeHidden) clauses.push("COALESCE(hidden, 0) = 0");
    if (filters.threadId) {
        clauses.push("thread_id = ?");
        params.push(filters.threadId);
    }
    if (filters.threadType) {
        clauses.push("thread_type = ?");
        params.push(filters.threadType);
    }
    if (filters.direction) {
        clauses.push("direction = ?");
        params.push(filters.direction);
    }
    if (filters.pinned !== undefined) {
        clauses.push("COALESCE(pinned, 0) = ?");
        params.push(filters.pinned ? 1 : 0);
    }
    if (filters.from) {
        const from = Date.parse(filters.from);
        if (Number.isFinite(from)) {
            clauses.push("sort_value >= ?");
            params.push(from);
        }
    }
    if (filters.to) {
        const to = Date.parse(filters.to);
        if (Number.isFinite(to)) {
            clauses.push("sort_value <= ?");
            params.push(to);
        }
    }
    const query = filters.q?.trim().toLowerCase();
    if (query) {
        const like = `%${query}%`;
        clauses.push(`(
            LOWER(COALESCE(message_text, '')) LIKE ?
            OR LOWER(COALESCE(sender_name, '')) LIKE ?
            OR LOWER(COALESCE(sender_id, '')) LIKE ?
            OR LOWER(COALESCE(thread_id, '')) LIKE ?
            OR LOWER(COALESCE(message_type, '')) LIKE ?
            OR LOWER(COALESCE(note, '')) LIKE ?
            OR LOWER(COALESCE(tags_json, '')) LIKE ?
        )`);
        params.push(like, like, like, like, like, like, like);
    }

    return {
        where: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "",
        params,
    };
}

function loadMessagesWithSort(
    filters: StoredMessageFilters = {},
    sortMode: MessageSortMode = "default",
): StoredMessageListResult {
    const limit = normalizeMessageLimit(filters.limit);
    const offset = Math.max(0, Math.floor(filters.offset ?? 0));
    const { where, params } = buildMessageWhere(filters);
    const orderBy = sortMode === "time"
        ? "sort_value DESC, updated_at DESC"
        : "COALESCE(pinned, 0) DESC, sort_value DESC, updated_at DESC";

    const countRow = getDb().prepare(`SELECT COUNT(*) AS total FROM messages ${where}`).get(...params) as DbRow;
    const rows = getDb().prepare(`
        SELECT *
        FROM messages
        ${where}
        ORDER BY ${orderBy}
        LIMIT ? OFFSET ?
    `).all(...params, limit, offset) as DbRow[];

    return {
        items: rows.map(rowToMessage),
        total: Number(countRow.total ?? 0),
    };
}

export function loadMessagesFromSqlite(filters: StoredMessageFilters = {}): StoredMessageListResult {
    return loadMessagesWithSort(filters, "default");
}

export function loadRecentMessagesByTimeFromSqlite(filters: StoredMessageFilters = {}): StoredMessageListResult {
    return loadMessagesWithSort(filters, "time");
}

export function getStoredMessageFromSqlite(accountId: string, messageId: string): StoredSyncedMessage | undefined {
    const row = getDb()
        .prepare("SELECT * FROM messages WHERE account_id = ? AND message_id = ?")
        .get(accountId, messageId) as DbRow | undefined;
    return row ? rowToMessage(row) : undefined;
}

export function updateStoredMessageInSqlite(
    accountId: string,
    messageId: string,
    patch: Partial<Pick<StoredSyncedMessage, "hidden" | "pinned" | "tags" | "note">>,
): StoredSyncedMessage | undefined {
    const existing = getStoredMessageFromSqlite(accountId, messageId);
    if (!existing) return undefined;

    const next: StoredSyncedMessage = {
        ...existing,
        ...patch,
        updated_at: new Date().toISOString(),
    };
    const params = messageParams(next);
    getDb().prepare(`
        UPDATE messages
        SET thread_id = ?, thread_type = ?, direction = ?,
            sender_id = ?, sender_name = ?, sender_avatar = ?, message_text = ?, message_type = ?,
            status = ?, timestamp = ?, sent_at = ?, synced_at = ?, updated_at = ?,
            action_id = ?, msg_id = ?, cli_msg_id = ?, real_msg_id = ?, content_kind = ?,
            attachments_json = ?, quote_json = ?, raw_json = ?, hidden = ?, pinned = ?,
            tags_json = ?, note = ?, sort_value = ?, message_time = ?
        WHERE account_id = ? AND message_id = ?
    `).run(...params.slice(2), next.account_id, next.message_id) as SqliteRunResult;
    return next;
}

export function loadThreadLocalMsgIdMapFromSqlite(accountId: string): Record<string, string | number> {
    const rows = getDb().prepare(`
        SELECT thread_id, msg_id, real_msg_id, cli_msg_id, action_id
        FROM messages
        WHERE account_id = ?
            AND (
                msg_id IS NOT NULL
                OR real_msg_id IS NOT NULL
                OR cli_msg_id IS NOT NULL
                OR action_id IS NOT NULL
            )
        ORDER BY sort_value DESC, updated_at DESC
    `).all(accountId) as DbRow[];

    const result: Record<string, string | number> = {};
    for (const row of rows) {
        const threadId = asString(row.thread_id);
        if (!threadId || result[threadId] !== undefined) continue;
        const localMsgId = row.msg_id ?? row.real_msg_id ?? row.cli_msg_id ?? row.action_id;
        if (localMsgId !== undefined && localMsgId !== null && localMsgId !== "") {
            result[threadId] = localMsgId as string | number;
        }
    }
    return result;
}

function syncRunParams(run: StoredMessageSyncRun): unknown[] {
    return [
        run.sync_id,
        run.account_id,
        run.thread_id ?? null,
        run.thread_type ?? null,
        run.mode,
        run.status,
        run.requested_limit,
        run.scanned_threads,
        run.fetched,
        run.inserted,
        run.updated,
        run.duplicates,
        jsonText(run.errors) ?? "[]",
        run.started_at,
        run.finished_at ?? null,
        jsonText(run.recent_counts),
        jsonText(run.cursor),
    ];
}

function rowToSyncRun(row: DbRow): StoredMessageSyncRun {
    return {
        sync_id: asString(row.sync_id),
        account_id: asString(row.account_id),
        thread_id: asOptionalString(row.thread_id),
        thread_type: asOptionalString(row.thread_type) as StoredMessageThreadType | undefined,
        mode: asString(row.mode) as StoredMessageSyncRun["mode"],
        status: asString(row.status) as StoredMessageSyncRun["status"],
        requested_limit: Number(row.requested_limit ?? 0),
        scanned_threads: Number(row.scanned_threads ?? 0),
        fetched: Number(row.fetched ?? 0),
        inserted: Number(row.inserted ?? 0),
        updated: Number(row.updated ?? 0),
        duplicates: Number(row.duplicates ?? 0),
        errors: parseJson<StoredMessageSyncRun["errors"]>(row.errors_json) ?? [],
        started_at: asString(row.started_at),
        finished_at: asOptionalString(row.finished_at),
        recent_counts: parseJson<StoredMessageSyncRun["recent_counts"]>(row.recent_counts_json),
        cursor: parseJson<StoredMessageSyncRun["cursor"]>(row.cursor_json),
    };
}

export function saveMessageSyncRunToSqlite(run: StoredMessageSyncRun): StoredMessageSyncRun {
    getDb().prepare(`
        INSERT INTO message_sync_runs (
            sync_id, account_id, thread_id, thread_type, mode, status,
            requested_limit, scanned_threads, fetched, inserted, updated, duplicates,
            errors_json, started_at, finished_at, recent_counts_json, cursor_json
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(sync_id) DO UPDATE SET
            account_id = excluded.account_id,
            thread_id = excluded.thread_id,
            thread_type = excluded.thread_type,
            mode = excluded.mode,
            status = excluded.status,
            requested_limit = excluded.requested_limit,
            scanned_threads = excluded.scanned_threads,
            fetched = excluded.fetched,
            inserted = excluded.inserted,
            updated = excluded.updated,
            duplicates = excluded.duplicates,
            errors_json = excluded.errors_json,
            started_at = excluded.started_at,
            finished_at = excluded.finished_at,
            recent_counts_json = excluded.recent_counts_json,
            cursor_json = excluded.cursor_json
    `).run(...syncRunParams(run)) as SqliteRunResult;

    getDb().prepare(`
        DELETE FROM message_sync_runs
        WHERE rowid IN (
            SELECT rowid
            FROM message_sync_runs
            WHERE account_id = ?
            ORDER BY started_at DESC
            LIMIT -1 OFFSET ?
        )
    `).run(run.account_id, MAX_MESSAGE_SYNC_RUNS_PER_ACCOUNT) as SqliteRunResult;

    return run;
}

export function loadMessageSyncRunsFromSqlite(accountId?: string, limit: number = 50): StoredMessageSyncRun[] {
    const normalizedLimit = Math.max(1, Math.min(300, Math.floor(limit)));
    const rows = accountId
        ? getDb()
            .prepare("SELECT * FROM message_sync_runs WHERE account_id = ? ORDER BY started_at DESC LIMIT ?")
            .all(accountId, normalizedLimit) as DbRow[]
        : getDb()
            .prepare("SELECT * FROM message_sync_runs ORDER BY started_at DESC LIMIT ?")
            .all(normalizedLimit) as DbRow[];
    return rows.map(rowToSyncRun);
}

function rowToThreadState(row: DbRow): StoredMessageThreadState {
    return {
        account_id: asString(row.account_id),
        thread_id: asString(row.thread_id),
        thread_type: asString(row.thread_type) as StoredMessageThreadType,
        handled: Number(row.handled ?? 0) === 1,
        pinned: asBoolean(row.pinned),
        tags: parseJson<string[]>(row.tags_json),
        note: asOptionalString(row.note),
        handled_at: asOptionalString(row.handled_at),
        handled_by: asOptionalString(row.handled_by),
        updated_at: asString(row.updated_at),
    };
}

export function getMessageThreadStateFromSqlite(
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
): StoredMessageThreadState | undefined {
    const row = getDb().prepare(`
        SELECT *
        FROM message_thread_states
        WHERE account_id = ? AND thread_type = ? AND thread_id = ?
    `).get(accountId, threadType, threadId) as DbRow | undefined;
    return row ? rowToThreadState(row) : undefined;
}

export function updateMessageThreadStateInSqlite(
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
    patch: Partial<Pick<StoredMessageThreadState, "handled" | "pinned" | "tags" | "note" | "handled_by">>,
): StoredMessageThreadState {
    const now = new Date().toISOString();
    const existing = getMessageThreadStateFromSqlite(accountId, threadType, threadId);
    const next: StoredMessageThreadState = {
        account_id: accountId,
        thread_id: threadId,
        thread_type: threadType,
        handled: patch.handled ?? existing?.handled ?? false,
        pinned: patch.pinned ?? existing?.pinned,
        tags: patch.tags ?? existing?.tags,
        note: patch.note ?? existing?.note,
        handled_by: patch.handled === false ? undefined : patch.handled_by ?? existing?.handled_by,
        handled_at: patch.handled === true ? now : patch.handled === false ? undefined : existing?.handled_at,
        updated_at: now,
    };

    getDb().prepare(`
        INSERT INTO message_thread_states (
            account_id, thread_id, thread_type, handled, pinned, tags_json, note, handled_at, handled_by, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(account_id, thread_type, thread_id) DO UPDATE SET
            handled = excluded.handled,
            pinned = excluded.pinned,
            tags_json = excluded.tags_json,
            note = excluded.note,
            handled_at = excluded.handled_at,
            handled_by = excluded.handled_by,
            updated_at = excluded.updated_at
    `).run(
        next.account_id,
        next.thread_id,
        next.thread_type,
        next.handled ? 1 : 0,
        next.pinned === undefined ? null : next.pinned ? 1 : 0,
        jsonText(next.tags),
        next.note ?? null,
        next.handled_at ?? null,
        next.handled_by ?? null,
        next.updated_at,
    ) as SqliteRunResult;

    return next;
}

export function getMessageStatsFromSqlite(accountId: string): StoredMessageStats {
    const row = getDb().prepare(`
        SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN COALESCE(hidden, 0) = 0 THEN 1 ELSE 0 END) AS visible,
            SUM(CASE WHEN COALESCE(hidden, 0) = 1 THEN 1 ELSE 0 END) AS hidden,
            SUM(CASE WHEN COALESCE(hidden, 0) = 0 AND COALESCE(pinned, 0) = 1 THEN 1 ELSE 0 END) AS pinned,
            COUNT(DISTINCT CASE WHEN COALESCE(hidden, 0) = 0 THEN thread_type || ':' || thread_id END) AS threads,
            COUNT(DISTINCT CASE WHEN COALESCE(hidden, 0) = 0 AND thread_type = 'group' THEN thread_id END) AS groups,
            COUNT(DISTINCT CASE WHEN COALESCE(hidden, 0) = 0 AND thread_type = 'user' THEN thread_id END) AS users,
            SUM(CASE WHEN COALESCE(hidden, 0) = 0 AND direction = 'inbound' THEN 1 ELSE 0 END) AS inbound,
            SUM(CASE WHEN COALESCE(hidden, 0) = 0 AND direction = 'outbound' THEN 1 ELSE 0 END) AS outbound
        FROM messages
        WHERE account_id = ?
    `).get(accountId) as DbRow;
    const lastMessage = getDb().prepare(`
        SELECT message_time
        FROM messages
        WHERE account_id = ? AND COALESCE(hidden, 0) = 0
        ORDER BY sort_value DESC, updated_at DESC
        LIMIT 1
    `).get(accountId) as DbRow | undefined;
    const lastSynced = getDb().prepare(`
        SELECT synced_at
        FROM messages
        WHERE account_id = ?
        ORDER BY synced_at DESC
        LIMIT 1
    `).get(accountId) as DbRow | undefined;
    const runs = loadMessageSyncRunsFromSqlite(accountId, MAX_MESSAGE_SYNC_RUNS_PER_ACCOUNT);

    return {
        total: Number(row.total ?? 0),
        visible: Number(row.visible ?? 0),
        hidden: Number(row.hidden ?? 0),
        pinned: Number(row.pinned ?? 0),
        threads: Number(row.threads ?? 0),
        groups: Number(row.groups ?? 0),
        users: Number(row.users ?? 0),
        inbound: Number(row.inbound ?? 0),
        outbound: Number(row.outbound ?? 0),
        lastMessageAt: asOptionalString(lastMessage?.message_time),
        lastSyncedAt: asOptionalString(lastSynced?.synced_at),
        lastRun: runs[0],
        lastError: runs.find((item) => item.status === "failed" || item.status === "partial"),
    };
}

function conversationBaseWhere(filters: StoredMessageConversationFilters): { where: string; params: unknown[] } {
    const clauses = ["COALESCE(m.hidden, 0) = 0"];
    const params: unknown[] = [];

    if (filters.accountId) {
        clauses.push("m.account_id = ?");
        params.push(filters.accountId);
    }
    if (filters.threadType) {
        clauses.push("m.thread_type = ?");
        params.push(filters.threadType);
    }

    return { where: `WHERE ${clauses.join(" AND ")}`, params };
}

function conversationStatusMatches(
    summary: SqliteConversationSummary,
    filters: StoredMessageConversationFilters,
): boolean {
    if (filters.status === "handled" && !summary.handled) return false;
    if (filters.status === "unhandled" && summary.unhandled_count === 0) return false;
    if (filters.pinned !== undefined && !!summary.pinned !== filters.pinned) return false;
    return true;
}

export function loadMessageConversationsFromSqlite(
    filters: StoredMessageConversationFilters = {},
): Omit<StoredMessageListResult, "items"> & { items: SqliteConversationSummary[] } {
    const { where, params } = conversationBaseWhere(filters);
    const groupedRows = getDb().prepare(`
        SELECT
            m.account_id,
            m.thread_type,
            m.thread_id,
            COUNT(*) AS message_count,
            SUM(CASE WHEN m.direction = 'inbound' THEN 1 ELSE 0 END) AS inbound_count,
            SUM(CASE WHEN m.direction = 'outbound' THEN 1 ELSE 0 END) AS outbound_count,
            SUM(
                CASE
                    WHEN m.direction != 'inbound' THEN 0
                    WHEN st.handled_at IS NOT NULL AND m.message_time > st.handled_at THEN 1
                    WHEN st.handled_at IS NULL AND COALESCE(st.handled, 0) = 0 THEN 1
                    ELSE 0
                END
            ) AS unhandled_count,
            MAX(m.sort_value) AS latest_sort_value,
            MAX(CASE WHEN m.direction = 'inbound' THEN m.sort_value END) AS latest_inbound_sort_value,
            MAX(CASE WHEN m.direction = 'outbound' THEN m.sort_value END) AS latest_outbound_sort_value,
            MAX(CASE WHEN m.direction = 'inbound' THEN m.message_time END) AS latest_inbound_at,
            MAX(CASE WHEN m.direction = 'outbound' THEN m.message_time END) AS latest_outbound_at,
            st.handled,
            st.pinned,
            st.tags_json,
            st.note
        FROM messages m
        LEFT JOIN message_thread_states st
            ON st.account_id = m.account_id
            AND st.thread_type = m.thread_type
            AND st.thread_id = m.thread_id
        ${where}
        GROUP BY m.account_id, m.thread_type, m.thread_id
    `).all(...params) as DbRow[];

    const summaries = groupedRows
        .map((row) => {
            const accountId = asString(row.account_id);
            const threadType = asString(row.thread_type) as StoredMessageThreadType;
            const threadId = asString(row.thread_id);
            const latestMessage = getDb().prepare(`
                SELECT *
                FROM messages
                WHERE account_id = ? AND thread_type = ? AND thread_id = ? AND COALESCE(hidden, 0) = 0
                ORDER BY sort_value DESC, updated_at DESC
                LIMIT 1
            `).get(accountId, threadType, threadId) as DbRow | undefined;
            const latestInbound = getDb().prepare(`
                SELECT *
                FROM messages
                WHERE account_id = ?
                    AND thread_type = ?
                    AND thread_id = ?
                    AND direction = 'inbound'
                    AND COALESCE(hidden, 0) = 0
                ORDER BY sort_value DESC, updated_at DESC
                LIMIT 1
            `).get(accountId, threadType, threadId) as DbRow | undefined;
            const unhandledCount = Number(row.unhandled_count ?? 0);
            const handled = Number(row.handled ?? 0) === 1 && unhandledCount === 0;

            return {
                account_id: accountId,
                thread_id: threadId,
                thread_type: threadType,
                thread_key: `${accountId}:${threadType}:${threadId}`,
                handled,
                pinned: asBoolean(row.pinned),
                tags: parseJson<string[]>(row.tags_json),
                note: asOptionalString(row.note),
                message_count: Number(row.message_count ?? 0),
                inbound_count: Number(row.inbound_count ?? 0),
                outbound_count: Number(row.outbound_count ?? 0),
                unhandled_count: unhandledCount,
                latest_message: latestMessage ? rowToMessage(latestMessage) : undefined,
                latest_inbound_message: latestInbound ? rowToMessage(latestInbound) : undefined,
                latest_message_at: latestMessage ? asOptionalString(latestMessage.message_time) : undefined,
                latest_inbound_at: asOptionalString(row.latest_inbound_at),
                latest_outbound_at: asOptionalString(row.latest_outbound_at),
            } satisfies SqliteConversationSummary;
        })
        .filter((summary) => conversationStatusMatches(summary, filters))
        .sort((left, right) => {
            if (!!left.pinned !== !!right.pinned) return left.pinned ? -1 : 1;
            return String(right.latest_message_at ?? "").localeCompare(String(left.latest_message_at ?? ""));
        });

    const offset = Math.max(0, Math.floor(filters.offset ?? 0));
    const limit = filters.limit === undefined ? undefined : normalizeMessageLimit(filters.limit);

    return {
        items: limit === undefined ? summaries.slice(offset) : summaries.slice(offset, offset + limit),
        total: summaries.length,
    };
}

function metaValue(key: string): string | undefined {
    const row = getDb().prepare("SELECT value FROM meta WHERE key = ?").get(key) as DbRow | undefined;
    return asOptionalString(row?.value);
}

function setMetaValue(key: string, value: string): void {
    getDb().prepare(`
        INSERT INTO meta (key, value, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `).run(key, value, new Date().toISOString()) as SqliteRunResult;
}

export function migrateLegacyMessageStoreToSqlite(legacy: LegacyMessageStore): void {
    if (metaValue("legacy_store_migrated") === "1") return;

    if (legacy.messages.length) saveSyncedMessagesToSqlite(legacy.messages);
    for (const run of legacy.messageSyncRuns) saveMessageSyncRunToSqlite(run);
    for (const state of legacy.messageThreadStates) {
        getDb().prepare(`
            INSERT INTO message_thread_states (
                account_id, thread_id, thread_type, handled, pinned, tags_json, note,
                handled_at, handled_by, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(account_id, thread_type, thread_id) DO UPDATE SET
                handled = excluded.handled,
                pinned = excluded.pinned,
                tags_json = excluded.tags_json,
                note = excluded.note,
                handled_at = excluded.handled_at,
                handled_by = excluded.handled_by,
                updated_at = excluded.updated_at
        `).run(
            state.account_id,
            state.thread_id,
            state.thread_type,
            state.handled ? 1 : 0,
            state.pinned === undefined ? null : state.pinned ? 1 : 0,
            jsonText(state.tags),
            state.note ?? null,
            state.handled_at ?? null,
            state.handled_by ?? null,
            state.updated_at,
        ) as SqliteRunResult;
    }
    setMetaValue("legacy_store_migrated", "1");
}
