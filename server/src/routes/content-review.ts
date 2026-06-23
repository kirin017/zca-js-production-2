import { Hono, type Context } from "hono";
import { z } from "zod";
import type { SaveContentReviewItemInput, StoredContentReviewItem } from "../store.ts";
import { loadContentReviewItems, saveContentReviewItem } from "../store.ts";
import type { ContentReviewGenerator } from "../content-review/types.ts";
import {
    createLlmContentReviewGenerator,
    generateContentReviewRows,
    saveApprovedContentReviewRows,
} from "../content-review/rewrite-service.ts";
import {
    type ContentReviewWebhookWriteInput,
    writeContentReviewUpdatesWithWebhook,
} from "../content-review/sheet-adapter.ts";

const RawRowSchema = z.object({
    rowNumber: z.coerce.number().int().min(2),
    values: z.record(z.unknown()),
});

const SheetWriteSchema = z.object({
    webhookUrl: z.string().trim().url(),
    spreadsheetId: z.string().trim().min(1).optional(),
    sheetName: z.string().trim().min(1).optional(),
});

const RowsBodySchema = z.object({
    rows: z.array(RawRowSchema).min(1).max(500),
    now: z.string().trim().min(1).optional(),
    writeBack: z.boolean().default(false),
    sheet: SheetWriteSchema.optional(),
});

type ContentReviewRouteDeps = {
    generator: ContentReviewGenerator;
    saveItem: (input: SaveContentReviewItemInput) => StoredContentReviewItem;
    writeUpdates: (input: ContentReviewWebhookWriteInput) => Promise<{ ok: boolean; status: number; body: unknown }>;
};

async function readRowsBody(c: Context) {
    let body: unknown;
    try {
        body = await c.req.json();
    } catch {
        return { ok: false as const, response: c.json({ ok: false, error: "Invalid JSON body" }, 400) };
    }

    const parsed = RowsBodySchema.safeParse(body);
    if (!parsed.success) {
        return { ok: false as const, response: c.json({ ok: false, error: parsed.error.flatten() }, 400) };
    }

    return { ok: true as const, data: parsed.data };
}

export function createContentReviewRouter(deps: Partial<ContentReviewRouteDeps> = {}) {
    const app = new Hono();
    const generator = deps.generator ?? createLlmContentReviewGenerator();
    const saveItem = deps.saveItem ?? saveContentReviewItem;
    const writeUpdates = deps.writeUpdates ?? writeContentReviewUpdatesWithWebhook;

    app.post("/rows/generate", async (c) => {
        const body = await readRowsBody(c);
        if (!body.ok) return body.response;

        const result = await generateContentReviewRows({
            rows: body.data.rows,
            now: body.data.now,
            generator,
        });

        let sheetWrite: unknown;
        if (body.data.writeBack) {
            if (!body.data.sheet) return c.json({ ok: false, error: "sheet is required when writeBack is true" }, 400);
            sheetWrite = await writeUpdates({
                webhookUrl: body.data.sheet.webhookUrl,
                spreadsheetId: body.data.sheet.spreadsheetId,
                sheetName: body.data.sheet.sheetName,
                updates: result.updates,
            });
        }

        return c.json({
            ok: true,
            data: {
                rows: result.rows,
                counts: result.counts,
                updates: result.updates,
                sheetWrite,
            },
        });
    });

    app.post("/rows/finalize", async (c) => {
        const body = await readRowsBody(c);
        if (!body.ok) return body.response;

        const result = await saveApprovedContentReviewRows({
            rows: body.data.rows,
            now: body.data.now,
            saveItem,
        });

        let sheetWrite: unknown;
        if (body.data.writeBack) {
            if (!body.data.sheet) return c.json({ ok: false, error: "sheet is required when writeBack is true" }, 400);
            sheetWrite = await writeUpdates({
                webhookUrl: body.data.sheet.webhookUrl,
                spreadsheetId: body.data.sheet.spreadsheetId,
                sheetName: body.data.sheet.sheetName,
                updates: result.updates,
            });
        }

        return c.json({
            ok: true,
            data: {
                rows: result.rows,
                counts: result.counts,
                updates: result.updates,
                sheetWrite,
            },
        });
    });

    app.get("/library", (c) => {
        return c.json({ ok: true, data: loadContentReviewItems() });
    });

    return app;
}

export default createContentReviewRouter();
