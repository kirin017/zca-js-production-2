export type CampaignGoalId =
    | "groups"
    | "source-groups"
    | "phone-leads"
    | "invites"
    | "group-invites"
    | "friend-requests"
    | "post"
    | "messages"
    | "accounts"
    | "crm"
    | "agent-jobs"
    | "queue";

export type Phase1Dashboard = {
    generated_at?: string;
    accounts?: {
        total?: number;
        risk?: number;
        by_status?: Record<string, number>;
    };
    phone_leads?: {
        total?: number;
        resolved?: number;
        by_stage?: Record<string, number>;
    };
    group_candidates?: {
        total?: number;
        inspected?: number;
        priority?: number;
        scanned_members?: number;
        by_status?: Record<string, number>;
        progress?: Record<string, number>;
    };
    action_queue?: {
        total?: number;
        by_status?: Record<string, number>;
        by_type?: Record<string, number>;
    };
    agent_jobs?: {
        total?: number;
        queued?: number;
        running?: number;
        by_status?: Record<string, number>;
        by_type?: Record<string, number>;
    };
    friend_requests?: Record<string, unknown>;
    group_invites?: Record<string, unknown>;
    message_campaigns?: unknown;
    inbox?: {
        inbound_total?: number;
        new_notifications?: number;
        sla_overdue?: number;
    };
    notifications?: {
        total?: number;
        by_type?: Record<string, number>;
        by_status?: Record<string, number>;
    };
    stage_funnel?: Record<string, number>;
    template_performance?: Record<string, { success?: number; failed?: number; total?: number }>;
    [key: string]: unknown;
};

export type InviteSourceGroup = {
    source_group_id: string;
    source_group_link?: string;
    source_link?: string;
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
    owner_account?: string;
    is_link_enabled?: boolean;
    traffic_status?: "ready" | "not_ready" | "paused";
};

export type InviteTargetGroupImportRequest = {
    rows: Partial<InviteTargetGroup>[];
};

export type InviteTargetGroupImportResult = {
    imported: number;
    ready: number;
    not_ready: number;
    groups: InviteTargetGroup[];
};

export type InviteSourceGroupImportRequest = {
    rows: Array<Partial<InviteSourceGroup> & Record<string, unknown>>;
};

export type InviteSourceGroupImportResult = {
    imported: number;
    matched: number;
    needs_review: number;
    groups: InviteSourceGroup[];
};

export type InviteCandidate = {
    candidate_id: string;
    recipient_id?: string;
    source_group_id?: string;
    source_group_name?: string;
    target_group_id?: string;
    target_group_name?: string;
    target_link?: string;
    recipient_uid?: string;
    recipient_name?: string;
    recipient_display_name?: string;
    recipient_gender?: string;
    sending_account_id?: string;
    campaign_id?: string;
    template_key?: string;
    approval_status?: string;
    message_text?: string;
    risk_flags?: string[];
    reason?: string;
    action_id?: string;
    updated_at?: string;
};

export type InviteCandidateStats = {
    total?: number;
    by_status?: Record<string, number>;
    by_cluster?: Record<string, number>;
    by_target_group?: Record<string, number>;
    by_source_group?: Record<string, number>;
    by_account?: Record<string, number>;
    generated_today?: number;
    queued_today?: number;
    sent_today?: number;
    failed_today?: number;
};

export type InviteEvent = {
    event_id: string;
    candidate_id: string;
    event_type: string;
    operator?: string;
    event_payload?: Record<string, unknown>;
    created_at: string;
};

export type ActionQueueItem = {
    action_id: string;
    type: string;
    status: "queued" | "approved" | "running" | "success" | "failed" | "blocked" | "skipped";
    account_id?: string;
    target_type?: string;
    campaign_id?: string;
    template_id?: string;
    target_id?: string;
    payload?: Record<string, unknown>;
    reason?: string;
    error?: string;
    result?: unknown;
    created_at?: string;
    updated_at?: string;
    approved_at?: string;
    started_at?: string;
    executed_at?: string;
    attempt_count?: number;
};

