import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bell, GitBranch, PlugZap, Radio, RefreshCcw, Save, Square, Trash2 } from "lucide-react";
import { Badge, Button, Panel } from "../../shared/ui";
import { useAccountContext } from "../accounts/AccountContext";
import {
    getZaloCrmConfig,
    listConversationEvents,
    listCustomerStageHistory,
    listPhase1Notifications,
    saveListenerEventToPhase1,
    sendTestPhase1Notification,
    syncListenerEventToCrm,
    updateCustomerStage,
    type CustomerStage,
    type CustomerStageHistory,
    type Phase1ConversationEvent,
    type Phase1Notification,
    type Phase1NotificationType,
    type Phase1ListenerEventPayload,
    type ZaloCrmConfig,
} from "./eventsApi";
import {
    LISTENER_EVENT_TYPES,
    type ListenerConnectionState,
    type ListenerEventType,
    type ListenerLogEntry,
} from "./eventsTypes";

const EVENT_LABELS: Record<ListenerEventType, string> = {
    ready: "Ready",
    ping: "Ping",
    message: "Message",
    reaction: "Reaction",
    undo: "Undo",
    typing: "Typing",
    group_event: "Group event",
    friend_event: "Friend event",
    seen_messages: "Seen messages",
    delivered_messages: "Delivered messages",
    upload_attachment: "Upload attachment",
    old_messages: "Old messages",
    old_reactions: "Old reactions",
    connected: "Connected",
    disconnected: "Disconnected",
    error: "Error",
};

const DEFAULT_ENABLED_TYPES = LISTENER_EVENT_TYPES.filter((type) => type !== "ping");
const SYSTEM_EVENT_TYPES = new Set<ListenerEventType>(["connected", "disconnected", "error", "ping", "ready"]);
const PHASE1_NOTIFICATION_TYPES: Phase1NotificationType[] = [
    "new_inbox",
    "sla_overdue",
    "account_risk",
    "queue_failed",
];
const CUSTOMER_STAGES: CustomerStage[] = [
    "new_lead",
    "engaged",
    "sales_ready",
    "ordered",
    "paid",
    "cskh",
    "repeat",
    "lost",
    "opt_out",
];

type SavedPhase1Event = { event_id: string; account_id: string };
type EventSaveStatus = { status: "loading" | "success" | "error"; message: string; savedEvent?: SavedPhase1Event };
type EventCrmStatus = { status: "loading" | "success" | "error"; message: string };
type CrmConfigStatus = { status: "idle" | "loading" | "success" | "error"; message: string };
type Phase1OpsStatus = { status: "idle" | "loading" | "success" | "error"; message: string };

function connectionLabel(state: ListenerConnectionState) {
    if (state === "connecting") return "Connecting";
    if (state === "connected") return "Connected";
    if (state === "error") return "Error";
    return "Disconnected";
}

function connectionTone(state: ListenerConnectionState) {
    if (state === "connected") return "success";
    if (state === "connecting") return "info";
    if (state === "error") return "danger";
    return "neutral";
}

function crmReadinessTone(config?: ZaloCrmConfig) {
    if (config?.base_url_configured) return "success";
    if (config?.mock_allowed) return "warning";
    return "danger";
}

function crmReadinessLabel(config?: ZaloCrmConfig) {
    if (config?.base_url_configured) return "Ready";
    if (config?.mock_allowed) return "Mock mode";
    return "Needs config";
}

function formatTimeoutMs(value?: number) {
    if (!Number.isFinite(value)) return "Not reported";
    return `${new Intl.NumberFormat("en-US").format(value ?? 0)}ms`;
}

function formatDateTime(value?: string) {
    if (!value) return "Chưa có";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString("vi-VN");
}

function notificationTone(notification: Phase1Notification) {
    if (notification.status === "failed" || notification.type === "queue_failed" || notification.type === "account_risk") {
        return "danger";
    }
    if (notification.type === "sla_overdue") return "warning";
    return "neutral";
}

function conversationEventTone(event: Phase1ConversationEvent) {
    return event.direction === "inbound" ? "success" : "info";
}

function conversationEventMeta(event: Phase1ConversationEvent) {
    return `${event.account_id} · ${event.thread_id} · ${event.thread_type}`;
}

function conversationEventSource(event: Phase1ConversationEvent) {
    return [event.campaign_id, event.source_id].filter(Boolean).join(" · ") || "Không có campaign/source";
}

function safeHttpUrl(value?: string) {
    if (!value) return undefined;
    try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:" ? value : undefined;
    } catch {
        return undefined;
    }
}

function parsePayload(rawData: string) {
    if (!rawData) return undefined;
    try {
        return JSON.parse(rawData) as unknown;
    } catch {
        return rawData;
    }
}

