import { Hono, type Context } from "hono";
import { z } from "zod";
import type { SaveContentReviewItemInput, StoredContentReviewItem } from "../store.ts";
import { getContentReviewItem, loadContentReviewItems, saveContentReviewItem } from "../store.ts";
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

const LibraryPatchSchema = z.object({
    post_date: z.string().trim().min(1).optional(),
    post_time: z.string().trim().min(1).optional(),
    target_group_name: z.string().trim().min(1).optional(),
    target_group_link: z.string().trim().optional(),
    target_audience_note: z.string().trim().optional(),
    generated_content: z.string().trim().min(1).optional(),
    review_note: z.string().trim().optional(),
    review_status: z.enum(["pending_review", "approved", "needs_changes"]).optional(),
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

async function readLibraryPatchBody(c: Context) {
    let body: unknown;
    try {
        body = await c.req.json();
    } catch {
        return { ok: false as const, response: c.json({ ok: false, error: "Invalid JSON body" }, 400) };
    }

    const parsed = LibraryPatchSchema.safeParse(body);
    if (!parsed.success) {
        return { ok: false as const, response: c.json({ ok: false, error: parsed.error.flatten() }, 400) };
    }
    if (!Object.keys(parsed.data).length) {
        return { ok: false as const, response: c.json({ ok: false, error: "At least one library field is required" }, 400) };
    }

    return { ok: true as const, data: parsed.data };
}

function patchValue<T extends Record<string, unknown>, K extends keyof T>(
    patch: T,
    key: K,
    fallback: T[K] | undefined,
) {
    return Object.prototype.hasOwnProperty.call(patch, key) ? patch[key] : fallback;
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

    app.patch("/library/:id", async (c) => {
        const body = await readLibraryPatchBody(c);
        if (!body.ok) return body.response;

        const existing = getContentReviewItem(c.req.param("id"));
        if (!existing) return c.json({ ok: false, error: "Content review item not found" }, 404);

        const updated = saveItem({
            content_id: existing.content_id,
            post_date: patchValue(body.data, "post_date", existing.post_date) ?? existing.post_date,
            post_time: patchValue(body.data, "post_time", existing.post_time) ?? existing.post_time,
            target_group_name:
                patchValue(body.data, "target_group_name", existing.target_group_name) ?? existing.target_group_name,
            target_group_link: patchValue(body.data, "target_group_link", existing.target_group_link),
            target_audience_note: patchValue(body.data, "target_audience_note", existing.target_audience_note),
            generated_content:
                patchValue(body.data, "generated_content", existing.generated_content) ?? existing.generated_content,
            source_post_excerpt: existing.source_post_excerpt,
            source_sheet_row_number: existing.source_sheet_row_number,
            review_note: patchValue(body.data, "review_note", existing.review_note),
            review_status: patchValue(body.data, "review_status", existing.review_status),
            saved_at: existing.saved_at,
        });

        return c.json({ ok: true, data: updated });
    });

    return app;
}

export default createContentReviewRouter();
