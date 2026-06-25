import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InviteWorkbench } from "./InviteWorkbench";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

const pendingCandidate = {
    candidate_id: "inv_1",
    recipient_id: "uid_1",
    recipient_display_name: "Nguyen An",
    source_group_id: "src_healthy",
    source_group_name: "Nguon An Lanh",
    target_group_id: "tg_healthy",
    target_group_name: "Nhom An Lanh",
    target_link: "https://zalo.me/g/healthy",
    sending_account_id: "bot_1",
    campaign_id: "invite_june",
    template_key: "GR ĂN LÀNH - SỐNG KHỎE",
    message_text: "Chao An, minh moi ban vao nhom.",
    approval_status: "pending",
    risk_flags: ["missing_gender"],
    updated_at: "2026-06-23T08:00:00.000Z",
};

const approvedCandidate = {
    ...pendingCandidate,
    candidate_id: "inv_2",
    recipient_id: "uid_2",
    recipient_display_name: "Tran Binh",
    approval_status: "approved",
    risk_flags: [],
};

const secondPendingCandidate = {
    ...pendingCandidate,
    candidate_id: "inv_3",
    recipient_id: "uid_3",
    recipient_display_name: "Le Chi",
    message_text: "Chao Chi, minh moi ban vao nhom.",
    risk_flags: [],
};

afterEach(() => {
    vi.restoreAllMocks();
});

