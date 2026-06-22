import type { ReactNode } from "react";
import { Activity, Settings } from "lucide-react";
import { APP_ROUTES, type AppRouteId } from "../routes";
import { StatusStrip } from "../../shared/ui";

type AppShellProps = {
    activeRoute: AppRouteId;
    onRouteChange: (route: AppRouteId) => void;
    children: ReactNode;
};

export function AppShell({ activeRoute, onRouteChange, children }: AppShellProps) {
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
                    <strong>Chưa chọn</strong>
                    <span className="rail-muted">Đăng nhập hoặc chọn tài khoản để chạy thao tác.</span>
                </div>
                <button className="rail-action" type="button">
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
                        Online
                    </div>
                </header>
                <StatusStrip tone="idle" message="UI Next đang chạy song song với /ui cũ." />
                <main className="module-area">{children}</main>
            </div>
        </div>
    );
}
