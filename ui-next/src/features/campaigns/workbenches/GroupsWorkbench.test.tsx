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
});
