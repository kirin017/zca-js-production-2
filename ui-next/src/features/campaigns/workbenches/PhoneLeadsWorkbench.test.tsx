import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PhoneLeadsWorkbench } from "./PhoneLeadsWorkbench";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("PhoneLeadsWorkbench", () => {
    it("offers a CSV export link for loaded phone leads without fetching CSV", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/phone-leads") {
                return ok([
                    {
                        phone: "0901000001",
                        zalo_uid: "uid_1",
                        profile_name: "Lan",
                        friend_status: "none",
                        segment: "mẹ bỉm",
                        stage: "new_lead",
                        source_id: "source_a",
                        updated_at: "2026-06-25T01:00:00.000Z",
                    },
                ]);
            }
            if (url === "/phase1/accounts") return ok([]);
            if (url.includes("phone-leads.csv") || (init?.method && init.method !== "GET")) {
                throw new Error(`Phone lead CSV export must not fetch or mutate during render: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<PhoneLeadsWorkbench />);

        expect(await screen.findByText("0901000001")).toBeInTheDocument();

        const exportLink = screen.getByRole("link", { name: /Tải CSV khách SĐT/i });
        expect(exportLink).toHaveAttribute("download", "phase1-phone-leads.csv");

        const href = exportLink.getAttribute("href") ?? "";
        expect(href).toMatch(/^data:text\/csv;charset=utf-8,/);
        const csv = decodeURIComponent(href.replace(/^data:text\/csv;charset=utf-8,/, ""));
        expect(csv).toContain("phone,zalo_uid,profile_name,friend_status,segment,stage,source_id,updated_at");
        expect(csv).toContain("0901000001,uid_1,Lan,none,mẹ bỉm,new_lead,source_a,2026-06-25T01:00:00.000Z");
    });
});
