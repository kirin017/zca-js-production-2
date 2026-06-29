import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

const accounts = [{ accountId: "bot1", displayName: "Bot One", active: true, ownId: "111" }];

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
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
        expect(screen.getByText(/Đang dùng Bot One/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Bot Two/i }));

        expect(screen.getByText(/Đang dùng Bot Two/i)).toBeInTheDocument();
    });

    it("directs empty-account startup to the QR login panel in ui-next", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => ok([])),
        );

        render(<App />);

        expect(await screen.findAllByText(/Dùng QR đăng nhập trong tab Tài khoản/i)).not.toHaveLength(0);
        expect(screen.queryByText(/Dùng \/ui cũ/i)).not.toBeInTheDocument();
    });

    it("opens the API tools hub instead of the legacy placeholder", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async (input: RequestInfo | URL) => {
                const url = String(input);
                if (url === "/accounts") return ok(accounts);
                if (url === "/openapi.json") {
                    return new Response(
                        JSON.stringify({
                            paths: {
                                "/api/{accountId}/{method}": {
                                    post: {
                                        parameters: [{ name: "method", schema: { enum: ["getOwnId", "sendMessage"] } }],
                                    },
                                },
                            },
                        }),
                    );
                }
                if (url === "/method-status") return ok({});
                if (url === "/ui/mcp/status") return ok({});
                if (url.startsWith("/ui/mcp/tools")) return new Response(JSON.stringify([]));
                return ok([]);
            }),
        );

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByText("Nâng cao"));
        await user.click(await screen.findByRole("button", { name: "Công cụ kỹ thuật" }));

        expect(await screen.findByRole("heading", { name: "Công cụ kỹ thuật" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Module đang được chuẩn bị" })).not.toBeInTheDocument();
    });

    it("opens the messages module instead of the legacy placeholder", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);

            if (url === "/accounts") return ok(accounts);
            if (url.startsWith("/messages/inbox/conversations")) {
                return ok({ items: [], total: 0, limit: 50, offset: 0 });
            }

            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Tin nhắn" }));

        expect(await screen.findByRole("heading", { name: "Tin nhắn" })).toBeInTheDocument();
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/messages/inbox/conversations?accountId=bot1&status=unhandled&limit=50&offset=0",
                expect.objectContaining({ method: "GET" }),
            ),
        );
        expect(screen.queryByRole("link", { name: /Mở trong UI cũ/i })).not.toBeInTheDocument();
        expect(screen.queryByText(/Không tải được hội thoại/i)).not.toBeInTheDocument();
    });

    it("opens the account operations hub instead of the legacy placeholder", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => ok(accounts)),
        );
        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Tài khoản" }));

        expect(await screen.findByRole("heading", { name: "Quản lý tài khoản" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Module đang được chuẩn bị" })).not.toBeInTheDocument();
    });

    it("opens account proxy settings from the shell proxy shortcut", async () => {
        const scrollIntoView = vi.fn();
        Element.prototype.scrollIntoView = scrollIntoView;
        vi.stubGlobal(
            "fetch",
            vi.fn(async (input: RequestInfo | URL) => {
                const url = String(input);
                if (url === "/accounts") return ok(accounts);
                if (url === "/proxies") {
                    return ok([{ id: "proxy-main", label: "Proxy Main", url: "http://proxy.main:8080" }]);
                }
                if (url === "/ui/accounts/manage") return ok({ accounts: [], proxies: [] });
                return ok([]);
            }),
        );
        const user = userEvent.setup();
        render(<App />);

        await user.click(screen.getByRole("button", { name: "Cài đặt tài khoản" }));

        expect(await screen.findByRole("heading", { name: "Quản lý tài khoản" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Proxy tài khoản" })).toBeInTheDocument();
        await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
        expect(screen.queryByRole("link", { name: /Mở trong UI cũ/i })).not.toBeInTheDocument();
    });
});
