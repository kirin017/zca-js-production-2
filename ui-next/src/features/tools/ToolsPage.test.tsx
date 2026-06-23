import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../../app/App";

const account = { accountId: "bot1", displayName: "Bot One", active: true, ownId: "111" };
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

function raw(data: unknown, init?: ResponseInit) {
    return new Response(JSON.stringify(data), init);
}

afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("ToolsPage", () => {
    it("opens API & Tools Hub instead of the legacy placeholder", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async (input: RequestInfo | URL) => {
                const url = String(input);
                if (url === "/accounts") return ok([account]);
                if (url === "/openapi.json") return raw(openApi);
                if (url === "/method-status") return ok({ getOwnId: { status: "ok" } });
                if (url === "/ui/mcp/status") return ok({ bot1: { connected: true, toolCount: 2 } });
                if (url === "/ui/mcp/tools?accountId=bot1") {
                    return raw([
                        {
                            type: "function",
                            function: {
                                name: "zalo_get_groups",
                                description: "Read groups",
                                parameters: { type: "object" },
                            },
                        },
                    ]);
                }
                return ok([]);
            }),
        );

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));

        expect(await screen.findByRole("heading", { name: "API & Tools Hub" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Module đang được chuẩn bị" })).not.toBeInTheDocument();
        expect(await screen.findByText(/3 methods/i)).toBeInTheDocument();
        expect(await screen.findByText(/2 tools/i)).toBeInTheDocument();
        expect(await screen.findByText("zalo_get_groups")).toBeInTheDocument();
    });

    it("runs a read-only method probe and blocks write methods", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getOwnId: { status: "ok" }, sendMessage: { status: "unknown" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/mcp/tools?accountId=bot1") return raw({ ok: false, error: "No tools available" }, { status: 404 });
            if (url === "/api/bot1/getOwnId") {
                expect(init).toMatchObject({ method: "POST" });
                expect(JSON.parse(String(init?.body))).toEqual({ args: [] });
                return ok("111");
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await user.click(await screen.findByRole("button", { name: /getOwnId/i }));
        await user.click(screen.getByRole("button", { name: /Run read-only probe/i }));

        expect((await screen.findAllByText(/"111"/)).length).toBeGreaterThan(0);

        fireEvent.change(screen.getByLabelText(/Search methods/i), { target: { value: "sendMessage" } });
        await user.click(screen.getByRole("button", { name: /sendMessage/i }));

        expect(screen.getByRole("button", { name: /Run read-only probe/i })).toBeDisabled();
        expect(screen.getAllByText(/Write method blocked/i).length).toBeGreaterThan(0);
    });

    it("records read-only probe history and restores a saved entry", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/api/bot1/getAllGroups") {
                expect(init).toMatchObject({ method: "POST" });
                expect(JSON.parse(String(init?.body))).toEqual({ args: [{ limit: 2 }] });
                return ok([{ id: "g1", name: "Group 1" }]);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        fireEvent.change(await screen.findByLabelText(/Search methods/i), { target: { value: "getAllGroups" } });
        await user.click(await screen.findByRole("button", { name: /getAllGroups/i }));
        fireEvent.change(screen.getByLabelText(/Args JSON array/i), { target: { value: '[{"limit":2}]' } });
        await user.click(screen.getByRole("button", { name: /Run read-only probe/i }));

        expect(await screen.findByText("Probe history")).toBeInTheDocument();
        const history = screen.getByLabelText("Probe history");
        expect(within(history).getByText("getAllGroups")).toBeInTheDocument();
        expect(within(history).getByText("success")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText(/Args JSON array/i), { target: { value: "[]" } });
        await user.click(screen.getByRole("button", { name: /Load history getAllGroups/i }));

        expect(screen.getByLabelText(/Args JSON array/i)).toHaveValue('[\n  {\n    "limit": 2\n  }\n]');
        expect(screen.getAllByText(/Group 1/i).length).toBeGreaterThan(0);

        await user.click(screen.getByRole("button", { name: /Clear history/i }));

        expect(within(history).getByText("No probe history yet.")).toBeInTheDocument();
    });

    it("connects and disconnects Zalo MCP for the selected account without auto-running on render", async () => {
        let connected = false;
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected, toolCount: connected ? 1 : 0 } });
            if (url === "/ui/mcp/tools?accountId=bot1") {
                if (!connected) return raw({ ok: false, error: "No tools available" }, { status: 404 });
                return raw([
                    {
                        type: "function",
                        function: {
                            name: "zalo_get_groups",
                            description: "Read groups",
                            parameters: { type: "object" },
                        },
                    },
                ]);
            }
            if (url === "/ui/mcp/connect" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ accountId: "bot1" });
                connected = true;
                return ok({ accountId: "bot1", toolCount: 1 });
            }
            if (url === "/ui/mcp/disconnect/bot1" && init?.method === "DELETE") {
                connected = false;
                return ok({});
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));

        expect(await screen.findByText(/MCP tools unavailable/i)).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/mcp/connect")).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/mcp/disconnect/bot1")).toBe(false);

        await user.click(await screen.findByRole("button", { name: /Connect MCP bot1/i }));

        expect(await screen.findByText("zalo_get_groups")).toBeInTheDocument();
        expect(screen.getAllByText(/Connected/i).length).toBeGreaterThan(0);
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/mcp/connect")).toBe(true);

        await user.click(await screen.findByRole("button", { name: /Disconnect MCP bot1/i }));

        expect(await screen.findByText(/MCP tools unavailable/i)).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/mcp/disconnect/bot1")).toBe(true);
    });
});
