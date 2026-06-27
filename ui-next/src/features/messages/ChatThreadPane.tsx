import { ArrowLeft, MoreHorizontal } from "lucide-react";
import { useEffect, useRef } from "react";
import { Badge, Button } from "../../shared/ui";
import { ChatBubble } from "./ChatBubble";
import { ChatComposer } from "./ChatComposer";
import { conversationTitle, messageTimeMs } from "./messageBoxModel";
import type { MessageConversationSummary, MessageThreadResponse } from "./messageTypes";

export type LoadStatus = "idle" | "loading" | "success" | "error";

export type ChatThreadPaneProps = {
    conversation?: MessageConversationSummary;
    thread?: MessageThreadResponse;
    status: LoadStatus;
    error?: string;
    suggestedText?: string;
    sendStatus?: LoadStatus;
    onBack: () => void;
    onOpenTools: () => void;
    onSend: (text: string, attachments: File[]) => Promise<void> | void;
};

function threadTypeLabel(conversation: MessageConversationSummary) {
    return conversation.thread_type === "group" ? "Nhóm" : "Cá nhân";
}

export function ChatThreadPane({
    conversation,
    thread,
    status,
    error,
    suggestedText,
    sendStatus = "idle",
    onBack,
    onOpenTools,
    onSend,
}: ChatThreadPaneProps) {
    const previousConversationKeyRef = useRef<string | undefined>(undefined);
    const previousSuggestedTextRef = useRef<string | undefined>(undefined);
    const conversationKey = conversation?.thread_key;

    useEffect(() => {
        previousConversationKeyRef.current = conversationKey;
        previousSuggestedTextRef.current = suggestedText;
    }, [conversationKey, suggestedText]);

    if (!conversation) {
        return (
            <section className="zalo-thread-pane is-empty" aria-label="Hội thoại">
                <div className="account-state">Chọn một hội thoại để bắt đầu.</div>
            </section>
        );
    }

    const title = conversationTitle(conversation);
    const messages = [...(thread?.items ?? [])].sort((left, right) => messageTimeMs(left) - messageTimeMs(right));
    const isStaleSuggestedText =
        previousConversationKeyRef.current !== undefined &&
        previousConversationKeyRef.current !== conversation.thread_key &&
        previousSuggestedTextRef.current === suggestedText;
    const composerSuggestedText = isStaleSuggestedText ? undefined : suggestedText;

    return (
        <section className="zalo-thread-pane" aria-label={`Hội thoại ${title}`}>
            <header className="zalo-thread-header">
                <Button
                    type="button"
                    variant="ghost"
                    icon={<ArrowLeft size={16} aria-hidden="true" />}
                    onClick={onBack}
                >
                    Quay lại danh sách
                </Button>

                <div>
                    <h1>{title}</h1>
                    <p>
                        {conversation.account_id} · {threadTypeLabel(conversation)}
                    </p>
                </div>

                <Badge tone={conversation.handled ? "success" : "warning"}>
                    {conversation.handled ? "Đã xử lý" : "Chưa xử lý"}
                </Badge>

                <Button
                    type="button"
                    variant="ghost"
                    icon={<MoreHorizontal size={16} aria-hidden="true" />}
                    onClick={onOpenTools}
                >
                    Mở công cụ hội thoại
                </Button>
            </header>

            <div
                className="zalo-thread-timeline"
                role="log"
                aria-label="Dòng tin nhắn"
                aria-live="polite"
                aria-busy={status === "loading"}
            >
                {status === "loading" ? <div className="account-state">Đang tải tin nhắn...</div> : null}
                {status === "error" ? (
                    <div className="validation-danger" role="alert">
                        Không tải được tin nhắn: {error ?? "lỗi không xác định"}
                    </div>
                ) : null}
                {status === "success" && messages.length === 0 ? (
                    <div className="account-state">Hội thoại này chưa có tin nhắn đã lưu.</div>
                ) : null}
                {messages.map((message) => (
                    <ChatBubble key={message.message_id} message={message} />
                ))}
            </div>

            <ChatComposer
                key={conversation.thread_key}
                targetLabel={`${title} qua ${conversation.account_id}`}
                suggestedText={composerSuggestedText}
                disabled={sendStatus === "loading"}
                onSend={onSend}
            />
        </section>
    );
}
