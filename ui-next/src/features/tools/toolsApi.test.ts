import { afterEach, describe, expect, it, vi } from "vitest";
import { extractApiMethods, toolsApi } from "./toolsApi";

const openApi = {
    paths: {
        "/api/{accountId}/{method}": {
            post: {
                parameters: [
                    { name: "accountId", schema: { type: "string" } },
                    { name: "method", schema: { enum: ["sendMessage", "getOwnId", "getAllGroups"] } },
                ],
            },
        },
    },
};

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("toolsApi", () => {
    it("extracts sorted API methods from the OpenAPI generic proxy enum", () => {
        expect(extractApiMethods(openApi)).toEqual(["getAllGroups", "getOwnId", "sendMessage"]);
    });

    it("loads method status and calls the selected API method with args", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/method-status") return ok({ getOwnId: { status: "ok" } });
            if (url === "/api/bot1/getOwnId") {
                expect(init).toMatchObject({ method: "POST" });
                expect(JSON.parse(String(init?.body))).toEqual({ args: [] });
                return ok("111");
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.methodStatus()).resolves.toMatchObject({ getOwnId: { status: "ok" } });
        await expect(toolsApi.callMethod("bot1", "getOwnId", [])).resolves.toBe("111");
    });
});
