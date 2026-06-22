import { afterEach, describe, expect, it, vi } from "vitest";
import { campaignApi } from "./campaignApi";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("campaignApi", () => {
    it("loads dashboard data", async () => {
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, data: { accounts: [] } })));
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.dashboard()).resolves.toEqual({ accounts: [] });
        expect(fetchMock).toHaveBeenCalledWith("/phase1/dashboard", expect.objectContaining({ method: "GET" }));
    });

    it("creates a source group through existing route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { group: { source_group_id: "src1" }, groups: [] },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.createSourceGroup({
            source_group_id: "src1",
            source_group_link: "https://zalo.me/g/abc",
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-source-groups",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ source_group_id: "src1", source_group_link: "https://zalo.me/g/abc" }),
            }),
        );
    });
});
