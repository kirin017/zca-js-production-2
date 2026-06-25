import { useEffect, useState } from "react";
import { RefreshCw, Send } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { Phase1Notification, ZaloCrmConfig } from "../campaignTypes";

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

export function CrmNotificationsWorkbench() {
    const [config, setConfig] = useState<ZaloCrmConfig>();
    const [notifications, setNotifications] = useState<Phase1Notification[]>([]);
    const [eventId, setEventId] = useState("");
    const [accountId, setAccountId] = useState("");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("Tải cấu hình CRM và notification để đồng bộ có kiểm soát.");
    const [syncResult, setSyncResult] = useState<unknown>();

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
            setSyncResult(result);
            setMessage("Đã gọi đồng bộ ZaloCRM.");
        } catch (error) {
            setSyncResult(undefined);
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
                    </div>
                    {syncResult ? (
                        <div className="queue-json-panel">
                            <h3>Kết quả đồng bộ</h3>
                            <pre>{JSON.stringify(syncResult, null, 2)}</pre>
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
