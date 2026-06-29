import "./env.ts";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { readJsonFile } from "./json-file.ts";

type DbRow = Record<string, unknown>;
type StoreObject = Record<string, unknown>;
type SqliteRunResult = { changes: number | bigint; lastInsertRowid: number | bigint };

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR ?? join(__dirname, "..", "data");
const STORE_DB_FILE = join(DATA_DIR, "store.sqlite");

let db: DatabaseSync | null = null;

export function getStoreDbPath(): string {
    return STORE_DB_FILE;
}

export function closeStoreDb(): void {
    db?.close();
    db = null;
}

function getDb(): DatabaseSync {
    if (db) return db;
    mkdirSync(DATA_DIR, { recursive: true });
    db = new DatabaseSync(STORE_DB_FILE);
    initializeStoreDb(db);
    return db;
}

function initializeStoreDb(database: DatabaseSync): void {
    database.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA synchronous = NORMAL;
        PRAGMA busy_timeout = 5000;

        CREATE TABLE IF NOT EXISTS store_meta (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS store_collections (
            collection TEXT PRIMARY KEY,
            value_json TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS store_documents (
            key TEXT PRIMARY KEY,
            value_json TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS audit_events (
            audit_id INTEGER PRIMARY KEY AUTOINCREMENT,
            value_json TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_audit_events_created
            ON audit_events (created_at DESC);
    `);
}

function stringifyJson(value: unknown): string {
    return JSON.stringify(value, (_, nestedValue) =>
        typeof nestedValue === "bigint" ? nestedValue.toString() : nestedValue
    );
}

function parseJson(value: unknown): unknown {
    if (typeof value !== "string") return undefined;
    return JSON.parse(value);
}

function collectionRows(database: DatabaseSync): DbRow[] {
    return database.prepare(`
        SELECT collection, value_json
        FROM store_collections
        ORDER BY collection
    `).all() as DbRow[];
}

function rowsToStoreObject(rows: DbRow[]): StoreObject {
    const raw: StoreObject = {};
    for (const row of rows) {
        if (typeof row.collection !== "string") continue;
        raw[row.collection] = parseJson(row.value_json);
    }
    return raw;
}

function runTransaction<T>(database: DatabaseSync, operation: () => T): T {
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

function setMetaValue(database: DatabaseSync, key: string, value: string): void {
    database.prepare(`
        INSERT INTO store_meta (key, value, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `).run(key, value, new Date().toISOString()) as SqliteRunResult;
}

function metaValue(database: DatabaseSync, key: string): string | undefined {
    const row = database.prepare("SELECT value FROM store_meta WHERE key = ?").get(key) as DbRow | undefined;
    return typeof row?.value === "string" ? row.value : undefined;
}

function writeStoreDataWithDb(database: DatabaseSync, data: StoreObject): void {
    const entries = Object.entries(data);
    runTransaction(database, () => {
        if (entries.length) {
            const placeholders = entries.map(() => "?").join(", ");
            database.prepare(`DELETE FROM store_collections WHERE collection NOT IN (${placeholders})`)
                .run(...entries.map(([collection]) => collection)) as SqliteRunResult;
        } else {
            database.prepare("DELETE FROM store_collections").run() as SqliteRunResult;
        }

        const upsert = database.prepare(`
            INSERT INTO store_collections (collection, value_json, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(collection) DO UPDATE SET
                value_json = excluded.value_json,
                updated_at = excluded.updated_at
        `);
        const now = new Date().toISOString();
        for (const [collection, value] of entries) {
            upsert.run(collection, stringifyJson(value), now) as SqliteRunResult;
        }
    });
}

export function writeStoreDataToSqlite(data: StoreObject): void {
    writeStoreDataWithDb(getDb(), data);
}

export function readStoreDataFromSqlite<T extends StoreObject>(
    emptyData: T,
    normalize: (raw: unknown) => T,
    legacyJsonFile: string,
): T {
    const database = getDb();
    const rows = collectionRows(database);
    if (rows.length) return normalize(rowsToStoreObject(rows));

    const legacyData = existsSync(legacyJsonFile)
        ? normalize(readJsonFile(legacyJsonFile, emptyData))
        : emptyData;
    writeStoreDataWithDb(database, legacyData);
    setMetaValue(database, "legacy_json_migrated", existsSync(legacyJsonFile) ? "1" : "0");
    return normalize(legacyData);
}

export function getStoreSqliteStatus() {
    const database = getDb();
    const collections = database.prepare(`
        SELECT collection, json_array_length(value_json) AS item_count, updated_at
        FROM store_collections
        ORDER BY collection
    `).all() as Array<{ collection: string; item_count: number | null; updated_at: string }>;

    return {
        path: STORE_DB_FILE,
        collections,
    };
}

export function readStoreDocumentFromSqlite<T>(
    key: string,
    fallback: T,
    legacyJsonFile?: string,
    normalize?: (raw: unknown) => T,
): T {
    const database = getDb();
    const row = database.prepare("SELECT value_json FROM store_documents WHERE key = ?").get(key) as DbRow | undefined;
    if (row) {
        const parsed = parseJson(row.value_json);
        return normalize ? normalize(parsed) : parsed as T;
    }

    const legacyData = legacyJsonFile && existsSync(legacyJsonFile)
        ? readJsonFile(legacyJsonFile, fallback)
        : fallback;
    const normalized = normalize ? normalize(legacyData) : legacyData;
    writeStoreDocumentToSqlite(key, normalized);
    setMetaValue(database, `legacy_document_${key}_migrated`, legacyJsonFile && existsSync(legacyJsonFile) ? "1" : "0");
    return normalized;
}

export function writeStoreDocumentToSqlite(key: string, value: unknown): void {
    getDb().prepare(`
        INSERT INTO store_documents (key, value_json, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET
            value_json = excluded.value_json,
            updated_at = excluded.updated_at
    `).run(key, stringifyJson(value), new Date().toISOString()) as SqliteRunResult;
}

export function appendAuditEventToSqlite(event: Record<string, unknown>): void {
    const createdAt = typeof event.createdAt === "string" ? event.createdAt : new Date().toISOString();
    getDb().prepare(`
        INSERT INTO audit_events (value_json, created_at)
        VALUES (?, ?)
    `).run(stringifyJson({ ...event, createdAt }), createdAt) as SqliteRunResult;
}

export function readAuditEventsFromSqlite(limit: number = 100): Array<Record<string, unknown>> {
    const normalizedLimit = Math.max(1, Math.min(1000, Math.floor(limit)));
    const rows = getDb().prepare(`
        SELECT value_json
        FROM audit_events
        ORDER BY created_at DESC, audit_id DESC
        LIMIT ?
    `).all(normalizedLimit) as DbRow[];

    return rows
        .map((row) => parseJson(row.value_json))
        .filter((event): event is Record<string, unknown> =>
            !!event && typeof event === "object" && !Array.isArray(event)
        );
}

export function migrateLegacyAuditLogToSqlite(legacyAuditFile: string): void {
    const database = getDb();
    const metaKey = "legacy_audit_log_migrated";
    if (metaValue(database, metaKey) === "1") return;

    if (!existsSync(legacyAuditFile)) {
        setMetaValue(database, metaKey, "0");
        return;
    }

    const lines = readFileSync(legacyAuditFile, "utf-8")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    runTransaction(database, () => {
        const insert = database.prepare(`
            INSERT INTO audit_events (value_json, created_at)
            VALUES (?, ?)
        `);
        for (const line of lines) {
            try {
                const parsed = JSON.parse(line) as unknown;
                if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) continue;
                const event = parsed as Record<string, unknown>;
                const createdAt = typeof event.createdAt === "string" ? event.createdAt : new Date().toISOString();
                insert.run(stringifyJson({ ...event, createdAt }), createdAt) as SqliteRunResult;
            } catch {
                // Ignore malformed legacy audit lines; future audit writes are structured.
            }
        }
        setMetaValue(database, metaKey, "1");
    });
}
