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

export function saveListenerEventToPhase1(payload: Phase1ListenerEventPayload): Promise<Phase1ListenerEventResponse> {
    return apiRequest<Phase1ListenerEventResponse>("/phase1/webhooks/zalo-event", {
        method: "POST",
        body: payload,
    });
}
