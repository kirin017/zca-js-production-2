import type { ContentReviewCellUpdate, ContentReviewRawRow } from "./types.ts";

export type ContentReviewWebhookWriteInput = {
    webhookUrl: string;
    spreadsheetId?: string;
    sheetName?: string;
    updates: ContentReviewCellUpdate[];
    fetchImpl?: typeof fetch;
};

export type ContentReviewWebhookWriteResult = {
    ok: boolean;
    status: number;
    body: unknown;
};

function parseDelimitedMatrix(text: string, delimiter: string): string[][] {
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

export function parseDelimitedContentReviewRows(text: string, delimiter: "," | "\t" = ","): ContentReviewRawRow[] {
    const matrix = parseDelimitedMatrix(text, delimiter);
    const headers = matrix[0]?.map((header) => header.trim()) ?? [];
    return matrix.slice(1).map((values, index) => {
        const record: Record<string, unknown> = {};
        headers.forEach((header, headerIndex) => {
            if (header) record[header] = values[headerIndex]?.trim() ?? "";
        });
        return {
            rowNumber: index + 2,
            values: record,
        };
    });
}

export async function writeContentReviewUpdatesWithWebhook(
    input: ContentReviewWebhookWriteInput,
): Promise<ContentReviewWebhookWriteResult> {
    if (!input.webhookUrl.trim()) throw new Error("CONTENT_REVIEW_SHEET_WEBHOOK_URL is required for write-back.");
    const fetcher = input.fetchImpl ?? fetch;
    const response = await fetcher(input.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            spreadsheetId: input.spreadsheetId,
            sheetName: input.sheetName,
            updates: input.updates,
        }),
    });

    const text = await response.text();
    let body: unknown = text;
    try {
        body = text ? JSON.parse(text) : {};
    } catch {
        body = text;
    }

    if (!response.ok) {
        throw new Error(`Sheet webhook ${response.status}: ${typeof body === "string" ? body : JSON.stringify(body)}`);
    }

    return {
        ok: true,
        status: response.status,
        body,
    };
}