function stringifyPayload(payload: unknown) {
    if (payload === undefined) return "(empty payload)";
    if (typeof payload === "string") return payload;
    try {
        return JSON.stringify(payload, null, 2);
    } catch {
        return String(payload);
    }
}

function summarizePayload(payload: unknown) {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return typeof payload === "string" && payload ? "Text payload" : "Raw listener payload";
    }

    const record = payload as Record<string, unknown>;
    const threadId = record.groupId ?? record.threadId ?? record.uidFrom ?? record.senderId;
    const keys = Object.keys(record);
    if (threadId) return `Thread ${String(threadId)} · ${keys.length} field${keys.length === 1 ? "" : "s"}`;
    return `${keys.length} field${keys.length === 1 ? "" : "s"} captured`;
}

function extractMessage(payload: unknown, fallback: string) {
    if (payload && typeof payload === "object" && !Array.isArray(payload)) {
        const message = (payload as Record<string, unknown>).message;
        if (typeof message === "string" && message.trim()) return message.trim();
    }
    return fallback;
}

function eventId(type: ListenerEventType) {
    return `${type}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function payloadRecord(payload: unknown): Record<string, unknown> {
    if (payload && typeof payload === "object" && !Array.isArray(payload)) return payload as Record<string, unknown>;
    return { message_text: String(payload ?? "") };
}

function firstText(record: Record<string, unknown>, keys: string[]): string | undefined {
    for (const key of keys) {
        const value = record[key];
        if (typeof value === "string" && value.trim()) return value.trim();
        if (typeof value === "number" && Number.isFinite(value)) return String(value);
    }
    return undefined;
}

function normalizeListenerEventForPhase1({
    event,
    selectedAccountId,
}: {
    event: ListenerLogEntry;
    selectedAccountId?: string;
}): Phase1ListenerEventPayload {
    const record = payloadRecord(event.payload);
    const accountId = firstText(record, ["account_id", "accountId"]) ?? selectedAccountId ?? "unknown";
    const threadId =
        firstText(record, ["thread_id", "threadId", "group_id", "groupId", "grid", "gridId", "uidFrom", "senderId", "fromId"]) ??
        "unknown";
    const eventIdValue = firstText(record, ["event_id", "eventId", "msgId", "msg_id"]);
    const messageText = firstText(record, ["message_text", "messageText", "text", "message", "msg", "content"]);
    const explicitThreadType = firstText(record, ["thread_type", "threadType"]);
    const threadType =
        explicitThreadType === "group" || record.group_id || record.groupId || record.grid ? "group" : "user";

    return {
        ...record,
        event_id: eventIdValue,
        event_type: event.type,
        account_id: accountId,
        thread_id: threadId,
        thread_type: threadType,
        direction: record.direction === "outbound" ? "outbound" : "inbound",
        message_text: messageText,
    };
}

export function EventsPage() {
    const { selectedAccount } = useAccountContext();
    const sourceRef = useRef<EventSource | undefined>(undefined);
    const [connectedAccountId, setConnectedAccountId] = useState<string | undefined>();
    const [connectionState, setConnectionState] = useState<ListenerConnectionState>("disconnected");
    const [statusMessage, setStatusMessage] = useState(
        "Listener idle. Use Connect when you want to inspect live traffic.",
    );
    const [events, setEvents] = useState<ListenerLogEntry[]>([]);
    const [eventSaveStatuses, setEventSaveStatuses] = useState<Record<string, EventSaveStatus>>({});
    const [eventCrmStatuses, setEventCrmStatuses] = useState<Record<string, EventCrmStatus>>({});
    const [crmConfig, setCrmConfig] = useState<ZaloCrmConfig | undefined>();
    const [crmConfigStatus, setCrmConfigStatus] = useState<CrmConfigStatus>({
        status: "idle",
        message: "ZaloCRM config not loaded.",
    });
    const [manualCrmEventId, setManualCrmEventId] = useState("");
    const [manualCrmAccountId, setManualCrmAccountId] = useState("");
    const [manualCrmStatus, setManualCrmStatus] = useState<EventCrmStatus | undefined>();
    const [enabledTypes, setEnabledTypes] = useState<Set<ListenerEventType>>(() => new Set(DEFAULT_ENABLED_TYPES));
    const [notifications, setNotifications] = useState<Phase1Notification[]>([]);
    const [stageHistory, setStageHistory] = useState<CustomerStageHistory[]>([]);
    const [conversationEvents, setConversationEvents] = useState<Phase1ConversationEvent[]>([]);
    const [conversationEventCrmStatuses, setConversationEventCrmStatuses] = useState<Record<string, EventCrmStatus>>({});
    const [phase1OpsStatus, setPhase1OpsStatus] = useState<Phase1OpsStatus>({
        status: "idle",
        message: "Phase 1 CRM ops not loaded.",
    });
    const [notificationType, setNotificationType] = useState<Phase1NotificationType>("new_inbox");
    const [notificationAccountId, setNotificationAccountId] = useState("");
    const [notificationThreadId, setNotificationThreadId] = useState("");
    const [notificationOwner, setNotificationOwner] = useState("");
    const [notificationMessage, setNotificationMessage] = useState("");
    const [stageCustomerId, setStageCustomerId] = useState("");
    const [stageDraft, setStageDraft] = useState<CustomerStage>("engaged");
    const [stageReason, setStageReason] = useState("");
    const [stageOperator, setStageOperator] = useState("");
    const [stageStrict, setStageStrict] = useState(false);

    const visibleEvents = useMemo(
        () => events.filter((event) => enabledTypes.has(event.type)),
        [enabledTypes, events],
    );
    const connected = connectionState === "connected" || connectionState === "connecting";
    const accountLabel = selectedAccount?.displayName || selectedAccount?.accountId || "No account selected";

    const disconnectListener = useCallback((message = "Listener stopped.") => {
        sourceRef.current?.close();
        sourceRef.current = undefined;
        setConnectedAccountId(undefined);
        setConnectionState("disconnected");
        setStatusMessage(message);
    }, []);

    useEffect(() => {
        return () => {
            sourceRef.current?.close();
        };
    }, []);

    useEffect(() => {
        if (!sourceRef.current || !connectedAccountId || connectedAccountId === selectedAccount?.accountId) return;
        disconnectListener("Account changed. Listener stopped.");
    }, [connectedAccountId, disconnectListener, selectedAccount?.accountId]);

    useEffect(() => {
        setManualCrmAccountId(selectedAccount?.accountId ?? "");
        setNotificationAccountId((current) => current || selectedAccount?.accountId || "");
    }, [selectedAccount?.accountId]);

    async function loadCrmConfig() {
        setCrmConfigStatus({ status: "loading", message: "Loading ZaloCRM config..." });
        try {
            const nextConfig = await getZaloCrmConfig();
            setCrmConfig(nextConfig);
            setCrmConfigStatus({
                status: "success",
                message: nextConfig.base_url_configured
                    ? "ZaloCRM endpoint is configured."
                    : nextConfig.mock_allowed
                      ? "ZaloCRM mock sync is enabled."
                      : "ZaloCRM endpoint is not configured.",
            });
        } catch (error) {
            setCrmConfig(undefined);
            setCrmConfigStatus({
                status: "error",
                message: error instanceof Error ? error.message : String(error),
            });
        }
    }

    useEffect(() => {
        void loadCrmConfig();
    }, []);

    async function loadPhase1Ops(successMessage?: string) {
        setPhase1OpsStatus({ status: "loading", message: "Đang tải thông báo và lịch sử stage..." });
        try {
            const [nextNotifications, nextStageHistory, nextConversationEvents] = await Promise.all([
                listPhase1Notifications(),
                listCustomerStageHistory(),
                listConversationEvents(),
            ]);
            setNotifications(nextNotifications);
            setStageHistory(nextStageHistory);
            setConversationEvents(nextConversationEvents);
            setPhase1OpsStatus({
                status: "success",
                message:
                    successMessage ??
                    `Đã tải ${nextNotifications.length} notification, ${nextStageHistory.length} stage event, ${nextConversationEvents.length} saved event.`,
            });
        } catch (error) {
            setPhase1OpsStatus({ status: "error", message: error instanceof Error ? error.message : String(error) });
            setConversationEvents([]);
        }
    }

    useEffect(() => {
        void loadPhase1Ops();
    }, []);

    function recordEvent(type: ListenerEventType, event: Event) {
        const rawData = "data" in event ? String((event as MessageEvent).data ?? "") : "";
        const payload = parsePayload(rawData);
        const entry: ListenerLogEntry = {
            id: eventId(type),
            type,
            receivedAt: new Date().toISOString(),
            payload,
        };

        setEvents((current) => [entry, ...current].slice(0, 100));

        if (type === "ready" || type === "connected") {
            setConnectionState("connected");
            setStatusMessage(type === "ready" ? "Ready event received." : extractMessage(payload, "Listener connected."));
        } else if (type === "disconnected") {
            setConnectionState("disconnected");
            setStatusMessage(extractMessage(payload, "Listener disconnected by server."));
        } else if (type === "error") {
            setConnectionState("error");
            setStatusMessage(extractMessage(payload, "Listener reported an error."));
        } else if (type !== "ping") {
            setStatusMessage(`${EVENT_LABELS[type]} received.`);
        }
    }

    function connectListener() {
        if (!selectedAccount) {
            setConnectionState("error");
            setStatusMessage("Select an active account before connecting the listener.");
            return;
        }
        if (typeof EventSource === "undefined") {
            setConnectionState("error");
            setStatusMessage("This browser does not support EventSource.");
            return;
        }

        sourceRef.current?.close();
        const source = new EventSource(`/api/${encodeURIComponent(selectedAccount.accountId)}/listen`);
        sourceRef.current = source;
        setConnectedAccountId(selectedAccount.accountId);
        setConnectionState("connecting");
        setStatusMessage("Opening listener stream.");

        for (const type of LISTENER_EVENT_TYPES) {
            source.addEventListener(type, (event) => recordEvent(type, event));
        }

        source.onerror = () => {
            setConnectionState("error");
            setStatusMessage("Listener connection error. Check Account Operations, then reconnect.");
        };
    }

    function toggleEventType(type: ListenerEventType) {
        setEnabledTypes((current) => {
            const next = new Set(current);
            if (next.has(type)) next.delete(type);
            else next.add(type);
            return next;
        });
    }

    async function saveEventToPhase1(event: ListenerLogEntry) {
        setEventSaveStatuses((current) => ({
            ...current,
            [event.id]: { status: "loading", message: "Đang lưu Phase 1..." },
        }));

        try {
            const payload = normalizeListenerEventForPhase1({
                event,
                selectedAccountId: selectedAccount?.accountId,
            });
            const result = await saveListenerEventToPhase1(payload);
            const savedId = result.event?.event_id ?? "unknown";
            const savedEvent =
                result.event?.event_id && result.event?.account_id
                    ? { event_id: result.event.event_id, account_id: result.event.account_id }
                    : undefined;
            setEventSaveStatuses((current) => ({
                ...current,
                [event.id]: { status: "success", message: `Đã lưu Phase 1: ${savedId}`, savedEvent },
            }));
        } catch (error) {
            setEventSaveStatuses((current) => ({
                ...current,
                [event.id]: { status: "error", message: error instanceof Error ? error.message : String(error) },
            }));
        }
    }

    async function syncEventToCrm(event: ListenerLogEntry) {
        const savedEvent = eventSaveStatuses[event.id]?.savedEvent;
        if (!savedEvent) {
            setEventCrmStatuses((current) => ({
                ...current,
                [event.id]: { status: "error", message: "Lưu Phase 1 trước khi đồng bộ CRM." },
            }));
            return;
        }

        setEventCrmStatuses((current) => ({
            ...current,
            [event.id]: { status: "loading", message: "Đang đồng bộ CRM..." },
        }));

        try {
            await syncListenerEventToCrm(savedEvent);
            setEventCrmStatuses((current) => ({
                ...current,
                [event.id]: { status: "success", message: `Đã đồng bộ CRM: ${savedEvent.event_id}` },
            }));
        } catch (error) {
            setEventCrmStatuses((current) => ({
                ...current,
                [event.id]: { status: "error", message: error instanceof Error ? error.message : String(error) },
            }));
        }
    }

    async function syncSavedConversationEventToCrm(event: Phase1ConversationEvent) {
        setConversationEventCrmStatuses((current) => ({
            ...current,
            [event.event_id]: { status: "loading", message: "Đang đồng bộ CRM event đã lưu..." },
        }));

        try {
            await syncListenerEventToCrm({ event_id: event.event_id, account_id: event.account_id });
            setConversationEventCrmStatuses((current) => ({
                ...current,
                [event.event_id]: {
                    status: "success",
                    message: `Đã đồng bộ CRM event đã lưu: ${event.event_id}`,
                },
            }));
        } catch (error) {
            setConversationEventCrmStatuses((current) => ({
                ...current,
                [event.event_id]: {
                    status: "error",
                    message: error instanceof Error ? error.message : String(error),
                },
            }));
        }
    }

    async function syncManualCrmEvent() {
        const eventId = manualCrmEventId.trim();
        const accountId = manualCrmAccountId.trim();
        if (!eventId || !accountId) {
            setManualCrmStatus({ status: "error", message: "Nhập event ID và account ID trước khi đồng bộ CRM." });
            return;
        }

        setManualCrmStatus({ status: "loading", message: "Đang đồng bộ CRM thủ công..." });
        try {
            await syncListenerEventToCrm({ event_id: eventId, account_id: accountId });
            setManualCrmStatus({ status: "success", message: `Đã đồng bộ CRM thủ công: ${eventId}` });
        } catch (error) {
            setManualCrmStatus({ status: "error", message: error instanceof Error ? error.message : String(error) });
        }
    }

    async function createTestNotification() {
        setPhase1OpsStatus({ status: "loading", message: "Đang tạo notification test..." });
        try {
            const notification = await sendTestPhase1Notification({
                type: notificationType,
                account_id: notificationAccountId.trim() || undefined,
                thread_id: notificationThreadId.trim() || undefined,
                owner: notificationOwner.trim() || undefined,
                message: notificationMessage.trim() || undefined,
            });
            setNotifications((current) => [notification, ...current.filter((item) => item.notification_id !== notification.notification_id)]);
            setPhase1OpsStatus({ status: "success", message: `Đã tạo notification ${notification.notification_id}.` });
        } catch (error) {
            setPhase1OpsStatus({ status: "error", message: error instanceof Error ? error.message : String(error) });
        }
    }

    async function saveCustomerStage() {
        const customerId = stageCustomerId.trim();
        if (!customerId) {
            setPhase1OpsStatus({ status: "error", message: "Nhập Customer ID trước khi cập nhật giai đoạn." });
            return;
        }

        setPhase1OpsStatus({ status: "loading", message: "Đang cập nhật giai đoạn khách..." });
        try {
            const result = await updateCustomerStage(customerId, {
                stage: stageDraft,
                reason: stageReason.trim() || undefined,
                operator: stageOperator.trim() || undefined,
                strict: stageStrict,
            });
            setStageHistory((current) => [
                result.history,
                ...current.filter((item) => item.history_id !== result.history.history_id),
            ]);
            setPhase1OpsStatus({
                status: "success",
                message: `Đã cập nhật giai đoạn ${result.history.customer_id} thành ${result.history.new_stage}.`,
            });
        } catch (error) {
            setPhase1OpsStatus({ status: "error", message: error instanceof Error ? error.message : String(error) });
        }
    }

    return (
        <div className="events-page">
            <header className="campaign-hero events-hero">
                <p className="eyebrow">Live listener</p>
                <h1>Events Monitor</h1>
                <p>Inspect the selected account stream, filter noisy event types, and keep raw payloads visible.</p>
            </header>

            <section className="events-status-grid" aria-label="Listener status summary">
                <div className="metric-card">
                    <span>Connection</span>
                    <strong>{connectionLabel(connectionState)}</strong>
                    <Badge tone={connectionTone(connectionState)}>{connectionLabel(connectionState)}</Badge>
                </div>
                <div className="metric-card">
                    <span>Selected account</span>
                    <strong>{accountLabel}</strong>
                    <small>{selectedAccount?.accountId ?? "Waiting for accounts"}</small>
                </div>
                <div className="metric-card">
                    <span>Captured events</span>
                    <strong>{events.length}</strong>
                    <small>{visibleEvents.length} visible with current filters</small>
                </div>
            </section>

            <section className="events-layout">
                <Panel
                    title="Listener control"
                    description={statusMessage}
                    actions={<Badge tone={connectionTone(connectionState)}>{connectionLabel(connectionState)}</Badge>}
                >
                    <div className="form-stack">
                        <div className="events-account-card">
                            <Radio size={18} aria-hidden="true" />
                            <div>
                                <span>Streaming account</span>
                                <strong>{accountLabel}</strong>
                            </div>
                        </div>
                        <div className="button-row events-actions">
                            <Button
                                variant="primary"
                                icon={<PlugZap size={16} />}
                                onClick={connectListener}
                                disabled={!selectedAccount || connected}
                            >
                                Connect listener
                            </Button>
                            <Button icon={<Square size={16} />} onClick={() => disconnectListener()} disabled={!sourceRef.current}>
                                Disconnect
                            </Button>
                            <Button variant="ghost" icon={<Trash2 size={16} />} onClick={() => setEvents([])}>
                                Clear log
                            </Button>
                        </div>
                        <div className="events-filter-grid" aria-label="Event filters">
                            {LISTENER_EVENT_TYPES.map((type) => (
                                <label key={type} className="events-filter-item">
                                    <input
                                        type="checkbox"
                                        checked={enabledTypes.has(type)}
                                        onChange={() => toggleEventType(type)}
                                    />
                                    <span>{EVENT_LABELS[type]}</span>
                                </label>
                            ))}
                        </div>
                        <div className="events-manual-crm-card">
                            <div>
                                <strong>Đồng bộ CRM thủ công</strong>
                                <span>Dùng event ID đã lưu trong Phase 1 khi không có event trong live log.</span>
                            </div>
                            <div className="events-manual-crm-grid">
                                <label>
                                    Event ID CRM
                                    <input
                                        value={manualCrmEventId}
                                        onChange={(event) => setManualCrmEventId(event.target.value)}
                                        placeholder="evt_xxx"
                                    />
                                </label>
                                <label>
                                    Account ID CRM
                                    <input
                                        value={manualCrmAccountId}
                                        onChange={(event) => setManualCrmAccountId(event.target.value)}
                                        placeholder={selectedAccount?.accountId ?? "bot1"}
                                    />
                                </label>
                            </div>
                            <Button
                                variant="primary"
                                icon={<RefreshCcw size={16} aria-hidden="true" />}
                                disabled={
                                    manualCrmStatus?.status === "loading" ||
                                    !manualCrmEventId.trim() ||
                                    !manualCrmAccountId.trim()
                                }
                                onClick={() => void syncManualCrmEvent()}
                            >
                                {manualCrmStatus?.status === "loading" ? "Đang đồng bộ CRM" : "Đồng bộ CRM thủ công"}
                            </Button>
                            {manualCrmStatus ? (
                                <span
                                    className={
                                        manualCrmStatus.status === "error" ? "validation-danger" : "validation-success"
                                    }
                                >
                                    {manualCrmStatus.message}
                                </span>
                            ) : null}
                        </div>
                        <div className="events-crm-readiness-card">
                            <div className="events-crm-readiness-header">
                                <div>
                                    <strong>ZaloCRM readiness</strong>
                                    <span>{crmConfigStatus.message}</span>
                                </div>
                                <Badge tone={crmConfigStatus.status === "error" ? "danger" : crmReadinessTone(crmConfig)}>
                                    {crmConfigStatus.status === "loading" ? "Loading" : crmReadinessLabel(crmConfig)}
                                </Badge>
                            </div>
                            <dl className="events-crm-readiness-grid">
                                <div>
                                    <dt>Base URL</dt>
                                    <dd>{crmConfig?.base_url_configured ? "Base URL configured" : "Base URL missing"}</dd>
                                </div>
                                <div>
                                    <dt>Sync path</dt>
                                    <dd>{crmConfig?.sync_path || "/api/zca-js/conversations/sync"}</dd>
                                </div>
                                <div>
                                    <dt>Mock mode</dt>
                                    <dd>{crmConfig?.mock_allowed ? "Mock sync allowed" : "Mock sync disabled"}</dd>
                                </div>
                                <div>
                                    <dt>Auth headers</dt>
                                    <dd>
                                        {[
                                            crmConfig?.has_secret ? "Secret configured" : "Secret missing",
                                            crmConfig?.has_org_id ? "Org ID configured" : "Org ID missing",
                                            crmConfig?.has_api_key ? "API key configured" : "API key missing",
                                        ].join(" · ")}
                                    </dd>
                                </div>
                                <div>
                                    <dt>Timeout</dt>
                                    <dd>{formatTimeoutMs(crmConfig?.timeout_ms)}</dd>
                                </div>
                            </dl>
                            <Button
                                icon={<RefreshCcw size={16} aria-hidden="true" />}
                                onClick={() => void loadCrmConfig()}
                                disabled={crmConfigStatus.status === "loading"}
                            >
                                Refresh CRM readiness
                            </Button>
                        </div>
                    </div>
                </Panel>

                <Panel title="Live event log" description="Newest events stay at the top. Payloads are capped to 100 entries.">
                    <div className="events-log-scroll" aria-label="Listener event log">
                        {visibleEvents.length ? (
                            visibleEvents.map((event) => {
                                const saveStatus = eventSaveStatuses[event.id];
                                const crmStatus = eventCrmStatuses[event.id];
                                const crmDisabled =
                                    !saveStatus?.savedEvent ||
                                    saveStatus.status === "loading" ||
                                    crmStatus?.status === "loading";

                                return (
                                    <article key={event.id} className={`events-event-card events-event-${event.type}`}>
                                        <header>
                                            <span className="events-event-type">{event.type}</span>
                                            <time dateTime={event.receivedAt}>
                                                {new Date(event.receivedAt).toLocaleTimeString("vi-VN")}
                                            </time>
                                        </header>
                                        <p>{summarizePayload(event.payload)}</p>
                                        <pre>{stringifyPayload(event.payload)}</pre>
                                        {!SYSTEM_EVENT_TYPES.has(event.type) ? (
                                            <div className="events-event-actions">
                                                <Button
                                                    icon={<Save size={16} aria-hidden="true" />}
                                                    disabled={saveStatus?.status === "loading"}
                                                    onClick={() => void saveEventToPhase1(event)}
                                                    aria-label={`Lưu Phase 1 ${event.type}`}
                                                >
                                                    {saveStatus?.status === "loading" ? "Đang lưu" : "Lưu Phase 1"}
                                                </Button>
                                                <Button
                                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                                    disabled={crmDisabled}
                                                    onClick={() => void syncEventToCrm(event)}
                                                    aria-label={`Đồng bộ CRM ${event.type}`}
                                                >
                                                    {crmStatus?.status === "loading" ? "Đang sync CRM" : "Đồng bộ CRM"}
                                                </Button>
                                                {saveStatus ? (
                                                    <span
                                                        className={
                                                            saveStatus.status === "error"
                                                                ? "validation-danger"
                                                                : "validation-success"
                                                        }
                                                    >
                                                        {saveStatus.message}
                                                    </span>
                                                ) : null}
                                                {crmStatus ? (
                                                    <span
                                                        className={
                                                            crmStatus.status === "error"
                                                                ? "validation-danger"
                                                                : "validation-success"
                                                        }
                                                    >
                                                        {crmStatus.message}
                                                    </span>
                                                ) : null}
                                            </div>
                                        ) : null}
                                    </article>
                                );
                            })
                        ) : (
                            <div className="events-empty-state">
                                <Radio size={18} aria-hidden="true" />
                                <span>{events.length ? "No events match the active filters." : "No listener events yet."}</span>
                            </div>
                        )}
                    </div>
                </Panel>
            </section>

            <section className="events-ops-grid">
                <Panel
                    title="Thông báo Phase 1"
                    description={phase1OpsStatus.message}
                    actions={
                        <Button
                            icon={<RefreshCcw size={16} aria-hidden="true" />}
                            onClick={() => void loadPhase1Ops()}
                            disabled={phase1OpsStatus.status === "loading"}
                        >
                            Làm mới CRM ops
                        </Button>
                    }
                >
                    <div className="events-ops-stack">
                        <div className="events-ops-summary" aria-label="Tóm tắt notification Phase 1">
                            <Badge tone="neutral">{notifications.length} notification</Badge>
                            <Badge tone="info">
                                {notifications.filter((item) => item.type === "new_inbox").length} inbox mới
                            </Badge>
                            <Badge tone="warning">
                                {notifications.filter((item) => item.type === "sla_overdue").length} quá SLA
                            </Badge>
                            <Badge tone="danger">
                                {notifications.filter((item) => item.status === "failed" || item.type === "queue_failed").length} lỗi
                            </Badge>
                        </div>
                        <div className="events-notification-form">
                            <label>
                                Loại notification
                                <select
                                    value={notificationType}
                                    onChange={(event) => setNotificationType(event.target.value as Phase1NotificationType)}
                                >
                                    {PHASE1_NOTIFICATION_TYPES.map((type) => (
                                        <option key={type} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                Notification account
                                <input
                                    value={notificationAccountId}
                                    onChange={(event) => setNotificationAccountId(event.target.value)}
                                    placeholder={selectedAccount?.accountId ?? "bot1"}
                                />
                            </label>
                            <label>
                                Notification thread
                                <input
                                    value={notificationThreadId}
                                    onChange={(event) => setNotificationThreadId(event.target.value)}
                                    placeholder="uid_1"
                                />
                            </label>
                            <label>
                                Notification owner
                                <input
                                    value={notificationOwner}
                                    onChange={(event) => setNotificationOwner(event.target.value)}
                                    placeholder="mkt"
                                />
                            </label>
                            <label className="events-ops-wide-field">
                                Notification message
                                <input
                                    value={notificationMessage}
                                    onChange={(event) => setNotificationMessage(event.target.value)}
                                    placeholder="Queue lỗi cần check"
                                />
                            </label>
                        </div>
                        <Button
                            variant="primary"
                            icon={<Bell size={16} aria-hidden="true" />}
                            onClick={() => void createTestNotification()}
                            disabled={phase1OpsStatus.status === "loading"}
                        >
                            Gửi notification test
                        </Button>
                        <div className="events-ops-list" aria-label="Danh sách notification Phase 1">
                            {notifications.length ? (
                                notifications.slice(0, 8).map((notification) => (
                                    <article key={notification.notification_id} className="events-ops-row">
                                        <header>
                                            <div>
                                                <strong>{notification.message || notification.notification_id}</strong>
                                                <span>
                                                    {notification.account_id || "no account"} ·{" "}
                                                    {notification.thread_id || "no thread"}
                                                </span>
                                            </div>
                                            <Badge tone={notificationTone(notification)}>{notification.type}</Badge>
                                        </header>
                                        <small>
                                            {notification.status} · {notification.owner || "no owner"} ·{" "}
                                            {formatDateTime(notification.created_at)}
                                        </small>
                                    </article>
                                ))
                            ) : (
                                <div className="events-empty-state">
                                    <Bell size={18} aria-hidden="true" />
                                    <span>Chưa có notification Phase 1.</span>
                                </div>
                            )}
                        </div>
                    </div>
                </Panel>

                <Panel title="Giai đoạn khách hàng" description="Cập nhật stage cho phone lead hoặc group member đã lưu.">
                    <div className="events-ops-stack">
                        <div className="events-stage-form">
                            <label>
                                Customer ID
                                <input
                                    value={stageCustomerId}
                                    onChange={(event) => setStageCustomerId(event.target.value)}
                                    placeholder="uid_1 hoặc SĐT"
                                />
                            </label>
                            <label>
                                Giai đoạn khách
                                <select value={stageDraft} onChange={(event) => setStageDraft(event.target.value as CustomerStage)}>
                                    {CUSTOMER_STAGES.map((stage) => (
                                        <option key={stage} value={stage}>
                                            {stage}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                Stage reason
                                <input
                                    value={stageReason}
                                    onChange={(event) => setStageReason(event.target.value)}
                                    placeholder="Có nhu cầu"
                                />
                            </label>
                            <label>
                                Stage operator
                                <input
                                    value={stageOperator}
                                    onChange={(event) => setStageOperator(event.target.value)}
                                    placeholder="mkt"
                                />
                            </label>
                            <label className="inline-checkbox events-ops-wide-field">
                                <input
                                    type="checkbox"
                                    checked={stageStrict}
                                    onChange={(event) => setStageStrict(event.target.checked)}
                                />
                                <span>Strict customer lookup</span>
                            </label>
                        </div>
                        <Button
                            variant="primary"
                            icon={<GitBranch size={16} aria-hidden="true" />}
                            onClick={() => void saveCustomerStage()}
                            disabled={phase1OpsStatus.status === "loading"}
                        >
                            Cập nhật giai đoạn khách
                        </Button>
                        <div className="events-ops-list" aria-label="Lịch sử giai đoạn khách hàng">
                            {stageHistory.length ? (
                                stageHistory.slice(0, 8).map((item) => (
                                    <article key={item.history_id} className="events-ops-row">
                                        <header>
                                            <div>
                                                <strong>{item.customer_id}</strong>
                                                <span>
                                                    {item.old_stage || "none"} → {item.new_stage}
                                                </span>
                                            </div>
                                            <Badge tone={item.new_stage === "lost" || item.new_stage === "opt_out" ? "danger" : "info"}>
                                                {item.new_stage}
                                            </Badge>
                                        </header>
                                        <small>
                                            {item.reason || "Không có lý do"} · {item.operator || "no operator"} ·{" "}
                                            {formatDateTime(item.created_at)}
                                        </small>
                                    </article>
                                ))
                            ) : (
                                <div className="events-empty-state">
                                    <GitBranch size={18} aria-hidden="true" />
                                    <span>Chưa có lịch sử stage.</span>
                                </div>
                            )}
                        </div>
                    </div>
                </Panel>

                <Panel
                    className="events-conversation-events-panel"
                    title="Sự kiện Phase 1 đã lưu"
                    description="Danh sách event đã lưu trong Phase 1 để kiểm tra trước khi đồng bộ CRM."
                >
                    <div className="events-ops-stack">
                        <div className="events-ops-summary" aria-label="Tóm tắt sự kiện Phase 1 đã lưu">
                            <Badge tone="neutral">{conversationEvents.length} event đã lưu</Badge>
                            <Badge tone="success">
                                {conversationEvents.filter((event) => event.direction === "inbound").length} inbound
                            </Badge>
                            <Badge tone="info">
                                {conversationEvents.filter((event) => event.direction === "outbound").length} outbound
                            </Badge>
                        </div>
                        <div className="events-ops-list" aria-label="Danh sách sự kiện Phase 1 đã lưu">
                            {conversationEvents.length ? (
                                conversationEvents.slice(0, 10).map((event) => {
                                    const crmUrl = safeHttpUrl(event.zalo_crm_thread_url);
                                    const crmStatus = conversationEventCrmStatuses[event.event_id];

                                    return (
                                        <article key={event.event_id} className="events-ops-row">
                                            <header>
                                                <div>
                                                    <strong>{event.message_text || event.event_id}</strong>
                                                    <span>{conversationEventMeta(event)}</span>
                                                    <span>{conversationEventSource(event)}</span>
                                                </div>
                                                <Badge tone={conversationEventTone(event)}>{event.direction}</Badge>
                                            </header>
                                            <small>
                                                {event.event_id} · {formatDateTime(event.created_at)}
                                            </small>
                                            <div className="events-event-actions events-saved-event-actions">
                                                <Button
                                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                                    disabled={crmStatus?.status === "loading"}
                                                    onClick={() => void syncSavedConversationEventToCrm(event)}
                                                    aria-label={`Đồng bộ CRM event đã lưu ${event.event_id}`}
                                                >
                                                    {crmStatus?.status === "loading" ? "Đang sync CRM" : "Đồng bộ CRM"}
                                                </Button>
                                                {crmUrl ? (
                                                    <a
                                                        className="ui-button ui-button-secondary events-crm-event-link"
                                                        href={crmUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        aria-label={`Mở CRM ${event.event_id}`}
                                                    >
                                                        Mở CRM {event.event_id}
                                                    </a>
                                                ) : null}
                                                {crmStatus ? (
                                                    <span
                                                        className={
                                                            crmStatus.status === "error"
                                                                ? "validation-danger"
                                                                : "validation-success"
                                                        }
                                                    >
                                                        {crmStatus.message}
                                                    </span>
                                                ) : null}
                                            </div>
                                        </article>
                                    );
                                })
                            ) : (
                                <div className="events-empty-state">
                                    <GitBranch size={18} aria-hidden="true" />
                                    <span>Chưa có sự kiện Phase 1 đã lưu.</span>
                                </div>
                            )}
                        </div>
                    </div>
                </Panel>
            </section>
        </div>
    );
}
