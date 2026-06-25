import { afterEach, describe, expect, it, vi } from "vitest";
import {
    getZaloCrmConfig,
    listConversationEvents,
    listCustomerStageHistory,
    listPhase1Notifications,
    saveListenerEventToPhase1,
    sendTestPhase1Notification,
    syncListenerEventToCrm,
    updateCustomerStage,
} from "./eventsApi";

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe("eventsApi", () => {
    it("saves a normalized listener event to the Phase 1 webhook route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            event: {
                                event_id: "evt1",
                                account_id: "bot1",
                                thread_id: "g1",
                                thread_type: "group",
                                message_text: "Thanh vien moi",
                            },
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            saveListenerEventToPhase1({
                account_id: "bot1",
                event_type: "group_event",
                thread_id: "g1",
                thread_type: "group",
                message_text: "Thanh vien moi",
            }),
        ).resolves.toEqual({
            event: {
                event_id: "evt1",
                account_id: "bot1",
                thread_id: "g1",
                thread_type: "group",
                message_text: "Thanh vien moi",
            },
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/webhooks/zalo-event",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    account_id: "bot1",
                    event_type: "group_event",
                    thread_id: "g1",
                    thread_type: "group",
                    message_text: "Thanh vien moi",
                }),
            }),
        );
    });

    it("syncs a saved listener event to the ZaloCRM conversation route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            synced: true,
                            event_id: "evt1",
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(syncListenerEventToCrm({ event_id: "evt1", account_id: "bot1" })).resolves.toEqual({
            synced: true,
            event_id: "evt1",
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/zalo-crm/sync-conversation",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    event_id: "evt1",
                    account_id: "bot1",
                }),
            }),
        );
    });

    it("loads ZaloCRM config readiness from the Phase 1 route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            base_url_configured: true,
                            sync_path: "/crm/sync",
                            mock_allowed: false,
                            has_secret: true,
                            has_org_id: true,
                            has_api_key: false,
                            timeout_ms: 20000,
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(getZaloCrmConfig()).resolves.toEqual({
            base_url_configured: true,
            sync_path: "/crm/sync",
            mock_allowed: false,
            has_secret: true,
            has_org_id: true,
            has_api_key: false,
            timeout_ms: 20000,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/zalo-crm/config",
            expect.objectContaining({
                method: "GET",
            }),
        );
    });

    it("loads saved Phase 1 conversation events without mutating CRM state", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/conversation-events") {
                expect(init).toMatchObject({ method: "GET" });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: [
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
                        ],
                    }),
                );
            }
            if (url.includes("/sync-conversation") || init?.method === "POST" || init?.method === "PATCH") {
                throw new Error(`Conversation event list must stay read-only: ${url}`);
            }
            return new Response(JSON.stringify({ ok: true, data: [] }));
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(listConversationEvents()).resolves.toMatchObject([
            {
                event_id: "evt_saved_1",
                account_id: "bot1",
                thread_id: "group_1",
                direction: "inbound",
                message_text: "Khach hoi gia si",
            },
        ]);
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/conversation-events",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("loads notifications and manages customer stage review routes explicitly", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/notifications") {
                expect(init).toMatchObject({ method: "GET" });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: [
                            {
                                notification_id: "noti_1",
                                type: "new_inbox",
                                status: "sent",
                                account_id: "bot1",
                                thread_id: "uid_1",
                                message: "Tin nhắn mới",
                                created_at: "2026-06-24T08:00:00.000Z",
                            },
                        ],
                    }),
                );
            }
            if (url === "/phase1/notifications/test" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    type: "queue_failed",
                    account_id: "bot1",
                    thread_id: "uid_1",
                    owner: "mkt",
                    message: "Queue lỗi cần check",
                });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            notification_id: "noti_test",
                            type: "queue_failed",
                            status: "sent",
                            account_id: "bot1",
                            thread_id: "uid_1",
                            owner: "mkt",
                            message: "Queue lỗi cần check",
                            created_at: "2026-06-24T09:00:00.000Z",
                        },
                    }),
                );
            }
            if (url === "/phase1/customer-stage-history") {
                expect(init).toMatchObject({ method: "GET" });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: [
                            {
                                history_id: "stage_1",
                                customer_id: "uid_1",
                                old_stage: "new_lead",
                                new_stage: "engaged",
                                reason: "Đã trả lời",
                                operator: "mkt",
                                created_at: "2026-06-24T08:15:00.000Z",
                            },
                        ],
                    }),
                );
            }
            if (url === "/phase1/customers/uid_1/stage?strict=true" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({
                    stage: "sales_ready",
                    reason: "Có nhu cầu",
                    operator: "mkt",
                    strict: true,
                });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            history: {
                                history_id: "stage_2",
                                customer_id: "uid_1",
                                old_stage: "engaged",
                                new_stage: "sales_ready",
                                reason: "Có nhu cầu",
                                operator: "mkt",
                                created_at: "2026-06-24T09:05:00.000Z",
                            },
                            updated: { phone_lead: false, group_members: 1 },
                        },
                    }),
                );
            }
            return new Response(JSON.stringify({ ok: true, data: {} }));
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(listPhase1Notifications()).resolves.toMatchObject([
            { notification_id: "noti_1", type: "new_inbox", status: "sent" },
        ]);
        await expect(
            sendTestPhase1Notification({
                type: "queue_failed",
                account_id: "bot1",
                thread_id: "uid_1",
                owner: "mkt",
                message: "Queue lỗi cần check",
            }),
        ).resolves.toMatchObject({ notification_id: "noti_test", type: "queue_failed" });
        await expect(listCustomerStageHistory()).resolves.toMatchObject([
            { history_id: "stage_1", customer_id: "uid_1", new_stage: "engaged" },
        ]);
        await expect(
            updateCustomerStage("uid_1", {
                stage: "sales_ready",
                reason: "Có nhu cầu",
                operator: "mkt",
                strict: true,
            }),
        ).resolves.toMatchObject({
            history: { history_id: "stage_2", customer_id: "uid_1", new_stage: "sales_ready" },
            updated: { group_members: 1 },
        });
    });
});
