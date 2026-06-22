import { afterEach, describe, expect, it, vi } from "vitest";
import { accountsApi } from "./accountsApi";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("accountsApi", () => {
    it("loads account summaries from /accounts", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: [{ accountId: "acc1", displayName: "Account One", active: true }],
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(accountsApi.list()).resolves.toEqual([
            { accountId: "acc1", displayName: "Account One", active: true },
        ]);
        expect(fetchMock).toHaveBeenCalledWith("/accounts", expect.objectContaining({ method: "GET" }));
    });
});
