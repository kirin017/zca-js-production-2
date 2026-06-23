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
        fireEvent.change(screen.getByLabelText(/UID list/i), { target: { value: "123\n456" } });
        fireEvent.change(screen.getByLabelText(/Account IDs/i), { target: { value: "bot1" } });
        fireEvent.change(screen.getByLabelText(/^Limit$/i), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText(/Per-account limit/i), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText(/Template/i), { target: { value: "Xin chao {{first_name}}" } });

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
        fireEvent.change(screen.getByLabelText(/Template/i), {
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
        fireEvent.change(screen.getByLabelText(/Template/i), { target: { value: "Tin cho {{Tên nhóm}}" } });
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
});
