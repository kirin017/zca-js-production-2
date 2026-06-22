import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountProvider, useAccountContext } from "./AccountContext";

function Probe() {
    const { accounts, selectedAccount, status, error, selectAccount, refreshAccounts } = useAccountContext();
    return (
        <div>
            <div data-testid="status">{status}</div>
            <div data-testid="error">{error || ""}</div>
            <div data-testid="selected">{selectedAccount?.accountId || ""}</div>
            {accounts.map((account) => (
                <button key={account.accountId} type="button" onClick={() => selectAccount(account.accountId)}>
                    {account.accountId}
                </button>
            ))}
            <button type="button" onClick={refreshAccounts}>
                Refresh
            </button>
        </div>
    );
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("AccountProvider", () => {
    it("selects the first active account after loading", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(
                async () =>
                    new Response(
                        JSON.stringify({
                            ok: true,
                            data: [
                                { accountId: "offline", active: false },
                                { accountId: "active", active: true },
                            ],
                        }),
                    ),
            ),
        );

        render(
            <AccountProvider>
                <Probe />
            </AccountProvider>,
        );

        await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("success"));
        expect(screen.getByTestId("selected")).toHaveTextContent("active");
    });

    it("changes selected account on selection", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(
                async () =>
                    new Response(
                        JSON.stringify({
                            ok: true,
                            data: [
                                { accountId: "acc1", active: true },
                                { accountId: "acc2", active: true },
                            ],
                        }),
                    ),
            ),
        );

        const user = userEvent.setup();
        render(
            <AccountProvider>
                <Probe />
            </AccountProvider>,
        );

        await user.click(await screen.findByRole("button", { name: "acc2" }));
        expect(screen.getByTestId("selected")).toHaveTextContent("acc2");
    });

    it("surfaces API errors", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => new Response(JSON.stringify({ ok: false, error: "accounts unavailable" }), { status: 500 })),
        );

        render(
            <AccountProvider>
                <Probe />
            </AccountProvider>,
        );

        await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("error"));
        expect(screen.getByTestId("error")).toHaveTextContent("accounts unavailable");
        expect(screen.getByTestId("selected")).toHaveTextContent("");
    });
});