describe("InviteWorkbench", () => {
    it("loads account suggestions for invite enqueue without queueing", async () => {
        const phase1Accounts = [
            { account_id: "bot_1", display_name: "Mai Linh", role: "invite", status: "active" },
            { account_id: "bot_2", display_name: "Bao An", role: "friend", status: "warming" },
        ];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/accounts") {
                expect(init?.method).toBe("GET");
                return ok(phase1Accounts);
            }
            if (
                url === "/phase1/invite-candidates?limit=100" ||
                url === "/phase1/invite-source-groups" ||
                url === "/phase1/invite-target-groups" ||
                url === "/phase1/invite-events?limit=100"
            ) {
                expect(init?.method).toBe("GET");
                return ok([]);
            }
            if (url === "/phase1/invite-candidates/stats") {
                expect(init?.method).toBe("GET");
                return ok({});
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Invite account suggestions must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const { container } = render(<InviteWorkbench />);

        expect(await screen.findByText("2 account sẵn sàng chọn")).toBeInTheDocument();
        expect(screen.getByLabelText("Tài khoản enqueue")).toHaveAttribute("list", "campaign-account-options");
        expect(
            Array.from(container.querySelectorAll<HTMLOptionElement>("#campaign-account-options option")).map((option) => [
                option.value,
                option.label,
            ]),
        ).toEqual([
            ["bot_1", "Mai Linh - bot_1 - invite - active"],
            ["bot_2", "Bao An - bot_2 - friend - warming"],
        ]);
        expect(fetchMock).toHaveBeenCalledWith("/phase1/accounts", expect.objectContaining({ method: "GET" }));
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("loads invite workflow stats and event timeline without mutating queue state", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/phase1/invite-candidates?limit=100") return ok([pendingCandidate, approvedCandidate]);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    { source_group_id: "src_healthy", source_group_name: "Nguon An Lanh", status: "active" },
                    { source_group_id: "src_paused", source_group_name: "Nguon Tam Dung", status: "paused" },
                ]);
            }
            if (url === "/phase1/invite-target-groups") {
                return ok([
                    { target_group_id: "tg_healthy", target_group_name: "Nhom An Lanh", traffic_status: "ready" },
                ]);
            }
            if (url === "/phase1/invite-candidates/stats") {
                return ok({
                    total: 42,
                    by_status: { pending: 5, approved: 7, queued: 11, skipped: 2 },
                    by_cluster: { food: 20, health: 12 },
                    generated_today: 8,
                    queued_today: 4,
                    sent_today: 3,
                });
            }
            if (url === "/phase1/invite-events?limit=100") {
                return ok([
                    {
                        event_id: "evt_approved",
                        candidate_id: "inv_1",
                        event_type: "approved",
                        operator: "ops",
                        created_at: "2026-06-24T05:00:00.000Z",
                    },
                    {
                        event_id: "evt_queued",
                        candidate_id: "inv_2",
                        event_type: "queued",
                        created_at: "2026-06-24T04:00:00.000Z",
                    },
                ]);
            }
            if (url.includes("/approve") || url.includes("/enqueue-approved") || url.includes("/run-next")) {
                throw new Error(`Overview must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<InviteWorkbench />);

        const overview = await screen.findByLabelText("Invite workflow overview");
        expect(within(overview).getByText("42 ứng viên")).toBeInTheDocument();
        expect(within(overview).getByText("5 chờ duyệt")).toBeInTheDocument();
        expect(within(overview).getByText("11 đã xếp hàng")).toBeInTheDocument();
        expect(within(overview).getByText("1 / 1 nguồn-đích sẵn sàng")).toBeInTheDocument();
        expect(screen.getByLabelText("Invite workflow timeline")).toHaveTextContent("approved");
        expect(screen.getByLabelText("Invite workflow timeline")).toHaveTextContent("inv_1");
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("reviews invite candidates and keeps enqueue-approved as queue-only", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-candidates" || url === "/phase1/invite-candidates?limit=100") {
                return ok([pendingCandidate, approvedCandidate]);
            }
            if (url.startsWith("/phase1/invite-candidates?")) {
                expect(url).toContain("campaign_id=invite_june");
                expect(url).toContain("status=pending");
                expect(url).toContain("limit=50");
                return ok([pendingCandidate]);
            }
            if (url === "/phase1/invite-candidates/inv_1/approve") {
                expect(JSON.parse(String(init?.body))).toEqual({
                    override_risk: false,
                    sending_account_id: "bot_1",
                });
                return ok({ ...pendingCandidate, approval_status: "approved" });
            }
            if (url === "/phase1/invite-candidates/inv_1/skip") {
                expect(JSON.parse(String(init?.body))).toEqual({ reason: "duplicate lead" });
                return ok({ ...pendingCandidate, approval_status: "skipped" });
            }
            if (url === "/phase1/invite-candidates/enqueue-approved") {
                const body = JSON.parse(String(init?.body));
                expect(body).toEqual({
                    campaign_id: "invite_june",
                    account_id: "bot_1",
                    limit: 10,
                    delay_ms: 15000,
                    jitter_ms: 5000,
                });
                expect(body.run).not.toBe(true);
                return ok({
                    requested: 1,
                    enqueued: 1,
                    actions: [{ action_id: "act_1" }],
                    candidates: [{ ...approvedCandidate, action_id: "act_1", approval_status: "queued" }],
                    skipped: [],
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<InviteWorkbench />);

        expect(await screen.findByText("Nguyen An")).toBeInTheDocument();
        expect(screen.getAllByText("Chao An, minh moi ban vao nhom.").length).toBeGreaterThan(0);
        expect(screen.getByText("missing_gender")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "invite_june" } });
        fireEvent.change(screen.getByLabelText(/Lọc trạng thái/i), { target: { value: "pending" } });
        fireEvent.change(screen.getByLabelText(/Tải tối đa/i), { target: { value: "50" } });
        await user.click(screen.getByRole("button", { name: /Tải ứng viên/i }));

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledWith(
                "/phase1/invite-candidates?campaign_id=invite_june&status=pending&limit=50",
                expect.objectContaining({ method: "GET" }),
            );
        });

        const row = screen.getByText("Nguyen An").closest("tr");
        expect(row).toBeTruthy();
        await user.click(within(row as HTMLElement).getByRole("button", { name: /^Duyệt$/i }));
        await waitFor(() => {
            expect(screen.getByText(/Đã duyệt inv_1/i)).toBeInTheDocument();
        });

        fireEvent.change(screen.getByLabelText(/Lý do bỏ qua/i), { target: { value: "duplicate lead" } });
        await user.click(within(row as HTMLElement).getByRole("button", { name: /Bỏ qua/i }));
        await waitFor(() => {
            expect(screen.getByText(/Đã bỏ qua inv_1/i)).toBeInTheDocument();
        });

        fireEvent.change(screen.getByLabelText(/Tài khoản enqueue/i), { target: { value: "bot_1" } });
        await user.click(screen.getByRole("button", { name: /Xếp hàng approved/i }));
        await waitFor(() => {
            expect(screen.getByText(/Đã xếp hàng 1 action/i)).toBeInTheDocument();
        });
    });

    it("bulk reviews selected candidates and edits the selected message before queueing", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-candidates?limit=100") {
                return ok([pendingCandidate, secondPendingCandidate]);
            }
            if (url.endsWith("/approve")) {
                expect(JSON.parse(String(init?.body))).toMatchObject({ override_risk: false });
                return ok({ candidate_id: url.includes("inv_1") ? "inv_1" : "inv_3", approval_status: "approved" });
            }
            if (url.endsWith("/skip")) {
                expect(JSON.parse(String(init?.body))).toEqual({ reason: "not fit" });
                return ok({ candidate_id: url.includes("inv_1") ? "inv_1" : "inv_3", approval_status: "skipped" });
            }
            if (url === "/phase1/invite-candidates/inv_1/message") {
                expect(JSON.parse(String(init?.body))).toEqual({ message: "Tin nhan moi cho An" });
                return ok({ ...pendingCandidate, message_text: "Tin nhan moi cho An" });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<InviteWorkbench />);

        expect(await screen.findByText("Nguyen An")).toBeInTheDocument();
        await user.click(screen.getByLabelText("Chọn inv_1"));
        await user.click(screen.getByLabelText("Chọn inv_3"));

        await user.click(screen.getByRole("button", { name: /Duyệt đã chọn/i }));
        await waitFor(() => {
            expect(screen.getByText(/Đã duyệt 2\/2 ứng viên đã chọn/i)).toBeInTheDocument();
        });

        await user.click(screen.getByLabelText("Chọn inv_1"));
        await user.click(screen.getByLabelText("Chọn inv_3"));
        fireEvent.change(screen.getByLabelText(/Lý do bỏ qua/i), { target: { value: "not fit" } });
        await user.click(screen.getByRole("button", { name: /Bỏ qua đã chọn/i }));
        await waitFor(() => {
            expect(screen.getByText(/Đã bỏ qua 2\/2 ứng viên đã chọn/i)).toBeInTheDocument();
        });

        await user.selectOptions(screen.getByLabelText(/Candidate để sửa tin/i), "inv_1");
        fireEvent.change(screen.getByLabelText(/Message đang sửa/i), { target: { value: "Tin nhan moi cho An" } });
        await user.click(screen.getByRole("button", { name: /Lưu message/i }));
        await waitFor(() => {
            expect(screen.getByText(/Đã cập nhật message inv_1/i)).toBeInTheDocument();
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-candidates/inv_1/message",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("generates candidates from a selected source and target cluster", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-candidates?limit=100") return ok([]);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_food_1",
                        source_group_name: "Nguon F&B 1",
                        canonical_cluster: "food",
                        status: "active",
                    },
                    {
                        source_group_id: "src_trade_1",
                        source_group_name: "Nguon Trade",
                        canonical_cluster: "trade",
                        status: "active",
                    },
                ]);
            }
            if (url === "/phase1/invite-target-groups") {
                return ok([
                    {
                        target_group_id: "tg_food_1",
                        target_group_name: "Dich F&B 1",
                        canonical_cluster: "food",
                    },
                    {
                        target_group_id: "tg_food_2",
                        target_group_name: "Dich F&B 2",
                        canonical_cluster: "food",
                    },
                ]);
            }
            if (url === "/phase1/invite-candidates/generate") {
                expect(JSON.parse(String(init?.body))).toEqual({
                    campaign_id: "invite_food",
                    account_ids: [],
                    source_group_ids: ["src_food_1"],
                    target_group_ids: ["tg_food_1", "tg_food_2"],
                    per_source_limit: 5,
                    dry_run: true,
                });
                return ok({ generated: 3, dry_run: true });
            }
            if (url.includes("/enqueue-approved") || url.includes("/run-next")) {
                throw new Error(`Cluster dry-run must not enqueue or run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<InviteWorkbench />);

        expect(await screen.findByRole("option", { name: /food/i })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "invite_food" } });
        fireEvent.change(screen.getByLabelText(/Cụm vận hành/i), { target: { value: "food" } });
        fireEvent.change(screen.getByLabelText(/Per-source limit/i), { target: { value: "5" } });

        await user.click(screen.getByRole("button", { name: /Xem thử ứng viên/i }));

        await waitFor(() => {
            expect(screen.getByText(/Dry-run hoàn tất: 3 ứng viên/i)).toBeInTheDocument();
        });
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-candidates/generate",
            expect.objectContaining({ method: "POST" }),
        );
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("opens queue review for invite workflow actions after enqueue-approved", async () => {
        const openQueueReview = vi.fn();
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-candidates?limit=100") return ok([approvedCandidate]);
            if (url === "/phase1/invite-candidates?campaign_id=invite_june&limit=100") {
                return ok([{ ...approvedCandidate, action_id: "act_invite", approval_status: "queued" }]);
            }
            if (url === "/phase1/invite-source-groups" || url === "/phase1/invite-target-groups") return ok([]);
            if (url === "/phase1/invite-candidates/enqueue-approved") {
                expect(JSON.parse(String(init?.body))).toMatchObject({
                    campaign_id: "invite_june",
                    account_id: "bot_1",
                });
                return ok({
                    requested: 1,
                    enqueued: 1,
                    actions: [
                        {
                            action_id: "act_invite",
                            type: "send_message",
                            status: "approved",
                            account_id: "bot_1",
                            campaign_id: "invite_june",
                        },
                    ],
                    candidates: [{ ...approvedCandidate, action_id: "act_invite", approval_status: "queued" }],
                    skipped: [],
                });
            }
            if (url.includes("/run-next")) {
                throw new Error(`Invite queue handoff must not run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<InviteWorkbench onOpenQueueReview={openQueueReview} />);

        expect(await screen.findByText("Tran Binh")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "invite_june" } });
        fireEvent.change(screen.getByLabelText(/Tài khoản enqueue/i), { target: { value: "bot_1" } });

        await user.click(screen.getByRole("button", { name: /Xếp hàng approved/i }));
        expect(await screen.findByText(/Đã xếp hàng 1 action approved/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Mở hàng đợi invite/i }));

        expect(openQueueReview).toHaveBeenCalledWith({
            campaignId: "invite_june",
            type: "send_message",
            status: "approved",
        });
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });
});
