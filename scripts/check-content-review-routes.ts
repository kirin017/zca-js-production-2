import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-content-review-routes-"));
process.env.DATA_DIR = dataDir;

async function json<T>(response: Response): Promise<{ ok?: boolean; data?: T; error?: unknown }> {
    return (await response.json()) as { ok?: boolean; data?: T; error?: unknown };
}

try {
    const { createContentReviewRouter } = await import("../server/src/routes/content-review.ts");
    const router = createContentReviewRouter({
        generator: async (row) => `Ban viet moi cho ${row.targetGroupName}.`,
        writeUpdates: async () => ({ ok: true, status: 200, body: { updated: 2 } }),
        saveItem: (input) => ({
            content_id: "content_review_route_test",
            post_date: input.post_date,
            post_time: input.post_time,
            target_group_name: input.target_group_name,
            target_group_link: input.target_group_link,
            target_audience_note: input.target_audience_note,
            generated_content: input.generated_content,
            source_post_excerpt: input.source_post_excerpt,
            source_sheet_row_number: input.source_sheet_row_number,
            review_note: input.review_note,
            saved_at: "2026-06-23T10:00:00.000Z",
            updated_at: "2026-06-23T10:00:00.000Z",
        }),
    });

    let response = await router.request("/rows/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            rows: [
                {
                    rowNumber: 2,
                    values: {
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom an lanh",
                        source_post_text: "Nguon bai viet rat dai ".repeat(8),
                        generated: false,
                        mkt_ok: false,
                        final_saved: false,
                    },
                },
            ],
            now: "2026-06-23T10:00:00.000Z",
            writeBack: true,
            sheet: {
                webhookUrl: "https://script.google.com/macros/s/example/exec",
                spreadsheetId: "sheet-123",
                sheetName: "Content Review",
            },
        }),
    });
    assert.equal(response.status, 200);
    let body = await json<{ counts?: { generated?: number }; sheetWrite?: { ok?: boolean } }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.counts?.generated, 1);
    assert.equal(body.data?.sheetWrite?.ok, true);

    response = await router.request("/rows/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            rows: [
                {
                    rowNumber: 4,
                    values: {
                        post_date: "2026-06-24",
                        post_time: "20:00",
                        target_group_name: "Nhom da duyet",
                        source_post_text: "Nguon bai viet rat dai ".repeat(8),
                        generated_content: "Ban da duoc MKT sua va duyet.",
                        generated: true,
                        mkt_ok: true,
                        final_saved: false,
                    },
                },
            ],
        }),
    });
    assert.equal(response.status, 200);
    body = await json<{ counts?: { saved?: number }; updates?: unknown[] }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.counts?.saved, 1);

    response = await router.request("/library");
    assert.equal(response.status, 200);

    console.log("content review route checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
