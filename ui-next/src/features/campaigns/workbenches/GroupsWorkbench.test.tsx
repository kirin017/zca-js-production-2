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

    it("publishes the filtered scanned members as a shared review dataset without running group actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/abc",
                        group_id: "group_abc",
                        name: "Nhóm A",
                        member_count: 480,
                        status: "inspected",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") return ok({ total_groups: 1, member_rows: 2 });
            if (url === "/phase1/group-members?group_id=group_abc") {
                return ok([
                    {
                        group_id: "group_abc",
                        zalo_uid: "uid_lan",
                        name: "Lan",
                        gender: "female",
                        source_id: "source_group",
                        stage: "engaged",
                        tags: ["mom", "priority"],
                        created_at: "2026-06-24T01:00:00.000Z",
                        updated_at: "2026-06-25T01:00:00.000Z",
                    },
                    {
                        group_id: "group_abc",
                        zalo_uid: "uid_minh",
                        name: "Minh",
                        gender: "male",
                        source_id: "source_group",
                        stage: "new_lead",
                    },
                ]);
            }
            if (url === "/ui/tools/datasets" && init?.method === "POST") {
                const body = JSON.parse(String(init.body));
                expect(body).toMatchObject({
                    accountId: "",
                    accountLabel: "Phase 1",
                    method: "phase1_group_members",
                    title: "Thành viên nhóm chiến dịch · group_abc",
                    columns: [
                        "group_id",
                        "zalo_uid",
                        "name",
                        "gender",
                        "source_id",
                        "stage",
                        "tags",
                        "created_at",
                        "updated_at",
                    ],
                });
                expect(body.rows).toEqual([
                    {
                        group_id: "group_abc",
                        zalo_uid: "uid_lan",
                        name: "Lan",
                        gender: "female",
                        source_id: "source_group",
                        stage: "engaged",
                        tags: "mom|priority",
                        created_at: "2026-06-24T01:00:00.000Z",
                        updated_at: "2026-06-25T01:00:00.000Z",
                    },
                ]);
                return ok({
                    ...body,
                    id: "shared_dataset_1",
                    publishedAt: "2026-06-25T02:00:00.000Z",
                });
            }
            if (
                url.includes("/scan-members") ||
                url.includes("/action-queue") ||
                url.includes("/messages/batch") ||
                url.includes("/group-invites/batch") ||
                url.includes("/friend-requests/batch")
            ) {
                throw new Error(`Publishing members must not run group actions: ${url}`);
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Unexpected mutation while publishing members: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<GroupsWorkbench />);

        await waitFor(() => {
            expect(screen.getByLabelText("Nhóm đã quét")).toHaveValue("group_abc");
        });
        fireEvent.click(screen.getByRole("button", { name: "Tải thành viên" }));
        expect(await screen.findByText("uid_lan")).toBeInTheDocument();
        expect(await screen.findByText("uid_minh")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Tìm thành viên"), { target: { value: "Lan" } });
        fireEvent.click(screen.getByRole("button", { name: "Lưu dataset thành viên" }));

        expect(await screen.findByText("Đã lưu dataset review: Thành viên nhóm chiến dịch · group_abc.")).toBeInTheDocument();
        expect(
            fetchMock.mock.calls.some(
                ([url, init]) => String(url) === "/ui/tools/datasets" && init?.method === "POST",
            ),
        ).toBe(true);
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/scan-members"))).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/action-queue"))).toBe(false);
    });

    it("prefills and submits a customer stage update from a scanned group member row", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/abc",
                        group_id: "group_abc",
                        name: "Nhóm A",
                        member_count: 480,
                        status: "inspected",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates/progress") return ok({ total_groups: 1, member_rows: 1 });
            if (url === "/phase1/group-members?group_id=group_abc") {
                return ok([
                    {
                        group_id: "group_abc",
                        zalo_uid: "uid_1",
                        name: "Lan",
                        stage: "new_lead",
                        source_id: "source_group",
                    },
                ]);
            }
            if (url === "/phase1/customers/uid_1/stage" && init?.method === "PATCH") {
                return ok({
                    history: { history_id: "stage_1", customer_id: "uid_1", new_stage: "engaged" },
                    updated: { phone_lead: false, group_members: 1 },
                });
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Unexpected group member stage mutation: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        render(<GroupsWorkbench />);

        await waitFor(() => {
            expect(screen.getByLabelText("Nhóm đã quét")).toHaveValue("group_abc");
        });
        fireEvent.click(screen.getByRole("button", { name: "Tải thành viên" }));
        expect(await screen.findByText("uid_1")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Cập nhật giai đoạn UID uid_1" }));

        expect(screen.getByLabelText("UID/SĐT cần cập nhật giai đoạn")).toHaveValue("uid_1");
        expect(screen.getByLabelText("Giai đoạn mới")).toHaveValue("new_lead");
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/customers/uid_1/stage",
            expect.objectContaining({ method: "PATCH" }),
        );

        fireEvent.change(screen.getByLabelText("Giai đoạn mới"), { target: { value: "engaged" } });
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
            strict: false,
        });
        expect(await screen.findByText(/Đã cập nhật giai đoạn/)).toBeInTheDocument();
    });
});