export type ActionQueueStats = {
    total?: number;
    by_status?: Record<string, number>;
    by_type?: Record<string, number>;
};

export type ActionQueueCreateRequest = {
    type: string;
    account_id: string;
    target_type: string;
    target_id: string;
    campaign_id?: string;
    template_id?: string;
    payload?: Record<string, unknown>;
};

export type ActionQueueUpdateRequest = Partial<
    Pick<ActionQueueItem, "account_id" | "target_type" | "target_id" | "campaign_id" | "template_id" | "payload">
>;

export type Phase1Account = {
    account_id: string;
    phone?: string;
    kind?: string;
    role?: "scan" | "friend" | "invite" | "group_care" | "inbox_sale" | "cskh";
    status?: "warming" | "active" | "limited" | "reported" | "locked";
    owner?: string;
    campaign_id?: string;
    profile_set_id?: string;
    risk_flags?: string[];
    own_id?: string;
    display_name?: string;
    updated_at?: string;
};

export type Phase1AccountRole = NonNullable<Phase1Account["role"]>;

export type Phase1AccountStatus = NonNullable<Phase1Account["status"]>;

export type Phase1AccountStatusUpdateRequest = {
    status: Phase1AccountStatus;
    risk_flags?: string[];
};

export type ProfileSet = {
    profile_set_id: string;
    campaign_id?: string;
    avatar_path?: string;
    display_name?: string;
    bio?: string;
    target_segment?: string;
    opening_script_id?: string;
    created_at?: string;
    updated_at?: string;
};

export type ProfileSetCreateRequest = Partial<
    Pick<
        ProfileSet,
        | "profile_set_id"
        | "campaign_id"
        | "avatar_path"
        | "display_name"
        | "bio"
        | "target_segment"
        | "opening_script_id"
    >
>;

export type ProfileSetApplyResult = {
    account: Phase1Account;
    action: ActionQueueItem;
};

export type AgentJobType =
    | "discover_sources"
    | "inspect_candidates"
    | "score_candidates"
    | "analyze_care_sample"
    | "build_mapping"
    | "generate_content"
    | "build_queue"
    | "run_approved_queue"
    | "audit_campaign";

export type AgentJobStatus = "queued" | "running" | "success" | "failed" | "blocked" | "cancelled";

export type AgentJob = {
    job_id: string;
    type: AgentJobType;
    status: AgentJobStatus;
    priority: number;
    campaign_id?: string;
    account_id?: string;
    source_id?: string;
    assigned_agent?: string;
    requested_by?: string;
    claimed_by?: string;
    input?: Record<string, unknown>;
    output?: Record<string, unknown>;
    error?: string;
    reason?: string;
    depends_on?: string[];
    action_ids?: string[];
    created_at: string;
    updated_at: string;
    started_at?: string;
    completed_at?: string;
    attempt_count?: number;
};

export type AgentJobQuery = {
    status?: AgentJobStatus | "";
    type?: AgentJobType | "";
    campaignId?: string;
    assignedAgent?: string;
    limit?: number;
};

export type AgentJobCreateRequest = {
    type: AgentJobType;
    status?: AgentJobStatus;
    priority?: number;
    campaign_id?: string;
    account_id?: string;
    source_id?: string;
    assigned_agent?: string;
    requested_by?: string;
    claimed_by?: string;
    input?: Record<string, unknown>;
    output?: Record<string, unknown>;
    reason?: string;
    depends_on?: string[];
    action_ids?: string[];
};

export type AgentJobClaimRequest = {
    job_id?: string;
    agent_id: string;
    campaign_id?: string;
    types?: AgentJobType[];
    limit?: number;
};

export type AgentJobLifecycleRequest = {
    output?: Record<string, unknown>;
    action_ids?: string[];
    error?: string;
    reason?: string;
};

