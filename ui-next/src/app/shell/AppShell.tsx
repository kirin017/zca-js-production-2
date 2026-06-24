import type { ReactNode } from "react";
import { Activity, RefreshCcw, Settings } from "lucide-react";
import { APP_ROUTES, type AppRouteId } from "../routes";
import { StatusStrip } from "../../shared/ui";
import { useAccountContext, type AccountLoadStatus } from "../../features/accounts/AccountContext";
import type { AccountSummary } from "../../features/accounts/accountTypes";

type AppShellProps = {
    activeRoute: AppRouteId;
    onRouteChange: (route: AppRouteId) => void;
    children: ReactNode;
};

const ACCOUNT_PROXY_PANEL_ID = "account-proxy-panel";

function accountLabel(account?: AccountSummary) {
    return account?.displayName || account?.accountId || "Chưa chọn";
}

function accountMeta(account: AccountSummary) {
    return [account.accountId, account.ownId ? `UID ${account.ownId}` : undefined].filter(Boolean).join(" · ");
}

function accountStatusTone(status: AccountLoadStatus, accounts: AccountSummary[]) {
    if (status === "error") {
        return "danger";
    }
    if (status === "success" && accounts.length === 0) {
        return "warning";
    }
    if (status === "success") {
        return "success";
    }
    return "idle";
}

function accountStatusMessage(
    status: AccountLoadStatus,
    accounts: AccountSummary[],
    selectedAccount?: AccountSummary,
    error?: string,
) {
    if (status === "loading") {
        return "Đang tải tài khoản...";
    }
    if (status === "error") {
        return `Không tải được tài khoản: ${error ?? "lỗi không xác định"}`;
    }
    if (accounts.length === 0) {
        return "Chưa có tài khoản. Dùng QR đăng nhập trong tab Tài khoản để thêm tài khoản mới.";
    }
    if (selectedAccount) {
        return `Đang chọn ${accountLabel(selectedAccount)} (${selectedAccount.accountId})`;
    }
    return "Chọn một tài khoản để chạy thao tác.";
}

function focusProxyPanel() {
    window.setTimeout(() => {
        const panel = document.getElementById(ACCOUNT_PROXY_PANEL_ID);
        panel?.scrollIntoView({ block: "start" });
        if (panel instanceof HTMLElement) panel.focus({ preventScroll: true });
    }, 0);
}

export function AppShell({ activeRoute, onRouteChange, children }: AppShellProps) {
    const { accounts, selectedAccount, selectedAccountId, status, error, selectAccount, refreshAccounts } =
        useAccountContext();
    const statusTone = accountStatusTone(status, accounts);
    const statusMessage = accountStatusMessage(status, accounts, selectedAccount, error);

    function openProxySettings() {
        onRouteChange("accounts");
        focusProxyPanel();
    }

    return (
        <div className="app-shell">
            <aside className="account-rail" aria-label="Tài khoản">
                <div className="brand-block">
                    <div className="brand-mark">Z</div>
                    <div>
                        <strong>Bảng điều khiển ZCA</strong>
                        <span>UI Next</span>
                    </div>
                </div>
                <div className="account-rail-card">
                    <span className="rail-label">Tài khoản đang chọn</span>
                    <strong>{selectedAccount ? "Đã chọn" : "Chưa chọn"}</strong>
                    <span className="rail-muted">
                        {selectedAccount
                            ? `${accountLabel(selectedAccount)} · ${selectedAccount.accountId}`
                            : statusMessage}
                    </span>
                    {selectedAccount ? (
                        <div className="account-selected-meta">
                            <span>{selectedAccount.active ? "Đang hoạt động" : "Offline"}</span>
                            {selectedAccount.ownId ? <span>UID {selectedAccount.ownId}</span> : null}
                            {selectedAccount.ip ? <span>IP {selectedAccount.ip}</span> : null}
                        </div>
                    ) : null}
                </div>
                <div className="account-list">
                    <div className="account-list-header">
                        <h2>Tài khoản</h2>
                        <button
                            className="rail-action account-refresh"
                            type="button"
                            onClick={() => void refreshAccounts()}
                            title="Tải lại tài khoản"
                        >
                            <RefreshCcw size={16} aria-hidden="true" />
                        </button>
                    </div>
                    {status === "loading" ? <div className="account-state">Đang tải tài khoản...</div> : null}
                    {status === "error" ? (
                        <div className="account-state account-state-danger">
                            <span>{error ?? "Không tải được tài khoản."}</span>
                            <button className="rail-action" type="button" onClick={() => void refreshAccounts()}>
                                Tải lại
                            </button>
                        </div>
                    ) : null}
                    {status === "success" && accounts.length === 0 ? (
                        <div className="account-state">
                            Dùng QR đăng nhập trong tab Tài khoản để thêm tài khoản mới.
                        </div>
                    ) : null}
                    {accounts.map((account) => (
                        <button
                            key={account.accountId}
                            className={
                                account.accountId === selectedAccountId ? "account-button active" : "account-button"
                            }
                            type="button"
                            onClick={() => selectAccount(account.accountId)}
                        >
                            <span className="account-button-main">
                                <strong>{accountLabel(account)}</strong>
                                <span>{accountMeta(account)}</span>
                            </span>
                            <span className={account.active ? "account-dot account-dot-active" : "account-dot"} />
                        </button>
                    ))}
                </div>
                <button className="rail-action" type="button" onClick={openProxySettings}>
                    <Settings size={16} aria-hidden="true" />
                    Proxy & thiết lập
                </button>
            </aside>
            <div className="app-main">
                <header className="topbar">
                    <nav className="topnav" aria-label="Điều hướng chính">
                        {APP_ROUTES.map((route) => (
                            <button
                                key={route.id}
                                type="button"
                                className={route.id === activeRoute ? "topnav-item active" : "topnav-item"}
                                onClick={() => onRouteChange(route.id)}
                                title={route.description}
                            >
                                {route.label}
                            </button>
                        ))}
                    </nav>
                    <div className="runtime-pill">
                        <Activity size={16} aria-hidden="true" />
                        {accounts.filter((account) => account.active).length}/{accounts.length} online
                    </div>
                </header>
                <StatusStrip tone={statusTone} message={statusMessage} />
                <main className="module-area">{children}</main>
            </div>
        </div>
    );
}
