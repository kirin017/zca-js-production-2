import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../../app/App";
import { formatDatasetDownloadDate } from "./ToolsPage";
import type { SharedToolDataset } from "./toolsApi";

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
    it("uses the local calendar date in dataset CSV filenames", () => {
        expect(formatDatasetDownloadDate("2026-06-23T17:15:00.000Z", "Asia/Saigon")).toBe("2026-06-24");
    });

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

    it("shows server health and readiness in the tools summary without posting on render", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/mcp/tools?accountId=bot1") return raw({ ok: false, error: "No tools available" }, { status: 404 });
            if (url === "/ui/mcp/payos/status") return ok({ connected: false, toolCount: 0 });
            if (url === "/ui/mcp/payos/tools") return raw({ ok: false, error: "PayOS MCP not connected" }, { status: 404 });
            if (url === "/payos/config") return ok({ enabled: false });
            if (url === "/payos/payments") return ok({ enabled: false, items: [] });
            if (url === "/healthz") {
                return raw({
                    ok: true,
                    runtimeMode: "local",
                    checks: {
                        dataDirWritable: { ok: true },
                        auditLogWritable: { ok: true },
                    },
                });
            }
            if (url === "/readyz") {
                return raw({
                    ready: false,
                    runtimeMode: "local",
                    checks: {
                        dataDirWritable: { ok: true },
                        auditLogWritable: { ok: false, message: "permission denied" },
                    },
                }, { status: 503 });
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Tools readiness must stay read-only on render: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));

        const summary = await screen.findByLabelText("Server health and readiness");
        expect(within(summary).getByText("Server readiness")).toBeInTheDocument();
        expect(within(summary).getByText("Not ready")).toBeInTheDocument();
        expect(within(summary).getByText("runtime local")).toBeInTheDocument();
        expect(within(summary).getByText("dataDirWritable")).toBeInTheDocument();
        expect(within(summary).getByText("auditLogWritable")).toBeInTheDocument();
        expect(within(summary).getByText("permission denied")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("filters API methods by saved probe status without posting on filter changes", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") {
                return ok({
                    getOwnId: { status: "ok" },
                    getAllGroups: { status: "error", error: "Permission denied" },
                    sendMessage: { status: "unknown" },
                });
            }
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/mcp/payos/status") return ok({ connected: false, toolCount: 0 });
            if (url === "/payos/config") return ok({ enabled: false });
            if (url === "/payos/payments") return ok({ enabled: false, items: [] });
            if (url === "/healthz") return raw({ ok: true, runtimeMode: "local", checks: {} });
            if (url === "/readyz") return raw({ ready: true, runtimeMode: "local", checks: {} });
            if (init?.method && init.method !== "GET") {
                throw new Error(`Method status filters must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));

        const methodList = await screen.findByLabelText("API methods");
        expect(within(methodList).getByText("getOwnId")).toBeInTheDocument();
        expect(within(methodList).getByText("getAllGroups")).toBeInTheDocument();
        expect(within(methodList).getByText("sendMessage")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Errors" }));
        expect(within(methodList).queryByText("getOwnId")).not.toBeInTheDocument();
        expect(within(methodList).getByText("getAllGroups")).toBeInTheDocument();
        expect(within(methodList).queryByText("sendMessage")).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Needs probe" }));
        expect(within(methodList).queryByText("getOwnId")).not.toBeInTheDocument();
        expect(within(methodList).queryByText("getAllGroups")).not.toBeInTheDocument();
        expect(within(methodList).getByText("sendMessage")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "OK" }));
        expect(within(methodList).getByText("getOwnId")).toBeInTheDocument();
        expect(within(methodList).queryByText("getAllGroups")).not.toBeInTheDocument();
        expect(within(methodList).queryByText("sendMessage")).not.toBeInTheDocument();

        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("shows an empty state when a method status filter has no matches", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") {
                return ok({
                    getOwnId: { status: "ok" },
                    getAllGroups: { status: "ok" },
                    sendMessage: { status: "ok" },
                });
            }
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/mcp/payos/status") return ok({ connected: false, toolCount: 0 });
            if (url === "/payos/config") return ok({ enabled: false });
            if (url === "/payos/payments") return ok({ enabled: false, items: [] });
            if (url === "/healthz") return raw({ ok: true, runtimeMode: "local", checks: {} });
            if (url === "/readyz") return raw({ ready: true, runtimeMode: "local", checks: {} });
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await screen.findByLabelText("API methods");
        await user.click(screen.getByRole("button", { name: "Errors" }));

        expect(await screen.findByText("No methods match the current filters.")).toBeInTheDocument();
    });

    it("runs a read-only method probe and requires explicit confirmation for write methods", async () => {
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
            if (url === "/api/bot1/sendMessage") {
                expect(init).toMatchObject({ method: "POST" });
                expect(JSON.parse(String(init?.body))).toEqual({
                    args: [{ threadId: "group1", message: "Xin chao" }],
                });
                return ok({ delivered: true, method: "sendMessage" });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        const writeRequests = () => fetchMock.mock.calls.filter(([input]) => String(input) === "/api/bot1/sendMessage");

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await user.click(await screen.findByRole("button", { name: /getOwnId/i }));
        await user.click(screen.getByRole("button", { name: /Run read-only probe/i }));

        expect((await screen.findAllByText(/"111"/)).length).toBeGreaterThan(0);

        fireEvent.change(screen.getByLabelText(/Search methods/i), { target: { value: "sendMessage" } });
        await user.click(screen.getByRole("button", { name: /sendMessage/i }));

        expect(screen.getByRole("button", { name: /Run read-only probe/i })).toBeDisabled();
        expect(screen.getAllByText(/Write method requires confirmation/i).length).toBeGreaterThan(0);
        expect(writeRequests()).toHaveLength(0);

        fireEvent.change(screen.getByLabelText(/Args JSON array/i), {
            target: { value: '[{"threadId":"group1","message":"Xin chao"}]' },
        });
        const runWriteButton = screen.getByRole("button", { name: /Run confirmed write method/i });
        expect(runWriteButton).toBeDisabled();

        fireEvent.change(screen.getByLabelText(/Write confirmation/i), { target: { value: "RUN" } });
        expect(runWriteButton).toBeDisabled();
        expect(writeRequests()).toHaveLength(0);

        fireEvent.change(screen.getByLabelText(/Write confirmation/i), { target: { value: "RUN WRITE METHOD" } });
        expect(runWriteButton).toBeEnabled();
        await user.click(runWriteButton);

        expect((await screen.findAllByText(/delivered/i)).length).toBeGreaterThan(0);
        expect(writeRequests()).toHaveLength(1);
    });

    it("bulk probes read-only methods and saves the method status catalog without running write methods", async () => {
        let savedStatus: unknown;
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status" && (!init || init.method === "GET")) {
                return ok({
                    getOwnId: { status: "unknown" },
                    getAllGroups: { status: "unknown" },
                    sendMessage: { status: "unknown" },
                });
            }
            if (url === "/method-status" && init?.method === "POST") {
                savedStatus = JSON.parse(String(init.body));
                return new Response(JSON.stringify({ ok: true }));
            }
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/mcp/tools?accountId=bot1") return raw({ ok: false, error: "No tools available" }, { status: 404 });
            if (url === "/api/bot1/getOwnId") {
                expect(init).toMatchObject({ method: "POST" });
                expect(JSON.parse(String(init?.body))).toEqual({ args: [] });
                return ok("111");
            }
            if (url === "/api/bot1/getAllGroups") {
                expect(init).toMatchObject({ method: "POST" });
                expect(JSON.parse(String(init?.body))).toEqual({ args: [] });
                return new Response(JSON.stringify({ ok: false, error: "Permission denied" }));
            }
            if (url === "/api/bot1/sendMessage") {
                throw new Error("bulk probe must not run sendMessage");
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await user.click(await screen.findByRole("button", { name: "Probe read-only methods" }));

        expect(await screen.findByText(/Probed 2 read-only methods/i)).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([input]) => String(input) === "/api/bot1/getOwnId")).toBe(true);
        expect(fetchMock.mock.calls.some(([input]) => String(input) === "/api/bot1/getAllGroups")).toBe(true);
        expect(fetchMock.mock.calls.some(([input]) => String(input) === "/api/bot1/sendMessage")).toBe(false);
        expect(savedStatus).toMatchObject({
            getOwnId: { status: "ok" },
            getAllGroups: { status: "error", error: "Permission denied" },
            sendMessage: { status: "unknown" },
        });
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

    it("saves a probe response as a local dataset preview and CSV", async () => {
        const createObjectURL = vi.fn(() => "blob:dataset");
        const revokeObjectURL = vi.fn();
        const clickDownload = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
        vi.stubGlobal("URL", { ...URL, createObjectURL, revokeObjectURL });
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/api/bot1/getAllGroups") {
                return ok([
                    { group_id: "g1", group_name: "Group 1", total_member: 12 },
                    { group_id: "g2", group_name: "Group 2", total_member: 8 },
                ]);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        fireEvent.change(await screen.findByLabelText(/Search methods/i), { target: { value: "getAllGroups" } });
        await user.click(await screen.findByRole("button", { name: /getAllGroups/i }));
        await user.click(screen.getByRole("button", { name: /Run read-only probe/i }));

        expect(await screen.findByText("Group 1")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Save response as dataset" }));

        expect(await screen.findByText(/Dataset saved from getAllGroups/i)).toBeInTheDocument();
        const datasets = screen.getByLabelText("Local datasets");
        expect(within(datasets).getByText(/getAllGroups/i)).toBeInTheDocument();
        expect(within(datasets).getByText(/2 rows/i)).toBeInTheDocument();
        expect(screen.getAllByText("group_name").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Group 2").length).toBeGreaterThan(0);
        expect(localStorage.getItem("zca_ui_next_tools_datasets_v1")).toContain("Group 2");

        await user.click(screen.getByRole("button", { name: /Download dataset CSV/i }));

        expect(createObjectURL).toHaveBeenCalled();
        expect(clickDownload).toHaveBeenCalled();
        expect(revokeObjectURL).toHaveBeenCalledWith("blob:dataset");

        await user.click(screen.getByRole("button", { name: "Delete selected dataset" }));

        expect(await screen.findByText("Dataset getAllGroups deleted.")).toBeInTheDocument();
        expect(within(datasets).getByText("No local datasets yet.")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Download dataset CSV/i })).not.toBeInTheDocument();
        expect(localStorage.getItem("zca_ui_next_tools_datasets_v1")).not.toContain("Group 2");
    });

    it("publishes the selected local dataset to the shared review workspace", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/api/bot1/getAllGroups") {
                return ok([{ group_id: "g1", group_name: "Group 1", total_member: 12 }]);
            }
            if (url === "/ui/tools/datasets" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                expect(body).toMatchObject({
                    accountId: "bot1",
                    accountLabel: "Bot One",
                    method: "getAllGroups",
                    title: "getAllGroups",
                    columns: ["group_id", "group_name", "total_member"],
                    rows: [{ group_id: "g1", group_name: "Group 1", total_member: 12 }],
                });
                return ok({ ...body, id: "shared_dataset_1", publishedAt: "2026-06-24T00:00:00.000Z" });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        fireEvent.change(await screen.findByLabelText(/Search methods/i), { target: { value: "getAllGroups" } });
        await user.click(await screen.findByRole("button", { name: /getAllGroups/i }));
        await user.click(screen.getByRole("button", { name: /Run read-only probe/i }));
        await user.click(await screen.findByRole("button", { name: "Save response as dataset" }));
        await user.click(await screen.findByRole("button", { name: "Publish shared dataset" }));

        expect(await screen.findByText("Shared dataset published: getAllGroups.")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/tools/datasets")).toBe(true);
    });

    it("loads shared datasets from the server review workspace", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/tools/datasets" && (!init || init.method === "GET")) {
                return ok([
                    {
                        id: "shared_dataset_1",
                        accountId: "phase1",
                        accountLabel: "Phase 1",
                        method: "phase1_phoneLeads",
                        title: "Khách SĐT",
                        createdAt: "2026-06-24T00:00:00.000Z",
                        publishedAt: "2026-06-24T00:01:00.000Z",
                        columns: ["phone", "name"],
                        rows: [{ phone: "0901000001", name: "Lead One" }],
                    },
                ]);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await user.click(await screen.findByRole("button", { name: "Refresh shared datasets" }));

        expect(await screen.findByText("Shared datasets loaded: 1.")).toBeInTheDocument();
        expect(screen.getByText("Shared review datasets")).toBeInTheDocument();
        const sharedDatasets = screen.getByLabelText("Shared datasets");
        expect(within(sharedDatasets).getByText("Khách SĐT")).toBeInTheDocument();
        expect(within(sharedDatasets).getByText(/1 rows · Phase 1/i)).toBeInTheDocument();
        expect(screen.getByDisplayValue("0901000001")).toBeInTheDocument();
        expect(screen.getByDisplayValue("Lead One")).toBeInTheDocument();
    });

    it("auto-loads shared review datasets when the tools page opens without mutating them", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/tools/datasets" && (!init || init.method === "GET")) {
                return ok([
                    {
                        id: "shared_dataset_members",
                        accountId: "phase1",
                        accountLabel: "Phase 1",
                        method: "phase1_group_members",
                        title: "Thành viên nhóm chiến dịch · group_abc",
                        createdAt: "2026-06-25T00:00:00.000Z",
                        publishedAt: "2026-06-25T00:01:00.000Z",
                        columns: ["zalo_uid", "name"],
                        rows: [{ zalo_uid: "uid_lan", name: "Lan" }],
                    },
                ]);
            }
            if (url.startsWith("/ui/tools/datasets") && init?.method && init.method !== "GET") {
                throw new Error(`Opening tools must not mutate shared datasets: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));

        expect((await screen.findAllByText("Thành viên nhóm chiến dịch · group_abc")).length).toBeGreaterThan(0);
        expect(screen.getByDisplayValue("uid_lan")).toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledWith("/ui/tools/datasets", expect.objectContaining({ method: "GET" }));
        expect(
            fetchMock.mock.calls.some(
                ([url, init]) => String(url).startsWith("/ui/tools/datasets") && init?.method && init.method !== "GET",
            ),
        ).toBe(false);
    });

    it("deletes the selected shared dataset from the server review workspace", async () => {
        let sharedDatasets = [
            {
                id: "shared_dataset_1",
                accountId: "phase1",
                accountLabel: "Phase 1",
                method: "phase1_phoneLeads",
                title: "Khách SĐT",
                createdAt: "2026-06-24T00:00:00.000Z",
                publishedAt: "2026-06-24T00:01:00.000Z",
                columns: ["phone", "name"],
                rows: [{ phone: "0901000001", name: "Lead One" }],
            },
        ];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/tools/datasets" && (!init || init.method === "GET")) return ok(sharedDatasets);
            if (url === "/ui/tools/datasets/shared_dataset_1" && init?.method === "DELETE") {
                sharedDatasets = [];
                return ok({ id: "shared_dataset_1", deleted: true });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await user.click(await screen.findByRole("button", { name: "Refresh shared datasets" }));
        expect((await screen.findAllByText("Khách SĐT")).length).toBeGreaterThan(0);

        await user.click(await screen.findByRole("button", { name: "Delete shared dataset" }));

        expect(await screen.findByText("Shared dataset deleted: Khách SĐT.")).toBeInTheDocument();
        expect(screen.getByText("No shared datasets loaded yet.")).toBeInTheDocument();
        expect(
            fetchMock.mock.calls.some(
                ([url, init]) => String(url) === "/ui/tools/datasets/shared_dataset_1" && init?.method === "DELETE",
            ),
        ).toBe(true);
    });

    it("renames the selected shared dataset from the review panel", async () => {
        let sharedDataset: SharedToolDataset = {
            id: "shared_dataset_1",
            accountId: "phase1",
            accountLabel: "Phase 1",
            method: "phase1_phoneLeads",
            title: "Khách SĐT",
            createdAt: "2026-06-24T00:00:00.000Z",
            publishedAt: "2026-06-24T00:01:00.000Z",
            updatedAt: undefined as string | undefined,
            columns: ["phone", "name"],
            rows: [{ phone: "0901000001", name: "Lead One" }],
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/tools/datasets" && (!init || init.method === "GET")) return ok([sharedDataset]);
            if (url === "/ui/tools/datasets/shared_dataset_1" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({ title: "Phone Leads Checked" });
                sharedDataset = {
                    ...sharedDataset,
                    title: "Phone Leads Checked",
                    updatedAt: "2026-06-24T00:02:00.000Z",
                };
                return ok(sharedDataset);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await user.click(await screen.findByRole("button", { name: "Refresh shared datasets" }));
        fireEvent.change(await screen.findByLabelText("Shared dataset title"), {
            target: { value: "Phone Leads Checked" },
        });
        await user.click(await screen.findByRole("button", { name: "Rename shared dataset" }));

        expect(await screen.findByText("Shared dataset renamed: Phone Leads Checked.")).toBeInTheDocument();
        expect(screen.getAllByText("Phone Leads Checked").length).toBeGreaterThan(0);
        expect(fetchMock.mock.calls.some(([url, init]) => String(url) === "/ui/tools/datasets/shared_dataset_1" && init?.method === "PATCH")).toBe(
            true,
        );
    });

    it("edits shared dataset cells from the review panel", async () => {
        let sharedDataset: SharedToolDataset = {
            id: "shared_dataset_1",
            accountId: "phase1",
            accountLabel: "Phase 1",
            method: "phase1_phoneLeads",
            title: "Khách SĐT",
            createdAt: "2026-06-24T00:00:00.000Z",
            publishedAt: "2026-06-24T00:01:00.000Z",
            updatedAt: undefined as string | undefined,
            columns: ["phone", "name"],
            rows: [{ phone: "0901000001", name: "Lead One" }],
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/tools/datasets" && (!init || init.method === "GET")) return ok([sharedDataset]);
            if (url === "/ui/tools/datasets/shared_dataset_1" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({
                    rows: [{ phone: "0901000001", name: "Lead Checked" }],
                });
                sharedDataset = {
                    ...sharedDataset,
                    rows: [{ phone: "0901000001", name: "Lead Checked" }],
                    updatedAt: "2026-06-24T00:03:00.000Z",
                };
                return ok(sharedDataset);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await user.click(await screen.findByRole("button", { name: "Refresh shared datasets" }));
        const nameCell = await screen.findByLabelText("Shared dataset cell name row 1");
        nameCell.focus();
        fireEvent.change(nameCell, { target: { value: "Lead Checked" } });
        expect(screen.getByLabelText("Shared dataset cell name row 1")).toHaveFocus();
        await user.click(await screen.findByRole("button", { name: "Save shared rows" }));

        expect(await screen.findByText("Shared dataset rows saved: Khách SĐT.")).toBeInTheDocument();
        expect(screen.getAllByDisplayValue("Lead Checked").length).toBeGreaterThan(0);
        expect(fetchMock.mock.calls.some(([url, init]) => String(url) === "/ui/tools/datasets/shared_dataset_1" && init?.method === "PATCH")).toBe(
            true,
        );
    });

    it("adds and removes shared dataset rows before saving", async () => {
        let sharedDataset = {
            id: "shared_dataset_1",
            accountId: "phase1",
            accountLabel: "Phase 1",
            method: "phase1_phoneLeads",
            title: "Khách SĐT",
            createdAt: "2026-06-24T00:00:00.000Z",
            publishedAt: "2026-06-24T00:01:00.000Z",
            updatedAt: undefined as string | undefined,
            columns: ["phone", "name"],
            rows: [
                { phone: "0901000001", name: "Lead One" },
                { phone: "0901000002", name: "Lead Two" },
            ],
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/tools/datasets" && (!init || init.method === "GET")) return ok([sharedDataset]);
            if (url === "/ui/tools/datasets/shared_dataset_1" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({
                    rows: [
                        { phone: "0901000002", name: "Lead Two" },
                        { phone: "0901000003", name: "Lead Three" },
                    ],
                });
                sharedDataset = {
                    ...sharedDataset,
                    rows: [
                        { phone: "0901000002", name: "Lead Two" },
                        { phone: "0901000003", name: "Lead Three" },
                    ],
                    updatedAt: "2026-06-24T00:04:00.000Z",
                };
                return ok(sharedDataset);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await user.click(await screen.findByRole("button", { name: "Refresh shared datasets" }));
        await user.click(await screen.findByRole("button", { name: "Remove shared row 1" }));
        await user.click(await screen.findByRole("button", { name: "Add shared row" }));
        fireEvent.change(await screen.findByLabelText("Shared dataset cell phone row 2"), {
            target: { value: "0901000003" },
        });
        fireEvent.change(await screen.findByLabelText("Shared dataset cell name row 2"), {
            target: { value: "Lead Three" },
        });
        await user.click(await screen.findByRole("button", { name: "Save shared rows" }));

        expect(await screen.findByText("Shared dataset rows saved: Khách SĐT.")).toBeInTheDocument();
        expect(screen.getByDisplayValue("Lead Three")).toBeInTheDocument();
    });

    it("renames, adds, and removes shared dataset columns before saving", async () => {
        let sharedDataset: SharedToolDataset = {
            id: "shared_dataset_1",
            accountId: "phase1",
            accountLabel: "Phase 1",
            method: "phase1_phoneLeads",
            title: "Khách SĐT",
            createdAt: "2026-06-24T00:00:00.000Z",
            publishedAt: "2026-06-24T00:01:00.000Z",
            updatedAt: undefined as string | undefined,
            columns: ["phone", "name", "source"],
            rows: [{ phone: "0901000001", name: "Lead One", source: "Group A" }],
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/tools/datasets" && (!init || init.method === "GET")) return ok([sharedDataset]);
            if (url === "/ui/tools/datasets/shared_dataset_1" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({
                    columns: ["phone", "full_name", "note"],
                    rows: [{ phone: "0901000001", full_name: "Lead One", note: "Ready" }],
                });
                sharedDataset = {
                    ...sharedDataset,
                    columns: ["phone", "full_name", "note"],
                    rows: [{ phone: "0901000001", full_name: "Lead One", note: "Ready" }],
                    updatedAt: "2026-06-24T00:05:00.000Z",
                };
                return ok(sharedDataset);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await user.click(await screen.findByRole("button", { name: "Refresh shared datasets" }));
        fireEvent.change(await screen.findByLabelText("Shared dataset column 2"), { target: { value: "full_name" } });
        await user.click(await screen.findByRole("button", { name: "Remove shared column source" }));
        await user.click(await screen.findByRole("button", { name: "Add shared column" }));
        fireEvent.change(await screen.findByLabelText("Shared dataset column 3"), { target: { value: "note" } });
        fireEvent.change(await screen.findByLabelText("Shared dataset cell note row 1"), { target: { value: "Ready" } });
        await user.click(await screen.findByRole("button", { name: "Save shared rows" }));

        expect(await screen.findByText("Shared dataset rows saved: Khách SĐT.")).toBeInTheDocument();
        expect(screen.getByDisplayValue("full_name")).toBeInTheDocument();
        expect(screen.getByDisplayValue("Ready")).toBeInTheDocument();
    });

    it("keeps the shared dataset panel usable when the server response is not an array", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/tools/datasets" && (!init || init.method === "GET")) return ok({});
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await user.click(await screen.findByRole("button", { name: "Refresh shared datasets" }));

        expect(await screen.findByText("Shared datasets loaded: 0.")).toBeInTheDocument();
        expect(screen.getByText("No shared datasets loaded yet.")).toBeInTheDocument();
    });

    it("loads the Phase 1 action queue as a local dataset", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/phase1/action-queue") {
                return ok([
                    {
                        action_id: "act_1",
                        type: "send_message",
                        status: "queued",
                        target_id: "uid_1",
                    },
                ]);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        await user.click(await screen.findByRole("button", { name: "Load Phase 1 action queue dataset" }));

        expect(await screen.findByText("Dataset loaded from Hàng đợi thao tác.")).toBeInTheDocument();
        const datasets = screen.getByLabelText("Local datasets");
        expect(within(datasets).getByText(/Hàng đợi thao tác/i)).toBeInTheDocument();
        expect(within(datasets).getByText(/1 rows/i)).toBeInTheDocument();
        expect(screen.getAllByText("action_id").length).toBeGreaterThan(0);
        expect(screen.getAllByText("act_1").length).toBeGreaterThan(0);
        expect(localStorage.getItem("zca_ui_next_tools_datasets_v1")).toContain("act_1");
    });

    it("loads the remaining legacy Phase 1 quick datasets as local datasets", async () => {
        const phase1Rows: Record<string, unknown[]> = {
            "/phase1/phone-leads": [{ phone: "0901000001", name: "Lead One" }],
            "/phase1/group-candidates": [{ group_id: "group_1", group_name: "Nhóm nguồn 1" }],
            "/phase1/group-members": [{ group_id: "group_1", user_id: "uid_member_1", display_name: "Member One" }],
            "/phase1/conversation-events": [{ event_id: "evt_1", conversation_id: "conv_1", type: "message" }],
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url in phase1Rows) return ok(phase1Rows[url]);
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));

        const loaders = [
            {
                aria: "Load Phase 1 phone leads dataset",
                title: "Khách SĐT",
                column: "phone",
                value: "0901000001",
            },
            {
                aria: "Load Phase 1 group candidates dataset",
                title: "Nhóm ứng viên",
                column: "group_name",
                value: "Nhóm nguồn 1",
            },
            {
                aria: "Load Phase 1 group members dataset",
                title: "Thành viên nhóm",
                column: "user_id",
                value: "uid_member_1",
            },
            {
                aria: "Load Phase 1 conversation events dataset",
                title: "Sự kiện hội thoại",
                column: "event_id",
                value: "evt_1",
            },
        ];

        for (const loader of loaders) {
            await user.click(await screen.findByRole("button", { name: loader.aria }));

            expect(await screen.findByText(`Dataset loaded from ${loader.title}.`)).toBeInTheDocument();
            const datasets = screen.getByLabelText("Local datasets");
            expect(within(datasets).getByText(loader.title)).toBeInTheDocument();
            expect(screen.getAllByText(loader.column).length).toBeGreaterThan(0);
            expect(screen.getAllByText(loader.value).length).toBeGreaterThan(0);
        }

        const storedDatasets = localStorage.getItem("zca_ui_next_tools_datasets_v1") ?? "";
        expect(storedDatasets).toContain("0901000001");
        expect(storedDatasets).toContain("Nhóm nguồn 1");
        expect(storedDatasets).toContain("uid_member_1");
        expect(storedDatasets).toContain("evt_1");
    });

    it("loads the server group-member CSV export as a local dataset only after an explicit click", async () => {
        const csv = 'group_id,zalo_uid,name,tags\r\ngroup_1,uid_1,"Member, One",vip|mkt\r\n';
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getAllGroups: { status: "ok" }, getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/phase1/group-members.csv?group_id=group_1") {
                expect(init).toMatchObject({
                    headers: expect.objectContaining({ Accept: "text/csv" }),
                });
                return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8" } });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));
        expect(fetchMock.mock.calls.some(([url]) => String(url).startsWith("/phase1/group-members.csv"))).toBe(false);

        fireEvent.change(await screen.findByLabelText("Group member CSV group ID"), {
            target: { value: "group_1" },
        });
        await user.click(await screen.findByRole("button", { name: "Load group members CSV export" }));

        expect(await screen.findByText("CSV dataset loaded from Thành viên nhóm CSV.")).toBeInTheDocument();
        const datasets = screen.getByLabelText("Local datasets");
        expect(within(datasets).getByText("Thành viên nhóm CSV · group_1")).toBeInTheDocument();
        expect(screen.getAllByText("zalo_uid").length).toBeGreaterThan(0);
        expect(screen.getAllByText("uid_1").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Member, One").length).toBeGreaterThan(0);
        expect(localStorage.getItem("zca_ui_next_tools_datasets_v1")).toContain("Member, One");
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

    it("connects and disconnects PayOS MCP globally without touching Zalo MCP", async () => {
        let payosConnected = false;
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/mcp/tools?accountId=bot1") {
                return raw({ ok: false, error: "No tools available" }, { status: 404 });
            }
            if (url === "/ui/mcp/payos/status") {
                return ok({ connected: payosConnected, toolCount: payosConnected ? 1 : 0 });
            }
            if (url === "/ui/mcp/payos/tools") {
                if (!payosConnected) {
                    return raw({ ok: false, error: "PayOS MCP not connected" }, { status: 404 });
                }
                return raw([
                    {
                        type: "function",
                        function: {
                            name: "payos_create_payment_link",
                            description: "Create a PayOS payment link",
                            parameters: { type: "object" },
                        },
                    },
                ]);
            }
            if (url === "/ui/mcp/payos/connect" && init?.method === "POST") {
                payosConnected = true;
                return ok({ toolCount: 1 });
            }
            if (url === "/ui/mcp/payos/disconnect" && init?.method === "DELETE") {
                payosConnected = false;
                return ok({});
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));

        expect(await screen.findByText("PayOS MCP")).toBeInTheDocument();
        expect((await screen.findAllByText(/PayOS MCP is not connected/i)).length).toBeGreaterThan(0);
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/mcp/payos/connect")).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/mcp/payos/disconnect")).toBe(false);

        await user.click(await screen.findByRole("button", { name: "Connect PayOS MCP" }));

        expect(await screen.findByText("payos_create_payment_link")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/mcp/payos/connect")).toBe(true);
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/mcp/connect")).toBe(false);

        await user.click(await screen.findByRole("button", { name: "Disconnect PayOS MCP" }));

        expect((await screen.findAllByText(/PayOS MCP is not connected/i)).length).toBeGreaterThan(0);
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/mcp/payos/disconnect")).toBe(true);
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/mcp/disconnect/bot1")).toBe(false);
    });

    it("loads a read-only PayOS payment monitor without posting payment actions on render", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/mcp/tools?accountId=bot1") return raw({ ok: false, error: "No tools available" }, { status: 404 });
            if (url === "/ui/mcp/payos/status") return ok({ connected: false, toolCount: 0 });
            if (url === "/ui/mcp/payos/tools") return raw({ ok: false, error: "PayOS MCP not connected" }, { status: 404 });
            if (url === "/payos/config") {
                return ok({
                    enabled: true,
                    webhookUrl: "https://example.com/payos/webhook",
                    defaultTtlMinutes: 15,
                });
            }
            if (url === "/payos/payments") {
                return ok({
                    enabled: true,
                    items: [
                        {
                            orderCode: 123,
                            description: "Order 123",
                            amount: 50000,
                            amountPaid: 0,
                            amountRemaining: 50000,
                            status: "PENDING",
                            updatedAt: "2026-06-25T14:00:00.000Z",
                        },
                    ],
                });
            }
            if (url.startsWith("/payos/payments/") || url === "/payos/webhook/register") {
                throw new Error(`PayOS monitor must not POST payment actions on render: ${url} ${init?.method}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));

        expect(await screen.findByText("PayOS payments")).toBeInTheDocument();
        expect(screen.getByText("Configured")).toBeInTheDocument();
        expect(screen.getByText("https://example.com/payos/webhook")).toBeInTheDocument();
        expect(screen.getByText("Order 123")).toBeInTheDocument();
        expect(screen.getByText("PENDING")).toBeInTheDocument();
        expect(screen.getAllByText("50,000 VND").length).toBeGreaterThan(0);
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/payos/config")).toBe(true);
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/payos/payments")).toBe(true);
        expect(fetchMock.mock.calls.some(([url, init]) => String(url).startsWith("/payos/") && init?.method === "POST")).toBe(
            false,
        );
    });

    it("refreshes a PayOS payment only after an explicit click", async () => {
        let paymentStatus = "PENDING";
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/mcp/tools?accountId=bot1") return raw({ ok: false, error: "No tools available" }, { status: 404 });
            if (url === "/ui/mcp/payos/status") return ok({ connected: false, toolCount: 0 });
            if (url === "/ui/mcp/payos/tools") return raw({ ok: false, error: "PayOS MCP not connected" }, { status: 404 });
            if (url === "/payos/config") return ok({ enabled: true, webhookUrl: "https://example.com/payos/webhook" });
            if (url === "/payos/payments") {
                return ok({
                    enabled: true,
                    items: [
                        {
                            orderCode: 123,
                            description: "Order 123",
                            amount: 50000,
                            amountPaid: paymentStatus === "PAID" ? 50000 : 0,
                            amountRemaining: paymentStatus === "PAID" ? 0 : 50000,
                            status: paymentStatus,
                            updatedAt: "2026-06-25T14:00:00.000Z",
                        },
                    ],
                });
            }
            if (url === "/payos/payments/123/refresh" && init?.method === "POST") {
                paymentStatus = "PAID";
                return ok({
                    record: {
                        orderCode: 123,
                        description: "Order 123",
                        amount: 50000,
                        amountPaid: 50000,
                        amountRemaining: 0,
                        status: "PAID",
                        updatedAt: "2026-06-25T15:00:00.000Z",
                    },
                    response: { status: "PAID" },
                });
            }
            if (url === "/payos/webhook/register" || (url.startsWith("/payos/payments/") && init?.method === "POST")) {
                throw new Error(`Unexpected PayOS mutation: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));

        expect(await screen.findByText("PENDING")).toBeInTheDocument();
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/payos/payments/123/refresh")).toHaveLength(0);

        await user.click(await screen.findByRole("button", { name: "Refresh PayOS payment 123" }));

        expect(await screen.findByText("PayOS payment 123 refreshed.")).toBeInTheDocument();
        expect(await screen.findByText("PAID")).toBeInTheDocument();
        expect(screen.getByText("0 VND")).toBeInTheDocument();
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/payos/payments/123/refresh")).toHaveLength(1);
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/payos/webhook/register")).toBe(false);
    });

    it("registers a PayOS webhook only after an explicit click", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/mcp/tools?accountId=bot1") return raw({ ok: false, error: "No tools available" }, { status: 404 });
            if (url === "/ui/mcp/payos/status") return ok({ connected: false, toolCount: 0 });
            if (url === "/ui/mcp/payos/tools") return raw({ ok: false, error: "PayOS MCP not connected" }, { status: 404 });
            if (url === "/payos/config") {
                return ok({
                    enabled: true,
                    webhookUrl: "https://old.example.com/payos/webhook",
                    localFallbackBaseUrl: "http://localhost:3324/payos",
                });
            }
            if (url === "/payos/payments") return ok({ enabled: true, items: [] });
            if (url === "/payos/webhook/register" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    webhookUrl: "https://new.example.com/payos/webhook",
                });
                return ok({
                    webhookUrl: "https://new.example.com/payos/webhook",
                    response: { confirmed: true },
                });
            }
            if (url.startsWith("/payos/payments/") && init?.method === "POST") {
                throw new Error(`Unexpected PayOS payment mutation: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));

        expect(await screen.findByLabelText("PayOS webhook URL")).toHaveValue("https://old.example.com/payos/webhook");
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/payos/webhook/register")).toHaveLength(0);

        fireEvent.change(screen.getByLabelText("PayOS webhook URL"), {
            target: { value: "https://new.example.com/payos/webhook" },
        });
        await user.click(await screen.findByRole("button", { name: "Register PayOS webhook" }));

        expect(await screen.findByText("PayOS webhook registered: https://new.example.com/payos/webhook.")).toBeInTheDocument();
        expect(screen.getByText("https://new.example.com/payos/webhook")).toBeInTheDocument();
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/payos/webhook/register")).toHaveLength(1);
        expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith("/cancel"))).toBe(false);
    });

    it("cancels a PayOS payment only after a typed confirmation", async () => {
        let paymentStatus = "PENDING";
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([account]);
            if (url === "/openapi.json") return raw(openApi);
            if (url === "/method-status") return ok({ getOwnId: { status: "ok" } });
            if (url === "/ui/mcp/status") return ok({ bot1: { connected: false, toolCount: 0 } });
            if (url === "/ui/mcp/tools?accountId=bot1") return raw({ ok: false, error: "No tools available" }, { status: 404 });
            if (url === "/ui/mcp/payos/status") return ok({ connected: false, toolCount: 0 });
            if (url === "/ui/mcp/payos/tools") return raw({ ok: false, error: "PayOS MCP not connected" }, { status: 404 });
            if (url === "/payos/config") return ok({ enabled: true, webhookUrl: "https://example.com/payos/webhook" });
            if (url === "/payos/payments") {
                return ok({
                    enabled: true,
                    items: [
                        {
                            orderCode: 123,
                            description: "Order 123",
                            amount: 50000,
                            amountPaid: 0,
                            amountRemaining: 50000,
                            status: paymentStatus,
                            updatedAt: "2026-06-25T14:00:00.000Z",
                        },
                    ],
                });
            }
            if (url === "/payos/payments/123/cancel" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ cancellationReason: "Wrong order" });
                paymentStatus = "CANCELLED";
                return ok({
                    record: {
                        orderCode: 123,
                        description: "Order 123",
                        amount: 50000,
                        amountPaid: 0,
                        amountRemaining: 50000,
                        status: "CANCELLED",
                        updatedAt: "2026-06-25T15:30:00.000Z",
                    },
                    response: { status: "CANCELLED" },
                });
            }
            if (url === "/payos/webhook/register" || url === "/payos/payments/123/refresh") {
                throw new Error(`Unexpected PayOS mutation: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "API/Công cụ" }));

        expect(await screen.findByText("PENDING")).toBeInTheDocument();
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/payos/payments/123/cancel")).toHaveLength(0);

        await user.click(await screen.findByRole("button", { name: "Prepare PayOS cancel 123" }));
        const cancelButton = await screen.findByRole("button", { name: "Cancel PayOS payment 123" });
        expect(cancelButton).toBeDisabled();

        fireEvent.change(screen.getByLabelText("PayOS cancel reason 123"), { target: { value: "Wrong order" } });
        fireEvent.change(screen.getByLabelText("PayOS cancel confirmation 123"), { target: { value: "CANCEL" } });
        expect(cancelButton).toBeDisabled();

        fireEvent.change(screen.getByLabelText("PayOS cancel confirmation 123"), {
            target: { value: "CANCEL PAYOS PAYMENT" },
        });
        expect(cancelButton).toBeEnabled();
        await user.click(cancelButton);

        expect(await screen.findByText("PayOS payment 123 cancelled.")).toBeInTheDocument();
        expect(await screen.findByText("CANCELLED")).toBeInTheDocument();
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/payos/payments/123/cancel")).toHaveLength(1);
    });
});
