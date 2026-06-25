import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../../app/App";

const account = { accountId: "bot1", displayName: "Bot One", active: true, ownId: "111" };

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

class MockEventSource extends EventTarget {
    static instances: MockEventSource[] = [];

    readonly url: string;
    readyState = 0;
    close = vi.fn(() => {
        this.readyState = 2;
    });

    constructor(url: string | URL) {
        super();
        this.url = String(url);
        MockEventSource.instances.push(this);
    }
}

function dispatchSse(source: MockEventSource, event: string, data: unknown) {
    source.dispatchEvent(new MessageEvent(event, { data: JSON.stringify(data) }));
}

function mockFetch() {
    vi.stubGlobal(
        "fetch",
        vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/zalo-crm/config") {
                return ok({
                    base_url_configured: false,
                    sync_path: "/api/zca-js/conversations/sync",
                    mock_allowed: false,
                    has_secret: false,
                    has_org_id: false,
                    has_api_key: false,
                    timeout_ms: 15000,
                });
            }
            return ok([]);
        }),
    );
}

afterEach(() => {
    MockEventSource.instances = [];
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("EventsPage", () => {
    it("opens Events Monitor instead of the legacy placeholder without auto-connecting", async () => {
        mockFetch();
        vi.stubGlobal("EventSource", MockEventSource);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Sự kiện" }));

        expect(await screen.findByRole("heading", { name: "Events Monitor" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Module đang được chuẩn bị" })).not.toBeInTheDocument();
        expect(screen.getAllByText(/Disconnected/i).length).toBeGreaterThan(0);
        expect(MockEventSource.instances).toHaveLength(0);
    });

    it("loads ZaloCRM readiness in Events Monitor instead of linking back to the legacy listener UI", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/zalo-crm/config") {
                return ok({
                    base_url_configured: true,
                    sync_path: "/crm/sync",
                    mock_allowed: true,
                    has_secret: true,
                    has_org_id: false,
                    has_api_key: true,
                    timeout_ms: 20000,
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        vi.stubGlobal("EventSource", MockEventSource);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Sự kiện" }));

        expect(await screen.findByText("ZaloCRM readiness")).toBeInTheDocument();
        expect(screen.getByText("Base URL configured")).toBeInTheDocument();
        expect(screen.getByText("/crm/sync")).toBeInTheDocument();
        expect(screen.getByText("Mock sync allowed")).toBeInTheDocument();
        expect(screen.getByText("20,000ms")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/zalo-crm/config")).toBe(true);
        expect(screen.queryByRole("link", { name: /Advanced listener in UI cũ/i })).not.toBeInTheDocument();
    });

    it("points listener connection errors to Account Operations instead of the old UI", async () => {
        mockFetch();
        vi.stubGlobal("EventSource", MockEventSource);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Sự kiện" }));
        await user.click(await screen.findByRole("button", { name: /Connect listener/i }));

        act(() => {
            (MockEventSource.instances[0] as MockEventSource & { onerror?: () => void }).onerror?.();
        });

        expect(await screen.findByText("Listener connection error. Check Account Operations, then reconnect.")).toBeInTheDocument();
        expect(screen.queryByText(/old UI/i)).not.toBeInTheDocument();
    });

    it("loads Phase 1 notifications and updates customer stage only after operator clicks", async () => {
        let notifications = [
            {
                notification_id: "noti_1",
                type: "new_inbox",
                status: "sent",
                account_id: "bot1",
                thread_id: "uid_1",
                owner: "mkt",
                message: "Tin nhắn mới cần check",
                created_at: "2026-06-24T08:00:00.000Z",
            },
        ];
        let stageHistory = [
            {
                history_id: "stage_1",
                customer_id: "uid_1",
                old_stage: "new_lead",
                new_stage: "engaged",
                reason: "Đã trả lời",
                operator: "mkt",
                created_at: "2026-06-24T08:15:00.000Z",
            },
        ];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/zalo-crm/config") {
                return ok({
                    base_url_configured: true,
                    sync_path: "/crm/sync",
                    mock_allowed: false,
                    has_secret: true,
                    has_org_id: true,
                    has_api_key: false,
                    timeout_ms: 20000,
                });
            }
            if (url === "/phase1/notifications" && (!init || init.method === "GET")) return ok(notifications);
            if (url === "/phase1/customer-stage-history" && (!init || init.method === "GET")) return ok(stageHistory);
            if (url === "/phase1/notifications/test" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    type: "queue_failed",
                    account_id: "bot1",
                    thread_id: "uid_1",
                    owner: "mkt",
                    message: "Queue lỗi cần check",
                });
                notifications = [
                    {
                        notification_id: "noti_test",
                        type: "queue_failed",
                        status: "sent",
                        account_id: "bot1",
                        thread_id: "uid_1",
                        owner: "mkt",
                        message: "Queue lỗi cần check",
                        created_at: "2026-06-24T09:00:00.000Z",
                    },
                    ...notifications,
                ];
                return ok(notifications[0]);
            }
            if (url === "/phase1/customers/uid_1/stage?strict=true" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({
                    stage: "sales_ready",
                    reason: "Có nhu cầu",
                    operator: "mkt",
                    strict: true,
                });
                stageHistory = [
                    {
                        history_id: "stage_2",
                        customer_id: "uid_1",
                        old_stage: "engaged",
                        new_stage: "sales_ready",
                        reason: "Có nhu cầu",
                        operator: "mkt",
                        created_at: "2026-06-24T09:05:00.000Z",
                    },
                    ...stageHistory,
                ];
                return ok({
                    history: stageHistory[0],
                    updated: { phone_lead: false, group_members: 1 },
                });
            }
            if (url.includes("/notifications/test") || url.includes("/stage")) {
                throw new Error(`Unexpected CRM ops write: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        vi.stubGlobal("EventSource", MockEventSource);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Sự kiện" }));

        expect(await screen.findByRole("heading", { name: "Thông báo Phase 1" })).toBeInTheDocument();
        expect(screen.getByText("Tin nhắn mới cần check")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Giai đoạn khách hàng" })).toBeInTheDocument();
        expect(screen.getByText("uid_1")).toBeInTheDocument();
        expect(screen.getByText("new_lead → engaged")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/notifications/test")).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/stage?strict=true"))).toBe(false);

        fireEvent.change(screen.getByLabelText("Loại notification"), { target: { value: "queue_failed" } });
        fireEvent.change(screen.getByLabelText("Notification account"), { target: { value: "bot1" } });
        fireEvent.change(screen.getByLabelText("Notification thread"), { target: { value: "uid_1" } });
        fireEvent.change(screen.getByLabelText("Notification owner"), { target: { value: "mkt" } });
        fireEvent.change(screen.getByLabelText("Notification message"), { target: { value: "Queue lỗi cần check" } });
        await user.click(screen.getByRole("button", { name: "Gửi notification test" }));

        expect(await screen.findByText("Đã tạo notification noti_test.")).toBeInTheDocument();
        expect(screen.getByText("Queue lỗi cần check")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Customer ID"), { target: { value: "uid_1" } });
        fireEvent.change(screen.getByLabelText("Giai đoạn khách"), { target: { value: "sales_ready" } });
        fireEvent.change(screen.getByLabelText("Stage reason"), { target: { value: "Có nhu cầu" } });
        fireEvent.change(screen.getByLabelText("Stage operator"), { target: { value: "mkt" } });
        await user.click(screen.getByLabelText("Strict customer lookup"));
        await user.click(screen.getByRole("button", { name: "Cập nhật giai đoạn khách" }));

        expect(await screen.findByText("Đã cập nhật giai đoạn uid_1 thành sales_ready.")).toBeInTheDocument();
        expect(screen.getAllByText("sales_ready").length).toBeGreaterThan(0);
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/zalo-crm/sync-conversation",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("loads saved Phase 1 conversation events without syncing CRM", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/zalo-crm/config") {
                return ok({
                    base_url_configured: true,
                    sync_path: "/crm/sync",
                    mock_allowed: false,
                    has_secret: true,
                    has_org_id: true,
                    has_api_key: false,
                    timeout_ms: 20000,
                });
            }
            if (url === "/phase1/notifications") return ok([]);
            if (url === "/phase1/customer-stage-history") return ok([]);
            if (url === "/phase1/conversation-events") {
                expect(init?.method).toBe("GET");
                return ok([
                    {
                        event_id: "evt_saved_1",
                        account_id: "bot1",
                        thread_id: "group_1",
                        thread_type: "group",
                        direction: "inbound",
                        message_text: "Khach hoi gia si",
                        campaign_id: "camp_inbox",
                        source_id: "src_group",
                        zalo_crm_thread_url: "https://crm.local/thread/1",
                        created_at: "2026-06-25T08:00:00.000Z",
                    },
                ]);
            }
            if (url.includes("/sync-conversation") || url.includes("/notifications/test") || url.includes("/stage")) {
                throw new Error(`Saved conversation event panel must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        vi.stubGlobal("EventSource", MockEventSource);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Sự kiện" }));

        expect(await screen.findByRole("heading", { name: "Sự kiện Phase 1 đã lưu" })).toBeInTheDocument();
        expect(screen.getByText("Khach hoi gia si")).toBeInTheDocument();
        expect(screen.getByText("bot1 · group_1 · group")).toBeInTheDocument();
        expect(screen.getByText("camp_inbox · src_group")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Mở CRM evt_saved_1" })).toHaveAttribute(
            "href",
            "https://crm.local/thread/1",
        );
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toBe(false);
    });

    it("syncs a saved Phase 1 conversation event to CRM only after operator click", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/zalo-crm/config") {
                return ok({
                    base_url_configured: true,
                    sync_path: "/crm/sync",
                    mock_allowed: false,
                    has_secret: true,
                    has_org_id: true,
                    has_api_key: false,
                    timeout_ms: 20000,
                });
            }
            if (url === "/phase1/notifications") return ok([]);
            if (url === "/phase1/customer-stage-history") return ok([]);
            if (url === "/phase1/conversation-events") {
                expect(init?.method).toBe("GET");
                return ok([
                    {
                        event_id: "evt_saved_1",
                        account_id: "bot1",
                        thread_id: "group_1",
                        thread_type: "group",
                        direction: "inbound",
                        message_text: "Khach hoi gia si",
                        created_at: "2026-06-25T08:00:00.000Z",
                    },
                ]);
            }
            if (url === "/phase1/zalo-crm/sync-conversation" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    event_id: "evt_saved_1",
                    account_id: "bot1",
                });
                return ok({ mode: "mock", payload: { event_id: "evt_saved_1" } });
            }
            if (init?.method === "POST" || init?.method === "PATCH") {
                throw new Error(`Unexpected saved event write: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        vi.stubGlobal("EventSource", MockEventSource);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Sự kiện" }));

        expect(await screen.findByRole("heading", { name: "Sự kiện Phase 1 đã lưu" })).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toBe(false);

        await user.click(screen.getByRole("button", { name: "Đồng bộ CRM event đã lưu evt_saved_1" }));

        await waitFor(() =>
            expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toBe(true),
        );
        expect(screen.getByText("Đã đồng bộ CRM event đã lưu: evt_saved_1")).toBeInTheDocument();
    });

    it("connects to the selected account listener and records incoming SSE events", async () => {
        mockFetch();
        vi.stubGlobal("EventSource", MockEventSource);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Sự kiện" }));
        await user.click(await screen.findByRole("button", { name: /Connect listener/i }));

        expect(MockEventSource.instances).toHaveLength(1);
        expect(MockEventSource.instances[0].url).toBe("/api/bot1/listen");

        dispatchSse(MockEventSource.instances[0], "ready", { message: "Listener connected. Waiting for events..." });
        dispatchSse(MockEventSource.instances[0], "group_event", { groupId: "g-1", text: "Thanh vien moi" });

        expect(await screen.findByText(/Listener connected/i)).toBeInTheDocument();
        expect(await screen.findByText("group_event")).toBeInTheDocument();
        expect(screen.getByText(/Thanh vien moi/i)).toBeInTheDocument();
    });

    it("saves an incoming business listener event to Phase 1 only after operator click", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/webhooks/zalo-event" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual(
                    expect.objectContaining({
                        account_id: "bot1",
                        event_type: "group_event",
                        thread_id: "g-1",
                        thread_type: "group",
                        message_text: "Thanh vien moi",
                    }),
                );
                return ok({
                    event: {
                        event_id: "evt_saved_1",
                        account_id: "bot1",
                        thread_id: "g-1",
                        thread_type: "group",
                        message_text: "Thanh vien moi",
                    },
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        vi.stubGlobal("EventSource", MockEventSource);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Sự kiện" }));
        await user.click(await screen.findByRole("button", { name: /Connect listener/i }));
        dispatchSse(MockEventSource.instances[0], "ready", { message: "Listener connected. Waiting for events..." });
        dispatchSse(MockEventSource.instances[0], "group_event", {
            groupId: "g-1",
            text: "Thanh vien moi",
        });

        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/webhooks/zalo-event")).toBe(false);

        await user.click(await screen.findByRole("button", { name: /Lưu Phase 1 group_event/i }));

        await waitFor(() =>
            expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/webhooks/zalo-event")).toBe(true),
        );
        expect(screen.getByText("Đã lưu Phase 1: evt_saved_1")).toBeInTheDocument();
    });

    it("syncs a saved listener event to ZaloCRM only after the save click", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/webhooks/zalo-event" && init?.method === "POST") {
                return ok({
                    event: {
                        event_id: "evt_saved_1",
                        account_id: "bot1",
                        thread_id: "g-1",
                        thread_type: "group",
                        message_text: "Thanh vien moi",
                    },
                });
            }
            if (url === "/phase1/zalo-crm/sync-conversation" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    event_id: "evt_saved_1",
                    account_id: "bot1",
                });
                return ok({
                    synced: true,
                    event_id: "evt_saved_1",
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        vi.stubGlobal("EventSource", MockEventSource);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Sự kiện" }));
        await user.click(await screen.findByRole("button", { name: /Connect listener/i }));
        dispatchSse(MockEventSource.instances[0], "ready", { message: "Listener connected. Waiting for events..." });
        dispatchSse(MockEventSource.instances[0], "group_event", {
            groupId: "g-1",
            text: "Thanh vien moi",
        });

        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toBe(false);

        await user.click(await screen.findByRole("button", { name: /Lưu Phase 1 group_event/i }));
        await screen.findByText("Đã lưu Phase 1: evt_saved_1");

        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toBe(false);

        await user.click(await screen.findByRole("button", { name: /Đồng bộ CRM group_event/i }));

        await waitFor(() =>
            expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toBe(true),
        );
        expect(screen.getByText("Đã đồng bộ CRM: evt_saved_1")).toBeInTheDocument();
    });

    it("syncs a manual event ID to ZaloCRM only after operator click", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/zalo-crm/sync-conversation" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    event_id: "evt_manual_1",
                    account_id: "bot1",
                });
                return ok({
                    synced: true,
                    event_id: "evt_manual_1",
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        vi.stubGlobal("EventSource", MockEventSource);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Sự kiện" }));

        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toBe(false);
        expect(await screen.findByLabelText("Event ID CRM")).toHaveValue("");
        expect(screen.getByLabelText("Account ID CRM")).toHaveValue("bot1");

        await user.type(screen.getByLabelText("Event ID CRM"), "evt_manual_1");
        await user.click(screen.getByRole("button", { name: "Đồng bộ CRM thủ công" }));

        await waitFor(() =>
            expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toBe(true),
        );
        expect(screen.getByText("Đã đồng bộ CRM thủ công: evt_manual_1")).toBeInTheDocument();
    });

    it("disconnects and closes the active EventSource", async () => {
        mockFetch();
        vi.stubGlobal("EventSource", MockEventSource);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Sự kiện" }));
        await user.click(await screen.findByRole("button", { name: /Connect listener/i }));
        await user.click(screen.getByRole("button", { name: /Disconnect/i }));

        await waitFor(() => expect(MockEventSource.instances[0].close).toHaveBeenCalledTimes(1));
        expect(screen.getAllByText(/Disconnected/i).length).toBeGreaterThan(0);
    });
});
