import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentJobsWorkbench } from "./AgentJobsWorkbench";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("AgentJobsWorkbench", () => {
    it("loads account suggestions for creating automated tasks without running lifecycle actions", async () => {
        const phase1Accounts = [
            { account_id: "bot_1", display_name: "Mai Linh", role: "poster", status: "active" },
            { account_id: "bot_2", display_name: "Bao An", role: "scan", status: "warming" },
        ];
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/agent-jobs?limit=200") {
                expect(init?.method).toBe("GET");
                return ok([]);
            }
            if (url === "/phase1/accounts") {
                expect(init?.method).toBe("GET");
                return ok(phase1Accounts);
            }
            if (init?.method && init.method !== "GET") {
                throw new Error(`Automated task account suggestions must stay read-only: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const { container } = render(<AgentJobsWorkbench />);

        expect(await screen.findByText("2 tài khoản sẵn sàng chọn")).toBeInTheDocument();
        expect(screen.getByLabelText("Tài khoản")).toHaveAttribute("list", "campaign-account-options");
        expect(
            Array.from(container.querySelectorAll<HTMLOptionElement>("#campaign-account-options option")).map((option) => [
                option.value,
                option.label,
            ]),
        ).toEqual([
            ["bot_1", "Mai Linh - bot_1 - poster - active"],
            ["bot_2", "Bao An - bot_2 - scan - warming"],
        ]);
        expect(fetchMock).toHaveBeenCalledWith("/phase1/accounts", expect.objectContaining({ method: "GET" }));
        expect(fetchMock.mock.calls.some(([, init]) => init?.method && init.method !== "GET")).toBe(false);
    });
});
