import "./env.ts";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
    appendAuditEventToSqlite,
    getStoreDbPath,
    migrateLegacyAuditLogToSqlite,
    readAuditEventsFromSqlite,
} from "./store-db.ts";

const AUDIT_FILE = getStoreDbPath();
const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR ?? join(__dirname, "..", "data");
const LEGACY_AUDIT_FILE = join(DATA_DIR, "audit.log");

function ensureAuditSqliteReady(): void {
    migrateLegacyAuditLogToSqlite(LEGACY_AUDIT_FILE);
}

export type AuditEvent = {
    requestId?: string;
    method: string;
    path: string;
    status: number;
    durationMs: number;
    accountId?: string;
    actor?: string;
    createdAt?: string;
};

export function getAuditFile(): string {
    return AUDIT_FILE;
}

export function getAuditStatus() {
    try {
        ensureAuditSqliteReady();
        return { ok: true, file: AUDIT_FILE };
    } catch (error) {
        return {
            ok: false,
            file: AUDIT_FILE,
            message: error instanceof Error ? error.message : String(error),
        };
    }
}

export function recordAudit(event: AuditEvent): void {
    const status = getAuditStatus();
    if (!status.ok) throw new Error(status.message);

    appendAuditEventToSqlite({
        ...event,
        createdAt: event.createdAt ?? new Date().toISOString(),
    });
}

export function loadAuditEvents(limit: number = 100): AuditEvent[] {
    ensureAuditSqliteReady();
    return readAuditEventsFromSqlite(limit).filter((event): event is AuditEvent =>
        typeof event.method === "string"
        && typeof event.path === "string"
        && typeof event.status === "number"
        && typeof event.durationMs === "number"
    );
}
