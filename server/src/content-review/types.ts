export const CONTENT_REVIEW_HEADERS = [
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

export type ContentReviewHeader = typeof CONTENT_REVIEW_HEADERS[number];

export type ContentReviewRawRow = {
    rowNumber: number;
    values: Record<string, unknown>;
};

export type ContentReviewRow = {
    rowNumber: number;
    postDate: string;
    postTime: string;
    targetGroupName: string;
    targetGroupLink?: string;
    targetAudienceNote?: string;
    sourcePostText: string;
    rewriteInstruction?: string;
    generatedContent: string;
    generated: boolean;
    mktOk: boolean;
    finalSaved: boolean;
    reviewNote?: string;
    finalContentId?: string;
};

export type ContentReviewCellValue = string | boolean;

export type ContentReviewCellUpdate = {
    rowNumber: number;
    header: ContentReviewHeader;
    value: ContentReviewCellValue;
};

export type ContentReviewRowStatus = "generated" | "saved" | "skipped" | "error";

export type ContentReviewRowResult = {
    rowNumber: number;
    status: ContentReviewRowStatus;
    reason?: string;
    contentId?: string;
    updates: ContentReviewCellUpdate[];
};

export type ContentReviewBatchResult = {
    rows: ContentReviewRowResult[];
    counts: {
        generated: number;
        saved: number;
        skipped: number;
        errors: number;
    };
    updates: ContentReviewCellUpdate[];
};

export type ContentReviewGenerator = (row: ContentReviewRow) => Promise<string>;

export type ContentReviewSaveInput = {
    post_date: string;
    post_time: string;
    target_group_name: string;
    target_group_link?: string;
    target_audience_note?: string;
    generated_content: string;
    source_post_excerpt: string;
    source_sheet_row_number: number;
    review_note?: string;
};
