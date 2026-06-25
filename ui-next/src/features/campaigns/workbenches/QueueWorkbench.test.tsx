import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueueWorkbench } from "./QueueWorkbench";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

const queueItems = [
    {
        action_id: "act_queued",
        type: "send_message",
        status: "queued",
        account_id: "acc_1",
        campaign_id: "camp_june",
        template_id: "tmpl_dm",
        target_type: "user",
        target_id: "uid_1",
        payload: { message: "Xin chao An" },
        created_at: "2026-06-23T08:00:00.000Z",
        updated_at: "2026-06-23T08:01:00.000Z",
    },
    {
        action_id: "act_approved",
        type: "post_group",
        status: "approved",
        account_id: "acc_2",
        campaign_id: "camp_post",
        template_id: "tmpl_post",
        target_type: "group",
        target_id: "gid_1",
        payload: { message: "Bai dang nhom" },
        created_at: "2026-06-23T07:00:00.000Z",
        updated_at: "2026-06-23T07:01:00.000Z",
    },
    {
        action_id: "act_failed",
        type: "invite_group",
        status: "failed",
        account_id: "acc_1",
        campaign_id: "camp_june",
        target_type: "group",
        target_id: "gid_2",
        error: "Daily limit reached",
        created_at: "2026-06-23T06:00:00.000Z",
        updated_at: "2026-06-23T06:01:00.000Z",
    },
] as const;

