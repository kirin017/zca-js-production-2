import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../../shared/api/client";
import { useAccountContext } from "../accounts/AccountContext";
import { ChatThreadPane } from "./ChatThreadPane";
import { ChatToolsDrawer } from "./ChatToolsDrawer";
import { ConversationList } from "./ConversationList";
import { conversationTitle, messageTimeMs } from "./messageBoxModel";
import {
    enqueueRecentMessagesSync,
    getMessageConversations,
    getMessageThread,
    saveConversationEvent,
    sendThreadMessage,
    suggestMessageReply,
    syncConversationToCrm,
    updateMessageThreadState,
} from "./messagesApi";
import type { MessageConversationSummary, MessageThreadResponse } from "./messageTypes";
import { useMessageListeners } from "./useMessageListeners";

const DEFAULT_LIMIT = 50;
const DEFAULT_OFFSET = 0;
const DEFAULT_AI_REPLY_INSTRUCTION = "Trả lời ngắn, lịch sự, không chốt đơn.";

type LoadStatus = "idle" | "loading" | "success" | "error";

function errorMessage(error: unknown) {
    if (error instanceof ApiError) return error.message;
    if (error instanceof Error) return error.message;
    return String(error);
}

function conversationKey(conversation: MessageConversationSummary) {
    return conversation.thread_key;
}

function sameConversation(left: MessageConversationSummary, right: MessageConversationSummary) {
    return (
        left.account_id === right.account_id &&
        left.thread_id === right.thread_id &&
        left.thread_type === right.thread_type
    );
}

function latestThreadMessage(threadResponse?: MessageThreadResponse) {
    const items = threadResponse?.items ?? [];
    return items.reduce<MessageThreadResponse["items"][number] | undefined>((latest, message) => {
        if (!latest) return message;
        return messageTimeMs(message) >= messageTimeMs(latest) ? message : latest;
    }, undefined);
}

