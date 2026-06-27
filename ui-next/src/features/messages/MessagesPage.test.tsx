import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountProvider } from "../accounts/AccountContext";
import { MessagesPage } from "./MessagesPage";
import type { MessageConversationSummary, MessageThreadResponse, SyncedMessage } from "./messageTypes";

type EventSourceListener = (event: MessageEvent) => void;

const eventSources: MockEventSource[] = [];

class MockEventSource {
    url: string;
    listeners = new Map<string, Set<EventSourceListener>>();
    close = vi.fn();

    constructor(url: string) {
        this.url = url;
        eventSources.push(this);
    }

    addEventListener(eventName: string, listener: EventSourceListener) {
        const listeners = this.listeners.get(eventName) ?? new Set<EventSourceListener>();
        listeners.add(listener);
        this.listeners.set(eventName, listeners);
    }

    removeEventListener(eventName: string, listener: EventSourceListener) {
        this.listeners.get(eventName)?.delete(listener);
    }

    dispatch(eventName: string, data: unknown) {
        const event = new MessageEvent(eventName, { data: JSON.stringify(data) });
        for (const listener of this.listeners.get(eventName) ?? []) {
            listener(event);
        }
    }
}

const accounts = [
    { accountId: "bot1", displayName: "Bot One", active: true },
    { accountId: "bot2", displayName: "Bot Two", active: true },
    { accountId: "bot3", displayName: "Bot Three", active: false },
];

const latestMessage: SyncedMessage = {
    message_id: "m2",
    account_id: "bot1",
    thread_id: "u1",
    thread_type: "user",
    direction: "inbound",
    sender_id: "u1",
    sender_name: "Khach A",
    message_text: "Can tu van them",
    message_type: "text",
    sent_at: "2026-06-22T09:00:00.000Z",
    synced_at: "2026-06-22T09:00:01.000Z",
    updated_at: "2026-06-22T09:00:01.000Z",
};

