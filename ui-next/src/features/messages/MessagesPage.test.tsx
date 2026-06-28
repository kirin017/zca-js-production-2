import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountProvider } from "../accounts/AccountContext";
import { MessagesPage } from "./MessagesPage";
import type { SyncRecentMessagesResponse } from "./messageTypes";

const accounts = [
    { accountId: "bot1", displayName: "Bot One", active: true },
    { accountId: "bot2", displayName: "Bot Two", active: true },
];

const latestMessage = {
    message_id: "m2",
    account_id: "bot1",
    thread_id: "u1",
    thread_type: "user",
    direction: "inbound",
    sender_name: "Khach A",
    message_text: "Can tu van them",
    sent_at: "2026-06-22T09:00:00.000Z",
    synced_at: "2026-06-22T09:00:01.000Z",
    updated_at: "2026-06-22T09:00:01.000Z",
};

const conversation = {
    account_id: "bot1",
    thread_id: "u1",
    thread_type: "user",
    thread_key: "bot1:user:u1",
    handled: false,
    message_count: 2,
    inbound_count: 2,
    outbound_count: 0,
    unhandled_count: 2,
    thread_label: "Khach A",
    latest_message: latestMessage,
    latest_message_at: "2026-06-22T09:00:00.000Z",
};

const handledConversation = {
    ...conversation,
    handled: true,
    unhandled_count: 0,
};

const threadMessages = [
    {
        message_id: "m1",
        account_id: "bot1",
        thread_id: "u1",
        thread_type: "user",
        direction: "inbound",
        sender_name: "Khach A",
        message_text: "Xin chao",
        sent_at: "2026-06-22T08:58:00.000Z",
        synced_at: "2026-06-22T08:58:01.000Z",
        updated_at: "2026-06-22T08:58:01.000Z",
    },
    latestMessage,
];

const syncRecentResponse = {
    run: {
        sync_id: "sync1",
        account_id: "bot1",
        mode: "recent",
        status: "success",
        requested_limit: 5,
        scanned_threads: 1,
        fetched: 2,
        inserted: 1,
        updated: 1,
        duplicates: 0,
        errors: [],
        started_at: "2026-06-22T09:00:00.000Z",
        finished_at: "2026-06-22T09:00:02.000Z",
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
        lastMessageAt: "2026-06-22T09:00:01.000Z",
        lastSyncedAt: "2026-06-22T09:00:02.000Z",
    },
} satisfies SyncRecentMessagesResponse;

function syncQueueSnapshot(overrides: Record<string, unknown> = {}) {
    return {
        maxConcurrent: 2,
        runningCount: 1,
        queuedCount: 0,
        pendingCount: 1,
        running: [
            {
                syncId: "sync1",
                accountId: "bot1",
                status: "running",
                maxBatches: 5,
                enqueuedAt: "2026-06-22T09:00:00.000Z",
                startedAt: "2026-06-22T09:00:01.000Z",
            },
        ],
        queued: [],
        ...overrides,
    };
}

function enqueueSyncResponse(accountId: string, accepted = true) {
    return {
        accepted,
        run: {
            ...syncRecentResponse.run,
            sync_id: `sync_${accountId}`,
            account_id: accountId,
            status: "running",
            finished_at: undefined,
        },
        queue: syncQueueSnapshot({ running: [], queued: [], runningCount: 0, queuedCount: accepted ? 1 : 0 }),
    };
}

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

function error(message: string, status = 500) {
    return new Response(JSON.stringify({ ok: false, error: message }), { status });
}

function renderMessagesPage() {
    render(
        <AccountProvider>
            <MessagesPage />
        </AccountProvider>,
    );
}

