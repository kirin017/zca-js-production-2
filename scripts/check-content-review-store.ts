import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-content-review-store-"));
process.env.DATA_DIR = dataDir;

try {
    const {
        getContentReviewItem,
        loadContentReviewItems,
        saveContentReviewItem,
    } = await import("../server/src/store.ts");

    assert.deepEqual(loadContentReviewItems(), []);

    const saved = saveContentReviewItem({
        post_date: "2026-06-24",
        post_time: "09:30",
        target_group_name: "Nhom an lanh",
        target_group_link: "https://zalo.me/g/example",
        target_audience_note: "Me bim quan tam suc khoe",
        generated_content: "Bai viet da duoc MKT duyet.",
        source_post_excerpt: "Nguon bai viet rat dai ".repeat(4),
        source_sheet_row_number: 2,
        review_note: "Da duyet.",
    });

    assert.match(saved.content_id, /^content_review_/);
    assert.equal(saved.target_group_name, "Nhom an lanh");
    assert.equal(saved.source_sheet_row_number, 2);
    assert.equal(typeof saved.saved_at, "string");
    assert.equal(loadContentReviewItems().length, 1);
    assert.equal(getContentReviewItem(saved.content_id)?.generated_content, "Bai viet da duoc MKT duyet.");

    const updated = saveContentReviewItem({
        content_id: saved.content_id,
        post_date: saved.post_date,
        post_time: saved.post_time,
        target_group_name: saved.target_group_name,
        target_group_link: saved.target_group_link,
        target_audience_note: saved.target_audience_note,
        generated_content: "Ban cap nhat.",
        source_post_excerpt: saved.source_post_excerpt,
        source_sheet_row_number: saved.source_sheet_row_number,
        review_note: saved.review_note,
        saved_at: saved.saved_at,
    });

    assert.equal(updated.content_id, saved.content_id);
    assert.equal(loadContentReviewItems().length, 1);
    assert.equal(getContentReviewItem(saved.content_id)?.generated_content, "Ban cap nhat.");

    console.log("content review store checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
