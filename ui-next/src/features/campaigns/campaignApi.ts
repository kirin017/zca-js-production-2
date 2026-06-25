import { apiRequest } from "../../shared/api/client";
import type {
    ActionQueueCreateRequest,
    ActionQueueItem,
    ActionQueueStats,
    ActionQueueUpdateRequest,
    AgentJob,
    AgentJobClaimRequest,
    AgentJobCreateRequest,
    AgentJobLifecycleRequest,
    AgentJobQuery,
    AgentJobRequeueRequest,
    ContentReviewBatchResult,
    ContentReviewLibraryItem,
    ContentReviewLibraryUpdate,
    ContentReviewRowsRequest,
    CustomerStageUpdateRequest,
    CustomerStageUpdateResult,
    FriendRequestBatchRequest,
    FriendRequestBatchResult,
    FriendRequestStats,
    GroupCandidate,
    GroupCandidateConvertMembersRequest,
    GroupCandidateConvertMembersResult,
    GroupCandidateImportRequest,
    GroupCandidateImportResult,
    GroupCandidateInspectRequest,
    GroupCandidateInspectResult,
    GroupCandidateScoreRequest,
    GroupInviteBatchRequest,
    GroupInviteBatchResult,
    GroupInviteStats,
    GroupMember,
    GroupMemberGenderEnrichRequest,
    GroupMemberGenderEnrichResult,
    GroupScanMemberRequest,
    GroupScanMemberResult,
    GroupScanProgress,
    InviteCandidate,
    InviteCandidateStats,
    InviteEvent,
    InviteSourceGroup,
    InviteSourceGroupImportRequest,
    InviteSourceGroupImportResult,
    InviteTargetGroup,
    InviteTargetGroupImportRequest,
    InviteTargetGroupImportResult,
    MessageBatchRequest,
    MessageBatchResult,
    MessageCampaignApproveResult,
    MessageCampaignDryRunRequest,
    MessageCampaignDryRunResult,
    MessageCampaignQueueResult,
    MessageCampaignRunRequest,
    MessageCampaignRunResult,
    MessageCampaignStatsResponse,
    Phase1Account,
    Phase1AccountRole,
    Phase1AccountStatusUpdateRequest,
    Phase1Dashboard,
    PhoneLead,
    PhoneLeadConvertRequest,
    PhoneLeadConvertResult,
    PhoneLeadImportRequest,
    PhoneLeadImportResult,
    PhoneLeadResolveRequest,
    PhoneLeadResolveResult,
    ProfileSet,
    ProfileSetApplyResult,
    ProfileSetCreateRequest,
    Phase1Notification,
    TemplateSheetRowsRequest,
    TemplateSheetRowsResult,
    TestNotificationRequest,
    TemplateWorkbookPlan,
    ZaloCrmConfig,
    ZaloCrmSyncConversationRequest,
    ZaloCrmSyncConversationResult,
    ZaloWebhookEventRequest,
    ZaloWebhookEventResult,
} from "./campaignTypes";

