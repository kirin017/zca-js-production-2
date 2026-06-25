import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MessageWorkbench } from "./MessageWorkbench";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("MessageWorkbench", () => {
    it("loads account suggestions for quick batch and campaign run controls without sending", async () => {
        const phase1Accounts = [
            {
                account_id: "bot_1",
                display_name: "Mai Linh",
                role: "inbox_sale",
                status: "active",
            },
            {
                account_id: "bot_2",
                display_name: "Bao An",
                role: "group_care",
                status: "warming",
            },
        ];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/accounts") {
                expect(init?.method).toBe("GET");
                return ok(phase1Accounts);
            }
            if (url === "/phase1/message-campaigns/msg_june") {
                expect(init?.method).toBe("GET");
                return ok({
                    campaign_id: "msg_june",
                    total: 4,
                    unique_targets: 4,
                    pending: 1,
                    sent: 0,
                    failed: 0,
                    skipped: 0,
                    by_status: { queued: 0, approved: 2 },
                    by_account: [{ account_id: "bot_1", total: 4, pending: 1, sent: 0, failed: 0 }],
                });
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Message account suggestions must stay read-only: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        const { container } = render(<MessageWorkbench />);

        expect(await screen.findByText("2 account sẵn sàng chọn")).toBeInTheDocument();
        expect(screen.getByLabelText("Quick batch account")).toHaveAttribute("list", "campaign-account-options");

        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "msg_june" } });
        await user.click(screen.getByRole("button", { name: /Làm mới số liệu/i }));

        expect(await screen.findByLabelText("Số liệu chiến dịch tin nhắn")).toBeInTheDocument();
        expect(screen.getByLabelText("Campaign run account")).toHaveAttribute("list", "campaign-account-options");
        expect(
            Array.from(container.querySelectorAll<HTMLOptionElement>("#campaign-account-options option")).map((option) => [
                option.value,
                option.label,
            ]),
        ).toEqual([
            ["bot_1", "Mai Linh - bot_1 - inbox_sale - active"],
            ["bot_2", "Bao An - bot_2 - group_care - warming"],
        ]);
        expect(fetchMock).toHaveBeenCalledWith("/phase1/accounts", expect.objectContaining({ method: "GET" }));
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("runs a dry-run message campaign and displays rendered preview", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input) === "/phase1/message-campaigns") {
                expect(JSON.parse(String(init?.body))).toEqual({
                    campaign_id: "mkt_june",
                    message: "Xin chao {{first_name}}",
                    uids: ["123", "456"],
                    account_ids: ["bot1"],
                    limit: 2,
                    per_account_limit: 2,
                    dry_run: true,
                });
                return ok({
                    mode: "dry_run",
                    campaign_id: "mkt_june",
                    requested: 2,
                    unique_targets: 2,
                    selected: 2,
                    skipped_duplicate: 0,
                    skipped_prior_outreach: 0,
                    skipped_own_id: 0,
                    not_assigned: 0,
                    accounts: [{ account_id: "bot1", assigned: 2, campaign_capacity: 20 }],
                    rendered_preview: [
                        {
                            uid: "123",
                            account_id: "bot1",
                            message: "Xin chao An",
                            unresolved: [],
                        },
                    ],
                });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<MessageWorkbench />);

        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "mkt_june" } });
        fireEvent.change(screen.getByLabelText(/^UID list$/i), { target: { value: "123\n456" } });
        fireEvent.change(screen.getByLabelText(/Account IDs/i), { target: { value: "bot1" } });
        fireEvent.change(screen.getByLabelText(/^Limit$/i), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText(/Per-account limit/i), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText(/^Template$/i), { target: { value: "Xin chao {{first_name}}" } });

        await user.click(screen.getByRole("button", { name: /Dry-run campaign/i }));

        await waitFor(() => {
            expect(screen.getAllByText(/Selected 2 of 2 unique targets/i).length).toBeGreaterThan(0);
        });
        const summary = screen.getByLabelText("Message campaign dry-run summary");
        expect(within(summary).getByText(/Selected 2/i)).toBeInTheDocument();
        expect(within(summary).getByText(/Unique 2/i)).toBeInTheDocument();
        const accountRow = screen.getAllByText("bot1").map((node) => node.closest("tr")).find(Boolean);
        expect(accountRow?.textContent).toContain("2");
        expect(screen.getByText("Xin chao An")).toBeInTheDocument();
    });

    it("dry-runs a message campaign with UID placeholder rows and attachments", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input) === "/phase1/message-campaigns") {
                expect(JSON.parse(String(init?.body))).toEqual({
                    campaign_id: "mkt_sheet",
                    message: "Tin cho {{Tên nhóm}} - {{Ghi chú}} - {{zalo_uid}}",
                    uids: ["123"],
                    account_ids: ["bot1"],
                    limit: 100,
                    per_account_limit: 20,
                    attachment_paths: ["D:/assets/post-a.png", "D:/assets/post-b.png"],
                    template_rows: [
                        {
                            zalo_uid: "123",
                            "Tên nhóm": "STARLAKE",
                            "Ghi chú": "Ưu tiên deal sáng",
                        },
                    ],
                    dry_run: true,
                });
                return ok({
                    mode: "dry_run",
                    campaign_id: "mkt_sheet",
                    requested: 1,
                    unique_targets: 1,
                    selected: 1,
                    skipped_duplicate: 0,
                    skipped_prior_outreach: 0,
                    skipped_own_id: 0,
                    not_assigned: 0,
                    accounts: [{ account_id: "bot1", assigned: 1, campaign_capacity: 20 }],
                    rendered_preview: [
                        {
                            uid: "123",
                            account_id: "bot1",
                            message: "Tin cho STARLAKE - Ưu tiên deal sáng - 123",
                            unresolved: [],
                        },
                    ],
                    attachments: ["D:/assets/post-a.png", "D:/assets/post-b.png"],
                });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<MessageWorkbench />);

        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "mkt_sheet" } });
        fireEvent.change(screen.getByLabelText(/Account IDs/i), { target: { value: "bot1" } });
        fireEvent.change(screen.getByLabelText(/^Template$/i), {
            target: { value: "Tin cho {{Tên nhóm}} - {{Ghi chú}} - {{zalo_uid}}" },
        });
        fireEvent.change(screen.getByLabelText(/UID placeholder rows CSV\/TSV\/JSON/i), {
            target: { value: "zalo_uid\tTên nhóm\tGhi chú\n123\tSTARLAKE\tƯu tiên deal sáng" },
        });
        fireEvent.change(screen.getByLabelText(/Attachment paths/i), {
            target: { value: "D:/assets/post-a.png\nD:/assets/post-b.png" },
        });

        expect(screen.getByText("Template đã sẵn sàng dry-run.")).toBeInTheDocument();
        expect(screen.getByText(/1 UID row/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Dry-run campaign/i }));

        await waitFor(() => {
            expect(screen.getAllByText(/Selected 1 of 1 unique targets/i).length).toBeGreaterThan(0);
        });
        expect(screen.getByText("Tin cho STARLAKE - Ưu tiên deal sáng - 123")).toBeInTheDocument();
        expect(screen.getByText(/Attachments: 2/i)).toBeInTheDocument();
    });

    it("creates queued message campaign actions for review without auto-approval", async () => {
        const bodies: unknown[] = [];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input) === "/phase1/message-campaigns") {
                const body = JSON.parse(String(init?.body));
                bodies.push(body);
                if (body.dry_run) {
                    return ok({
                        mode: "dry_run",
                        campaign_id: "mkt_queue",
                        requested: 1,
                        unique_targets: 1,
                        selected: 1,
                        skipped_duplicate: 0,
                        skipped_prior_outreach: 0,
                        skipped_own_id: 0,
                        not_assigned: 0,
                        accounts: [{ account_id: "bot1", assigned: 1, campaign_capacity: 20 }],
                        rendered_preview: [
                            {
                                uid: "123",
                                account_id: "bot1",
                                message: "Tin cho STARLAKE",
                                unresolved: [],
                            },
                        ],
                    });
                }
                return ok({
                    campaign_id: "mkt_queue",
                    selected: 1,
                    enqueued: 1,
                    actions: [{ action_id: "act_1", status: "queued", target_id: "123" }],
                });
            }
            if (String(input).includes("/phase1/message-campaigns/")) {
                throw new Error("approval endpoint must not be called");
            }
            if (String(input).includes("/phase1/action-queue/run-next")) {
                throw new Error("run endpoint must not be called");
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<MessageWorkbench />);

        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "mkt_queue" } });
        fireEvent.change(screen.getByLabelText(/Account IDs/i), { target: { value: "bot1" } });
        fireEvent.change(screen.getByLabelText(/^Template$/i), { target: { value: "Tin cho {{Tên nhóm}}" } });
        fireEvent.change(screen.getByLabelText(/UID placeholder rows CSV\/TSV\/JSON/i), {
            target: { value: "zalo_uid\tTên nhóm\n123\tSTARLAKE" },
        });

        await user.click(screen.getByRole("button", { name: /Dry-run campaign/i }));
        await waitFor(() => {
            expect(screen.getByText("Tin cho STARLAKE")).toBeInTheDocument();
        });

        await user.click(screen.getByRole("button", { name: /Tạo hàng đợi chờ duyệt/i }));

        await waitFor(() => {
            expect(screen.getByText(/Đã tạo 1 job nhắn tin chờ duyệt/i)).toBeInTheDocument();
        });
        expect(bodies[0]).toEqual(expect.objectContaining({ dry_run: true }));
        expect(bodies[0]).not.toHaveProperty("auto_approve");
        expect(bodies[1]).toEqual(
            expect.objectContaining({
                campaign_id: "mkt_queue",
                message: "Tin cho {{Tên nhóm}}",
                uids: ["123"],
                account_ids: ["bot1"],
                template_rows: [{ zalo_uid: "123", "Tên nhóm": "STARLAKE" }],
                dry_run: false,
                auto_approve: false,
            }),
        );
    });

    it("dry-runs and queues quick direct message batches without running sends", async () => {
        const bodies: Array<Record<string, unknown>> = [];
        const openQueueReview = vi.fn();
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/messages/batch") {
                const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
                bodies.push(body);
                expect(body).toEqual(
                    expect.objectContaining({
                        account_id: "bot_quick",
                        group_id: "group_source",
                        uids: ["uid_1", "uid_2", "uid_3"],
                        limit: 2,
                        delay_ms: 15000,
                        jitter_ms: 5000,
                        campaign_id: "quick_june",
                        template_id: "tmpl_dm",
                        message: "Xin chào {{first_name}}",
                        attachment_paths: ["D:/assets/dm.png"],
                        max_same_content_per_day: 5,
                        run: false,
                    }),
                );
                if (body.dry_run === false) {
                    expect(body).toEqual(expect.objectContaining({ auto_approve: false }));
                }
                if (body.dry_run === true) {
                    return ok({
                        mode: "dry_run",
                        requested: 3,
                        selected: 2,
                        source: "uids",
                        group_id: "group_source",
                        uids: ["uid_1", "uid_2"],
                        rate_limit: {
                            daily_limit: 50,
                            remaining_today: 48,
                            delay_ms: 15000,
                            jitter_ms: 5000,
                            max_same_content_per_day: 5,
                        },
                        rendered_preview: [
                            { uid: "uid_1", message: "Xin chào An", unresolved: [] },
                            { uid: "uid_2", message: "Xin chào Bình", unresolved: [] },
                        ],
                        attachments: ["D:/assets/dm.png"],
                    });
                }

                return ok({
                    requested: 3,
                    enqueued: 2,
                    source: "uids",
                    group_id: "group_source",
                    actions: [
                        {
                            action_id: "act_quick_1",
                            type: "send_message",
                            status: "queued",
                            campaign_id: "quick_june",
                            target_id: "uid_1",
                        },
                        {
                            action_id: "act_quick_2",
                            type: "send_message",
                            status: "queued",
                            campaign_id: "quick_june",
                            target_id: "uid_2",
                        },
                    ],
                    executed: [],
                    rate_limit: {
                        daily_limit: 50,
                        remaining_today: 48,
                        delay_ms: 15000,
                        jitter_ms: 5000,
                        max_same_content_per_day: 5,
                    },
                    attachments: ["D:/assets/dm.png"],
                });
            }
            if (url.includes("/run-next")) {
                throw new Error(`Quick batch must not run sends: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<MessageWorkbench onOpenQueueReview={openQueueReview} />);

        expect(screen.getByRole("heading", { name: "Quick batch tin nhắn" })).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([input]) => String(input) === "/phase1/messages/batch")).toBe(false);

        fireEvent.change(screen.getByLabelText("Quick batch account"), { target: { value: "bot_quick" } });
        fireEvent.change(screen.getByLabelText("Quick batch group ID"), { target: { value: "group_source" } });
        fireEvent.change(screen.getByLabelText("Quick batch UID list"), {
            target: { value: "uid_1\nuid_2\nuid_3" },
        });
        fireEvent.change(screen.getByLabelText("Quick batch campaign"), { target: { value: "quick_june" } });
        fireEvent.change(screen.getByLabelText("Quick batch template ID"), { target: { value: "tmpl_dm" } });
        fireEvent.change(screen.getByLabelText("Quick batch limit"), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText("Quick batch delay ms"), { target: { value: "15000" } });
        fireEvent.change(screen.getByLabelText("Quick batch jitter ms"), { target: { value: "5000" } });
        fireEvent.change(screen.getByLabelText("Quick batch same content/day"), { target: { value: "5" } });
        fireEvent.change(screen.getByLabelText("Quick batch message"), { target: { value: "Xin chào {{first_name}}" } });
        fireEvent.change(screen.getByLabelText("Quick batch attachments"), { target: { value: "D:/assets/dm.png" } });

        await user.click(screen.getByRole("button", { name: "Dry-run quick batch" }));

        expect(await screen.findByText("Quick batch dry-run: 2/3 UID.")).toBeInTheDocument();
        expect(screen.getByText("Xin chào An")).toBeInTheDocument();
        expect(bodies[0]).toEqual(expect.objectContaining({ dry_run: true, run: false }));

        await user.click(screen.getByRole("button", { name: "Tạo queued quick queue" }));

        expect(await screen.findByText("Đã tạo 2 action send_message queued.")).toBeInTheDocument();
        expect(bodies[1]).toEqual(expect.objectContaining({ dry_run: false, run: false, auto_approve: false }));
        expect(bodies).toHaveLength(2);
        expect(fetchMock.mock.calls.some(([input]) => String(input).includes("/run-next"))).toBe(false);

        await user.click(screen.getByRole("button", { name: "Mở queued quick queue" }));
        expect(openQueueReview).toHaveBeenCalledWith({
            campaignId: "quick_june",
            type: "send_message",
            status: "queued",
        });
    });

    it("loads read-only message campaign stats without approving or running actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/message-campaigns/mkt_queue") {
                expect(init?.method).toBe("GET");
                return ok({
                    campaign_id: "mkt_queue",
                    total: 6,
                    unique_targets: 5,
                    pending: 3,
                    sent: 2,
                    failed: 1,
                    skipped: 0,
                    by_status: { queued: 2, approved: 1, success: 2, failed: 1 },
                    by_account: [
                        { account_id: "bot1", total: 4, pending: 2, sent: 2, failed: 0 },
                        { account_id: "bot2", total: 2, pending: 1, sent: 0, failed: 1 },
                    ],
                    updated_at: "2026-06-24T08:01:00.000Z",
                });
            }
            if (url.includes("/approve") || url.includes("/run-next") || init?.method === "POST") {
                throw new Error(`Stats refresh must stay read-only: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<MessageWorkbench />);

        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "mkt_queue" } });
        await user.click(screen.getByRole("button", { name: /Làm mới số liệu/i }));

        const stats = await screen.findByLabelText("Số liệu chiến dịch tin nhắn");
        expect(within(stats).getByText("mkt_queue")).toBeInTheDocument();
        expect(within(stats).getByText("5 mục tiêu / 6 action")).toBeInTheDocument();
        expect(within(stats).getByText("3 đang chờ")).toBeInTheDocument();
        expect(within(stats).getByText("2 đã gửi")).toBeInTheDocument();
        expect(within(stats).getByText("1 lỗi")).toBeInTheDocument();
        expect(within(stats).getByText("bot1")).toBeInTheDocument();
        expect(within(stats).getByText("2 chờ / 2 gửi / 0 lỗi")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(
            expect.stringContaining("/phase1/action-queue/run-next"),
            expect.anything(),
        );
    });

    it("approves a loaded message campaign queue without running actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/message-campaigns/mkt_queue" && init?.method === "GET") {
                return ok({
                    campaign_id: "mkt_queue",
                    total: 3,
                    unique_targets: 3,
                    pending: 3,
                    sent: 0,
                    failed: 0,
                    skipped: 0,
                    by_status: { queued: 2, approved: 1 },
                    by_account: [{ account_id: "bot1", total: 3, pending: 3, sent: 0, failed: 0 }],
                });
            }
            if (url === "/phase1/message-campaigns/mkt_queue/approve") {
                expect(init?.method).toBe("POST");
                expect(JSON.parse(String(init?.body))).toEqual({});
                return ok({
                    campaign_id: "mkt_queue",
                    approved: 2,
                    actions: [{ action_id: "act_1", status: "approved" }],
                    stats: {
                        campaign_id: "mkt_queue",
                        total: 3,
                        unique_targets: 3,
                        pending: 3,
                        sent: 0,
                        failed: 0,
                        skipped: 0,
                        by_status: { queued: 0, approved: 3 },
                        by_account: [{ account_id: "bot1", total: 3, pending: 3, sent: 0, failed: 0 }],
                    },
                });
            }
            if (url.includes("/run-next")) {
                throw new Error(`Campaign approve must not run actions: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<MessageWorkbench />);

        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "mkt_queue" } });
        await user.click(screen.getByRole("button", { name: /Làm mới số liệu/i }));
        expect(await screen.findByText("2 queued / 1 approved")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Duyệt campaign/i }));

        await waitFor(() => {
            expect(screen.getByText(/Đã duyệt 2 action đang chờ/i)).toBeInTheDocument();
        });
        expect(screen.getByText("0 queued / 3 approved")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Duyệt campaign/i })).toBeDisabled();
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/message-campaigns/mkt_queue/approve",
            expect.objectContaining({ method: "POST", body: JSON.stringify({}) }),
        );
        expect(fetchMock).not.toHaveBeenCalledWith(
            expect.stringContaining("/phase1/message-campaigns/mkt_queue/run-next"),
            expect.anything(),
        );
    });

    it("requires confirmation before running approved message campaign actions", async () => {
        const runBodies: unknown[] = [];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/message-campaigns/mkt_queue" && init?.method === "GET") {
                return ok({
                    campaign_id: "mkt_queue",
                    total: 4,
                    unique_targets: 4,
                    pending: 2,
                    sent: 1,
                    failed: 0,
                    skipped: 0,
                    by_status: { queued: 0, approved: 2, success: 1 },
                    by_account: [{ account_id: "bot1", total: 3, pending: 2, sent: 1, failed: 0 }],
                });
            }
            if (url === "/phase1/message-campaigns/mkt_queue/run-next" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                runBodies.push(body);
                expect(body).toEqual({
                    account_id: "bot1",
                    count: 2,
                    delay_ms: 15000,
                    jitter_ms: 5000,
                });
                return ok({
                    campaign_id: "mkt_queue",
                    requested: 2,
                    executed: [
                        { action_id: "act_1", status: "success" },
                        { action_id: "act_2", status: "failed" },
                    ],
                    stats: {
                        campaign_id: "mkt_queue",
                        total: 4,
                        unique_targets: 4,
                        pending: 1,
                        sent: 2,
                        failed: 1,
                        skipped: 0,
                        by_status: { queued: 0, approved: 0, success: 2, failed: 1 },
                        by_account: [{ account_id: "bot1", total: 3, pending: 1, sent: 2, failed: 1 }],
                    },
                    rate_limit: { delay_ms: 15000, jitter_ms: 5000, min_delay_ms: 10000 },
                });
            }
            if (url === "/phase1/action-queue/run-next" || url.includes("/approve")) {
                throw new Error(`Campaign run must not call unrelated queue route: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<MessageWorkbench />);

        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "mkt_queue" } });
        await user.click(screen.getByRole("button", { name: /Làm mới số liệu/i }));
        expect(await screen.findByText("0 queued / 2 approved")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Campaign run account"), { target: { value: "bot1" } });
        fireEvent.change(screen.getByLabelText("Campaign run count"), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText("Campaign run delay ms"), { target: { value: "15000" } });
        fireEvent.change(screen.getByLabelText("Campaign run jitter ms"), { target: { value: "5000" } });

        await user.click(screen.getByRole("button", { name: "Chạy campaign" }));

        expect(screen.getByText(/Xác nhận chạy 2 action approved cho campaign mkt_queue/i)).toBeInTheDocument();
        expect(runBodies).toHaveLength(0);

        await user.click(screen.getByRole("button", { name: "Xác nhận chạy campaign" }));

        expect(await screen.findByText(/Đã chạy 2 action, thành công 1/i)).toBeInTheDocument();
        expect(runBodies).toHaveLength(1);
        expect(screen.getByText("0 queued / 0 approved")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/action-queue/run-next",
            expect.anything(),
        );
    });

    it("opens queue review from loaded message campaign stats", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/message-campaigns/mkt_queue" && init?.method === "GET") {
                return ok({
                    campaign_id: "mkt_queue",
                    total: 3,
                    unique_targets: 3,
                    pending: 3,
                    sent: 0,
                    failed: 0,
                    skipped: 0,
                    by_status: { queued: 0, approved: 3 },
                    by_account: [{ account_id: "bot1", total: 3, pending: 3, sent: 0, failed: 0 }],
                });
            }
            if (url.includes("/approve") || url.includes("/run-next") || init?.method === "POST") {
                throw new Error(`Queue review handoff must not mutate actions: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        const openQueueReview = vi.fn();
        render(<MessageWorkbench onOpenQueueReview={openQueueReview} />);

        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "mkt_queue" } });
        await user.click(screen.getByRole("button", { name: /Làm mới số liệu/i }));
        expect(await screen.findByText("0 queued / 3 approved")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Mở hàng đợi campaign/i }));

        expect(openQueueReview).toHaveBeenCalledWith({
            campaignId: "mkt_queue",
            type: "send_message",
            status: "approved",
        });
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });
});
