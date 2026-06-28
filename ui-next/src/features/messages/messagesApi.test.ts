import { afterEach, describe, expect, it, vi } from "vitest";
import {
    enqueueRecentMessagesSync,
    getMessageStats,
    getMessageSyncRuns,
    getMessages,
    getRecentSyncQueueStatus,
    getMessageConversations,
    getMessageThread,
    saveConversationEvent,
    hideMessage,
    sendThreadMessage,
    suggestMessageReply,
    syncMessages,
    syncConversationToCrm,
    syncRecentMessages,
    updateMessage,
    updateMessageThreadState,
    resolveMessageThreadIdentities,
} from "./messagesApi";
import type {
    ConversationStatusFilter,
    MessageConversationSummary,
    MessageThreadState,
    SyncRecentMessagesResponse,
    SyncedMessage,
} from "./messageTypes";

type ExpectFalse<T extends false> = T;
type AllowsNull<T> = null extends T ? true : false;
type HasKey<T, K extends PropertyKey> = K extends keyof T ? true : false;

const syncRecentMessagesResponse = {
    run: {
        sync_id: "sync1",
        account_id: "acc1",
        mode: "recent",
        status: "success",
        requested_limit: 5,
        scanned_threads: 1,
        fetched: 2,
        inserted: 1,
        updated: 1,
        duplicates: 0,
        errors: [],
        started_at: "2026-06-22T01:00:00.000Z",
        finished_at: "2026-06-22T01:00:02.000Z",
        recent_counts: {
            msgs: 2,
            groupMsgs: 0,
            pageMsgs: 0,
            clearUnreads: 0,
        },
    },
    counts: {
        msgs: 2,
        groupMsgs: 0,
        pageMsgs: 0,
        clearUnreads: 0,
    },
    more: 0,
    batches: 1,
    stats: {
        total: 2,
        visible: 2,
        hidden: 0,
        pinned: 0,
        threads: 1,
        groups: 0,
        users: 1,
        inbound: 2,
        outbound: 0,
        lastMessageAt: "2026-06-22T01:00:01.000Z",
        lastSyncedAt: "2026-06-22T01:00:02.000Z",
    },
} satisfies SyncRecentMessagesResponse;

afterEach(() => {
    vi.restoreAllMocks();
});

