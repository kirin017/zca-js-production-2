#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import {
    cancelManagedPayment,
    createManagedPaymentLink,
    decoratePaymentRecord,
    getManagedPaymentRecord,
    getPayOSConfigSummary,
    listManagedPayments,
    refreshManagedPayment,
    registerPayOSWebhookUrl,
} from "../../server/src/payos.ts";

function textResult(data: unknown) {
    return {
        content: [
            {
                type: "text" as const,
                text: JSON.stringify(data),
            },
        ],
    };
}

function toThreadType(value: unknown): number | undefined {
    if (typeof value === "number") return value;
    if (value === "group") return 1;
    if (value === "user") return 0;
    return undefined;
}

async function main() {
    const server = new Server(
        { name: "zca-js-payos-mcp", version: "1.0.0" },
        { capabilities: { tools: {} } },
    );

    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: [
            {
                name: "create_payment_link",
                description: "[payOS] Tao QR/link thanh toan payOS va luu trang thai de theo doi.",
                inputSchema: {
                    type: "object",
                    properties: {
                        amount: { type: "integer", minimum: 1000, description: "So tien VND can thanh toan." },
                        description: { type: "string", description: "Noi dung don hang ngan gon." },
                        ttl_minutes: { type: "integer", minimum: 1, description: "So phut het han cua QR." },
                        order_code: { type: "integer", description: "Ma don hang neu muon tu dat." },
                        buyer_name: { type: "string" },
                        buyer_email: { type: "string" },
                        buyer_phone: { type: "string" },
                        buyer_address: { type: "string" },
                        account_id: { type: "string", description: "Account Zalo de map thong bao thanh toan." },
                        thread_id: { type: "string", description: "Thread Zalo de bot gui cap nhat." },
                        thread_type: { anyOf: [{ type: "integer" }, { type: "string", enum: ["user", "group"] }] },
                        customer_id: { type: "string" },
                        customer_name: { type: "string" },
                    },
                    required: ["amount", "description"],
                },
            },
            {
                name: "get_payment",
                description: "[payOS] Kiem tra trang thai thanh toan theo order code hoac payment link id.",
                inputSchema: {
                    type: "object",
                    properties: {
                        identifier: { type: "string", description: "Order code hoac payment link id." },
                        account_id: { type: "string" },
                        thread_id: { type: "string" },
                        thread_type: { anyOf: [{ type: "integer" }, { type: "string", enum: ["user", "group"] }] },
                    },
                    required: ["identifier"],
                },
            },
            {
                name: "cancel_payment",
                description: "[payOS] Huy link thanh toan payOS.",
                inputSchema: {
                    type: "object",
                    properties: {
                        identifier: { type: "string" },
                        cancellation_reason: { type: "string" },
                    },
                    required: ["identifier"],
                },
            },
            {
                name: "list_managed_payments",
                description: "[payOS] Liet ke cac don thanh toan dang duoc he thong quan ly.",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "register_webhook_url",
                description: "[payOS] Dang ky webhook URL cho payOS de cap nhat thanh toan tu dong.",
                inputSchema: {
                    type: "object",
                    properties: {
                        webhook_url: { type: "string" },
                    },
                },
            },
            {
                name: "get_payment_service_config",
                description: "[payOS] Xem cau hinh payOS hien tai cua server.",
                inputSchema: { type: "object", properties: {} },
            },
        ],
    }));

    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const name = request.params.name;
        const args = (request.params.arguments ?? {}) as Record<string, unknown>;

        switch (name) {
            case "create_payment_link": {
                const result = await createManagedPaymentLink(
                    {
                        amount: Number(args.amount),
                        description: String(args.description ?? ""),
                        ttlMinutes: typeof args.ttl_minutes === "number" ? args.ttl_minutes : undefined,
                        orderCode: typeof args.order_code === "number" ? Math.round(args.order_code) : undefined,
                        buyerName: typeof args.buyer_name === "string" ? args.buyer_name : undefined,
                        buyerEmail: typeof args.buyer_email === "string" ? args.buyer_email : undefined,
                        buyerPhone: typeof args.buyer_phone === "string" ? args.buyer_phone : undefined,
                        buyerAddress: typeof args.buyer_address === "string" ? args.buyer_address : undefined,
                    },
                    {
                        accountId: typeof args.account_id === "string" ? args.account_id : undefined,
                        threadId: typeof args.thread_id === "string" ? args.thread_id : undefined,
                        threadType: toThreadType(args.thread_type),
                        customerId: typeof args.customer_id === "string" ? args.customer_id : undefined,
                        customerName: typeof args.customer_name === "string" ? args.customer_name : undefined,
                    },
                );
                return textResult({ ...result, record: decoratePaymentRecord(result.record) });
            }
            case "get_payment": {
                const result = await refreshManagedPayment(String(args.identifier ?? ""), {
                    accountId: typeof args.account_id === "string" ? args.account_id : undefined,
                    threadId: typeof args.thread_id === "string" ? args.thread_id : undefined,
                    threadType: toThreadType(args.thread_type),
                });
                return textResult({ ...result, record: decoratePaymentRecord(result.record) });
            }
            case "cancel_payment": {
                const result = await cancelManagedPayment(
                    String(args.identifier ?? ""),
                    typeof args.cancellation_reason === "string" ? args.cancellation_reason : undefined,
                );
                return textResult({ ...result, record: decoratePaymentRecord(result.record) });
            }
            case "list_managed_payments":
                return textResult({ items: listManagedPayments().map((item) => decoratePaymentRecord(item)) });
            case "register_webhook_url":
                return textResult(
                    await registerPayOSWebhookUrl(typeof args.webhook_url === "string" ? args.webhook_url : undefined),
                );
            case "get_payment_service_config":
                return textResult({
                    ...getPayOSConfigSummary(),
                    managedPayments: listManagedPayments().length,
                });
            default:
                return textResult({
                    record: (() => {
                        const record = getManagedPaymentRecord(String(args.identifier ?? ""));
                        return record ? decoratePaymentRecord(record) : null;
                    })(),
                });
        }
    });

    const transport = new StdioServerTransport();
    await server.connect(transport);
}

void main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack || error.message : String(error)}\n`);
    process.exit(1);
});
