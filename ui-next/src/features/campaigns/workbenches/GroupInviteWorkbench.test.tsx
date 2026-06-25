import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GroupInviteWorkbench } from "./GroupInviteWorkbench";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("GroupInviteWorkbench", () => {
    it("loads target and source group suggestions without queueing invite actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/group-invites/stats?limit=100") {
                expect(init?.method).toBe("GET");
                return ok({});
            }
            if (url === "/phase1/accounts") {
                expect(init?.method).toBe("GET");
                return ok([{ account_id: "bot_1", display_name: "Mai Linh", role: "invite", status: "active" }]);
            }
            if (url === "/phase1/invite-target-groups") {
                expect(init?.method).toBe("GET");
                return ok([
                    {
                        target_group_id: "tg_food",
                        target_group_name: "Hoi gom don gia tot",
                        canonical_cluster: "trade",
                        traffic_status: "ready",
                    },
                ]);
            }
            if (url === "/phase1/invite-source-groups") {
                expect(init?.method).toBe("GET");
                return ok([
                    {
                        source_group_id: "src_food",
                        source_group_name: "Nguon F&B 1",
                        canonical_cluster: "food",
                        status: "active",
                    },
                ]);
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Group invite suggestions must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const { container } = render(<GroupInviteWorkbench />);

        expect(await screen.findByText("1 nhóm đích / 1 nguồn gợi ý")).toBeInTheDocument();
        expect(screen.getByLabelText("ID nhóm đích")).toHaveAttribute("list", "campaign-target-group-options");
        expect(screen.getByLabelText("Source group đã quét")).toHaveAttribute("list", "campaign-source-group-options");
        expect(
            Array.from(container.querySelectorAll<HTMLOptionElement>("#campaign-target-group-options option")).map(
                (option) => [option.value, option.label],
            ),
        ).toEqual([["tg_food", "Hoi gom don gia tot - tg_food - trade - ready"]]);
        expect(
            Array.from(container.querySelectorAll<HTMLOptionElement>("#campaign-source-group-options option")).map(
                (option) => [option.value, option.label],
            ),
        ).toEqual([["src_food", "Nguon F&B 1 - src_food - food - active"]]);
        expect(fetchMock).toHaveBeenCalledWith("/phase1/invite-target-groups", expect.objectContaining({ method: "GET" }));
        expect(fetchMock).toHaveBeenCalledWith("/phase1/invite-source-groups", expect.objectContaining({ method: "GET" }));
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/phase1/group-invites/batch")).toBe(false);
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });
});
