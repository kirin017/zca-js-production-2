import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

    it("prefills and submits a customer stage update from a phone lead row", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/phone-leads") {
                return ok([
                    {
                        phone: "0901000001",
                        zalo_uid: "uid_1",
                        profile_name: "Lan",
                        stage: "new_lead",
                        source_id: "source_a",
                    },
                ]);
            }
            if (url === "/phase1/accounts") return ok([]);
            if (url === "/phase1/customers/uid_1/stage" && init?.method === "PATCH") {
                return ok({
                    history: { history_id: "stage_1", customer_id: "uid_1", new_stage: "engaged" },
                    updated: { phone_lead: true, group_members: 0 },
                });
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Unexpected phone lead stage mutation: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<PhoneLeadsWorkbench />);

        expect(await screen.findByText("0901000001")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Cập nhật giai đoạn SĐT 0901000001" }));

        expect(screen.getByLabelText("UID/SĐT cần cập nhật giai đoạn")).toHaveValue("uid_1");
        expect(screen.getByLabelText("Giai đoạn mới")).toHaveValue("new_lead");
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/customers/uid_1/stage",
            expect.objectContaining({ method: "PATCH" }),
        );

        fireEvent.change(screen.getByLabelText("Giai đoạn mới"), { target: { value: "engaged" } });
        fireEvent.change(screen.getByLabelText("Lý do cập nhật"), { target: { value: "Đã phản hồi" } });
        fireEvent.click(screen.getByRole("button", { name: "Lưu giai đoạn" }));

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledWith(
                "/phase1/customers/uid_1/stage",
                expect.objectContaining({ method: "PATCH" }),
            );
        });
        const patchCall = fetchMock.mock.calls.find(([url, init]) => {
            return String(url) === "/phase1/customers/uid_1/stage" && init?.method === "PATCH";
        });
        expect(JSON.parse(String(patchCall?.[1]?.body))).toMatchObject({
            stage: "engaged",
            reason: "Đã phản hồi",
            strict: false,
        });
        expect(await screen.findByText(/Đã cập nhật giai đoạn/)).toBeInTheDocument();
    });
});
