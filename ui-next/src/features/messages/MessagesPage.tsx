import { CheckCircle2, EyeOff, Filter, Pin, RefreshCcw, RotateCcw, Save, UploadCloud } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../../shared/api/client";
import { Badge, Button, Panel } from "../../shared/ui";
import { useAccountContext } from "../accounts/AccountContext";
import type { AccountSummary } from "../accounts/accountTypes";
import { DraftComposerPanel } from "./DraftComposerPanel";
import { deleteMessageDraft, getMessageDraft, saveMessageDraft } from "./messageDraftsApi";
import {
    enqueueRecentMessagesSync,
    getMessageConversations,
    getMessageStats,
    getMessageSyncRuns,
    getMessages,
    getMessageThread,
    getRecentSyncQueueStatus,
    hideMessage,
    saveConversationEvent,
    sendThreadMessage,
    suggestMessageReply,
    syncMessages as runMessageSync,
    syncConversationToCrm,
    updateMessage,
    updateMessageThreadState,
    resolveMessageThreadIdentities,
} from "./messagesApi";
import type {
    MessageConversationFilters,
    MessageConversationSummary,
    MessageDirection,
    MessageListResponse,
    MessageStats,
    MessageSyncMode,
    MessageSyncRun,
    RecentSyncQueueSnapshot,
    ResolveMessageThreadIdentityTarget,
    MessageThreadResponse,
    MessageThreadState,
    MessageThreadType,
    SyncedMessage,
    ThreadStatusFilter,
} from "./messageTypes";
import type { MessageDraft, SaveMessageDraftBody } from "./messageDraftTypes";

const DEFAULT_LIMIT = 50;
const DEFAULT_OFFSET = 0;
const DEFAULT_AI_REPLY_INSTRUCTION = "Trả lời ngắn, lịch sự, không chốt đơn.";

type ConversationScope = "selected" | "all";
type LoadStatus = "idle" | "loading" | "success" | "error";
type ThreadTypeFilter = "all" | MessageThreadType;
type MessageDirectionFilter = "all" | MessageDirection;

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function isCrmConfigMissing(error: unknown) {
    return (
        error instanceof ApiError &&
        (error.status === 424 || error.message.includes("ZALOCRM_BASE_URL not configured"))
    );
}

function conversationKey(conversation: Pick<MessageConversationSummary, "account_id" | "thread_id" | "thread_type">) {
    return `${conversation.account_id}:${conversation.thread_type}:${conversation.thread_id}`;
}

function threadStateKey(state: Pick<MessageThreadState, "account_id" | "thread_id" | "thread_type">) {
    return `${state.account_id}:${state.thread_type}:${state.thread_id}`;
}

function formatTime(value?: string) {
    if (!value) return "Chưa có thời gian";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(date);
}

function threadTypeLabel(threadType: MessageThreadType) {
    return threadType === "group" ? "Nhóm" : "Cá nhân";
}

function directionLabel(direction?: SyncedMessage["direction"]) {
    if (direction === "outbound") return "Đã gửi";
    return "Tin đến";
}

function syncRunStatusTone(status?: MessageSyncRun["status"]) {
    if (status === "success") return "success";
    if (status === "failed") return "danger";
    if (status === "partial") return "warning";
    return "info";
}

function senderLabel(message?: SyncedMessage) {
    return message?.sender_name || directionLabel(message?.direction);
}

function messageText(message?: SyncedMessage) {
    return message?.message_text?.trim() || "Không có nội dung văn bản";
}

function accountLabel(account: AccountSummary) {
    return account.displayName?.trim() || account.accountId;
}

function listenerStatus(account: AccountSummary) {
    return account.active ? "Listener sẵn sàng" : "Cần quét QR";
}

function listenerTone(account: AccountSummary) {
    return account.active ? "success" : "danger";
}

function botStatus(account: AccountSummary) {
    if (account.bot?.lastError) return `Bot lỗi: ${account.bot.lastError}`;
    if (account.bot?.running) return "Bot đang chạy";
    return "Bot dừng";
}

function botTone(account: AccountSummary) {
    if (account.bot?.lastError) return "danger";
    if (account.bot?.running) return "success";
    return "neutral";
}

type AttachmentRecord = Record<string, unknown>;

type MessageAttachmentView = {
    key: string;
    kind: "image" | "video" | "file";
    href?: string;
    preview?: string;
    title: string;
    meta?: string;
};

