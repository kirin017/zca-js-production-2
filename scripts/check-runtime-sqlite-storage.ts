import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const dataDir = mkdtempSync(join(tmpdir(), "zca-runtime-sqlite-"));
process.env.DATA_DIR = dataDir;

const methodStatusFile = join(dataDir, "method-status.json");
const llmConfigFile = join(dataDir, "llm-config.json");
const llmUsageFile = join(dataDir, "llm-usage.json");
const datasetsFile = join(dataDir, "ui-tool-datasets.json");
const auditFile = join(dataDir, "audit.log");
const legacyMethodStatus = JSON.stringify({ sendMessage: { status: "ok" } }, null, 2);
const legacyLlmConfig = JSON.stringify({ provider: "openrouter", model: "legacy-model" }, null, 2);
const legacyLlmUsage = JSON.stringify({ records: [] }, null, 2);
const legacyDatasets = JSON.stringify([{
    id: "dataset_1",
    accountId: "acct_1",
    accountLabel: "Account 1",
    method: "phase1_actionQueue",
    title: "Legacy Dataset",
    createdAt: "2026-06-28T00:00:00.000Z",
    publishedAt: "2026-06-28T00:00:00.000Z",
    columns: ["uid"],
    rows: [{ uid: "1" }],
}], null, 2);

writeFileSync(methodStatusFile, legacyMethodStatus, "utf-8");
writeFileSync(llmConfigFile, legacyLlmConfig, "utf-8");
writeFileSync(llmUsageFile, legacyLlmUsage, "utf-8");
writeFileSync(datasetsFile, legacyDatasets, "utf-8");
writeFileSync(
    auditFile,
    `${JSON.stringify({
        requestId: "legacy_audit",
        method: "GET",
        path: "/legacy",
        status: 200,
        durationMs: 1,
        createdAt: "2026-06-28T00:00:00.000Z",
    })}\n`,
    "utf-8",
);

try {
    const store = await import("../server/src/store.ts");
    const llm = await import("../server/src/llm.ts");
    const audit = await import("../server/src/audit.ts");
    const datasetsRouter = (await import("../server/src/routes/tool-datasets.ts")).default;
    const { closeStoreDb } = await import("../server/src/store-db.ts");

    assert.deepEqual(store.loadMethodStatus(), { sendMessage: { status: "ok" } });
    store.saveMethodStatus({ sendMessage: { status: "failed", error: "boom" } });
    assert.equal(readFileSync(methodStatusFile, "utf-8"), legacyMethodStatus);

    assert.equal(llm.getLlmConfig().model, "legacy-model");
    llm.updateLlmConfig({ provider: "openai", model: "sqlite-model", apiKey: "test-key" });
    assert.equal(readFileSync(llmConfigFile, "utf-8"), legacyLlmConfig);
    llm.resetLlmUsage();
    assert.equal(readFileSync(llmUsageFile, "utf-8"), legacyLlmUsage);

    const listResponse = await datasetsRouter.request("http://localhost/");
    assert.equal(listResponse.status, 200);
    assert.equal((await listResponse.json()).data[0].title, "Legacy Dataset");
    const createResponse = await datasetsRouter.request("http://localhost/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
            accountId: "acct_1",
            accountLabel: "Account 1",
            method: "phase1_actionQueue",
            title: "SQLite Dataset",
            createdAt: "2026-06-28T01:00:00.000Z",
            columns: ["uid"],
            rows: [{ uid: "2" }],
        }),
    });
    assert.equal(createResponse.status, 200);
    assert.equal(readFileSync(datasetsFile, "utf-8"), legacyDatasets);

    audit.recordAudit({
        requestId: "audit_1",
        method: "POST",
        path: "/phase1/action-queue",
        status: 200,
        durationMs: 4,
        accountId: "acct_1",
    });
    assert.equal(readFileSync(auditFile, "utf-8").includes("legacy_audit"), true);

    const dbPath = join(dataDir, "store.sqlite");
    assert.equal(existsSync(dbPath), true);
    const db = new DatabaseSync(dbPath);
    try {
        const documents = db.prepare(`
            SELECT key, json_type(value_json) AS json_type
            FROM store_documents
            ORDER BY key
        `).all() as Array<{ key: string; json_type: string }>;
        const documentKeys = new Set(documents.map((row) => row.key));
        assert.equal(documentKeys.has("methodStatus"), true);
        assert.equal(documentKeys.has("llmConfig"), true);
        assert.equal(documentKeys.has("llmUsage"), true);
        assert.equal(documentKeys.has("toolDatasets"), true);

        const auditCount = db.prepare("SELECT COUNT(*) AS count FROM audit_events").get() as { count: number };
        assert.equal(Number(auditCount.count), 2);
        assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
        console.log(JSON.stringify({ ok: true, path: dbPath, documents, audit_events: auditCount.count }, null, 2));
    } finally {
        db.close();
        closeStoreDb();
    }
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
