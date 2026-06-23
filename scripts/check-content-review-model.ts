import assert from "node:assert/strict";
import {
    CONTENT_REVIEW_HEADERS,
    assertContentReviewHeaders,
    getFinalSaveSkipReason,
    getGenerationSkipReason,
    normalizeContentReviewRows,
} from "../server/src/content-review/sheet-model.ts";

const headerCheck = assertContentReviewHeaders(Array.from(CONTENT_REVIEW_HEADERS));
assert.equal(headerCheck.ok, true);
assert.deepEqual(headerCheck.missing, []);

const missingHeaderCheck = assertContentReviewHeaders(["post_date", "source_post_text"]);
assert.equal(missingHeaderCheck.ok, false);
assert.equal(missingHeaderCheck.missing.includes("target_group_name"), true);
assert.equal(missingHeaderCheck.missing.includes("generated_content"), true);

const rows = normalizeContentReviewRows([
    {
        rowNumber: 2,
        values: {
            post_date: "2026-06-24",
            post_time: "09:30",
            target_group_name: "Nhom an lanh",
            target_group_link: "https://zalo.me/g/example",
            target_audience_note: "Me bim quan tam suc khoe",
            source_post_text: "Nguon bai viet rat dai ".repeat(8),
            rewrite_instruction: "Giong than thien, co CTA binh luan.",
            generated_content: "",
            generated: "",
            mkt_ok: "FALSE",
            final_saved: "",
            review_note: "",
            final_content_id: "",
        },
    },
    {
        rowNumber: 3,
        values: {
            post_date: "",
            post_time: "",
            target_group_name: "Nhom ban hang",
            source_post_text: "ngan",
            generated: "TRUE",
            generated_content: "",
            mkt_ok: "",
            final_saved: "",
        },
    },
    {
        rowNumber: 4,
        values: {
            post_date: "2026-06-24",
            post_time: "20:00",
            target_group_name: "Nhom da duyet",
            source_post_text: "Nguon bai viet rat dai ".repeat(8),
            generated_content: "Ban da duoc MKT sua va duyet.",
            generated: "checked",
            mkt_ok: true,
            final_saved: false,
        },
    },
]);

assert.equal(rows[0]?.rowNumber, 2);
assert.equal(rows[0]?.generated, false);
assert.equal(rows[0]?.mktOk, false);
assert.equal(rows[0]?.sourcePostText.length > 80, true);
assert.equal(getGenerationSkipReason(rows[0]), undefined);

assert.equal(rows[1]?.generated, true);
assert.equal(getGenerationSkipReason(rows[1]), "Generated is checked but generated_content is empty.");
assert.equal(getFinalSaveSkipReason(rows[1]), "MKT approval is not checked.");

assert.equal(rows[2]?.mktOk, true);
assert.equal(getGenerationSkipReason(rows[2]), "MKT already approved; generation skipped to avoid overwriting approved content.");
assert.equal(getFinalSaveSkipReason(rows[2]), undefined);

console.log("content review model checks passed");
