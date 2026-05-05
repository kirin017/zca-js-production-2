import { Hono } from "hono";
import { z } from "zod";
import { addProxy, removeProxy, listProxies, getProxy } from "../proxies.ts";

const app = new Hono();

const AddProxySchema = z.object({
    id: z.string().min(1),
    label: z.string().optional(),
    url: z.string().url().refine((v) => /^https?:\/\//.test(v), "Must be http:// or https:// URL"),
});

app.get("/", (c) => c.json({ ok: true, data: listProxies() }));

app.post("/", async (c) => {
    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON" }, 400); }

    const parsed = AddProxySchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const { id, label, url } = parsed.data;
    if (getProxy(id)) return c.json({ ok: false, error: `Proxy "${id}" already exists` }, 409);

    addProxy({ id, label: label ?? id, url, addedAt: new Date() });
    return c.json({ ok: true, data: { id, label: label ?? id, url } });
});

app.delete("/:id", (c) => {
    const id = c.req.param("id");
    const removed = removeProxy(id);
    if (!removed) return c.json({ ok: false, error: `Proxy "${id}" not found` }, 404);
    return c.json({ ok: true, data: { id } });
});

export default app;
