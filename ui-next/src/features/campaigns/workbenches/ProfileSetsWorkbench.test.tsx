import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProfileSetsWorkbench } from "./ProfileSetsWorkbench";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("ProfileSetsWorkbench", () => {
    it("creates a profile set and queues update_profile only after operator confirmation", async () => {
        const onOpenQueueReview = vi.fn();
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/accounts" && (!init || init.method === "GET")) {
                return ok([
                    {
                        account_id: "acc_1",
                        display_name: "Mai Linh",
                        role: "group_care",
                        status: "active",
                    },
                ]);
            }
            if (url === "/phase1/profile-sets" && (!init || init.method === "GET")) {
                return ok([
                    {
                        profile_set_id: "profile_old",
                        campaign_id: "camp_old",
                        display_name: "Old Profile",
                        target_segment: "old segment",
                        created_at: "2026-06-24T09:00:00.000Z",
                        updated_at: "2026-06-24T09:00:00.000Z",
                    },
                ]);
            }
            if (url === "/phase1/profile-sets" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    profile_set_id: "profile_mkt",
                    campaign_id: "camp_mkt",
                    display_name: "MKT Bot",
                    avatar_path: "D:/assets/avatar.png",
                    bio: "Tu van deal tot",
                    target_segment: "me bim",
                    opening_script_id: "script_welcome",
                });
                return ok({
                    profile_set_id: "profile_mkt",
                    campaign_id: "camp_mkt",
                    display_name: "MKT Bot",
                    avatar_path: "D:/assets/avatar.png",
                    bio: "Tu van deal tot",
                    target_segment: "me bim",
                    opening_script_id: "script_welcome",
                    created_at: "2026-06-25T09:00:00.000Z",
                    updated_at: "2026-06-25T09:00:00.000Z",
                });
            }
            if (url === "/phase1/accounts/acc_1/apply-profile-set" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ profile_set_id: "profile_mkt" });
                return ok({
                    account: {
                        account_id: "acc_1",
                        display_name: "Mai Linh",
                        role: "group_care",
                        status: "active",
                        profile_set_id: "profile_mkt",
                    },
                    action: {
                        action_id: "act_profile_1",
                        type: "update_profile",
                        status: "queued",
                        account_id: "acc_1",
                        campaign_id: "camp_mkt",
                    },
                });
            }
            if (url === "/phase1/accounts/acc_1/role" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({ role: "invite" });
                return ok({
                    account_id: "acc_1",
                    display_name: "Mai Linh",
                    role: "invite",
                    status: "active",
                    profile_set_id: "profile_mkt",
                });
            }
            if (url === "/phase1/accounts/acc_1/status" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({
                    status: "limited",
                    risk_flags: ["manual_review", "daily_limit"],
                });
                return ok({
                    account_id: "acc_1",
                    display_name: "Mai Linh",
                    role: "invite",
                    status: "limited",
                    risk_flags: ["manual_review", "daily_limit"],
                    profile_set_id: "profile_mkt",
                });
            }
            if (url.includes("/run-next") || url.includes("/approve")) {
                throw new Error(`Profile set workbench must not execute queue actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<ProfileSetsWorkbench onOpenQueueReview={onOpenQueueReview} />);

        expect(await screen.findByRole("heading", { name: "Tài khoản chiến dịch" })).toBeInTheDocument();
        expect(await screen.findByText("profile_old")).toBeInTheDocument();
        expect(screen.getByText("Mai Linh")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/apply-profile-set"))).toBe(false);
        await waitFor(() => expect(screen.getByLabelText("Vai trò tài khoản")).toHaveValue("group_care"));
        expect(screen.getByLabelText("Trạng thái tài khoản")).toHaveValue("active");

        fireEvent.change(screen.getByLabelText("Profile set ID"), { target: { value: "profile_mkt" } });
        fireEvent.change(screen.getByLabelText("Campaign profile"), { target: { value: "camp_mkt" } });
        fireEvent.change(screen.getByLabelText("Tên hiển thị profile"), { target: { value: "MKT Bot" } });
        fireEvent.change(screen.getByLabelText("Avatar path profile"), { target: { value: "D:/assets/avatar.png" } });
        fireEvent.change(screen.getByLabelText("Bio profile"), { target: { value: "Tu van deal tot" } });
        fireEvent.change(screen.getByLabelText("Phân khúc profile"), { target: { value: "me bim" } });
        fireEvent.change(screen.getByLabelText("Opening script ID profile"), { target: { value: "script_welcome" } });

        await user.click(screen.getByRole("button", { name: "Tạo profile set" }));
        expect(await screen.findByText("Đã tạo profile set profile_mkt.")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Queue cập nhật hồ sơ" }));
        expect(await screen.findByText("Đã queue update_profile act_profile_1 cho acc_1.")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/run-next"))).toBe(false);

        fireEvent.change(screen.getByLabelText("Vai trò tài khoản"), { target: { value: "invite" } });
        await user.click(screen.getByRole("button", { name: "Lưu vai trò" }));
        expect(await screen.findByText("Đã cập nhật vai trò acc_1 thành invite.")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Trạng thái tài khoản"), { target: { value: "limited" } });
        fireEvent.change(screen.getByLabelText("Risk flags tài khoản"), { target: { value: "manual_review, daily_limit" } });
        await user.click(screen.getByRole("button", { name: "Lưu trạng thái" }));
        expect(await screen.findByText("Đã cập nhật trạng thái acc_1 thành limited.")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Mở Queue update_profile" }));
        await waitFor(() =>
            expect(onOpenQueueReview).toHaveBeenCalledWith({
                campaignId: "camp_mkt",
                type: "update_profile",
                status: "queued",
            }),
        );
    });
});
