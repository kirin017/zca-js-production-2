import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.resetModules();
});

describe("App fallback routes", () => {
    it("keeps unmapped routes inside UI Next instead of linking to the old UI", async () => {
        vi.doMock("./routes", () => ({
            APP_ROUTES: [
                {
                    id: "experimental",
                    label: "Thử nghiệm",
                    description: "Runtime route chưa map view",
                    group: "sales",
                },
            ],
        }));
        vi.doMock("../features/campaigns/CampaignPage", () => ({
            CampaignPage: () => <div>Campaign stub</div>,
        }));
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => ok([{ accountId: "bot1", displayName: "Bot One", active: true, ownId: "111" }])),
        );

        const { App } = await import("./App");
        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Thử nghiệm" }));

        expect(await screen.findByRole("heading", { name: "Module chưa được bật" })).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /Mở trong UI cũ/i })).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /old UI/i })).not.toBeInTheDocument();
    });
});
