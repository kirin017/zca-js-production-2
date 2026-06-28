import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const dataDir = mkdtempSync(join(tmpdir(), "zca-chat-inbox-store-"));
process.env.DATA_DIR = dataDir;

let closeMessageDb: (() => void) | undefined;

try {
    closeMessageDb = (await import("../server/src/message-db.ts")).closeMessageDb;
    const {
        getMessageThreadState,
        loadMessageConversations,
        loadMessages,
        loadThreadLocalMsgIdMap,
        saveMessageThreadIdentities,
        saveAccountSnapshot,
        saveSyncedMessages,
        updateMessageThreadState,
    } = await import(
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
            msg_id: "local-message-1",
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
            msg_id: "local-message-old",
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
            msg_id: "local-outbound-only",
        },
    ]);

    const messageDbPath = join(dataDir, "messages.sqlite");
    assert.equal(existsSync(messageDbPath), true);
    const messageDb = new DatabaseSync(messageDbPath);
    assert.equal(messageDb.prepare("PRAGMA journal_mode").get()?.journal_mode, "wal");
    messageDb.close();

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
            msg_id: "local-message-2",
        },
    ]);

    const localMsgIdMap = loadThreadLocalMsgIdMap(accountId);
    assert.equal(localMsgIdMap[threadId], "local-message-2");
    assert.equal(localMsgIdMap[outboundOnlyThreadId], "local-outbound-only");

    conversations = loadMessageConversations({ accountId, status: "unhandled" });
    assert.equal(conversations.total, 1);
    assert.equal(conversations.items[0]?.thread_id, threadId);
    assert.equal(conversations.items[0]?.handled, false);
    assert.equal(conversations.items[0]?.unhandled_count, 1);

    const unhandledState = updateMessageThreadState(accountId, "user", threadId, { handled: false });
    assert.equal(unhandledState.handled_at, undefined);
    assert.equal(unhandledState.handled_by, undefined);
    assert.equal(getMessageThreadState(accountId, "user", threadId)?.handled_by, undefined);

    const unnamedFriendId = "friend-with-name";
    const unnamedGroupId = "group-with-name";
    const groupSenderId = "group-sender-with-name";
    saveAccountSnapshot({
        accountId,
        ownId: accountId,
        displayName: "Account One",
        friends: {
            total: 2,
            syncedAt: now,
            source: "api",
            items: [
                { userId: unnamedFriendId, displayName: "Resolved Friend" },
                { userId: groupSenderId, displayName: "Resolved Group Sender" },
            ],
        },
        groups: {
            total: 1,
            syncedAt: now,
            source: "api",
            items: [{ groupId: unnamedGroupId, name: "Resolved Group" }],
        },
    });
    saveSyncedMessages([
        {
            message_id: "unnamed-friend-message",
            account_id: accountId,
            thread_id: unnamedFriendId,
            thread_type: "user",
            direction: "inbound",
            sender_id: unnamedFriendId,
            message_text: "friend message without sender name",
            timestamp: Date.parse(now),
            sent_at: now,
            synced_at: now,
            updated_at: now,
        },
        {
            message_id: "unnamed-group-message",
            account_id: accountId,
            thread_id: unnamedGroupId,
            thread_type: "group",
            direction: "inbound",
            sender_id: groupSenderId,
            message_text: "group message without sender name",
            timestamp: Date.parse(now),
            sent_at: now,
            synced_at: now,
            updated_at: now,
        },
    ]);

    conversations = loadMessageConversations({ accountId, status: "all", q: "Resolved Friend" });
    assert.equal(conversations.total, 1);
    assert.equal(conversations.items[0]?.thread_label, "Resolved Friend");

    conversations = loadMessageConversations({ accountId, status: "all", q: "Resolved Group" });
    assert.equal(conversations.total, 1);
    assert.equal(conversations.items[0]?.thread_label, "Resolved Group");

    const cachedFriendId = "cached-friend";
    saveSyncedMessages([
        {
            message_id: "cached-friend-message",
            account_id: accountId,
            thread_id: cachedFriendId,
            thread_type: "user",
            direction: "inbound",
            sender_id: cachedFriendId,
            message_text: "cached friend message without sender name",
            timestamp: Date.parse(now),
            sent_at: now,
            synced_at: now,
            updated_at: now,
        },
    ]);
    saveMessageThreadIdentities([
        {
            account_id: accountId,
            thread_id: cachedFriendId,
            thread_type: "user",
            label: "Cached Friend",
            avatar: "https://example.test/cached-friend.jpg",
            source: "api",
            resolved_at: now,
        },
    ]);

    conversations = loadMessageConversations({ accountId, status: "all", q: "Cached Friend" });
    assert.equal(conversations.total, 1);
    assert.equal(conversations.items[0]?.thread_label, "Cached Friend");
    assert.equal(conversations.items[0]?.thread_avatar, "https://example.test/cached-friend.jpg");

    const friendMessages = loadMessages({ accountId, threadType: "user", threadId: unnamedFriendId });
    assert.equal(friendMessages.items[0]?.sender_name, "Resolved Friend");

    const groupMessages = loadMessages({ accountId, threadType: "group", threadId: unnamedGroupId });
    assert.equal(groupMessages.items[0]?.sender_name, "Resolved Group Sender");

    console.log("chat inbox store checks passed");
} finally {
    closeMessageDb?.();
    rmSync(dataDir, { recursive: true, force: true });
}
