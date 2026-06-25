import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PostWorkbench } from "./PostWorkbench";
import { CONTENT_REVIEW_REQUIRED_HEADERS } from "./contentReviewModel";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("PostWorkbench", () => {
    it("loads account suggestions for the post queue account without queueing", async () => {
        const phase1Accounts = [
            { account_id: "bot_1", display_name: "Mai Linh", role: "poster", status: "active" },
            { account_id: "bot_2", display_name: "Bao An", role: "group_care", status: "warming" },
        ];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/accounts") {
                expect(init?.method).toBe("GET");
                return ok(phase1Accounts);
            }
            if (url === "/phase1/invite-source-groups") {
                expect(init?.method).toBe("GET");
                return ok([]);
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Post account suggestions must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const { container } = render(<PostWorkbench />);

        expect(await screen.findByText("2 account sẵn sàng chọn")).toBeInTheDocument();
        expect(screen.getByLabelText("Tài khoản đăng")).toHaveAttribute("list", "campaign-account-options");
        expect(
            Array.from(container.querySelectorAll<HTMLOptionElement>("#campaign-account-options option")).map((option) => [
                option.value,
                option.label,
            ]),
        ).toEqual([
            ["bot_1", "Mai Linh - bot_1 - poster - active"],
            ["bot_2", "Bao An - bot_2 - group_care - warming"],
        ]);
        expect(fetchMock).toHaveBeenCalledWith("/phase1/accounts", expect.objectContaining({ method: "GET" }));
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("generates pasted content review rows and displays returned updates", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input) === "/content-review/rows/generate") {
                const body = JSON.parse(String(init?.body));
                expect(body.rows).toHaveLength(1);
                expect(body.rows[0].values.target_group_name).toBe("Nhom an lanh");
                return ok({
                    rows: [{ rowNumber: 2, status: "generated", updates: [] }],
                    counts: { generated: 1, saved: 0, skipped: 0, errors: 0 },
                    updates: [{ rowNumber: 2, header: "generated_content", value: "Ban viet moi" }],
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        fireEvent.change(screen.getByLabelText(/Sheet rows/i), {
            target: {
                value: [
                    CONTENT_REVIEW_REQUIRED_HEADERS.join("\t"),
                    [
                        "2026-06-24",
                        "09:30",
                        "Nhom an lanh",
                        "https://zalo.me/g/example",
                        "Me bim",
                        "Nguon bai viet rat dai ".repeat(8),
                        "Them CTA",
                        "",
                        "",
                        "",
                        "",
                        "",
                        "",
                    ].join("\t"),
                ].join("\n"),
            },
        });

        await user.click(screen.getByRole("button", { name: /Generate drafts/i }));

        await waitFor(() => {
            expect(screen.getAllByText(/Generated 1/).length).toBeGreaterThan(0);
        });
        expect(screen.getByText("generated_content")).toBeInTheDocument();
        expect(screen.getByText("Ban viet moi")).toBeInTheDocument();
    });

    it("loads the content review library", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input) === "/content-review/library") {
                return ok([{ content_id: "content_review_1", target_group_name: "Nhom A", saved_at: "2026-06-23" }]);
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        await user.click(screen.getByRole("button", { name: /Load library/i }));

        expect(await screen.findByText("content_review_1")).toBeInTheDocument();
        expect(screen.getByText("Nhom A")).toBeInTheDocument();
    });

    it("auto-loads saved content schedule when the post workbench opens without queueing", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/accounts") return ok([]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/content-review/library") {
                expect(init?.method).toBe("GET");
                return ok([
                    {
                        content_id: "content_auto",
                        post_date: "2026-06-26",
                        post_time: "08:15",
                        target_group_name: "Nhom Tu Dong",
                        generated_content: "Bai da luu tu dong hien cho MKT.",
                        saved_at: "2026-06-25T08:00:00.000Z",
                    },
                ]);
            }
            if (url === "/phase1/action-queue") {
                throw new Error("Opening the post workbench must not queue saved content.");
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Auto-loading saved content must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<PostWorkbench />);

        expect(await screen.findByText("Posting schedule review")).toBeInTheDocument();
        expect(await screen.findByText("content_auto")).toBeInTheDocument();
        expect(screen.getByText("2026-06-26 · 08:15")).toBeInTheDocument();
        expect(screen.getByText("Bai da luu tu dong hien cho MKT.")).toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledWith("/content-review/library", expect.objectContaining({ method: "GET" }));
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("shows an empty saved-content state after the auto-loaded library is empty", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/accounts") return ok([]);
            if (url === "/phase1/invite-source-groups") return ok([]);
            if (url === "/content-review/library") {
                expect(init?.method).toBe("GET");
                return ok([]);
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Empty library auto-load must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<PostWorkbench />);

        expect(await screen.findByText("No saved content is saved yet.")).toBeInTheDocument();
        expect(screen.queryByText("No saved content loaded yet.")).not.toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("shows saved content as a posting schedule for MKT review", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input) === "/content-review/library") {
                return ok([
                    {
                        content_id: "content_late",
                        post_date: "2026-06-25",
                        post_time: "15:00",
                        target_group_name: "Nhom Chieu",
                        generated_content: "Ban viet chieu de MKT check.",
                        saved_at: "2026-06-23T08:00:00.000Z",
                    },
                    {
                        content_id: "content_early",
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom Sang",
                        generated_content: "Ban viet sang de MKT check.",
                        saved_at: "2026-06-23T07:00:00.000Z",
                    },
                ]);
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        await user.click(screen.getByRole("button", { name: /Load library/i }));

        expect(await screen.findByText("Posting schedule review")).toBeInTheDocument();
        expect(screen.getByText("2026-06-24 · 09:30")).toBeInTheDocument();
        expect(screen.getByText("Ban viet sang de MKT check.")).toBeInTheDocument();

        const earlyRow = screen.getByText("content_early").closest("tr");
        const lateRow = screen.getByText("content_late").closest("tr");
        expect(earlyRow?.compareDocumentPosition(lateRow as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it("filters the saved posting schedule by date and search text", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input) === "/content-review/library") {
                return ok([
                    {
                        content_id: "content_late",
                        post_date: "2026-06-25",
                        post_time: "15:00",
                        target_group_name: "Nhom Chieu",
                        generated_content: "Ban viet chieu de MKT check.",
                        saved_at: "2026-06-23T08:00:00.000Z",
                    },
                    {
                        content_id: "content_early",
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom Sang",
                        generated_content: "Ban viet sang de MKT check.",
                        saved_at: "2026-06-23T07:00:00.000Z",
                    },
                    {
                        content_id: "content_unscheduled",
                        target_group_name: "Nhom Chua Lich",
                        generated_content: "Ban viet chua co gio dang.",
                        saved_at: "2026-06-23T09:00:00.000Z",
                    },
                ]);
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        await user.click(screen.getByRole("button", { name: /Load library/i }));

        expect(await screen.findByText("3/3 saved posts")).toBeInTheDocument();
        expect(screen.getByText("content_early")).toBeInTheDocument();
        expect(screen.getByText("content_late")).toBeInTheDocument();
        expect(screen.getByText("content_unscheduled")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Lọc ngày đăng"), { target: { value: "2026-06-24" } });

        expect(screen.getByText("1/3 saved posts")).toBeInTheDocument();
        expect(screen.getByText("content_early")).toBeInTheDocument();
        expect(screen.queryByText("content_late")).not.toBeInTheDocument();
        expect(screen.queryByText("content_unscheduled")).not.toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Tìm lịch đăng"), { target: { value: "chieu" } });

        expect(screen.getByText("0/3 saved posts")).toBeInTheDocument();
        expect(screen.getByText("Không có nội dung đã lưu phù hợp.")).toBeInTheDocument();
    });

    it("shows when saved posting schedule results are truncated and lets MKT review more", async () => {
        const savedPosts = Array.from({ length: 25 }, (_, index) => ({
            content_id: `content_bulk_${String(index + 1).padStart(2, "0")}`,
            post_date: "2026-06-24",
            post_time: `${String(8 + Math.floor(index / 2)).padStart(2, "0")}:${index % 2 ? "30" : "00"}`,
            target_group_name: `Nhom ${index + 1}`,
            generated_content: `Ban viet ${index + 1} de MKT check.`,
            saved_at: "2026-06-23T07:00:00.000Z",
        }));
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input) === "/content-review/library") return ok(savedPosts);
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        expect(await screen.findByText("content_bulk_01")).toBeInTheDocument();
        expect(screen.getByText("Đang hiển thị 20/25 bài phù hợp.")).toBeInTheDocument();
        expect(screen.queryByText("content_bulk_25")).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Xem thêm lịch đăng" }));

        expect(screen.getByText("Đang hiển thị 25/25 bài phù hợp.")).toBeInTheDocument();
        expect(screen.getByText("content_bulk_25")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Xem thêm lịch đăng" })).not.toBeInTheDocument();
    });

    it("summarizes saved posts by publishing day for MKT schedule review", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input) === "/content-review/library") {
                return ok([
                    {
                        content_id: "content_morning",
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom Sang",
                        target_group_link: "https://zalo.me/g/sang",
                        generated_content: "Ban viet sang.",
                        saved_at: "2026-06-23T07:00:00.000Z",
                    },
                    {
                        content_id: "content_missing_time",
                        post_date: "2026-06-24",
                        target_group_name: "Nhom Trua",
                        generated_content: "Ban viet trua.",
                        saved_at: "2026-06-23T08:00:00.000Z",
                    },
                    {
                        content_id: "content_missing_group",
                        post_date: "2026-06-25",
                        post_time: "15:00",
                        generated_content: "Ban viet chieu.",
                        saved_at: "2026-06-23T09:00:00.000Z",
                    },
                ]);
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        await user.click(screen.getByRole("button", { name: /Load library/i }));

        expect(await screen.findByText("MKT daily schedule board")).toBeInTheDocument();
        expect(screen.getByText("2 posts")).toBeInTheDocument();
        expect(screen.getByText("09:30, chưa có giờ")).toBeInTheDocument();
        expect(screen.getByText("1 thiếu giờ")).toBeInTheDocument();
        expect(screen.getByText("1 thiếu nhóm/link")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Lọc ngày 2026-06-25" }));

        expect(screen.getByLabelText("Lọc ngày đăng")).toHaveValue("2026-06-25");
        expect(screen.getByText("1/3 saved posts")).toBeInTheDocument();
        expect(screen.getByText("content_missing_group")).toBeInTheDocument();
        expect(screen.queryByText("content_morning")).not.toBeInTheDocument();
    });

    it("summarizes MKT review status counts by publishing day", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input) === "/content-review/library") {
                return ok([
                    {
                        content_id: "content_pending",
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom Sang",
                        generated_content: "Bai cho MKT check.",
                        review_status: "pending_review",
                        saved_at: "2026-06-23T07:00:00.000Z",
                    },
                    {
                        content_id: "content_approved",
                        post_date: "2026-06-24",
                        post_time: "10:30",
                        target_group_name: "Nhom Trua",
                        generated_content: "Bai da duyet.",
                        review_status: "approved",
                        saved_at: "2026-06-23T08:00:00.000Z",
                    },
                    {
                        content_id: "content_needs_changes",
                        post_date: "2026-06-24",
                        post_time: "15:00",
                        target_group_name: "Nhom Chieu",
                        generated_content: "Bai can sua.",
                        review_status: "needs_changes",
                        saved_at: "2026-06-23T09:00:00.000Z",
                    },
                ]);
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<PostWorkbench />);

        const dayRow = (await screen.findByRole("button", { name: "Lọc ngày 2026-06-24" })).closest("article");

        expect(within(dayRow as HTMLElement).getByText("1 Chờ MKT")).toBeInTheDocument();
        expect(within(dayRow as HTMLElement).getByText("1 Đã duyệt")).toBeInTheDocument();
        expect(within(dayRow as HTMLElement).getByText("1 Cần sửa")).toBeInTheDocument();
    });

    it("filters the saved schedule by day and MKT status from the daily board", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/content-review/library") {
                expect(init?.method).toBe("GET");
                return ok([
                    {
                        content_id: "content_pending",
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom Sang",
                        generated_content: "Bai cho MKT check.",
                        review_status: "pending_review",
                        saved_at: "2026-06-23T07:00:00.000Z",
                    },
                    {
                        content_id: "content_needs_changes",
                        post_date: "2026-06-24",
                        post_time: "15:00",
                        target_group_name: "Nhom Chieu",
                        generated_content: "Bai can sua.",
                        review_status: "needs_changes",
                        saved_at: "2026-06-23T09:00:00.000Z",
                    },
                    {
                        content_id: "content_other_day_changes",
                        post_date: "2026-06-25",
                        post_time: "08:00",
                        target_group_name: "Nhom Khac",
                        generated_content: "Bai can sua ngay khac.",
                        review_status: "needs_changes",
                        saved_at: "2026-06-23T10:00:00.000Z",
                    },
                ]);
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Daily board filter shortcut must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        await user.click(await screen.findByRole("button", { name: "Lọc Cần sửa ngày 2026-06-24" }));

        expect(screen.getByLabelText("Lọc ngày đăng")).toHaveValue("2026-06-24");
        expect(screen.getByLabelText("Lọc trạng thái MKT")).toHaveValue("needs_changes");
        expect(screen.getByText("1/3 saved posts")).toBeInTheDocument();
        expect(screen.getByText("content_needs_changes")).toBeInTheDocument();
        expect(screen.queryByText("content_pending")).not.toBeInTheDocument();
        expect(screen.queryByText("content_other_day_changes")).not.toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("shows review notes in the saved posting schedule and searches them", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input) === "/content-review/library") {
                return ok([
                    {
                        content_id: "content_note",
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom Sang",
                        target_audience_note: "Me bim quan tam bua sang nhanh",
                        generated_content: "Ban viet sang de MKT check.",
                        source_post_excerpt: "Bai goc ve bua sang healthy",
                        source_sheet_row_number: 12,
                        review_note: "Can them CTA inbox truoc khi dang",
                        saved_at: "2026-06-23T07:00:00.000Z",
                    },
                    {
                        content_id: "content_plain",
                        post_date: "2026-06-24",
                        post_time: "10:30",
                        target_group_name: "Nhom Khac",
                        generated_content: "Ban viet khac.",
                        saved_at: "2026-06-23T08:00:00.000Z",
                    },
                ]);
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        await user.click(screen.getByRole("button", { name: /Load library/i }));

        expect(await screen.findByText("Can them CTA inbox truoc khi dang")).toBeInTheDocument();
        expect(screen.getByText("Me bim quan tam bua sang nhanh")).toBeInTheDocument();
        expect(screen.getByText("Bai goc ve bua sang healthy")).toBeInTheDocument();
        expect(screen.getByText("Sheet row 12")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Tìm lịch đăng"), { target: { value: "cta inbox" } });

        expect(screen.getByText("1/2 saved posts")).toBeInTheDocument();
        expect(screen.getByText("content_note")).toBeInTheDocument();
        expect(screen.queryByText("content_plain")).not.toBeInTheDocument();
    });

    it("edits a saved content review item before queueing", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/content-review/library" && (!init || init.method === "GET")) {
                return ok([
                    {
                        content_id: "content_review_1",
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom Sang",
                        target_group_link: "https://zalo.me/g/sang",
                        target_audience_note: "Me bim",
                        generated_content: "Ban cu can sua.",
                        review_note: "Can MKT check",
                        saved_at: "2026-06-23T07:00:00.000Z",
                    },
                ]);
            }
            if (url === "/content-review/library/content_review_1" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({
                    post_date: "2026-06-25",
                    post_time: "15:30",
                    target_group_name: "Nhom Chieu",
                    target_group_link: "https://zalo.me/g/chieu",
                    target_audience_note: "Me bim sau gio lam",
                    generated_content: "Ban MKT da sua.",
                    review_note: "Da check lan 2",
                    review_status: "pending_review",
                });
                return ok({
                    content_id: "content_review_1",
                    post_date: "2026-06-25",
                    post_time: "15:30",
                    target_group_name: "Nhom Chieu",
                    target_group_link: "https://zalo.me/g/chieu",
                    target_audience_note: "Me bim sau gio lam",
                    generated_content: "Ban MKT da sua.",
                    review_note: "Da check lan 2",
                    review_status: "pending_review",
                    saved_at: "2026-06-23T07:00:00.000Z",
                    updated_at: "2026-06-24T08:00:00.000Z",
                });
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        await user.click(screen.getByRole("button", { name: /Load library/i }));
        await user.click(await screen.findByRole("button", { name: "Sửa nội dung content_review_1" }));

        fireEvent.change(screen.getByLabelText("Saved post date"), { target: { value: "2026-06-25" } });
        fireEvent.change(screen.getByLabelText("Saved post time"), { target: { value: "15:30" } });
        fireEvent.change(screen.getByLabelText("Saved target group"), { target: { value: "Nhom Chieu" } });
        fireEvent.change(screen.getByLabelText("Saved target link"), { target: { value: "https://zalo.me/g/chieu" } });
        fireEvent.change(screen.getByLabelText("Saved audience note"), { target: { value: "Me bim sau gio lam" } });
        fireEvent.change(screen.getByLabelText("Saved content body"), { target: { value: "Ban MKT da sua." } });
        fireEvent.change(screen.getByLabelText("Saved review note"), { target: { value: "Da check lan 2" } });
        await user.click(screen.getByRole("button", { name: "Save saved content" }));

        expect(await screen.findByText(/Saved content updated: content_review_1\./)).toBeInTheDocument();
        expect(screen.getByText("2026-06-25 · 15:30")).toBeInTheDocument();
        expect(screen.getAllByText("Ban MKT da sua.").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Da check lan 2").length).toBeGreaterThan(0);
    });

    it("requires MKT approval before applying saved content to the post queue", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_approved",
                        source_group_name: "Nhom Da Duyet",
                        source_group_link: "https://zalo.me/g/approved",
                        source_account: "bot_1",
                    },
                ]);
            }
            if (url === "/content-review/library" && (!init || init.method === "GET")) {
                return ok([
                    {
                        content_id: "content_review_1",
                        post_date: "2026-06-25",
                        post_time: "15:30",
                        target_group_name: "Nhom Da Duyet",
                        target_group_link: "https://zalo.me/g/approved",
                        generated_content: "Noi dung cho MKT duyet.",
                        review_status: "pending_review",
                        saved_at: "2026-06-23T07:00:00.000Z",
                    },
                ]);
            }
            if (url === "/content-review/library/content_review_1" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({ review_status: "approved" });
                return ok({
                    content_id: "content_review_1",
                    post_date: "2026-06-25",
                    post_time: "15:30",
                    target_group_name: "Nhom Da Duyet",
                    target_group_link: "https://zalo.me/g/approved",
                    generated_content: "Noi dung cho MKT duyet.",
                    review_status: "approved",
                    saved_at: "2026-06-23T07:00:00.000Z",
                    updated_at: "2026-06-24T08:00:00.000Z",
                });
            }
            if (url === "/phase1/action-queue") {
                throw new Error("Post queue should not be created by applying saved content.");
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        await user.click(screen.getByRole("button", { name: /Load library/i }));
        expect((await screen.findAllByText("Chờ MKT")).length).toBeGreaterThan(0);

        await user.click(screen.getByRole("button", { name: "Dùng nội dung content_review_1" }));
        expect(screen.getByText(/MKT phải duyệt content_review_1 trước khi đưa vào queue đăng\./)).toBeInTheDocument();
        expect(screen.getByLabelText("Nội dung đăng nhóm")).toHaveValue("");

        await user.click(screen.getByRole("button", { name: "Duyệt content_review_1" }));
        expect((await screen.findAllByText("Đã duyệt")).length).toBeGreaterThan(0);
        expect(await screen.findByText(/MKT review updated: content_review_1 -> approved\./)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Dùng nội dung content_review_1" }));
        expect(screen.getByLabelText("Nội dung đăng nhóm")).toHaveValue("Noi dung cho MKT duyet.");
        expect(screen.getByText(/Đã đưa content_review_1 vào nội dung đăng nhóm/i)).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/action-queue")).toBe(false);
    });

    it("applies saved content to the group post queue composer", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_1",
                        source_group_name: "Nhom An Lanh",
                        source_account: "bot_1",
                    },
                ]);
            }
            if (url === "/content-review/library") {
                return ok([
                    {
                        content_id: "content_review_1",
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom An Lanh",
                        generated_content: "Noi dung da duyet cho MKT.",
                        review_status: "approved",
                        saved_at: "2026-06-23T07:00:00.000Z",
                    },
                ]);
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        await user.click(screen.getByRole("button", { name: /Load library/i }));
        await user.click(await screen.findByRole("button", { name: "Dùng nội dung content_review_1" }));

        expect(screen.getByLabelText("Nội dung đăng nhóm")).toHaveValue("Noi dung da duyet cho MKT.");
        expect(screen.getByLabelText("Campaign đăng bài")).toHaveValue("content_review_1");
        expect(screen.getByText(/Đã đưa content_review_1 vào nội dung đăng nhóm/i)).toBeInTheDocument();
    });

    it("copies saved content from the schedule without queueing", async () => {
        const user = userEvent.setup();
        if (!globalThis.navigator.clipboard) {
            Object.defineProperty(globalThis.navigator, "clipboard", {
                configurable: true,
                value: { writeText: async () => undefined },
            });
        }
        const writeText = vi.spyOn(globalThis.navigator.clipboard, "writeText").mockResolvedValue(undefined);
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/content-review/library") {
                expect(init?.method).toBe("GET");
                return ok([
                    {
                        content_id: "content_review_1",
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom An Lanh",
                        generated_content: "Noi dung can copy cho MKT.",
                        review_status: "pending_review",
                        saved_at: "2026-06-23T07:00:00.000Z",
                    },
                ]);
            }
            if (url === "/phase1/action-queue") {
                throw new Error("Copying saved content must not create queue actions.");
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Copying saved content must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<PostWorkbench />);

        const copyButton = await screen.findByRole("button", { name: "Copy nội dung content_review_1" });
        expect(copyButton).not.toBeDisabled();
        await user.click(copyButton);

        await waitFor(() => expect(writeText).toHaveBeenCalledWith("Noi dung can copy cho MKT."));
        expect(screen.getByText(/Đã copy nội dung content_review_1\./)).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/action-queue")).toBe(false);
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });

    it("selects the matching source group from a saved content link before queueing", async () => {
        const createdBodies: unknown[] = [];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_other",
                        source_group_name: "Nhom Khac",
                        source_group_link: "https://zalo.me/g/khac",
                        source_account: "bot_1",
                    },
                    {
                        source_group_id: "src_match",
                        source_group_name: "Nhom An Lanh",
                        source_group_link: "https://zalo.me/g/an-lanh/",
                        source_account: "bot_1",
                    },
                ]);
            }
            if (url === "/content-review/library") {
                return ok([
                    {
                        content_id: "content_review_1",
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom An Lanh",
                        target_group_link: "https://zalo.me/g/an-lanh",
                        generated_content: "Noi dung da duyet cho nhom an lanh.",
                        review_status: "approved",
                        saved_at: "2026-06-23T07:00:00.000Z",
                    },
                ]);
            }
            if (url === "/phase1/action-queue" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                createdBodies.push(body);
                return ok({ action_id: `act_${body.target_id}`, type: "post_group", status: "queued" });
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        expect(await screen.findByLabelText("Chọn nhóm src_match")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Load library/i }));
        await user.click(await screen.findByRole("button", { name: "Dùng nội dung content_review_1" }));

        expect(screen.getByLabelText("Chọn nhóm src_match")).toBeChecked();
        fireEvent.change(screen.getByLabelText("Tài khoản đăng"), { target: { value: "bot_1" } });
        await user.click(screen.getByRole("button", { name: "Tạo hàng đợi chờ duyệt" }));

        await waitFor(() => {
            expect(screen.getByText(/Đã tạo 1 job đăng bài chờ duyệt/i)).toBeInTheDocument();
        });
        expect(createdBodies).toEqual([
            {
                type: "post_group",
                account_id: "bot_1",
                target_type: "group",
                target_id: "src_match",
                campaign_id: "content_review_1",
                payload: {
                    message: "Noi dung da duyet cho nhom an lanh.",
                    attachments: [],
                },
            },
        ]);
    });

    it("loads a workbook plan and applies the selected schedule row to the post composer", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_match",
                        source_group_name: "Nhom An Lanh",
                        source_account: "bot_1",
                    },
                ]);
            }
            if (url === "/phase1/template-workbook/plan") {
                expect(JSON.parse(String(init?.body))).toEqual({ url: "https://docs.google.com/spreadsheets/d/demo/edit" });
                return ok({
                    stats: {
                        group_count: 1,
                        executable_group_count: 1,
                        schedule_row_count: 1,
                        template_count: 1,
                    },
                    warnings: [],
                    groups: [
                        {
                            workbook_group_id: "wb_1",
                            group_name: "Nhom An Lanh",
                            group_link: "https://zalo.me/g/an-lanh",
                            schedule_tab: "Lich_LMTD",
                            frequency: "3 bai/tuần",
                            matched_app_groups: [{ source_group_id: "src_match", source_group_name: "Nhom An Lanh" }],
                        },
                    ],
                    schedule_tabs: [
                        {
                            key: "Lich_LMTD",
                            title: "Lich_LMTD",
                            rows: [
                                {
                                    schedule_tab: "Lich_LMTD",
                                    schedule_row_index: 1,
                                    template_id: "tmpl_1",
                                    form_message: "Noi dung tu workbook.",
                                    poster_prompt: "Prompt anh workbook",
                                    "Chủ đề cụ thể": "Chu de dinh duong",
                                },
                            ],
                        },
                    ],
                });
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        fireEvent.change(screen.getByLabelText("Workbook URL"), {
            target: { value: "https://docs.google.com/spreadsheets/d/demo/edit" },
        });
        await user.click(screen.getByRole("button", { name: "Load workbook" }));
        await user.click(await screen.findByRole("button", { name: "Áp dòng lịch vào composer" }));

        expect(screen.getAllByText(/Đã nạp 1 nhóm, 1 dòng lịch/i).length).toBeGreaterThan(0);
        expect(screen.getByLabelText("Nhóm workbook")).toHaveValue("wb_1");
        expect(screen.getByLabelText("Nội dung đăng nhóm")).toHaveValue("Noi dung tu workbook.");
        expect(screen.getByLabelText("Campaign đăng bài")).toHaveValue("wb_1");
        expect(screen.getByLabelText("Chọn nhóm src_match")).toBeChecked();
        expect(screen.getByText(/Đã áp dòng lịch workbook cho Nhom An Lanh/i)).toBeInTheDocument();
    });

    it("queues workbook posts with template variables for backend rendering", async () => {
        const createdBodies: unknown[] = [];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_match",
                        source_group_name: "Nhom An Lanh",
                        source_group_link: "https://zalo.me/g/an-lanh",
                        source_account: "bot_1",
                    },
                ]);
            }
            if (url === "/phase1/template-workbook/plan") {
                return ok({
                    stats: { group_count: 1, executable_group_count: 1, schedule_row_count: 1, template_count: 1 },
                    warnings: [],
                    groups: [
                        {
                            workbook_group_id: "wb_1",
                            group_name: "Nhom An Lanh",
                            group_link: "https://zalo.me/g/an-lanh",
                            schedule_tab: "Lich_LMTD",
                            matched_app_groups: [{ source_group_id: "src_match", source_group_name: "Nhom An Lanh" }],
                            variables: { "CTA/chuyển đổi": "Đặt deal hôm nay" },
                        },
                    ],
                    schedule_tabs: [
                        {
                            key: "Lich_LMTD",
                            title: "Lich_LMTD",
                            rows: [
                                {
                                    schedule_tab: "Lich_LMTD",
                                    schedule_row_index: 1,
                                    form_message:
                                        "Xin {{workbook_group_name}} - {{poster_prompt}} - {{CTA/chuyển đổi}}",
                                    poster_prompt: "Prompt anh workbook",
                                },
                            ],
                        },
                    ],
                });
            }
            if (url === "/phase1/action-queue" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                createdBodies.push(body);
                return ok({ action_id: "act_src_match", type: "post_group", status: "queued" });
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        fireEvent.change(screen.getByLabelText("Workbook URL"), {
            target: { value: "https://docs.google.com/spreadsheets/d/demo/edit" },
        });
        await user.click(screen.getByRole("button", { name: "Load workbook" }));
        await user.click(await screen.findByRole("button", { name: "Áp dòng lịch vào composer" }));
        fireEvent.change(screen.getByLabelText("Tài khoản đăng"), { target: { value: "bot_1" } });
        await user.click(screen.getByRole("button", { name: "Tạo hàng đợi chờ duyệt" }));

        await waitFor(() => {
            expect(screen.getByText(/Đã tạo 1 job đăng bài chờ duyệt/i)).toBeInTheDocument();
        });
        expect(createdBodies).toEqual([
            {
                type: "post_group",
                account_id: "bot_1",
                target_type: "group",
                target_id: "src_match",
                campaign_id: "wb_1",
                payload: {
                    message: "Xin {{workbook_group_name}} - {{poster_prompt}} - {{CTA/chuyển đổi}}",
                    attachments: [],
                    template_variables: expect.objectContaining({
                        workbook_group_id: "wb_1",
                        workbook_group_name: "Nhom An Lanh",
                        poster_prompt: "Prompt anh workbook",
                        "CTA/chuyển đổi": "Đặt deal hôm nay",
                        source_group_id: "src_match",
                    }),
                },
            },
        ]);
    });

    it("blocks queued workbook posts when template variables are unresolved", async () => {
        const createdBodies: unknown[] = [];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_match",
                        source_group_name: "Nhom An Lanh",
                        source_account: "bot_1",
                    },
                ]);
            }
            if (url === "/phase1/template-workbook/plan") {
                return ok({
                    stats: { group_count: 1, executable_group_count: 1, schedule_row_count: 1, template_count: 1 },
                    warnings: [],
                    groups: [
                        {
                            workbook_group_id: "wb_1",
                            group_name: "Nhom An Lanh",
                            schedule_tab: "Lich_LMTD",
                            matched_app_groups: [{ source_group_id: "src_match", source_group_name: "Nhom An Lanh" }],
                        },
                    ],
                    schedule_tabs: [
                        {
                            key: "Lich_LMTD",
                            title: "Lich_LMTD",
                            rows: [
                                {
                                    schedule_tab: "Lich_LMTD",
                                    schedule_row_index: 1,
                                    form_message: "Xin {{workbook_group_name}} {{missing}}",
                                },
                            ],
                        },
                    ],
                });
            }
            if (url === "/phase1/action-queue" && init?.method === "POST") {
                createdBodies.push(JSON.parse(String(init.body)));
                return ok({ action_id: "act_src_match", type: "post_group", status: "queued" });
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        fireEvent.change(screen.getByLabelText("Workbook URL"), {
            target: { value: "https://docs.google.com/spreadsheets/d/demo/edit" },
        });
        await user.click(screen.getByRole("button", { name: "Load workbook" }));
        await user.click(await screen.findByRole("button", { name: "Áp dòng lịch vào composer" }));
        fireEvent.change(screen.getByLabelText("Tài khoản đăng"), { target: { value: "bot_1" } });
        await user.click(screen.getByRole("button", { name: "Tạo hàng đợi chờ duyệt" }));

        expect(createdBodies).toEqual([]);
        expect(screen.getByText(/Còn placeholder chưa có dữ liệu/i)).toBeInTheDocument();
        expect(screen.getAllByText(/Nhom An Lanh: {{missing}}/i).length).toBeGreaterThan(0);
    });

    it("shows rendered workbook post preview before queueing", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_match",
                        source_group_name: "Nhom An Lanh",
                        source_account: "bot_1",
                    },
                ]);
            }
            if (url === "/phase1/template-workbook/plan") {
                return ok({
                    stats: { group_count: 1, executable_group_count: 1, schedule_row_count: 1, template_count: 1 },
                    warnings: [],
                    groups: [
                        {
                            workbook_group_id: "wb_1",
                            group_name: "Nhom An Lanh",
                            schedule_tab: "Lich_LMTD",
                            matched_app_groups: [{ source_group_id: "src_match", source_group_name: "Nhom An Lanh" }],
                        },
                    ],
                    schedule_tabs: [
                        {
                            key: "Lich_LMTD",
                            title: "Lich_LMTD",
                            rows: [
                                {
                                    schedule_tab: "Lich_LMTD",
                                    schedule_row_index: 1,
                                    form_message: "Xin {{workbook_group_name}} - {{poster_prompt}}",
                                    poster_prompt: "Prompt anh workbook",
                                },
                            ],
                        },
                    ],
                });
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        fireEvent.change(screen.getByLabelText("Workbook URL"), {
            target: { value: "https://docs.google.com/spreadsheets/d/demo/edit" },
        });
        await user.click(screen.getByRole("button", { name: "Load workbook" }));
        await user.click(await screen.findByRole("button", { name: "Áp dòng lịch vào composer" }));

        expect(screen.getByText("Preview đăng nhóm")).toBeInTheDocument();
        expect(screen.getByText("Placeholder bài đăng: OK")).toBeInTheDocument();
        expect(screen.getByText(/Xin Nhom An Lanh - Prompt anh workbook/i)).toBeInTheDocument();
    });

    it("uses pasted placeholder rows to preview and queue group posts", async () => {
        const createdBodies: unknown[] = [];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_match",
                        source_group_name: "Nhom An Lanh",
                        source_account: "bot_1",
                    },
                ]);
            }
            if (url === "/phase1/action-queue" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                createdBodies.push(body);
                return ok({ action_id: "act_src_match", type: "post_group", status: "queued" });
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        expect(await screen.findByText("Nhom An Lanh")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Dữ liệu placeholder CSV/TSV/JSON"), {
            target: {
                value: "Nhóm Zalo final\tCTA/chuyển đổi\nNhom An Lanh\tĐặt deal hôm nay",
            },
        });
        fireEvent.change(screen.getByLabelText("Tài khoản đăng"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Campaign đăng bài"), { target: { value: "post_june" } });
        fireEvent.change(screen.getByLabelText("Nội dung đăng nhóm"), {
            target: { value: "CTA {{CTA/chuyển đổi}} cho {{source_group_name}}" },
        });
        await user.click(screen.getByLabelText("Chọn nhóm src_match"));

        expect(screen.getByText("Placeholder bài đăng: OK")).toBeInTheDocument();
        expect(screen.getByText(/CTA Đặt deal hôm nay cho Nhom An Lanh/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Tạo hàng đợi chờ duyệt" }));

        await waitFor(() => {
            expect(screen.getByText(/Đã tạo 1 job đăng bài chờ duyệt/i)).toBeInTheDocument();
        });
        expect(createdBodies).toEqual([
            {
                type: "post_group",
                account_id: "bot_1",
                target_type: "group",
                target_id: "src_match",
                campaign_id: "post_june",
                payload: {
                    message: "CTA {{CTA/chuyển đổi}} cho {{source_group_name}}",
                    attachments: [],
                    template_variables: expect.objectContaining({
                        source_group_id: "src_match",
                        source_group_name: "Nhom An Lanh",
                        "CTA/chuyển đổi": "Đặt deal hôm nay",
                    }),
                },
            },
        ]);
    });

    it("loads placeholder rows from a sheet URL before previewing and queueing group posts", async () => {
        const createdBodies: unknown[] = [];
        const sheetBodies: unknown[] = [];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_match",
                        source_group_name: "Nhom An Lanh",
                        source_account: "bot_1",
                    },
                ]);
            }
            if (url === "/phase1/template-sheet/rows") {
                sheetBodies.push(JSON.parse(String(init?.body)));
                return ok({
                    source: "google_sheet_csv",
                    headers: ["Nhóm Zalo final", "CTA/chuyển đổi"],
                    rows: [
                        {
                            "Nhóm Zalo final": "Nhom An Lanh",
                            "CTA/chuyển đổi": "Đặt lịch trước 20h",
                        },
                    ],
                    total_rows: 1,
                    returned_rows: 1,
                });
            }
            if (url === "/phase1/action-queue" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                createdBodies.push(body);
                return ok({ action_id: "act_src_match", type: "post_group", status: "queued" });
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        expect(await screen.findByText("Nhom An Lanh")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Placeholder Sheet URL"), {
            target: { value: "https://docs.google.com/spreadsheets/d/demo/edit#gid=0" },
        });
        await user.click(screen.getByRole("button", { name: "Nạp placeholder từ URL" }));

        await waitFor(() => {
            expect(screen.getByText(/Đã nạp 1\/1 dòng placeholder từ google_sheet_csv/i)).toBeInTheDocument();
        });
        expect(sheetBodies).toEqual([
            {
                spreadsheet_url: "https://docs.google.com/spreadsheets/d/demo/edit#gid=0",
                limit: 1000,
            },
        ]);
        expect(screen.getByLabelText("Dữ liệu placeholder CSV/TSV/JSON")).toHaveValue(
            "Nhóm Zalo final\tCTA/chuyển đổi\nNhom An Lanh\tĐặt lịch trước 20h",
        );

        fireEvent.change(screen.getByLabelText("Tài khoản đăng"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Campaign đăng bài"), { target: { value: "post_june" } });
        fireEvent.change(screen.getByLabelText("Nội dung đăng nhóm"), {
            target: { value: "CTA {{CTA/chuyển đổi}} cho {{source_group_name}}" },
        });
        await user.click(screen.getByLabelText("Chọn nhóm src_match"));

        expect(screen.getByText("Placeholder bài đăng: OK")).toBeInTheDocument();
        expect(screen.getByText(/CTA Đặt lịch trước 20h cho Nhom An Lanh/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Tạo hàng đợi chờ duyệt" }));

        await waitFor(() => {
            expect(screen.getByText(/Đã tạo 1 job đăng bài chờ duyệt/i)).toBeInTheDocument();
        });
        expect(createdBodies).toEqual([
            expect.objectContaining({
                type: "post_group",
                target_id: "src_match",
                payload: expect.objectContaining({
                    template_variables: expect.objectContaining({
                        "CTA/chuyển đổi": "Đặt lịch trước 20h",
                    }),
                }),
            }),
        ]);
    });

    it("creates queued post_group actions for selected groups without running them", async () => {
        const createdBodies: unknown[] = [];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_1",
                        source_group_name: "Nhom An Lanh",
                        canonical_cluster: "GR ĂN LÀNH - SỐNG KHỎE",
                        source_account: "bot_1",
                    },
                    {
                        source_group_id: "src_2",
                        source_group_name: "Nhom Ban Si",
                        canonical_cluster: "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
                        source_account: "bot_1",
                    },
                ]);
            }
            if (url === "/phase1/action-queue" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                createdBodies.push(body);
                return ok({ action_id: `act_${body.target_id}`, type: "post_group", status: "queued" });
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench />);

        expect(await screen.findByText("Nhom An Lanh")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Tài khoản đăng"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Campaign đăng bài"), { target: { value: "post_june" } });
        fireEvent.change(screen.getByLabelText("Nội dung đăng nhóm"), { target: { value: "Bai dang cho nhom" } });
        fireEvent.change(screen.getByLabelText("Attachment paths"), { target: { value: "D:/assets/post.png" } });
        await user.click(screen.getByLabelText("Chọn nhóm src_1"));
        await user.click(screen.getByLabelText("Chọn nhóm src_2"));
        await user.click(screen.getByRole("button", { name: "Tạo hàng đợi chờ duyệt" }));

        await waitFor(() => {
            expect(screen.getByText(/Đã tạo 2 job đăng bài chờ duyệt/i)).toBeInTheDocument();
        });
        expect(createdBodies).toEqual([
            {
                type: "post_group",
                account_id: "bot_1",
                target_type: "group",
                target_id: "src_1",
                campaign_id: "post_june",
                payload: {
                    message: "Bai dang cho nhom",
                    attachments: ["D:/assets/post.png"],
                },
            },
            {
                type: "post_group",
                account_id: "bot_1",
                target_type: "group",
                target_id: "src_2",
                campaign_id: "post_june",
                payload: {
                    message: "Bai dang cho nhom",
                    attachments: ["D:/assets/post.png"],
                },
            },
        ]);
        expect(fetchMock).not.toHaveBeenCalledWith(
            expect.stringContaining("/phase1/action-queue/run-next"),
            expect.anything(),
        );
        expect(fetchMock).not.toHaveBeenCalledWith(
            expect.stringContaining("/phase1/action-queue/act_src_1/approve"),
            expect.anything(),
        );
    });

    it("opens queue review after creating post_group actions", async () => {
        const openQueueReview = vi.fn();
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups") {
                return ok([
                    {
                        source_group_id: "src_match",
                        source_group_name: "Nhom An Lanh",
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
                    target_id: "src_match",
                    campaign_id: "post_june",
                });
                return ok({
                    action_id: "act_post",
                    type: "post_group",
                    status: "queued",
                    account_id: "bot_1",
                    campaign_id: "post_june",
                    target_type: "group",
                    target_id: "src_match",
                });
            }
            if (url.includes("/run-next")) {
                throw new Error(`Post queue handoff must not run actions: ${url}`);
            }
            return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<PostWorkbench onOpenQueueReview={openQueueReview} />);

        expect(await screen.findByText("Nhom An Lanh")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Tài khoản đăng"), { target: { value: "bot_1" } });
        fireEvent.change(screen.getByLabelText("Campaign đăng bài"), { target: { value: "post_june" } });
        fireEvent.change(screen.getByLabelText("Nội dung đăng nhóm"), { target: { value: "Bai dang cho nhom" } });
        await user.click(screen.getByLabelText("Chọn nhóm src_match"));
        await user.click(screen.getByRole("button", { name: "Tạo hàng đợi chờ duyệt" }));

        expect(await screen.findByText(/Đã tạo 1 job đăng bài chờ duyệt/i)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Mở hàng đợi post/i }));

        expect(openQueueReview).toHaveBeenCalledWith({
            campaignId: "post_june",
            type: "post_group",
            status: "queued",
        });
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });
});
