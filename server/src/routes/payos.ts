import { Hono } from "hono";
import {
    cancelManagedPayment,
    formatPaymentSummary,
    getPayOSConfigSummary,
    isPayOSConfigured,
    listManagedPayments,
    refreshManagedPayment,
    registerPayOSWebhookUrl,
    verifyAndProcessPayOSWebhook,
} from "../payos.ts";
import { notifyPaymentReceived } from "../payment-notifier.ts";

const app = new Hono();

app.get("/config", (c) => c.json({ ok: true, data: getPayOSConfigSummary() }));

app.get("/payments", (c) =>
    c.json({
        ok: true,
        data: {
            enabled: isPayOSConfigured(),
            items: listManagedPayments(),
        },
    }),
);

app.post("/payments/:identifier/refresh", async (c) => {
    try {
        const identifier = c.req.param("identifier");
        const data = await refreshManagedPayment(identifier);
        await notifyPaymentReceived(data.record);
        return c.json({ ok: true, data });
    } catch (error) {
        return c.json({ ok: false, error: error instanceof Error ? error.message : String(error) }, 400);
    }
});

app.post("/payments/:identifier/cancel", async (c) => {
    try {
        const identifier = c.req.param("identifier");
        const body = await c.req.json().catch(() => ({}));
        const cancellationReason =
            body && typeof body === "object" && "cancellationReason" in body && typeof body.cancellationReason === "string"
                ? body.cancellationReason
                : undefined;
        const data = await cancelManagedPayment(identifier, cancellationReason);
        return c.json({ ok: true, data });
    } catch (error) {
        return c.json({ ok: false, error: error instanceof Error ? error.message : String(error) }, 400);
    }
});

app.post("/webhook/register", async (c) => {
    try {
        const body = await c.req.json().catch(() => ({}));
        const webhookUrl =
            body && typeof body === "object" && "webhookUrl" in body && typeof body.webhookUrl === "string"
                ? body.webhookUrl
                : undefined;
        const data = await registerPayOSWebhookUrl(webhookUrl);
        return c.json({ ok: true, data });
    } catch (error) {
        return c.json({ ok: false, error: error instanceof Error ? error.message : String(error) }, 400);
    }
});

app.post("/webhook", async (c) => {
    try {
        const payload = await c.req.text();
        const data = await verifyAndProcessPayOSWebhook(payload);
        await notifyPaymentReceived(data.record);
        return c.json({
            ok: true,
            data: {
                status: data.record.status,
                orderCode: data.record.orderCode,
                summary: formatPaymentSummary(data.record),
            },
        });
    } catch (error) {
        return c.json({ ok: false, error: error instanceof Error ? error.message : String(error) }, 400);
    }
});

app.get("/return", (c) => c.text("Thanh toan da duoc tiep nhan. Ban co the quay lai Zalo."));
app.get("/cancel", (c) => c.text("Thanh toan da bi huy."));

export default app;