export type AgentJobRequeueRequest = {
    priority?: number;
    assigned_agent?: string;
    reason?: string;
};

export type PhoneLead = {
    phone: string;
    source_id?: string;
    zalo_uid?: string;
    profile_name?: string;
    friend_status?: string;
    segment?: string;
    stage?: string;
    last_touch_at?: string;
    next_follow_up_at?: string;
    raw?: unknown;
    created_at?: string;
    updated_at?: string;
};

export type PhoneLeadImportRequest = {
    text?: string;
    phones?: string[];
    source_id?: string;
    campaign_id?: string;
    segment?: string;
};

export type PhoneLeadImportResult = {
    imported: number;
    phone_leads: PhoneLead[];
};

export type PhoneLeadResolveRequest = {
    account_id: string;
    phones?: string[];
    campaign_id?: string;
    limit?: number;
    run?: boolean;
};

export type PhoneLeadResolveResult = {
    enqueued: number;
    actions: ActionQueueItem[];
    executed?: unknown[];
};

export type PhoneLeadConvertRequest = {
    account_id: string;
    text?: string;
    phones?: string[];
    source_id?: string;
    campaign_id?: string;
    segment?: string;
    limit?: number;
};

export type PhoneLeadConvertResult = {
    imported: number;
    enqueued?: number;
    executed?: unknown[];
    phone_leads: PhoneLead[];
};

export type CustomerStageUpdateRequest = {
    stage: string;
    reason?: string;
    operator?: string;
    strict?: boolean;
};

export type CustomerStageUpdateResult = {
    history?: {
        history_id?: string;
        customer_id?: string;
        old_stage?: string;
        new_stage?: string;
        reason?: string;
        operator?: string;
        created_at?: string;
    };
    updated: {
        phone_lead?: boolean;
        group_members?: number;
    };
};

export type ZaloCrmConfig = {
    base_url_configured?: boolean;
    base_url?: string;
    sync_path?: string;
    mock_allowed?: boolean;
    has_secret?: boolean;
    has_org_id?: boolean;
    has_api_key?: boolean;
    timeout_ms?: number;
};

export type Phase1Notification = {
    notification_id: string;
    type: string;
    owner?: string;
    account_id?: string;
    thread_id?: string;
    message: string;
    status: string;
    created_at: string;
    read_at?: string;
    error?: string;
    metadata?: Record<string, unknown>;
};

export type ZaloCrmSyncConversationRequest = {
    event_id?: string;
    account_id?: string;
};

export type ZaloCrmSyncConversationResult = Record<string, unknown>;

export type ZaloWebhookEvent = {
    event_id?: string;
    account_id?: string;
    thread_id?: string;
    thread_type?: string;
    direction?: "inbound" | "outbound";
    message_text?: string;
    attachments?: unknown[];
    campaign_id?: string;
    source_id?: string;
    zalo_crm_thread_url?: string;
    raw?: unknown;
    created_at?: string;
};

export type ZaloWebhookEventRequest = Partial<ZaloWebhookEvent> & Record<string, unknown>;

export type ZaloWebhookEventResult = {
    event?: ZaloWebhookEvent;
    notification?: Phase1Notification;
    [key: string]: unknown;
};

export type TestNotificationRequest = {
    type?: string;
    owner?: string;
    account_id?: string;
    thread_id?: string;
    message?: string;
    metadata?: Record<string, unknown>;
};

export type GroupCandidate = {
    group_link: string;
    group_id?: string;
    name?: string;
    member_count?: number;
    keywords?: string[];
    score?: number;
    score_breakdown?: Record<string, unknown>;
    status?: "new" | "inspected" | "priority" | "joined" | "rejected" | "error";
    source_id?: string;
    recommended_action?: string;
    raw?: unknown;
    created_at?: string;
    updated_at?: string;
};

export type GroupScanProgress = {
    total_groups?: number;
    inspected_groups?: number;
    joined_groups?: number;
    member_rows?: number;
    queued_actions?: number;
    running_actions?: number;
    inspect_percent?: number;
};

