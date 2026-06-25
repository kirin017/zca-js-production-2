import { useEffect, useState } from "react";
import { BellRing, RefreshCw, Save, Send } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { Phase1Notification, ZaloCrmConfig, ZaloWebhookEventRequest } from "../campaignTypes";

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function formatDateTime(value?: string) {
    if (!value) return "-";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString("vi-VN", { hour12: false });
}

function eventIdFromNotification(notification: Phase1Notification) {
    const eventId = notification.metadata?.event_id;
    return typeof eventId === "string" ? eventId : "";
}

function metric(value: unknown) {
    return typeof value === "number" ? value : 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

const defaultWebhookJson = JSON.stringify(
    {
        account_id: "bot_1",
        thread_id: "thread_1",
        thread_type: "user",
        direction: "inbound",
        message_text: "Xin chao",
    },
    null,
    2,
);

export function CrmNotificationsWorkbench() {
    const [config, setConfig] = useState<ZaloCrmConfig>();
    const [notifications, setNotifications] = useState<Phase1Notification[]>([]);
    const [eventId, setEventId] = useState("");
    const [accountId, setAccountId] = useState("");
    const [testThreadId, setTestThreadId] = useState("test-thread");
    const [webhookJson, setWebhookJson] = useState(defaultWebhookJson);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("Tải cấu hình CRM và notification để đồng bộ có kiểm soát.");
    const [resultTitle, setResultTitle] = useState("Kết quả thao tác");
    const [operationResult, setOperationResult] = useState<unknown>();

    async function loadCrmState(successMessage?: string) {
        setBusy(true);
        try {
            const [nextConfig, nextNotifications] = await Promise.all([
                campaignApi.zaloCrmConfig(),
                campaignApi.notifications(),
            ]);
            setConfig(nextConfig);
            setNotifications(Array.isArray(nextNotifications) ? nextNotifications : []);
            if (successMessage) setMessage(successMessage);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    useEffect(() => {
        void loadCrmState();
    }, []);

    function prefillSync(notification: Phase1Notification) {
        setEventId(eventIdFromNotification(notification));
        setAccountId(notification.account_id || "");
        if (notification.thread_id) setTestThreadId(notification.thread_id);
        setMessage(`Đã chọn notification ${notification.notification_id} để đồng bộ.`);
    }

    async function syncConversation() {
        if (!eventId.trim() && !accountId.trim()) {
            setMessage("Nhập Event ID hoặc Account ID trước khi đồng bộ.");
            return;
        }
        setBusy(true);
        try {
            const result = await campaignApi.syncZaloCrmConversation({
                event_id: eventId.trim() || undefined,
                account_id: accountId.trim() || undefined,
            });
            setResultTitle("Kết quả đồng bộ");
            setOperationResult(result);
            setMessage("Đã gọi đồng bộ ZaloCRM.");
        } catch (error) {
            setOperationResult(undefined);
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function saveWebhookEvent() {
        let body: ZaloWebhookEventRequest;
        try {
            const parsed = webhookJson.trim() ? JSON.parse(webhookJson) : {};
            if (!isRecord(parsed)) {
                setMessage("Webhook JSON lỗi: nội dung phải là object.");
                return;
            }
            body = parsed;
        } catch (error) {
            setMessage(`Webhook JSON lỗi: ${errorMessage(error)}`);
            return;
        }

        setBusy(true);
        try {
            const result = await campaignApi.saveZaloWebhookEvent(body);
            if (result.event?.event_id) setEventId(result.event.event_id);
            if (result.event?.account_id) setAccountId(result.event.account_id);
            if (result.event?.thread_id) setTestThreadId(result.event.thread_id);
            setResultTitle("Kết quả webhook");
            setOperationResult(result);
            await loadCrmState("Đã lưu sự kiện vào chiến dịch.");
        } catch (error) {
            setOperationResult(undefined);
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    async function sendTestNotification() {
        setBusy(true);
        try {
            const result = await campaignApi.createTestNotification({
                type: "new_inbox",
                account_id: accountId.trim() || undefined,
                thread_id: testThreadId.trim() || "test-thread",
                message: "Thông báo thử từ giao diện chiến dịch",
            });
            setResultTitle("Thông báo thử");
            setOperationResult(result);
            await loadCrmState("Đã gửi thông báo thử.");
        } catch (error) {
            setOperationResult(undefined);
            setMessage(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    const sentCount = notifications.filter((item) => item.status === "sent").length;
    const errorCount = notifications.filter((item) => item.status === "failed" || item.error).length;

    return (
        <section className="workbench-grid">
            <Panel
                title="CRM/Thông báo"
                description={message}
                actions={
                    <Button
                        icon={<RefreshCw size={16} aria-hidden="true" />}
                        onClick={() => void loadCrmState("Đã làm mới CRM/notification.")}
                        disabled={busy}
                    >
                        Làm mới
                    </Button>
                }
            >
                <div className="content-review-summary" aria-label="CRM config summary">
                    <Badge tone={config?.base_url_configured ? "success" : "warning"}>
                        ZALOCRM_BASE_URL {config?.base_url_configured ? "đã cấu hình" : "chưa cấu hình"}
                    </Badge>
                    <Badge tone={config?.mock_allowed ? "info" : "neutral"}>
                        mock {config?.mock_allowed ? "allowed" : "off"}
                    </Badge>
                    <Badge tone="neutral">{config?.sync_path || "/api/zca-js/conversations/sync"}</Badge>
                    <Badge tone="neutral">{metric(config?.timeout_ms)}ms</Badge>
                </div>
                <div className="form-stack">
                    <div className="invite-enqueue-grid">
                        <label>
                            Event ID đồng bộ
                            <input
                                value={eventId}
                                onChange={(event) => setEventId(event.target.value)}
                                placeholder="evt_..."
                            />
                        </label>
                        <label>
                            Account ID đồng bộ
                            <input
                                value={accountId}
                                onChange={(event) => setAccountId(event.target.value)}
                                placeholder="bot_1"
                            />
                        </label>
                        <label>
                            Thread ID thông báo thử
                            <input
                                value={testThreadId}
                                onChange={(event) => setTestThreadId(event.target.value)}
                                placeholder="test-thread"
                            />
                        </label>
                    </div>
                    <div className="button-row">
                        <Button
                            variant="primary"
                            icon={<Send size={16} aria-hidden="true" />}
                            onClick={() => void syncConversation()}
                            disabled={busy}
                        >
                            Đồng bộ ZaloCRM
                        </Button>
                        <Button
                            icon={<BellRing size={16} aria-hidden="true" />}
                            onClick={() => void sendTestNotification()}
                            disabled={busy}
                        >
                            Gửi thông báo thử
                        </Button>
                    </div>
                    <label>
                        JSON sự kiện webhook
                        <textarea
                            value={webhookJson}
                            onChange={(event) => setWebhookJson(event.target.value)}
                            rows={8}
                            spellCheck={false}
                        />
                    </label>
                    <div className="button-row">
                        <Button
                            icon={<Save size={16} aria-hidden="true" />}
                            onClick={() => void saveWebhookEvent()}
                            disabled={busy}
                        >
                            Lưu / đồng bộ vào chiến dịch
                        </Button>
                    </div>
                    {operationResult ? (
                        <div className="queue-json-panel">
                            <h3>{resultTitle}</h3>
                            <pre>{JSON.stringify(operationResult, null, 2)}</pre>
                        </div>
                    ) : null}
                </div>
            </Panel>
            <Panel title="Notification" description="Danh sách inbox/SLA để chọn event đồng bộ sang ZaloCRM.">
                <div className="content-review-summary" aria-label="Notification summary">
                    <Badge tone="neutral">{notifications.length} notification</Badge>
                    <Badge tone="success">{sentCount} sent</Badge>
                    <Badge tone={errorCount ? "danger" : "neutral"}>{errorCount} lỗi</Badge>
                </div>
                <TableWrap>
                    <table className="data-table crm-notification-table">
                        <thead>
                            <tr>
                                <th>Notification</th>
                                <th>Type</th>
                                <th>Account</th>
                                <th>Thread</th>
                                <th>Event</th>
                                <th>Status</th>
                                <th>Created</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {notifications.slice(0, 100).map((notification) => {
                                const eventIdValue = eventIdFromNotification(notification);
                                return (
                                    <tr key={notification.notification_id}>
                                        <td>
                                            {notification.message}
                                            <span>{notification.notification_id}</span>
                                        </td>
                                        <td>{notification.type}</td>
                                        <td>{notification.account_id || "-"}</td>
                                        <td>{notification.thread_id || "-"}</td>
                                        <td>{eventIdValue || "-"}</td>
                                        <td>{notification.status}</td>
                                        <td>{formatDateTime(notification.created_at)}</td>
                                        <td>
                                            <Button
                                                icon={<Send size={16} aria-hidden="true" />}
                                                onClick={() => prefillSync(notification)}
                                                aria-label={`Đồng bộ notification ${notification.notification_id}`}
                                                disabled={!eventIdValue}
                                            >
                                                Đồng bộ
                                            </Button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {!notifications.length ? (
                                <tr>
                                    <td colSpan={8}>Chưa có notification.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
            </Panel>
        </section>
    );
}
