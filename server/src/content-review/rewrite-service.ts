import { callLlmChat, type LlmChatMessage } from "../llm.ts";
import type { SaveContentReviewItemInput, StoredContentReviewItem } from "../store.ts";
import {
    type ContentReviewBatchResult,
    type ContentReviewCellUpdate,
    type ContentReviewGenerator,
    type ContentReviewHeader,
    type ContentReviewRawRow,
    type ContentReviewRow,
    type ContentReviewRowResult,
} from "./types.ts";
import {
    getFinalSaveSkipReason,
    getGenerationSkipReason,
    normalizeContentReviewRows,
} from "./sheet-model.ts";

type SaveItem = (input: SaveContentReviewItemInput) => StoredContentReviewItem;

function cell(row: ContentReviewRow, header: ContentReviewHeader, value: string | boolean): ContentReviewCellUpdate {
    return { rowNumber: row.rowNumber, header, value };
}

function countRows(rows: ContentReviewRowResult[]): ContentReviewBatchResult["counts"] {
    return {
        generated: rows.filter((row) => row.status === "generated").length,
        saved: rows.filter((row) => row.status === "saved").length,
        skipped: rows.filter((row) => row.status === "skipped").length,
        errors: rows.filter((row) => row.status === "error").length,
    };
}

function batch(rows: ContentReviewRowResult[]): ContentReviewBatchResult {
    return {
        rows,
        counts: countRows(rows),
        updates: rows.flatMap((row) => row.updates),
    };
}

function sourceExcerpt(value: string): string {
    return value.replace(/\s+/g, " ").trim().slice(0, 500);
}

export function normalizeGeneratedContent(value: string): string {
    return value
        .trim()
        .replace(/^["']+/, "")
        .replace(/["']+$/, "")
        .trim();
}

export function buildRewriteMessages(row: ContentReviewRow): LlmChatMessage[] {
    const context = [
        `Target group: ${row.targetGroupName}`,
        row.targetGroupLink ? `Target group link: ${row.targetGroupLink}` : undefined,
        row.targetAudienceNote ? `Audience note: ${row.targetAudienceNote}` : undefined,
        row.rewriteInstruction ? `Operator instruction: ${row.rewriteInstruction}` : undefined,
        `Scheduled date: ${row.postDate || "not set"}`,
        `Scheduled time: ${row.postTime || "not set"}`,
        "Do not copy distinctive wording from the source post.",
    ].filter(Boolean).join("\n");

    return [
        {
            role: "system",
            content: [
                "You write Vietnamese Zalo group marketing posts for review by a marketing team.",
                "Preserve the useful idea from the source post, but create a new original post.",
                "Do not copy distinctive wording, sentence order, personal claims, or formatting from the source.",
                "Return exactly one finished draft. Do not include explanations or alternatives.",
            ].join(" "),
        },
        {
            role: "user",
            content: [
                context,
                "",
                "Source post to rewrite:",
                row.sourcePostText,
            ].join("\n"),
        },
    ];
}

export function createLlmContentReviewGenerator(): ContentReviewGenerator {
    return async (row) => {
        const result = await callLlmChat({
            messages: buildRewriteMessages(row),
            source: "content_review",
            temperature: 0.4,
        });
        return normalizeGeneratedContent(result.message.content);
    };
}

export async function generateContentReviewRows(input: {
    rows: ContentReviewRawRow[];
    generator: ContentReviewGenerator;
    now?: string;
}): Promise<ContentReviewBatchResult> {
    const now = input.now ?? new Date().toISOString();
    const rows = normalizeContentReviewRows(input.rows);
    const results: ContentReviewRowResult[] = [];

    for (const row of rows) {
        const skipReason = getGenerationSkipReason(row);
        if (skipReason) {
            const updates = skipReason === "Already generated."
                ? []
                : [cell(row, "review_note", skipReason)];
            results.push({ rowNumber: row.rowNumber, status: "skipped", reason: skipReason, updates });
            continue;
        }

        try {
            const generated = normalizeGeneratedContent(await input.generator(row));
            if (!generated) throw new Error("Generator returned empty content.");
            results.push({
                rowNumber: row.rowNumber,
                status: "generated",
                updates: [
                    cell(row, "generated_content", generated),
                    cell(row, "generated", true),
                    cell(row, "review_note", `Generated at ${now}.`),
                ],
            });
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            results.push({
                rowNumber: row.rowNumber,
                status: "error",
                reason,
                updates: [cell(row, "review_note", `Generation error: ${reason}`)],
            });
        }
    }

    return batch(results);
}

export async function saveApprovedContentReviewRows(input: {
    rows: ContentReviewRawRow[];
    saveItem: SaveItem;
    now?: string;
}): Promise<ContentReviewBatchResult> {
    const now = input.now ?? new Date().toISOString();
    const rows = normalizeContentReviewRows(input.rows);
    const results: ContentReviewRowResult[] = [];

    for (const row of rows) {
        const skipReason = getFinalSaveSkipReason(row);
        if (skipReason) {
            const updates = skipReason === "MKT approval is not checked." || skipReason === "Final content is already saved."
                ? []
                : [cell(row, "review_note", skipReason)];
            results.push({ rowNumber: row.rowNumber, status: "skipped", reason: skipReason, updates });
            continue;
        }

        try {
            const saved = input.saveItem({
                post_date: row.postDate,
                post_time: row.postTime,
                target_group_name: row.targetGroupName,
                target_group_link: row.targetGroupLink,
                target_audience_note: row.targetAudienceNote,
                generated_content: row.generatedContent,
                source_post_excerpt: sourceExcerpt(row.sourcePostText),
                source_sheet_row_number: row.rowNumber,
                review_note: row.reviewNote,
                review_status: "approved",
            });
            results.push({
                rowNumber: row.rowNumber,
                status: "saved",
                contentId: saved.content_id,
                updates: [
                    cell(row, "final_content_id", saved.content_id),
                    cell(row, "final_saved", true),
                    cell(row, "review_note", `Saved to content library at ${now}.`),
                ],
            });
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            results.push({
                rowNumber: row.rowNumber,
                status: "error",
                reason,
                updates: [cell(row, "review_note", `Content library save error: ${reason}`)],
            });
        }
    }

    return batch(results);
}
