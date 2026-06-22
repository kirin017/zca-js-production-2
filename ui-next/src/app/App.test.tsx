import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("App account shell", () => {
    it("renders accounts from /accounts and updates the selected account", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async (input: RequestInfo | URL) => {
                if (String(input) === "/accounts") {
                    return new Response(
                        JSON.stringify({
                            ok: true,
                            data: [
                                { accountId: "bot2", displayName: "Bot Two", active: true, ownId: "222" },
                                { accountId: "bot1", displayName: "Bot One", active: true, ownId: "111" },
                            ],
                        }),
                    );
                }

                return new Response(JSON.stringify({ ok: true, data: [] }));
            }),
        );

        const user = userEvent.setup();
        render(<App />);

        await waitFor(() => expect(screen.getByText("Bot One")).toBeInTheDocument());
        expect(screen.getByText(/Đang chọn Bot One/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Bot Two/i }));

        expect(screen.getByText(/Đang chọn Bot Two/i)).toBeInTheDocument();
    });

    it("shows a legacy fallback link for unmigrated modules", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ ok: true, data: [] }))));

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Tin nhắn" }));

        expect(screen.getByRole("link", { name: /Mở trong UI cũ/i })).toHaveAttribute("href", "/ui");
    });
});
