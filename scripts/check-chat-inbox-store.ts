import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-chat-inbox-store-"));
process.env.DATA_DIR = dataDir;

try {
    const { getMessageThreadState, loadMessageConversations, saveSyncedMessages, updateMessageThreadState } = await import(
        "../server/src/store.ts"
    );
    const accountId = "account-1";
    const threadId = "thread-1";
    const outboundOnlyThreadId = "outbound-only-thread";
    const now = "2020-01-01T00:00:00.000Z";
    const oldInbound = "2020-01-01T00:01:00.000Z";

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
        {
            message_id: "message-old-inbound",
            account_id: accountId,
            thread_id: threadId,
            thread_type: "user",
            direction: "inbound",
            sender_id: "sender-1",
            sender_name: "Sender One",
            message_text: "old inbound",
            timestamp: Date.parse(oldInbound),
            sent_at: oldInbound,
            synced_at: oldInbound,
            updated_at: oldInbound,
        },
        {
            message_id: "outbound-only-message",
            account_id: accountId,
            thread_id: outboundOnlyThreadId,
            thread_type: "user",
            direction: "outbound",
            sender_id: accountId,
            sender_name: "Account One",
            message_text: "outbound only",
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
    assert.equal(conversations.items[0]?.unhandled_count, 2);

    conversations = loadMessageConversations({ accountId, status: "all", q: "outbound only" });
    assert.equal(conversations.total, 1);
    assert.equal(conversations.items[0]?.thread_id, outboundOnlyThreadId);
    assert.equal(conversations.items[0]?.handled, false);
    assert.equal(conversations.items[0]?.unhandled_count, 0);

    const handledState = updateMessageThreadState(accountId, "user", threadId, { handled: true, handled_by: "checker" });
    conversations = loadMessageConversations({ accountId, status: "handled" });
    assert.equal(conversations.total, 1);
    assert.equal(conversations.items[0]?.handled, true);
    assert.equal(conversations.items[0]?.unhandled_count, 0);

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
            synced_at: later,
            updated_at: later,
        },
    ]);

    conversations = loadMessageConversations({ accountId, status: "unhandled" });
    assert.equal(conversations.total, 1);
    assert.equal(conversations.items[0]?.thread_id, threadId);
    assert.equal(conversations.items[0]?.handled, false);
    assert.equal(conversations.items[0]?.unhandled_count, 1);

    const unhandledState = updateMessageThreadState(accountId, "user", threadId, { handled: false });
    assert.equal(unhandledState.handled_at, undefined);
    assert.equal(unhandledState.handled_by, undefined);
    assert.equal(getMessageThreadState(accountId, "user", threadId)?.handled_by, undefined);

    console.log("chat inbox store checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
