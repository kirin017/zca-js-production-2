import { useState } from "react";
import { CampaignPage } from "../features/campaigns/CampaignPage";
import { AccountProvider } from "../features/accounts/AccountContext";
import { MessagesPage } from "../features/messages/MessagesPage";
import type { AppRouteId } from "./routes";
import { AppShell } from "./shell/AppShell";

function renderRoute(activeRoute: AppRouteId) {
    if (activeRoute === "campaigns") {
        return <CampaignPage />;
    }

    if (activeRoute === "messages") {
        return <MessagesPage />;
    }

    return (
        <section className="placeholder-module">
            <p className="eyebrow">{activeRoute}</p>
            <h1>Module đang được chuẩn bị</h1>
            <p>Module này sẽ được migrate trong plan riêng sau khi Campaign ổn định.</p>
            <a className="legacy-link" href="/ui">
                Mở trong UI cũ
            </a>
        </section>
    );
}

export function App() {
    const [activeRoute, setActiveRoute] = useState<AppRouteId>("campaigns");

    return (
        <AccountProvider>
            <AppShell activeRoute={activeRoute} onRouteChange={setActiveRoute}>{renderRoute(activeRoute)}</AppShell>
        </AccountProvider>
    );
}