export type GroupCandidateImportRequest = {
    text?: string;
    links?: string[];
    source_id?: string;
    campaign_id?: string;
    keywords?: string[];
    pain_signals?: string[];
};

export type GroupCandidateImportResult = {
    imported: number;
    group_candidates: GroupCandidate[];
};

export type GroupCandidateInspectRequest = {
    account_id: string;
    links?: string[];
    campaign_id?: string;
    limit?: number;
    member_page?: number;
    run?: boolean;
};

export type GroupCandidateInspectResult = {
    enqueued: number;
    actions: ActionQueueItem[];
    executed?: unknown[];
};

export type GroupCandidateScoreRequest = {
    activity_score?: number;
    leader_score?: number;
    pain_score?: number;
    duplicate_penalty?: number;
    recommended_action?: string;
};

export type GroupScanMemberRequest = {
    account_id: string;
    campaign_id?: string;
    max_members?: number;
    join_before_scan?: boolean;
    run?: boolean;
};

export type GroupScanMemberResult = {
    action: ActionQueueItem;
    joined?: unknown[];
    executed?: unknown;
};

export type GroupMember = {
    group_id: string;
    zalo_uid: string;
    name?: string;
    gender?: "male" | "female" | "unknown";
    gender_raw?: unknown;
    gender_updated_at?: string;
    source_id?: string;
    stage?: string;
    tags?: string[];
    raw?: unknown;
    created_at?: string;
    updated_at?: string;
};

export type GroupCandidateConvertMembersRequest = {
    account_id: string;
    text?: string;
    links?: string[];
    group_links?: string[];
    source_id?: string;
    campaign_id?: string;
    keywords?: string[];
    pain_signals?: string[];
    max_members?: number;
    join_before_scan?: boolean;
    join_group?: boolean;
    join_delay_ms?: number;
};

export type GroupCandidateConvertMembersResult = {
    imported: number;
    inspected?: ActionQueueItem[];
    joined?: ActionQueueItem[];
    scanned?: ActionQueueItem[];
    group_members?: GroupMember[];
};

export type GroupMemberGenderEnrichRequest = {
    account_id: string;
    group_id?: string;
    limit?: number;
    dry_run?: boolean;
};

export type GroupMemberGenderEnrichResult = {
    mode?: "dry_run";
    account_id: string;
    group_id?: string;
    requested?: number;
    selected?: number;
    known_gender?: number;
    uids?: string[];
    fetched_profiles?: number;
    updated?: number;
    enriched_gender?: number;
    unknown_gender?: number;
    failed?: unknown[];
    variables?: string[];
};

export type GroupInviteBatchRequest = {
    account_id: string;
    target_group_id: string;
    source_group_id?: string;
    uids?: string[];
    limit?: number;
    delay_ms?: number;
    jitter_ms?: number;
    campaign_id?: string;
    dry_run?: boolean;
    run?: boolean;
    auto_approve?: boolean;
};

export type GroupInviteBatchResult = {
    mode?: "dry_run";
    requested?: number;
    selected?: number;
    enqueued?: number;
    source?: string;
    target_group_id?: string;
    source_group_id?: string;
    uids?: string[];
    actions?: ActionQueueItem[];
    executed?: unknown[];
    rate_limit?: {
        delay_ms?: number;
        jitter_ms?: number;
        min_delay_ms?: number;
        daily_limit?: number;
        remaining_today?: number;
    };
};

export type GroupInviteStats = {
    total?: number;
    pending?: number;
    running?: number;
    success?: number;
    failed?: number;
    by_status?: Record<string, number>;
    accounts?: Array<Record<string, unknown>>;
    recent?: Array<Record<string, unknown>>;
};