export function MessagesPage() {
    const { accounts, status: accountStatus, error: accountError } = useAccountContext();

    const [searchText, setSearchText] = useState("");
    const [conversations, setConversations] = useState<MessageConversationSummary[]>([]);
    const [conversationTotal, setConversationTotal] = useState(0);
    const [conversationStatus, setConversationStatus] = useState<LoadStatus>("idle");
    const [conversationError, setConversationError] = useState<string | undefined>();

    const [activeConversation, setActiveConversation] = useState<MessageConversationSummary | undefined>();
    const [threadResponse, setThreadResponse] = useState<MessageThreadResponse | undefined>();
    const [threadStatus, setThreadStatus] = useState<LoadStatus>("idle");
    const [threadError, setThreadError] = useState<string | undefined>();

    const [toolsOpen, setToolsOpen] = useState(false);
    const [toolsMessage, setToolsMessage] = useState<string | undefined>();
    const [suggestedText, setSuggestedText] = useState<string | undefined>();
    const [activeKey, setActiveKey] = useState<string | undefined>();
    const [sendStatus, setSendStatus] = useState<LoadStatus>("idle");
    const [actionStatus, setActionStatus] = useState<LoadStatus>("idle");

    const activeConversationRef = useRef<MessageConversationSummary | undefined>(undefined);
    const conversationRequestId = useRef(0);
    const threadRequestId = useRef(0);

    const activeAccountIds = accounts
        .filter((account) => account.active === true)
        .map((account) => account.accountId);

    useEffect(() => {
        activeConversationRef.current = activeConversation;
    }, [activeConversation]);

    const loadConversations = useCallback(async () => {
        const requestId = conversationRequestId.current + 1;
        conversationRequestId.current = requestId;
        setConversationStatus("loading");
        setConversationError(undefined);

        try {
            const response = await getMessageConversations({
                status: "all",
                q: searchText.trim() || undefined,
                limit: DEFAULT_LIMIT,
                offset: DEFAULT_OFFSET,
            });
            if (requestId !== conversationRequestId.current) return;

            setConversations(response.items);
            setConversationTotal(response.total);
            setConversationStatus("success");
        } catch (loadError) {
            if (requestId !== conversationRequestId.current) return;

            setConversations([]);
            setConversationTotal(0);
            setConversationError(errorMessage(loadError));
            setConversationStatus("error");
        }
    }, [searchText]);

    const loadThread = useCallback(async (conversation: MessageConversationSummary) => {
        const requestId = threadRequestId.current + 1;
        threadRequestId.current = requestId;
        setThreadStatus("loading");
        setThreadError(undefined);

        try {
            const response = await getMessageThread({
                accountId: conversation.account_id,
                threadType: conversation.thread_type,
                threadId: conversation.thread_id,
                limit: DEFAULT_LIMIT,
                offset: DEFAULT_OFFSET,
            });
            if (requestId !== threadRequestId.current) return;

            setThreadResponse(response);
            setThreadStatus("success");
        } catch (loadError) {
            if (requestId !== threadRequestId.current) return;

            setThreadResponse(undefined);
            setThreadError(errorMessage(loadError));
            setThreadStatus("error");
        }
    }, []);

    useEffect(() => {
        if (accountStatus !== "success") return;
        void loadConversations();
    }, [accountStatus, loadConversations]);

    const handleRefresh = useCallback(
        (payload: { accountId: string; threadId?: string; threadType?: MessageConversationSummary["thread_type"] }) => {
            void loadConversations();

            const current = activeConversationRef.current;
            if (
                current &&
                payload.accountId === current.account_id &&
                payload.threadId === current.thread_id &&
                payload.threadType === current.thread_type
            ) {
                void loadThread(current);
            }
        },
        [loadConversations, loadThread],
    );

    const { statuses: listenerStatuses } = useMessageListeners({
        accountIds: accountStatus === "success" ? activeAccountIds : [],
        onRefresh: handleRefresh,
    });

    function handleSelect(conversation: MessageConversationSummary) {
        activeConversationRef.current = conversation;
        setActiveConversation(conversation);
        setActiveKey(conversationKey(conversation));
        setThreadResponse(undefined);
        setThreadStatus("loading");
        setThreadError(undefined);
        setSuggestedText(undefined);
        setToolsMessage(undefined);
        setToolsOpen(false);
        setSendStatus("idle");
        void loadThread(conversation);
    }

    function handleBack() {
        threadRequestId.current += 1;
        setActiveConversation(undefined);
        activeConversationRef.current = undefined;
        setActiveKey(undefined);
        setThreadResponse(undefined);
        setThreadStatus("idle");
        setThreadError(undefined);
        setSuggestedText(undefined);
        setSendStatus("idle");
        setToolsOpen(false);
        setToolsMessage(undefined);
    }

    async function handleSend(text: string, attachments: File[]) {
        const target = activeConversationRef.current;
        if (!target) return;

        setSendStatus("loading");
        try {
            const response = await sendThreadMessage({
                accountId: target.account_id,
                threadType: target.thread_type,
                threadId: target.thread_id,
                text,
                attachments,
            });

            const current = activeConversationRef.current;
            const sentMessage = response.message;
            if (current && sameConversation(current, target) && sentMessage) {
                setThreadResponse((thread) => {
                    if (!thread) {
                        return {
                            items: [sentMessage],
                            total: 1,
                            limit: DEFAULT_LIMIT,
                            offset: DEFAULT_OFFSET,
                        };
                    }

                    if (thread.items.some((message) => message.message_id === sentMessage.message_id)) return thread;

                    return {
                        ...thread,
                        items: [...thread.items, sentMessage],
                        total: thread.total + 1,
                    };
                });
            }

            if (current && sameConversation(current, target)) {
                setSuggestedText(undefined);
            }
            await loadConversations();
            setSendStatus(current && sameConversation(current, target) ? "success" : "idle");
        } catch (sendError) {
            const current = activeConversationRef.current;
            if (current && sameConversation(current, target)) {
                setSendStatus("error");
                throw sendError;
            }
            setSendStatus("idle");
        }
    }

    async function handleSetHandled(handled: boolean) {
        const target = activeConversationRef.current;
        if (!target) return;

        setActionStatus("loading");
        setToolsMessage(undefined);
        try {
            const state = await updateMessageThreadState({
                accountId: target.account_id,
                threadType: target.thread_type,
                threadId: target.thread_id,
                handled,
            });

            setActiveConversation((current) => {
                if (!current || !sameConversation(current, target)) return current;
                return { ...current, handled: state.handled };
            });
            setConversations((current) =>
                current.map((conversation) =>
                    sameConversation(conversation, target) ? { ...conversation, handled: state.handled } : conversation,
                ),
            );
            setToolsMessage("Đã cập nhật trạng thái hội thoại.");
            setActionStatus("success");
            await loadConversations();
        } catch (actionError) {
            setToolsMessage(`Không cập nhật được trạng thái: ${errorMessage(actionError)}`);
            setActionStatus("error");
        }
    }

    async function handleSuggestAi() {
        const target = activeConversationRef.current;
        if (!target) return;

        setActionStatus("loading");
        setToolsMessage(undefined);
        try {
            const response = await suggestMessageReply({
                accountId: target.account_id,
                threadType: target.thread_type,
                threadId: target.thread_id,
                instruction: DEFAULT_AI_REPLY_INSTRUCTION,
            });
            const current = activeConversationRef.current;
            if (!current || !sameConversation(current, target)) {
                setActionStatus("idle");
                return;
            }
            setSuggestedText(response.text);
            setToolsOpen(false);
            setActionStatus("success");
        } catch (actionError) {
            setToolsMessage(`Không tạo được gợi ý AI: ${errorMessage(actionError)}`);
            setActionStatus("error");
        }
    }

    async function handleSaveCrm() {
        const target = activeConversationRef.current;
        if (!target) return;

        const message = latestThreadMessage(threadResponse) ?? target.latest_message;
        if (!message) {
            setToolsMessage("Chưa có tin nhắn để lưu CRM.");
            return;
        }

        setActionStatus("loading");
        setToolsMessage(undefined);
        try {
            const response = await saveConversationEvent({
                accountId: target.account_id,
                threadId: target.thread_id,
                threadType: target.thread_type,
                senderId: message.sender_id,
                senderName: message.sender_name,
                messageText: message.message_text,
                messageType: message.message_type,
                messageId: message.message_id,
                sentAt: message.sent_at,
                raw: message.raw,
            });
            await syncConversationToCrm({
                eventId: response.event.event_id,
                accountId: target.account_id,
            });
            setToolsMessage("Đã lưu hội thoại sang CRM.");
            setActionStatus("success");
        } catch (actionError) {
            setToolsMessage(`Không lưu được CRM: ${errorMessage(actionError)}`);
            setActionStatus("error");
        }
    }

    async function handleSyncRecent() {
        const target = activeConversationRef.current;
        if (!target) return;

        setActionStatus("loading");
        setToolsMessage(undefined);
        try {
            await enqueueRecentMessagesSync({
                accountId: target.account_id,
                maxBatches: 5,
            });
            setToolsMessage(`Đã xếp lịch đồng bộ gần đây cho ${target.account_id}.`);
            setActionStatus("success");
        } catch (actionError) {
            setToolsMessage(`Không xếp lịch đồng bộ được: ${errorMessage(actionError)}`);
            setActionStatus("error");
        }
    }

    const accountLoadError =
        accountStatus === "error" ? `Không tải được tài khoản: ${accountError ?? "lỗi không xác định"}` : undefined;

    return (
        <div className="zalo-message-page">
            <ConversationList
                activeKey={activeKey}
                conversations={conversations}
                error={accountLoadError ?? conversationError}
                listenerStatuses={listenerStatuses}
                searchText={searchText}
                status={accountLoadError ? "error" : conversationStatus}
                total={conversationTotal}
                onReload={() => void loadConversations()}
                onSearchTextChange={setSearchText}
                onSelect={handleSelect}
            />
            <ChatThreadPane
                conversation={activeConversation}
                error={threadError}
                sendStatus={sendStatus}
                status={threadStatus}
                suggestedText={suggestedText}
                thread={threadResponse}
                onBack={handleBack}
                onOpenTools={() => setToolsOpen(true)}
                onSend={handleSend}
            />
            <ChatToolsDrawer
                busy={actionStatus === "loading"}
                handled={activeConversation?.handled ?? false}
                message={toolsMessage}
                open={toolsOpen}
                title={activeConversation ? conversationTitle(activeConversation) : "Chưa chọn hội thoại"}
                onClose={() => setToolsOpen(false)}
                onSaveCrm={() => void handleSaveCrm()}
                onSetHandled={(handled) => void handleSetHandled(handled)}
                onSuggestAi={() => void handleSuggestAi()}
                onSyncRecent={() => void handleSyncRecent()}
            />
        </div>
    );
}
