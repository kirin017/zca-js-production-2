import { apiRequest } from "../../shared/api/client";
import type { MessageDraft, MessageDraftParams, SaveMessageDraftBody } from "./messageDraftTypes";

function buildMessageDraftPath(params: MessageDraftParams): string {
    return [
        "/messages",
        "drafts",
        encodeURIComponent(params.accountId),
        encodeURIComponent(params.threadType),
        encodeURIComponent(params.threadId),
    ].join("/");
}

export function getMessageDraft(params: MessageDraftParams): Promise<MessageDraft | null> {
    return apiRequest<MessageDraft | null>(buildMessageDraftPath(params));
}

export function saveMessageDraft(params: MessageDraftParams, body: SaveMessageDraftBody): Promise<MessageDraft> {
    return apiRequest<MessageDraft>(buildMessageDraftPath(params), {
        method: "PUT",
        body,
    });
}

export function deleteMessageDraft(params: MessageDraftParams): Promise<{ deleted: boolean }> {
    return apiRequest<{ deleted: boolean }>(buildMessageDraftPath(params), {
        method: "DELETE",
    });
}
