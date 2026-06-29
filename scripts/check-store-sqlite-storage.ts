import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const dataDir = mkdtempSync(join(tmpdir(), "zca-store-sqlite-"));
process.env.DATA_DIR = dataDir;

const legacyStore = {
    sessions: [{
        accountId: "acct_1",
        imei: "imei",
        userAgent: "agent",
        cookie: [{ name: "z", value: "1" }],
        displayName: "Legacy Account",
        loginAt: "2026-06-28T00:00:00.000Z",
    }],
    proxies: [{
        id: "proxy_1",
        label: "Proxy 1",
        url: "http://proxy.local:8000",
        addedAt: "2026-06-28T00:00:00.000Z",
    }],
    actionQueue: [{
        action_id: "act_1",
        type: "send_message",
        account_id: "acct_1",
        target_type: "user",
        target_id: "uid_1",
        status: "queued",
        created_at: "2026-06-28T00:00:00.000Z",
        updated_at: "2026-06-28T00:00:00.000Z",
    }],
    groupMembers: [{
        group_id: "group_1",
        zalo_uid: "uid_1",
        name: "Member 1",
        stage: "new_lead",
        tags: ["legacy"],
        created_at: "2026-06-28T00:00:00.000Z",
        updated_at: "2026-06-28T00:00:00.000Z",
    }],
};

const legacyFile = join(dataDir, "store.json");
const legacyBefore = JSON.stringify(legacyStore, null, 2);
writeFileSync(legacyFile, legacyBefore, "utf-8");

try {
    const store = await import("../server/src/store.ts");
    const { closeStoreDb } = await import("../server/src/store-db.ts");

    assert.equal(store.loadSessions().length, 1);
    assert.equal(store.loadSessions()[0]?.displayName, "Legacy Account");
    assert.equal(store.loadProxies().length, 1);
    assert.equal(store.loadActionQueue().length, 1);
    assert.equal(store.loadGroupMembers().length, 1);

    store.saveSession({
        ...store.loadSessions()[0]!,
        displayName: "Updated Account",
    });

    const storeDbPath = join(dataDir, "store.sqlite");
    assert.equal(existsSync(storeDbPath), true, "store.sqlite should be created for StoreData persistence");
    assert.equal(readFileSync(legacyFile, "utf-8"), legacyBefore, "legacy store.json should not be rewritten");

    store.invalidateCache();
    assert.equal(store.loadSessions()[0]?.displayName, "Updated Account");
    assert.equal(store.loadProxies()[0]?.label, "Proxy 1");

    const db = new DatabaseSync(storeDbPath);
    try {
        const collections = db.prepare(`
            SELECT collection, json_array_length(value_json) AS item_count
            FROM store_collections
            ORDER BY collection
        `).all() as Array<{ collection: string; item_count: number }>;
        const byCollection = new Map(collections.map((row) => [row.collection, row.item_count]));

        assert.equal(byCollection.get("sessions"), 1);
        assert.equal(byCollection.get("proxies"), 1);
        assert.equal(byCollection.get("actionQueue"), 1);
        assert.equal(byCollection.get("groupMembers"), 1);
        assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");

        console.log(JSON.stringify({
            ok: true,
            path: storeDbPath,
            collections,
        }, null, 2));
    } finally {
        db.close();
        closeStoreDb();
    }
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
