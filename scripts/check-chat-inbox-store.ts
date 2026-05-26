import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-chat-inbox-store-"));
process.env.DATA_DIR = dataDir;

try {
    const { loadMessageConversations, saveSyncedMessages, updateMessageThreadState } = await import("../server/src/store.ts");
    const accountId = "account-1";
    const threadId = "thread-1";
    const now = new Date(Date.now() - 60_000).toISOString();

    saveSyncedMessages([
        {
            message_id: "message-1",
            account_id: accountId,
            thread_id: threadId,
            thread_type: "user",
            direction: "inbound",
            sender_id: "sender-1",
            sender_name: "Sender One",
            message_text: "hello inbox",
            timestamp: Date.parse(now),
            sent_at: now,
            synced_at: now,
            updated_at: now,
        },
    ]);

    let conversations = loadMessageConversations({ accountId, status: "unhandled" });
    assert.equal(conversations.total, 1);
    assert.equal(conversations.items[0]?.thread_id, threadId);
    assert.equal(conversations.items[0]?.handled, false);

    const handledState = updateMessageThreadState(accountId, "user", threadId, { handled: true, handled_by: "checker" });
    conversations = loadMessageConversations({ accountId, status: "handled" });
    assert.equal(conversations.total, 1);
    assert.equal(conversations.items[0]?.handled, true);

    const later = new Date(Date.parse(handledState.handled_at ?? handledState.updated_at) + 60_000).toISOString();
    saveSyncedMessages([
        {
            message_id: "message-2",
            account_id: accountId,
            thread_id: threadId,
            thread_type: "user",
            direction: "inbound",
            sender_id: "sender-1",
            sender_name: "Sender One",
            message_text: "newer inbound",
            timestamp: Date.parse(later),
            sent_at: later,
            synced_at: later,
            updated_at: later,
        },
    ]);

    conversations = loadMessageConversations({ accountId, status: "unhandled" });
    assert.equal(conversations.total, 1);
    assert.equal(conversations.items[0]?.thread_id, threadId);
    assert.equal(conversations.items[0]?.handled, false);

    console.log("chat inbox store checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
