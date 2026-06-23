import { describe, expect, it } from "vitest";
import {
    CONTENT_REVIEW_REQUIRED_HEADERS,
    parseContentReviewRowsFromText,
    summarizeContentReviewRows,
} from "./contentReviewModel";

describe("contentReviewModel", () => {
    it("parses pasted Google Sheet rows as TSV with row numbers", () => {
        const text = [
            CONTENT_REVIEW_REQUIRED_HEADERS.join("\t"),
            [
                "2026-06-24",
                "09:30",
                "Nhom an lanh",
                "https://zalo.me/g/example",
                "Me bim quan tam suc khoe",
                "Nguon bai viet rat dai ".repeat(8),
                "Them CTA binh luan",
                "",
                "",
                "",
                "",
                "",
                "",
            ].join("\t"),
        ].join("\n");

        const parsed = parseContentReviewRowsFromText(text);

        expect(parsed.delimiter).toBe("\t");
        expect(parsed.missingHeaders).toEqual([]);
        expect(parsed.rows).toHaveLength(1);
        expect(parsed.rows[0]).toEqual(
            expect.objectContaining({
                rowNumber: 2,
                values: expect.objectContaining({
                    target_group_name: "Nhom an lanh",
                    source_post_text: expect.stringContaining("Nguon bai viet"),
                }),
            }),
        );
    });

    it("reports missing headers and summarizes runnable rows", () => {
        const parsed = parseContentReviewRowsFromText(
            [
                "post_date,post_time,target_group_name,source_post_text,generated_content,generated,mkt_ok,final_saved",
                "2026-06-24,09:30,Nhom A,\"Nguon bai viet rat dai\",,FALSE,FALSE,FALSE",
                "2026-06-25,10:00,Nhom B,\"Nguon bai viet rat dai\",Ban da duyet,TRUE,TRUE,FALSE",
                "2026-06-26,11:00,Nhom C,\"Nguon bai viet rat dai\",Ban da luu,TRUE,TRUE,TRUE",
            ].join("\n"),
        );

        expect(parsed.missingHeaders).toContain("review_note");

        const summary = summarizeContentReviewRows(parsed.rows);

        expect(summary.total).toBe(3);
        expect(summary.generateReady).toBe(1);
        expect(summary.finalizeReady).toBe(1);
        expect(summary.alreadySaved).toBe(1);
    });
});
