import assert from "node:assert/strict";
import {
    buildRewriteMessages,
    generateContentReviewRows,
    normalizeGeneratedContent,
    saveApprovedContentReviewRows,
} from "../server/src/content-review/rewrite-service.ts";

const eligibleRow = {
    rowNumber: 2,
    values: {
        post_date: "2026-06-24",
        post_time: "09:30",
        target_group_name: "Nhom an lanh",
        target_group_link: "https://zalo.me/g/example",
        target_audience_note: "Me bim quan tam suc khoe",
        source_post_text: "Nguon bai viet rat dai ".repeat(8),
        rewrite_instruction: "Them CTA binh luan.",
        generated_content: "",
        generated: "",
        mkt_ok: "",
        final_saved: "",
    },
};

const messages = buildRewriteMessages({
    rowNumber: 2,
    postDate: "2026-06-24",
    postTime: "09:30",
    targetGroupName: "Nhom an lanh",
    targetGroupLink: "https://zalo.me/g/example",
    targetAudienceNote: "Me bim quan tam suc khoe",
    sourcePostText: "Nguon bai viet rat dai ".repeat(8),
    rewriteInstruction: "Them CTA binh luan.",
    generatedContent: "",
    generated: false,
    mktOk: false,
    finalSaved: false,
});

assert.equal(messages[0]?.role, "system");
assert.equal(messages[1]?.content.includes("Nhom an lanh"), true);
assert.equal(messages[1]?.content.includes("Do not copy distinctive wording"), true);
assert.equal(normalizeGeneratedContent("\" Bai viet moi. \"\n"), "Bai viet moi.");

const generated = await generateContentReviewRows({
    rows: [
        eligibleRow,
        {
            rowNumber: 3,
            values: {
                target_group_name: "",
                source_post_text: "",
                generated: "",
                mkt_ok: "",
                final_saved: "",
            },
        },
    ],
    now: "2026-06-23T10:00:00.000Z",
    generator: async (row) => `Ban viet moi cho ${row.targetGroupName}.`,
});

assert.equal(generated.counts.generated, 1);
assert.equal(generated.counts.skipped, 1);
assert.equal(generated.updates.some((update) => update.header === "generated_content"), true);
assert.equal(generated.updates.some((update) => update.header === "generated" && update.value === true), true);

const saved = await saveApprovedContentReviewRows({
    rows: [
        {
            rowNumber: 4,
            values: {
                post_date: "2026-06-24",
                post_time: "20:00",
                target_group_name: "Nhom da duyet",
                target_group_link: "https://zalo.me/g/approved",
                target_audience_note: "Nguoi ban hang",
                source_post_text: "Nguon bai viet rat dai ".repeat(8),
                generated_content: "Ban da duoc MKT sua va duyet.",
                generated: true,
                mkt_ok: true,
                final_saved: false,
                review_note: "OK",
            },
        },
        eligibleRow,
    ],
    now: "2026-06-23T10:05:00.000Z",
    saveItem: (input) => ({
        content_id: "content_review_test",
        post_date: input.post_date,
        post_time: input.post_time,
        target_group_name: input.target_group_name,
        target_group_link: input.target_group_link,
        target_audience_note: input.target_audience_note,
        generated_content: input.generated_content,
        source_post_excerpt: input.source_post_excerpt,
        source_sheet_row_number: input.source_sheet_row_number,
        review_note: input.review_note,
        saved_at: "2026-06-23T10:05:00.000Z",
        updated_at: "2026-06-23T10:05:00.000Z",
    }),
});

assert.equal(saved.counts.saved, 1);
assert.equal(saved.counts.skipped, 1);
assert.equal(saved.updates.some((update) => update.header === "final_saved" && update.value === true), true);
assert.equal(saved.updates.some((update) => update.header === "final_content_id" && update.value === "content_review_test"), true);

console.log("content review service checks passed");
