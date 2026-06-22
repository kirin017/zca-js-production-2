import { useState } from "react";
import type { AppRouteId } from "./routes";
import { AppShell } from "./shell/AppShell";

export function App() {
    const [activeRoute, setActiveRoute] = useState<AppRouteId>("campaigns");

    return (
        <AppShell activeRoute={activeRoute} onRouteChange={setActiveRoute}>
            <section className="placeholder-module">
                <p className="eyebrow">{activeRoute}</p>
                <h1>Module đang được chuẩn bị</h1>
                <p>Chiến dịch sẽ được thay bằng goal-first workbench trong các task tiếp theo.</p>
            </section>
        </AppShell>
    );
}
