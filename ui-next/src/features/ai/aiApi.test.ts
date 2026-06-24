import { afterEach, describe, expect, it, vi } from "vitest";
import { aiApi, parseSseEventText } from "./aiApi";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

function stream(text: string) {
    return new Response(
        new ReadableStream({
            start(controller) {
                controller.enqueue(new TextEncoder().encode(text));
                controller.close();
            },
        }),
        { headers: { "Content-Type": "text/event-stream" } },
    );
}

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("aiApi", () => {
    it("reads and saves LLM config", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input) === "/ui/llm/config" && init?.method === "PUT") {
                expect(JSON.parse(String(init.body))).toMatchObject({
                    provider: "openai",
                    model: "gpt-4o-mini",
                    apiKey: "sk-test",
                });
                return ok({ provider: "openai", model: "gpt-4o-mini", hasKey: true });
            }
            return ok({ provider: "openrouter", model: "openai/gpt-oss-120b:free", hasKey: false });
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(aiApi.config()).resolves.toMatchObject({ provider: "openrouter", hasKey: false });
        await expect(
            aiApi.saveConfig({ provider: "openai", model: "gpt-4o-mini", apiKey: "sk-test" }),
        ).resolves.toMatchObject({ provider: "openai", hasKey: true });
    });

    it("loads usage, deletes keys, OpenRouter key usage, and reads MCP status", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/ui/llm/usage?limit=25") return ok({ totals: { requests: 2 }, today: { requests: 1 } });
            if (url === "/ui/llm/openrouter/key") {
                return ok({ data: { label: "marketing-key", usage: 42, limit_remaining: 12345 } });
            }
            if (url === "/ui/llm/key?provider=openrouter" && init?.method === "DELETE") {
                return ok({ provider: "openrouter", hasKey: false });
            }
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: true, toolCount: 12 } });
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(aiApi.usage(25)).resolves.toMatchObject({ totals: { requests: 2 } });
        await expect(aiApi.openRouterKeyUsage()).resolves.toMatchObject({
            data: { label: "marketing-key", limit_remaining: 12345 },
        });
        await expect(aiApi.deleteKey("openrouter")).resolves.toMatchObject({ provider: "openrouter", hasKey: false });
        await expect(aiApi.mcpStatus()).resolves.toMatchObject({ bot1: { connected: true, toolCount: 12 } });
    });

    it("manages Zalo and PayOS MCP sessions from the AI API", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/ui/mcp/zalo/status") return ok({ bot1: { connected: true, toolCount: 7 } });
            if (url === "/ui/mcp/payos/status") return ok({ connected: false, toolCount: 0 });
            if (url === "/ui/mcp/connect" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ accountId: "bot1" });
                return ok({ accountId: "bot1", toolCount: 7 });
            }
            if (url === "/ui/mcp/disconnect/bot1" && init?.method === "DELETE") return ok(null);
            if (url === "/ui/mcp/payos/connect" && init?.method === "POST") return ok({ toolCount: 3 });
            if (url === "/ui/mcp/payos/disconnect" && init?.method === "DELETE") return ok(null);
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(aiApi.zaloMcpStatus()).resolves.toMatchObject({ bot1: { connected: true, toolCount: 7 } });
        await expect(aiApi.payosMcpStatus()).resolves.toMatchObject({ connected: false, toolCount: 0 });
        await expect(aiApi.connectMcp("bot1")).resolves.toMatchObject({ accountId: "bot1", toolCount: 7 });
        await expect(aiApi.disconnectMcp("bot1")).resolves.toBeNull();
        await expect(aiApi.connectPayosMcp()).resolves.toMatchObject({ toolCount: 3 });
        await expect(aiApi.disconnectPayosMcp()).resolves.toBeNull();
    });

    it("parses chat SSE events from /ui/chat", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            expect(String(input)).toBe("/ui/chat");
            expect(init?.method).toBe("POST");
            expect(JSON.parse(String(init?.body))).toMatchObject({
                accountId: "bot1",
                messages: [{ role: "user", content: "Xin chao" }],
            });
            return stream(
                [
                    'data: {"type":"llm_delta","content":"Chao"}',
                    'data: {"type":"llm_done","message":{"role":"assistant","content":"Chao ban"}}',
                    "",
                ].join("\n\n"),
            );
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(aiApi.chat({ accountId: "bot1", messages: [{ role: "user", content: "Xin chao" }] })).resolves
            .toEqual([
                { type: "llm_delta", content: "Chao" },
                { type: "llm_done", message: { role: "assistant", content: "Chao ban" } },
            ]);
    });
});

describe("parseSseEventText", () => {
    it("ignores malformed data lines and returns JSON events", () => {
        expect(parseSseEventText('event: ping\ndata: 123\n\ndata: {"type":"done"}\n\ndata: nope')).toEqual([
            123,
            { type: "done" },
        ]);
    });
});
