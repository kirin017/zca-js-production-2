import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getDataDir } from "./store.ts";
import { getRuntimeMode, getSupabaseConfigStatus } from "./deployment.ts";
import { getAuditStatus } from "./audit.ts";

export type HealthCheck = {
    ok: boolean;
    message?: string;
};

function checkDataDirectory(): HealthCheck {
    if (getRuntimeMode() === "serverless") {
        return {
            ok: true,
            message: "Skipped in serverless runtime; durable state must use Supabase.",
        };
    }

    const dataDir = getDataDir();
    try {
        mkdirSync(dataDir, { recursive: true });
        const probe = join(dataDir, ".healthcheck");
        writeFileSync(probe, "ok");
        rmSync(probe, { force: true });
        return { ok: existsSync(dataDir) };
    } catch (error) {
        return { ok: false, message: error instanceof Error ? error.message : String(error) };
    }
}

function checkSupabase(): HealthCheck {
    const status = getSupabaseConfigStatus();
    if (status.ok) {
        const optional = [
            status.hasServiceRoleKey ? "service role present" : "service role missing",
            status.hasDatabaseUrl ? "database URL present" : "database URL missing",
        ].join("; ");

        return {
            ok: true,
            message: `Supabase API config present; ${optional}.`,
        };
    }

    return {
        ok: false,
        message: `Missing Supabase env: ${status.missing.join(", ")}`,
    };
}

export function getHealthSummary() {
    const runtimeMode = getRuntimeMode();
    const checks = {
        dataDirWritable: checkDataDirectory(),
        auditLogWritable: getAuditStatus(),
    };

    return {
        ok: Object.values(checks).every((check) => check.ok),
        runtimeMode,
        checks,
    };
}

export function getReadinessSummary() {
    const runtimeMode = getRuntimeMode();
    const checks: Record<string, HealthCheck> = {
        dataDirWritable: checkDataDirectory(),
        auditLogWritable: getAuditStatus(),
    };

    if (runtimeMode === "serverless") {
        checks.supabase = checkSupabase();
    }

    return {
        ready: Object.values(checks).every((check) => check.ok),
        runtimeMode,
        checks,
    };
}
