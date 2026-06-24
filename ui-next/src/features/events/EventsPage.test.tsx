import { render, screen, waitFor } from "@testing-library/react";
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
