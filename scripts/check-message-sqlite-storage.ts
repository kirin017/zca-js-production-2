import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const { closeMessageDb, getMessageDbPath } = await import("../server/src/message-db.ts");
const { loadMessageSyncRuns } = await import("../server/src/store.ts");

loadMessageSyncRuns(undefined, 1);
closeMessageDb();

const dbPath = getMessageDbPath();
assert.equal(existsSync(dbPath), true);

const db = new DatabaseSync(dbPath);
try {
    const journal = db.prepare("PRAGMA journal_mode").get() as { journal_mode?: string };
    const messages = db.prepare("SELECT COUNT(*) AS count FROM messages").get() as { count?: number };
    const syncRuns = db.prepare("SELECT COUNT(*) AS count FROM message_sync_runs").get() as { count?: number };
    const threadStates = db.prepare("SELECT COUNT(*) AS count FROM message_thread_states").get() as { count?: number };

    assert.equal(journal.journal_mode, "wal");
    console.log(JSON.stringify({
        ok: true,
        path: dbPath,
        journal_mode: journal.journal_mode,
        messages: Number(messages.count ?? 0),
        sync_runs: Number(syncRuns.count ?? 0),
        thread_states: Number(threadStates.count ?? 0),
    }, null, 2));
} finally {
    db.close();
}