function isRecord(value: unknown): value is AttachmentRecord {
    return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function stringValue(value: unknown): string | undefined {
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function parseAttachmentParams(attachment: AttachmentRecord): AttachmentRecord {
    const params = attachment.params;
    if (isRecord(params)) return params;
    if (typeof params === "string" && params.trim()) {
        try {
            const parsed = JSON.parse(params) as unknown;
            return isRecord(parsed) ? parsed : {};
        } catch {
            return {};
        }
    }

    return {};
}

function safeAttachmentUrl(value: unknown): string | undefined {
    const url = stringValue(value);
    if (!url) return undefined;
    if (/^(https?:\/\/|\/)/i.test(url)) return url;
    return undefined;
}

function titleFromUrl(url?: string): string | undefined {
    if (!url) return undefined;
    const path = url.split("?")[0]?.split("#")[0] ?? "";
    const segment = path.split("/").filter(Boolean).pop();
    if (!segment) return undefined;

    try {
        return decodeURIComponent(segment);
    } catch {
        return segment;
    }
}

function attachmentFileSize(value: unknown): string | undefined {
    const size = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(size) || size <= 0) return undefined;
    if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    if (size >= 1024) return `${Math.round(size / 1024)} KB`;
    return `${Math.round(size)} B`;
}

function attachmentKind(mime: string, title: string, href?: string): MessageAttachmentView["kind"] {
    const value = `${mime} ${title} ${href ?? ""}`.toLowerCase();
    if (mime.startsWith("image/") || /\.(png|jpe?g|gif|webp|bmp|svg)(\?|#|$)/i.test(value)) return "image";
    if (mime.startsWith("video/") || /\.(mp4|mov|webm|m4v)(\?|#|$)/i.test(value)) return "video";
    return "file";
}

function messageAttachmentItems(message: SyncedMessage): MessageAttachmentView[] {
    const attachments = Array.isArray(message.attachments) ? message.attachments : [];

    return attachments.flatMap((item, index) => {
        if (!isRecord(item)) return [];

        const params = parseAttachmentParams(item);
        const href =
            safeAttachmentUrl(item.href) ??
            safeAttachmentUrl(item.url) ??
            safeAttachmentUrl(item.fileUrl) ??
            safeAttachmentUrl(params.hd) ??
            safeAttachmentUrl(params.url) ??
            safeAttachmentUrl(params.fileUrl);
        const preview =
            safeAttachmentUrl(item.thumb) ??
            safeAttachmentUrl(item.thumbUrl) ??
            safeAttachmentUrl(item.thumbnailUrl) ??
            safeAttachmentUrl(params.thumb) ??
            safeAttachmentUrl(params.thumbUrl) ??
            safeAttachmentUrl(params.thumbnailUrl) ??
            href;
        const title =
            stringValue(item.title) ??
            stringValue(item.fileName) ??
            stringValue(item.name) ??
            stringValue(params.fileName) ??
            stringValue(params.name) ??
            titleFromUrl(href) ??
            `Attachment ${index + 1}`;
        const mime = (stringValue(item.type) ?? stringValue(params.mimeType) ?? "").toLowerCase();
        const size = attachmentFileSize(
            item.size ?? item.totalSize ?? params.fileSize ?? params.totalSize ?? params.size,
        );

        return [
            {
                key: `${message.message_id}-${index}-${title}`,
                kind: attachmentKind(mime, title, href),
                href,
                preview,
                title,
                meta: [mime || undefined, size].filter(Boolean).join(" · ") || undefined,
            },
        ];
    });
}

function MessageAttachmentList({ message }: { message: SyncedMessage }) {
    const attachments = messageAttachmentItems(message);
    if (!attachments.length) return null;

    return (
        <div className="message-attachment-list" aria-label={`Đính kèm ${message.message_id}`}>
            {attachments.map((attachment) => {
                if (attachment.kind === "image" && attachment.preview) {
                    return (
                        <a
                            key={attachment.key}
                            className="message-image-attachment"
                            href={attachment.href ?? attachment.preview}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <img src={attachment.preview} alt={attachment.title} />
                            <span>{attachment.title}</span>
                        </a>
                    );
                }

                if (attachment.kind === "video" && attachment.href) {
                    return (
                        <video
                            key={attachment.key}
                            className="message-video-attachment"
                            src={attachment.href}
                            controls
                            preload="metadata"
                            aria-label={attachment.title}
                        />
                    );
                }

                return (
                    <a
                        key={attachment.key}
                        className={attachment.href ? "message-file-attachment" : "message-file-attachment is-disabled"}
                        href={attachment.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-disabled={!attachment.href}
                    >
                        <span className="message-file-mark">FILE</span>
                        <span className="message-file-main">
                            <strong>{attachment.title}</strong>
                            {attachment.meta ? <span>{attachment.meta}</span> : null}
                        </span>
                    </a>
                );
            })}
        </div>
    );
}

function MessageTimelineEvent({
    message,
    isHidePending = false,
    hideBusy = false,
    onHide,
}: {
    message: SyncedMessage;
    isHidePending?: boolean;
    hideBusy?: boolean;
    onHide?: (message: SyncedMessage) => void;
}) {
    const text = message.message_text?.trim();
    const hasAttachments = messageAttachmentItems(message).length > 0;

    return (
        <article className="message-event">
            <strong>
                {senderLabel(message)} · {directionLabel(message.direction)}
                {message.hidden ? <Badge tone="neutral">Đã ẩn</Badge> : null}
            </strong>
            {text ? <p>{text}</p> : hasAttachments ? null : <p>{messageText(message)}</p>}
            <MessageAttachmentList message={message} />
            <time dateTime={message.sent_at ?? message.synced_at}>
                {formatTime(message.sent_at ?? message.synced_at)}
            </time>
            {onHide ? (
                <div className="message-event-actions">
                    <Button
                        type="button"
                        variant={isHidePending ? "danger" : "ghost"}
                        icon={<EyeOff size={16} aria-hidden="true" />}
                        disabled={Boolean(message.hidden) || hideBusy}
                        onClick={() => onHide(message)}
                        aria-label={
                            isHidePending ? `Xác nhận ẩn tin ${message.message_id}` : `Ẩn tin ${message.message_id}`
                        }
                    >
                        {isHidePending ? "Xác nhận ẩn" : "Ẩn tin"}
                    </Button>
                </div>
            ) : null}
        </article>
    );
}

function messageTimeMs(message: SyncedMessage) {
    if (typeof message.timestamp === "number" && Number.isFinite(message.timestamp)) return message.timestamp;

    const value = message.sent_at ?? message.synced_at ?? message.updated_at;
    const parsed = value ? new Date(value).getTime() : 0;
    return Number.isFinite(parsed) ? parsed : 0;
}

function latestConversationMessage(
    conversation: MessageConversationSummary,
    response?: MessageThreadResponse,
): SyncedMessage | undefined {
    const latestThreadMessage = response?.items.reduce<SyncedMessage | undefined>((latest, message) => {
        if (!latest) return message;
        return messageTimeMs(message) >= messageTimeMs(latest) ? message : latest;
    }, undefined);

    return latestThreadMessage ?? conversation.latest_message;
}

function isOpaqueNumericId(value?: string) {
    return /^\d{8,}$/.test(value?.trim() ?? "");
}

function humanThreadLabel(value: string | undefined, threadId: string) {
    const label = value?.trim();
    if (!label || label === threadId || isOpaqueNumericId(label)) return undefined;
    return label;
}

function conversationTitle(conversation: MessageConversationSummary) {
    return humanThreadLabel(conversation.thread_label, conversation.thread_id)
        || humanThreadLabel(conversation.latest_message?.sender_name, conversation.thread_id)
        || (isOpaqueNumericId(conversation.thread_id) ? `Chưa rõ tên · UID ${conversation.thread_id}` : conversation.thread_id);
}

function syncQueueText(queue: RecentSyncQueueSnapshot) {
    return `Đồng bộ nền: đang chạy ${queue.runningCount}, đang chờ ${queue.queuedCount}, tối đa song song ${queue.maxConcurrent}.`;
}

function buildConversationFilters({
    scope,
    selectedAccountId,
    status,
    threadType,
    pinnedOnly,
    searchText,
}: {
    scope: ConversationScope;
    selectedAccountId?: string;
    status: ThreadStatusFilter;
    threadType: ThreadTypeFilter;
    pinnedOnly: boolean;
    searchText: string;
}): MessageConversationFilters {
    const q = searchText.trim();

    return {
        accountId: scope === "selected" ? selectedAccountId : undefined,
        threadType: threadType === "all" ? undefined : threadType,
        status,
        q: q || undefined,
        pinned: pinnedOnly ? true : undefined,
        limit: DEFAULT_LIMIT,
        offset: DEFAULT_OFFSET,
    };
}

function matchesConversation(
    conversation: Pick<MessageConversationSummary, "account_id" | "thread_id" | "thread_type">,
    state: Pick<MessageThreadState, "account_id" | "thread_id" | "thread_type">,
) {
    return conversationKey(conversation) === threadStateKey(state);
}

export function MessagesPage() {
    const { accounts, selectedAccount, status: accountStatus, error: accountError } = useAccountContext();
    const selectedAccountId = selectedAccount?.accountId;

    const [scope, setScope] = useState<ConversationScope>("selected");
    const [statusFilter, setStatusFilter] = useState<ThreadStatusFilter>("unhandled");
    const [threadTypeFilter, setThreadTypeFilter] = useState<ThreadTypeFilter>("all");
    const [pinnedOnly, setPinnedOnly] = useState(false);
    const [searchText, setSearchText] = useState("");

    const [conversations, setConversations] = useState<MessageConversationSummary[]>([]);
    const [conversationTotal, setConversationTotal] = useState(0);
    const [conversationStatus, setConversationStatus] = useState<LoadStatus>("idle");
    const [conversationError, setConversationError] = useState<string | undefined>();
    const [conversationNotice, setConversationNotice] = useState<string | undefined>();

    const [activeConversation, setActiveConversation] = useState<MessageConversationSummary | undefined>();
    const [threadResponse, setThreadResponse] = useState<MessageThreadResponse | undefined>();
    const [threadStatus, setThreadStatus] = useState<LoadStatus>("idle");
    const [threadError, setThreadError] = useState<string | undefined>();

    const [messageDraft, setMessageDraft] = useState<MessageDraft | null>(null);
    const [draftStatus, setDraftStatus] = useState<LoadStatus>("idle");
    const [draftActionStatus, setDraftActionStatus] = useState<LoadStatus>("idle");
    const [draftMessage, setDraftMessage] = useState<string | undefined>();
    const [draftError, setDraftError] = useState<string | undefined>();
    const [stateStatus, setStateStatus] = useState<LoadStatus>("idle");
    const [stateMessage, setStateMessage] = useState<string | undefined>();
    const [timelineActionStatus, setTimelineActionStatus] = useState<LoadStatus>("idle");
    const [timelineActionMessage, setTimelineActionMessage] = useState<string | undefined>();
    const [pendingTimelineHideMessageId, setPendingTimelineHideMessageId] = useState<string | undefined>();
    const [hidingTimelineMessageId, setHidingTimelineMessageId] = useState<string | undefined>();
    const [crmStatus, setCrmStatus] = useState<LoadStatus>("idle");
    const [crmMessage, setCrmMessage] = useState<string | undefined>();
    const [syncStatus, setSyncStatus] = useState<LoadStatus>("idle");
    const [syncMessage, setSyncMessage] = useState<string | undefined>();
    const [syncQueue, setSyncQueue] = useState<RecentSyncQueueSnapshot | undefined>();
    const [diagnosticsSearch, setDiagnosticsSearch] = useState("");
    const [diagnosticsThreadId, setDiagnosticsThreadId] = useState("");
    const [diagnosticsThreadType, setDiagnosticsThreadType] = useState<ThreadTypeFilter>("all");
    const [diagnosticsDirection, setDiagnosticsDirection] = useState<MessageDirectionFilter>("all");
    const [diagnosticsIncludeHidden, setDiagnosticsIncludeHidden] = useState(false);
    const [diagnosticsStatus, setDiagnosticsStatus] = useState<LoadStatus>("idle");
    const [diagnosticsMessage, setDiagnosticsMessage] = useState<string | undefined>();
    const [diagnosticsStats, setDiagnosticsStats] = useState<MessageStats | undefined>();
    const [diagnosticsRuns, setDiagnosticsRuns] = useState<MessageSyncRun[]>([]);
    const [diagnosticsList, setDiagnosticsList] = useState<MessageListResponse | undefined>();
    const [rawMessageNotes, setRawMessageNotes] = useState<Record<string, string>>({});
    const [fullSyncMode, setFullSyncMode] = useState<MessageSyncMode>("groups");
    const [fullSyncThreadType, setFullSyncThreadType] = useState<MessageThreadType>("group");
    const [fullSyncThreadId, setFullSyncThreadId] = useState("");
    const [fullSyncLimitPerThread, setFullSyncLimitPerThread] = useState(50);
    const [fullSyncMaxThreads, setFullSyncMaxThreads] = useState(25);
    const [fullSyncStatus, setFullSyncStatus] = useState<LoadStatus>("idle");
    const [fullSyncMessage, setFullSyncMessage] = useState<string | undefined>();
    const [fullSyncConfirmOpen, setFullSyncConfirmOpen] = useState(false);

    const conversationRequestId = useRef(0);
    const threadRequestId = useRef(0);
    const draftRequestId = useRef(0);
    const conversationQueryKeyRef = useRef<string | undefined>(undefined);

    const conversationQueryKey = [
        selectedAccountId ?? "no-account",
        scope,
        statusFilter,
        threadTypeFilter,
        pinnedOnly ? "pinned" : "all-pins",
        searchText,
    ].join(":");

    const clearWorkspace = useCallback(() => {
        threadRequestId.current += 1;
        setActiveConversation(undefined);
        setThreadResponse(undefined);
        setThreadStatus("idle");
        setThreadError(undefined);
        setStateStatus("idle");
        setStateMessage(undefined);
        setTimelineActionStatus("idle");
        setTimelineActionMessage(undefined);
        setPendingTimelineHideMessageId(undefined);
        setHidingTimelineMessageId(undefined);
        setCrmStatus("idle");
        setCrmMessage(undefined);
        draftRequestId.current += 1;
        setMessageDraft(null);
        setDraftStatus("idle");
        setDraftActionStatus("idle");
        setDraftMessage(undefined);
        setDraftError(undefined);
    }, []);

    const loadConversations = useCallback(async () => {
        const requestId = conversationRequestId.current + 1;
        conversationRequestId.current = requestId;
        const requestQueryKey = conversationQueryKey;
        const isCurrentRequest = () =>
            conversationRequestId.current === requestId && conversationQueryKeyRef.current === requestQueryKey;

        if (!isCurrentRequest()) return;

        if (accountStatus !== "success") {
            setConversations([]);
            setConversationTotal(0);
            setConversationStatus("idle");
            setConversationNotice(undefined);
            return;
        }

        if (scope === "selected" && !selectedAccountId) {
            setConversations([]);
            setConversationTotal(0);
            setConversationStatus("success");
            setConversationNotice("Chọn một tài khoản để xem hội thoại.");
            return;
        }

        const filters = buildConversationFilters({
            scope,
            selectedAccountId,
            status: statusFilter,
            threadType: threadTypeFilter,
            pinnedOnly,
            searchText,
        });

        setConversationStatus("loading");
        setConversationError(undefined);
        setConversationNotice(undefined);

        try {
            let response = await getMessageConversations(filters);
            let notice: string | undefined;

            if (!isCurrentRequest()) return;

            if (statusFilter === "unhandled" && response.total === 0) {
                response = await getMessageConversations({ ...filters, status: "all" });
                notice = "Không có hội thoại chưa xử lý; đang hiển thị tất cả hội thoại đã lưu.";
            }

            if (!isCurrentRequest()) return;

            setConversations(response.items);
            setConversationTotal(response.total);
            setConversationStatus("success");
            setConversationNotice(notice);
        } catch (error) {
            if (!isCurrentRequest()) return;

            setConversations([]);
            setConversationTotal(0);
            setConversationStatus("error");
            setConversationError(errorMessage(error));
        }
    }, [
        accountStatus,
        conversationQueryKey,
        pinnedOnly,
        scope,
        searchText,
        selectedAccountId,
        statusFilter,
        threadTypeFilter,
    ]);

    useEffect(() => {
        if (!syncQueue?.pendingCount) return;

        const timer = window.setInterval(() => {
            void getRecentSyncQueueStatus()
                .then(async (queue) => {
                    setSyncQueue(queue);
                    if (queue.pendingCount === 0) {
                        setSyncStatus("success");
                        setSyncMessage("Đồng bộ nền đã xong. Đã tải lại inbox.");
                        await loadConversations();
                    }
                })
                .catch((error) => {
                    setSyncStatus("error");
                    setSyncMessage(`Không đọc được trạng thái queue: ${errorMessage(error)}`);
                });
        }, 5000);

        return () => window.clearInterval(timer);
    }, [loadConversations, syncQueue?.pendingCount]);

    useEffect(() => {
        const previousQueryKey = conversationQueryKeyRef.current;
        conversationQueryKeyRef.current = conversationQueryKey;

        if (previousQueryKey !== undefined && previousQueryKey !== conversationQueryKey) {
            clearWorkspace();
        }

        void loadConversations();
    }, [clearWorkspace, conversationQueryKey, loadConversations]);

    const loadDraft = useCallback(async (conversation: MessageConversationSummary) => {
        const requestId = draftRequestId.current + 1;
        draftRequestId.current = requestId;

        setMessageDraft(null);
        setDraftStatus("loading");
        setDraftActionStatus("idle");
        setDraftMessage(undefined);
        setDraftError(undefined);

        try {
            const draft = await getMessageDraft({
                accountId: conversation.account_id,
                threadType: conversation.thread_type,
                threadId: conversation.thread_id,
            });

            if (draftRequestId.current !== requestId) return;

            setMessageDraft(draft);
            setDraftStatus("success");
        } catch (error) {
            if (draftRequestId.current !== requestId) return;

            setDraftStatus("error");
            setDraftError(errorMessage(error));
        }
    }, []);

    const loadThread = useCallback(async (conversation: MessageConversationSummary) => {
        const requestId = threadRequestId.current + 1;
        threadRequestId.current = requestId;

        setActiveConversation(conversation);
        void loadDraft(conversation);
        setThreadResponse(undefined);
        setThreadStatus("loading");
        setThreadError(undefined);
        setStateMessage(undefined);
        setTimelineActionStatus("idle");
        setTimelineActionMessage(undefined);
        setPendingTimelineHideMessageId(undefined);
        setHidingTimelineMessageId(undefined);
        setCrmStatus("idle");
        setCrmMessage(undefined);

        try {
            const response = await getMessageThread({
                accountId: conversation.account_id,
                threadType: conversation.thread_type,
                threadId: conversation.thread_id,
            });

            if (threadRequestId.current !== requestId) return;

            setThreadResponse(response);
            setThreadStatus("success");
        } catch (error) {
            if (threadRequestId.current !== requestId) return;

            setThreadStatus("error");
            setThreadError(errorMessage(error));
        }
    }, [loadDraft]);

    const applyThreadState = useCallback((state: MessageThreadState) => {
        setActiveConversation((current) => {
            if (!current || !matchesConversation(current, state)) return current;
            return { ...current, handled: state.handled };
        });
        setConversations((current) =>
            current.map((conversation) =>
                matchesConversation(conversation, state) ? { ...conversation, handled: state.handled } : conversation,
            ),
        );
        setThreadResponse((current) => (current ? { ...current, state } : current));
    }, []);

    const appendSentMessage = useCallback((message: SyncedMessage) => {
        const sentAt = message.sent_at ?? message.synced_at ?? message.updated_at;

        setThreadResponse((current) => {
            if (!current) {
                return {
                    items: [message],
                    total: 1,
                    limit: DEFAULT_LIMIT,
                    offset: DEFAULT_OFFSET,
                };
            }

            if (current.items.some((item) => item.message_id === message.message_id)) return current;

            return {
                ...current,
                items: [...current.items, message],
                total: Math.max(current.total + 1, current.items.length + 1),
            };
        });
        setActiveConversation((current) =>
            current && matchesConversation(current, message)
                ? {
                      ...current,
                      message_count: current.message_count + 1,
                      outbound_count: current.outbound_count + 1,
                      latest_message: message,
                      latest_message_at: sentAt,
                      latest_outbound_at: sentAt,
                  }
                : current,
        );
        setConversations((current) =>
            current.map((conversation) =>
                matchesConversation(conversation, message)
                    ? {
                          ...conversation,
                          message_count: conversation.message_count + 1,
                          outbound_count: conversation.outbound_count + 1,
                          latest_message: message,
                          latest_message_at: sentAt,
                          latest_outbound_at: sentAt,
                      }
                    : conversation,
            ),
        );
    }, []);

    const replaceThreadMessage = useCallback((updated: SyncedMessage) => {
        setThreadResponse((current) =>
            current
                ? {
                      ...current,
                      items: current.items.map((message) =>
                          message.message_id === updated.message_id ? updated : message,
                      ),
                  }
                : current,
        );
        setActiveConversation((current) =>
            current?.latest_message?.message_id === updated.message_id
                ? { ...current, latest_message: updated }
                : current,
        );
        setConversations((current) =>
            current.map((conversation) =>
                conversation.latest_message?.message_id === updated.message_id
                    ? { ...conversation, latest_message: updated }
                    : conversation,
            ),
        );
    }, []);

    async function hideTimelineMessage(message: SyncedMessage) {
        if (message.hidden) return;

        if (pendingTimelineHideMessageId !== message.message_id) {
            setPendingTimelineHideMessageId(message.message_id);
            setTimelineActionStatus("idle");
            setTimelineActionMessage(`Xác nhận ẩn tin ${message.message_id}.`);
            return;
        }

        setTimelineActionStatus("loading");
        setTimelineActionMessage(undefined);
        setHidingTimelineMessageId(message.message_id);

        try {
            const updated = await hideMessage(message.account_id, message.message_id);
            replaceThreadMessage(updated);
            setPendingTimelineHideMessageId(undefined);
            setTimelineActionStatus("success");
            setTimelineActionMessage(`Đã ẩn tin ${message.message_id}.`);
        } catch (error) {
            setTimelineActionStatus("error");
            setTimelineActionMessage(`Ẩn tin lỗi: ${errorMessage(error)}`);
        } finally {
            setHidingTimelineMessageId(undefined);
        }
    }

    async function updateHandledState(handled: boolean) {
        if (!activeConversation) return;

        setStateStatus("loading");
        setStateMessage(undefined);

        try {
            const state = await updateMessageThreadState({
                accountId: activeConversation.account_id,
                threadType: activeConversation.thread_type,
                threadId: activeConversation.thread_id,
                handled,
            });

            applyThreadState(state);
            setStateStatus("success");
            setStateMessage(handled ? "Đã xử lý hội thoại." : "Đã chuyển hội thoại về chưa xử lý.");
            await loadConversations();
            applyThreadState(state);
        } catch (error) {
            setStateStatus("error");
            setStateMessage(errorMessage(error));
        }
    }

    async function handleSaveConversationToCrm() {
        if (!activeConversation) return;

        const latest = latestConversationMessage(activeConversation, threadResponse);
        if (!latest) {
            setCrmStatus("error");
            setCrmMessage("Chưa có tin nhắn để lưu CRM.");
            return;
        }

        setCrmStatus("loading");
        setCrmMessage("Đang lưu hội thoại vào CRM...");

        try {
            const saved = await saveConversationEvent({
                accountId: latest.account_id || activeConversation.account_id,
                threadId: latest.thread_id || activeConversation.thread_id,
                threadType: latest.thread_type || activeConversation.thread_type,
                senderId: latest.sender_id,
                senderName: latest.sender_name,
                messageText: latest.message_text,
                messageType: latest.message_type,
                messageId: latest.message_id,
                sentAt: latest.sent_at,
                raw: latest.raw,
            });

            try {
                await syncConversationToCrm({
                    eventId: saved.event.event_id,
                    accountId: saved.event.account_id || latest.account_id || activeConversation.account_id,
                });
                setCrmStatus("success");
                setCrmMessage("Đã lưu hội thoại vào CRM.");
            } catch (syncError) {
                if (isCrmConfigMissing(syncError)) {
                    setCrmStatus("success");
                    setCrmMessage("Đã lưu nội bộ; CRM chưa cấu hình.");
                    return;
                }

                setCrmStatus("error");
                setCrmMessage(`Đã lưu nội bộ; đồng bộ CRM ngoài lỗi: ${errorMessage(syncError)}`);
            }
        } catch (error) {
            setCrmStatus("error");
            setCrmMessage(errorMessage(error));
        }
    }

    async function handleSyncRecent() {
        const activeAccounts = accounts.filter((account) => account.active === true);
        const accountIds =
            scope === "all"
                ? activeAccounts.map((account) => account.accountId)
                : selectedAccount?.active === true
                  ? [selectedAccount.accountId]
                  : [];

        if (!accountIds.length) {
            setSyncStatus("error");
            setSyncMessage("Không có tài khoản active để đưa vào hàng đợi đồng bộ.");
            return;
        }

        setSyncStatus("loading");
        setSyncMessage(`Đang đưa ${accountIds.length} tài khoản vào hàng đợi đồng bộ...`);

        try {
            let accepted = 0;
            let existing = 0;
            const errors: string[] = [];

            for (const accountId of accountIds) {
                try {
                    const result = await enqueueRecentMessagesSync({ accountId, maxBatches: 5 });
                    if (result.accepted === false) existing += 1;
                    else accepted += 1;
                    setSyncQueue(result.queue);
                } catch (error) {
                    errors.push(`${accountId}: ${errorMessage(error)}`);
                }
            }

            const queue = await getRecentSyncQueueStatus();
            setSyncQueue(queue);

            const parts: string[] = [];
            if (accepted) parts.push(`mới ${accepted}`);
            if (existing) parts.push(`đã có trong queue ${existing}`);
            const label = scope === "all" ? " (tất cả tài khoản active)" : "";

            if (errors.length) {
                setSyncStatus(accepted || existing ? "success" : "error");
                setSyncMessage(`Đã đưa vào hàng đợi: ${parts.join(", ") || "0"}${label}; lỗi ${errors.length} tài khoản.`);
                return;
            }

            setSyncStatus("success");
            setSyncMessage(`Đã đưa vào hàng đợi: ${parts.join(", ") || "mới 0"}${label}.`);
        } catch (error) {
            setSyncStatus("error");
            setSyncMessage(errorMessage(error));
        }
    }

    async function handleResolveThreadIdentities() {
        const threadsByAccount = new Map<string, ResolveMessageThreadIdentityTarget[]>();
        for (const conversation of conversations) {
            const threads = threadsByAccount.get(conversation.account_id) ?? [];
            threads.push({ threadId: conversation.thread_id, threadType: conversation.thread_type });
            threadsByAccount.set(conversation.account_id, threads);
        }

        if (!threadsByAccount.size) {
            setSyncStatus("idle");
            setSyncMessage("Không có hội thoại trong bộ lọc hiện tại để cập nhật tên.");
            return;
        }

        setSyncStatus("loading");
        setSyncMessage("Đang cập nhật tên hội thoại từ Zalo...");

        try {
            let resolved = 0;
            let failed = 0;

            for (const [accountId, threads] of threadsByAccount) {
                const result = await resolveMessageThreadIdentities({ accountId, threads });
                resolved += result.resolved.length;
                failed += result.failed.length;
            }

            await loadConversations();
            setSyncStatus(failed && !resolved ? "error" : "success");
            setSyncMessage(
                failed
                    ? `Đã cập nhật ${resolved} tên hội thoại; ${failed} hội thoại chưa resolve được.`
                    : `Đã cập nhật ${resolved} tên hội thoại.`,
            );
        } catch (error) {
            setSyncStatus("error");
            setSyncMessage(errorMessage(error));
        }
    }

    async function loadDiagnostics(options: { threadId?: string } = {}) {
        if (!selectedAccountId) {
            setDiagnosticsStatus("idle");
            setDiagnosticsMessage("Chọn một tài khoản để tải diagnostics.");
            setDiagnosticsStats(undefined);
            setDiagnosticsRuns([]);
            setDiagnosticsList(undefined);
            return;
        }

        setDiagnosticsStatus("loading");
        setDiagnosticsMessage(undefined);
        const threadId = options.threadId ?? (diagnosticsThreadId.trim() || undefined);

        try {
            const [stats, runs, list] = await Promise.all([
                getMessageStats(selectedAccountId),
                getMessageSyncRuns(selectedAccountId, 30),
                getMessages(selectedAccountId, {
                    q: diagnosticsSearch.trim() || undefined,
                    threadId,
                    threadType: diagnosticsThreadType === "all" ? undefined : diagnosticsThreadType,
                    direction: diagnosticsDirection === "all" ? undefined : diagnosticsDirection,
                    includeHidden: diagnosticsIncludeHidden || undefined,
                    limit: 10,
                }),
            ]);

            setDiagnosticsStats(stats);
            setDiagnosticsRuns(runs);
            setDiagnosticsList(list);
            setRawMessageNotes(
                Object.fromEntries(list.items.map((message) => [message.message_id, message.note ?? ""])),
            );
            setDiagnosticsStatus("success");
            setDiagnosticsMessage(`Đã tải diagnostics cho ${selectedAccountId}.`);
        } catch (error) {
            setDiagnosticsStatus("error");
            setDiagnosticsMessage(errorMessage(error));
        }
    }

    function filterDiagnosticsByThread(threadId: string) {
        setDiagnosticsThreadId(threadId);
        void loadDiagnostics({ threadId });
    }

    function openFullSyncConfirm() {
        if (!selectedAccountId || selectedAccount?.active !== true) {
            setFullSyncStatus("error");
            setFullSyncMessage("Chọn tài khoản active trước khi đồng bộ đầy đủ.");
            return;
        }

        if (fullSyncMode === "thread" && !fullSyncThreadId.trim()) {
            setFullSyncStatus("error");
            setFullSyncMessage("Nhập Thread ID trước khi đồng bộ một hội thoại.");
            return;
        }

        setFullSyncMessage(undefined);
        setFullSyncConfirmOpen(true);
    }

    async function handleFullSync() {
        if (!selectedAccountId || selectedAccount?.active !== true) return;

        setFullSyncStatus("loading");
        setFullSyncMessage("Đang đồng bộ đầy đủ. Tác vụ này có thể mất một lúc...");

        try {
            const result = await runMessageSync({
                accountId: selectedAccountId,
                mode: fullSyncMode,
                threadType: fullSyncThreadType,
                threadId: fullSyncMode === "thread" ? fullSyncThreadId : undefined,
                limitPerThread: fullSyncLimitPerThread,
                maxThreads: fullSyncMaxThreads,
            });

            setDiagnosticsStats(result.stats);
            setDiagnosticsRuns((current) => [
                result.run,
                ...current.filter((run) => run.sync_id !== result.run.sync_id),
            ].slice(0, 5));
            setFullSyncStatus("success");
            setFullSyncMessage(
                `Đồng bộ xong: mới ${result.run.inserted}, cập nhật ${result.run.updated}, trùng ${result.run.duplicates}.`,
            );
            setFullSyncConfirmOpen(false);
            await loadConversations();
        } catch (error) {
            setFullSyncStatus("error");
            setFullSyncMessage(errorMessage(error));
        }
    }

    function replaceDiagnosticMessage(updated: SyncedMessage, options: { syncNote?: boolean } = {}) {
        setDiagnosticsList((current) => {
            if (!current) return current;
            return {
                ...current,
                items: current.items.map((message) => (message.message_id === updated.message_id ? updated : message)),
            };
        });
        if (options.syncNote) {
            setRawMessageNotes((current) => ({ ...current, [updated.message_id]: updated.note ?? "" }));
        }
    }

    async function updateRawMessage(message: SyncedMessage, patch: { pinned?: boolean; note?: string }) {
        if (!selectedAccountId) return;

        setDiagnosticsMessage(undefined);
        try {
            const updated = await updateMessage(selectedAccountId, message.message_id, patch);
            replaceDiagnosticMessage(updated, { syncNote: "note" in patch });
            setDiagnosticsStatus("success");
            setDiagnosticsMessage("Đã cập nhật raw message.");
        } catch (error) {
            setDiagnosticsStatus("error");
            setDiagnosticsMessage(errorMessage(error));
        }
    }

    async function hideRawMessage(message: SyncedMessage) {
        if (!selectedAccountId) return;

        setDiagnosticsMessage(undefined);
        try {
            const updated = await hideMessage(selectedAccountId, message.message_id);
            replaceDiagnosticMessage(updated);
            setDiagnosticsStatus("success");
            setDiagnosticsMessage("Đã ẩn raw message.");
        } catch (error) {
            setDiagnosticsStatus("error");
            setDiagnosticsMessage(errorMessage(error));
        }
    }

    async function handleSaveDraft(body: SaveMessageDraftBody) {
        if (!activeConversation) return;

        setDraftActionStatus("loading");
        setDraftMessage(undefined);
        setDraftError(undefined);

        try {
            const saved = await saveMessageDraft(
                {
                    accountId: activeConversation.account_id,
                    threadType: activeConversation.thread_type,
                    threadId: activeConversation.thread_id,
                },
                body,
            );
            setMessageDraft(saved);
            setDraftActionStatus("success");
            setDraftStatus("success");
            setDraftMessage("Đã lưu draft.");
        } catch (error) {
            setDraftActionStatus("error");
            setDraftMessage(errorMessage(error));
        }
    }

    async function handleDeleteDraft() {
        if (!activeConversation) return;

        setDraftActionStatus("loading");
        setDraftMessage(undefined);
        setDraftError(undefined);

        try {
            await deleteMessageDraft({
                accountId: activeConversation.account_id,
                threadType: activeConversation.thread_type,
                threadId: activeConversation.thread_id,
            });
            setMessageDraft(null);
            setDraftActionStatus("success");
            setDraftStatus("success");
            setDraftMessage("Đã xóa draft.");
        } catch (error) {
            setDraftActionStatus("error");
            setDraftMessage(errorMessage(error));
        }
    }

    async function handleSuggestDraftReply(instruction: string) {
        if (!activeConversation) return "";

        const suggestion = await suggestMessageReply({
            accountId: activeConversation.account_id,
            threadType: activeConversation.thread_type,
            threadId: activeConversation.thread_id,
            instruction: instruction.trim() || DEFAULT_AI_REPLY_INSTRUCTION,
        });

        return suggestion.text;
    }

    async function handleSendDraft(text: string, attachments?: File[]) {
        if (!activeConversation) return;

        setDraftActionStatus("loading");
        setDraftMessage(undefined);
        setDraftError(undefined);

        try {
            const sent = await sendThreadMessage({
                accountId: activeConversation.account_id,
                threadType: activeConversation.thread_type,
                threadId: activeConversation.thread_id,
                text,
                attachments,
            });

            if (sent.message) appendSentMessage(sent.message);

            setDraftActionStatus("success");
            setDraftStatus("success");
            setDraftMessage("Đã gửi tin nhắn.");
        } catch (error) {
            setDraftActionStatus("error");
            setDraftMessage(errorMessage(error));
        }
    }

    const activeKey = activeConversation ? conversationKey(activeConversation) : undefined;
    const activeHandled = threadResponse?.state?.handled ?? activeConversation?.handled ?? false;
    const activeSyncAccountCount =
        scope === "all"
            ? accounts.filter((account) => account.active === true).length
            : selectedAccount?.active === true
              ? 1
              : 0;
    const syncUnavailable = accountStatus !== "success" || activeSyncAccountCount === 0;
    const fullSyncUnavailable = !selectedAccountId || selectedAccount?.active !== true || fullSyncStatus === "loading";

    return (
        <div className="messages-page">
            <header className="campaign-hero messages-hero">
                <p className="eyebrow">Hộp thư vận hành</p>
                <h1>Tin nhắn</h1>
                <p>Theo dõi hội thoại đã đồng bộ, xử lý thread và chuẩn bị nháp trả lời cục bộ.</p>
            </header>

            <section className="messages-layout" aria-label="Hộp thư tin nhắn">
                <section className="messages-column messages-conversation-column" aria-label="Danh sách hội thoại">
                    <Panel title="Danh sách hội thoại" description={`${conversationTotal} hội thoại trong bộ lọc hiện tại.`}>
                        <div className="form-stack">
                            {accountStatus === "loading" || accountStatus === "idle" ? (
                                <div className="account-state">Đang tải tài khoản...</div>
                            ) : null}
                            {accountStatus === "error" ? (
                                <div className="validation-danger">
                                    Không tải được tài khoản: {accountError ?? "lỗi không xác định"}
                                </div>
                            ) : null}
                            {conversationStatus === "loading" ? (
                                <div className="account-state">Đang tải hội thoại...</div>
                            ) : null}
                            {conversationStatus === "error" ? (
                                <div className="validation-danger">
                                    Không tải được hội thoại: {conversationError ?? "lỗi không xác định"}
                                </div>
                            ) : null}
                            {conversationNotice ? <div className="account-state">{conversationNotice}</div> : null}
                            {conversationStatus === "success" && conversations.length === 0 ? (
                                <div className="account-state">Chưa có hội thoại trong bộ lọc này.</div>
                            ) : null}
                            <div role="list" aria-label="Hội thoại">
                                {conversations.map((conversation) => {
                                    const isActive = activeKey === conversationKey(conversation);
                                    const latest = conversation.latest_message;

                                    return (
                                        <div key={conversation.thread_key} role="listitem">
                                            <button
                                                className={isActive ? "account-button active" : "account-button"}
                                                type="button"
                                                onClick={() => void loadThread(conversation)}
                                            >
                                                <span className="account-button-main">
                                                    <strong>{conversationTitle(conversation)}</strong>
                                                    <span>
                                                        {senderLabel(latest)}: {messageText(latest)}
                                                    </span>
                                                    <span>
                                                        {conversation.account_id} · {threadTypeLabel(conversation.thread_type)} ·{" "}
                                                        {formatTime(conversation.latest_message_at ?? latest?.sent_at)}
                                                    </span>
                                                </span>
                                                <Badge tone={conversation.handled ? "success" : "warning"}>
                                                    {conversation.handled ? "Đã xử lý" : "Chưa xử lý"}
                                                </Badge>
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </Panel>
                </section>

                <section className="messages-column messages-workspace-column" aria-label="Không gian xử lý hội thoại">
                    <Panel
                        title={activeConversation ? conversationTitle(activeConversation) : "Chưa chọn hội thoại"}
                        description={
                            activeConversation
                                ? `${activeConversation.account_id} · ${threadTypeLabel(activeConversation.thread_type)} · ${
                                      activeConversation.thread_id
                                  }`
                                : "Chọn một hội thoại từ danh sách để xem timeline."
                        }
                    >
                        {activeConversation ? (
                            <div className="form-stack">
                                <div className="button-row" aria-label="Trạng thái xử lý">
                                    <Button
                                        type="button"
                                        variant="primary"
                                        icon={<CheckCircle2 size={16} aria-hidden="true" />}
                                        disabled={stateStatus === "loading"}
                                        onClick={() => void updateHandledState(true)}
                                    >
                                        Đánh dấu đã xử lý
                                    </Button>
                                    <Button
                                        type="button"
                                        icon={<RotateCcw size={16} aria-hidden="true" />}
                                        disabled={stateStatus === "loading"}
                                        onClick={() => void updateHandledState(false)}
                                    >
                                        Chưa xử lý
                                    </Button>
                                    <Button
                                        type="button"
                                        icon={<UploadCloud size={16} aria-hidden="true" />}
                                        disabled={crmStatus === "loading"}
                                        onClick={() => void handleSaveConversationToCrm()}
                                    >
                                        Lưu CRM
                                    </Button>
                                </div>
                                <div className="account-state">
                                    Trạng thái: {activeHandled ? "Đã xử lý" : "Chưa xử lý"} · Tin nhắn:{" "}
                                    {threadResponse?.total ?? activeConversation.message_count}
                                </div>
                                {stateMessage ? (
                                    <div className={stateStatus === "error" ? "validation-danger" : "validation-success"}>
                                        {stateMessage}
                                    </div>
                                ) : null}
                                {timelineActionMessage ? (
                                    <div
                                        className={
                                            timelineActionStatus === "error" ? "validation-danger" : "validation-success"
                                        }
                                    >
                                        {timelineActionMessage}
                                    </div>
                                ) : null}
                                {crmMessage ? (
                                    <div className={crmStatus === "error" ? "validation-danger" : "validation-success"}>
                                        {crmMessage}
                                    </div>
                                ) : null}
                                {threadStatus === "loading" ? (
                                    <div className="account-state">Đang tải thread...</div>
                                ) : null}
                                {threadStatus === "error" ? (
                                    <div className="validation-danger">
                                        Không tải được thread: {threadError ?? "lỗi không xác định"}
                                    </div>
                                ) : null}
                                {threadStatus === "success" && !threadResponse?.items.length ? (
                                    <div className="account-state">Thread này chưa có tin nhắn đã lưu.</div>
                                ) : null}
                                {threadResponse?.items.length ? (
                                    <ol className="message-timeline" aria-label="Dòng thời gian tin nhắn">
                                        {threadResponse.items.map((message) => (
                                            <li key={message.message_id}>
                                                <MessageTimelineEvent
                                                    message={message}
                                                    isHidePending={pendingTimelineHideMessageId === message.message_id}
                                                    hideBusy={hidingTimelineMessageId === message.message_id}
                                                    onHide={(item) => void hideTimelineMessage(item)}
                                                />
                                            </li>
                                        ))}
                                    </ol>
                                ) : null}
                            </div>
                        ) : (
                            <div className="account-state">Chọn hội thoại để xem tin nhắn và ghi nháp trả lời.</div>
                        )}
                    </Panel>
                </section>

                <section className="messages-column messages-ops-column" aria-label="Điều khiển hộp thư">
                    <DraftComposerPanel
                        conversation={
                            activeConversation
                                ? {
                                      accountId: activeConversation.account_id,
                                      threadType: activeConversation.thread_type,
                                      threadId: activeConversation.thread_id,
                                      title: conversationTitle(activeConversation),
                                  }
                                : undefined
                        }
                        draft={messageDraft}
                        loadStatus={draftStatus}
                        actionStatus={draftActionStatus}
                        actionMessage={draftMessage}
                        error={draftError}
                        onSave={handleSaveDraft}
                        onDelete={handleDeleteDraft}
                        onSend={activeConversation ? handleSendDraft : undefined}
                        aiInstructionDefault={DEFAULT_AI_REPLY_INSTRUCTION}
                        onSuggestAi={activeConversation ? handleSuggestDraftReply : undefined}
                    />
                    <Panel
                        title="Realtime & bot"
                        description="Theo dõi listener và bot khi xử lý inbox; bật/tắt vẫn nằm ở Tài khoản hoặc Sự kiện."
                    >
                        <div className="message-runtime-list" aria-label="Trạng thái realtime và bot">
                            {accounts.length ? (
                                accounts.map((account) => (
                                    <article key={account.accountId} className="message-runtime-card">
                                        <div className="message-runtime-head">
                                            <strong>{accountLabel(account)}</strong>
                                            <span>{account.accountId}</span>
                                        </div>
                                        <div className="message-runtime-badges">
                                            <Badge tone={listenerTone(account)}>{listenerStatus(account)}</Badge>
                                            <Badge tone={botTone(account)}>{botStatus(account)}</Badge>
                                        </div>
                                        <div className="message-runtime-meta">
                                            <span>{account.bot?.processedMessages ?? 0} phản hồi</span>
                                            <span>
                                                {account.bot?.lastReplyAt
                                                    ? `Lần cuối: ${formatTime(account.bot.lastReplyAt)}`
                                                    : "Chưa có phản hồi bot"}
                                            </span>
                                        </div>
                                    </article>
                                ))
                            ) : (
                                <div className="account-state">Chưa có tài khoản để bật realtime.</div>
                            )}
                        </div>
                    </Panel>
                    <Panel
                        title="Bộ lọc & đồng bộ"
                        description="Đồng bộ gần đây chạy nền qua queue; phạm vi tất cả chỉ lấy account active."
                    >
                        <div className="form-stack">
                            <div className="button-row" role="group" aria-label="Phạm vi hội thoại">
                                <Button
                                    type="button"
                                    className={scope === "selected" ? "active" : ""}
                                    aria-pressed={scope === "selected"}
                                    onClick={() => setScope("selected")}
                                >
                                    Tài khoản đang chọn
                                </Button>
                                <Button
                                    type="button"
                                    className={scope === "all" ? "active" : ""}
                                    aria-pressed={scope === "all"}
                                    onClick={() => setScope("all")}
                                >
                                    Tất cả tài khoản
                                </Button>
                            </div>
                            <label>
                                Trạng thái
                                <select
                                    value={statusFilter}
                                    onChange={(event) => setStatusFilter(event.target.value as ThreadStatusFilter)}
                                >
                                    <option value="unhandled">Chưa xử lý</option>
                                    <option value="handled">Đã xử lý</option>
                                    <option value="all">Tất cả</option>
                                </select>
                            </label>
                            <label>
                                Loại thread
                                <select
                                    value={threadTypeFilter}
                                    onChange={(event) => setThreadTypeFilter(event.target.value as ThreadTypeFilter)}
                                >
                                    <option value="all">Tất cả</option>
                                    <option value="user">Cá nhân</option>
                                    <option value="group">Nhóm</option>
                                </select>
                            </label>
                            <label>
                                Tìm kiếm
                                <input
                                    value={searchText}
                                    placeholder="Tên hoặc nội dung gần nhất"
                                    onChange={(event) => setSearchText(event.target.value)}
                                />
                            </label>
                            <label>
                                Chỉ hội thoại ghim
                                <input
                                    type="checkbox"
                                    checked={pinnedOnly}
                                    onChange={(event) => setPinnedOnly(event.target.checked)}
                                />
                            </label>
                            <div className="button-row">
                                <Button
                                    type="button"
                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                    onClick={() => void loadConversations()}
                                >
                                    Tải lại danh sách
                                </Button>
                                <Button
                                    type="button"
                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                    disabled={
                                        conversationStatus === "loading"
                                        || conversations.length === 0
                                        || syncStatus === "loading"
                                    }
                                    onClick={() => void handleResolveThreadIdentities()}
                                >
                                    Cập nhật tên hội thoại
                                </Button>
                                <Button
                                    type="button"
                                    variant="primary"
                                    disabled={syncUnavailable || syncStatus === "loading"}
                                    onClick={() => void handleSyncRecent()}
                                >
                                    Đồng bộ gần đây
                                </Button>
                            </div>
                            {syncUnavailable ? (
                                <div className="account-state">
                                    Chọn tài khoản active, hoặc chuyển sang tất cả tài khoản khi có account active.
                                </div>
                            ) : null}
                            {syncStatus === "loading" ? <div className="account-state">Đang đồng bộ gần đây...</div> : null}
                            {syncQueue ? <div className="account-state">{syncQueueText(syncQueue)}</div> : null}
                            {syncMessage ? (
                                <div className={syncStatus === "error" ? "validation-danger" : "validation-success"}>
                                    {syncMessage}
                                </div>
                            ) : null}
                        </div>
                    </Panel>
                    <Panel
                        title="Diagnostics đồng bộ"
                        description="Kiểm tra stats, sync-runs và raw messages của tài khoản đang chọn."
                    >
                        <div className="form-stack">
                            <label>
                                Diagnostics search
                                <input
                                    value={diagnosticsSearch}
                                    placeholder="Nội dung, sender hoặc thread"
                                    onChange={(event) => setDiagnosticsSearch(event.target.value)}
                                />
                            </label>
                            <label>
                                Diagnostics thread ID
                                <input
                                    value={diagnosticsThreadId}
                                    placeholder="threadId chính xác"
                                    onChange={(event) => setDiagnosticsThreadId(event.target.value)}
                                />
                            </label>
                            <label>
                                Diagnostics thread type
                                <select
                                    value={diagnosticsThreadType}
                                    onChange={(event) => setDiagnosticsThreadType(event.target.value as ThreadTypeFilter)}
                                >
                                    <option value="all">Tất cả</option>
                                    <option value="user">Cá nhân</option>
                                    <option value="group">Nhóm</option>
                                </select>
                            </label>
                            <label>
                                Diagnostics direction
                                <select
                                    value={diagnosticsDirection}
                                    onChange={(event) => setDiagnosticsDirection(event.target.value as MessageDirectionFilter)}
                                >
                                    <option value="all">Tất cả</option>
                                    <option value="inbound">Tin đến</option>
                                    <option value="outbound">Đã gửi</option>
                                </select>
                            </label>
                            <label>
                                Diagnostics include hidden
                                <input
                                    type="checkbox"
                                    checked={diagnosticsIncludeHidden}
                                    onChange={(event) => setDiagnosticsIncludeHidden(event.target.checked)}
                                />
                            </label>
                            <div className="message-full-sync-panel" aria-label="Đồng bộ đầy đủ tin nhắn">
                                <div className="message-full-sync-grid">
                                    <label>
                                        Chế độ đồng bộ
                                        <select
                                            value={fullSyncMode}
                                            disabled={fullSyncStatus === "loading"}
                                            onChange={(event) => {
                                                setFullSyncMode(event.target.value as MessageSyncMode);
                                                setFullSyncConfirmOpen(false);
                                            }}
                                        >
                                            <option value="groups">Tất cả nhóm đã biết</option>
                                            <option value="thread">Một hội thoại</option>
                                            <option value="known_threads">Nhóm đã từng lưu</option>
                                        </select>
                                    </label>
                                    <label>
                                        Loại hội thoại sync
                                        <select
                                            value={fullSyncThreadType}
                                            disabled={fullSyncStatus === "loading" || fullSyncMode !== "thread"}
                                            onChange={(event) => {
                                                setFullSyncThreadType(event.target.value as MessageThreadType);
                                                setFullSyncConfirmOpen(false);
                                            }}
                                        >
                                            <option value="group">Nhóm</option>
                                            <option value="user">Cá nhân</option>
                                        </select>
                                    </label>
                                    <label>
                                        Thread ID sync
                                        <input
                                            value={fullSyncThreadId}
                                            disabled={fullSyncStatus === "loading" || fullSyncMode !== "thread"}
                                            placeholder="groupId / userId"
                                            onChange={(event) => {
                                                setFullSyncThreadId(event.target.value);
                                                setFullSyncConfirmOpen(false);
                                            }}
                                        />
                                    </label>
                                    <label>
                                        Tin mỗi thread
                                        <input
                                            type="number"
                                            min={1}
                                            max={500}
                                            value={fullSyncLimitPerThread}
                                            disabled={fullSyncStatus === "loading"}
                                            onChange={(event) => {
                                                setFullSyncLimitPerThread(Number(event.target.value) || 50);
                                                setFullSyncConfirmOpen(false);
                                            }}
                                        />
                                    </label>
                                    <label>
                                        Số thread tối đa
                                        <input
                                            type="number"
                                            min={1}
                                            max={200}
                                            value={fullSyncMaxThreads}
                                            disabled={fullSyncStatus === "loading"}
                                            onChange={(event) => {
                                                setFullSyncMaxThreads(Number(event.target.value) || 25);
                                                setFullSyncConfirmOpen(false);
                                            }}
                                        />
                                    </label>
                                </div>
                                {fullSyncConfirmOpen ? (
                                    <div className="message-full-sync-confirm" role="group" aria-label="Xác nhận đồng bộ đầy đủ">
                                        <strong>Chuẩn bị đồng bộ đầy đủ cho {selectedAccountId}.</strong>
                                        <p>
                                            Chế độ {fullSyncMode}; tối đa {fullSyncMaxThreads} thread, {fullSyncLimitPerThread} tin mỗi thread.
                                        </p>
                                        <div className="button-row">
                                            <Button
                                                type="button"
                                                variant="danger"
                                                disabled={fullSyncStatus === "loading"}
                                                onClick={() => void handleFullSync()}
                                            >
                                                Xác nhận đồng bộ
                                            </Button>
                                            <Button
                                                type="button"
                                                disabled={fullSyncStatus === "loading"}
                                                onClick={() => setFullSyncConfirmOpen(false)}
                                            >
                                                Hủy
                                            </Button>
                                        </div>
                                    </div>
                                ) : null}
                                {fullSyncMessage ? (
                                    <div className={fullSyncStatus === "error" ? "validation-danger" : "validation-success"}>
                                        {fullSyncMessage}
                                    </div>
                                ) : null}
                            </div>
                            <div className="button-row">
                                <Button
                                    type="button"
                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                    disabled={!selectedAccountId || diagnosticsStatus === "loading" || fullSyncStatus === "loading"}
                                    onClick={() => void loadDiagnostics()}
                                >
                                    Tải diagnostics
                                </Button>
                                <Button
                                    type="button"
                                    variant="danger"
                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                    disabled={fullSyncUnavailable}
                                    onClick={openFullSyncConfirm}
                                >
                                    Đồng bộ đầy đủ
                                </Button>
                            </div>
                            {diagnosticsMessage ? (
                                <div className={diagnosticsStatus === "error" ? "validation-danger" : "validation-success"}>
                                    {diagnosticsMessage}
                                </div>
                            ) : null}
                            {diagnosticsStats ? (
                                <div className="message-diagnostics-metrics" aria-label="Message diagnostics stats">
                                    <Badge tone="info">{diagnosticsStats.total} total</Badge>
                                    <Badge tone="success">{diagnosticsStats.visible} visible</Badge>
                                    <Badge tone="warning">{diagnosticsStats.hidden} hidden</Badge>
                                    <Badge tone="info">{diagnosticsStats.threads} threads</Badge>
                                    <Badge tone="info">{diagnosticsStats.inbound} inbound</Badge>
                                    <Badge tone="info">{diagnosticsStats.outbound} outbound</Badge>
                                </div>
                            ) : null}
                            {diagnosticsRuns.length ? (
                                <ol className="message-timeline" aria-label="Diagnostics sync runs">
                                    {diagnosticsRuns.slice(0, 5).map((run) => (
                                        <li key={run.sync_id}>
                                            <article className="message-event">
                                                <div className="message-diagnostics-heading">
                                                    <strong>{run.sync_id}</strong>
                                                    <Badge tone={syncRunStatusTone(run.status)}>{run.status}</Badge>
                                                </div>
                                                <p>
                                                    {run.mode} · fetched {run.fetched} · mới {run.inserted} · cập nhật{" "}
                                                    {run.updated}
                                                </p>
                                                <time>{formatTime(run.started_at)}</time>
                                            </article>
                                        </li>
                                    ))}
                                </ol>
                            ) : diagnosticsStatus === "success" ? (
                                <div className="account-state">Chưa có sync-runs cho tài khoản này.</div>
                            ) : null}
                            {diagnosticsList ? (
                                <div className="message-diagnostics-list">
                                    <div className="account-state">{diagnosticsList.total} raw messages trong bộ lọc.</div>
                                    <ol className="message-timeline" aria-label="Diagnostics raw messages">
                                        {diagnosticsList.items.slice(0, 10).map((message) => (
                                            <li key={message.message_id}>
                                                <article className="message-event">
                                                    <div className="message-diagnostics-heading">
                                                        <strong>{senderLabel(message)}</strong>
                                                        <span className="message-diagnostics-badges">
                                                            {message.pinned ? <Badge tone="warning">Đã ghim</Badge> : null}
                                                            {message.hidden ? <Badge tone="neutral">Đã ẩn</Badge> : null}
                                                        </span>
                                                    </div>
                                                    <p>{messageText(message)}</p>
                                                    <time>
                                                        {message.thread_id} · {threadTypeLabel(message.thread_type)} ·{" "}
                                                        {directionLabel(message.direction)}
                                                    </time>
                                                    <label className="message-raw-note">
                                                        Ghi chú raw message {message.message_id}
                                                        <textarea
                                                            rows={2}
                                                            value={rawMessageNotes[message.message_id] ?? message.note ?? ""}
                                                            onChange={(event) =>
                                                                setRawMessageNotes((current) => ({
                                                                    ...current,
                                                                    [message.message_id]: event.target.value,
                                                                }))
                                                            }
                                                        />
                                                    </label>
                                                    <div className="button-row message-raw-actions">
                                                        <Button
                                                            type="button"
                                                            aria-label={`Lọc thread raw message ${message.thread_id}`}
                                                            icon={<Filter size={16} aria-hidden="true" />}
                                                            onClick={() => filterDiagnosticsByThread(message.thread_id)}
                                                        >
                                                            Lọc thread
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            icon={<Pin size={16} aria-hidden="true" />}
                                                            onClick={() =>
                                                                void updateRawMessage(message, { pinned: !message.pinned })
                                                            }
                                                        >
                                                            {message.pinned ? "Bỏ ghim raw message" : "Ghim raw message"}
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            icon={<Save size={16} aria-hidden="true" />}
                                                            onClick={() =>
                                                                void updateRawMessage(message, {
                                                                    note:
                                                                        rawMessageNotes[message.message_id]?.trim() ||
                                                                        undefined,
                                                                })
                                                            }
                                                        >
                                                            Lưu ghi chú raw message
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="danger"
                                                            icon={<EyeOff size={16} aria-hidden="true" />}
                                                            onClick={() => void hideRawMessage(message)}
                                                        >
                                                            Ẩn raw message
                                                        </Button>
                                                    </div>
                                                </article>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            ) : null}
                        </div>
                    </Panel>
                </section>
            </section>
        </div>
    );
}