export type FriendRequestBatchRequest = {
    account_id: string;
    group_id?: string;
    uids?: string[];
    limit?: number;
    delay_ms?: number;
    jitter_ms?: number;
    campaign_id?: string;
    template_id?: string;
    message?: string;
    max_same_content_per_day?: number;
    dry_run?: boolean;
    run?: boolean;
    auto_approve?: boolean;
};

export type FriendRequestBatchResult = {
    mode?: "dry_run";
    requested?: number;
    selected?: number;
    enqueued?: number;
    source?: string;
    group_id?: string;
    uids?: string[];
    message?: string;
    actions?: ActionQueueItem[];
    executed?: unknown[];
    rate_limit?: {
        delay_ms?: number;
        jitter_ms?: number;
        min_delay_ms?: number;
        daily_limit?: number;
        remaining_today?: number;
    };
};

export type FriendRequestStats = {
    total?: number;
    pending?: number;
    running?: number;
    success?: number;
    failed?: number;
    by_status?: Record<string, number>;
    today?: Record<string, number>;
    accounts?: Array<Record<string, unknown>>;
};

export type QueueWorkbenchFilters = {
    status?: string;
    accountId?: string;
    campaignId?: string;
    type?: string;
    search?: string;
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
    target_audience_note?: string;
    generated_content?: string;
    source_post_excerpt?: string;
    source_sheet_row_number?: number;
    review_note?: string;
    review_status?: "pending_review" | "approved" | "needs_changes";
    saved_at?: string;
    updated_at?: string;
};

export type ContentReviewLibraryUpdate = Partial<
    Pick<
        ContentReviewLibraryItem,
        | "post_date"
        | "post_time"
        | "target_group_name"
        | "target_group_link"
        | "target_audience_note"
        | "generated_content"
        | "review_note"
        | "review_status"
    >
>;

export type TemplateWorkbookMatchedGroup = {
    source_group_id?: string;
    source_group_name?: string;
    source_link?: string;
};

export type TemplateWorkbookGroup = Record<string, unknown> & {
    workbook_group_id: string;
    group_name?: string;
    group_link?: string;
    fixed_group_name?: string;
    frequency?: string;
    schedule_tab?: string;
    matched_app_groups?: TemplateWorkbookMatchedGroup[];
    variables?: Record<string, unknown>;
    overview?: Record<string, unknown>;
    detailed_plan?: Record<string, unknown>;
};

export type TemplateWorkbookScheduleRow = Record<string, unknown> & {
    schedule_tab?: string;
    schedule_key?: string;
    schedule_row_index?: number | string;
    template_id?: string;
    form_message?: string;
    template_catalog_message?: string;
    poster_prompt?: string;
};

export type TemplateWorkbookScheduleTab = {
    key: string;
    title: string;
    rows: TemplateWorkbookScheduleRow[];
    total_rows?: number;
    returned_rows?: number;
};

export type TemplateWorkbookPlan = {
    stats?: {
        group_count?: number;
        returned_group_count?: number;
        linked_group_count?: number;
        executable_group_count?: number;
        schedule_tab_count?: number;
        schedule_row_count?: number;
        template_count?: number;
        pillar_count?: number;
    };
    warnings?: string[];
    groups?: TemplateWorkbookGroup[];
    schedule_tabs?: TemplateWorkbookScheduleTab[];
};

export type TemplateSheetRowsRequest = {
    spreadsheet_url?: string;
    spreadsheetUrl?: string;
    url?: string;
    text?: string;
    csv?: string;
    tsv?: string;
    delimiter?: string;
    limit?: number;
    gid?: string;
    sheet_id?: string;
    sheetId?: string;
    header_row?: number;
    headerRow?: number;
};

export type TemplateSheetRowsResult = {
    source?: string;
    export_url?: string;
    headers?: string[];
    rows?: Record<string, string>[];
    total_rows?: number;
    returned_rows?: number;
};

export type MessageCampaignDryRunRequest = {
    campaign_id: string;
    message: string;
    uids: string[];
    account_ids?: string[];
    limit?: number;
    per_account_limit?: number;
    attachment_paths?: string[];
    template_rows?: Record<string, string>[];
};

