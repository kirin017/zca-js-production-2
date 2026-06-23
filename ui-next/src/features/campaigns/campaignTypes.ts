export type CampaignGoalId = "source-groups" | "invites" | "post" | "messages" | "queue";

export type Phase1Dashboard = {
    accounts?: unknown[];
    action_queue?: unknown[];
    queue?: unknown[];
    notifications?: unknown[];
    [key: string]: unknown;
};

export type InviteSourceGroup = {
    source_group_id: string;
    source_group_link?: string;
    source_group_name?: string;
    canonical_cluster?: string;
    priority?: string;
    status?: "active" | "needs_review" | "paused" | "rejected";
    matched_target_group_id?: string;
    source_account?: string;
    owner_account?: string;
    member_count?: number;
    conversion_score?: number;
    matched_keywords?: string[];
};

export type InviteTargetGroup = {
    target_group_id: string;
    target_group_name?: string;
    target_link?: string;
    canonical_cluster?: string;
    is_link_enabled?: boolean;
};

export type InviteCandidate = {
    candidate_id: string;
    source_group_id?: string;
    target_group_id?: string;
    recipient_uid?: string;
    recipient_name?: string;
    recipient_gender?: string;
    sending_account_id?: string;
    approval_status?: string;
    message_text?: string;
    risk_flags?: string[];
};

export type ActionQueueItem = {
    action_id: string;
    type: string;
    status: "queued" | "approved" | "running" | "success" | "failed" | "blocked" | "skipped";
    account_id?: string;
    campaign_id?: string;
    target_id?: string;
    error?: string;
    result?: unknown;
};

export type ContentReviewRawRow = {
    rowNumber: number;
    values: Record<string, unknown>;
};

export type ContentReviewCellUpdate = {
    rowNumber: number;
    header: string;
    value: string | boolean;
};

export type ContentReviewBatchResult = {
    rows: Array<{
        rowNumber: number;
        status: "generated" | "saved" | "skipped" | "error";
        reason?: string;
        contentId?: string;
        updates: ContentReviewCellUpdate[];
    }>;
    counts: {
        generated: number;
        saved: number;
        skipped: number;
        errors: number;
    };
    updates: ContentReviewCellUpdate[];
    sheetWrite?: unknown;
};

export type ContentReviewRowsRequest = {
    rows: ContentReviewRawRow[];
    now?: string;
    writeBack?: boolean;
    sheet?: {
        webhookUrl: string;
        spreadsheetId?: string;
        sheetName?: string;
    };
};

export type ContentReviewLibraryItem = {
    content_id: string;
    post_date?: string;
    post_time?: string;
    target_group_name?: string;
    target_group_link?: string;
    generated_content?: string;
    saved_at?: string;
    updated_at?: string;
};
