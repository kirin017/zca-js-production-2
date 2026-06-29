import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CampaignPage } from "./CampaignPage";
import type { AgentJob } from "./campaignTypes";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

function mockGroupMemberHandoffFetch() {
    return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url === "/phase1/dashboard") return ok({});
        if (url === "/phase1/group-candidates") {
            return ok([
                {
                    group_link: "https://zalo.me/g/abc",
                    group_id: "group_abc",
                    name: "Nhóm A",
                    member_count: 480,
                    score: 8,
                    status: "inspected",
                    recommended_action: "scan_members",
                },
            ]);
        }
        if (url === "/phase1/group-candidates/progress") {
            return ok({
                total_groups: 1,
                inspected_groups: 1,
                joined_groups: 0,
                member_rows: 2,
                queued_actions: 0,
                running_actions: 0,
                inspect_percent: 100,
            });
        }
        if (url === "/phase1/group-members?group_id=group_abc") {
            return ok([
                {
                    group_id: "group_abc",
                    zalo_uid: "uid_1",
                    name: "Tran Anh",
                    gender: "female",
                    stage: "new_lead",
                    source_id: "source_june",
                    updated_at: "2026-06-24T05:00:00.000Z",
                },
                {
                    group_id: "group_abc",
                    zalo_uid: "uid_2",
                    name: "Le Binh",
                    gender: "male",
                    stage: "warm",
                    source_id: "source_june",
                    updated_at: "2026-06-24T04:00:00.000Z",
                },
            ]);
        }
        if (url === "/phase1/accounts") {
            return ok([
                {
                    account_id: "bot_1",
                    display_name: "Lan Bot",
                    role: "campaign",
                    status: "active",
                },
            ]);
        }
        if (url === "/phase1/invite-source-groups" || url === "/phase1/invite-target-groups") return ok([]);
        if (url === "/phase1/friend-requests/stats") return ok({});
        if (url === "/phase1/group-invites/stats?limit=100") return ok({});
        if (init?.method && init.method !== "GET") {
            throw new Error(`UID handoff must stay read-only: ${url}`);
        }
        return ok([]);
    });
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("CampaignPage", () => {
    it("renders the approved campaign goals in order", () => {
        render(<CampaignPage />);
        const goalGrid = screen.getByLabelText("Mục tiêu chiến dịch");
        const cards = within(goalGrid).getAllByRole("button", {
            name: /Nhóm|Nguồn nhóm|Khách SĐT|Kéo thành viên|Mời nhóm|Kết bạn|Đăng bài|Nhắn tin|Tài khoản|CRM|Tác vụ tự động|Hàng đợi/i,
        });

        expect(cards.map((card) => card.textContent)).toEqual([
            expect.stringContaining("Nhóm"),
            expect.stringContaining("Nguồn nhóm"),
            expect.stringContaining("Khách SĐT"),
            expect.stringContaining("Kéo thành viên"),
            expect.stringContaining("Mời nhóm"),
            expect.stringContaining("Kết bạn"),
            expect.stringContaining("Đăng bài"),
            expect.stringContaining("Nhắn tin"),
            expect.stringContaining("Tài khoản"),
            expect.stringContaining("CRM"),
            expect.stringContaining("Tác vụ tự động"),
            expect.stringContaining("Hàng đợi"),
        ]);
    });

    it("opens CRM notifications, prefills sync from a notification, and syncs only on explicit submit", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/dashboard") return ok({});
            if (url === "/phase1/invite-source-groups" || url === "/phase1/invite-target-groups") return ok([]);
            if (url === "/phase1/zalo-crm/config") {
                return ok({
                    base_url_configured: false,
                    sync_path: "/api/zca-js/conversations/sync",
                    mock_allowed: true,
                    has_secret: false,
                    has_org_id: false,
                    has_api_key: false,
                    timeout_ms: 15000,
                });
            }
            if (url === "/phase1/notifications") {
                return ok([
                    {
                        notification_id: "noti_1",
                        type: "new_inbox",
                        account_id: "bot_1",
                        thread_id: "thread_1",
                        message: "Tin nhắn mới từ khách",
                        status: "sent",
                        created_at: "2026-06-25T07:00:00.000Z",
                        metadata: { event_id: "evt_1" },
                    },
                ]);
            }
            if (url === "/phase1/zalo-crm/sync-conversation" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ event_id: "evt_1", account_id: "bot_1" });
                return ok({ mode: "mock", payload: { event_id: "evt_1", account_id: "bot_1" } });
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`CRM view must not mutate without explicit submit: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /CRM\/Thông báo/i }));

        expect(await screen.findByRole("heading", { name: "CRM/Thông báo" })).toBeInTheDocument();
        expect(screen.getByText("Tin nhắn mới từ khách")).toBeInTheDocument();
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toHaveLength(0);

        await user.click(screen.getByRole("button", { name: "Đồng bộ notification noti_1" }));

        expect(screen.getByLabelText("Event ID đồng bộ")).toHaveValue("evt_1");
        expect(screen.getByLabelText("Account ID đồng bộ")).toHaveValue("bot_1");
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toHaveLength(0);

        await user.click(screen.getByRole("button", { name: "Đồng bộ ZaloCRM" }));

        await waitFor(() => {
            expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/phase1/zalo-crm/sync-conversation")).toHaveLength(1);
        });
        expect(await screen.findByText(/Đã gọi đồng bộ ZaloCRM/)).toBeInTheDocument();
    });

    it("saves webhook events and sends test notifications from the CRM workbench only on explicit clicks", async () => {
        let notifications: unknown[] = [];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/dashboard") return ok({});
            if (url === "/phase1/invite-source-groups" || url === "/phase1/invite-target-groups") return ok([]);
            if (url === "/phase1/zalo-crm/config") {
                return ok({
                    base_url_configured: false,
                    sync_path: "/api/zca-js/conversations/sync",
                    mock_allowed: true,
                    has_secret: false,
                    has_org_id: false,
                    has_api_key: false,
                    timeout_ms: 15000,
                });
            }
            if (url === "/phase1/notifications") return ok(notifications);
            if (url === "/phase1/webhooks/zalo-event" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    account_id: "bot_1",
                    thread_id: "thread_1",
                    thread_type: "user",
                    direction: "inbound",
                    message_text: "Xin chao",
                });
                notifications = [
                    {
                        notification_id: "noti_saved",
                        type: "new_inbox",
                        account_id: "bot_1",
                        thread_id: "thread_1",
                        message: "Webhook saved",
                        status: "sent",
                        created_at: "2026-06-25T07:01:00.000Z",
                        metadata: { event_id: "evt_saved" },
                    },
                ];
                return ok({
                    event: {
                        event_id: "evt_saved",
                        account_id: "bot_1",
                        thread_id: "thread_1",
                        thread_type: "user",
                    },
                    notification: notifications[0],
                });
            }
            if (url === "/phase1/notifications/test" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    type: "new_inbox",
                    account_id: "bot_1",
                    thread_id: "thread_1",
                    message: "Thông báo thử từ giao diện chiến dịch",
                });
                notifications = [
                    ...notifications,
                    {
                        notification_id: "noti_test",
                        type: "new_inbox",
                        account_id: "bot_1",
                        thread_id: "thread_1",
                        message: "Thông báo thử từ giao diện chiến dịch",
                        status: "sent",
                        created_at: "2026-06-25T07:05:00.000Z",
                    },
                ];
                return ok(notifications.at(-1));
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`CRM workbench must not mutate without explicit click: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /CRM\/Thông báo/i }));

        expect(await screen.findByRole("heading", { name: "CRM/Thông báo" })).toBeInTheDocument();
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/phase1/webhooks/zalo-event")).toHaveLength(0);
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/phase1/notifications/test")).toHaveLength(0);

        fireEvent.change(screen.getByLabelText("JSON sự kiện webhook"), {
            target: {
                value: JSON.stringify({
                    account_id: "bot_1",
                    thread_id: "thread_1",
                    thread_type: "user",
                    direction: "inbound",
                    message_text: "Xin chao",
                }),
            },
        });
        await user.click(screen.getByRole("button", { name: "Lưu / đồng bộ vào chiến dịch" }));

        expect(await screen.findByText("Đã lưu sự kiện vào chiến dịch.")).toBeInTheDocument();
        expect(screen.getByLabelText("Event ID đồng bộ")).toHaveValue("evt_saved");
        expect(screen.getByLabelText("Account ID đồng bộ")).toHaveValue("bot_1");
        await waitFor(() => {
            expect(screen.getByText("Webhook saved")).toBeInTheDocument();
        });

        await user.click(screen.getByRole("button", { name: "Gửi thông báo thử" }));

        await waitFor(() => {
            expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/phase1/notifications/test")).toHaveLength(1);
        });
        expect(await screen.findByText("Đã gửi thông báo thử.")).toBeInTheDocument();
        expect(screen.getByText("Thông báo thử từ giao diện chiến dịch")).toBeInTheDocument();
    });

    it("loads backend Phase 1 dashboard without mutating campaign state", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/dashboard") {
                expect(init?.method).toBe("GET");
                return ok({
                    generated_at: "2026-06-25T08:00:00.000Z",
                    accounts: { total: 3, risk: 1, by_status: { active: 2, limited: 1 } },
                    phone_leads: { total: 12, resolved: 7, by_stage: { new_lead: 5, ordered: 2 } },
                    group_candidates: {
                        total: 5,
                        inspected: 3,
                        priority: 2,
                        scanned_members: 42,
                        progress: { inspect_percent: 60 },
                    },
                    action_queue: {
                        total: 9,
                        by_status: { queued: 4, approved: 2, failed: 1, blocked: 1 },
                        by_type: { send_message: 3, post_group: 2 },
                    },
                    agent_jobs: { total: 4, queued: 2, running: 1 },
                    inbox: { new_notifications: 3, sla_overdue: 1 },
                    notifications: { total: 4 },
                    stage_funnel: { new_lead: 5, ordered: 2 },
                });
            }
            if (url === "/phase1/invite-source-groups" || url === "/phase1/invite-target-groups") {
                return ok([]);
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Dashboard render must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<CampaignPage />);

        const dashboard = await screen.findByLabelText("Tổng quan Sales");
        expect(within(dashboard).getByText("3 tài khoản")).toBeInTheDocument();
        expect(within(dashboard).getByText("1 cần chú ý")).toBeInTheDocument();
        expect(within(dashboard).getByText("12 SĐT")).toBeInTheDocument();
        expect(within(dashboard).getByText("7 đã dò")).toBeInTheDocument();
        expect(within(dashboard).getByText("42 thành viên")).toBeInTheDocument();
        expect(within(dashboard).getByText("9 thao tác")).toBeInTheDocument();
        expect(within(dashboard).getByText("4 chờ duyệt")).toBeInTheDocument();
        expect(within(dashboard).getByText("2 đã duyệt")).toBeInTheDocument();
        expect(within(dashboard).getByText("2 lỗi/chặn")).toBeInTheDocument();
        expect(within(dashboard).getByText("2 chờ chạy")).toBeInTheDocument();
        expect(within(dashboard).getByText("1 đang chạy")).toBeInTheDocument();
        expect(within(dashboard).getByText("3 inbox mới")).toBeInTheDocument();
        expect(within(dashboard).getByText("1 quá hạn")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/run-next"))).toBe(false);
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("manages Phase 1 agent jobs without auto-claiming or auto-completing", async () => {
        const queuedJob: AgentJob = {
            job_id: "job_generate_1",
            type: "generate_content",
            status: "queued",
            priority: 80,
            campaign_id: "camp_content",
            account_id: "bot_1",
            assigned_agent: "agent_mkt",
            requested_by: "operator",
            input: { brief: "group post" },
            depends_on: ["job_source_1"],
            action_ids: [],
            created_at: "2026-06-24T08:00:00.000Z",
            updated_at: "2026-06-24T08:00:00.000Z",
        };
        let jobs: AgentJob[] = [queuedJob];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url.startsWith("/phase1/agent-jobs") && (!init || init.method === "GET")) return ok(jobs);
            if (url === "/phase1/agent-jobs/claim" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ job_id: "job_generate_1", agent_id: "agent_mkt" });
                jobs = [{ ...queuedJob, status: "running", claimed_by: "agent_mkt", attempt_count: 1 }];
                return ok(jobs[0]);
            }
            if (url === "/phase1/agent-jobs/job_generate_1/complete" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ output: { saved: 3 }, action_ids: ["act_post_1"] });
                jobs = [{ ...jobs[0], status: "success", output: { saved: 3 }, action_ids: ["act_post_1"] }];
                return ok(jobs[0]);
            }
            if (url === "/phase1/agent-jobs/job_generate_1/requeue" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    priority: 60,
                    assigned_agent: "agent_ops",
                    reason: "Retry sheet fixed",
                });
                jobs = [{ ...queuedJob, priority: 60, assigned_agent: "agent_ops", reason: "Retry sheet fixed" }];
                return ok(jobs[0]);
            }
            if (url.includes("/claim") || url.includes("/complete") || url.includes("/requeue")) {
                throw new Error(`Unexpected agent job write: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Tác vụ tự động/i }));

        expect(await screen.findByRole("heading", { name: "Tác vụ tự động" })).toBeInTheDocument();
        expect(screen.getByText("job_generate_1")).toBeInTheDocument();
        expect(screen.getAllByText("generate_content").length).toBeGreaterThan(0);
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/phase1/agent-jobs/claim")).toHaveLength(0);
        expect(fetchMock.mock.calls.filter(([url]) => String(url).includes("/complete"))).toHaveLength(0);

        fireEvent.change(screen.getByLabelText("Người xử lý"), { target: { value: "agent_mkt" } });
        await user.click(screen.getByRole("button", { name: "Nhận việc job_generate_1" }));

        expect(await screen.findByText("Đã nhận job_generate_1 cho agent_mkt.")).toBeInTheDocument();
        expect(screen.getAllByText("running").length).toBeGreaterThan(0);

        fireEvent.change(screen.getByLabelText("Kết quả JSON"), { target: { value: '{"saved":3}' } });
        fireEvent.change(screen.getByLabelText("Mã thao tác liên quan"), { target: { value: "act_post_1" } });
        await user.click(screen.getByRole("button", { name: "Hoàn tất việc job_generate_1" }));

        expect(await screen.findByText("Đã hoàn tất job_generate_1.")).toBeInTheDocument();
        expect(screen.getAllByText("success").length).toBeGreaterThan(0);

        fireEvent.change(screen.getByLabelText("Độ ưu tiên khi chạy lại"), { target: { value: "60" } });
        fireEvent.change(screen.getByLabelText("Giao lại cho"), { target: { value: "agent_ops" } });
        fireEvent.change(screen.getByLabelText("Ghi chú hoặc lỗi"), { target: { value: "Retry sheet fixed" } });
        await user.click(screen.getByRole("button", { name: "Chạy lại việc job_generate_1" }));

        expect(await screen.findByText("Đã đưa lại job_generate_1 vào hàng đợi.")).toBeInTheDocument();
        expect(screen.getAllByText("queued").length).toBeGreaterThan(0);
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/phase1/action-queue/run-next"), expect.anything());
    });

    it("opens fresh agent job detail without running lifecycle actions", async () => {
        const listedJob: AgentJob = {
            job_id: "job/detail",
            type: "generate_content",
            status: "running",
            priority: 70,
            campaign_id: "camp_content",
            account_id: "bot_1",
            assigned_agent: "agent_mkt",
            requested_by: "operator",
            input: { brief: "list snapshot" },
            depends_on: ["job_source_1"],
            action_ids: [],
            created_at: "2026-06-24T08:00:00.000Z",
            updated_at: "2026-06-24T08:00:00.000Z",
        };
        const detailJob: AgentJob = {
            ...listedJob,
            input: { brief: "detail route" },
            output: { saved: 2, reviewer: "MKT" },
            action_ids: ["act_post_1"],
            updated_at: "2026-06-24T09:00:00.000Z",
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/agent-jobs?limit=200" && (!init || init.method === "GET")) return ok([listedJob]);
            if (url === "/phase1/agent-jobs/job%2Fdetail" && (!init || init.method === "GET")) return ok(detailJob);
            if (init?.method && init.method !== "GET") {
                throw new Error(`Agent job detail must be read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Tác vụ tự động/i }));
        expect(await screen.findByText("job/detail")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Xem chi tiết việc job/detail" }));

        expect(await screen.findByText("Đã tải chi tiết job/detail.")).toBeInTheDocument();
        expect(screen.getByText(/detail route/i)).toBeInTheDocument();
        expect(screen.getByText(/act_post_1/i)).toBeInTheDocument();
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/phase1/agent-jobs/job%2Fdetail")).toHaveLength(1);
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/phase1/agent-jobs/claim")).toHaveLength(0);
        expect(fetchMock.mock.calls.filter(([url]) => String(url).includes("/complete"))).toHaveLength(0);
        expect(fetchMock.mock.calls.filter(([url]) => String(url).includes("/requeue"))).toHaveLength(0);
    });

    it("opens the selected goal workbench", async () => {
        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Kéo thành viên/i }));

        expect(screen.getByRole("heading", { name: "Kéo thành viên" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Campaign ID/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Xem thử ứng viên/i })).toBeInTheDocument();
    });

    it("imports phone leads and opens the queue filtered to resolve_phone actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/phone-leads") {
                return ok([
                    {
                        phone: "84900000000",
                        stage: "new_lead",
                        source_id: "old_source",
                        updated_at: "2026-06-23T07:00:00.000Z",
                    },
                ]);
            }
            if (url === "/phase1/phone-leads/import" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    text: "0901000001\n0912000002",
                    source_id: "source_phone",
                    campaign_id: "phone_june",
                    segment: "mẹ bỉm",
                });
                return ok({
                    imported: 2,
                    phone_leads: [
                        {
                            phone: "84901000001",
                            stage: "new_lead",
                            source_id: "source_phone",
                            segment: "mẹ bỉm",
                            updated_at: "2026-06-24T06:00:00.000Z",
                        },
                        {
                            phone: "84912000002",
                            zalo_uid: "uid_2",
                            profile_name: "Tran Binh",
                            friend_status: "none",
                            stage: "engaged",
                            source_id: "source_phone",
                            segment: "mẹ bỉm",
                            updated_at: "2026-06-24T06:01:00.000Z",
                        },
                    ],
                });
            }
            if (url === "/phase1/phone-leads/resolve" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    account_id: "bot_1",
                    phones: ["0901000001", "0912000002"],
                    campaign_id: "phone_june",
                    limit: 2,
                    run: false,
                });
                return ok({
                    enqueued: 2,
                    actions: [
                        {
                            action_id: "act_phone",
                            type: "resolve_phone",
                            status: "queued",
                            account_id: "bot_1",
                            campaign_id: "phone_june",
                            target_type: "phone",
                            target_id: "84901000001",
                        },
                    ],
                    executed: [],
                });
            }
            if (url === "/phase1/action-queue") {
                return ok([
                    {
                        action_id: "act_phone",
                        type: "resolve_phone",
                        status: "queued",
                        account_id: "bot_1",
                        campaign_id: "phone_june",
                        target_type: "phone",
                        target_id: "84901000001",
                    },
                    {
                        action_id: "act_msg",
                        type: "send_message",
                        status: "queued",
                        account_id: "bot_1",
                        campaign_id: "phone_june",
                        target_type: "user",
                        target_id: "uid_1",
                    },
                ]);
            }
            if (url.includes("/run-next")) {
                throw new Error(`Phone lead resolve must not run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Khách SĐT/i }));
        expect(await screen.findByRole("heading", { name: "Khách SĐT" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Số điện thoại"), { target: { value: "0901000001\n0912000002" } });
        fireEvent.change(screen.getByLabelText("Tài khoản dò Zalo"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Nguồn SĐT"), { target: { value: "source_phone" } });
        fireEvent.change(screen.getByLabelText("Campaign SĐT"), { target: { value: "phone_june" } });
        fireEvent.change(screen.getByLabelText("Phân khúc SĐT"), { target: { value: "mẹ bỉm" } });
        fireEvent.change(screen.getByLabelText("Giới hạn dò"), { target: { value: "2" } });

        await user.click(screen.getByRole("button", { name: "Nhập SĐT" }));
        expect(await screen.findByText(/Đã nhập 2 số/i)).toBeInTheDocument();
        expect(screen.getByText("84901000001")).toBeInTheDocument();
        expect(screen.getByText("Tran Binh")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Xếp hàng dò Zalo" }));
        expect(await screen.findByText(/Đã xếp hàng 2 action resolve_phone/i)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Mở hàng đợi dò SĐT/i }));

        expect(await screen.findByRole("heading", { name: "Hàng đợi/Kiểm lỗi" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Campaign ID/i)).toHaveValue("phone_june");
        expect(screen.getByLabelText(/Lọc loại/i)).toHaveValue("resolve_phone");
        expect(screen.getByLabelText(/Lọc trạng thái/i)).toHaveValue("queued");
        await waitFor(() => {
            expect(screen.getByText("act_phone")).toBeInTheDocument();
        });
        expect(screen.queryByText("act_msg")).not.toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("opens fresh phone lead detail without resolving or converting leads", async () => {
        const listedLead = {
            phone: "84901000001",
            stage: "new_lead",
            source_id: "source_phone",
            updated_at: "2026-06-24T06:00:00.000Z",
        };
        const detailLead = {
            ...listedLead,
            zalo_uid: "uid_1",
            profile_name: "Detail Lead",
            friend_status: "none",
            segment: "mẹ bỉm",
            stage: "engaged",
            raw: { note: "detail route" },
            updated_at: "2026-06-24T07:00:00.000Z",
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/phone-leads" && (!init || init.method === "GET")) return ok([listedLead]);
            if (url === "/phase1/phone-leads/84901000001" && (!init || init.method === "GET")) return ok(detailLead);
            if (url.includes("/resolve") || url.includes("/convert") || url.includes("/run-next") || init?.method === "POST") {
                throw new Error(`Phone detail must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Khách SĐT/i }));
        expect(await screen.findByText("84901000001")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Mở detail SĐT 84901000001" }));

        expect(await screen.findByText("Đã tải detail SĐT 84901000001.")).toBeInTheDocument();
        const detailPanel = screen.getByText("JSON khách SĐT").closest(".phone-lead-detail-panel") as HTMLElement;
        expect(within(detailPanel).getByText(/Detail Lead/i)).toBeInTheDocument();
        expect(within(detailPanel).getByText(/detail route/i)).toBeInTheDocument();
        expect(fetchMock.mock.calls.filter(([url]) => String(url) === "/phase1/phone-leads/84901000001")).toHaveLength(1);
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/resolve"))).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/convert"))).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/run-next"))).toBe(false);
    });

    it("requires confirmation before running live phone lead conversion", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/phone-leads") return ok([]);
            if (url === "/phase1/phone-leads/convert" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    account_id: "bot_1",
                    text: "0901000001\n0912000002",
                    source_id: "source_phone",
                    campaign_id: "phone_june",
                    segment: "mẹ bỉm",
                    limit: 2,
                });
                return ok({
                    imported: 2,
                    enqueued: 2,
                    executed: [{ action_id: "act_phone", status: "success" }],
                    phone_leads: [
                        {
                            phone: "84901000001",
                            zalo_uid: "uid_1",
                            profile_name: "Nguyen An",
                            stage: "new_lead",
                            source_id: "source_phone",
                            segment: "mẹ bỉm",
                            updated_at: "2026-06-24T06:02:00.000Z",
                        },
                        {
                            phone: "84912000002",
                            stage: "new_lead",
                            source_id: "source_phone",
                            segment: "mẹ bỉm",
                            updated_at: "2026-06-24T06:03:00.000Z",
                        },
                    ],
                });
            }
            if (url.includes("/run-next")) {
                throw new Error(`Phone lead convert must not call run-next directly: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Khách SĐT/i }));
        expect(await screen.findByRole("heading", { name: "Khách SĐT" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Số điện thoại"), { target: { value: "0901000001\n0912000002" } });
        fireEvent.change(screen.getByLabelText("Tài khoản dò Zalo"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Nguồn SĐT"), { target: { value: "source_phone" } });
        fireEvent.change(screen.getByLabelText("Campaign SĐT"), { target: { value: "phone_june" } });
        fireEvent.change(screen.getByLabelText("Phân khúc SĐT"), { target: { value: "mẹ bỉm" } });
        fireEvent.change(screen.getByLabelText("Giới hạn dò"), { target: { value: "2" } });

        await user.click(screen.getByRole("button", { name: "Chạy dò SĐT → Zalo" }));
        expect(screen.getByText(/Xác nhận chạy dò SĐT sang Zalo cho 2 số/i)).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/phone-leads/convert",
            expect.objectContaining({ method: "POST" }),
        );

        await user.click(screen.getByRole("button", { name: "Xác nhận dò SĐT → Zalo" }));
        expect(await screen.findByText(/Đã dò 2 SĐT, hiện có 1 Zalo/i)).toBeInTheDocument();
        expect(screen.getByText("uid_1")).toBeInTheDocument();
        expect(screen.getByText("Nguyen An")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("loads account suggestions for phone lead and group setup without starting work", async () => {
        const phase1Accounts = [
            { account_id: "bot_1", display_name: "Mai Linh", role: "scan", status: "active" },
            { account_id: "bot_2", display_name: "Bao An", role: "friend", status: "warming" },
        ];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/dashboard") return ok({});
            if (url === "/phase1/phone-leads") return ok([]);
            if (url === "/phase1/group-candidates") return ok([]);
            if (url === "/phase1/group-candidates/progress") return ok({ total_groups: 0, member_rows: 0 });
            if (url === "/phase1/accounts") return ok(phase1Accounts);
            if (init?.method && init.method !== "GET") {
                throw new Error(`Opening setup screens must not write: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        const { container } = render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Khách SĐT/i }));
        expect(await screen.findByRole("heading", { name: "Khách SĐT" })).toBeInTheDocument();
        expect(await screen.findByText("2 account sẵn sàng chọn")).toBeInTheDocument();
        expect(screen.getByLabelText("Tài khoản dò Zalo")).toHaveAttribute("list", "campaign-account-options");
        let options = Array.from(container.querySelectorAll<HTMLOptionElement>("#campaign-account-options option"));
        expect(options.map((option) => [option.value, option.label])).toEqual([
            ["bot_1", "Mai Linh - bot_1 - scan - active"],
            ["bot_2", "Bao An - bot_2 - friend - warming"],
        ]);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        expect(await screen.findByText("2 account sẵn sàng chọn")).toBeInTheDocument();
        expect(screen.getByLabelText("Tài khoản kiểm tra")).toHaveAttribute("list", "campaign-account-options");
        options = Array.from(container.querySelectorAll<HTMLOptionElement>("#campaign-account-options option"));
        expect(options.map((option) => [option.value, option.label])).toEqual([
            ["bot_1", "Mai Linh - bot_1 - scan - active"],
            ["bot_2", "Bao An - bot_2 - friend - warming"],
        ]);
        expect(fetchMock).toHaveBeenCalledWith("/phase1/accounts", expect.objectContaining({ method: "GET" }));
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("previews and queues group invite actions without running them", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-invites/stats?limit=100") {
                return ok({
                    total: 1,
                    by_status: { approved: 1 },
                    by_account: [{ account_id: "bot_1", total: 1, approved: 1 }],
                    recent: [{ action_id: "old_invite", type: "invite_group", status: "approved" }],
                });
            }
            if (url === "/phase1/group-invites/batch" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                expect(body).toMatchObject({
                    account_id: "bot_1",
                    target_group_id: "tg_existing",
                    uids: ["111", "222", "333"],
                    limit: 2,
                    delay_ms: 60000,
                    jitter_ms: 15000,
                    campaign_id: "group_invite_june",
                    run: false,
                });
                if (body.dry_run === false) {
                    expect(body).toMatchObject({ auto_approve: false });
                }

                if (body.dry_run) {
                    return ok({
                        mode: "dry_run",
                        requested: 3,
                        selected: 2,
                        source: "uids",
                        target_group_id: "tg_existing",
                        uids: ["111", "222"],
                        rate_limit: {
                            delay_ms: 60000,
                            jitter_ms: 15000,
                            daily_limit: 20,
                            remaining_today: 18,
                        },
                    });
                }

                return ok({
                    requested: 3,
                    enqueued: 2,
                    source: "uids",
                    target_group_id: "tg_existing",
                    actions: [
                        {
                            action_id: "act_group_invite",
                            type: "invite_group",
                            status: "queued",
                            account_id: "bot_1",
                            campaign_id: "group_invite_june",
                            target_type: "user",
                            target_id: "111",
                        },
                    ],
                    executed: [],
                    rate_limit: {
                        delay_ms: 60000,
                        jitter_ms: 15000,
                        daily_limit: 20,
                        remaining_today: 18,
                    },
                });
            }
            if (url === "/phase1/action-queue") {
                return ok([
                    {
                        action_id: "act_group_invite",
                        type: "invite_group",
                        status: "queued",
                        account_id: "bot_1",
                        campaign_id: "group_invite_june",
                        target_type: "user",
                        target_id: "111",
                    },
                    {
                        action_id: "act_post",
                        type: "post_group",
                        status: "approved",
                        account_id: "bot_1",
                        campaign_id: "post_june",
                        target_type: "group",
                        target_id: "gid_1",
                    },
                ]);
            }
            if (url.includes("/run-next")) {
                throw new Error(`Group invite workflow must not run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Mời nhóm/i }));
        expect(await screen.findByRole("heading", { name: "Mời nhóm" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Tài khoản mời"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("ID nhóm đích"), { target: { value: "tg_existing" } });
        fireEvent.change(screen.getByLabelText("UID cần mời"), { target: { value: "111\n222\n333" } });
        fireEvent.change(screen.getByLabelText("Giới hạn"), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText("Campaign mời nhóm"), { target: { value: "group_invite_june" } });

        await user.click(screen.getByRole("button", { name: "Xem thử mời nhóm" }));
        expect(await screen.findByText(/Xem thử OK: chọn 2\/3 UID/i)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Tạo queue mời nhóm" }));
        expect(await screen.findByText(/Đã tạo 2 action invite_group queued/i)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Mở hàng đợi invite_group/i }));

        expect(await screen.findByRole("heading", { name: "Hàng đợi/Kiểm lỗi" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Campaign ID/i)).toHaveValue("group_invite_june");
        expect(screen.getByLabelText(/Lọc loại/i)).toHaveValue("invite_group");
        expect(screen.getByLabelText(/Lọc trạng thái/i)).toHaveValue("queued");
        await waitFor(() => {
            expect(screen.getByText("act_group_invite")).toBeInTheDocument();
        });
        expect(screen.queryByText("act_post")).not.toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("loads account suggestions for group invite and friend request setup without queueing batches", async () => {
        const phase1Accounts = [
            { account_id: "bot_1", display_name: "Mai Linh", role: "invite", status: "active" },
            { account_id: "bot_2", display_name: "Bao An", role: "friend", status: "warming" },
        ];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-invites/stats?limit=100") return ok({});
            if (url === "/phase1/friend-requests/stats") return ok({});
            if (url === "/phase1/accounts") return ok(phase1Accounts);
            if (url.includes("/batch") || url.includes("/action-queue/run-next")) {
                throw new Error(`Opening setup screens must stay read-only: ${url}`);
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Opening setup screens must not write: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        const { container } = render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Mời nhóm/i }));
        expect(await screen.findByRole("heading", { name: "Mời nhóm" })).toBeInTheDocument();
        expect(await screen.findByText("2 account sẵn sàng chọn")).toBeInTheDocument();
        expect(screen.getByLabelText("Tài khoản mời")).toHaveAttribute("list", "campaign-account-options");

        let options = Array.from(container.querySelectorAll<HTMLOptionElement>("#campaign-account-options option"));
        expect(options.map((option) => [option.value, option.label])).toEqual([
            ["bot_1", "Mai Linh - bot_1 - invite - active"],
            ["bot_2", "Bao An - bot_2 - friend - warming"],
        ]);

        await user.click(screen.getByRole("button", { name: /Kết bạn/i }));
        expect(await screen.findByRole("heading", { name: "Kết bạn" })).toBeInTheDocument();
        expect(await screen.findByText("2 account sẵn sàng chọn")).toBeInTheDocument();
        expect(screen.getByLabelText("Tài khoản kết bạn")).toHaveAttribute("list", "campaign-account-options");
        options = Array.from(container.querySelectorAll<HTMLOptionElement>("#campaign-account-options option"));
        expect(options.map((option) => [option.value, option.label])).toEqual([
            ["bot_1", "Mai Linh - bot_1 - invite - active"],
            ["bot_2", "Bao An - bot_2 - friend - warming"],
        ]);

        expect(fetchMock).toHaveBeenCalledWith("/phase1/accounts", expect.objectContaining({ method: "GET" }));
        expect(fetchMock.mock.calls.some(([input]) => String(input).includes("/batch"))).toBe(false);
    });

    it("previews and queues friend request actions without running them", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/friend-requests/stats") {
                return ok({
                    total: 1,
                    by_status: { approved: 1 },
                    pending: 1,
                    success: 0,
                    failed: 0,
                    accounts: [{ account_id: "bot_1", total: 1, approved: 1, remaining_today: 19 }],
                });
            }
            if (url === "/phase1/friend-requests/batch" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                expect(body).toMatchObject({
                    account_id: "bot_1",
                    group_id: "src_group",
                    uids: ["111", "222", "333"],
                    limit: 2,
                    delay_ms: 60000,
                    jitter_ms: 15000,
                    campaign_id: "friend_june",
                    message: "Xin chào, mình muốn kết bạn.",
                    run: false,
                });
                if (body.dry_run === false) {
                    expect(body).toMatchObject({ auto_approve: false });
                }

                if (body.dry_run) {
                    return ok({
                        mode: "dry_run",
                        requested: 3,
                        selected: 2,
                        source: "uids",
                        group_id: "src_group",
                        uids: ["111", "222"],
                        message: "Xin chào, mình muốn kết bạn.",
                        rate_limit: {
                            delay_ms: 60000,
                            jitter_ms: 15000,
                            daily_limit: 20,
                            remaining_today: 18,
                        },
                    });
                }

                return ok({
                    requested: 3,
                    enqueued: 2,
                    source: "uids",
                    group_id: "src_group",
                    actions: [
                        {
                            action_id: "act_friend",
                            type: "send_friend_request",
                            status: "queued",
                            account_id: "bot_1",
                            campaign_id: "friend_june",
                            target_type: "user",
                            target_id: "111",
                        },
                    ],
                    executed: [],
                    rate_limit: {
                        delay_ms: 60000,
                        jitter_ms: 15000,
                        daily_limit: 20,
                        remaining_today: 18,
                    },
                });
            }
            if (url === "/phase1/action-queue") {
                return ok([
                    {
                        action_id: "act_friend",
                        type: "send_friend_request",
                        status: "queued",
                        account_id: "bot_1",
                        campaign_id: "friend_june",
                        target_type: "user",
                        target_id: "111",
                    },
                    {
                        action_id: "act_group_invite",
                        type: "invite_group",
                        status: "approved",
                        account_id: "bot_1",
                        campaign_id: "group_invite_june",
                        target_type: "user",
                        target_id: "111",
                    },
                ]);
            }
            if (url.includes("/run-next")) {
                throw new Error(`Friend request workflow must not run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Kết bạn/i }));
        expect(await screen.findByRole("heading", { name: "Kết bạn" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Tài khoản kết bạn"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Nhóm đã quét"), { target: { value: "src_group" } });
        fireEvent.change(screen.getByLabelText("UID kết bạn"), { target: { value: "111\n222\n333" } });
        fireEvent.change(screen.getByLabelText("Giới hạn kết bạn"), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText("Campaign kết bạn"), { target: { value: "friend_june" } });
        fireEvent.change(screen.getByLabelText("Tin nhắn kết bạn"), {
            target: { value: "Xin chào, mình muốn kết bạn." },
        });

        await user.click(screen.getByRole("button", { name: "Xem thử kết bạn" }));
        expect(await screen.findByText(/Xem thử OK: chọn 2\/3 UID/i)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Tạo queue kết bạn" }));
        expect(await screen.findByText(/Đã tạo 2 action send_friend_request queued/i)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Mở hàng đợi kết bạn/i }));

        expect(await screen.findByRole("heading", { name: "Hàng đợi/Kiểm lỗi" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Campaign ID/i)).toHaveValue("friend_june");
        expect(screen.getByLabelText(/Lọc loại/i)).toHaveValue("send_friend_request");
        expect(screen.getByLabelText(/Lọc trạng thái/i)).toHaveValue("queued");
        await waitFor(() => {
            expect(screen.getByText("act_friend")).toBeInTheDocument();
        });
        expect(screen.queryByText("act_group_invite")).not.toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("imports group links and queues inspection without running actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/old",
                        group_id: "old",
                        name: "Nhóm cũ",
                        member_count: 120,
                        score: 4,
                        status: "new",
                        recommended_action: "review",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") {
                return ok({
                    total_groups: 1,
                    inspected_groups: 0,
                    joined_groups: 0,
                    member_rows: 0,
                    queued_actions: 0,
                    running_actions: 0,
                    inspect_percent: 0,
                });
            }
            if (url === "/phase1/group-candidates/import" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                expect(body).toEqual({
                    text: "https://zalo.me/g/abc\nhttps://zalo.me/g/def",
                    source_id: "source_june",
                    campaign_id: "groups_june",
                    keywords: ["healthy", "mẹ bỉm"],
                    pain_signals: ["đau họng"],
                });
                return ok({
                    imported: 2,
                    group_candidates: [
                        {
                            group_link: "https://zalo.me/g/abc",
                            group_id: "abc",
                            name: "Nhóm A",
                            member_count: 400,
                            score: 7,
                            status: "new",
                            recommended_action: "inspect",
                        },
                        {
                            group_link: "https://zalo.me/g/def",
                            group_id: "def",
                            name: "Nhóm B",
                            member_count: 240,
                            score: 5,
                            status: "new",
                            recommended_action: "inspect",
                        },
                    ],
                });
            }
            if (url === "/phase1/group-candidates/inspect" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                expect(body).toEqual({
                    account_id: "bot_1",
                    links: ["https://zalo.me/g/abc", "https://zalo.me/g/def"],
                    campaign_id: "groups_june",
                    limit: 2,
                    run: false,
                });
                return ok({
                    enqueued: 2,
                    actions: [
                        {
                            action_id: "act_inspect_group",
                            type: "inspect_group",
                            status: "queued",
                            account_id: "bot_1",
                            campaign_id: "groups_june",
                            target_type: "group_link",
                            target_id: "https://zalo.me/g/abc",
                        },
                    ],
                    executed: [],
                });
            }
            if (url === "/phase1/action-queue") {
                return ok([
                    {
                        action_id: "act_inspect_group",
                        type: "inspect_group",
                        status: "queued",
                        account_id: "bot_1",
                        campaign_id: "groups_june",
                        target_type: "group_link",
                        target_id: "https://zalo.me/g/abc",
                    },
                    {
                        action_id: "act_friend",
                        type: "send_friend_request",
                        status: "queued",
                        account_id: "bot_1",
                        campaign_id: "groups_june",
                        target_type: "user",
                        target_id: "111",
                    },
                ]);
            }
            if (url.includes("/run-next")) {
                throw new Error(`Group inspect workflow must not run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Link nhóm"), {
            target: { value: "https://zalo.me/g/abc\nhttps://zalo.me/g/def" },
        });
        fireEvent.change(screen.getByLabelText("Tài khoản kiểm tra"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Mã chiến dịch nhóm"), { target: { value: "groups_june" } });
        fireEvent.change(screen.getByLabelText("Nguồn"), { target: { value: "source_june" } });
        fireEvent.change(screen.getByLabelText("Từ khóa/ngách"), { target: { value: "healthy, mẹ bỉm" } });
        fireEvent.change(screen.getByLabelText("Tín hiệu nhu cầu"), { target: { value: "đau họng" } });
        fireEvent.change(screen.getByLabelText("Giới hạn kiểm tra"), { target: { value: "2" } });

        await user.click(screen.getByRole("button", { name: "Nhập link nhóm" }));
        expect(await screen.findByText(/Đã nhập 2 nhóm/i)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Xếp hàng kiểm tra" }));
        expect(await screen.findByText(/Đã xếp hàng 2 action inspect_group/i)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Mở hàng đợi kiểm tra" }));

        expect(await screen.findByRole("heading", { name: "Hàng đợi/Kiểm lỗi" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Campaign ID/i)).toHaveValue("groups_june");
        expect(screen.getByLabelText(/Lọc loại/i)).toHaveValue("inspect_group");
        expect(screen.getByLabelText(/Lọc trạng thái/i)).toHaveValue("queued");
        await waitFor(() => {
            expect(screen.getByText("act_inspect_group")).toBeInTheDocument();
        });
        expect(screen.queryByText("act_friend")).not.toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("queues group member scan actions without running scans", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/abc",
                        group_id: "group_abc",
                        name: "Nhóm A",
                        member_count: 480,
                        score: 8,
                        status: "inspected",
                        recommended_action: "scan_members",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") {
                return ok({
                    total_groups: 1,
                    inspected_groups: 1,
                    joined_groups: 0,
                    member_rows: 0,
                    queued_actions: 0,
                    running_actions: 0,
                    inspect_percent: 100,
                });
            }
            if (url === "/phase1/group-candidates/group_abc/scan-members" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                expect(body).toEqual({
                    account_id: "bot_1",
                    campaign_id: "groups_june",
                    max_members: 300,
                    join_before_scan: true,
                    run: false,
                });
                return ok({
                    action: {
                        action_id: "act_scan_members",
                        type: "scan_group_member",
                        status: "queued",
                        account_id: "bot_1",
                        campaign_id: "groups_june",
                        target_type: "group",
                        target_id: "group_abc",
                    },
                    joined: [],
                    executed: undefined,
                });
            }
            if (url === "/phase1/action-queue") {
                return ok([
                    {
                        action_id: "act_scan_members",
                        type: "scan_group_member",
                        status: "queued",
                        account_id: "bot_1",
                        campaign_id: "groups_june",
                        target_type: "group",
                        target_id: "group_abc",
                    },
                    {
                        action_id: "act_inspect_group",
                        type: "inspect_group",
                        status: "queued",
                        account_id: "bot_1",
                        campaign_id: "groups_june",
                        target_type: "group_link",
                        target_id: "https://zalo.me/g/abc",
                    },
                ]);
            }
            if (url.includes("/run-next")) {
                throw new Error(`Group scan workflow must not run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Tài khoản kiểm tra"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Mã chiến dịch nhóm"), { target: { value: "groups_june" } });
        fireEvent.change(screen.getByLabelText("Nhóm cần quét"), { target: { value: "group_abc" } });
        fireEvent.change(screen.getByLabelText("Tối đa thành viên"), { target: { value: "300" } });
        await user.click(screen.getByLabelText("Vào nhóm trước khi quét"));

        await user.click(screen.getByRole("button", { name: "Xếp hàng quét thành viên" }));
        expect(await screen.findByText(/Đã xếp hàng 1 action scan_group_member/i)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Mở hàng đợi quét" }));

        expect(await screen.findByRole("heading", { name: "Hàng đợi/Kiểm lỗi" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Campaign ID/i)).toHaveValue("groups_june");
        expect(screen.getByLabelText(/Lọc loại/i)).toHaveValue("scan_group_member");
        expect(screen.getByLabelText(/Lọc trạng thái/i)).toHaveValue("queued");
        await waitFor(() => {
            expect(screen.getByText("act_scan_members")).toBeInTheDocument();
        });
        expect(screen.queryByText("act_inspect_group")).not.toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("runs the explicit convert-members group workflow and loads scanned members", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/abc",
                        group_id: "group_abc",
                        name: "Nhóm A",
                        member_count: 480,
                        score: 8,
                        status: "inspected",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") {
                return ok({
                    total_groups: 1,
                    inspected_groups: 1,
                    joined_groups: 0,
                    member_rows: 2,
                    queued_actions: 0,
                    running_actions: 0,
                    inspect_percent: 100,
                });
            }
            if (url === "/phase1/group-candidates/convert-members" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    account_id: "bot_1",
                    text: "https://zalo.me/g/abc",
                    source_id: "source_june",
                    campaign_id: "groups_june",
                    keywords: ["healthy", "mẹ bỉm"],
                    pain_signals: ["đau họng"],
                    max_members: 300,
                    join_before_scan: true,
                });

                return ok({
                    imported: 1,
                    inspected: [{ action_id: "act_inspect", type: "inspect_group", status: "success" }],
                    joined: [],
                    scanned: [
                        {
                            action_id: "act_scan",
                            type: "scan_group_member",
                            status: "success",
                            campaign_id: "groups_june",
                        },
                    ],
                    group_members: [
                        {
                            group_id: "group_abc",
                            zalo_uid: "uid_1",
                            name: "Tran Anh",
                            gender: "unknown",
                            stage: "new_lead",
                            source_id: "source_june",
                            updated_at: "2026-06-24T05:00:00.000Z",
                        },
                        {
                            group_id: "group_abc",
                            zalo_uid: "uid_2",
                            name: "Le Binh",
                            gender: "male",
                            stage: "warm",
                            source_id: "source_june",
                            updated_at: "2026-06-24T04:00:00.000Z",
                        },
                    ],
                });
            }
            if (url.includes("/run-next")) {
                throw new Error(`Convert-members workflow must not call run-next: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Link nhóm"), { target: { value: "https://zalo.me/g/abc" } });
        fireEvent.change(screen.getByLabelText("Tài khoản kiểm tra"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Mã chiến dịch nhóm"), { target: { value: "groups_june" } });
        fireEvent.change(screen.getByLabelText("Nguồn"), { target: { value: "source_june" } });
        fireEvent.change(screen.getByLabelText("Từ khóa/ngách"), { target: { value: "healthy, mẹ bỉm" } });
        fireEvent.change(screen.getByLabelText("Tín hiệu nhu cầu"), { target: { value: "đau họng" } });
        fireEvent.change(screen.getByLabelText("Tối đa thành viên"), { target: { value: "300" } });
        await user.click(screen.getByLabelText("Vào nhóm trước khi quét"));

        await user.click(screen.getByRole("button", { name: "Chạy inspect + quét ngay" }));

        expect(await screen.findByText(/Đã chuyển 1 nhóm, lấy được 2 thành viên/i)).toBeInTheDocument();
        expect(screen.getByLabelText("Nhóm đã quét")).toHaveValue("group_abc");
        expect(screen.getByText("uid_1")).toBeInTheDocument();
        expect(screen.getByText("Tran Anh")).toBeInTheDocument();
        expect(screen.getByText("warm")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("loads scanned group members read-only from the groups workbench", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/abc",
                        group_id: "group_abc",
                        name: "Nhóm A",
                        member_count: 480,
                        score: 8,
                        status: "inspected",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") {
                return ok({
                    total_groups: 1,
                    inspected_groups: 1,
                    joined_groups: 0,
                    member_rows: 2,
                    queued_actions: 0,
                    running_actions: 0,
                    inspect_percent: 100,
                });
            }
            if (url === "/phase1/group-members?group_id=group_abc") {
                return ok([
                    {
                        group_id: "group_abc",
                        zalo_uid: "uid_1",
                        name: "Tran Anh",
                        gender: "female",
                        stage: "new_lead",
                        source_id: "source_june",
                        updated_at: "2026-06-24T05:00:00.000Z",
                    },
                    {
                        group_id: "group_abc",
                        zalo_uid: "uid_2",
                        name: "Le Binh",
                        gender: "male",
                        stage: "warm",
                        source_id: "source_june",
                        updated_at: "2026-06-24T04:00:00.000Z",
                    },
                ]);
            }
            if (url.includes("/run-next") || url.includes("/enrich-gender")) {
                throw new Error(`Member list must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Nhóm đã quét"), { target: { value: "group_abc" } });
        await user.click(screen.getByRole("button", { name: "Tải thành viên" }));

        expect(await screen.findByText(/Hiển thị 2 thành viên/i)).toBeInTheDocument();
        expect(screen.getByText("uid_1")).toBeInTheDocument();
        expect(screen.getByText("Tran Anh")).toBeInTheDocument();
        expect(screen.getByText("female")).toBeInTheDocument();
        expect(screen.getByText("warm")).toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/group-members?group_id=group_abc",
            expect.objectContaining({ method: "GET" }),
        );
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/enrich-gender"), expect.anything());
    });

    it("opens message quick batch setup from a scanned member UID without queueing", async () => {
        const fetchMock = mockGroupMemberHandoffFetch();
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Nhóm đã quét"), { target: { value: "group_abc" } });
        await user.click(screen.getByRole("button", { name: "Tải thành viên" }));
        expect(await screen.findByText("uid_1")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Nhắn UID uid_1" }));

        expect(await screen.findByRole("heading", { name: "Nhắn tin" })).toBeInTheDocument();
        expect(screen.getByLabelText("Quick batch UID list")).toHaveValue("uid_1");
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/messages/batch",
            expect.objectContaining({ method: "POST" }),
        );
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/message-campaigns",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("opens friend request setup from a scanned member UID without queueing", async () => {
        const fetchMock = mockGroupMemberHandoffFetch();
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Nhóm đã quét"), { target: { value: "group_abc" } });
        await user.click(screen.getByRole("button", { name: "Tải thành viên" }));
        expect(await screen.findByText("uid_1")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Kết bạn UID uid_1" }));

        expect(await screen.findByRole("heading", { name: "Kết bạn" })).toBeInTheDocument();
        expect(screen.getByLabelText("UID kết bạn")).toHaveValue("uid_1");
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/friend-requests/batch",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("opens group invite setup from a scanned member UID without queueing", async () => {
        const fetchMock = mockGroupMemberHandoffFetch();
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Nhóm đã quét"), { target: { value: "group_abc" } });
        await user.click(screen.getByRole("button", { name: "Tải thành viên" }));
        expect(await screen.findByText("uid_1")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Mời nhóm UID uid_1" }));

        expect(await screen.findByRole("heading", { name: "Mời nhóm" })).toBeInTheDocument();
        expect(screen.getByLabelText("UID cần mời")).toHaveValue("uid_1");
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/group-invites/batch",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("opens friend request setup from a scanned group candidate without queueing", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/dashboard") return ok({});
            if (url === "/phase1/invite-source-groups" || url === "/phase1/invite-target-groups") return ok([]);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/abc",
                        group_id: "group_abc",
                        name: "Nhóm A",
                        member_count: 480,
                        score: 8,
                        status: "inspected",
                        recommended_action: "scan_members",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") {
                return ok({
                    total_groups: 1,
                    inspected_groups: 1,
                    joined_groups: 0,
                    member_rows: 480,
                    queued_actions: 0,
                    running_actions: 0,
                    inspect_percent: 100,
                });
            }
            if (url === "/phase1/accounts") {
                return ok([
                    {
                        account_id: "bot_friend",
                        display_name: "Lan Friend",
                        role: "friend",
                        status: "active",
                    },
                ]);
            }
            if (url === "/phase1/friend-requests/stats") return ok({});
            if (init?.method && init.method !== "GET") {
                throw new Error(`Group-to-friend handoff must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        expect(await screen.findByText("group_abc")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Kết bạn từ nhóm group_abc" }));

        expect(await screen.findByRole("heading", { name: "Kết bạn" })).toBeInTheDocument();
        expect(screen.getByLabelText("Nhóm đã quét")).toHaveValue("group_abc");
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/friend-requests/batch",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("opens group invite setup from a scanned group candidate without queueing", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/dashboard") return ok({});
            if (url === "/phase1/invite-source-groups" || url === "/phase1/invite-target-groups") return ok([]);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/abc",
                        group_id: "group_abc",
                        name: "Nhóm A",
                        member_count: 480,
                        score: 8,
                        status: "inspected",
                        recommended_action: "scan_members",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") {
                return ok({
                    total_groups: 1,
                    inspected_groups: 1,
                    joined_groups: 0,
                    member_rows: 480,
                    queued_actions: 0,
                    running_actions: 0,
                    inspect_percent: 100,
                });
            }
            if (url === "/phase1/accounts") {
                return ok([
                    {
                        account_id: "bot_invite",
                        display_name: "Lan Invite",
                        role: "invite",
                        status: "active",
                    },
                ]);
            }
            if (url === "/phase1/group-invites/stats?limit=100") return ok({});
            if (init?.method && init.method !== "GET") {
                throw new Error(`Group-to-invite handoff must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        expect(await screen.findByText("group_abc")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Nguồn mời từ nhóm group_abc" }));

        expect(await screen.findByRole("heading", { name: "Mời nhóm" })).toBeInTheDocument();
        expect(screen.getByLabelText("Source group đã quét")).toHaveValue("group_abc");
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/group-invites/batch",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("opens message quick batch setup from a scanned group candidate without queueing", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/dashboard") return ok({});
            if (url === "/phase1/invite-source-groups" || url === "/phase1/invite-target-groups") return ok([]);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/abc",
                        group_id: "group_abc",
                        name: "Nhóm A",
                        member_count: 480,
                        score: 8,
                        status: "inspected",
                        recommended_action: "scan_members",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") {
                return ok({
                    total_groups: 1,
                    inspected_groups: 1,
                    joined_groups: 0,
                    member_rows: 480,
                    queued_actions: 0,
                    running_actions: 0,
                    inspect_percent: 100,
                });
            }
            if (url === "/phase1/accounts") {
                return ok([
                    {
                        account_id: "bot_message",
                        display_name: "Lan Message",
                        role: "message",
                        status: "active",
                    },
                ]);
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Group-to-message handoff must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        expect(await screen.findByText("group_abc")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Nhắn tin từ nhóm group_abc" }));

        expect(await screen.findByRole("heading", { name: "Nhắn tin" })).toBeInTheDocument();
        expect(screen.getByLabelText("Quick batch group ID")).toHaveValue("group_abc");
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/messages/batch",
            expect.objectContaining({ method: "POST" }),
        );
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/message-campaigns",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("updates group candidate scores without running actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/abc",
                        group_id: "group_abc",
                        name: "Nhóm A",
                        member_count: 480,
                        score: 4,
                        status: "inspected",
                        recommended_action: "review",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") {
                return ok({
                    total_groups: 1,
                    inspected_groups: 1,
                    joined_groups: 0,
                    member_rows: 0,
                    queued_actions: 0,
                    running_actions: 0,
                    inspect_percent: 100,
                });
            }
            if (url === "/phase1/group-candidates/group_abc/score" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    activity_score: 2,
                    leader_score: 2,
                    pain_score: 3,
                    duplicate_penalty: 1,
                    recommended_action: "scan_members",
                });
                return ok({
                    group_link: "https://zalo.me/g/abc",
                    group_id: "group_abc",
                    name: "Nhóm A",
                    member_count: 480,
                    score: 10,
                    status: "priority",
                    recommended_action: "scan_members",
                });
            }
            if (url.includes("/run-next")) {
                throw new Error(`Group scoring must not run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Nhóm cần chấm điểm"), { target: { value: "group_abc" } });
        fireEvent.change(screen.getByLabelText("Điểm hoạt động"), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText("Điểm leader"), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText("Điểm nhu cầu"), { target: { value: "3" } });
        fireEvent.change(screen.getByLabelText("Trừ trùng lặp"), { target: { value: "1" } });
        fireEvent.change(screen.getByLabelText("Khuyến nghị"), { target: { value: "scan_members" } });

        await user.click(screen.getByRole("button", { name: "Cập nhật điểm nhóm" }));

        expect(await screen.findByText(/Điểm nhóm group_abc: 10/i)).toBeInTheDocument();
        expect(screen.getByText("priority")).toBeInTheDocument();
        expect(screen.getByText("scan_members")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("previews and updates scanned member gender without running queue actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/abc",
                        group_id: "group_abc",
                        name: "Nhóm A",
                        member_count: 480,
                        score: 8,
                        status: "inspected",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") {
                return ok({
                    total_groups: 1,
                    inspected_groups: 1,
                    joined_groups: 0,
                    member_rows: 2,
                    queued_actions: 0,
                    running_actions: 0,
                    inspect_percent: 100,
                });
            }
            if (url === "/phase1/group-members/enrich-gender" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                expect(body).toMatchObject({
                    account_id: "bot_1",
                    group_id: "group_abc",
                    limit: 2,
                });

                if (body.dry_run) {
                    return ok({
                        mode: "dry_run",
                        account_id: "bot_1",
                        group_id: "group_abc",
                        requested: 3,
                        selected: 2,
                        known_gender: 1,
                        uids: ["uid_1", "uid_2"],
                        variables: ["{{salutation}}", "{{gender}}"],
                    });
                }

                return ok({
                    account_id: "bot_1",
                    group_id: "group_abc",
                    requested: 3,
                    selected: 2,
                    fetched_profiles: 2,
                    updated: 2,
                    enriched_gender: 1,
                    unknown_gender: 1,
                    failed: [],
                    variables: ["{{salutation}}", "{{gender}}"],
                });
            }
            if (url === "/phase1/group-members?group_id=group_abc") {
                return ok([
                    {
                        group_id: "group_abc",
                        zalo_uid: "uid_1",
                        name: "Tran Anh",
                        gender: "female",
                        stage: "new_lead",
                        source_id: "source_june",
                        updated_at: "2026-06-24T05:00:00.000Z",
                    },
                    {
                        group_id: "group_abc",
                        zalo_uid: "uid_2",
                        name: "Le Binh",
                        gender: "unknown",
                        stage: "warm",
                        source_id: "source_june",
                        updated_at: "2026-06-24T04:00:00.000Z",
                    },
                ]);
            }
            if (url.includes("/run-next")) {
                throw new Error(`Gender enrichment must not run queue actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Nhóm.*Nhập link/i }));
        expect(await screen.findByRole("heading", { name: "Nhóm" })).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Tài khoản kiểm tra"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Nhóm đã quét"), { target: { value: "group_abc" } });
        fireEvent.change(screen.getByLabelText("Giới hạn giới tính"), { target: { value: "2" } });

        await user.click(screen.getByRole("button", { name: "Dò thử giới tính" }));
        expect(await screen.findByText(/Dò giới tính thử OK: chọn 2\/3 UID/i)).toBeInTheDocument();
        expect(screen.getByText(/Đã có giới tính 1/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Cập nhật giới tính" }));
        expect(await screen.findByText(/Cập nhật giới tính xong: đã cập nhật 2/i)).toBeInTheDocument();
        expect(screen.getByText(/Bổ sung 1, chưa rõ 1/i)).toBeInTheDocument();
        expect(await screen.findByText("uid_1")).toBeInTheDocument();
        expect(screen.getByText("female")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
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
        fireEvent.change(screen.getByLabelText(/^Template$/i), { target: { value: "Tin cho {{Tên nhóm}}" } });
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

    it("opens the queue workbench filtered to enqueued invite workflow actions", async () => {
        const inviteCandidate = {
            candidate_id: "inv_queued",
            recipient_id: "uid_queued",
            recipient_display_name: "Tran Binh",
            target_group_id: "tg_healthy",
            target_group_name: "Nhom An Lanh",
            target_link: "https://zalo.me/g/healthy",
            sending_account_id: "bot_1",
            campaign_id: "invite_june",
            template_key: "invite_template",
            message_text: "Chao Binh, minh moi ban vao nhom.",
            approval_status: "approved",
            risk_flags: [],
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups" || url === "/phase1/invite-target-groups") return ok([]);
            if (url === "/phase1/invite-candidates?limit=100") return ok([inviteCandidate]);
            if (url === "/phase1/invite-candidates?campaign_id=invite_june&limit=100") {
                return ok([{ ...inviteCandidate, action_id: "act_invite", approval_status: "queued" }]);
            }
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
                            target_type: "user",
                            target_id: "uid_queued",
                        },
                    ],
                    candidates: [{ ...inviteCandidate, action_id: "act_invite", approval_status: "queued" }],
                    skipped: [],
                });
            }
            if (url === "/phase1/action-queue") {
                return ok([
                    {
                        action_id: "act_invite",
                        type: "send_message",
                        status: "approved",
                        account_id: "bot_1",
                        campaign_id: "invite_june",
                        target_type: "user",
                        target_id: "uid_queued",
                    },
                    {
                        action_id: "act_post",
                        type: "post_group",
                        status: "approved",
                        account_id: "bot_1",
                        campaign_id: "post_june",
                        target_type: "group",
                        target_id: "gid_1",
                    },
                ]);
            }
            if (url.includes("/run-next")) {
                throw new Error(`Invite queue handoff must not run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Kéo thành viên/i }));
        expect(await screen.findByText("Tran Binh")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "invite_june" } });
        fireEvent.change(screen.getByLabelText(/Tài khoản enqueue/i), { target: { value: "bot_1" } });

        await user.click(screen.getByRole("button", { name: /Xếp hàng approved/i }));
        expect(await screen.findByText(/Đã xếp hàng 1 action approved/i)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Mở hàng đợi invite/i }));

        expect(await screen.findByRole("heading", { name: "Hàng đợi/Kiểm lỗi" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Campaign ID/i)).toHaveValue("invite_june");
        expect(screen.getByLabelText(/Lọc loại/i)).toHaveValue("send_message");
        expect(screen.getByLabelText(/Lọc trạng thái/i)).toHaveValue("approved");
        await waitFor(() => {
            expect(screen.getByText("act_invite")).toBeInTheDocument();
        });
        expect(screen.queryByText("act_post")).not.toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("opens the queue workbench filtered to created post_group actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_post",
                        source_group_name: "Nhom Dang Bai",
                        source_account: "bot_1",
                    },
                ]);
            }
            if (url === "/phase1/action-queue" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                expect(body).toMatchObject({
                    type: "post_group",
                    account_id: "bot_1",
                    target_type: "group",
                    target_id: "src_post",
                    campaign_id: "post_june",
                });
                return ok({
                    action_id: "act_post",
                    type: "post_group",
                    status: "queued",
                    account_id: "bot_1",
                    campaign_id: "post_june",
                    target_type: "group",
                    target_id: "src_post",
                });
            }
            if (url === "/phase1/action-queue") {
                return ok([
                    {
                        action_id: "act_post",
                        type: "post_group",
                        status: "queued",
                        account_id: "bot_1",
                        campaign_id: "post_june",
                        target_type: "group",
                        target_id: "src_post",
                    },
                    {
                        action_id: "act_msg",
                        type: "send_message",
                        status: "queued",
                        account_id: "bot_1",
                        campaign_id: "mkt_queue",
                        target_type: "user",
                        target_id: "123",
                    },
                ]);
            }
            if (url.includes("/run-next")) {
                throw new Error(`Post queue handoff must not run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Đăng bài/i }));
        expect(await screen.findByText("Nhom Dang Bai")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Tài khoản đăng"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Campaign đăng bài"), { target: { value: "post_june" } });
        fireEvent.change(screen.getByLabelText("Nội dung đăng nhóm"), { target: { value: "Bai dang cho nhom" } });
        await user.click(screen.getByLabelText("Chọn nhóm src_post"));
        await user.click(screen.getByRole("button", { name: "Tạo hàng đợi chờ duyệt" }));

        expect(await screen.findByText(/Đã tạo 1 job đăng bài chờ duyệt/i)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Mở hàng đợi post/i }));

        expect(await screen.findByRole("heading", { name: "Hàng đợi/Kiểm lỗi" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Campaign ID/i)).toHaveValue("post_june");
        expect(screen.getByLabelText(/Lọc loại/i)).toHaveValue("post_group");
        expect(screen.getByLabelText(/Lọc trạng thái/i)).toHaveValue("queued");
        await waitFor(() => {
            expect(screen.getByText("act_post")).toBeInTheDocument();
        });
        expect(screen.queryByText("act_msg")).not.toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });
});
