import { Download, RefreshCcw, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { ApiError } from "../../shared/api/client";
import { Badge, Button, Panel } from "../../shared/ui";
import { AccountQrPanel } from "./AccountQrPanel";
import { useAccountContext } from "./AccountContext";
import {
    accountDisplayName,
    accountStatusLabel,
    buildAccountExportPayload,
    filterAccounts,
    getAccountSummary,
    type AccountFilter,
} from "./accountHubModel";
import { accountOperationsApi } from "./accountOperationsApi";
import type { AccountSummary } from "./accountTypes";

type ActionStatus = "idle" | "loading" | "success" | "error";

const filters: Array<{ id: AccountFilter; label: string }> = [
    { id: "all", label: "Tất cả" },
    { id: "active", label: "Online" },
    { id: "offline", label: "Offline" },
    { id: "stored", label: "Đã lưu" },
    { id: "proxied", label: "Proxy" },
];

function accountTone(account: AccountSummary) {
    if (account.active) return "success";
    if (account.hasStoredCredentials) return "warning";
    return "neutral";
}

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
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

function accountMeta(account: AccountSummary) {
    return [account.accountId, account.ownId ? `UID ${account.ownId}` : undefined].filter(Boolean).join(" · ");
}

function downloadAccountJson(account: AccountSummary) {
    const payload = buildAccountExportPayload(account);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `${account.accountId}-account.json`;
    anchor.click();
    URL.revokeObjectURL(url);
}

export function AccountsPage() {
    const { accounts, selectedAccount, selectedAccountId, status, error, selectAccount, refreshAccounts } =
        useAccountContext();
    const [filter, setFilter] = useState<AccountFilter>("all");
    const [query, setQuery] = useState("");
    const [actionStatus, setActionStatus] = useState<ActionStatus>("idle");
    const [actionMessage, setActionMessage] = useState<string | undefined>();
    const [pendingRemoveId, setPendingRemoveId] = useState<string | undefined>();

    const summary = useMemo(() => getAccountSummary(accounts), [accounts]);
    const visibleAccounts = useMemo(() => filterAccounts(accounts, { filter, query }), [accounts, filter, query]);

    async function handleRefresh() {
        setActionStatus("loading");
        setActionMessage(undefined);

        try {
            await refreshAccounts();
            setActionStatus("success");
            setActionMessage("Đã tải lại danh sách tài khoản.");
        } catch (refreshError) {
            setActionStatus("error");
            setActionMessage(errorMessage(refreshError));
        }
    }

    function handleExport(account: AccountSummary) {
        try {
            downloadAccountJson(account);
            setActionStatus("success");
            setActionMessage(`Đã export JSON cho ${account.accountId}.`);
        } catch (exportError) {
            setActionStatus("error");
            setActionMessage(errorMessage(exportError));
        }
    }

    async function handleRemove(accountId: string) {
        setActionStatus("loading");
        setActionMessage(undefined);

        try {
            await accountOperationsApi.remove(accountId);
            setPendingRemoveId(undefined);
            await refreshAccounts();
            setActionStatus("success");
            setActionMessage(`Đã xóa ${accountId}.`);
        } catch (removeError) {
            setActionStatus("error");
            setActionMessage(errorMessage(removeError));
        }
    }

    return (
        <div className="accounts-page">
            <header className="campaign-hero accounts-hero">
                <p className="eyebrow">Quản trị tài khoản</p>
                <h1>Account Operations Hub</h1>
                <p>Kiểm tra trạng thái, lọc tài khoản, export cấu hình gọn, xóa có xác nhận và QR relogin thủ công.</p>
            </header>

            <section className="account-summary-grid" aria-label="Tổng quan tài khoản">
                <article className="account-stat">
                    <strong>{summary.total} tổng</strong>
                    <span>Tất cả tài khoản</span>
                </article>
                <article className="account-stat">
                    <strong>{summary.active} online</strong>
                    <span>Session đang hoạt động</span>
                </article>
                <article className="account-stat">
                    <strong>{summary.offline} offline</strong>
                    <span>Cần kiểm tra hoặc relogin</span>
                </article>
                <article className="account-stat">
                    <strong>{summary.storedCredentials} đã lưu</strong>
                    <span>Có credential snapshot</span>
                </article>
                <article className="account-stat">
                    <strong>{summary.proxied} proxy</strong>
                    <span>Có proxy cấu hình</span>
                </article>
            </section>

            <section className="accounts-layout" aria-label="Account Operations Hub">
                <section className="accounts-column accounts-list-column" aria-label="Danh sách tài khoản">
                    <Panel title="Danh sách tài khoản" description={`${visibleAccounts.length} tài khoản trong bộ lọc.`}>
                        <div className="form-stack">
                            {status === "loading" ? <div className="account-state">Đang tải tài khoản...</div> : null}
                            {status === "error" ? (
                                <div className="validation-danger">
                                    Không tải được tài khoản: {error ?? "lỗi không xác định"}
                                </div>
                            ) : null}
                            {status === "success" && accounts.length === 0 ? (
                                <div className="account-state">
                                    Chưa có tài khoản. Có thể dùng /ui cũ hoặc QR relogin khi có dữ liệu lưu.
                                </div>
                            ) : null}
                            <label>
                                Tìm tài khoản
                                <input
                                    value={query}
                                    placeholder="Tên, account ID, UID, IP, proxy"
                                    onChange={(event) => setQuery(event.target.value)}
                                />
                            </label>
                            <div className="button-row account-filter-row">
                                {filters.map((item) => (
                                    <Button
                                        key={item.id}
                                        type="button"
                                        className={filter === item.id ? "active" : ""}
                                        aria-pressed={filter === item.id}
                                        onClick={() => setFilter(item.id)}
                                    >
                                        {item.label}
                                    </Button>
                                ))}
                            </div>
                            <div role="list" aria-label="Tài khoản">
                                {visibleAccounts.map((account) => (
                                    <div key={account.accountId} role="listitem">
                                        <button
                                            type="button"
                                            className={
                                                account.accountId === selectedAccountId
                                                    ? "account-button active"
                                                    : "account-button"
                                            }
                                            onClick={() => selectAccount(account.accountId)}
                                        >
                                            <span className="account-button-main">
                                                <strong>{accountDisplayName(account)}</strong>
                                                <span>{accountMeta(account)}</span>
                                                <span>{account.proxyUrl ? "Có proxy" : "Không proxy"}</span>
                                            </span>
                                            <Badge tone={accountTone(account)}>{accountStatusLabel(account)}</Badge>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Panel>
                </section>

                <section className="accounts-column accounts-detail-column" aria-label="Chi tiết và thao tác tài khoản">
                    <Panel
                        title={selectedAccount ? accountDisplayName(selectedAccount) : "Chưa chọn tài khoản"}
                        description={selectedAccount ? selectedAccount.accountId : "Chọn một tài khoản để xem chi tiết."}
                    >
                        {selectedAccount ? (
                            <div className="account-detail-grid">
                                <span>Trạng thái</span>
                                <strong>{accountStatusLabel(selectedAccount)}</strong>
                                <span>UID</span>
                                <strong>{selectedAccount.ownId ?? "Chưa có UID"}</strong>
                                <span>IP</span>
                                <strong>{selectedAccount.ip ?? "Chưa có IP"}</strong>
                                <span>Proxy</span>
                                <strong>{selectedAccount.proxyUrl ?? "Không proxy"}</strong>
                                <span>Login</span>
                                <strong>{formatTime(selectedAccount.loginAt)}</strong>
                                <span>Lưu đăng nhập</span>
                                <strong>
                                    {selectedAccount.hasStoredCredentials ? formatTime(selectedAccount.storedLoginAt) : "Không"}
                                </strong>
                            </div>
                        ) : (
                            <div className="account-state">Chưa có tài khoản đang chọn.</div>
                        )}
                    </Panel>

                    <Panel title="Thao tác an toàn" description="Không thao tác credential nếu chưa có click xác nhận.">
                        <div className="form-stack">
                            {actionMessage ? (
                                <div className={actionStatus === "error" ? "validation-danger" : "validation-success"}>
                                    {actionMessage}
                                </div>
                            ) : null}
                            <div className="button-row">
                                <Button
                                    type="button"
                                    icon={<RefreshCcw size={16} aria-hidden="true" />}
                                    onClick={() => void handleRefresh()}
                                >
                                    Tải lại
                                </Button>
                                <Button
                                    type="button"
                                    icon={<Download size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount}
                                    onClick={() => selectedAccount && handleExport(selectedAccount)}
                                >
                                    Export JSON
                                </Button>
                                <Button
                                    type="button"
                                    variant="danger"
                                    icon={<Trash2 size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || actionStatus === "loading"}
                                    onClick={() => selectedAccount && setPendingRemoveId(selectedAccount.accountId)}
                                >
                                    Xóa tài khoản
                                </Button>
                            </div>
                            {pendingRemoveId ? (
                                <div className="validation-danger account-confirm-panel">
                                    <p>
                                        Xóa tài khoản sẽ gỡ runtime session, stored credentials, và snapshot nếu backend tìm
                                        thấy.
                                    </p>
                                    <Button
                                        type="button"
                                        variant="danger"
                                        disabled={actionStatus === "loading"}
                                        onClick={() => void handleRemove(pendingRemoveId)}
                                    >
                                        Xác nhận xóa {pendingRemoveId}
                                    </Button>
                                </div>
                            ) : null}
                            <a className="legacy-link" href="/ui">
                                Mở workflow tài khoản trong UI cũ
                            </a>
                        </div>
                    </Panel>

                    {selectedAccount ? (
                        <AccountQrPanel
                            accountId={selectedAccount.accountId}
                            proxyUrl={selectedAccount.proxyUrl}
                            onDone={() => void refreshAccounts()}
                        />
                    ) : null}
                </section>
            </section>
        </div>
    );
}
