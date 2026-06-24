import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SourceGroupsWorkbench } from "./SourceGroupsWorkbench";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

const sourceGroup = {
    source_group_id: "src_1",
    source_group_link: "https://zalo.me/g/source1",
    source_group_name: "Nguon An Lanh",
    canonical_cluster: "GR ĂN LÀNH - SỐNG KHỎE",
    priority: "Medium",
    status: "needs_review",
    matched_target_group_id: "tg_healthy",
    source_account: "bot_1",
    member_count: 120,
    conversion_score: 8,
    matched_keywords: ["healthy", "lead"],
};

const updatedGroup = {
    ...sourceGroup,
    source_group_name: "Nguon Da Sua",
    priority: "High",
    status: "active",
    matched_target_group_id: "tg_trade",
};

const targets = [
    {
        target_group_id: "tg_healthy",
        target_group_name: "Nhom An Lanh",
        canonical_cluster: "GR ĂN LÀNH - SỐNG KHỎE",
    },
    {
        target_group_id: "tg_trade",
        target_group_name: "Nhom Ban Si",
        canonical_cluster: "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
    },
    {
        target_group_id: "cdtet_internal",
        target_group_name: "CDTET Noi Bo",
        canonical_cluster: "internal",
    },
];

afterEach(() => {
    vi.restoreAllMocks();
});

