import { describe, expect, it } from "vitest";
import {
    buildThreadKey,
    classifyListenerEvent,
    conversationInitials,
    conversationTimeMs,
    conversationMatchesMessage,
    conversationPreview,
    conversationTitle,
    formatConversationTime,
    messageTimeMs,
    sortMessageBoxConversations,
} from "./messageBoxModel";
import type { MessageConversationSummary, SyncedMessage } from "./messageTypes";

const inbound: SyncedMessage = {
    message_id: "m1",
    account_id: "bot1",
    thread_id: "u1",
    thread_type: "user",
    direction: "inbound",
    sender_name: "Lan Anh",
    message_text: "Em cần tư vấn thêm",
    sent_at: "2026-06-27T09:30:00.000Z",
    synced_at: "2026-06-27T09:30:01.000Z",
    updated_at: "2026-06-27T09:30:01.000Z",
};

const baseConversation: MessageConversationSummary = {
    account_id: "bot1",
    thread_id: "u1",
    thread_type: "user",
    thread_key: "bot1:user:u1",
    handled: false,
    message_count: 2,
    inbound_count: 2,
    outbound_count: 0,
    unhandled_count: 2,
    latest_message: inbound,
    latest_message_at: "2026-06-27T09:30:00.000Z",
    thread_label: "Lan Anh",
};

