import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountProvider } from "./AccountContext";
import { AccountsPage } from "./AccountsPage";
import type { AccountSummary } from "./accountTypes";

const accounts: AccountSummary[] = [
    {
        accountId: "bot-active",
        displayName: "Bot Active",
        ownId: "111",
        ip: "10.0.0.1",
        proxyUrl: "http://proxy.local:8080",
        active: true,
        hasStoredCredentials: true,
        storedLoginAt: "2026-06-23T01:00:00.000Z",
    },
    {
        accountId: "bot-offline",
        displayName: "Bot Offline",
        ownId: "222",
        active: false,
        hasStoredCredentials: true,
        storedLoginAt: "2026-06-22T01:00:00.000Z",
    },
    {
        accountId: "bot-runtime",
        ownId: "333",
        active: true,
        hasStoredCredentials: false,
    },
];

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

function renderAccountsPage() {
    render(
        <AccountProvider>
            <AccountsPage />
        </AccountProvider>,
    );
}

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("AccountsPage", () => {
    it("renders account summary, list, and selected account detail", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => ok(accounts)));

        renderAccountsPage();

        expect(await screen.findByRole("heading", { name: "Account Operations Hub" })).toBeInTheDocument();
        expect(screen.getByText("3 tổng")).toBeInTheDocument();
        expect(screen.getByText("2 online")).toBeInTheDocument();
        expect(screen.getByText("1 offline")).toBeInTheDocument();
        expect(screen.getByText("2 đã lưu")).toBeInTheDocument();
        expect(screen.getByText("1 proxy")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Bot Active/i })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Bot Active" })).toBeInTheDocument();
        expect(screen.getByText("http://proxy.local:8080")).toBeInTheDocument();
    });

    it("filters and searches accounts", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => ok(accounts)));
        const user = userEvent.setup();

        renderAccountsPage();

        await screen.findByRole("heading", { name: "Account Operations Hub" });
        await user.click(screen.getByRole("button", { name: "Offline" }));

        const accountList = screen.getByRole("list", { name: "Tài khoản" });
        expect(within(accountList).getByRole("button", { name: /Bot Offline/i })).toBeInTheDocument();
        expect(within(accountList).queryByRole("button", { name: /Bot Active/i })).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Tất cả" }));
        await user.type(screen.getByLabelText("Tìm tài khoản"), "proxy.local");

        expect(within(accountList).getByRole("button", { name: /Bot Active/i })).toBeInTheDocument();
        expect(within(accountList).queryByRole("button", { name: /Bot Offline/i })).not.toBeInTheDocument();
    });

    it("removes an account only after confirmation", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts/bot-active" && init?.method === "DELETE") return ok({ accountId: "bot-active" });
            if (url === "/accounts") return ok(accounts);

            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderAccountsPage();

        await screen.findByRole("heading", { name: "Bot Active" });
        await user.click(screen.getByRole("button", { name: "Xóa tài khoản" }));

        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/accounts/bot-active")).toBe(false);
        await user.click(screen.getByRole("button", { name: "Xác nhận xóa bot-active" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/accounts/bot-active",
                expect.objectContaining({ method: "DELETE" }),
            ),
        );
        expect(await screen.findByText("Đã xóa bot-active.")).toBeInTheDocument();
    });
});