export type MessageCampaignQueueResult = {
    campaign_id: string;
    requested?: number;
    unique_targets?: number;
    selected?: number;
    skipped_duplicate?: number;
    skipped_prior_outreach?: number;
    skipped_own_id?: number;
    not_assigned?: number;
    accounts?: MessageCampaignAccountPlan[];
    rendered_preview?: MessageCampaignRenderedPreview[];
    attachments?: string[];
    enqueued?: number;
    actions?: ActionQueueItem[];
    auto_approve?: boolean;
};

export type MessageCampaignAccountStats = {
    account_id: string;
    display_name?: string;
    total?: number;
    by_status?: Record<string, number>;
    pending?: number;
    sent?: number;
    failed?: number;
};

export type MessageCampaignStats = {
    campaign_id: string;
    total?: number;
    unique_targets?: number;
    by_status?: Record<string, number>;
    by_account?: MessageCampaignAccountStats[];
    templates?: Record<string, number>;
    pending?: number;
    sent?: number;
    failed?: number;
    skipped?: number;
    created_at?: string;
    updated_at?: string;
};

export type MessageCampaignStatsResponse =
    | MessageCampaignStats
    | {
          total_campaigns?: number;
          campaigns?: MessageCampaignStats[];
      };

export type MessageCampaignApproveResult = {
    campaign_id: string;
    approved?: number;
    actions?: ActionQueueItem[];
    stats?: MessageCampaignStats;
};

export type MessageCampaignRunRequest = {
    account_id?: string;
    count?: number;
    delay_ms?: number;
    jitter_ms?: number;
};

export type MessageCampaignRunResult = {
    campaign_id: string;
    requested?: number;
    executed?: ActionQueueItem[];
    stats?: MessageCampaignStats;
    rate_limit?: {
        delay_ms?: number;
        jitter_ms?: number;
        min_delay_ms?: number;
    };
};

export type MessageCampaignAccountPlan = {
    account_id: string;
    assigned?: number;
    campaign_capacity?: number;
};

export type MessageCampaignRenderedPreview = {
    uid: string;
    account_id?: string;
    message: string;
    unresolved?: string[];
};

export type MessageCampaignDryRunResult = {
    mode: "dry_run";
    campaign_id: string;
    requested?: number;
    unique_targets?: number;
    selected?: number;
    skipped_duplicate?: number;
    skipped_prior_outreach?: number;
    skipped_own_id?: number;
    not_assigned?: number;
    accounts?: MessageCampaignAccountPlan[];
    rendered_preview?: MessageCampaignRenderedPreview[];
    attachments?: string[];
};

export type MessageBatchRequest = {
    account_id: string;
    group_id?: string;
    uids?: string[];
    limit?: number;
    delay_ms?: number;
    jitter_ms?: number;
    campaign_id?: string;
    template_id?: string;
    message: string;
    attachment_paths?: string[];
    max_same_content_per_day?: number;
    dry_run?: boolean;
    run?: boolean;
    auto_approve?: boolean;
};

export type MessageBatchRenderedPreview = {
    uid: string;
    message: string;
    unresolved?: string[];
    variables?: Record<string, unknown>;
};

export type MessageBatchResult = {
    mode?: "dry_run";
    requested?: number;
    selected?: number;
    enqueued?: number;
    source?: string;
    group_id?: string;
    uids?: string[];
    message?: string;
    template_variables?: string[];
    supported_variables?: string[];
    custom_template_variable_count?: number;
    custom_template_target_count?: number;
    rendered_preview?: MessageBatchRenderedPreview[];
    attachments?: string[];
    actions?: ActionQueueItem[];
    executed?: unknown[];
    rate_limit?: {
        delay_ms?: number;
        jitter_ms?: number;
        min_delay_ms?: number;
        daily_limit?: number;
        remaining_today?: number;
        max_same_content_per_day?: number;
    };
};
