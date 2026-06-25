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

function raw(data: unknown, init?: ResponseInit) {
    return new Response(JSON.stringify(data), init);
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

    it("loads server health and readiness even when readiness is not ready", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/healthz") {
                return raw({
                    ok: true,
                    runtimeMode: "local",
                    checks: {
                        dataDirWritable: { ok: true },
                    },
                }, { status: 200 });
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
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.serverHealth()).resolves.toMatchObject({
            status: 200,
            data: { ok: true, runtimeMode: "local" },
        });
        await expect(toolsApi.serverReadiness()).resolves.toMatchObject({
            status: 503,
            data: { ready: false, checks: { auditLogWritable: { ok: false } } },
        });
    });

    it("saves method status after catalog probing", async () => {
        const status = {
            getOwnId: { status: "ok" },
            getAllGroups: { status: "error", error: "Permission denied" },
            sendMessage: { status: "unknown" },
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/method-status") {
                expect(init).toMatchObject({ method: "POST" });
                expect(JSON.parse(String(init?.body))).toEqual(status);
                return new Response(JSON.stringify({ ok: true }));
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.saveMethodStatus(status)).resolves.toBeUndefined();
        expect(fetchMock).toHaveBeenCalledWith(
            "/method-status",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify(status),
            }),
        );
    });

    it("loads the Phase 1 group-member CSV export with an optional group filter", async () => {
        const csv = "group_id,zalo_uid,name\ngroup_1,uid_1,Member One\n";
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-members.csv?group_id=group_1") {
                expect(init).toMatchObject({
                    headers: expect.objectContaining({ Accept: "text/csv" }),
                });
                return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8" } });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.groupMembersCsv("group_1")).resolves.toBe(csv);
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/group-members.csv?group_id=group_1",
            expect.objectContaining({
                headers: expect.objectContaining({ Accept: "text/csv" }),
            }),
        );
    });

    it("connects and disconnects Zalo MCP for a selected account", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/ui/mcp/connect") {
                expect(init).toMatchObject({ method: "POST" });
                expect(JSON.parse(String(init?.body))).toEqual({ accountId: "bot1" });
                return ok({ accountId: "bot1", toolCount: 12 });
            }
            if (url === "/ui/mcp/disconnect/bot1") {
                expect(init).toMatchObject({ method: "DELETE" });
                return new Response(JSON.stringify({ ok: true }));
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.connectMcp("bot1")).resolves.toEqual({ accountId: "bot1", toolCount: 12 });
        await expect(toolsApi.disconnectMcp("bot1")).resolves.toBeUndefined();

        expect(fetchMock).toHaveBeenCalledWith(
            "/ui/mcp/connect",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ accountId: "bot1" }),
            }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/ui/mcp/disconnect/bot1",
            expect.objectContaining({
                method: "DELETE",
            }),
        );
    });

    it("connects and disconnects PayOS MCP globally", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/ui/mcp/payos/status") return ok({ connected: false, toolCount: 0 });
            if (url === "/ui/mcp/payos/tools") {
                return new Response(
                    JSON.stringify([
                        {
                            type: "function",
                            function: {
                                name: "payos_create_payment_link",
                                description: "Create a PayOS payment link",
                                parameters: { type: "object" },
                            },
                        },
                    ]),
                );
            }
            if (url === "/ui/mcp/payos/connect") {
                expect(init).toMatchObject({ method: "POST" });
                return ok({ toolCount: 1 });
            }
            if (url === "/ui/mcp/payos/disconnect") {
                expect(init).toMatchObject({ method: "DELETE" });
                return new Response(JSON.stringify({ ok: true }));
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.payosMcpStatus()).resolves.toEqual({ connected: false, toolCount: 0 });
        await expect(toolsApi.payosMcpTools()).resolves.toMatchObject([
            { function: { name: "payos_create_payment_link" } },
        ]);
        await expect(toolsApi.connectPayosMcp()).resolves.toEqual({ toolCount: 1 });
        await expect(toolsApi.disconnectPayosMcp()).resolves.toBeUndefined();

        expect(fetchMock).toHaveBeenCalledWith("/ui/mcp/payos/connect", expect.objectContaining({ method: "POST" }));
        expect(fetchMock).toHaveBeenCalledWith("/ui/mcp/payos/disconnect", expect.objectContaining({ method: "DELETE" }));
    });

    it("loads PayOS config and managed payment records", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/payos/config") {
                return ok({
                    enabled: true,
                    baseUrl: "https://api-merchant.payos.vn",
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
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.payosConfig()).resolves.toMatchObject({
            enabled: true,
            webhookUrl: "https://example.com/payos/webhook",
        });
        await expect(toolsApi.payosPayments()).resolves.toMatchObject({
            enabled: true,
            items: [{ orderCode: 123, status: "PENDING", amount: 50000 }],
        });
    });

    it("refreshes one managed PayOS payment by identifier", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/payos/payments/123/refresh") {
                expect(init).toMatchObject({ method: "POST" });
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
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.refreshPayosPayment("123")).resolves.toMatchObject({
            record: { orderCode: 123, status: "PAID", amountRemaining: 0 },
        });
        expect(fetchMock).toHaveBeenCalledWith(
            "/payos/payments/123/refresh",
            expect.objectContaining({
                method: "POST",
            }),
        );
    });

    it("registers a PayOS webhook URL explicitly", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/payos/webhook/register") {
                expect(init).toMatchObject({ method: "POST" });
                expect(JSON.parse(String(init?.body))).toEqual({ webhookUrl: "https://example.com/payos/webhook" });
                return ok({
                    webhookUrl: "https://example.com/payos/webhook",
                    response: { confirmed: true },
                });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.registerPayosWebhook("https://example.com/payos/webhook")).resolves.toMatchObject({
            webhookUrl: "https://example.com/payos/webhook",
        });
        expect(fetchMock).toHaveBeenCalledWith(
            "/payos/webhook/register",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ webhookUrl: "https://example.com/payos/webhook" }),
            }),
        );
    });

    it("cancels one managed PayOS payment with an explicit reason", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/payos/payments/123/cancel") {
                expect(init).toMatchObject({ method: "POST" });
                expect(JSON.parse(String(init?.body))).toEqual({ cancellationReason: "Wrong order" });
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
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.cancelPayosPayment("123", "Wrong order")).resolves.toMatchObject({
            record: { orderCode: 123, status: "CANCELLED" },
        });
        expect(fetchMock).toHaveBeenCalledWith(
            "/payos/payments/123/cancel",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ cancellationReason: "Wrong order" }),
            }),
        );
    });

    it("publishes a selected dataset to the shared server workspace", async () => {
        const dataset = {
            accountId: "phase1",
            accountLabel: "Phase 1",
            method: "phase1_phoneLeads",
            title: "Khách SĐT",
            createdAt: "2026-06-24T00:00:00.000Z",
            columns: ["phone", "name"],
            rows: [{ phone: "0901000001", name: "Lead One" }],
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/ui/tools/datasets") {
                expect(init).toMatchObject({ method: "POST" });
                expect(JSON.parse(String(init?.body))).toEqual(dataset);
                return ok({ ...dataset, id: "shared_1", publishedAt: "2026-06-24T00:01:00.000Z" });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.publishDataset(dataset)).resolves.toMatchObject({
            id: "shared_1",
            title: "Khách SĐT",
            rows: [{ phone: "0901000001", name: "Lead One" }],
        });
    });

    it("lists shared datasets from the server workspace", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/ui/tools/datasets") {
                expect(init).toMatchObject({ method: "GET" });
                return ok([
                    {
                        id: "shared_1",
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
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.sharedDatasets()).resolves.toMatchObject([
            {
                id: "shared_1",
                title: "Khách SĐT",
                rows: [{ phone: "0901000001", name: "Lead One" }],
            },
        ]);
    });

    it("deletes a shared dataset from the server workspace", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/ui/tools/datasets/shared_1") {
                expect(init).toMatchObject({ method: "DELETE" });
                return ok({ id: "shared_1", deleted: true });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.deleteSharedDataset("shared_1")).resolves.toEqual({ id: "shared_1", deleted: true });
        expect(fetchMock).toHaveBeenCalledWith(
            "/ui/tools/datasets/shared_1",
            expect.objectContaining({
                method: "DELETE",
            }),
        );
    });

    it("renames a shared dataset in the server workspace", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/ui/tools/datasets/shared_1") {
                expect(init).toMatchObject({ method: "PATCH" });
                expect(JSON.parse(String(init?.body))).toEqual({ title: "Phone Leads Checked" });
                return ok({
                    id: "shared_1",
                    accountId: "phase1",
                    accountLabel: "Phase 1",
                    method: "phase1_phoneLeads",
                    title: "Phone Leads Checked",
                    createdAt: "2026-06-24T00:00:00.000Z",
                    publishedAt: "2026-06-24T00:01:00.000Z",
                    updatedAt: "2026-06-24T00:02:00.000Z",
                    columns: ["phone", "name"],
                    rows: [{ phone: "0901000001", name: "Lead One" }],
                });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.renameSharedDataset("shared_1", "Phone Leads Checked")).resolves.toMatchObject({
            id: "shared_1",
            title: "Phone Leads Checked",
            updatedAt: "2026-06-24T00:02:00.000Z",
        });
    });

    it("updates shared dataset rows in the server workspace", async () => {
        const rows = [{ phone: "0901000001", name: "Lead Checked" }];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/ui/tools/datasets/shared_1") {
                expect(init).toMatchObject({ method: "PATCH" });
                expect(JSON.parse(String(init?.body))).toEqual({ rows });
                return ok({
                    id: "shared_1",
                    accountId: "phase1",
                    accountLabel: "Phase 1",
                    method: "phase1_phoneLeads",
                    title: "Phone Leads Checked",
                    createdAt: "2026-06-24T00:00:00.000Z",
                    publishedAt: "2026-06-24T00:01:00.000Z",
                    updatedAt: "2026-06-24T00:03:00.000Z",
                    columns: ["phone", "name"],
                    rows,
                });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.updateSharedDatasetRows("shared_1", rows)).resolves.toMatchObject({
            id: "shared_1",
            rows,
            updatedAt: "2026-06-24T00:03:00.000Z",
        });
    });

    it("updates shared dataset columns and rows in the server workspace", async () => {
        const columns = ["phone", "full_name", "note"];
        const rows = [{ phone: "0901000001", full_name: "Lead Checked", note: "OK" }];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/ui/tools/datasets/shared_1") {
                expect(init).toMatchObject({ method: "PATCH" });
                expect(JSON.parse(String(init?.body))).toEqual({ columns, rows });
                return ok({
                    id: "shared_1",
                    accountId: "phase1",
                    accountLabel: "Phase 1",
                    method: "phase1_phoneLeads",
                    title: "Phone Leads Checked",
                    createdAt: "2026-06-24T00:00:00.000Z",
                    publishedAt: "2026-06-24T00:01:00.000Z",
                    updatedAt: "2026-06-24T00:04:00.000Z",
                    columns,
                    rows,
                });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(toolsApi.updateSharedDatasetStructure("shared_1", columns, rows)).resolves.toMatchObject({
            id: "shared_1",
            columns,
            rows,
            updatedAt: "2026-06-24T00:04:00.000Z",
        });
    });
});
