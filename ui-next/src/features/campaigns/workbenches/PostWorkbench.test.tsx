import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
});