describe("messageBoxModel", () => {
    it("builds stable conversation display values", () => {
        expect(buildThreadKey("bot1", "user", "u1")).toBe("bot1:user:u1");
        expect(conversationTitle(baseConversation)).toBe("Lan Anh");
        expect(conversationInitials(baseConversation)).toBe("LA");
        expect(conversationPreview(baseConversation)).toBe("Em cần tư vấn thêm");
        expect(formatConversationTime(baseConversation.latest_message_at)).toContain("27/06/2026");
    });

    it("falls back to attachment preview and thread id when text labels are missing", () => {
        const conversation: MessageConversationSummary = {
            ...baseConversation,
            thread_label: undefined,
            latest_message: {
                ...inbound,
                message_text: undefined,
                attachments: [{ title: "bao-gia.pdf" }],
            },
        };

        expect(conversationTitle(conversation)).toBe("Lan Anh");
        expect(conversationPreview(conversation)).toBe("Đã gửi tệp đính kèm");
    });

    it("uses final display fallbacks for unnamed empty conversations", () => {
        const unnamed: MessageConversationSummary = {
            ...baseConversation,
            thread_id: "thread-42",
            thread_label: undefined,
            latest_message: undefined,
        };
        const emptyThread: MessageConversationSummary = {
            ...unnamed,
            thread_id: "",
        };

        expect(conversationTitle(unnamed)).toBe("thread-42");
        expect(conversationInitials(emptyThread)).toBe("#");
        expect(conversationPreview(unnamed)).toBe("Chưa có nội dung văn bản");
    });

    it("matches stored messages to conversations by account thread type and thread id", () => {
        expect(conversationMatchesMessage(baseConversation, inbound)).toBe(true);
        expect(conversationMatchesMessage(baseConversation, { ...inbound, account_id: "bot2" })).toBe(false);
        expect(conversationMatchesMessage(baseConversation, { ...inbound, thread_id: "u2" })).toBe(false);
        expect(conversationMatchesMessage(baseConversation, { ...inbound, thread_type: "group" })).toBe(false);
    });

    it("falls back to the next valid timestamp candidate", () => {
        const syncedAt = "2026-06-27T10:00:00.000Z";

        expect(
            messageTimeMs({
                ...inbound,
                timestamp: undefined,
                sent_at: "not-a-date",
                synced_at: syncedAt,
                updated_at: "2026-06-27T10:01:00.000Z",
            }),
        ).toBe(Date.parse(syncedAt));
        expect(
            conversationTimeMs({
                ...baseConversation,
                latest_message_at: undefined,
                latest_message: {
                    ...inbound,
                    sent_at: "not-a-date",
                    synced_at: syncedAt,
                },
            }),
        ).toBe(Date.parse(syncedAt));
    });

    it("prefers numeric timestamps and formats empty or invalid dates safely", () => {
        expect(
            messageTimeMs({
                ...inbound,
                timestamp: 123,
                sent_at: "2026-06-27T10:00:00.000Z",
            }),
        ).toBe(123);
        expect(formatConversationTime()).toBe("Chưa có thời gian");
        expect(formatConversationTime("not-a-date")).toBe("not-a-date");
    });

    it("uses latest message timestamp when conversation timestamp is missing or invalid", () => {
        expect(
            conversationTimeMs({
                ...baseConversation,
                latest_message_at: "not-a-date",
                latest_message: {
                    ...inbound,
                    timestamp: 123,
                    sent_at: "not-a-date",
                    synced_at: "2026-06-27T10:00:00.000Z",
                },
            }),
        ).toBe(123);
    });

    it("sorts pinned conversations before newest conversations", () => {
        const oldPinned: MessageConversationSummary = {
            ...baseConversation,
            thread_key: "bot1:user:pinned",
            thread_id: "pinned",
            pinned: true,
            latest_message_at: "2026-06-26T09:30:00.000Z",
        };
        const newNormal: MessageConversationSummary = {
            ...baseConversation,
            thread_key: "bot1:user:new",
            thread_id: "new",
            latest_message_at: "2026-06-27T10:30:00.000Z",
        };

        expect(sortMessageBoxConversations([newNormal, oldPinned]).map((item) => item.thread_id)).toEqual([
            "pinned",
            "new",
        ]);
    });

    it("sorts newest first inside pinned and normal buckets", () => {
        const pinnedOld: MessageConversationSummary = {
            ...baseConversation,
            thread_id: "pinned-old",
            thread_key: "bot1:user:pinned-old",
            pinned: true,
            latest_message_at: "2026-06-27T08:00:00.000Z",
        };
        const pinnedNew: MessageConversationSummary = {
            ...baseConversation,
            thread_id: "pinned-new",
            thread_key: "bot1:user:pinned-new",
            pinned: true,
            latest_message_at: "2026-06-27T11:00:00.000Z",
        };
        const normalOld: MessageConversationSummary = {
            ...baseConversation,
            thread_id: "normal-old",
            thread_key: "bot1:user:normal-old",
            latest_message_at: "2026-06-27T07:00:00.000Z",
        };
        const normalNew: MessageConversationSummary = {
            ...baseConversation,
            thread_id: "normal-new",
            thread_key: "bot1:user:normal-new",
            latest_message_at: "2026-06-27T12:00:00.000Z",
        };

        expect(
            sortMessageBoxConversations([normalOld, pinnedOld, normalNew, pinnedNew]).map((item) => item.thread_id),
        ).toEqual(["pinned-new", "pinned-old", "normal-new", "normal-old"]);
    });

    it("classifies listener payloads that should refresh the inbox", () => {
        expect(classifyListenerEvent("message", { threadId: "u1" })).toEqual({
            shouldRefresh: true,
            threadId: "u1",
            threadType: undefined,
        });
        expect(classifyListenerEvent("old_messages", [{ grid: "g1", type: 1 }])).toEqual({
            shouldRefresh: true,
            threadId: "g1",
            threadType: "group",
        });
        expect(classifyListenerEvent("typing", { threadId: "u1" })).toEqual({ shouldRefresh: false });
    });

    it("classifies listener thread ids and user thread types from supported payload keys", () => {
        expect(classifyListenerEvent("message", { idTo: "u2", type: 0 })).toEqual({
            shouldRefresh: true,
            threadId: "u2",
            threadType: "user",
        });
        expect(classifyListenerEvent("message", { uidFrom: "u3", threadType: "user" })).toEqual({
            shouldRefresh: true,
            threadId: "u3",
            threadType: "user",
        });

        for (const [key, value] of [
            ["thread_id", "thread"],
            ["groupId", "group-id"],
            ["group_id", "group-underscore"],
            ["gridId", "grid-id"],
            ["uidTo", "uid-to"],
            ["senderId", "sender"],
        ] as const) {
            expect(classifyListenerEvent("message", { [key]: value })).toEqual({
                shouldRefresh: true,
                threadId: value,
                threadType: undefined,
            });
        }
    });
});