function createFetchMock(overrides: Record<string, (init?: RequestInit) => Response | Promise<Response>> = {}) {
    return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const routeOverride = overrides[url];
        if (routeOverride) return routeOverride(init);

        if (url === "/accounts") return ok(accounts);
        if (url.startsWith("/messages/inbox/conversations")) {
            return ok({ items: [conversation], total: 1, limit: 50, offset: 0 });
        }
        if (url === "/messages/bot1/thread/user/u1") {
            if (init?.method === "PATCH") {
                return ok({
                    account_id: "bot1",
                    thread_id: "u1",
                    thread_type: "user",
                    handled: true,
                    updated_at: "2026-06-22T09:05:00.000Z",
                });
            }

            return ok({
                items: threadMessages,
                total: threadMessages.length,
                state: {
                    account_id: "bot1",
                    thread_id: "u1",
                    thread_type: "user",
                    handled: false,
                    updated_at: "2026-06-22T09:01:00.000Z",
                },
                limit: 50,
                offset: 0,
            });
        }
        if (url === "/messages/drafts/bot1/user/u1") {
            if (init?.method === "PUT") {
                const body = JSON.parse(String(init.body)) as {
                    content: string;
                    templateId?: string;
                    warnings: unknown[];
                };
                return ok({
                    accountId: "bot1",
                    threadType: "user",
                    threadId: "u1",
                    content: body.content,
                    templateId: body.templateId,
                    warnings: body.warnings,
                    updatedAt: "2026-06-23T03:00:00.000Z",
                });
            }
            if (init?.method === "DELETE") {
                return ok({ deleted: true });
            }

            return ok(null);
        }
        if (url === "/messages/bot1/sync/recent") {
            return ok(enqueueSyncResponse("bot1"));
        }
        if (url === "/messages/bot2/sync/recent") {
            return ok(enqueueSyncResponse("bot2"));
        }
        if (url === "/messages/sync/recent/queue") {
            return ok(syncQueueSnapshot());
        }

        return error(`Unhandled ${url}`, 404);
    });
}

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("MessagesPage", () => {
    it("defaults to selected account scope, then switches to all-account scope", async () => {
        const fetchMock = createFetchMock();
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await screen.findByRole("heading", { name: "Tin nhắn" });
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/inbox/conversations?accountId=bot1&status=unhandled&limit=50&offset=0",
                expect.objectContaining({ method: "GET" }),
            ),
        );

        await user.click(screen.getByRole("button", { name: "Tất cả tài khoản" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/inbox/conversations?status=unhandled&limit=50&offset=0",
                expect.objectContaining({ method: "GET" }),
            ),
        );
    });

    it("refreshes opaque UID conversation labels without sending messages", async () => {
        let conversationCalls = 0;
        const unresolvedConversation = {
            ...conversation,
            thread_id: "123456789012345678",
            thread_key: "bot1:user:123456789012345678",
            thread_label: "123456789012345678",
            latest_message: {
                ...latestMessage,
                thread_id: "123456789012345678",
                sender_name: undefined,
            },
        };
        const resolvedConversation = {
            ...unresolvedConversation,
            thread_label: "Khach Da Resolve",
        };
        const fetchMock = createFetchMock({
            "/messages/inbox/conversations?accountId=bot1&status=unhandled&limit=50&offset=0": () => {
                conversationCalls += 1;
                return ok({
                    items: [conversationCalls > 1 ? resolvedConversation : unresolvedConversation],
                    total: 1,
                    limit: 50,
                    offset: 0,
                });
            },
            "/messages/bot1/thread-identities/resolve": (init?: RequestInit) => {
                expect(init?.method).toBe("POST");
                expect(JSON.parse(String(init?.body))).toEqual({
                    threads: [{ threadId: "123456789012345678", threadType: "user" }],
                });
                return ok({
                    requested: 1,
                    resolved: [
                        {
                            account_id: "bot1",
                            thread_id: "123456789012345678",
                            thread_type: "user",
                            label: "Khach Da Resolve",
                            source: "api",
                            resolved_at: "2026-06-28T01:00:00.000Z",
                        },
                    ],
                    failed: [],
                });
            },
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        expect(await screen.findByText("Chưa rõ tên · UID 123456789012345678")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Cập nhật tên hội thoại" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/thread-identities/resolve",
                expect.objectContaining({ method: "POST" }),
            ),
        );
        expect(await screen.findByText("Khach Da Resolve")).toBeInTheDocument();
        expect(screen.getByText("Đã cập nhật 1 tên hội thoại.")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/send"))).toBe(false);
    });

    it("shows realtime and bot status in Messages without starting listeners", async () => {
        const fetchMock = createFetchMock({
            "/accounts": () =>
                ok([
                    {
                        accountId: "bot1",
                        displayName: "Bot One",
                        active: true,
                        bot: {
                            running: true,
                            processedMessages: 14,
                            lastReplyAt: "2026-06-24T09:15:00.000Z",
                        },
                    },
                    {
                        accountId: "bot2",
                        displayName: "Bot Two",
                        active: false,
                        bot: {
                            running: false,
                            processedMessages: 0,
                            lastError: "QR expired",
                        },
                    },
                ]),
        });
        vi.stubGlobal("fetch", fetchMock);

        renderMessagesPage();

        const runtimePanel = await screen.findByLabelText("Trạng thái realtime và bot");
        expect(within(runtimePanel).getByText("Bot One")).toBeInTheDocument();
        expect(within(runtimePanel).getByText("Listener sẵn sàng")).toBeInTheDocument();
        expect(within(runtimePanel).getByText("Bot đang chạy")).toBeInTheDocument();
        expect(within(runtimePanel).getByText("14 phản hồi")).toBeInTheDocument();
        expect(within(runtimePanel).getByText("Bot Two")).toBeInTheDocument();
        expect(within(runtimePanel).getByText("Cần quét QR")).toBeInTheDocument();
        expect(within(runtimePanel).getByText("Bot lỗi: QR expired")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/bot/start"))).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/bot/stop"))).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url).startsWith("/api/") && String(url).endsWith("/listen")))
            .toBe(false);
    });

    it("loads the selected conversation thread and displays messages", async () => {
        const fetchMock = createFetchMock();
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/thread/user/u1",
                expect.objectContaining({ method: "GET" }),
            ),
        );
        expect(screen.getByRole("heading", { name: "Khach A" })).toBeInTheDocument();
        expect(screen.getByText("Xin chao")).toBeInTheDocument();
        expect(screen.getByText("Can tu van them")).toBeInTheDocument();
    });

    it("renders synced image and file attachments in the selected thread without sending", async () => {
        const fetchMock = createFetchMock({
            "/messages/bot1/thread/user/u1": () =>
                ok({
                    items: [
                        {
                            message_id: "m_img",
                            account_id: "bot1",
                            thread_id: "u1",
                            thread_type: "user",
                            direction: "inbound",
                            sender_name: "Khach A",
                            message_text: "Anh gui hinh san pham",
                            attachments: [
                                {
                                    url: "https://cdn.example.test/anh-san-pham.png",
                                    thumbUrl: "https://cdn.example.test/thumb-anh-san-pham.png",
                                    title: "anh-san-pham.png",
                                    type: "image/png",
                                },
                            ],
                            sent_at: "2026-06-22T09:01:00.000Z",
                            synced_at: "2026-06-22T09:01:01.000Z",
                            updated_at: "2026-06-22T09:01:01.000Z",
                        },
                        {
                            message_id: "m_file",
                            account_id: "bot1",
                            thread_id: "u1",
                            thread_type: "user",
                            direction: "inbound",
                            sender_name: "Khach A",
                            attachments: [
                                {
                                    fileUrl: "https://cdn.example.test/bao-gia.pdf",
                                    fileName: "bao-gia.pdf",
                                    type: "application/pdf",
                                    size: 24576,
                                },
                            ],
                            sent_at: "2026-06-22T09:02:00.000Z",
                            synced_at: "2026-06-22T09:02:01.000Z",
                            updated_at: "2026-06-22T09:02:01.000Z",
                        },
                    ],
                    total: 2,
                    state: {
                        account_id: "bot1",
                        thread_id: "u1",
                        thread_type: "user",
                        handled: false,
                        updated_at: "2026-06-22T09:03:00.000Z",
                    },
                    limit: 50,
                    offset: 0,
                }),
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));

        expect(await screen.findByRole("img", { name: "anh-san-pham.png" })).toHaveAttribute(
            "src",
            "https://cdn.example.test/thumb-anh-san-pham.png",
        );
        expect(screen.getByRole("link", { name: /anh-san-pham.png/i })).toHaveAttribute(
            "href",
            "https://cdn.example.test/anh-san-pham.png",
        );
        expect(screen.getByRole("link", { name: /bao-gia.pdf/i })).toHaveAttribute(
            "href",
            "https://cdn.example.test/bao-gia.pdf",
        );
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/send"))).toBe(false);
    });

    it("hides a selected timeline message only after explicit confirmation", async () => {
        const hiddenMessage = { ...latestMessage, hidden: true, updated_at: "2026-06-22T09:06:00.000Z" };
        const fetchMock = createFetchMock({
            "/messages/bot1/m2": (init?: RequestInit) => {
                expect(init?.method).toBe("DELETE");
                return ok(hiddenMessage);
            },
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));
        await screen.findByText("Can tu van them");

        await user.click(screen.getByRole("button", { name: "Ẩn tin m2" }));
        expect(screen.getByText("Xác nhận ẩn tin m2.")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/messages/bot1/m2")).toBe(false);

        await user.click(screen.getByRole("button", { name: "Xác nhận ẩn tin m2" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/m2",
                expect.objectContaining({ method: "DELETE" }),
            ),
        );
        const latestRow = screen.getByText("Can tu van them").closest(".message-event");
        expect(within(latestRow as HTMLElement).getByText("Đã ẩn")).toBeInTheDocument();
        expect(screen.getByText("Đã ẩn tin m2.")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/send"))).toBe(false);
    });

    it("loads a server draft when selecting a conversation", async () => {
        const fetchMock = createFetchMock({
            "/messages/drafts/bot1/user/u1": () =>
                ok({
                    accountId: "bot1",
                    threadType: "user",
                    threadId: "u1",
                    content: "Draft da luu tren server",
                    warnings: [],
                    updatedAt: "2026-06-23T03:00:00.000Z",
                }),
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));

        expect(await screen.findByLabelText("Nội dung draft")).toHaveValue("Draft da luu tren server");
        expect(screen.queryByText("Draft da luu tren server", { selector: ".message-event p" })).not.toBeInTheDocument();
    });

    it("saves a server draft for the selected conversation", async () => {
        const fetchMock = createFetchMock();
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));
        fireEvent.change(await screen.findByLabelText("Nội dung draft"), {
            target: { value: "Xin chao {{ten_khach}}" },
        });
        await user.click(screen.getByRole("button", { name: "Lưu draft" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/drafts/bot1/user/u1",
                expect.objectContaining({
                    method: "PUT",
                    body: JSON.stringify({
                        content: "Xin chao {{ten_khach}}",
                        templateId: undefined,
                        warnings: [
                            {
                                code: "placeholder",
                                severity: "warning",
                                message: "Còn placeholder chưa điền.",
                            },
                        ],
                    }),
                }),
            ),
        );
        expect(screen.getByText("Đã lưu draft.")).toBeInTheDocument();
    });

    it("generates an AI reply suggestion into the draft without saving or sending it", async () => {
        const fetchMock = createFetchMock({
            "/messages/bot1/thread/user/u1/ai-suggest": (init?: RequestInit) => {
                expect(init?.method).toBe("POST");
                expect(JSON.parse(String(init?.body))).toEqual({
                    instruction: "Nhấn mạnh còn hàng, hẹn MKT kiểm tra trước khi đăng",
                });
                return ok({ text: "Em chào chị, bên em còn hàng và có thể tư vấn thêm ạ." });
            },
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/ai-suggest"))).toBe(false);

        fireEvent.change(await screen.findByLabelText("Hướng dẫn AI"), {
            target: { value: "Nhấn mạnh còn hàng, hẹn MKT kiểm tra trước khi đăng" },
        });
        await user.click(await screen.findByRole("button", { name: "Gợi ý AI" }));

        expect(await screen.findByLabelText("Nội dung draft")).toHaveValue(
            "Em chào chị, bên em còn hàng và có thể tư vấn thêm ạ.",
        );
        expect(screen.getByText("Đã tạo gợi ý AI. Kiểm tra lại rồi lưu draft nếu phù hợp.")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/send"))).toBe(false);
        expect(
            fetchMock.mock.calls.some(([url, init]) => String(url) === "/messages/drafts/bot1/user/u1" && init?.method === "PUT"),
        ).toBe(false);
    });

    it("sends the selected draft only after explicit confirmation", async () => {
        const sentMessage = {
            message_id: "sent-ui-next",
            account_id: "bot1",
            thread_id: "u1",
            thread_type: "user",
            direction: "outbound",
            sender_name: "Bot One",
            message_text: "Em gui lai thong tin minh can.",
            sent_at: "2026-06-24T09:15:00.000Z",
            synced_at: "2026-06-24T09:15:00.000Z",
            updated_at: "2026-06-24T09:15:00.000Z",
        };
        const fetchMock = createFetchMock({
            "/messages/bot1/thread/user/u1/send": (init?: RequestInit) => {
                expect(init?.method).toBe("POST");
                expect(JSON.parse(String(init?.body))).toEqual({ text: "Em gui lai thong tin minh can." });
                return ok({ response: { msgId: "zalo-sent-ui-next" }, message: sentMessage });
            },
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));
        fireEvent.change(await screen.findByLabelText("Nội dung draft"), {
            target: { value: "  Em gui lai thong tin minh can.  " },
        });

        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/send"))).toBe(false);

        await user.click(screen.getByRole("button", { name: "Gửi thật" }));
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/send"))).toBe(false);

        await user.click(screen.getByRole("button", { name: "Xác nhận gửi" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/thread/user/u1/send",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ text: "Em gui lai thong tin minh can." }),
                }),
            ),
        );
        expect(screen.getByText("Đã gửi tin nhắn.")).toBeInTheDocument();
        expect(screen.getByText("Em gui lai thong tin minh can.", { selector: ".message-event p" })).toBeInTheDocument();
    });

    it("sends selected draft attachments as multipart only after confirmation", async () => {
        const sentBodies: FormData[] = [];
        const sentMessage = {
            message_id: "sent-ui-next-file",
            account_id: "bot1",
            thread_id: "u1",
            thread_type: "user",
            direction: "outbound",
            sender_name: "Bot One",
            message_text: "Em gui kem bao gia.",
            attachments: [{ fileName: "bao-gia.pdf", type: "application/pdf" }],
            sent_at: "2026-06-24T09:16:00.000Z",
            synced_at: "2026-06-24T09:16:00.000Z",
            updated_at: "2026-06-24T09:16:00.000Z",
        };
        const fetchMock = createFetchMock({
            "/messages/bot1/thread/user/u1/send": (init?: RequestInit) => {
                expect(init?.method).toBe("POST");
                expect(init?.body).toBeInstanceOf(FormData);
                sentBodies.push(init?.body as FormData);
                return ok({ response: { msgId: "zalo-sent-file" }, message: sentMessage });
            },
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();
        const file = new File(["pdf"], "bao-gia.pdf", { type: "application/pdf" });

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));
        fireEvent.change(await screen.findByLabelText("Nội dung draft"), {
            target: { value: "  Em gui kem bao gia.  " },
        });
        await user.upload(screen.getByLabelText("Đính kèm file"), file);

        await user.click(screen.getByRole("button", { name: "Gửi thật" }));
        expect(sentBodies).toHaveLength(0);

        await user.click(screen.getByRole("button", { name: "Xác nhận gửi" }));

        await waitFor(() => expect(sentBodies).toHaveLength(1));
        expect(sentBodies[0].get("text")).toBe("Em gui kem bao gia.");
        const attachments = sentBodies[0].getAll("attachments") as File[];
        expect(attachments).toHaveLength(1);
        expect(attachments[0].name).toBe("bao-gia.pdf");
        expect(screen.getByText("Đã gửi tin nhắn.")).toBeInTheDocument();
    });

    it("deletes a server draft for the selected conversation", async () => {
        const fetchMock = createFetchMock({
            "/messages/drafts/bot1/user/u1": (init?: RequestInit) => {
                if (init?.method === "DELETE") return ok({ deleted: true });

                return ok({
                    accountId: "bot1",
                    threadType: "user",
                    threadId: "u1",
                    content: "Can xoa",
                    warnings: [],
                    updatedAt: "2026-06-23T03:00:00.000Z",
                });
            },
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));
        await user.click(await screen.findByRole("button", { name: "Xóa draft" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/drafts/bot1/user/u1",
                expect.objectContaining({ method: "DELETE" }),
            ),
        );
        expect(screen.getByText("Đã xóa draft.")).toBeInTheDocument();
    });

    it("clears the active workspace on scope changes without patching the selected thread", async () => {
        const fetchMock = createFetchMock();
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));
        const workspace = screen.getByRole("region", { name: "Không gian xử lý hội thoại" });
        expect(within(workspace).getByRole("heading", { name: "Khach A" })).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Tất cả tài khoản" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/inbox/conversations?status=unhandled&limit=50&offset=0",
                expect.objectContaining({ method: "GET" }),
            ),
        );
        expect(within(workspace).getByRole("heading", { name: "Chưa chọn hội thoại" })).toBeInTheDocument();
        expect(within(workspace).queryByRole("button", { name: "Đánh dấu đã xử lý" })).not.toBeInTheDocument();
        expect(
            fetchMock.mock.calls.some(
                ([url, init]) => String(url) === "/messages/bot1/thread/user/u1" && init?.method === "PATCH",
            ),
        ).toBe(false);
    });

    it("marks the selected thread handled and refreshes conversations", async () => {
        const fetchMock = createFetchMock();
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));
        await user.click(await screen.findByRole("button", { name: "Đánh dấu đã xử lý" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/thread/user/u1",
                expect.objectContaining({
                    method: "PATCH",
                    body: JSON.stringify({ handled: true }),
                }),
            ),
        );
        await waitFor(() =>
            expect(fetchMock.mock.calls.filter(([url]) => String(url).startsWith("/messages/inbox/conversations")))
                .toHaveLength(2),
        );
        expect(screen.getByText("Đã xử lý hội thoại.")).toBeInTheDocument();
    });

    it("saves the latest selected thread message to CRM only after an explicit click", async () => {
        const fetchMock = createFetchMock({
            "/phase1/webhooks/zalo-event": (init?: RequestInit) => {
                expect(init?.method).toBe("POST");
                expect(JSON.parse(String(init?.body))).toEqual({
                    account_id: "bot1",
                    event_name: "message",
                    thread_id: "u1",
                    thread_type: "user",
                    sender_name: "Khach A",
                    message_text: "Can tu van them",
                    message_id: "m2",
                    sent_at: "2026-06-22T09:00:00.000Z",
                });
                return ok({
                    event: {
                        event_id: "evt_1",
                        account_id: "bot1",
                        thread_id: "u1",
                        thread_type: "user",
                    },
                });
            },
            "/phase1/zalo-crm/sync-conversation": (init?: RequestInit) => {
                expect(init?.method).toBe("POST");
                expect(JSON.parse(String(init?.body))).toEqual({
                    event_id: "evt_1",
                    account_id: "bot1",
                });
                return ok({ synced: true });
            },
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/webhooks/zalo-event")).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toBe(false);

        await user.click(await screen.findByRole("button", { name: "Lưu CRM" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/phase1/zalo-crm/sync-conversation",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ event_id: "evt_1", account_id: "bot1" }),
                }),
            ),
        );
        expect(screen.getByText("Đã lưu hội thoại vào CRM.")).toBeInTheDocument();
    });

    it("enqueues background recent sync for the selected account and shows queue status", async () => {
        const fetchMock = createFetchMock();
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await screen.findByRole("button", { name: /Khach A/i });
        await user.click(screen.getByRole("button", { name: "Đồng bộ gần đây" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/sync/recent",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ maxBatches: 5, background: true }),
                }),
            ),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/sync/recent/queue",
            expect.objectContaining({ method: "GET" }),
        );
        expect(screen.getByText(/Đã đưa vào hàng đợi/i)).toBeInTheDocument();
        expect(screen.getByText(/Đồng bộ nền: đang chạy 1, đang chờ 0/i)).toBeInTheDocument();
    });

    it("enqueues background recent sync for all active accounts in all-account scope", async () => {
        const fetchMock = createFetchMock();
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await screen.findByRole("button", { name: /Khach A/i });
        await user.click(screen.getByRole("button", { name: "Tất cả tài khoản" }));
        await user.click(screen.getByRole("button", { name: "Đồng bộ gần đây" }));

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/sync/recent",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ maxBatches: 5, background: true }),
                }),
            );
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot2/sync/recent",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ maxBatches: 5, background: true }),
                }),
            );
        });
        expect(screen.getByText(/Đã đưa vào hàng đợi: mới 2/i)).toBeInTheDocument();
    });

    it("does not reload the stale selected-account scope after recent sync completes", async () => {
        const selectedUrl = "/messages/inbox/conversations?accountId=bot1&status=unhandled&limit=50&offset=0";
        const allAccountsUrl = "/messages/inbox/conversations?status=unhandled&limit=50&offset=0";
        const syncUrl = "/messages/bot1/sync/recent";
        let resolveSync: ((response: Response) => void) | undefined;
        const syncPromise = new Promise<Response>((resolve) => {
            resolveSync = resolve;
        });
        const fetchMock = createFetchMock({
            [syncUrl]: () => syncPromise,
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();
        const countCalls = (url: string) => fetchMock.mock.calls.filter(([input]) => String(input) === url).length;

        renderMessagesPage();

        await waitFor(() => expect(countCalls(selectedUrl)).toBe(1));

        await user.click(screen.getByRole("button", { name: "Đồng bộ gần đây" }));
        await waitFor(() => expect(countCalls(syncUrl)).toBe(1));

        await user.click(screen.getByRole("button", { name: "Tất cả tài khoản" }));

        await waitFor(() => expect(countCalls(allAccountsUrl)).toBe(1));
        resolveSync?.(ok(enqueueSyncResponse("bot1")));

        await screen.findByText(/Đã (đưa vào hàng đợi|đồng bộ|hoàn tất)/i);
        expect(countCalls(selectedUrl)).toBe(1);
        expect(countCalls(allAccountsUrl)).toBe(1);
    });

    it("shows an empty conversation state", async () => {
        const fetchMock = createFetchMock({
            "/messages/inbox/conversations?accountId=bot1&status=unhandled&limit=50&offset=0": () =>
                ok({ items: [], total: 0, limit: 50, offset: 0 }),
            "/messages/inbox/conversations?accountId=bot1&status=all&limit=50&offset=0": () =>
                ok({ items: [], total: 0, limit: 50, offset: 0 }),
        });
        vi.stubGlobal("fetch", fetchMock);

        renderMessagesPage();

        const inbox = await screen.findByRole("region", { name: "Danh sách hội thoại" });
        expect(await within(inbox).findByText(/Chưa có hội thoại/i)).toBeInTheDocument();
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/inbox/conversations?accountId=bot1&status=all&limit=50&offset=0",
                expect.objectContaining({ method: "GET" }),
            ),
        );
    });

    it("falls back from empty unhandled conversations on every manual reload", async () => {
        const unhandledUrl = "/messages/inbox/conversations?accountId=bot1&status=unhandled&limit=50&offset=0";
        const allUrl = "/messages/inbox/conversations?accountId=bot1&status=all&limit=50&offset=0";
        const fetchMock = createFetchMock({
            [unhandledUrl]: () => ok({ items: [], total: 0, limit: 50, offset: 0 }),
            [allUrl]: () => ok({ items: [handledConversation], total: 1, limit: 50, offset: 0 }),
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await waitFor(() =>
            expect(fetchMock.mock.calls.filter(([url]) => String(url) === allUrl)).toHaveLength(1),
        );
        const initialConversation = await screen.findByRole("button", { name: /Khach A/i });
        expect(initialConversation).toBeInTheDocument();
        expect(within(initialConversation).getByText("Đã xử lý")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Tải lại danh sách" }));

        await waitFor(() =>
            expect(fetchMock.mock.calls.filter(([url]) => String(url) === allUrl).length).toBeGreaterThanOrEqual(2),
        );
        const reloadedConversation = screen.getByRole("button", { name: /Khach A/i });
        expect(reloadedConversation).toBeInTheDocument();
        expect(within(reloadedConversation).getByText("Đã xử lý")).toBeInTheDocument();
    });

    it("keeps recent sync disabled for stored offline accounts", async () => {
        const syncUrl = "/messages/bot1/sync/recent";
        const fetchMock = createFetchMock({
            "/accounts": () =>
                ok([{ accountId: "bot1", displayName: "Bot One", active: false, hasStoredCredentials: true }]),
            "/messages/inbox/conversations?accountId=bot1&status=unhandled&limit=50&offset=0": () =>
                ok({ items: [], total: 0, limit: 50, offset: 0 }),
            "/messages/inbox/conversations?accountId=bot1&status=all&limit=50&offset=0": () =>
                ok({ items: [], total: 0, limit: 50, offset: 0 }),
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/inbox/conversations?accountId=bot1&status=all&limit=50&offset=0",
                expect.objectContaining({ method: "GET" }),
            ),
        );
        const syncButton = screen.getByRole("button", { name: "Đồng bộ gần đây" });

        expect(syncButton).toBeDisabled();

        await user.click(syncButton);

        expect(fetchMock.mock.calls.some(([url]) => String(url) === syncUrl)).toBe(false);
    });

    it("shows conversation load errors", async () => {
        const fetchMock = createFetchMock({
            "/messages/inbox/conversations?accountId=bot1&status=unhandled&limit=50&offset=0": () =>
                error("inbox unavailable", 503),
        });
        vi.stubGlobal("fetch", fetchMock);

        renderMessagesPage();

        expect(await screen.findByText("Không tải được hội thoại: inbox unavailable")).toBeInTheDocument();
    });

    it("loads message diagnostics for the selected account without sending or blocking sync", async () => {
        const fetchMock = createFetchMock({
            "/messages/bot1/stats": () =>
                ok({
                    total: 12,
                    visible: 11,
                    hidden: 1,
                    pinned: 2,
                    threads: 4,
                    groups: 1,
                    users: 3,
                    inbound: 9,
                    outbound: 3,
                    lastSyncedAt: "2026-06-22T09:00:02.000Z",
                }),
            "/messages/bot1/sync-runs?limit=30": () =>
                ok([
                    {
                        sync_id: "sync_diag",
                        account_id: "bot1",
                        mode: "recent",
                        status: "success",
                        requested_limit: 5,
                        scanned_threads: 2,
                        fetched: 3,
                        inserted: 2,
                        updated: 1,
                        duplicates: 0,
                        errors: [],
                        started_at: "2026-06-22T09:00:00.000Z",
                    },
                ]),
            "/messages/bot1?q=tu+van&threadType=user&direction=inbound&includeHidden=true&limit=10": () =>
                ok({
                    items: [
                        {
                            message_id: "msg_diag",
                            account_id: "bot1",
                            thread_id: "u1",
                            thread_type: "user",
                            direction: "inbound",
                            sender_name: "Khach A",
                            message_text: "Can tu van them",
                            synced_at: "2026-06-22T09:00:01.000Z",
                            updated_at: "2026-06-22T09:00:01.000Z",
                        },
                    ],
                    total: 1,
                    limit: 10,
                    offset: 0,
                }),
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        expect(await screen.findByRole("heading", { name: "Diagnostics đồng bộ" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Diagnostics search"), { target: { value: "tu van" } });
        fireEvent.change(screen.getByLabelText("Diagnostics thread type"), { target: { value: "user" } });
        fireEvent.change(screen.getByLabelText("Diagnostics direction"), { target: { value: "inbound" } });
        fireEvent.click(screen.getByLabelText("Diagnostics include hidden"));

        await user.click(screen.getByRole("button", { name: "Tải diagnostics" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith("/messages/bot1/stats", expect.objectContaining({ method: "GET" })),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/bot1/sync-runs?limit=30",
            expect.objectContaining({ method: "GET" }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/bot1?q=tu+van&threadType=user&direction=inbound&includeHidden=true&limit=10",
            expect.objectContaining({ method: "GET" }),
        );
        expect(screen.getByText("12 total")).toBeInTheDocument();
        expect(screen.getByText("sync_diag")).toBeInTheDocument();
        expect(screen.getByText("Can tu van them")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/send"))).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith("/sync"))).toBe(false);
    });

    it("filters diagnostics to a raw message thread from the review list", async () => {
        const stats = {
            total: 2,
            visible: 2,
            hidden: 0,
            pinned: 0,
            threads: 2,
            groups: 0,
            users: 2,
            inbound: 2,
            outbound: 0,
        };
        const fetchMock = createFetchMock({
            "/messages/bot1/stats": () => ok(stats),
            "/messages/bot1/sync-runs?limit=30": () => ok([]),
            "/messages/bot1?limit=10": () =>
                ok({
                    items: [
                        {
                            message_id: "msg_u1",
                            account_id: "bot1",
                            thread_id: "u1",
                            thread_type: "user",
                            direction: "inbound",
                            sender_name: "Khach A",
                            message_text: "Can tu van them",
                            synced_at: "2026-06-22T09:00:01.000Z",
                            updated_at: "2026-06-22T09:00:01.000Z",
                        },
                        {
                            message_id: "msg_u2",
                            account_id: "bot1",
                            thread_id: "u2",
                            thread_type: "user",
                            direction: "inbound",
                            sender_name: "Khach B",
                            message_text: "Hoi ve bao gia",
                            synced_at: "2026-06-22T09:05:01.000Z",
                            updated_at: "2026-06-22T09:05:01.000Z",
                        },
                    ],
                    total: 2,
                    limit: 10,
                    offset: 0,
                }),
            "/messages/bot1?threadId=u1&limit=10": () =>
                ok({
                    items: [
                        {
                            message_id: "msg_u1_only",
                            account_id: "bot1",
                            thread_id: "u1",
                            thread_type: "user",
                            direction: "inbound",
                            sender_name: "Khach A",
                            message_text: "Thread u1 only",
                            synced_at: "2026-06-22T09:00:01.000Z",
                            updated_at: "2026-06-22T09:00:01.000Z",
                        },
                    ],
                    total: 1,
                    limit: 10,
                    offset: 0,
                }),
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await screen.findByRole("heading", { name: "Diagnostics đồng bộ" });
        await user.click(screen.getByRole("button", { name: "Tải diagnostics" }));
        expect(await screen.findByText("Can tu van them")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/messages/bot1?threadId=u1&limit=10")).toBe(
            false,
        );

        await user.click(screen.getByRole("button", { name: "Lọc thread raw message u1" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1?threadId=u1&limit=10",
                expect.objectContaining({ method: "GET" }),
            ),
        );
        expect(screen.getByLabelText("Diagnostics thread ID")).toHaveValue("u1");
        expect(screen.getByText("Thread u1 only")).toBeInTheDocument();
    });

    it("runs full message sync only after explicit confirmation", async () => {
        const syncRun = {
            sync_id: "sync_full_ui",
            account_id: "bot1",
            mode: "groups",
            status: "success",
            requested_limit: 50,
            scanned_threads: 2,
            fetched: 5,
            inserted: 2,
            updated: 2,
            duplicates: 1,
            errors: [],
            started_at: "2026-06-25T03:00:00.000Z",
            finished_at: "2026-06-25T03:00:03.000Z",
        };
        const fetchMock = createFetchMock({
            "/messages/bot1/sync": (init?: RequestInit) => {
                expect(init?.method).toBe("POST");
                expect(JSON.parse(String(init?.body))).toEqual({
                    mode: "groups",
                    threadType: "group",
                    limitPerThread: 50,
                    maxThreads: 25,
                });
                return ok({
                    run: syncRun,
                    stats: {
                        total: 20,
                        visible: 20,
                        hidden: 0,
                        pinned: 0,
                        threads: 4,
                        groups: 2,
                        users: 2,
                        inbound: 14,
                        outbound: 6,
                    },
                });
            },
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await screen.findByRole("heading", { name: "Diagnostics đồng bộ" });
        await user.click(screen.getByRole("button", { name: "Đồng bộ đầy đủ" }));

        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/messages/bot1/sync")).toBe(false);
        expect(screen.getByText("Chuẩn bị đồng bộ đầy đủ cho bot1.")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Xác nhận đồng bộ" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/sync",
                expect.objectContaining({ method: "POST" }),
            ),
        );
        expect(screen.getByText("Đồng bộ xong: mới 2, cập nhật 2, trùng 1.")).toBeInTheDocument();
        expect(screen.getByText("sync_full_ui")).toBeInTheDocument();
    });

    it("updates local raw message review metadata from diagnostics without sending", async () => {
        const fetchMock = createFetchMock({
            "/messages/bot1/stats": () =>
                ok({
                    total: 12,
                    visible: 11,
                    hidden: 1,
                    pinned: 2,
                    threads: 4,
                    groups: 1,
                    users: 3,
                    inbound: 9,
                    outbound: 3,
                }),
            "/messages/bot1/sync-runs?limit=30": () => ok([]),
            "/messages/bot1?includeHidden=true&limit=10": () =>
                ok({
                    items: [
                        {
                            message_id: "msg_diag",
                            account_id: "bot1",
                            thread_id: "u1",
                            thread_type: "user",
                            direction: "inbound",
                            sender_name: "Khach A",
                            message_text: "Can tu van them",
                            synced_at: "2026-06-22T09:00:01.000Z",
                            updated_at: "2026-06-22T09:00:01.000Z",
                            pinned: false,
                            note: "old note",
                        },
                    ],
                    total: 1,
                    limit: 10,
                    offset: 0,
                }),
            "/messages/bot1/msg_diag": (init?: RequestInit) => {
                if (init?.method === "PATCH") {
                    const body = JSON.parse(String(init.body));
                    return ok({
                        message_id: "msg_diag",
                        account_id: "bot1",
                        thread_id: "u1",
                        thread_type: "user",
                        direction: "inbound",
                        sender_name: "Khach A",
                        message_text: "Can tu van them",
                        synced_at: "2026-06-22T09:00:01.000Z",
                        updated_at: "2026-06-22T09:02:01.000Z",
                        ...body,
                    });
                }
                if (init?.method === "DELETE") {
                    return ok({
                        message_id: "msg_diag",
                        account_id: "bot1",
                        thread_id: "u1",
                        thread_type: "user",
                        direction: "inbound",
                        sender_name: "Khach A",
                        message_text: "Can tu van them",
                        synced_at: "2026-06-22T09:00:01.000Z",
                        updated_at: "2026-06-22T09:03:01.000Z",
                        hidden: true,
                    });
                }
                return error("Unhandled message mutation", 404);
            },
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await screen.findByRole("heading", { name: "Diagnostics đồng bộ" });
        fireEvent.click(screen.getByLabelText("Diagnostics include hidden"));
        await user.click(screen.getByRole("button", { name: "Tải diagnostics" }));
        await screen.findByText("Can tu van them");

        await user.click(screen.getByRole("button", { name: "Ghim raw message" }));
        fireEvent.change(screen.getByLabelText("Ghi chú raw message msg_diag"), {
            target: { value: "Follow up sau khi MKT check" },
        });
        await user.click(screen.getByRole("button", { name: "Lưu ghi chú raw message" }));
        await user.click(screen.getByRole("button", { name: "Ẩn raw message" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/msg_diag",
                expect.objectContaining({
                    method: "PATCH",
                    body: JSON.stringify({ pinned: true }),
                }),
            ),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/bot1/msg_diag",
            expect.objectContaining({
                method: "PATCH",
                body: JSON.stringify({ note: "Follow up sau khi MKT check" }),
            }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/bot1/msg_diag",
            expect.objectContaining({ method: "DELETE" }),
        );
        expect(screen.getByText("Đã ẩn")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/send"))).toBe(false);
    });

    it("preserves local raw note edits while a pin update resolves", async () => {
        let resolvePinUpdate: ((response: Response) => void) | undefined;
        const pinUpdate = new Promise<Response>((resolve) => {
            resolvePinUpdate = resolve;
        });
        const fetchMock = createFetchMock({
            "/messages/bot1/stats": () =>
                ok({
                    total: 12,
                    visible: 11,
                    hidden: 1,
                    pinned: 2,
                    threads: 4,
                    groups: 1,
                    users: 3,
                    inbound: 9,
                    outbound: 3,
                }),
            "/messages/bot1/sync-runs?limit=30": () => ok([]),
            "/messages/bot1?includeHidden=true&limit=10": () =>
                ok({
                    items: [
                        {
                            message_id: "msg_diag",
                            account_id: "bot1",
                            thread_id: "u1",
                            thread_type: "user",
                            direction: "inbound",
                            sender_name: "Khach A",
                            message_text: "Can tu van them",
                            synced_at: "2026-06-22T09:00:01.000Z",
                            updated_at: "2026-06-22T09:00:01.000Z",
                            pinned: false,
                            note: "old note",
                        },
                    ],
                    total: 1,
                    limit: 10,
                    offset: 0,
                }),
            "/messages/bot1/msg_diag": (init?: RequestInit) => {
                const body = JSON.parse(String(init?.body ?? "{}"));
                if (init?.method === "PATCH" && body.pinned === true) {
                    return pinUpdate;
                }
                if (init?.method === "PATCH" && "note" in body) {
                    return ok({
                        message_id: "msg_diag",
                        account_id: "bot1",
                        thread_id: "u1",
                        thread_type: "user",
                        direction: "inbound",
                        sender_name: "Khach A",
                        message_text: "Can tu van them",
                        synced_at: "2026-06-22T09:00:01.000Z",
                        updated_at: "2026-06-22T09:03:01.000Z",
                        pinned: true,
                        note: body.note,
                    });
                }

                return error("Unhandled message mutation", 404);
            },
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await screen.findByRole("heading", { name: "Diagnostics đồng bộ" });
        fireEvent.click(screen.getByLabelText("Diagnostics include hidden"));
        await user.click(screen.getByRole("button", { name: "Tải diagnostics" }));
        await screen.findByText("Can tu van them");

        await user.click(screen.getByRole("button", { name: "Ghim raw message" }));
        fireEvent.change(screen.getByLabelText("Ghi chú raw message msg_diag"), {
            target: { value: "Follow up sau khi MKT check" },
        });
        resolvePinUpdate?.(
            ok({
                message_id: "msg_diag",
                account_id: "bot1",
                thread_id: "u1",
                thread_type: "user",
                direction: "inbound",
                sender_name: "Khach A",
                message_text: "Can tu van them",
                synced_at: "2026-06-22T09:00:01.000Z",
                updated_at: "2026-06-22T09:02:01.000Z",
                pinned: true,
                note: "old note",
            }),
        );
        await screen.findByText("Đã ghim");
        await user.click(screen.getByRole("button", { name: "Lưu ghi chú raw message" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/msg_diag",
                expect.objectContaining({
                    method: "PATCH",
                    body: JSON.stringify({ note: "Follow up sau khi MKT check" }),
                }),
            ),
        );
        expect(screen.getByLabelText("Ghi chú raw message msg_diag")).toHaveValue("Follow up sau khi MKT check");
    });
});
