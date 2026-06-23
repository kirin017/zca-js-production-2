import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CampaignPage } from "./CampaignPage";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
});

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

    it("opens the queue workbench filtered to a created message campaign", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/phase1/invite-target-groups") return ok([]);
            if (url === "/phase1/message-campaigns") {
                const body = JSON.parse(String(init?.body));
                if (body.dry_run) {
                    return ok({
                        mode: "dry_run",
                        campaign_id: "mkt_queue",
                        unique_targets: 1,
                        selected: 1,
                        accounts: [{ account_id: "bot1", assigned: 1, campaign_capacity: 20 }],
                        rendered_preview: [{ uid: "123", account_id: "bot1", message: "Tin cho STARLAKE" }],
                    });
                }

                return ok({
                    campaign_id: "mkt_queue",
                    enqueued: 1,
                    actions: [{ action_id: "act_msg", type: "send_message", status: "queued" }],
                });
            }
            if (url === "/phase1/action-queue") {
                return ok([
                    {
                        action_id: "act_msg",
                        type: "send_message",
                        status: "queued",
                        account_id: "bot1",
                        campaign_id: "mkt_queue",
                        target_type: "user",
                        target_id: "123",
                    },
                    {
                        action_id: "act_post",
                        type: "post_group",
                        status: "queued",
                        account_id: "bot1",
                        campaign_id: "post_queue",
                        target_type: "group",
                        target_id: "gid_1",
                    },
                ]);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhắn tin/i }));
        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "mkt_queue" } });
        fireEvent.change(screen.getByLabelText(/Account IDs/i), { target: { value: "bot1" } });
        fireEvent.change(screen.getByLabelText(/Template/i), { target: { value: "Tin cho {{Tên nhóm}}" } });
        fireEvent.change(screen.getByLabelText(/UID placeholder rows CSV\/TSV\/JSON/i), {
            target: { value: "zalo_uid\tTên nhóm\n123\tSTARLAKE" },
        });

        await user.click(screen.getByRole("button", { name: /Dry-run campaign/i }));
        expect(await screen.findByText("Tin cho STARLAKE")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Tạo hàng đợi chờ duyệt/i }));
        expect(await screen.findByText(/Đã tạo 1 job nhắn tin chờ duyệt/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Mở hàng đợi kiểm lỗi/i }));

        expect(await screen.findByRole("heading", { name: "Hàng đợi/Kiểm lỗi" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Campaign ID/i)).toHaveValue("mkt_queue");
        expect(screen.getByLabelText(/Lọc loại/i)).toHaveValue("send_message");
        await waitFor(() => {
            expect(screen.getByText("act_msg")).toBeInTheDocument();
        });
        expect(screen.queryByText("act_post")).not.toBeInTheDocument();
    });
});