describe("messagesApi", () => {
    it("accepts backend-compatible message type shapes", () => {
        const typeAssertions: [
            ExpectFalse<AllowsNull<MessageConversationSummary["latest_message"]>>,
            ExpectFalse<HasKey<SyncedMessage, "raw_type">>,
            ExpectFalse<HasKey<SyncedMessage, "received_at">>,
            ExpectFalse<HasKey<SyncedMessage, "metadata">>,
        ] = [false, false, false, false];
        const latestMessage: SyncedMessage = {
            message_id: "msg1",
            account_id: "acc1",
            thread_id: "thread1",
            thread_type: "user",
            direction: "inbound",
            synced_at: "2026-06-22T01:00:00.000Z",
            updated_at: "2026-06-22T01:00:01.000Z",
            sender_id: "sender1",
            sender_name: "Sender One",
            sender_avatar: "https://example.com/avatar.png",
            message_text: "Hello",
            message_type: "chat.text",
            status: 1,
            timestamp: 1782090000000,
            sent_at: "2026-06-22T00:59:59.000Z",
            action_id: "action1",
            msg_id: "zalo-msg1",
            cli_msg_id: "cli-msg1",
            real_msg_id: "real-msg1",
            content_kind: "text",
            attachments: [{ url: "https://example.com/image.png" }],
            quote: { message_id: "quoted" },
            raw: { source: "zalo" },
            hidden: false,
            pinned: true,
            tags: ["lead"],
            note: "Follow up",
        };
        const summaryWithLatest: MessageConversationSummary = {
            account_id: "acc1",
            thread_id: "thread1",
            thread_type: "user",
            thread_key: "acc1:user:thread1",
            handled: false,
            message_count: 2,
            inbound_count: 1,
            outbound_count: 1,
            unhandled_count: 1,
            latest_message: latestMessage,
            latest_message_at: "2026-06-22T01:00:00.000Z",
            latest_inbound_at: "2026-06-22T01:00:00.000Z",
            latest_outbound_at: "2026-06-22T00:58:00.000Z",
            thread_label: "Sender One",
            thread_avatar: "https://example.com/avatar.png",
        };
        const minimalSummary: MessageConversationSummary = {
            account_id: "acc1",
            thread_id: "thread2",
            thread_type: "group",
            thread_key: "acc1:group:thread2",
            handled: true,
            message_count: 1,
            inbound_count: 0,
            outbound_count: 1,
            unhandled_count: 0,
        };
        const minimalState: MessageThreadState = {
            account_id: "acc1",
            thread_id: "thread2",
            thread_type: "group",
            handled: true,
            updated_at: "2026-06-22T01:00:01.000Z",
        };
        const status: ConversationStatusFilter = "handled";

        expect(summaryWithLatest.latest_message).toEqual(latestMessage);
        expect(minimalSummary.thread_key).toBe("acc1:group:thread2");
        expect(minimalState.handled).toBe(true);
        expect(status).toBe("handled");
        expect(typeAssertions).toEqual([false, false, false, false]);
    });

    it("builds conversation filters with stable encoded query order", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { items: [], total: 0, limit: 25, offset: 50 },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await getMessageConversations({
            accountId: "acc/1",
            threadType: "group",
            status: "unhandled",
            q: "lead & sale",
            pinned: true,
            limit: 25,
            offset: 50,
        });

        const expectedUrl = [
            "/messages/inbox/conversations?accountId=acc%2F1",
            "threadType=group",
            "status=unhandled",
            "q=lead+%26+sale",
            "pinned=true",
            "limit=25",
            "offset=50",
        ].join("&");

        expect(fetchMock).toHaveBeenCalledWith(expectedUrl, expect.objectContaining({ method: "GET" }));
    });

    it("omits undefined null and empty conversation filters", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { items: [], total: 0, limit: 10, offset: 0 },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await getMessageConversations({
            accountId: undefined,
            threadType: null,
            status: "all",
            q: "",
            pinned: null,
            limit: 10,
            offset: undefined,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/inbox/conversations?status=all&limit=10",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("encodes thread path segments and optional pagination", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { items: [], total: 0, limit: 40, offset: 5 },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await getMessageThread({
            accountId: "acc/1",
            threadType: "user",
            threadId: "thread 1/2",
            limit: 40,
            offset: 5,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1/thread/user/thread%201%2F2?limit=40&offset=5",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("patches thread state and returns the response data", async () => {
        const threadState = {
            account_id: "acc1",
            thread_id: "thread1",
            thread_type: "user",
            handled: true,
            pinned: false,
            tags: ["lead"],
            note: "Followed up",
            handled_at: "2026-06-22T01:00:00.000Z",
            handled_by: "operator",
            updated_at: "2026-06-22T01:00:01.000Z",
        };
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: threadState,
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            updateMessageThreadState({
                accountId: "acc1",
                threadType: "user",
                threadId: "thread1",
                handled: true,
                pinned: false,
                tags: ["lead"],
                note: "Followed up",
                handledBy: "operator",
            }),
        ).resolves.toEqual(threadState);

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc1/thread/user/thread1",
            expect.objectContaining({
                method: "PATCH",
                body: JSON.stringify({
                    handled: true,
                    pinned: false,
                    tags: ["lead"],
                    note: "Followed up",
                    handledBy: "operator",
                }),
            }),
        );
    });

    it("requests AI reply suggestions for a selected thread without sending a message", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { text: "Em chào chị, bên em còn hàng và có thể tư vấn thêm ạ." },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            suggestMessageReply({
                accountId: "acc/1",
                threadType: "user",
                threadId: "thread 1/2",
                instruction: "Trả lời ngắn, lịch sự",
            }),
        ).resolves.toEqual({ text: "Em chào chị, bên em còn hàng và có thể tư vấn thêm ạ." });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1/thread/user/thread%201%2F2/ai-suggest",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ instruction: "Trả lời ngắn, lịch sự" }),
            }),
        );
    });

    it("sends a text reply to a selected thread with encoded path segments", async () => {
        const sentMessage: SyncedMessage = {
            message_id: "sent-1",
            account_id: "acc/1",
            thread_id: "thread 1/2",
            thread_type: "user",
            direction: "outbound",
            synced_at: "2026-06-24T09:15:00.000Z",
            updated_at: "2026-06-24T09:15:00.000Z",
            message_text: "Em gui lai thong tin minh can.",
        };
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            response: { msgId: "zalo-sent-1" },
                            message: sentMessage,
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            sendThreadMessage({
                accountId: "acc/1",
                threadType: "user",
                threadId: "thread 1/2",
                text: "  Em gui lai thong tin minh can.  ",
            }),
        ).resolves.toEqual({
            response: { msgId: "zalo-sent-1" },
            message: sentMessage,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1/thread/user/thread%201%2F2/send",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ text: "Em gui lai thong tin minh can." }),
            }),
        );
    });

    it("sends selected attachments as multipart form data", async () => {
        const sentMessage: SyncedMessage = {
            message_id: "sent-file-1",
            account_id: "acc/1",
            thread_id: "thread 1/2",
            thread_type: "user",
            direction: "outbound",
            synced_at: "2026-06-24T09:16:00.000Z",
            updated_at: "2026-06-24T09:16:00.000Z",
            message_text: "Em gui kem bao gia.",
            attachments: [{ fileName: "bao-gia.pdf", type: "application/pdf" }],
        };
        const fetchMock = vi.fn(async () =>
            new Response(
                JSON.stringify({
                    ok: true,
                    data: {
                        response: { msgId: "zalo-sent-file-1" },
                        message: sentMessage,
                    },
                }),
            ),
        );
        vi.stubGlobal("fetch", fetchMock);
        const file = new File(["pdf"], "bao-gia.pdf", { type: "application/pdf" });

        await expect(
            sendThreadMessage({
                accountId: "acc/1",
                threadType: "user",
                threadId: "thread 1/2",
                text: "  Em gui kem bao gia.  ",
                attachments: [file],
            }),
        ).resolves.toEqual({
            response: { msgId: "zalo-sent-file-1" },
            message: sentMessage,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1/thread/user/thread%201%2F2/send",
            expect.objectContaining({
                method: "POST",
                body: expect.any(FormData),
            }),
        );
        const fetchCalls = fetchMock.mock.calls as unknown as Array<[RequestInfo | URL, RequestInit?]>;
        const [, init] = fetchCalls[0];
        expect(init?.headers).toEqual({ Accept: "application/json" });
        const form = init?.body as FormData;
        expect(form.get("text")).toBe("Em gui kem bao gia.");
        const attachments = form.getAll("attachments") as File[];
        expect(attachments).toHaveLength(1);
        expect(attachments[0]).toBeInstanceOf(File);
        expect(attachments[0].name).toBe("bao-gia.pdf");
        expect(attachments[0].type).toBe("application/pdf");
    });

    it("runs full message sync with the selected mode and limits", async () => {
        const run = {
            sync_id: "sync_full_1",
            account_id: "acc/1",
            mode: "thread",
            thread_id: "thread 1/2",
            thread_type: "user",
            status: "success",
            requested_limit: 25,
            scanned_threads: 1,
            fetched: 4,
            inserted: 2,
            updated: 1,
            duplicates: 1,
            errors: [],
            started_at: "2026-06-25T03:00:00.000Z",
            finished_at: "2026-06-25T03:00:02.000Z",
        } as const;
        const stats = {
            total: 18,
            visible: 18,
            hidden: 0,
            pinned: 0,
            threads: 4,
            groups: 1,
            users: 3,
            inbound: 12,
            outbound: 6,
            lastSyncedAt: "2026-06-25T03:00:02.000Z",
        };
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { run, stats },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            syncMessages({
                accountId: "acc/1",
                mode: "thread",
                threadType: "user",
                threadId: "thread 1/2",
                limitPerThread: 25,
                maxThreads: 1,
            }),
        ).resolves.toEqual({ run, stats });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1/sync",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    mode: "thread",
                    threadType: "user",
                    threadId: "thread 1/2",
                    limitPerThread: 25,
                    maxThreads: 1,
                }),
            }),
        );
    });

    it("saves a selected message as a Phase 1 conversation event and syncs it to CRM", async () => {
        const savedEvent = {
            event_id: "evt_1",
            account_id: "acc1",
            thread_id: "u1",
            thread_type: "user",
            message_text: "Can tu van them",
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/phase1/webhooks/zalo-event") {
                return new Response(JSON.stringify({ ok: true, data: { event: savedEvent } }));
            }
            if (url === "/phase1/zalo-crm/sync-conversation") {
                return new Response(JSON.stringify({ ok: true, data: { synced: true } }));
            }
            return new Response(JSON.stringify({ ok: false, error: `Unhandled ${url}` }), { status: 404 });
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            saveConversationEvent({
                accountId: "acc1",
                threadId: "u1",
                threadType: "user",
                senderId: "sender1",
                senderName: "Khach A",
                messageText: "Can tu van them",
                messageType: "text",
                messageId: "m2",
                sentAt: "2026-06-22T09:00:00.000Z",
                raw: { source: "inbox" },
            }),
        ).resolves.toEqual({ event: savedEvent });

        await expect(syncConversationToCrm({ eventId: "evt_1", accountId: "acc1" })).resolves.toEqual({
            synced: true,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/webhooks/zalo-event",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    account_id: "acc1",
                    event_name: "message",
                    thread_id: "u1",
                    thread_type: "user",
                    sender_id: "sender1",
                    sender_name: "Khach A",
                    message_text: "Can tu van them",
                    message_type: "text",
                    message_id: "m2",
                    sent_at: "2026-06-22T09:00:00.000Z",
                    raw: { source: "inbox" },
                }),
            }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/zalo-crm/sync-conversation",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ event_id: "evt_1", account_id: "acc1" }),
            }),
        );
    });

    it("syncs recent messages with the default maxBatches body and returns the run response", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: syncRecentMessagesResponse,
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(syncRecentMessages({ accountId: "acc/1" })).resolves.toEqual(syncRecentMessagesResponse);

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1/sync/recent",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ maxBatches: 5 }),
            }),
        );
    });

    it("honors recent sync maxBatches overrides", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: syncRecentMessagesResponse,
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(syncRecentMessages({ accountId: "acc1", maxBatches: 2 })).resolves.toEqual(
            syncRecentMessagesResponse,
        );

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc1/sync/recent",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ maxBatches: 2 }),
            }),
        );
    });

    it("enqueues recent message sync in the background", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            accepted: true,
                            run: { ...syncRecentMessagesResponse.run, status: "running" },
                            queue: {
                                maxConcurrent: 2,
                                runningCount: 1,
                                queuedCount: 0,
                                pendingCount: 1,
                                running: [],
                                queued: [],
                            },
                        },
                    }),
                    { status: 202 },
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await enqueueRecentMessagesSync({ accountId: "acc/1", maxBatches: 3 });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1/sync/recent",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ maxBatches: 3, background: true }),
            }),
        );
    });

    it("loads the background recent-sync queue snapshot", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            maxConcurrent: 2,
                            runningCount: 1,
                            queuedCount: 1,
                            pendingCount: 2,
                            running: [],
                            queued: [],
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await getRecentSyncQueueStatus("acc/1");

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/sync/recent/queue?accountId=acc%2F1",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("requests thread identity resolution for selected conversations", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            requested: 2,
                            resolved: [
                                {
                                    account_id: "acc/1",
                                    thread_id: "u1",
                                    thread_type: "user",
                                    label: "Khach A",
                                    source: "api",
                                    resolved_at: "2026-06-28T01:00:00.000Z",
                                },
                            ],
                            failed: [],
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            resolveMessageThreadIdentities({
                accountId: "acc/1",
                threads: [
                    { threadId: "u1", threadType: "user" },
                    { threadId: "g1", threadType: "group" },
                ],
            }),
        ).resolves.toMatchObject({ requested: 2, resolved: [{ label: "Khach A" }], failed: [] });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1/thread-identities/resolve",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    threads: [
                        { threadId: "u1", threadType: "user" },
                        { threadId: "g1", threadType: "group" },
                    ],
                }),
            }),
        );
    });

    it("loads message diagnostics with encoded filters", async () => {
        const run = {
            sync_id: "sync_diag",
            account_id: "acc/1",
            mode: "recent",
            status: "success",
            requested_limit: 5,
            scanned_threads: 1,
            fetched: 2,
            inserted: 1,
            updated: 1,
            duplicates: 0,
            errors: [],
            started_at: "2026-06-22T01:00:00.000Z",
        };
        const message = {
            message_id: "msg_diag",
            account_id: "acc/1",
            thread_id: "thread 1/2",
            thread_type: "user",
            direction: "inbound",
            synced_at: "2026-06-22T01:00:00.000Z",
            updated_at: "2026-06-22T01:00:01.000Z",
            message_text: "lead & sale",
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/messages/acc%2F1/stats") {
                return new Response(JSON.stringify({ ok: true, data: syncRecentMessagesResponse.stats }));
            }
            if (url === "/messages/acc%2F1/sync-runs?limit=30") {
                return new Response(JSON.stringify({ ok: true, data: [run] }));
            }
            if (
                url ===
                "/messages/acc%2F1?q=lead+%26+sale&threadId=thread+1%2F2&threadType=user&direction=inbound&includeHidden=true&limit=10"
            ) {
                return new Response(JSON.stringify({ ok: true, data: { items: [message], total: 1, limit: 10, offset: 0 } }));
            }

            return new Response(JSON.stringify({ ok: false, error: `Unhandled ${url}` }), { status: 404 });
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(getMessageStats("acc/1")).resolves.toEqual(syncRecentMessagesResponse.stats);
        await expect(getMessageSyncRuns("acc/1", 30)).resolves.toEqual([run]);
        await expect(
            getMessages("acc/1", {
                q: "lead & sale",
                threadId: "thread 1/2",
                threadType: "user",
                direction: "inbound",
                includeHidden: true,
                limit: 10,
            }),
        ).resolves.toEqual({ items: [message], total: 1, limit: 10, offset: 0 });

        expect(fetchMock).toHaveBeenCalledWith("/messages/acc%2F1/stats", expect.objectContaining({ method: "GET" }));
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1/sync-runs?limit=30",
            expect.objectContaining({ method: "GET" }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1?q=lead+%26+sale&threadId=thread+1%2F2&threadType=user&direction=inbound&includeHidden=true&limit=10",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("updates and hides raw message metadata without sending a message", async () => {
        const updatedMessage: SyncedMessage = {
            message_id: "msg/1",
            account_id: "acc/1",
            thread_id: "u1",
            thread_type: "user",
            direction: "inbound",
            synced_at: "2026-06-22T01:00:00.000Z",
            updated_at: "2026-06-22T01:02:00.000Z",
            message_text: "Can tu van",
            pinned: true,
            note: "Follow up",
        };
        const hiddenMessage = { ...updatedMessage, hidden: true };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/messages/acc%2F1/msg%2F1" && init?.method === "PATCH") {
                return new Response(JSON.stringify({ ok: true, data: updatedMessage }));
            }
            if (url === "/messages/acc%2F1/msg%2F1" && init?.method === "DELETE") {
                return new Response(JSON.stringify({ ok: true, data: hiddenMessage }));
            }

            return new Response(JSON.stringify({ ok: false, error: `Unhandled ${url}` }), { status: 404 });
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(updateMessage("acc/1", "msg/1", { pinned: true, note: "Follow up" })).resolves.toEqual(
            updatedMessage,
        );
        await expect(hideMessage("acc/1", "msg/1")).resolves.toEqual(hiddenMessage);

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1/msg%2F1",
            expect.objectContaining({
                method: "PATCH",
                body: JSON.stringify({ pinned: true, note: "Follow up" }),
            }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/acc%2F1/msg%2F1",
            expect.objectContaining({ method: "DELETE" }),
        );
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/send"))).toBe(false);
    });
});
