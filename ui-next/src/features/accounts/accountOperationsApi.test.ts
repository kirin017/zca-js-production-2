import { afterEach, describe, expect, it, vi } from "vitest";
import { accountOperationsApi, buildAccountQrLoginUrl } from "./accountOperationsApi";

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("accountOperationsApi", () => {
    it("deletes accounts through the existing account route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { accountId: "bot/1" },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(accountOperationsApi.remove("bot/1")).resolves.toEqual({ accountId: "bot/1" });
        expect(fetchMock).toHaveBeenCalledWith("/accounts/bot%2F1", expect.objectContaining({ method: "DELETE" }));
    });

    it("builds a QR relogin URL without starting the stream", () => {
        expect(buildAccountQrLoginUrl("bot/1")).toBe("/accounts/bot%2F1/login/qr");
        expect(buildAccountQrLoginUrl("bot/1", "http://proxy.local:8080")).toBe(
            "/accounts/bot%2F1/login/qr?proxyUrl=http%3A%2F%2Fproxy.local%3A8080",
        );
    });
});
