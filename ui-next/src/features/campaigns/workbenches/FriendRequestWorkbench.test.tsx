import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FriendRequestWorkbench } from "./FriendRequestWorkbench";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("FriendRequestWorkbench", () => {
    it("loads scanned group suggestions without queueing friend requests", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/friend-requests/stats") return ok({});
            if (url === "/phase1/accounts") {
                return ok([
                    {
                        account_id: "bot_friend",
                        display_name: "Lan Friend",
                        role: "friend",
                        status: "active",
                    },
                ]);
            }
            if (url === "/phase1/group-candidates") {
                return ok([
                    {
                        group_link: "https://zalo.me/g/fallback",
                        group_id: "group_food",
                        name: "Nguon F&B 1",
                        status: "inspected",
                        source_id: "source_food",
                    },
                ]);
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Unexpected mutation during render: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const { container } = render(<FriendRequestWorkbench />);

        expect(await screen.findByText("1 nhóm đã quét gợi ý")).toBeInTheDocument();
        expect(screen.getByLabelText("Nhóm đã quét")).toHaveAttribute("list", "friend-request-group-options");
        expect(
            Array.from(container.querySelectorAll<HTMLOptionElement>("#friend-request-group-options option")).map(
                (option) => [option.value, option.label],
            ),
        ).toEqual([["group_food", "Nguon F&B 1 - group_food - inspected - source_food"]]);
        expect(fetchMock).toHaveBeenCalledWith("/phase1/group-candidates", expect.objectContaining({ method: "GET" }));
        expect(fetchMock).not.toHaveBeenCalledWith(
            "/phase1/friend-requests/batch",
            expect.objectContaining({ method: "POST" }),
        );
    });
});
