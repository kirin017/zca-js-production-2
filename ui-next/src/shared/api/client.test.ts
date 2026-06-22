import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "./client";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("apiRequest", () => {
    it("returns data for ok responses", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ ok: true, data: { count: 3 } }))));

        await expect(apiRequest<{ count: number }>("/phase1/dashboard")).resolves.toEqual({ count: 3 });
    });

    it("throws ApiError for API error responses", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => new Response(JSON.stringify({ ok: false, error: "accountId required" }), { status: 400 })),
        );

        await expect(apiRequest("/ui/mcp/tools")).rejects.toMatchObject({
            name: "ApiError",
            message: "accountId required",
            status: 400,
        });
    });

    it("throws ApiError for invalid JSON", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => new Response("not-json", { status: 502 })));

        await expect(apiRequest("/broken")).rejects.toBeInstanceOf(ApiError);
    });
});
