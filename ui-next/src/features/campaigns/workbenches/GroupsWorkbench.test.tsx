import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GroupsWorkbench } from "./GroupsWorkbench";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("GroupsWorkbench", () => {
    it("prefills group scoring from a candidate row without queueing actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/first",
                        group_id: "group_first",
                        name: "Nhóm đầu",
                        member_count: 120,
                        score: 4,
                        status: "inspected",
                        recommended_action: "review",
                    },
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
            if (url === "/phase1/group-candidates/progress") return ok({ total_groups: 2, member_rows: 0 });
            if (init?.method && init.method !== "GET") {
                throw new Error(`Score prefill must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<GroupsWorkbench />);

        expect(await screen.findByText("group_abc")).toBeInTheDocument();
        expect(screen.getByLabelText("Nhóm cần chấm điểm")).toHaveValue("group_first");

        fireEvent.click(screen.getByRole("button", { name: "Chấm điểm từ nhóm group_abc" }));

        expect(screen.getByLabelText("Nhóm cần chấm điểm")).toHaveValue("group_abc");
        expect(fetchMock).not.toHaveBeenCalledWith(
            expect.stringContaining("/score"),
            expect.objectContaining({ method: "POST" }),
        );
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("prefills member scanning from a candidate row without queueing actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/first",
                        group_id: "group_first",
                        name: "Nhóm đầu",
                        member_count: 120,
                        score: 4,
                        status: "inspected",
                        recommended_action: "review",
                    },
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
            if (url === "/phase1/group-candidates/progress") return ok({ total_groups: 2, member_rows: 0 });
            if (init?.method && init.method !== "GET") {
                throw new Error(`Scan prefill must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<GroupsWorkbench />);

        expect(await screen.findByText("group_abc")).toBeInTheDocument();
        expect(screen.getByLabelText("Nhóm cần quét")).toHaveValue("group_first");

        fireEvent.click(screen.getByRole("button", { name: "Quét thành viên từ nhóm group_abc" }));

        expect(screen.getByLabelText("Nhóm cần quét")).toHaveValue("group_abc");
        expect(fetchMock).not.toHaveBeenCalledWith(
            expect.stringContaining("/scan-members"),
            expect.objectContaining({ method: "POST" }),
        );
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/run-next"), expect.anything());
    });

    it("offers a CSV export link for the selected scanned group without fetching the CSV", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-candidates") return ok([]);
            if (url === "/phase1/group-candidates/progress") return ok({ total_groups: 0, member_rows: 0 });
            if (url.includes("/group-members.csv") || init?.method === "POST") {
                throw new Error(`CSV export link must not fetch or mutate during render: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<GroupsWorkbench />);

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledWith(
                "/phase1/group-candidates",
                expect.objectContaining({ method: "GET" }),
            );
        });

        const exportLink = screen.getByRole("link", { name: /Tải CSV thành viên/i });
        expect(exportLink).toHaveAttribute("href", "/phase1/group-members.csv");

        fireEvent.change(screen.getByLabelText("Nhóm đã quét"), { target: { value: "group/abc" } });

        expect(exportLink).toHaveAttribute("href", "/phase1/group-members.csv?group_id=group%2Fabc");
    });

    it("offers a CSV export link for loaded group candidates without fetching CSV", async () => {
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
                        source_id: "source_group",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") return ok({ total_groups: 1, member_rows: 0 });
            if (url.includes("group-candidates.csv") || (init?.method && init.method !== "GET")) {
                throw new Error(`Group candidate CSV export must not fetch or mutate during render: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<GroupsWorkbench />);

        expect(await screen.findByText("group_abc")).toBeInTheDocument();

        const exportLink = screen.getByRole("link", { name: /Tải CSV nhóm ứng viên/i });
        expect(exportLink).toHaveAttribute("download", "phase1-group-candidates.csv");

        const href = exportLink.getAttribute("href") ?? "";
        expect(href).toMatch(/^data:text\/csv;charset=utf-8,/);
        const csv = decodeURIComponent(href.replace(/^data:text\/csv;charset=utf-8,/, ""));
        expect(csv).toContain("group_link,group_id,name,member_count,score,status,source_id");
        expect(csv).toContain("https://zalo.me/g/abc,group_abc,Nhóm A,480,8,inspected,source_group");
    });
});
