import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CampaignPage } from "./CampaignPage";

describe("CampaignPage", () => {
    it("renders the approved campaign goals in order", () => {
        render(<CampaignPage />);
        const cards = screen.getAllByRole("button", { name: /Nguồn nhóm|Kéo thành viên|Đăng bài|Nhắn tin|Hàng đợi/i });

        expect(cards.map((card) => card.textContent)).toEqual([
            expect.stringContaining("Nguồn nhóm"),
            expect.stringContaining("Kéo thành viên"),
            expect.stringContaining("Đăng bài"),
            expect.stringContaining("Nhắn tin"),
            expect.stringContaining("Hàng đợi"),
        ]);
    });

    it("opens the selected goal workbench", async () => {
        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Kéo thành viên/i }));

        expect(screen.getByRole("heading", { name: "Kéo thành viên" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Campaign ID/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Xem thử ứng viên/i })).toBeInTheDocument();
    });
});
