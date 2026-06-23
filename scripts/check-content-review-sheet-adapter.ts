import assert from "node:assert/strict";
import {
    parseDelimitedContentReviewRows,
    writeContentReviewUpdatesWithWebhook,
} from "../server/src/content-review/sheet-adapter.ts";

const csv = [
    "post_date,post_time,target_group_name,source_post_text,generated_content,generated,mkt_ok,final_saved",
    "2026-06-24,09:30,Nhom an lanh,\"Nguon co dau phay, va xuong dong\",,FALSE,FALSE,FALSE",
].join("\n");

const rows = parseDelimitedContentReviewRows(csv);
assert.equal(rows.length, 1);
assert.equal(rows[0]?.rowNumber, 2);
assert.equal(rows[0]?.values.target_group_name, "Nhom an lanh");
assert.equal(rows[0]?.values.source_post_text, "Nguon co dau phay, va xuong dong");

let capturedBody = "";
const response = await writeContentReviewUpdatesWithWebhook({
    webhookUrl: "https://script.google.com/macros/s/example/exec",
    spreadsheetId: "sheet-123",
    sheetName: "Content Review",
    updates: [
        { rowNumber: 2, header: "generated_content", value: "Ban moi" },
        { rowNumber: 2, header: "generated", value: true },
    ],
    fetchImpl: async (_url, init) => {
        capturedBody = String(init?.body ?? "");
        return new Response(JSON.stringify({ ok: true, updated: 2 }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    },
});

assert.equal(response.ok, true);
assert.equal(JSON.parse(capturedBody).updates.length, 2);
assert.equal(JSON.parse(capturedBody).sheetName, "Content Review");

console.log("content review sheet adapter checks passed");
