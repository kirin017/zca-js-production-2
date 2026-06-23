import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MessageWorkbench } from "./MessageWorkbench";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("MessageWorkbench", () => {
    it("runs a dry-run message campaign and displays rendered preview", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input) === "/phase1/message-campaigns") {
                expect(JSON.parse(String(init?.body))).toEqual({
                    campaign_id: "mkt_june",
                    message: "Xin chao {{first_name}}",
                    uids: ["123", "456"],
                    account_ids: ["bot1"],
                    limit: 2,
                    per_account_limit: 2,
                    dry_run: true,
                });
                return ok({
                    mode: "dry_run",
                    campaign_id: "mkt_june",
                    requested: 2,
                    unique_targets: 2,
                    selected: 2,
                    skipped_duplicate: 0,
                    skipped_prior_outreach: 0,
                    skipped_own_id: 0,
                    not_assigned: 0,
                    accounts: [{ account_id: "bot1", assigned: 2, campaign_capacity: 20 }],
                    rendered_preview: [
                        {
                            uid: "123",
                            account_id: "bot1",
                            message: "Xin chao An",
                            unresolved: [],
                        },
                    ],
                });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<MessageWorkbench />);

        fireEvent.change(screen.getByLabelText(/Campaign ID/i), { target: { value: "mkt_june" } });
        fireEvent.change(screen.getByLabelText(/UID list/i), { target: { value: "123\n456" } });
        fireEvent.change(screen.getByLabelText(/Account IDs/i), { target: { value: "bot1" } });
        fireEvent.change(screen.getByLabelText(/^Limit$/i), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText(/Per-account limit/i), { target: { value: "2" } });
        fireEvent.change(screen.getByLabelText(/Template/i), { target: { value: "Xin chao {{first_name}}" } });

        await user.click(screen.getByRole("button", { name: /Dry-run campaign/i }));

        await waitFor(() => {
            expect(screen.getAllByText(/Selected 2 of 2 unique targets/i).length).toBeGreaterThan(0);
        });
        const summary = screen.getByLabelText("Message campaign dry-run summary");
        expect(within(summary).getByText(/Selected 2/i)).toBeInTheDocument();
        expect(within(summary).getByText(/Unique 2/i)).toBeInTheDocument();
        const accountRow = screen.getAllByText("bot1").map((node) => node.closest("tr")).find(Boolean);
        expect(accountRow?.textContent).toContain("2");
        expect(screen.getByText("Xin chao An")).toBeInTheDocument();
    });
});
