import { useState } from "react";
import { CampaignPage } from "../features/campaigns/CampaignPage";
import { AccountProvider } from "../features/accounts/AccountContext";
import type { AppRouteId } from "./routes";
import { AppShell } from "./shell/AppShell";

export function App() {
    const [activeRoute, setActiveRoute] = useState<AppRouteId>("campaigns");

    return (
        <AccountProvider>
            <AppShell activeRoute={activeRoute} onRouteChange={setActiveRoute}>
                {activeRoute === "campaigns" ? (
                    <CampaignPage />
                ) : (
                    <section className="placeholder-module">
                        <p className="eyebrow">{activeRoute}</p>
                        <h1>Module đang được chuẩn bị</h1>
                        <p>Module này sẽ được migrate trong plan riêng sau khi Campaign ổn định.</p>
                        <a className="legacy-link" href="/ui">
                            Mở trong UI cũ
                        </a>
                    </section>
                )}
            </AppShell>
        </AccountProvider>
    );
}
