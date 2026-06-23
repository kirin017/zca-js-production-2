import { describe, expect, it, vi } from "vitest";
import { saveListenerEventToPhase1, syncListenerEventToCrm } from "./eventsApi";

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
});
