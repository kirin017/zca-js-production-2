import { RefreshCcw, Search } from "lucide-react";
import { Badge, Button } from "../../shared/ui";
import {
    conversationInitials,
    conversationPreview,
    conversationTitle,
    formatConversationTime,
    sortMessageBoxConversations,
} from "./messageBoxModel";
import type { MessageConversationSummary } from "./messageTypes";
import type { ListenerStatus } from "./useMessageListeners";

export type LoadStatus = "idle" | "loading" | "success" | "error";

export type ConversationListProps = {
    conversations: MessageConversationSummary[];
    activeKey?: string;
    status: LoadStatus;
    error?: string;
    total: number;
    listenerStatuses: Record<string, ListenerStatus>;
    searchText: string;
    onSearchTextChange: (value: string) => void;
    onSelect: (conversation: MessageConversationSummary) => void;
    onReload: () => void;
};

type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

function listenerTone(status: ListenerStatus): BadgeTone {
    if (status === "connected") return "success";
    if (status === "error") return "danger";
    if (status === "connecting") return "info";
    return "neutral";
}

function threadTypeLabel(conversation: MessageConversationSummary) {
    return conversation.thread_type === "group" ? "Nhóm" : "Cá nhân";
}

function conversationKey(conversation: MessageConversationSummary) {
    return conversation.thread_key;
}

export function ConversationList({
    conversations,
    activeKey,
    status,
    error,
    total,
    listenerStatuses,
    searchText,
    onSearchTextChange,
    onSelect,
    onReload,
}: ConversationListProps) {
    const sortedConversations = sortMessageBoxConversations(conversations);
    const listenerEntries = Object.entries(listenerStatuses);

    return (
        <aside className="zalo-conversation-list" aria-label="Danh sách hội thoại">
            <header className="zalo-list-header">
                <div>
                    <span className="eyebrow">Tin nhắn</span>
                    <h1>Hộp thoại</h1>
                    <span>{total} hội thoại</span>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    icon={<RefreshCcw aria-hidden="true" size={16} />}
                    onClick={onReload}
                >
                    Tải lại
                </Button>
            </header>

            <label className="zalo-search">
                <Search aria-hidden="true" size={16} />
                <span className="visually-hidden">Tìm hội thoại</span>
                <input
                    aria-label="Tìm hội thoại"
                    type="search"
                    value={searchText}
                    onChange={(event) => onSearchTextChange(event.currentTarget.value)}
                />
            </label>

            <div className="zalo-list-status" aria-label="Trạng thái realtime">
                {listenerEntries.length ? (
                    listenerEntries.map(([accountId, listenerStatus]) => (
                        <Badge key={accountId} tone={listenerTone(listenerStatus)}>
                            {accountId} {listenerStatus}
                        </Badge>
                    ))
                ) : (
                    <Badge tone="neutral">Không có realtime</Badge>
                )}
            </div>

            {status === "loading" ? <div>Đang tải hội thoại...</div> : null}
            {status === "error" ? (
                <div className="validation-danger">Không tải được hội thoại: {error ?? "lỗi không xác định"}</div>
            ) : null}
            {status === "success" && sortedConversations.length === 0 ? <div>Chưa có hội thoại đã lưu.</div> : null}

            <ul className="zalo-conversation-rows" aria-label="Hội thoại">
                {sortedConversations.map((conversation) => {
                    const title = conversationTitle(conversation);
                    const isActive = activeKey === conversationKey(conversation);

                    return (
                        <li key={conversation.thread_key}>
                            <button
                                type="button"
                                className={`zalo-conversation-row${isActive ? " active" : ""}`}
                                aria-current={isActive ? "true" : undefined}
                                aria-label={`${title} ${conversation.account_id}`}
                                onClick={() => onSelect(conversation)}
                            >
                                <span className="zalo-avatar">{conversationInitials(conversation)}</span>
                                <span className="zalo-row-main">
                                    <strong>{title}</strong>
                                    <span>{conversationPreview(conversation)}</span>
                                    <span>
                                        {conversation.account_id} · {threadTypeLabel(conversation)} ·{" "}
                                        {formatConversationTime(
                                            conversation.latest_message_at ?? conversation.latest_message?.sent_at,
                                        )}
                                    </span>
                                </span>
                                <span className="zalo-row-badges">
                                    <Badge tone={conversation.handled ? "success" : "warning"}>
                                        {conversation.handled ? "Đã xử lý" : "Chưa xử lý"}
                                    </Badge>
                                    {conversation.pinned ? <Badge tone="info">Ghim</Badge> : null}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </aside>
    );
}
