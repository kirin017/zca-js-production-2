import {
    CONTENT_REVIEW_HEADERS,
    type ContentReviewHeader,
    type ContentReviewRawRow,
    type ContentReviewRow,
} from "./types.ts";

export { CONTENT_REVIEW_HEADERS };

const TRUE_VALUES = new Set(["1", "true", "yes", "y", "checked", "x", "on"]);

function normalizeHeader(value: string): string {
    return value.trim().toLowerCase();
}

function cleanText(value: unknown): string {
    if (value === null || value === undefined) return "";
    return String(value).replace(/\r\n/g, "\n").trim();
}

function optionalText(value: unknown): string | undefined {
    const text = cleanText(value);
    return text ? text : undefined;
}

export function parseSheetCheckbox(value: unknown): boolean {
    if (typeof value === "boolean") return value;
    if (typeof value === "number") return value === 1;
    const text = cleanText(value).toLowerCase();
    return TRUE_VALUES.has(text);
}

function getValue(values: Record<string, unknown>, header: ContentReviewHeader): unknown {
    if (Object.prototype.hasOwnProperty.call(values, header)) return values[header];
    const wanted = normalizeHeader(header);
    const matchedKey = Object.keys(values).find((key) => normalizeHeader(key) === wanted);
    return matchedKey ? values[matchedKey] : undefined;
}

export function assertContentReviewHeaders(headers: string[]): {
    ok: boolean;
    missing: ContentReviewHeader[];
} {
    const present = new Set(headers.map(normalizeHeader));
    const missing = CONTENT_REVIEW_HEADERS.filter((header) => !present.has(header));
    return { ok: missing.length === 0, missing };
}

export function normalizeContentReviewRow(input: ContentReviewRawRow): ContentReviewRow {
    return {
        rowNumber: input.rowNumber,
        postDate: cleanText(getValue(input.values, "post_date")),
        postTime: cleanText(getValue(input.values, "post_time")),
        targetGroupName: cleanText(getValue(input.values, "target_group_name")),
        targetGroupLink: optionalText(getValue(input.values, "target_group_link")),
        targetAudienceNote: optionalText(getValue(input.values, "target_audience_note")),
        sourcePostText: cleanText(getValue(input.values, "source_post_text")),
        rewriteInstruction: optionalText(getValue(input.values, "rewrite_instruction")),
        generatedContent: cleanText(getValue(input.values, "generated_content")),
        generated: parseSheetCheckbox(getValue(input.values, "generated")),
        mktOk: parseSheetCheckbox(getValue(input.values, "mkt_ok")),
        finalSaved: parseSheetCheckbox(getValue(input.values, "final_saved")),
        reviewNote: optionalText(getValue(input.values, "review_note")),
        finalContentId: optionalText(getValue(input.values, "final_content_id")),
    };
}

export function normalizeContentReviewRows(inputs: ContentReviewRawRow[]): ContentReviewRow[] {
    return inputs.map(normalizeContentReviewRow);
}

export function getGenerationSkipReason(row: ContentReviewRow): string | undefined {
    if (row.finalSaved) return "Final content is already saved.";
    if (row.mktOk) return "MKT already approved; generation skipped to avoid overwriting approved content.";
    if (row.generated && row.generatedContent) return "Already generated.";
    if (row.generated && !row.generatedContent) return "Generated is checked but generated_content is empty.";
    if (row.generatedContent) return "generated_content already has text; clear it before regenerating.";
    if (!row.sourcePostText) return "Missing source_post_text.";
    if (row.sourcePostText.length < 80) return "source_post_text is shorter than 80 characters.";
    if (!row.targetGroupName) return "Missing target_group_name.";
    return undefined;
}

export function getFinalSaveSkipReason(row: ContentReviewRow): string | undefined {
    if (row.finalSaved) return "Final content is already saved.";
    if (!row.mktOk) return "MKT approval is not checked.";
    if (!row.generatedContent) return "generated_content is empty.";
    if (!row.postDate) return "Missing post_date.";
    if (!row.postTime) return "Missing post_time.";
    return undefined;
}