const phase1Accounts = [
    {
        account_id: "acc_1",
        display_name: "Mai Linh",
        role: "friend",
        status: "active",
    },
    {
        account_id: "acc_2",
        display_name: "Bao An",
        role: "invite",
        status: "warming",
    },
] as const;

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe("QueueWorkbench", () => {
    it("loads backend queue stats without running queued actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(queueItems);
            if (url === "/phase1/action-queue/stats") {
                return ok({
                    total: 5,
                    by_status: { queued: 2, approved: 1, failed: 1, success: 1 },
                    by_type: { send_message: 3, post_group: 2 },
                });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<QueueWorkbench />);

        const stats = await screen.findByLabelText("Tóm tắt backend hàng đợi");
        expect(within(stats).getByText("Backend queue")).toBeInTheDocument();
        expect(within(stats).getByText("5 action")).toBeInTheDocument();
        expect(within(stats).getByText("2 queued backend")).toBeInTheDocument();
        expect(within(stats).getByText("1 lỗi/chặn backend")).toBeInTheDocument();
        expect(within(stats).getByText("send_message 3")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/action-queue/run-next",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("surfaces stale running and duplicate-recipient hints without mutating queue actions", async () => {
        const issueItems = [
            {
                ...queueItems[0],
                action_id: "act_running_stale",
                status: "running",
                started_at: "2020-01-01T00:00:00.000Z",
                updated_at: "2020-01-01T00:20:00.000Z",
            },
            {
                ...queueItems[2],
                action_id: "act_duplicate",
                error: "duplicate_outreach_recipient: uid already used",
            },
        ] as const;
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(issueItems);
            if (url === "/phase1/action-queue/stats") return ok({});
            if (init?.method && init.method !== "GET") {
                throw new Error(`Queue issue hints must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<QueueWorkbench />);

        const staleRow = (await screen.findByText("act_running_stale")).closest("tr");
        expect(staleRow).toBeTruthy();
        expect(within(staleRow as HTMLElement).getByText("chạy quá lâu")).toBeInTheDocument();

        const duplicateRow = screen.getByText("act_duplicate").closest("tr");
        expect(duplicateRow).toBeTruthy();
        expect(within(duplicateRow as HTMLElement).getByText("trùng / bỏ qua")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("loads account suggestions for run-next and manual queued actions without running anything", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(queueItems);
            if (url === "/phase1/action-queue/stats") return ok({});
            if (url === "/phase1/accounts") return ok(phase1Accounts);
            if (url.includes("/run-next") || url.includes("/approve")) {
                throw new Error(`Account suggestions must stay read-only: ${url}`);
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Account suggestions must not write during load: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const { container } = render(<QueueWorkbench />);

        expect(await screen.findByText("act_queued")).toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledWith("/phase1/accounts", expect.objectContaining({ method: "GET" }));
        expect(screen.getByText("2 account sẵn sàng chọn")).toBeInTheDocument();

        const runNextInput = screen.getByLabelText(/Account ID để run-next/i);
        const manualActionInput = screen.getByLabelText("New action account");
        expect(runNextInput).toHaveAttribute("list", "queue-account-options");
        expect(manualActionInput).toHaveAttribute("list", "queue-account-options");

        const options = Array.from(container.querySelectorAll<HTMLOptionElement>("#queue-account-options option"));
        expect(options.map((option) => [option.value, option.label])).toEqual([
            ["acc_1", "Mai Linh - acc_1 - friend - active"],
            ["acc_2", "Bao An - acc_2 - invite - warming"],
        ]);
        expect(fetchMock.mock.calls.some(([input]) => String(input) === "/phase1/action-queue/run-next")).toBe(false);
    });

    it("auto-refreshes queue and stats with read-only requests when enabled", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(queueItems);
            if (url === "/phase1/action-queue/stats") {
                return ok({
                    total: 3,
                    by_status: { queued: 1, approved: 1, failed: 1 },
                    by_type: { send_message: 1, post_group: 1, invite_group: 1 },
                });
            }
            if (init?.method === "POST" || init?.method === "PATCH") {
                throw new Error(`Auto-refresh must stay read-only: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<QueueWorkbench />);

        expect(await screen.findByText("act_queued")).toBeInTheDocument();
        expect(fetchMock.mock.calls.filter(([input]) => String(input) === "/phase1/action-queue")).toHaveLength(1);
        expect(fetchMock.mock.calls.filter(([input]) => String(input) === "/phase1/action-queue/stats")).toHaveLength(1);

        vi.useFakeTimers();
        fireEvent.click(screen.getByLabelText("Tự làm mới hàng đợi"));

        await act(async () => {
            vi.advanceTimersByTime(15000);
        });

        expect(fetchMock.mock.calls.filter(([input]) => String(input) === "/phase1/action-queue")).toHaveLength(2);
        expect(fetchMock.mock.calls.filter(([input]) => String(input) === "/phase1/action-queue/stats")).toHaveLength(2);
        expect(fetchMock.mock.calls.some(([input]) => String(input) === "/phase1/action-queue/run-next")).toBe(false);
        expect(fetchMock.mock.calls.some(([input]) => String(input).includes("/approve"))).toBe(false);
    });

    it("uses the selected auto-refresh interval without mutating queue actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(queueItems);
            if (url === "/phase1/action-queue/stats") return ok({});
            if (init?.method === "POST" || init?.method === "PATCH") {
                throw new Error(`Selected auto-refresh interval must stay read-only: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<QueueWorkbench />);

        expect(await screen.findByText("act_queued")).toBeInTheDocument();
        vi.useFakeTimers();

        fireEvent.change(screen.getByLabelText("Chu kỳ tự làm mới"), { target: { value: "5000" } });
        fireEvent.click(screen.getByLabelText("Tự làm mới hàng đợi"));

        await act(async () => {
            vi.advanceTimersByTime(4999);
        });

        expect(fetchMock.mock.calls.filter(([input]) => String(input) === "/phase1/action-queue")).toHaveLength(1);
        expect(fetchMock.mock.calls.filter(([input]) => String(input) === "/phase1/action-queue/stats")).toHaveLength(1);

        await act(async () => {
            vi.advanceTimersByTime(1);
        });

        expect(fetchMock.mock.calls.filter(([input]) => String(input) === "/phase1/action-queue")).toHaveLength(2);
        expect(fetchMock.mock.calls.filter(([input]) => String(input) === "/phase1/action-queue/stats")).toHaveLength(2);
        expect(fetchMock.mock.calls.some(([input]) => String(input).includes("/approve"))).toBe(false);
        expect(fetchMock.mock.calls.some(([input]) => String(input) === "/phase1/action-queue/run-next")).toBe(false);
    });

    it("summarizes filtered queue results separately from global queue totals", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(queueItems);
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        render(
            <QueueWorkbench
                initialFilters={{ campaignId: "camp_june", status: "queued", type: "send_message" }}
            />,
        );

        expect(await screen.findByText("act_queued")).toBeInTheDocument();
        const summary = await screen.findByLabelText("Tóm tắt kết quả lọc");
        expect(within(summary).getByText("Kết quả lọc 1/3 action")).toBeInTheDocument();
        expect(within(summary).getByText("1 queued trong lọc")).toBeInTheDocument();
        expect(within(summary).getByText("0 lỗi/chặn trong lọc")).toBeInTheDocument();
        expect(screen.getByText("1 chờ + 1 đã duyệt")).toBeInTheDocument();
    });

    it("surfaces skipped queue totals as a filterable KPI without mutating queue actions", async () => {
        const skippedItems = [
            ...queueItems,
            {
                ...queueItems[0],
                action_id: "act_skipped",
                status: "skipped",
                target_id: "uid_skipped",
                reason: "Operator skipped candidate",
                updated_at: "2026-06-23T09:01:00.000Z",
            },
        ] as const;
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(skippedItems);
            if (init?.method && init.method !== "GET") {
                throw new Error(`Skipped KPI must stay read-only: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<QueueWorkbench />);

        expect(await screen.findByText("act_skipped")).toBeInTheDocument();
        expect(screen.getByText("1 action đã bỏ qua")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Bỏ qua/i }));

        expect(screen.getByText("act_skipped")).toBeInTheDocument();
        expect(screen.queryByText("act_queued")).not.toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("keeps failed and blocked actions together when filtering from the issue KPI", async () => {
        const issueItems = [
            ...queueItems,
            {
                ...queueItems[2],
                action_id: "act_blocked",
                status: "blocked",
                error: "Account temporarily blocked",
            },
        ] as const;
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(issueItems);
            if (init?.method && init.method !== "GET") {
                throw new Error(`Issue KPI must stay read-only: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<QueueWorkbench />);

        expect(await screen.findByText("act_failed")).toBeInTheDocument();
        expect(screen.getByText("act_blocked")).toBeInTheDocument();
        expect(screen.getByText("1 lỗi + 1 chặn")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Lỗi \/ bị chặn/i }));

        expect(screen.getByText("act_failed")).toBeInTheDocument();
        expect(screen.getByText("act_blocked")).toBeInTheDocument();
        expect(screen.queryByText("act_queued")).not.toBeInTheDocument();
        expect(screen.getByLabelText(/Lọc trạng thái/i)).toHaveValue("issues");
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("labels failed and blocked action runs as retries before explicit confirmation", async () => {
        const issueItems = [
            ...queueItems,
            {
                ...queueItems[2],
                action_id: "act_blocked",
                status: "blocked",
                error: "Account temporarily blocked",
            },
        ] as const;
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(issueItems);
            if (url === "/phase1/action-queue/run-next") return ok({ action_id: "act_failed" });
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<QueueWorkbench />);

        const failedRow = (await screen.findByText("act_failed")).closest("tr");
        expect(failedRow).toBeTruthy();

        await user.click(within(failedRow as HTMLElement).getByRole("button", { name: /Chạy lại act_failed/i }));

        expect(fetchMock.mock.calls.filter(([input]) => String(input) === "/phase1/action-queue/run-next")).toHaveLength(0);
        expect(screen.getByText(/Xác nhận chạy lại act_failed/i)).toBeInTheDocument();
    });

    it("filters queue items, bulk-approves selected queued actions, and opens JSON detail", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(queueItems);
            if (url === "/phase1/action-queue/act_queued/approve") {
                expect(JSON.parse(String(init?.body))).toEqual({});
                return ok({ ...queueItems[0], status: "approved" });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<QueueWorkbench />);

        expect(await screen.findByText("act_queued")).toBeInTheDocument();
        expect(screen.getByText("act_approved")).toBeInTheDocument();
        expect(screen.getByText("act_failed")).toBeInTheDocument();
        expect(screen.getByText("1 chờ + 1 đã duyệt")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText(/Lọc loại/i), { target: { value: "send_message" } });
        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "camp_june" } });
        fireEvent.change(screen.getByLabelText(/Tìm action/i), { target: { value: "uid_1" } });

        expect(screen.getByText("act_queued")).toBeInTheDocument();
        expect(screen.queryByText("act_approved")).not.toBeInTheDocument();

        await user.click(screen.getByLabelText("Chọn act_queued"));
        await user.click(screen.getByRole("button", { name: /Duyệt đã chọn/i }));
        await waitFor(() => {
            expect(screen.getByText(/Đã duyệt 1\/1 action đã chọn/i)).toBeInTheDocument();
        });

        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/action-queue/run-next",
            expect.objectContaining({ method: "POST" }),
        );

        await user.click(screen.getByRole("button", { name: /Xem JSON act_queued/i }));
        expect(screen.getByText(/"target_id": "uid_1"/i)).toBeInTheDocument();
        expect(screen.getByText(/"message": "Xin chao An"/i)).toBeInTheDocument();
    });

    it("requires confirmation before running an explicit action or account run-next", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(queueItems);
            if (url === "/phase1/action-queue/run-next") {
                const body = JSON.parse(String(init?.body));
                return ok({ action_id: body.action_id ?? "act_next", account_id: body.account_id });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<QueueWorkbench />);

        expect(await screen.findByText("act_approved")).toBeInTheDocument();
        const runNextCalls = () =>
            fetchMock.mock.calls.filter(([input]) => String(input) === "/phase1/action-queue/run-next");
        const row = screen.getByText("act_approved").closest("tr");
        expect(row).toBeTruthy();

        await user.click(within(row as HTMLElement).getByRole("button", { name: /Chạy act_approved/i }));
        expect(runNextCalls()).toHaveLength(0);
        expect(screen.getByText(/Xác nhận chạy act_approved/i)).toBeInTheDocument();

        await user.click(within(row as HTMLElement).getByRole("button", { name: /Xác nhận chạy act_approved/i }));
        await waitFor(() => {
            expect(runNextCalls()).toEqual(
                expect.arrayContaining([
                    expect.arrayContaining([
                        "/phase1/action-queue/run-next",
                        expect.objectContaining({
                            method: "POST",
                            body: JSON.stringify({ action_id: "act_approved" }),
                        }),
                    ]),
                ]),
            );
        });

        expect(runNextCalls()).toHaveLength(1);

        fireEvent.change(screen.getByLabelText(/Account ID để run-next/i), { target: { value: "acc_2" } });
        await user.click(screen.getByRole("button", { name: /^Run next$/i }));
        expect(runNextCalls()).toHaveLength(1);
        expect(screen.getByText(/Xác nhận run next cho acc_2/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /^Xác nhận run next$/i }));
        await waitFor(() => {
            expect(runNextCalls()).toEqual(
                expect.arrayContaining([
                    expect.arrayContaining([
                        "/phase1/action-queue/run-next",
                        expect.objectContaining({
                            method: "POST",
                            body: JSON.stringify({ account_id: "acc_2" }),
                        }),
                    ]),
                ]),
            );
        });
        expect(runNextCalls()).toEqual([
            expect.arrayContaining([
                "/phase1/action-queue/run-next",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ action_id: "act_approved" }),
                }),
            ]),
            expect.arrayContaining([
                "/phase1/action-queue/run-next",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ account_id: "acc_2" }),
                }),
            ]),
        ]);
    });

    it("requires confirmation before running the global next action without an account filter", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(queueItems);
            if (url === "/phase1/action-queue/stats") return ok({});
            if (url === "/phase1/action-queue/run-next") {
                expect(JSON.parse(String(init?.body))).toEqual({});
                return ok({ action_id: "act_global", status: "success" });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<QueueWorkbench />);

        expect(await screen.findByText("act_queued")).toBeInTheDocument();
        const runNextCalls = () =>
            fetchMock.mock.calls.filter(([input]) => String(input) === "/phase1/action-queue/run-next");

        await user.click(screen.getByRole("button", { name: /^Run next global$/i }));
        expect(runNextCalls()).toHaveLength(0);
        expect(screen.getByText(/Xác nhận chạy action tiếp theo toàn hệ thống/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /^Xác nhận run next global$/i }));
        await waitFor(() => expect(runNextCalls()).toHaveLength(1));
        expect(runNextCalls()[0]).toEqual([
            "/phase1/action-queue/run-next",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({}),
            }),
        ]);
    });

    it("selects only filtered queue actions before bulk approval", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(queueItems);
            if (url === "/phase1/action-queue/act_queued/approve") {
                expect(JSON.parse(String(init?.body))).toEqual({});
                return ok({ ...queueItems[0], status: "approved" });
            }
            if (url.includes("/approve")) {
                throw new Error(`Unexpected approve call: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(
            <QueueWorkbench
                initialFilters={{ campaignId: "camp_june", status: "queued", type: "send_message" }}
            />,
        );

        expect(await screen.findByText("act_queued")).toBeInTheDocument();
        expect(screen.queryByText("act_approved")).not.toBeInTheDocument();
        expect(screen.queryByText("act_failed")).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Chọn kết quả lọc/i }));
        expect(screen.getByText("1 đã chọn")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Duyệt đã chọn/i }));

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledWith(
                "/phase1/action-queue/act_queued/approve",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({}),
                }),
            );
        });
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/action-queue/run-next",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("creates a manual queued action without approving or running it", async () => {
        const createdAction = {
            action_id: "act_manual",
            type: "send_message",
            status: "queued",
            account_id: "acc_3",
            campaign_id: "camp_manual",
            template_id: "tmpl_manual",
            target_type: "user",
            target_id: "uid_3",
            payload: { message: "Xin chao Binh", attachments: ["D:/assets/dm.png"] },
            created_at: "2026-06-24T10:00:00.000Z",
            updated_at: "2026-06-24T10:00:00.000Z",
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    type: "send_message",
                    account_id: "acc_3",
                    campaign_id: "camp_manual",
                    template_id: "tmpl_manual",
                    target_type: "user",
                    target_id: "uid_3",
                    payload: { message: "Xin chao Binh", attachments: ["D:/assets/dm.png"] },
                });
                return ok(createdAction);
            }
            if (url === "/phase1/action-queue") return ok(queueItems);
            if (url === "/phase1/action-queue/stats") return ok({});
            if (url.includes("/approve") || url.includes("/run-next")) {
                throw new Error(`Manual create must not approve or run actions: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<QueueWorkbench />);

        expect(await screen.findByText("act_queued")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("New action type"), { target: { value: "send_message" } });
        fireEvent.change(screen.getByLabelText("New action account"), { target: { value: "acc_3" } });
        fireEvent.change(screen.getByLabelText("New action campaign"), { target: { value: "camp_manual" } });
        fireEvent.change(screen.getByLabelText("New action template"), { target: { value: "tmpl_manual" } });
        fireEvent.change(screen.getByLabelText("New action target id"), { target: { value: "uid_3" } });
        fireEvent.change(screen.getByLabelText("New action payload JSON"), {
            target: { value: JSON.stringify({ message: "Xin chao Binh", attachments: ["D:/assets/dm.png"] }, null, 2) },
        });

        await user.click(screen.getByRole("button", { name: "Create queued action" }));

        expect(await screen.findByText("Đã tạo action act_manual chờ duyệt.")).toBeInTheDocument();
        expect(screen.getByText("act_manual")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/action-queue/run-next",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("edits a queued action payload before approval or run", async () => {
        const updatedAction = {
            ...queueItems[0],
            account_id: "acc_2",
            campaign_id: "camp_reviewed",
            target_id: "uid_2",
            template_id: "tmpl_reviewed",
            payload: { message: "Xin chao Binh", attachments: [] },
            updated_at: "2026-06-24T09:00:00.000Z",
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/action-queue") return ok(queueItems);
            if (url === "/phase1/action-queue/act_queued" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({
                    account_id: "acc_2",
                    campaign_id: "camp_reviewed",
                    template_id: "tmpl_reviewed",
                    target_type: "user",
                    target_id: "uid_2",
                    payload: { message: "Xin chao Binh", attachments: [] },
                });
                return ok(updatedAction);
            }
            if (url.includes("/approve") || url.includes("/run-next")) {
                throw new Error(`Edit must not approve or run actions: ${url}`);
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<QueueWorkbench />);

        expect(await screen.findByText("act_queued")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Sửa action act_queued" }));
        expect(screen.getByLabelText("Edit action account")).toHaveAttribute("list", "queue-account-options");
        fireEvent.change(screen.getByLabelText("Edit action account"), { target: { value: "acc_2" } });
        fireEvent.change(screen.getByLabelText("Edit action campaign"), { target: { value: "camp_reviewed" } });
        fireEvent.change(screen.getByLabelText("Edit action template"), { target: { value: "tmpl_reviewed" } });
        fireEvent.change(screen.getByLabelText("Edit action target id"), { target: { value: "uid_2" } });
        fireEvent.change(screen.getByLabelText("Edit action payload JSON"), {
            target: { value: JSON.stringify({ message: "Xin chao Binh", attachments: [] }, null, 2) },
        });
        await user.click(screen.getByRole("button", { name: "Save action edit" }));

        expect(await screen.findByText("Đã cập nhật action act_queued.")).toBeInTheDocument();
        expect(screen.getByText("camp_reviewed")).toBeInTheDocument();
        expect(screen.getByText("uid_2")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/action-queue/run-next",
            expect.objectContaining({ method: "POST" }),
        );
    });
});
