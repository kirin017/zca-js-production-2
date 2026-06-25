import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../../app/App";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

function chatStream(content: string) {
    return new Response(
        new ReadableStream({
            start(controller) {
                controller.enqueue(
                    new TextEncoder().encode(
                        `data: {"type":"llm_done","message":{"role":"assistant","content":"${content}"}}\n\n`,
                    ),
                );
                controller.close();
            },
        }),
        { headers: { "Content-Type": "text/event-stream" } },
    );
}

function chatEventStream(events: unknown[]) {
    return new Response(
        new ReadableStream({
            start(controller) {
                controller.enqueue(
                    new TextEncoder().encode(events.map((event) => `data: ${JSON.stringify(event)}`).join("\n\n")),
                );
                controller.close();
            },
        }),
        { headers: { "Content-Type": "text/event-stream" } },
    );
}

const account = { accountId: "bot1", displayName: "Bot One", active: true, ownId: "111" };

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
});

describe("AiPage", () => {
    it("opens AI operations instead of the legacy placeholder", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async (input: RequestInfo | URL) => {
                const url = String(input);
                if (url === "/accounts") return ok([account]);
                if (url === "/phase1/invite-source-groups") return ok([]);
                if (url === "/ui/llm/config") {
                    return ok({
                        provider: "openrouter",
                        model: "openai/gpt-oss-120b:free",
                        baseUrl: "https://openrouter.ai/api/v1",
                        hasKey: false,
                        keySource: "none",
                        temperature: 0.2,
                        openRouter: {},
                    });
                }
                if (url.startsWith("/ui/llm/usage")) {
                    return ok({
                        totals: { requests: 3, failures: 1, totalTokens: 120 },
                        today: { requests: 1, failures: 0, totalTokens: 40 },
                        byProvider: {},
                        recent: [],
                    });
                }
                if (url === "/ui/mcp/zalo/status") return ok({ bot1: { connected: true, toolCount: 7 } });
                return ok({});
            }),
        );

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        expect(await screen.findByRole("heading", { name: "AI Operations" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Module đang được chuẩn bị" })).not.toBeInTheDocument();
        expect(await screen.findByText(/3 requests/i)).toBeInTheDocument();
        expect(await screen.findByText(/7 tools/i)).toBeInTheDocument();
    });

    it("saves provider config and runs a selected-account chat smoke", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/ui/llm/config" && init?.method !== "PUT") {
                return ok({
                    provider: "openrouter",
                    model: "openai/gpt-oss-120b:free",
                    baseUrl: "https://openrouter.ai/api/v1",
                    hasKey: false,
                    keySource: "none",
                    temperature: 0.2,
                    openRouter: {},
                });
            }
            if (url === "/ui/llm/config" && init?.method === "PUT") {
                expect(JSON.parse(String(init.body))).toMatchObject({
                    provider: "openai",
                    model: "gpt-4o-mini",
                    apiKey: "sk-test",
                });
                return ok({
                    provider: "openai",
                    model: "gpt-4o-mini",
                    baseUrl: "https://api.openai.com/v1",
                    hasKey: true,
                    keySource: "stored",
                    temperature: 0.2,
                    openRouter: {},
                });
            }
            if (url.startsWith("/ui/llm/usage")) {
                return ok({
                    totals: { requests: 0, failures: 0, totalTokens: 0 },
                    today: { requests: 0, failures: 0, totalTokens: 0 },
                    byProvider: {},
                    recent: [],
                });
            }
            if (url === "/ui/mcp/zalo/status") return ok({});
            if (url === "/ui/chat") return chatStream("Tra loi tu AI");
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        await screen.findByRole("heading", { name: "AI Operations" });
        await user.selectOptions(screen.getByLabelText(/Provider/i), "openai");
        fireEvent.change(screen.getByLabelText(/Model/i), { target: { value: "gpt-4o-mini" } });
        fireEvent.change(screen.getByLabelText(/API key/i), { target: { value: "sk-test" } });
        await user.click(screen.getByRole("button", { name: /Save config/i }));

        await waitFor(() => expect(screen.getByText(/Config saved/i)).toBeInTheDocument());

        fireEvent.change(screen.getByLabelText(/Chat prompt/i), { target: { value: "Xin chao" } });
        await user.click(screen.getByRole("button", { name: /Send chat/i }));

        expect(await screen.findByText("Tra loi tu AI")).toBeInTheDocument();
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/ui/chat",
                expect.objectContaining({
                    method: "POST",
                    body: expect.stringContaining('"accountId":"bot1"'),
                }),
            ),
        );
    });

    it("renders tool call and tool result events from chat stream", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/ui/llm/config") {
                return ok({
                    provider: "openrouter",
                    model: "openai/gpt-oss-120b:free",
                    baseUrl: "https://openrouter.ai/api/v1",
                    hasKey: true,
                    keySource: "stored",
                    temperature: 0.2,
                    openRouter: {},
                });
            }
            if (url.startsWith("/ui/llm/usage")) {
                return ok({
                    totals: { requests: 0, failures: 0, totalTokens: 0 },
                    today: { requests: 0, failures: 0, totalTokens: 0 },
                    byProvider: {},
                    recent: [],
                });
            }
            if (url === "/ui/mcp/zalo/status") return ok({ bot1: { connected: true, toolCount: 1 } });
            if (url === "/ui/chat") {
                return chatEventStream([
                    { type: "tool_call", name: "sendMessage", args: { threadId: "group-1", message: "Xin chao" } },
                    { type: "tool_result", name: "sendMessage", result: "ok", durationMs: 33 },
                    { type: "llm_done", message: { role: "assistant", content: "Da gui tin nhan." } },
                ]);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        await screen.findByRole("heading", { name: "AI Operations" });
        fireEvent.change(screen.getByLabelText(/Chat prompt/i), { target: { value: "Gui tin cho nhom" } });
        await user.click(screen.getByRole("button", { name: /Send chat/i }));

        expect(await screen.findByText("Da gui tin nhan.")).toBeInTheDocument();
        expect(screen.getByText("Tool events")).toBeInTheDocument();
        expect(screen.getAllByText("sendMessage").length).toBeGreaterThan(0);
        expect(screen.getByText(/group-1/i)).toBeInTheDocument();
        expect(screen.getByText(/33ms/i)).toBeInTheDocument();
        expect(screen.getByText("ok")).toBeInTheDocument();
    });

    it("renders legacy done events and run usage from chat stream", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/ui/llm/config") {
                return ok({
                    provider: "openrouter",
                    model: "openai/gpt-oss-120b:free",
                    baseUrl: "https://openrouter.ai/api/v1",
                    hasKey: true,
                    keySource: "stored",
                    temperature: 0.2,
                    openRouter: {},
                });
            }
            if (url.startsWith("/ui/llm/usage")) {
                return ok({
                    totals: { requests: 0, failures: 0, totalTokens: 0 },
                    today: { requests: 0, failures: 0, totalTokens: 0 },
                    byProvider: {},
                    recent: [],
                });
            }
            if (url === "/ui/mcp/zalo/status") return ok({ bot1: { connected: true, toolCount: 1 } });
            if (url === "/ui/chat") {
                return chatEventStream([
                    {
                        type: "llm_done",
                        tokens: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
                        costCredits: 0.001,
                        provider: "openrouter",
                        routedProvider: "deepinfra",
                    },
                    {
                        type: "done",
                        content: "Legacy final answer",
                        tokens: { prompt: 10, completion: 20, total: 30 },
                        costCredits: 0.001,
                        provider: "openrouter",
                        routedProvider: "deepinfra",
                        durationMs: 1234,
                    },
                ]);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        await screen.findByRole("heading", { name: "AI Operations" });
        fireEvent.change(screen.getByLabelText(/Chat prompt/i), { target: { value: "Tong ket buoi live" } });
        await user.click(screen.getByRole("button", { name: /Send chat/i }));

        expect(await screen.findByText("Legacy final answer")).toBeInTheDocument();
        expect(screen.getByText("Run summary")).toBeInTheDocument();
        expect(screen.getByText("10 prompt")).toBeInTheDocument();
        expect(screen.getByText("20 completion")).toBeInTheDocument();
        expect(screen.getByText("30 tokens")).toBeInTheDocument();
        expect(screen.getByText("0.001 credits")).toBeInTheDocument();
        expect(screen.getByText("openrouter:deepinfra")).toBeInTheDocument();
        expect(screen.getByText("1.2s")).toBeInTheDocument();
    });

    it("saves tabular tool results into the shared local dataset store", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/ui/llm/config") {
                return ok({
                    provider: "openrouter",
                    model: "openai/gpt-oss-120b:free",
                    baseUrl: "https://openrouter.ai/api/v1",
                    hasKey: true,
                    keySource: "stored",
                    temperature: 0.2,
                    openRouter: {},
                });
            }
            if (url.startsWith("/ui/llm/usage")) {
                return ok({
                    totals: { requests: 0, failures: 0, totalTokens: 0 },
                    today: { requests: 0, failures: 0, totalTokens: 0 },
                    byProvider: {},
                    recent: [],
                });
            }
            if (url === "/ui/mcp/zalo/status") return ok({ bot1: { connected: true, toolCount: 1 } });
            if (url === "/ui/chat") {
                return chatEventStream([
                    {
                        type: "tool_result",
                        name: "getAllGroups",
                        result: [
                            { group_id: "g1", group_name: "Group 1", total_member: 12 },
                            { group_id: "g2", group_name: "Group 2", total_member: 8 },
                        ],
                        durationMs: 44,
                    },
                    { type: "llm_done", message: { role: "assistant", content: "Da lay danh sach nhom." } },
                ]);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        await screen.findByRole("heading", { name: "AI Operations" });
        fireEvent.change(screen.getByLabelText(/Chat prompt/i), { target: { value: "Lay danh sach nhom" } });
        await user.click(screen.getByRole("button", { name: /Send chat/i }));

        expect(await screen.findByText("Da lay danh sach nhom.")).toBeInTheDocument();
        expect(screen.getByText(/Group 2/)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Save getAllGroups dataset" }));

        expect(await screen.findByText("Dataset saved from getAllGroups.")).toBeInTheDocument();
        const storedDatasets = localStorage.getItem("zca_ui_next_tools_datasets_v1") ?? "";
        expect(storedDatasets).toContain("Group 2");
        expect(storedDatasets).toContain('"accountId":"bot1"');
        expect(storedDatasets).toContain('"accountLabel":"Bot One"');
    });

    it("persists and clears selected-account chat history", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/ui/llm/config") {
                return ok({
                    provider: "openrouter",
                    model: "openai/gpt-oss-120b:free",
                    baseUrl: "https://openrouter.ai/api/v1",
                    hasKey: true,
                    keySource: "stored",
                    temperature: 0.2,
                    openRouter: {},
                });
            }
            if (url.startsWith("/ui/llm/usage")) {
                return ok({
                    totals: { requests: 0, failures: 0, totalTokens: 0 },
                    today: { requests: 0, failures: 0, totalTokens: 0 },
                    byProvider: {},
                    recent: [],
                });
            }
            if (url === "/ui/mcp/zalo/status") return ok({});
            if (url === "/ui/chat") return chatStream("Persisted answer");
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        const firstRender = render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        await screen.findByRole("heading", { name: "AI Operations" });
        fireEvent.change(screen.getByLabelText(/Chat prompt/i), { target: { value: "Remember this" } });
        await user.click(screen.getByRole("button", { name: /Send chat/i }));

        expect(await screen.findByText("Persisted answer")).toBeInTheDocument();
        await waitFor(() => expect(localStorage.getItem("zca-ui-next-ai-chat-v1")).toContain("Persisted answer"));

        firstRender.unmount();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        expect(await screen.findByText("Persisted answer")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Clear chat" }));

        expect(screen.queryByText("Persisted answer")).not.toBeInTheDocument();
        expect(screen.getByText("No chat run yet.")).toBeInTheDocument();
        expect(localStorage.getItem("zca-ui-next-ai-chat-v1") ?? "").not.toContain("Persisted answer");
    });

    it("restores stored account chat sessions and switches active conversation", async () => {
        localStorage.setItem(
            "zca_chat_session_store_v1",
            JSON.stringify({
                sessionsByAccount: {
                    bot1: [
                        {
                            id: "session-a",
                            title: "Launch content plan",
                            createdAt: "2026-06-25T08:00:00.000Z",
                            updatedAt: "2026-06-25T08:01:00.000Z",
                            messages: [
                                { role: "user", content: "Plan launch posts" },
                                { role: "assistant", content: "Draft launch answer" },
                            ],
                        },
                        {
                            id: "session-b",
                            title: "Follow up reseller",
                            createdAt: "2026-06-25T09:00:00.000Z",
                            updatedAt: "2026-06-25T09:01:00.000Z",
                            messages: [
                                { role: "user", content: "Follow up leads" },
                                { role: "assistant", content: "Draft follow-up answer" },
                            ],
                        },
                    ],
                },
                activeChatSessionIds: { bot1: "session-a" },
            }),
        );

        vi.stubGlobal(
            "fetch",
            vi.fn(async (input: RequestInfo | URL) => {
                const url = String(input);
                if (url === "/accounts") return ok([account]);
                if (url === "/phase1/invite-source-groups") return ok([]);
                if (url === "/ui/llm/config") {
                    return ok({
                        provider: "openrouter",
                        model: "openai/gpt-oss-120b:free",
                        baseUrl: "https://openrouter.ai/api/v1",
                        hasKey: true,
                        keySource: "stored",
                        temperature: 0.2,
                        openRouter: {},
                    });
                }
                if (url.startsWith("/ui/llm/usage")) {
                    return ok({
                        totals: { requests: 0, failures: 0, totalTokens: 0 },
                        today: { requests: 0, failures: 0, totalTokens: 0 },
                        byProvider: {},
                        recent: [],
                    });
                }
                if (url === "/ui/mcp/zalo/status") return ok({});
                return ok({});
            }),
        );

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        await screen.findByRole("heading", { name: "AI Operations" });
        expect(screen.getByRole("button", { name: /Launch content plan/i })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Follow up reseller/i })).toBeInTheDocument();
        expect(screen.getByText("Draft launch answer")).toBeInTheDocument();
        expect(screen.queryByText("Draft follow-up answer")).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Follow up reseller/i }));

        expect(screen.getByText("Draft follow-up answer")).toBeInTheDocument();
        expect(screen.queryByText("Draft launch answer")).not.toBeInTheDocument();
        expect(localStorage.getItem("zca-ui-next-ai-chat-sessions-v1")).toContain('"activeChatSessionIds":{"bot1":"session-b"}');
    });

    it("starts a new chat session and deletes it without erasing saved sessions", async () => {
        localStorage.setItem(
            "zca-ui-next-ai-chat-sessions-v1",
            JSON.stringify({
                sessionsByAccount: {
                    bot1: [
                        {
                            id: "session-a",
                            title: "Saved campaign thread",
                            createdAt: "2026-06-25T08:00:00.000Z",
                            updatedAt: "2026-06-25T08:01:00.000Z",
                            messages: [
                                { role: "user", content: "Keep this plan" },
                                { role: "assistant", content: "Saved answer" },
                            ],
                        },
                    ],
                },
                activeChatSessionIds: { bot1: "session-a" },
            }),
        );
        vi.spyOn(window, "confirm").mockReturnValue(true);

        vi.stubGlobal(
            "fetch",
            vi.fn(async (input: RequestInfo | URL) => {
                const url = String(input);
                if (url === "/accounts") return ok([account]);
                if (url === "/phase1/invite-source-groups") return ok([]);
                if (url === "/ui/llm/config") {
                    return ok({
                        provider: "openrouter",
                        model: "openai/gpt-oss-120b:free",
                        baseUrl: "https://openrouter.ai/api/v1",
                        hasKey: true,
                        keySource: "stored",
                        temperature: 0.2,
                        openRouter: {},
                    });
                }
                if (url.startsWith("/ui/llm/usage")) {
                    return ok({
                        totals: { requests: 0, failures: 0, totalTokens: 0 },
                        today: { requests: 0, failures: 0, totalTokens: 0 },
                        byProvider: {},
                        recent: [],
                    });
                }
                if (url === "/ui/mcp/zalo/status") return ok({});
                return ok({});
            }),
        );

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        await screen.findByRole("heading", { name: "AI Operations" });
        expect(screen.getByText("Saved answer")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "New chat" }));

        expect(screen.getByText("No chat run yet.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Saved campaign thread/i })).toBeInTheDocument();
        expect(screen.queryByText("Saved answer")).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Delete active session" }));

        expect(screen.getByText("Saved answer")).toBeInTheDocument();
        expect(localStorage.getItem("zca-ui-next-ai-chat-sessions-v1")).toContain("Saved campaign thread");
    });

    it("loads and saves OpenRouter advanced routing config", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/ui/llm/config" && init?.method !== "PUT") {
                return ok({
                    provider: "openrouter",
                    model: "openai/gpt-oss-120b:free",
                    baseUrl: "https://openrouter.ai/api/v1",
                    hasKey: true,
                    keySource: "stored",
                    referer: "http://localhost:3324",
                    appTitle: "ZCA Legacy",
                    temperature: 0.2,
                    openRouter: {
                        order: ["openai"],
                        only: ["deepinfra/turbo"],
                        allowFallbacks: true,
                        dataCollection: "deny",
                        requireParameters: false,
                        zdr: true,
                    },
                });
            }
            if (url === "/ui/llm/config" && init?.method === "PUT") {
                expect(JSON.parse(String(init.body))).toMatchObject({
                    provider: "openrouter",
                    referer: "https://mkt.example",
                    appTitle: "Marketing Bot",
                    openRouter: {
                        order: ["openai", "anthropic"],
                        only: ["openai"],
                        allowFallbacks: false,
                        dataCollection: "allow",
                        requireParameters: true,
                        zdr: false,
                    },
                });
                return ok({
                    provider: "openrouter",
                    model: "openai/gpt-oss-120b:free",
                    baseUrl: "https://openrouter.ai/api/v1",
                    hasKey: true,
                    keySource: "stored",
                    referer: "https://mkt.example",
                    appTitle: "Marketing Bot",
                    temperature: 0.2,
                    openRouter: {
                        order: ["openai", "anthropic"],
                        only: ["openai"],
                        allowFallbacks: false,
                        dataCollection: "allow",
                        requireParameters: true,
                        zdr: false,
                    },
                });
            }
            if (url.startsWith("/ui/llm/usage")) {
                return ok({
                    totals: { requests: 0, failures: 0, totalTokens: 0 },
                    today: { requests: 0, failures: 0, totalTokens: 0 },
                    byProvider: {},
                    recent: [],
                });
            }
            if (url === "/ui/mcp/zalo/status") return ok({});
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        await screen.findByRole("heading", { name: "AI Operations" });
        expect(screen.getByLabelText(/HTTP Referer/i)).toHaveValue("http://localhost:3324");
        expect(screen.getByLabelText(/App title/i)).toHaveValue("ZCA Legacy");
        expect(screen.getByLabelText(/OpenRouter order/i)).toHaveValue("openai");
        expect(screen.getByLabelText(/OpenRouter only/i)).toHaveValue("deepinfra/turbo");
        expect(screen.getByLabelText(/Fallback/i)).toHaveValue("true");
        expect(screen.getByLabelText(/Data collection/i)).toHaveValue("deny");
        expect(screen.getByLabelText(/Require parameters/i)).not.toBeChecked();
        expect(screen.getByLabelText(/ZDR only/i)).toBeChecked();

        fireEvent.change(screen.getByLabelText(/HTTP Referer/i), { target: { value: "https://mkt.example" } });
        fireEvent.change(screen.getByLabelText(/App title/i), { target: { value: "Marketing Bot" } });
        fireEvent.change(screen.getByLabelText(/OpenRouter order/i), { target: { value: "openai, anthropic" } });
        fireEvent.change(screen.getByLabelText(/OpenRouter only/i), { target: { value: "openai" } });
        await user.selectOptions(screen.getByLabelText(/Fallback/i), "false");
        await user.selectOptions(screen.getByLabelText(/Data collection/i), "allow");
        await user.click(screen.getByLabelText(/Require parameters/i));
        await user.click(screen.getByLabelText(/ZDR only/i));
        await user.click(screen.getByRole("button", { name: /Save config/i }));

        await waitFor(() => expect(screen.getByText(/Config saved/i)).toBeInTheDocument());
    });

    it("resets LLM usage only after an explicit confirmation", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/ui/llm/config") {
                return ok({
                    provider: "openrouter",
                    model: "openai/gpt-oss-120b:free",
                    baseUrl: "https://openrouter.ai/api/v1",
                    hasKey: true,
                    keySource: "stored",
                    temperature: 0.2,
                    openRouter: {},
                });
            }
            if (url === "/ui/llm/usage?limit=50") {
                return ok({
                    totals: { requests: 9, failures: 1, totalTokens: 300 },
                    today: { requests: 4, failures: 0, totalTokens: 120 },
                    byProvider: {},
                    recent: [],
                });
            }
            if (url === "/ui/llm/usage/reset" && init?.method === "POST") {
                return ok({
                    totals: { requests: 0, failures: 0, totalTokens: 0 },
                    today: { requests: 0, failures: 0, totalTokens: 0 },
                    byProvider: {},
                    recent: [],
                });
            }
            if (url === "/ui/mcp/zalo/status") return ok({});
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        expect(await screen.findByText(/9 requests total/i)).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/llm/usage/reset")).toBe(false);

        await user.click(screen.getByRole("button", { name: "Reset usage" }));
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/llm/usage/reset")).toBe(false);
        expect(screen.getByText(/Reset usage clears the local LLM usage counters/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Xác nhận reset usage" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/ui/llm/usage/reset",
                expect.objectContaining({ method: "POST" }),
            ),
        );
        expect(await screen.findByText(/Usage counters reset/i)).toBeInTheDocument();
        expect(screen.getByText(/0 requests total/i)).toBeInTheDocument();
    });

    it("renders provider breakdown and recent LLM usage records", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/ui/llm/config") {
                return ok({
                    provider: "openrouter",
                    model: "openai/gpt-oss-120b:free",
                    baseUrl: "https://openrouter.ai/api/v1",
                    hasKey: true,
                    keySource: "stored",
                    temperature: 0.2,
                    openRouter: {},
                });
            }
            if (url === "/ui/llm/usage?limit=50") {
                return ok({
                    totals: { requests: 5, failures: 1, totalTokens: 720, costCredits: 0.012 },
                    today: { requests: 2, failures: 0, promptTokens: 100, totalTokens: 220, costCredits: 0.004 },
                    byProvider: {
                        openrouter: { requests: 2, totalTokens: 320, costCredits: 0.006 },
                        openai: { requests: 3, totalTokens: 400, costCredits: 0.006 },
                    },
                    recent: [
                        {
                            id: "usage-1",
                            createdAt: "2026-06-25T08:00:00.000Z",
                            provider: "openrouter",
                            routedProvider: "deepinfra",
                            model: "openai/gpt-oss-120b:free",
                            source: "chat",
                            success: true,
                            totalTokens: 120,
                            costCredits: 0.002,
                        },
                        {
                            id: "usage-2",
                            createdAt: "2026-06-25T08:05:00.000Z",
                            provider: "openai",
                            model: "gpt-4o-mini",
                            source: "content-review",
                            success: false,
                            totalTokens: 0,
                            costCredits: 0,
                            error: "quota exceeded",
                        },
                    ],
                });
            }
            if (url === "/ui/mcp/zalo/status") return ok({});
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        await screen.findByRole("heading", { name: "AI Operations" });
        expect(screen.getByText("Provider breakdown")).toBeInTheDocument();
        expect(screen.getByText("Recent requests")).toBeInTheDocument();
        expect(screen.getByText("openrouter")).toBeInTheDocument();
        expect(screen.getByText(/320 tokens/)).toBeInTheDocument();
        expect(screen.getAllByText(/0.006 credits/).length).toBeGreaterThan(0);
        expect(screen.getByText("chat")).toBeInTheDocument();
        expect(screen.getByText("openrouter:deepinfra")).toBeInTheDocument();
        expect(screen.getByText("gpt-4o-mini")).toBeInTheDocument();
        expect(screen.getByText("quota exceeded")).toBeInTheDocument();
    });

    it("loads OpenRouter key usage only after an explicit refresh", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/ui/llm/config") {
                return ok({
                    provider: "openrouter",
                    model: "openai/gpt-oss-120b:free",
                    baseUrl: "https://openrouter.ai/api/v1",
                    hasKey: true,
                    keySource: "stored",
                    temperature: 0.2,
                    openRouter: {},
                });
            }
            if (url === "/ui/llm/usage?limit=50") {
                return ok({
                    totals: { requests: 2, failures: 0, totalTokens: 80 },
                    today: { requests: 2, failures: 0, totalTokens: 80 },
                    byProvider: {},
                    recent: [],
                });
            }
            if (url === "/ui/llm/openrouter/key") {
                return ok({
                    data: {
                        label: "marketing-key",
                        usage: 42,
                        usage_daily: 9,
                        usage_monthly: 42,
                        limit_remaining: 12345,
                        limit_reset: "2026-06-25T00:00:00Z",
                    },
                });
            }
            if (url === "/ui/mcp/zalo/status") return ok({});
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        await screen.findByRole("heading", { name: "AI Operations" });
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/llm/openrouter/key")).toBe(false);

        await user.click(screen.getByRole("button", { name: "Refresh key usage" }));

        await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/ui/llm/openrouter/key", expect.any(Object)));
        expect(await screen.findByText(/OpenRouter key usage loaded/i)).toBeInTheDocument();
        expect(screen.getByText("Limit remaining")).toBeInTheDocument();
        expect(screen.getByText("12345")).toBeInTheDocument();
        expect(screen.getByText("marketing-key")).toBeInTheDocument();
    });

    it("connects and disconnects Zalo and PayOS MCP from AI operations without the legacy MCP link", async () => {
        let zaloConnected = false;
        let payosConnected = false;
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/ui/llm/config") {
                return ok({
                    provider: "openrouter",
                    model: "openai/gpt-oss-120b:free",
                    baseUrl: "https://openrouter.ai/api/v1",
                    hasKey: true,
                    keySource: "stored",
                    temperature: 0.2,
                    openRouter: {},
                });
            }
            if (url === "/ui/llm/usage?limit=50") {
                return ok({
                    totals: { requests: 0, failures: 0, totalTokens: 0 },
                    today: { requests: 0, failures: 0, totalTokens: 0 },
                    byProvider: {},
                    recent: [],
                });
            }
            if (url === "/ui/mcp/zalo/status") {
                return ok({ bot1: { connected: zaloConnected, toolCount: zaloConnected ? 9 : 0 } });
            }
            if (url === "/ui/mcp/payos/status") {
                return ok({ connected: payosConnected, toolCount: payosConnected ? 3 : 0 });
            }
            if (url === "/ui/mcp/connect" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ accountId: "bot1" });
                zaloConnected = true;
                return ok({ accountId: "bot1", toolCount: 9 });
            }
            if (url === "/ui/mcp/disconnect/bot1" && init?.method === "DELETE") {
                zaloConnected = false;
                return ok(null);
            }
            if (url === "/ui/mcp/payos/connect" && init?.method === "POST") {
                payosConnected = true;
                return ok({ toolCount: 3 });
            }
            if (url === "/ui/mcp/payos/disconnect" && init?.method === "DELETE") {
                payosConnected = false;
                return ok(null);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "AI" }));

        await screen.findByRole("heading", { name: "AI Operations" });
        expect(screen.queryByRole("link", { name: /Advanced MCP in UI cũ/i })).not.toBeInTheDocument();
        expect(await screen.findByText("Zalo MCP not connected")).toBeInTheDocument();
        expect(screen.getByText("PayOS MCP not connected")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Connect Zalo MCP bot1" }));
        expect(await screen.findByText("Zalo MCP connected for bot1.")).toBeInTheDocument();
        expect(screen.getByText("Zalo MCP connected")).toBeInTheDocument();
        expect(screen.getByText("9 Zalo tools")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Connect PayOS MCP" }));
        expect(await screen.findByText("PayOS MCP connected.")).toBeInTheDocument();
        expect(screen.getByText("PayOS MCP connected")).toBeInTheDocument();
        expect(screen.getByText("3 PayOS tools")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Disconnect Zalo MCP bot1" }));
        expect(await screen.findByText("Zalo MCP disconnected for bot1.")).toBeInTheDocument();
        expect(screen.getByText("Zalo MCP not connected")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Disconnect PayOS MCP" }));
        expect(await screen.findByText("PayOS MCP disconnected.")).toBeInTheDocument();
        expect(screen.getByText("PayOS MCP not connected")).toBeInTheDocument();
    });
});
