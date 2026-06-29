import { strict as assert } from "node:assert";
import { existsSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

process.env.DATA_DIR = mkdtempSync(join(tmpdir(), "zca-observability-"));

const { getAuditFile, loadAuditEvents, recordAudit } = await import("../server/src/audit.ts");
const { getHealthSummary, getReadinessSummary } = await import("../server/src/health.ts");

recordAudit({
    requestId: "test-request",
    method: "POST",
    path: "/api/account/sendMessage",
    status: 200,
    durationMs: 12,
    accountId: "account",
});

const auditFile = getAuditFile();
assert.equal(existsSync(auditFile), true, "audit log should be created");

const event = loadAuditEvents(1)[0];
assert.ok(event, "audit event should be persisted");
assert.equal(event.requestId, "test-request");
assert.equal(event.method, "POST");
assert.equal(event.status, 200);
assert.equal("body" in event, false, "audit log must not persist request body");

const health = getHealthSummary();
assert.equal(health.ok, true);

const readiness = getReadinessSummary();
assert.equal(readiness.ready, true, JSON.stringify(readiness));
assert.equal(readiness.checks.dataDirWritable.ok, true);

console.log("production observability checks passed");