const conversation: MessageConversationSummary = {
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

const secondConversation: MessageConversationSummary = {
    account_id: "bot2",
    thread_id: "g2",
    thread_type: "group",
    thread_key: "bot2:group:g2",
    handled: true,
    message_count: 1,
    inbound_count: 1,
    outbound_count: 0,
    unhandled_count: 0,
    thread_label: "Nhom B",
    latest_message: {
        message_id: "m3",
        account_id: "bot2",
        thread_id: "g2",
        thread_type: "group",
        direction: "inbound",
        sender_name: "Minh",
        message_text: "Co hang moi khong?",
        sent_at: "2026-06-22T08:55:00.000Z",
        synced_at: "2026-06-22T08:55:01.000Z",
        updated_at: "2026-06-22T08:55:01.000Z",
    },
    latest_message_at: "2026-06-22T08:55:00.000Z",
};

const threadMessages: SyncedMessage[] = [
    latestMessage,
    {
        message_id: "m1",
        account_id: "bot1",
        thread_id: "u1",
        thread_type: "user",
        direction: "inbound",
        sender_id: "u1",
        sender_name: "Khach A",
        message_text: "Xin chao",
        message_type: "text",
        sent_at: "2026-06-22T08:58:00.000Z",
        synced_at: "2026-06-22T08:58:01.000Z",
        updated_at: "2026-06-22T08:58:01.000Z",
    },
];

const sentMessage: SyncedMessage = {
    message_id: "m_sent",
    account_id: "bot1",
    thread_id: "u1",
    thread_type: "user",
    direction: "outbound",
    sender_name: "Bot One",
    message_text: "Dạ em hỗ trợ ngay",
    message_type: "text",
    sent_at: "2026-06-22T09:01:00.000Z",
    synced_at: "2026-06-22T09:01:01.000Z",
    updated_at: "2026-06-22T09:01:01.000Z",
};

function threadResponse(items: SyncedMessage[] = threadMessages): MessageThreadResponse {
    return {
        items,
        total: items.length,
        state: {
            account_id: "bot1",
            thread_id: "u1",
            thread_type: "user",
            handled: false,
            updated_at: "2026-06-22T09:01:00.000Z",
        },
        limit: 50,
        offset: 0,
    };
}

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

function error(message: string, status = 500) {
    return new Response(JSON.stringify({ ok: false, error: message }), { status });
}

function parseBody(init?: RequestInit) {
    return JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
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
        if (url === "/messages/inbox/conversations?status=all&limit=50&offset=0") {
            return ok({ items: [conversation, secondConversation], total: 2, limit: 50, offset: 0 });
        }
        if (url === "/messages/bot1/thread/user/u1?limit=50&offset=0") {
            return ok(threadResponse());
        }
        if (url === "/messages/bot2/thread/group/g2?limit=50&offset=0") {
            return ok({
                items: [secondConversation.latest_message!],
                total: 1,
                state: {
                    account_id: "bot2",
                    thread_id: "g2",
                    thread_type: "group",
                    handled: true,
                    updated_at: "2026-06-22T08:56:00.000Z",
                },
                limit: 50,
                offset: 0,
            });
        }
        if (url === "/messages/bot1/thread/user/u1/send") {
            expect(init?.method).toBe("POST");
            return ok({ response: { ok: true }, message: sentMessage });
        }
        if (url === "/messages/bot1/thread/user/u1/ai-suggest") {
            expect(init?.method).toBe("POST");
            return ok({ text: "Dạ em gửi thông tin ngay ạ." });
        }
        if (url === "/messages/bot1/thread/user/u1" && init?.method === "PATCH") {
            return ok({
                account_id: "bot1",
                thread_id: "u1",
                thread_type: "user",
                handled: true,
                updated_at: "2026-06-22T09:05:00.000Z",
            });
        }
        if (url === "/phase1/webhooks/zalo-event") {
            expect(init?.method).toBe("POST");
            return ok({
                event: {
                    event_id: "event_1",
                    account_id: "bot1",
                    thread_id: "u1",
                    thread_type: "user",
                    created_at: "2026-06-22T09:06:00.000Z",
                },
            });
        }
        if (url === "/phase1/zalo-crm/sync-conversation") {
            expect(init?.method).toBe("POST");
            return ok({ synced: true });
        }
        if (url === "/messages/bot1/sync/recent") {
            expect(init?.method).toBe("POST");
            return ok({
                accepted: true,
                run: {
                    sync_id: "sync_1",
                    account_id: "bot1",
                    mode: "recent",
                    status: "running",
                    requested_limit: 5,
                    scanned_threads: 0,
                    fetched: 0,
                    inserted: 0,
                    updated: 0,
                    duplicates: 0,
                    errors: [],
                    started_at: "2026-06-22T09:07:00.000Z",
                },
                queue: {
                    maxConcurrent: 2,
                    runningCount: 0,
                    queuedCount: 1,
                    pendingCount: 1,
                    running: [],
                    queued: [],
                },
            });
        }

        return error(`Unhandled ${url}`, 404);
    });
}

function fetchCount(fetchMock: ReturnType<typeof vi.fn>, url: string) {
    return fetchMock.mock.calls.filter(([input]) => String(input) === url).length;
}

async function selectConversation(user: ReturnType<typeof userEvent.setup>) {
    await user.click(await screen.findByRole("button", { name: "Khach A bot1" }));
    await screen.findByText("Xin chao");
}