describe("SourceGroupsWorkbench", () => {
    it("creates source groups with review metadata and hides internal targets", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups" && init?.method !== "POST") return ok([sourceGroup]);
            if (url === "/phase1/invite-target-groups") return ok(targets);
            if (url === "/phase1/invite-source-groups" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    source_link: "https://zalo.me/g/new-source",
                    source_group_name: "Nguon moi",
                    status: "active",
                    priority: "High",
                    matched_target_group_id: "tg_trade",
                });
                return ok({
                    group: { ...updatedGroup, source_group_id: "src_new" },
                    groups: [sourceGroup, updatedGroup],
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<SourceGroupsWorkbench />);

        expect(await screen.findByText("Nguon An Lanh")).toBeInTheDocument();
        expect(screen.getAllByText("Nhom An Lanh").length).toBeGreaterThan(0);
        expect(screen.queryByText("CDTET Noi Bo")).not.toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Link nhóm"), { target: { value: "https://zalo.me/g/new-source" } });
        fireEvent.change(screen.getByLabelText("Tên gợi nhớ"), { target: { value: "Nguon moi" } });
        await user.selectOptions(screen.getByLabelText("Ưu tiên"), "High");
        await user.selectOptions(screen.getByLabelText("Mapping nhóm đích"), "tg_trade");
        await user.click(screen.getByRole("button", { name: "Lưu nhóm nguồn" }));

        await waitFor(() => {
            expect(screen.getByText(/Đã lưu nhóm nguồn src_new/i)).toBeInTheDocument();
        });
    });

    it("quick-updates edits and deletes source groups from the review table", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups" && init?.method !== "POST") return ok([sourceGroup]);
            if (url === "/phase1/invite-target-groups") return ok(targets);
            if (url === "/phase1/invite-source-groups/src_1" && init?.method === "PATCH") {
                const body = JSON.parse(String(init.body));
                if (body.priority === "High")
                    return ok({ group: { ...sourceGroup, priority: "High" }, groups: [updatedGroup] });
                if (body.status === "active")
                    return ok({ group: { ...sourceGroup, status: "active" }, groups: [updatedGroup] });
                if (body.matched_target_group_id === "tg_trade") {
                    return ok({
                        group: { ...sourceGroup, matched_target_group_id: "tg_trade" },
                        groups: [updatedGroup],
                    });
                }
                expect(body).toMatchObject({ source_group_name: "Nguon Da Sua", status: "paused" });
                return ok({
                    group: { ...updatedGroup, status: "paused" },
                    groups: [{ ...updatedGroup, status: "paused" }],
                });
            }
            if (url === "/phase1/invite-source-groups/src_1" && init?.method === "DELETE") {
                return ok({ deleted: true, source_group_id: "src_1", groups: [] });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<SourceGroupsWorkbench />);

        expect(await screen.findByText("Nguon An Lanh")).toBeInTheDocument();
        await user.selectOptions(screen.getByLabelText("Ưu tiên src_1"), "High");
        await user.selectOptions(screen.getByLabelText("Trạng thái src_1"), "active");
        await user.selectOptions(screen.getByLabelText("Mapping src_1"), "tg_trade");

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledWith(
                "/phase1/invite-source-groups/src_1",
                expect.objectContaining({
                    method: "PATCH",
                    body: JSON.stringify({ matched_target_group_id: "tg_trade" }),
                }),
            );
        });

        const row = screen.getByText("Nguon Da Sua").closest("tr");
        expect(row).toBeTruthy();
        await user.click(within(row as HTMLElement).getByRole("button", { name: "Sửa src_1" }));
        fireEvent.change(screen.getByLabelText("Tên gợi nhớ"), { target: { value: "Nguon Da Sua" } });
        await user.selectOptions(screen.getByLabelText("Trạng thái form"), "paused");
        await user.click(screen.getByRole("button", { name: "Cập nhật nhóm nguồn" }));

        await waitFor(() => {
            expect(screen.getByText(/Đã cập nhật nhóm nguồn src_1/i)).toBeInTheDocument();
        });

        await user.click(screen.getByRole("button", { name: "Xóa src_1" }));
        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledWith(
                "/phase1/invite-source-groups/src_1",
                expect.objectContaining({ method: "DELETE" }),
            );
        });
        expect(screen.getByText(/Đã xóa nhóm nguồn src_1/i)).toBeInTheDocument();
    });

    it("edits source groups that only have an id and no source link", async () => {
        const linklessGroup = {
            ...sourceGroup,
            source_group_id: "src_linkless",
            source_group_link: undefined,
            source_group_name: "Nguon Khong Link",
        };
        const patchBodies: unknown[] = [];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups" && init?.method !== "POST") return ok([linklessGroup]);
            if (url === "/phase1/invite-target-groups") return ok(targets);
            if (url === "/phase1/invite-source-groups/src_linkless" && init?.method === "PATCH") {
                const body = JSON.parse(String(init.body));
                patchBodies.push(body);
                return ok({
                    group: { ...linklessGroup, ...body },
                    groups: [{ ...linklessGroup, ...body }],
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<SourceGroupsWorkbench />);

        expect(await screen.findByText("Nguon Khong Link")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Sửa src_linkless" }));
        fireEvent.change(screen.getByLabelText("Tên gợi nhớ"), { target: { value: "Nguon Khong Link Sua" } });
        await user.click(screen.getByRole("button", { name: "Cập nhật nhóm nguồn" }));

        await waitFor(() => {
            expect(screen.getByText(/Đã cập nhật nhóm nguồn src_linkless/i)).toBeInTheDocument();
        });
        expect(patchBodies[0]).toMatchObject({ source_group_name: "Nguon Khong Link Sua" });
        expect(patchBodies[0]).not.toHaveProperty("source_group_link");
    });

    it("imports a target group and makes it available for source mapping", async () => {
        let targetList = [...targets];
        const importedTarget = {
            target_group_id: "tg_new",
            target_group_name: "Nhom Moi",
            canonical_cluster: "GR ĂN LÀNH - SỐNG KHỎE",
            target_link: "https://zalo.me/g/new-target",
            is_link_enabled: true,
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups" && init?.method !== "POST") return ok([sourceGroup]);
            if (url === "/phase1/invite-target-groups") return ok(targetList);
            if (url === "/phase1/invite-target-groups/import" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    rows: [
                        {
                            target_group_id: "tg_new",
                            target_group_name: "Nhom Moi",
                            canonical_cluster: "GR ĂN LÀNH - SỐNG KHỎE",
                            target_link: "https://zalo.me/g/new-target",
                            is_link_enabled: true,
                        },
                    ],
                });
                targetList = [...targets, importedTarget];
                return ok({ imported: 1, ready: 1, not_ready: 0, groups: targetList });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<SourceGroupsWorkbench />);

        expect(await screen.findByText("Nguon An Lanh")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("ID nhóm đích"), { target: { value: "tg_new" } });
        fireEvent.change(screen.getByLabelText("Tên nhóm đích"), { target: { value: "Nhom Moi" } });
        await user.selectOptions(screen.getByLabelText("Cụm nhóm đích"), "GR ĂN LÀNH - SỐNG KHỎE");
        fireEvent.change(screen.getByLabelText("Link nhóm đích"), {
            target: { value: "https://zalo.me/g/new-target" },
        });
        await user.click(screen.getByRole("button", { name: "Import nhóm đích" }));

        await waitFor(() => {
            expect(screen.getByText(/Đã import 1 nhóm đích/i)).toBeInTheDocument();
        });
        expect(screen.getAllByText("Nhom Moi").length).toBeGreaterThan(0);
        expect(screen.queryByText("CDTET Noi Bo")).not.toBeInTheDocument();
        await user.selectOptions(screen.getByLabelText("Mapping nhóm đích"), "tg_new");
        expect(screen.getByLabelText("Mapping nhóm đích")).toHaveValue("tg_new");
    });

    it("bulk-imports source groups from pasted review rows without generating candidates", async () => {
        const importedGroups = [
            sourceGroup,
            {
                source_group_id: "src_food",
                source_group_name: "Nguon F&B",
                canonical_cluster: "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
                priority: "High",
                status: "needs_review",
                matched_target_group_id: "tg_trade",
                source_account: "bot_2",
            },
        ];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/invite-source-groups" && init?.method !== "POST") return ok([sourceGroup]);
            if (url === "/phase1/invite-target-groups") return ok(targets);
            if (url === "/phase1/invite-source-groups/import" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    rows: [
                        {
                            source_group_id: "src_food",
                            source_group_name: "Nguon F&B",
                            canonical_cluster: "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
                            matched_target_group_id: "tg_trade",
                            status: "needs_review",
                            priority: "High",
                            source_account: "bot_2",
                        },
                    ],
                });
                return ok({
                    imported: 1,
                    matched: 1,
                    needs_review: 1,
                    groups: importedGroups,
                });
            }
            if (url.includes("/invite-candidates") || url.includes("/action-queue") || url.includes("/run-next")) {
                throw new Error(`Source import must not generate, enqueue, or run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<SourceGroupsWorkbench />);

        expect(await screen.findByText("Nguon An Lanh")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("Dữ liệu nhóm nguồn CSV/TSV/JSON"), {
            target: {
                value: JSON.stringify({
                    rows: [
                        {
                            source_group_id: "src_food",
                            source_group_name: "Nguon F&B",
                            canonical_cluster: "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
                            matched_target_group_id: "tg_trade",
                            status: "needs_review",
                            priority: "High",
                            source_account: "bot_2",
                        },
                    ],
                }),
            },
        });
        await user.click(screen.getByRole("button", { name: "Import nhóm nguồn hàng loạt" }));

        await waitFor(() => {
            expect(screen.getByText(/Đã import 1 nhóm nguồn · matched 1 · cần review 1/i)).toBeInTheDocument();
        });
        expect(screen.getByText("Nguon F&B")).toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-source-groups/import",
            expect.objectContaining({ method: "POST" }),
        );
    });
});
