import { apiRequest } from "../../shared/api/client";
import type { ListenerEventType } from "./eventsTypes";

export type Phase1ListenerEventPayload = Record<string, unknown> & {
    account_id: string;
    event_type: ListenerEventType;
    thread_id: string;
    thread_type: "group" | "user";
    direction?: "inbound" | "outbound";
    message_text?: string;
};

export type Phase1ListenerEventResponse = {
    event: {
        event_id: string;
        account_id: string;
        thread_id: string;
        thread_type: "group" | "user";
        message_text?: string;
        [key: string]: unknown;
    };
    notification?: unknown;
};

export type Phase1ListenerCrmSyncRequest = {
    event_id: string;
    account_id: string;
};

export type Phase1ListenerCrmSyncResponse = Record<string, unknown>;

export type Phase1ConversationEvent = {
    event_id: string;
    account_id: string;
    thread_id: string;
    thread_type: "group" | "user";
    direction: "inbound" | "outbound";
    message_text?: string;
    attachments?: unknown[];
    campaign_id?: string;
    source_id?: string;
    zalo_crm_thread_url?: string;
    raw?: unknown;
    created_at: string;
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

export type Phase1NotificationType = "new_inbox" | "sla_overdue" | "account_risk" | "queue_failed";

export type Phase1NotificationStatus = "sent" | "read" | "failed";

export type Phase1Notification = {
    notification_id: string;
    type: Phase1NotificationType;
    status: Phase1NotificationStatus;
    owner?: string;
    account_id?: string;
    thread_id?: string;
    message?: string;
    created_at?: string;
    read_at?: string;
    error?: string;
    metadata?: Record<string, unknown>;
};

export type Phase1NotificationCreateRequest = {
    type: Phase1NotificationType;
    owner?: string;
    account_id?: string;
    thread_id?: string;
    message?: string;
    metadata?: Record<string, unknown>;
};

export type CustomerStage =
    | "new_lead"
    | "engaged"
    | "sales_ready"
    | "ordered"
    | "paid"
    | "cskh"
    | "repeat"
    | "lost"
    | "opt_out";

export type CustomerStageHistory = {
    history_id: string;
    customer_id: string;
    old_stage?: CustomerStage;
    new_stage: CustomerStage;
    reason?: string;
    operator?: string;
    created_at: string;
};

export type CustomerStageUpdateRequest = {
    stage: CustomerStage;
    reason?: string;
    operator?: string;
    strict?: boolean;
};

export type CustomerStageUpdateResponse = {
    history: CustomerStageHistory;
    updated: {
        phone_lead?: boolean;
        group_members?: number;
    };
};

export function saveListenerEventToPhase1(payload: Phase1ListenerEventPayload): Promise<Phase1ListenerEventResponse> {
    return apiRequest<Phase1ListenerEventResponse>("/phase1/webhooks/zalo-event", {
        method: "POST",
        body: payload,
    });
}

export function syncListenerEventToCrm(
    body: Phase1ListenerCrmSyncRequest,
): Promise<Phase1ListenerCrmSyncResponse> {
    return apiRequest<Phase1ListenerCrmSyncResponse>("/phase1/zalo-crm/sync-conversation", {
        method: "POST",
        body,
    });
}

export function getZaloCrmConfig(): Promise<ZaloCrmConfig> {
    return apiRequest<ZaloCrmConfig>("/phase1/zalo-crm/config");
}

export function listConversationEvents(): Promise<Phase1ConversationEvent[]> {
    return apiRequest<Phase1ConversationEvent[]>("/phase1/conversation-events");
}

export function listPhase1Notifications(): Promise<Phase1Notification[]> {
    return apiRequest<Phase1Notification[]>("/phase1/notifications");
}

export function sendTestPhase1Notification(
    body: Phase1NotificationCreateRequest,
): Promise<Phase1Notification> {
    return apiRequest<Phase1Notification>("/phase1/notifications/test", {
        method: "POST",
        body,
    });
}

export function listCustomerStageHistory(): Promise<CustomerStageHistory[]> {
    return apiRequest<CustomerStageHistory[]>("/phase1/customer-stage-history");
}

export function updateCustomerStage(
    customerId: string,
    body: CustomerStageUpdateRequest,
): Promise<CustomerStageUpdateResponse> {
    const path = `/phase1/customers/${encodeURIComponent(customerId)}/stage${body.strict ? "?strict=true" : ""}`;
    return apiRequest<CustomerStageUpdateResponse>(path, {
        method: "PATCH",
        body,
    });
}
