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
