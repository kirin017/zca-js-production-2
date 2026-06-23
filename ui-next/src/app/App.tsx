import { useState } from "react";
import { AccountProvider } from "../features/accounts/AccountContext";
import { AccountsPage } from "../features/accounts/AccountsPage";
import { AiPage } from "../features/ai/AiPage";
import { CampaignPage } from "../features/campaigns/CampaignPage";
import { EventsPage } from "../features/events/EventsPage";
import { MessagesPage } from "../features/messages/MessagesPage";
import { ToolsPage } from "../features/tools/ToolsPage";
import type { AppRouteId } from "./routes";
import { AppShell } from "./shell/AppShell";

function renderRoute(activeRoute: AppRouteId) {
    if (activeRoute === "accounts") {
        return <AccountsPage />;
    }

    if (activeRoute === "campaigns") {
        return <CampaignPage />;
    }

    if (activeRoute === "messages") {
        return <MessagesPage />;
    }

    if (activeRoute === "ai") {
        return <AiPage />;
    }

    if (activeRoute === "events") {
        return <EventsPage />;
    }

    if (activeRoute === "tools") {
        return <ToolsPage />;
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