beforeEach(() => {
    eventSources.length = 0;
    vi.stubGlobal("EventSource", MockEventSource);
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("MessagesPage", () => {
    it("loads all conversations by default and opens EventSource listeners for every active account", async () => {
        const fetchMock = createFetchMock();
        vi.stubGlobal("fetch", fetchMock);

        renderMessagesPage();

        await screen.findByRole("button", { name: "Khach A bot1" });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/inbox/conversations?status=all&limit=50&offset=0",
            expect.objectContaining({ method: "GET" }),
        );
        await waitFor(() =>
            expect(eventSources.map((source) => source.url).sort()).toEqual(["/api/bot1/listen", "/api/bot2/listen"]),
        );
    });

    it("selects a conversation, loads its thread, and sends immediately", async () => {
        const fetchMock = createFetchMock();
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await selectConversation(user);
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/bot1/thread/user/u1?limit=50&offset=0",
            expect.objectContaining({ method: "GET" }),
        );

        await user.type(screen.getByRole("textbox", { name: "Nhập tin nhắn" }), "Dạ em hỗ trợ ngay");
        await user.click(screen.getByRole("button", { name: "Gửi" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/thread/user/u1/send",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ text: "Dạ em hỗ trợ ngay" }),
                }),
            ),
        );
        expect(await screen.findByText("Dạ em hỗ trợ ngay")).toBeInTheDocument();
    });

    it("clears the previous thread immediately when switching conversations", async () => {
        let resolveSecondThread: ((response: Response) => void) | undefined;
        const secondThreadRequest = new Promise<Response>((resolve) => {
            resolveSecondThread = resolve;
        });
        const fetchMock = createFetchMock({
            "/messages/bot2/thread/group/g2?limit=50&offset=0": () => secondThreadRequest,
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await selectConversation(user);
        expect(screen.getByText("Xin chao")).toBeInTheDocument();

        await user.click(await screen.findByRole("button", { name: "Nhom B bot2" }));

        expect(await screen.findByRole("heading", { name: "Nhom B" })).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByText("Xin chao")).not.toBeInTheDocument());
        expect(screen.getByText("Đang tải tin nhắn...")).toBeInTheDocument();

        resolveSecondThread?.(
            ok({
                items: [secondConversation.latest_message!],
                total: 1,
                limit: 50,
                offset: 0,
            }),
        );
        expect(await screen.findByText("Co hang moi khong?")).toBeInTheDocument();
    });

    it("disables the composer while an immediate send is pending", async () => {
        let resolveSend: ((response: Response) => void) | undefined;
        const sendRequest = new Promise<Response>((resolve) => {
            resolveSend = resolve;
        });
        const fetchMock = createFetchMock({
            "/messages/bot1/thread/user/u1/send": () => sendRequest,
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await selectConversation(user);
        await user.type(screen.getByRole("textbox", { name: "Nhập tin nhắn" }), "Dạ em hỗ trợ ngay");
        await user.click(screen.getByRole("button", { name: "Gửi" }));

        expect(screen.getByRole("textbox", { name: "Nhập tin nhắn" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Đang gửi" })).toBeDisabled();

        resolveSend?.(ok({ response: { ok: true }, message: sentMessage }));

        expect(await screen.findByText("Dạ em hỗ trợ ngay")).toBeInTheDocument();
    });

    it("does not duplicate an echoed sent message that realtime already loaded", async () => {
        const fetchMock = createFetchMock({
            "/messages/bot1/thread/user/u1?limit=50&offset=0": () => ok(threadResponse([sentMessage, ...threadMessages])),
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await selectConversation(user);
        await user.type(screen.getByRole("textbox", { name: "Nhập tin nhắn" }), "Dạ em hỗ trợ ngay");
        await user.click(screen.getByRole("button", { name: "Gửi" }));

        const log = screen.getByRole("log", { name: "Dòng tin nhắn" });
        await waitFor(() => expect(within(log).getAllByText("Dạ em hỗ trợ ngay")).toHaveLength(1));
    });

    it("does not apply a late AI suggestion after switching conversations", async () => {
        let resolveSuggestion: ((response: Response) => void) | undefined;
        const suggestionRequest = new Promise<Response>((resolve) => {
            resolveSuggestion = resolve;
        });
        const fetchMock = createFetchMock({
            "/messages/bot1/thread/user/u1/ai-suggest": () => suggestionRequest,
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await selectConversation(user);
        await user.click(screen.getByRole("button", { name: "Mở công cụ hội thoại" }));
        await user.click(await screen.findByRole("button", { name: "Gợi ý AI" }));
        await user.click(await screen.findByRole("button", { name: "Nhom B bot2" }));

        expect(await screen.findByRole("form", { name: "Gửi tin nhắn đến Nhom B qua bot2" })).toBeInTheDocument();

        resolveSuggestion?.(ok({ text: "Gợi ý của hội thoại cũ" }));

        await waitFor(() =>
            expect(screen.getByRole("textbox", { name: "Nhập tin nhắn" })).not.toHaveValue(
                "Gợi ý của hội thoại cũ",
            ),
        );
    });

    it("updates the active conversation ref synchronously before a pending AI suggestion resolves", async () => {
        let resolveSuggestion: ((response: Response) => void) | undefined;
        const suggestionRequest = new Promise<Response>((resolve) => {
            resolveSuggestion = resolve;
        });
        const fetchMock = createFetchMock({
            "/messages/bot1/thread/user/u1/ai-suggest": () => suggestionRequest,
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await selectConversation(user);
        await user.click(screen.getByRole("button", { name: "Mở công cụ hội thoại" }));
        await user.click(await screen.findByRole("button", { name: "Gợi ý AI" }));

        const switchPromise = user.click(await screen.findByRole("button", { name: "Nhom B bot2" }));
        resolveSuggestion?.(ok({ text: "Gợi ý vừa trễ vừa sát thời điểm đổi hội thoại" }));
        await switchPromise;

        expect(await screen.findByRole("form", { name: "Gửi tin nhắn đến Nhom B qua bot2" })).toBeInTheDocument();
        await waitFor(() =>
            expect(screen.getByRole("textbox", { name: "Nhập tin nhắn" })).not.toHaveValue(
                "Gợi ý vừa trễ vừa sát thời điểm đổi hội thoại",
            ),
        );
    });

    it("refreshes the current thread and conversation list from realtime events", async () => {
        const fetchMock = createFetchMock();
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await selectConversation(user);
        const listUrl = "/messages/inbox/conversations?status=all&limit=50&offset=0";
        const threadUrl = "/messages/bot1/thread/user/u1?limit=50&offset=0";
        const initialListFetches = fetchCount(fetchMock, listUrl);
        const initialThreadFetches = fetchCount(fetchMock, threadUrl);
        const bot1Listener = eventSources.find((source) => source.url === "/api/bot1/listen");

        bot1Listener?.dispatch("message", { threadId: "u1", threadType: "user" });

        await waitFor(() => expect(fetchCount(fetchMock, listUrl)).toBeGreaterThan(initialListFetches));
        await waitFor(() => expect(fetchCount(fetchMock, threadUrl)).toBeGreaterThan(initialThreadFetches));
    });

    it("runs drawer actions to set handled, suggest AI, save CRM, and sync recent", async () => {
        const fetchMock = createFetchMock();
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderMessagesPage();

        await selectConversation(user);
        await user.click(screen.getByRole("button", { name: "Mở công cụ hội thoại" }));
        const drawer = await screen.findByRole("dialog", { name: "Công cụ hội thoại Khach A" });

        await user.click(within(drawer).getByRole("button", { name: "Đánh dấu đã xử lý" }));
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/thread/user/u1",
                expect.objectContaining({
                    method: "PATCH",
                    body: JSON.stringify({ handled: true }),
                }),
            ),
        );
        expect(await screen.findByText("Đã cập nhật trạng thái hội thoại.")).toBeInTheDocument();

        await user.click(within(drawer).getByRole("button", { name: "Gợi ý AI" }));
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/thread/user/u1/ai-suggest",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ instruction: "Trả lời ngắn, lịch sự, không chốt đơn." }),
                }),
            ),
        );
        expect(await screen.findByRole("textbox", { name: "Nhập tin nhắn" })).toHaveValue(
            "Dạ em gửi thông tin ngay ạ.",
        );
        expect(screen.queryByRole("dialog", { name: "Công cụ hội thoại Khach A" })).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Mở công cụ hội thoại" }));
        const reopenedDrawer = await screen.findByRole("dialog", { name: "Công cụ hội thoại Khach A" });

        await user.click(within(reopenedDrawer).getByRole("button", { name: "Lưu CRM" }));
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/phase1/webhooks/zalo-event",
                expect.objectContaining({ method: "POST" }),
            ),
        );
        expect(
            parseBody(fetchMock.mock.calls.find(([url]) => String(url) === "/phase1/webhooks/zalo-event")?.[1]),
        ).toMatchObject({
            account_id: "bot1",
            thread_id: "u1",
            thread_type: "user",
            message_id: "m2",
            message_text: "Can tu van them",
        });
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/phase1/zalo-crm/sync-conversation",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ event_id: "event_1", account_id: "bot1" }),
                }),
            ),
        );
        expect(await screen.findByText("Đã lưu hội thoại sang CRM.")).toBeInTheDocument();

        await user.click(within(reopenedDrawer).getByRole("button", { name: "Đồng bộ gần đây" }));
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/bot1/sync/recent",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ maxBatches: 5, background: true }),
                }),
            ),
        );
        expect(await screen.findByText("Đã xếp lịch đồng bộ gần đây cho bot1.")).toBeInTheDocument();
    });
});
