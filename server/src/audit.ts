import "./env.ts";
import { appendFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR ?? join(__dirname, "..", "data");
const AUDIT_FILE = join(DATA_DIR, "audit.log");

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
        const dir = dirname(AUDIT_FILE);
        if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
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

    appendFileSync(
        AUDIT_FILE,
        `${JSON.stringify({
            ...event,
            createdAt: event.createdAt ?? new Date().toISOString(),
        })}\n`,
        "utf-8",
    );
}