export const campaignApi = {
    dashboard: () => apiRequest<Phase1Dashboard>("/phase1/dashboard"),

    zaloCrmConfig: () => apiRequest<ZaloCrmConfig>("/phase1/zalo-crm/config"),

    notifications: () => apiRequest<Phase1Notification[]>("/phase1/notifications"),

    syncZaloCrmConversation: (body: ZaloCrmSyncConversationRequest) =>
        apiRequest<ZaloCrmSyncConversationResult>("/phase1/zalo-crm/sync-conversation", {
            method: "POST",
            body,
        }),

    saveZaloWebhookEvent: (body: ZaloWebhookEventRequest) =>
        apiRequest<ZaloWebhookEventResult>("/phase1/webhooks/zalo-event", {
            method: "POST",
            body,
        }),

    createTestNotification: (body: TestNotificationRequest) =>
        apiRequest<Phase1Notification>("/phase1/notifications/test", {
            method: "POST",
            body,
        }),

    phase1Accounts: () => apiRequest<Phase1Account[]>("/phase1/accounts"),

    updateAccountRole: (accountId: string, role: Phase1AccountRole) =>
        apiRequest<Phase1Account>(`/phase1/accounts/${encodeURIComponent(accountId)}/role`, {
            method: "PATCH",
            body: { role },
        }),

    updateAccountStatus: (accountId: string, body: Phase1AccountStatusUpdateRequest) =>
        apiRequest<Phase1Account>(`/phase1/accounts/${encodeURIComponent(accountId)}/status`, {
            method: "PATCH",
            body,
        }),

    profileSets: () => apiRequest<ProfileSet[]>("/phase1/profile-sets"),

    createProfileSet: (body: ProfileSetCreateRequest) =>
        apiRequest<ProfileSet>("/phase1/profile-sets", {
            method: "POST",
            body,
        }),

    applyProfileSet: (accountId: string, profileSetId: string) =>
        apiRequest<ProfileSetApplyResult>(`/phase1/accounts/${encodeURIComponent(accountId)}/apply-profile-set`, {
            method: "POST",
            body: { profile_set_id: profileSetId },
        }),

    agentJobs: (query: AgentJobQuery = {}) => {
        const params = new URLSearchParams();
        if (query.status) params.set("status", query.status);
        if (query.type) params.set("type", query.type);
        if (query.campaignId?.trim()) params.set("campaign_id", query.campaignId.trim());
        if (query.assignedAgent?.trim()) params.set("assigned_agent", query.assignedAgent.trim());
        params.set("limit", String(query.limit ?? 200));
        return apiRequest<AgentJob[]>(`/phase1/agent-jobs?${params.toString()}`);
    },

    agentJob: (jobId: string) => apiRequest<AgentJob>(`/phase1/agent-jobs/${encodeURIComponent(jobId)}`),

    createAgentJob: (body: AgentJobCreateRequest) =>
        apiRequest<AgentJob>("/phase1/agent-jobs", {
            method: "POST",
            body,
        }),

    claimAgentJob: (body: AgentJobClaimRequest) =>
        apiRequest<AgentJob>("/phase1/agent-jobs/claim", {
            method: "POST",
            body,
        }),

    completeAgentJob: (jobId: string, body: AgentJobLifecycleRequest) =>
        apiRequest<AgentJob>(`/phase1/agent-jobs/${encodeURIComponent(jobId)}/complete`, {
            method: "POST",
            body,
        }),

    failAgentJob: (jobId: string, body: AgentJobLifecycleRequest) =>
        apiRequest<AgentJob>(`/phase1/agent-jobs/${encodeURIComponent(jobId)}/fail`, {
            method: "POST",
            body,
        }),

    blockAgentJob: (jobId: string, body: AgentJobLifecycleRequest) =>
        apiRequest<AgentJob>(`/phase1/agent-jobs/${encodeURIComponent(jobId)}/block`, {
            method: "POST",
            body,
        }),

    cancelAgentJob: (jobId: string, body: AgentJobLifecycleRequest) =>
        apiRequest<AgentJob>(`/phase1/agent-jobs/${encodeURIComponent(jobId)}/cancel`, {
            method: "POST",
            body,
        }),

    requeueAgentJob: (jobId: string, body: AgentJobRequeueRequest) =>
        apiRequest<AgentJob>(`/phase1/agent-jobs/${encodeURIComponent(jobId)}/requeue`, {
            method: "POST",
            body,
        }),

    sourceGroups: () => apiRequest<InviteSourceGroup[]>("/phase1/invite-source-groups"),

    targetGroups: () => apiRequest<InviteTargetGroup[]>("/phase1/invite-target-groups"),

    importSourceGroups: (body: InviteSourceGroupImportRequest) =>
        apiRequest<InviteSourceGroupImportResult>("/phase1/invite-source-groups/import", {
            method: "POST",
            body,
        }),

    importTargetGroups: (body: InviteTargetGroupImportRequest) =>
        apiRequest<InviteTargetGroupImportResult>("/phase1/invite-target-groups/import", {
            method: "POST",
            body,
        }),

    createSourceGroup: (body: Partial<InviteSourceGroup>) =>
        apiRequest<{ group: InviteSourceGroup; groups: InviteSourceGroup[] }>("/phase1/invite-source-groups", {
            method: "POST",
            body,
        }),

    updateSourceGroup: (sourceGroupId: string, body: Partial<InviteSourceGroup>) =>
        apiRequest<{ group: InviteSourceGroup; groups: InviteSourceGroup[] }>(
            `/phase1/invite-source-groups/${encodeURIComponent(sourceGroupId)}`,
            { method: "PATCH", body },
        ),

    deleteSourceGroup: (sourceGroupId: string) =>
        apiRequest<{ deleted: true; source_group_id: string; groups: InviteSourceGroup[] }>(
            `/phase1/invite-source-groups/${encodeURIComponent(sourceGroupId)}`,
            { method: "DELETE" },
        ),

    phoneLeads: () => apiRequest<PhoneLead[]>("/phase1/phone-leads"),

    phoneLead: (phone: string) => apiRequest<PhoneLead>(`/phase1/phone-leads/${encodeURIComponent(phone)}`),

    importPhoneLeads: (body: PhoneLeadImportRequest) =>
        apiRequest<PhoneLeadImportResult>("/phase1/phone-leads/import", {
            method: "POST",
            body,
        }),

    resolvePhoneLeads: (body: PhoneLeadResolveRequest) =>
        apiRequest<PhoneLeadResolveResult>("/phase1/phone-leads/resolve", {
            method: "POST",
            body,
        }),

    convertPhoneLeads: (body: PhoneLeadConvertRequest) =>
        apiRequest<PhoneLeadConvertResult>("/phase1/phone-leads/convert", {
            method: "POST",
            body,
        }),

    updateCustomerStage: (customerId: string, body: CustomerStageUpdateRequest) => {
        const query = body.strict ? "?strict=true" : "";
        return apiRequest<CustomerStageUpdateResult>(
            `/phase1/customers/${encodeURIComponent(customerId)}/stage${query}`,
            {
                method: "PATCH",
                body,
            },
        );
    },

    groupCandidates: () => apiRequest<GroupCandidate[]>("/phase1/group-candidates"),

    groupCandidateProgress: () => apiRequest<GroupScanProgress>("/phase1/group-candidates/progress"),

    importGroupCandidates: (body: GroupCandidateImportRequest) =>
        apiRequest<GroupCandidateImportResult>("/phase1/group-candidates/import", {
            method: "POST",
            body,
        }),

    inspectGroupCandidates: (body: GroupCandidateInspectRequest) =>
        apiRequest<GroupCandidateInspectResult>("/phase1/group-candidates/inspect", {
            method: "POST",
            body,
        }),

    scanGroupMembers: (groupId: string, body: GroupScanMemberRequest) =>
        apiRequest<GroupScanMemberResult>(`/phase1/group-candidates/${encodeURIComponent(groupId)}/scan-members`, {
            method: "POST",
            body,
        }),

    convertGroupCandidateMembers: (body: GroupCandidateConvertMembersRequest) =>
        apiRequest<GroupCandidateConvertMembersResult>("/phase1/group-candidates/convert-members", {
            method: "POST",
            body,
        }),

    groupMembers: (groupId?: string) => {
        const query = new URLSearchParams();
        if (groupId?.trim()) query.set("group_id", groupId.trim());
        return apiRequest<GroupMember[]>(`/phase1/group-members${query.size ? `?${query.toString()}` : ""}`);
    },

    groupMembersCsvUrl: (groupId?: string) => {
        const query = new URLSearchParams();
        if (groupId?.trim()) query.set("group_id", groupId.trim());
        return `/phase1/group-members.csv${query.size ? `?${query.toString()}` : ""}`;
    },

    scoreGroupCandidate: (groupId: string, body: GroupCandidateScoreRequest) =>
        apiRequest<GroupCandidate>(`/phase1/group-candidates/${encodeURIComponent(groupId)}/score`, {
            method: "POST",
            body,
        }),

    enrichGroupMemberGender: (body: GroupMemberGenderEnrichRequest) =>
        apiRequest<GroupMemberGenderEnrichResult>("/phase1/group-members/enrich-gender", {
            method: "POST",
            body,
        }),

    inviteCandidates: (query: URLSearchParams = new URLSearchParams()) =>
        apiRequest<InviteCandidate[]>(`/phase1/invite-candidates${query.size ? `?${query.toString()}` : ""}`),

    inviteCandidateStats: () => apiRequest<InviteCandidateStats>("/phase1/invite-candidates/stats"),

    inviteEvents: (limit = 100) => {
        const query = new URLSearchParams();
        query.set("limit", String(limit));
        return apiRequest<InviteEvent[]>(`/phase1/invite-events?${query.toString()}`);
    },

    generateInviteCandidates: (body: Record<string, unknown>) =>
        apiRequest<Record<string, unknown>>("/phase1/invite-candidates/generate", { method: "POST", body }),

    approveInviteCandidate: (candidateId: string, body: Record<string, unknown>) =>
        apiRequest<Record<string, unknown>>(`/phase1/invite-candidates/${encodeURIComponent(candidateId)}/approve`, {
            method: "POST",
            body,
        }),

    skipInviteCandidate: (candidateId: string, reason: string) =>
        apiRequest<Record<string, unknown>>(`/phase1/invite-candidates/${encodeURIComponent(candidateId)}/skip`, {
            method: "POST",
            body: { reason },
        }),

    updateInviteCandidateMessage: (candidateId: string, message: string) =>
        apiRequest<Record<string, unknown>>(`/phase1/invite-candidates/${encodeURIComponent(candidateId)}/message`, {
            method: "POST",
            body: { message },
        }),

    enqueueApprovedInvites: (body: Record<string, unknown>) =>
        apiRequest<Record<string, unknown>>("/phase1/invite-candidates/enqueue-approved", { method: "POST", body }),

    actionQueue: () => apiRequest<ActionQueueItem[]>("/phase1/action-queue"),

    actionQueueStats: () => apiRequest<ActionQueueStats>("/phase1/action-queue/stats"),

    createAction: (body: ActionQueueCreateRequest) =>
        apiRequest<ActionQueueItem>("/phase1/action-queue", {
            method: "POST",
            body,
        }),

    updateAction: (actionId: string, body: ActionQueueUpdateRequest) =>
        apiRequest<ActionQueueItem>(`/phase1/action-queue/${encodeURIComponent(actionId)}`, {
            method: "PATCH",
            body,
        }),

    approveAction: (actionId: string) =>
        apiRequest<ActionQueueItem>(`/phase1/action-queue/${encodeURIComponent(actionId)}/approve`, {
            method: "POST",
            body: {},
        }),

    runAction: (actionId: string) =>
        apiRequest<Record<string, unknown>>("/phase1/action-queue/run-next", {
            method: "POST",
            body: { action_id: actionId },
        }),

    runNextAnyAction: () =>
        apiRequest<Record<string, unknown>>("/phase1/action-queue/run-next", {
            method: "POST",
            body: {},
        }),

    runNextAction: (accountId: string) =>
        apiRequest<Record<string, unknown>>("/phase1/action-queue/run-next", {
            method: "POST",
            body: { account_id: accountId },
        }),

    groupInviteStats: () => apiRequest<GroupInviteStats>("/phase1/group-invites/stats?limit=100"),

    groupInviteBatch: (body: GroupInviteBatchRequest) =>
        apiRequest<GroupInviteBatchResult>("/phase1/group-invites/batch", {
            method: "POST",
            body,
        }),

    friendRequestStats: () => apiRequest<FriendRequestStats>("/phase1/friend-requests/stats"),

    friendRequestBatch: (body: FriendRequestBatchRequest) =>
        apiRequest<FriendRequestBatchResult>("/phase1/friend-requests/batch", {
            method: "POST",
            body,
        }),

    templateWorkbookPlan: (body: Record<string, unknown>) =>
        apiRequest<TemplateWorkbookPlan>("/phase1/template-workbook/plan", { method: "POST", body }),

    templateSheetRows: (body: TemplateSheetRowsRequest) =>
        apiRequest<TemplateSheetRowsResult>("/phase1/template-sheet/rows", { method: "POST", body }),

    generateContentReview: (body: ContentReviewRowsRequest) =>
        apiRequest<ContentReviewBatchResult>("/content-review/rows/generate", { method: "POST", body }),

    finalizeContentReview: (body: ContentReviewRowsRequest) =>
        apiRequest<ContentReviewBatchResult>("/content-review/rows/finalize", { method: "POST", body }),

    contentReviewLibrary: () => apiRequest<ContentReviewLibraryItem[]>("/content-review/library"),

    updateContentReviewItem: (contentId: string, body: ContentReviewLibraryUpdate) =>
        apiRequest<ContentReviewLibraryItem>(`/content-review/library/${encodeURIComponent(contentId)}`, {
            method: "PATCH",
            body,
        }),

    dryRunMessageCampaign: (body: MessageCampaignDryRunRequest) =>
        apiRequest<MessageCampaignDryRunResult>("/phase1/message-campaigns", {
            method: "POST",
            body: { ...body, dry_run: true },
        }),

    createMessageCampaign: (body: MessageCampaignDryRunRequest) =>
        apiRequest<MessageCampaignQueueResult>("/phase1/message-campaigns", {
            method: "POST",
            body: { ...body, dry_run: false, auto_approve: false },
        }),

    messageCampaignStats: (campaignId?: string) =>
        apiRequest<MessageCampaignStatsResponse>(
            campaignId ? `/phase1/message-campaigns/${encodeURIComponent(campaignId)}` : "/phase1/message-campaigns",
        ),

    approveMessageCampaign: (campaignId: string, accountId?: string) =>
        apiRequest<MessageCampaignApproveResult>(
            `/phase1/message-campaigns/${encodeURIComponent(campaignId)}/approve`,
            {
                method: "POST",
                body: accountId ? { account_id: accountId } : {},
            },
        ),

    runMessageCampaign: (campaignId: string, body: MessageCampaignRunRequest) =>
        apiRequest<MessageCampaignRunResult>(`/phase1/message-campaigns/${encodeURIComponent(campaignId)}/run-next`, {
            method: "POST",
            body,
        }),

    messageBatch: (body: MessageBatchRequest) =>
        apiRequest<MessageBatchResult>("/phase1/messages/batch", {
            method: "POST",
            body,
        }),
};
