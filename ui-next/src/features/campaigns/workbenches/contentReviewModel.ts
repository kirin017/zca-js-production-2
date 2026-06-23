import type { ContentReviewRawRow } from "../campaignTypes";

export const CONTENT_REVIEW_REQUIRED_HEADERS = [
    "post_date",
    "post_time",
    "target_group_name",
    "target_group_link",
    "target_audience_note",
    "source_post_text",
    "rewrite_instruction",
    "generated_content",
    "generated",
    "mkt_ok",
    "final_saved",
    "review_note",
    "final_content_id",
] as const;

export type ContentReviewRequiredHeader = typeof CONTENT_REVIEW_REQUIRED_HEADERS[number];

export type ParsedContentReviewRows = {
    delimiter: "," | "\t";
    headers: string[];
    missingHeaders: ContentReviewRequiredHeader[];
    rows: ContentReviewRawRow[];
};

export type ContentReviewRowSummary = {
    total: number;
    generateReady: number;
    finalizeReady: number;
    alreadySaved: number;
};

function cleanCell(value: string | undefined): string {
    return (value ?? "").trim();
}

function parseCheckbox(value: unknown): boolean {
    if (typeof value === "boolean") return value;
    const text = String(value ?? "").trim().toLowerCase();
    return ["1", "true", "yes", "checked", "x", "on"].includes(text);
}

function detectDelimiter(text: string): "," | "\t" {
    const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
    return firstLine.includes("\t") ? "\t" : ",";
}

function parseDelimitedMatrix(text: string, delimiter: "," | "\t"): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = "";
    let quoted = false;

    for (let index = 0; index < text.length; index += 1) {
        const char = text[index];
        const next = text[index + 1];

        if (char === "\"" && quoted && next === "\"") {
            cell += "\"";
            index += 1;
            continue;
        }

        if (char === "\"") {
            quoted = !quoted;
            continue;
        }

        if (char === delimiter && !quoted) {
            row.push(cell);
            cell = "";
            continue;
        }

        if ((char === "\n" || char === "\r") && !quoted) {
            if (char === "\r" && next === "\n") index += 1;
            row.push(cell);
            if (row.some((value) => value.trim())) rows.push(row);
            row = [];
            cell = "";
            continue;
        }

        cell += char;
    }

    row.push(cell);
    if (row.some((value) => value.trim())) rows.push(row);
    return rows;
}

export function parseContentReviewRowsFromText(text: string): ParsedContentReviewRows {
    const delimiter = detectDelimiter(text);
    const matrix = parseDelimitedMatrix(text, delimiter);
    const headers = (matrix[0] ?? []).map((header) => header.trim());
    const headerSet = new Set(headers);
    const rows = matrix.slice(1).map((values, index) => {
        const record: Record<string, string> = {};
        headers.forEach((header, headerIndex) => {
            if (header) record[header] = cleanCell(values[headerIndex]);
        });
        return {
            rowNumber: index + 2,
            values: record,
        };
    });

    return {
        delimiter,
        headers,
        rows,
        missingHeaders: CONTENT_REVIEW_REQUIRED_HEADERS.filter((header) => !headerSet.has(header)),
    };
}

export function summarizeContentReviewRows(rows: ContentReviewRawRow[]): ContentReviewRowSummary {
    return rows.reduce<ContentReviewRowSummary>(
        (summary, row) => {
            const generatedContent = String(row.values.generated_content ?? "").trim();
            const mktOk = parseCheckbox(row.values.mkt_ok);
            const finalSaved = parseCheckbox(row.values.final_saved);

            summary.total += 1;
            if (finalSaved) summary.alreadySaved += 1;
            else if (mktOk && generatedContent) summary.finalizeReady += 1;
            else if (!parseCheckbox(row.values.generated) && !generatedContent) summary.generateReady += 1;

            return summary;
        },
        { total: 0, generateReady: 0, finalizeReady: 0, alreadySaved: 0 },
    );
}
