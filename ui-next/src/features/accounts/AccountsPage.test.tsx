import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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

class MockEventSource {
    static instances: MockEventSource[] = [];
    url: string;
    listeners = new Map<string, Array<(event: MessageEvent) => void>>();
    close = vi.fn();

    constructor(url: string) {
        this.url = url;
        MockEventSource.instances.push(this);
    }

    addEventListener(event: string, callback: (event: MessageEvent) => void) {
        const current = this.listeners.get(event) ?? [];
        current.push(callback);
        this.listeners.set(event, current);
    }

    emit(event: string, data: unknown) {
        for (const callback of this.listeners.get(event) ?? []) {
            callback({ data: JSON.stringify(data) } as MessageEvent);
        }
    }
}

afterEach(() => {
    MockEventSource.instances = [];
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("AccountsPage", () => {
    it("renders account summary, list, and selected account detail", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => ok(accounts)));

        renderAccountsPage();

        expect(await screen.findByRole("heading", { name: "Quản lý tài khoản" })).toBeInTheDocument();
        expect(await screen.findByText("3 tổng")).toBeInTheDocument();
        expect(screen.getByText("2 sẵn sàng")).toBeInTheDocument();
        expect(screen.getByText("1 cần đăng nhập")).toBeInTheDocument();
        expect(screen.getByText("2 đã lưu")).toBeInTheDocument();
        expect(screen.getByText("1 dùng proxy")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Bot Active/i })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Bot Active" })).toBeInTheDocument();
        expect(screen.getByText("http://proxy.local:8080")).toBeInTheDocument();
    });

    it("loads the legacy account readiness overview inside ui-next", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok(accounts);
            if (url === "/proxies") return ok([]);
            if (url === "/ui/accounts/manage") {
                return ok({
                    accounts: [
                        {
                            accountId: "bot-active",
                            displayName: "Bot Active",
                            active: true,
                            ownId: "111",
                            proxyUrl: "http://proxy.local:8080",
                            friendsTotal: 12,
                            groupsTotal: 4,
                            connectionStatus: {
                                zaloToolCount: 7,
                                payos: true,
                                payosToolCount: 2,
                            },
                            bot: { running: true, processedMessages: 9 },
                            accountCondition: {
                                ok: true,
                                message: "Tài khoản hoạt động bình thường",
                                checkedAt: "2026-06-24T04:00:00.000Z",
                            },
                        },
                        {
                            accountId: "bot-offline",
                            displayName: "Bot Offline",
                            active: false,
                            ownId: "222",
                            friendsTotal: 0,
                            groupsTotal: 0,
                            connectionStatus: { zaloToolCount: 0, payos: false, payosToolCount: 0 },
                            bot: { running: false },
                            accountCondition: {
                                ok: false,
                                message: "Offline",
                                checkedAt: "2026-06-24T03:00:00.000Z",
                            },
                        },
                    ],
                    proxies: [],
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        renderAccountsPage();

        expect(await screen.findByRole("heading", { name: "Bảng kiểm tra tài khoản" })).toBeInTheDocument();
        expect(screen.getByText("12 bạn bè")).toBeInTheDocument();
        expect(screen.getByText("4 nhóm")).toBeInTheDocument();
        expect(screen.getByText("Công cụ Zalo 7")).toBeInTheDocument();
        expect(screen.getByText("Thanh toán 2")).toBeInTheDocument();
        expect(screen.getByText("Bot đang chạy · 9 phản hồi")).toBeInTheDocument();
        expect(screen.getByText("Cần QR lại")).toBeInTheDocument();
        expect(screen.getByText("Tài khoản hoạt động bình thường")).toBeInTheDocument();
    });

    it("updates account role and queues profile-set apply without running actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok([{ ...accounts[0], role: "scan", profile_set_id: "" }, accounts[1]]);
            if (url === "/proxies") return ok([]);
            if (url === "/ui/accounts/manage") return ok({ accounts: [], proxies: [] });
            if (url === "/phase1/profile-sets" && (!init || init.method === "GET")) {
                return ok([{ profile_set_id: "profile_1", display_name: "BYT Seller", campaign_id: "camp_june" }]);
            }
            if (url === "/phase1/accounts/bot-active/role" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({ role: "friend" });
                return ok({ account_id: "bot-active", role: "friend" });
            }
            if (url === "/phase1/profile-sets" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    campaign_id: "camp_june",
                    display_name: "BYT Seller 2",
                    bio: "Cham soc khach an lanh",
                    target_segment: "healthy",
                    opening_script_id: "script_1",
                });
                return ok({
                    profile_set_id: "profile_2",
                    campaign_id: "camp_june",
                    display_name: "BYT Seller 2",
                    bio: "Cham soc khach an lanh",
                    target_segment: "healthy",
                    opening_script_id: "script_1",
                });
            }
            if (url === "/phase1/accounts/bot-active/apply-profile-set" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ profile_set_id: "profile_2" });
                return ok({
                    account: { account_id: "bot-active", profile_set_id: "profile_2" },
                    action: { action_id: "act_profile", type: "update_profile", status: "queued" },
                });
            }
            if (url.includes("/run-next")) {
                throw new Error(`Profile-set workflow must not run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        renderAccountsPage();

        expect(await screen.findByRole("heading", { name: "Hồ sơ chiến dịch" })).toBeInTheDocument();
        expect(screen.getByText("BYT Seller")).toBeInTheDocument();

        const roleSelect = screen.getByLabelText("Vai trò chiến dịch");
        await waitFor(() => expect(roleSelect).not.toBeDisabled());
        fireEvent.change(roleSelect, { target: { value: "friend" } });
        await waitFor(() => expect(roleSelect).toHaveValue("friend"));
        fireEvent.click(screen.getByRole("button", { name: "Lưu vai trò" }));
        expect(await screen.findByText("Đã cập nhật vai trò bot-active thành friend.")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Mã chiến dịch"), { target: { value: "camp_june" } });
        fireEvent.change(screen.getByLabelText("Tên bộ hồ sơ"), { target: { value: "BYT Seller 2" } });
        fireEvent.change(screen.getByLabelText("Giới thiệu hồ sơ"), { target: { value: "Cham soc khach an lanh" } });
        fireEvent.change(screen.getByLabelText("Tệp khách"), { target: { value: "healthy" } });
        fireEvent.change(screen.getByLabelText("Script mở đầu"), { target: { value: "script_1" } });
        fireEvent.click(screen.getByRole("button", { name: "Tạo bộ hồ sơ" }));
        expect(await screen.findByText("Đã tạo bộ hồ sơ profile_2.")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Bộ hồ sơ áp dụng"), { target: { value: "profile_2" } });
        fireEvent.click(screen.getByRole("button", { name: "Áp dụng bộ hồ sơ" }));
        expect(await screen.findByText("Đã xếp hàng cập nhật hồ sơ: act_profile.")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/run-next"))).toBe(false);
    });

    it("updates account status and risk flags without running actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") {
                return ok([{ ...accounts[0], role: "scan", status: "active", risk_flags: [] }, accounts[1]]);
            }
            if (url === "/proxies") return ok([]);
            if (url === "/phase1/profile-sets") return ok([]);
            if (url === "/ui/accounts/manage") return ok({ accounts: [], proxies: [] });
            if (url === "/phase1/accounts/bot-active/status" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({
                    status: "limited",
                    risk_flags: ["daily_limit", "manual_review"],
                });
                return ok({
                    account_id: "bot-active",
                    status: "limited",
                    risk_flags: ["daily_limit", "manual_review"],
                });
            }
            if (url.includes("/run-next")) {
                throw new Error(`Status workflow must not run actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        renderAccountsPage();

        expect(await screen.findByRole("heading", { name: "Hồ sơ chiến dịch" })).toBeInTheDocument();
        const statusSelect = screen.getByLabelText("Trạng thái chiến dịch");
        await waitFor(() => expect(statusSelect).not.toBeDisabled());

        fireEvent.change(statusSelect, { target: { value: "limited" } });
        await waitFor(() => expect(statusSelect).toHaveValue("limited"));
        fireEvent.change(screen.getByLabelText("Cờ cần chú ý"), { target: { value: "daily_limit, manual_review" } });
        fireEvent.click(screen.getByRole("button", { name: "Lưu trạng thái" }));

        expect(await screen.findByText("Đã cập nhật trạng thái bot-active thành limited.")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/run-next"))).toBe(false);
    });

    it("filters and searches accounts", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => ok(accounts)));
        const user = userEvent.setup();

        renderAccountsPage();

        await screen.findByRole("heading", { name: "Quản lý tài khoản" });
        await user.click(screen.getByRole("button", { name: "Cần đăng nhập" }));

        const accountList = screen.getByRole("list", { name: "Tài khoản" });
        expect(within(accountList).getByRole("button", { name: /Bot Offline/i })).toBeInTheDocument();
        expect(within(accountList).queryByRole("button", { name: /Bot Active/i })).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Tất cả" }));
        await user.type(screen.getByLabelText("Tìm tài khoản"), "proxy.local");

        expect(within(accountList).getByRole("button", { name: /Bot Active/i })).toBeInTheDocument();
        expect(within(accountList).queryByRole("button", { name: /Bot Offline/i })).not.toBeInTheDocument();
    });

    it("starts new account QR login from ui-next and refreshes the account list on done", async () => {
        vi.stubGlobal("EventSource", MockEventSource);
        let accountListLoads = 0;
        const newAccount: AccountSummary = {
            accountId: "bot-new",
            displayName: "Bot New",
            ownId: "999",
            active: true,
            hasStoredCredentials: true,
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") {
                accountListLoads += 1;
                return ok(accountListLoads > 1 ? [newAccount] : []);
            }
            if (url === "/proxies") {
                return ok([{ id: "proxy-main", label: "Proxy Main", url: "http://proxy.main:8080" }]);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderAccountsPage();

        expect(await screen.findByRole("heading", { name: "QR đăng nhập tài khoản mới" })).toBeInTheDocument();
        await screen.findByText("Proxy Main");
        await user.selectOptions(screen.getByLabelText("Proxy cho QR đăng nhập"), "http://proxy.main:8080");
        await user.click(screen.getByRole("button", { name: "Chuẩn bị QR đăng nhập" }));
        await user.click(screen.getByRole("button", { name: "Bắt đầu QR đăng nhập" }));

        expect(MockEventSource.instances).toHaveLength(1);
        expect(MockEventSource.instances[0].url).toBe(
            "/accounts/login/qr?proxyUrl=http%3A%2F%2Fproxy.main%3A8080",
        );

        act(() => {
            MockEventSource.instances[0].emit("qr", { image: "data:image/png;base64,abc" });
        });
        expect(screen.getByRole("img", { name: /QR đăng nhập/i })).toHaveAttribute(
            "src",
            "data:image/png;base64,abc",
        );

        act(() => {
            MockEventSource.instances[0].emit("done", { accountId: "bot-new", displayName: "Bot New" });
        });

        expect(await screen.findByText("Đăng nhập thành công: Bot New.")).toBeInTheDocument();
        await waitFor(() => expect(accountListLoads).toBeGreaterThanOrEqual(2));
        expect(screen.getByRole("button", { name: /Bot New/i })).toBeInTheDocument();
    });

    it("lets QR login refresh choose a saved proxy for an offline account", async () => {
        vi.stubGlobal("EventSource", MockEventSource);
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok(accounts);
            if (url === "/proxies") {
                return ok([{ id: "proxy-relogin", label: "Proxy Relogin", url: "http://proxy.relogin:8080" }]);
            }
            if (url === "/ui/accounts/manage") return ok({ accounts: [], proxies: [] });
            if (url === "/phase1/profile-sets") return ok([]);
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderAccountsPage();

        const accountList = await screen.findByRole("list", { name: "Tài khoản" });
        await user.click(within(accountList).getByRole("button", { name: /Bot Offline/i }));
        await screen.findByRole("heading", { name: "Bot Offline" });
        await screen.findByText("Proxy Relogin");

        await user.selectOptions(screen.getByLabelText("Proxy cho QR đăng nhập lại"), "http://proxy.relogin:8080");
        await user.click(screen.getByRole("button", { name: "Chuẩn bị QR đăng nhập lại" }));
        await user.click(screen.getByRole("button", { name: "Bắt đầu QR đăng nhập lại" }));

        expect(MockEventSource.instances).toHaveLength(1);
        expect(MockEventSource.instances[0].url).toBe(
            "/accounts/bot-offline/login/qr?proxyUrl=http%3A%2F%2Fproxy.relogin%3A8080",
        );
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/accounts/manage/bot-offline/proxy")).toBe(
            false,
        );
    });

    it("logs in with legacy cookie credentials only after explicit submit", async () => {
        let accountListLoads = 0;
        const cookieAccount: AccountSummary = {
            accountId: "bot-cookie",
            displayName: "Bot Cookie",
            ownId: "999",
            active: true,
            hasStoredCredentials: true,
            proxyUrl: "http://proxy.main:8080",
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") {
                accountListLoads += 1;
                return ok(accountListLoads > 1 ? [cookieAccount] : []);
            }
            if (url === "/proxies") {
                return ok([{ id: "proxy-main", label: "Proxy Main", url: "http://proxy.main:8080" }]);
            }
            if (url === "/phase1/profile-sets") return ok([]);
            if (url === "/ui/accounts/manage") return ok({ accounts: [], proxies: [] });
            if (url === "/accounts/login" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    accountId: "bot-cookie",
                    imei: "imei-cookie",
                    userAgent: "Zalo PC",
                    cookie: [{ name: "zpsid", value: "cookie-value" }],
                    proxyUrl: "http://proxy.main:8080",
                });
                return ok({ accountId: "bot-cookie", ownId: "999", displayName: "Bot Cookie" });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderAccountsPage();

        expect(await screen.findByRole("heading", { name: "Đăng nhập bằng cookie (nâng cao)" })).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/accounts/login")).toBe(false);

        fireEvent.change(screen.getByLabelText("Dữ liệu đăng nhập JSON"), {
            target: {
                value: JSON.stringify({
                    imei: "imei-cookie",
                    userAgent: "Zalo PC",
                    cookie: [{ name: "zpsid", value: "cookie-value" }],
                }),
            },
        });
        await user.click(screen.getByRole("button", { name: "Tự điền dữ liệu đăng nhập" }));
        expect(screen.getByLabelText("IMEI")).toHaveValue("imei-cookie");
        expect(screen.getByLabelText("User agent")).toHaveValue("Zalo PC");
        expect(screen.getByLabelText("Cookie JSON")).toHaveValue(
            JSON.stringify([{ name: "zpsid", value: "cookie-value" }], null, 2),
        );

        await user.type(screen.getByLabelText("Mã tài khoản nội bộ"), "bot-cookie");
        await user.selectOptions(screen.getByLabelText("Proxy cho cookie login"), "http://proxy.main:8080");
        await user.click(screen.getByRole("button", { name: "Đăng nhập cookie" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/accounts/login",
                expect.objectContaining({ method: "POST" }),
            ),
        );
        expect(await screen.findByText("Đăng nhập cookie thành công: Bot Cookie.")).toBeInTheDocument();
        await waitFor(() => expect(accountListLoads).toBeGreaterThanOrEqual(2));
        expect(screen.getByRole("button", { name: /Bot Cookie/i })).toBeInTheDocument();
        expect(screen.getByLabelText("Dữ liệu đăng nhập JSON")).toHaveValue("");
        expect(screen.getByLabelText("Mã tài khoản nội bộ")).toHaveValue("");
        expect(screen.getByLabelText("IMEI")).toHaveValue("");
        expect(screen.getByLabelText("User agent")).toHaveValue("");
        expect(screen.getByLabelText("Cookie JSON")).toHaveValue("");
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

    it("manages proxies without applying one until the operator clicks", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok(accounts);
            if (url === "/proxies" && (!init || init.method === "GET")) {
                return ok([{ id: "proxy-main", label: "Proxy Main", url: "http://proxy.main:8080" }]);
            }
            if (url === "/proxies" && init?.method === "POST") {
                return ok({ id: "proxy-new", label: "Proxy New", url: "http://proxy.new:8080" });
            }
            if (url === "/ui/accounts/manage/bot-active/proxy" && init?.method === "POST") {
                return ok({ accountId: "bot-active", proxyUrl: "http://proxy.main:8080" });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderAccountsPage();

        expect(await screen.findByText("Proxy Main")).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/accounts/manage/bot-active/proxy")).toBe(
            false,
        );

        await user.type(screen.getByLabelText("Mã proxy"), "proxy-new");
        await user.type(screen.getByLabelText("Địa chỉ proxy"), "http://proxy.new:8080");
        await user.type(screen.getByLabelText("Tên proxy"), "Proxy New");
        await user.click(screen.getByRole("button", { name: "Lưu proxy mới" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/proxies",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({
                        id: "proxy-new",
                        url: "http://proxy.new:8080",
                        label: "Proxy New",
                    }),
                }),
            ),
        );

        await user.selectOptions(screen.getByLabelText("Proxy đã lưu"), "http://proxy.main:8080");
        await user.click(screen.getByRole("button", { name: "Áp dụng proxy" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/ui/accounts/manage/bot-active/proxy",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ proxyUrl: "http://proxy.main:8080" }),
                }),
            ),
        );
        expect(await screen.findByText("Đã cập nhật proxy cho bot-active.")).toBeInTheDocument();
    }, 10000);

    it("syncs account data only after an explicit operator click", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok(accounts);
            if (url === "/proxies") return ok([]);
            if (url === "/ui/accounts/manage/bot-active/sync" && init?.method === "POST") {
                return ok({
                    accountId: "bot-active",
                    lastStatus: {
                        ok: true,
                        message: "Tài khoản hoạt động bình thường",
                        checkedAt: "2026-06-24T01:00:00.000Z",
                        source: "api",
                    },
                    friends: {
                        total: 12,
                        syncedAt: "2026-06-24T01:00:00.000Z",
                        source: "api",
                        items: [],
                    },
                    groups: {
                        total: 4,
                        syncedAt: "2026-06-24T01:00:00.000Z",
                        source: "api",
                        items: [],
                    },
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderAccountsPage();

        expect(await screen.findByRole("heading", { name: "Đồng bộ dữ liệu" })).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/accounts/manage/bot-active/sync")).toBe(
            false,
        );

        await user.click(screen.getByRole("button", { name: "Đồng bộ dữ liệu" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/ui/accounts/manage/bot-active/sync",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ source: "api", targets: ["status", "friends", "groups"] }),
                }),
            ),
        );
        expect(await screen.findByText("Tài khoản hoạt động bình thường")).toBeInTheDocument();
        expect(screen.getByText("12 bạn bè")).toBeInTheDocument();
        expect(screen.getByText("4 nhóm")).toBeInTheDocument();
    });

    it("controls bot runtime only after explicit operator clicks", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") {
                return ok([
                    {
                        ...accounts[0],
                        bot: {
                            running: false,
                            processedMessages: 3,
                            lastReplyAt: "2026-06-24T01:00:00.000Z",
                        },
                    },
                    accounts[1],
                ]);
            }
            if (url === "/proxies") return ok([]);
            if (url === "/ui/accounts/manage/bot-active/bot/logs" && (!init || init.method === "GET")) {
                return ok({
                    bot: {
                        running: false,
                        processedMessages: 3,
                        lastReplyAt: "2026-06-24T01:00:00.000Z",
                    },
                    botLogs: [
                        {
                            id: "log-1",
                            level: "info",
                            event: "reply_sent",
                            message: "Đã phản hồi khách hàng",
                            createdAt: "2026-06-24T01:01:00.000Z",
                            threadId: "thread-1",
                            threadType: 0,
                        },
                    ],
                });
            }
            if (url === "/ui/accounts/manage/bot-active/bot/start" && init?.method === "POST") {
                return ok({
                    running: true,
                    processedMessages: 3,
                    lastReplyAt: "2026-06-24T01:00:00.000Z",
                });
            }
            if (url === "/ui/accounts/manage/bot-active/bot/stop" && init?.method === "POST") {
                return ok(null);
            }
            if (url === "/ui/accounts/manage/bot-active/bot/logs" && init?.method === "DELETE") {
                return ok([]);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderAccountsPage();

        expect(await screen.findByRole("heading", { name: "Bot trả lời tin nhắn" })).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/bot/start"))).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/bot/stop"))).toBe(false);
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/bot/logs"))).toBe(false);

        await user.click(screen.getByRole("button", { name: "Tải log bot" }));
        expect(await screen.findByText("Đã phản hồi khách hàng")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Bật bot" }));
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/ui/accounts/manage/bot-active/bot/start",
                expect.objectContaining({ method: "POST" }),
            ),
        );
        expect(await screen.findByText("Đã bật bot cho bot-active.")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Dừng bot" }));
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/ui/accounts/manage/bot-active/bot/stop",
                expect.objectContaining({ method: "POST" }),
            ),
        );
        expect(await screen.findByText("Đã dừng bot cho bot-active.")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Xóa log bot" }));
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/ui/accounts/manage/bot-active/bot/logs",
                expect.objectContaining({ method: "DELETE" }),
            ),
        );
        expect(await screen.findByText("Chưa có log bot cho tài khoản này.")).toBeInTheDocument();
    });

    it("shows account export links without calling export routes on render", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") return ok(accounts);
            if (url === "/proxies") return ok([]);
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        renderAccountsPage();

        expect(await screen.findByRole("heading", { name: "Xuất dữ liệu" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Xuất bạn bè CSV" })).toHaveAttribute(
            "href",
            "/ui/accounts/manage/bot-active/export?target=friends&format=csv",
        );
        expect(screen.getByRole("link", { name: "Xuất nhóm JSON" })).toHaveAttribute(
            "href",
            "/ui/accounts/manage/bot-active/export?target=groups&format=json",
        );
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/export?target="))).toBe(false);
    });

    it("loads and previews saved account data only after an explicit click", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok(accounts);
            if (url === "/proxies") return ok([]);
            if (url === "/ui/accounts/manage/bot-active" && (!init || init.method === "GET")) {
                return ok({
                    session: { accountId: "bot-active", active: true, displayName: "Bot Active" },
                    snapshot: {
                        accountId: "bot-active",
                        lastStatus: {
                            ok: true,
                            message: "Snapshot đã kiểm tra",
                            checkedAt: "2026-06-24T02:00:00.000Z",
                            source: "api",
                        },
                        friends: {
                            total: 12,
                            syncedAt: "2026-06-24T02:01:00.000Z",
                            source: "api",
                            items: [
                                { userId: "u1", displayName: "Nguyen Van A", username: "nguyenvana" },
                                { userId: "u2", zaloName: "Tran Thi B" },
                            ],
                        },
                        groups: {
                            total: 4,
                            syncedAt: "2026-06-24T02:02:00.000Z",
                            source: "api",
                            items: [
                                { groupId: "g1", name: "Nhom Ban Si", totalMember: 120 },
                                { groupId: "g2", name: "Nhom Me Bim" },
                            ],
                        },
                    },
                    mcp: { connected: true, toolCount: 7 },
                    bot: null,
                    botLogs: [],
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderAccountsPage();

        expect(await screen.findByRole("heading", { name: "Đồng bộ dữ liệu" })).toBeInTheDocument();
        expect(fetchMock.mock.calls.some(([url]) => String(url) === "/ui/accounts/manage/bot-active")).toBe(false);

        await user.click(screen.getByRole("button", { name: "Tải dữ liệu đã lưu" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/ui/accounts/manage/bot-active",
                expect.objectContaining({ method: "GET" }),
            ),
        );
        expect(await screen.findByText("12 bạn bè đã lưu")).toBeInTheDocument();
        expect(screen.getByText("4 nhóm đã lưu")).toBeInTheDocument();
        expect(screen.getByText("Nguyen Van A")).toBeInTheDocument();
        expect(screen.getByText("Nhom Ban Si")).toBeInTheDocument();
        expect(screen.getByText("120 thành viên")).toBeInTheDocument();
    });

    it("removes saved friends only after explicit confirmation", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/accounts") return ok(accounts);
            if (url === "/proxies") return ok([]);
            if (url === "/ui/accounts/manage/bot-active" && (!init || init.method === "GET")) {
                return ok({
                    session: { accountId: "bot-active", active: true, displayName: "Bot Active" },
                    snapshot: {
                        accountId: "bot-active",
                        friends: {
                            total: 2,
                            syncedAt: "2026-06-24T02:01:00.000Z",
                            source: "api",
                            items: [
                                { userId: "u1", displayName: "Nguyen Van A", username: "nguyenvana" },
                                { userId: "u2", displayName: "Tran Thi B", username: "tranthib" },
                            ],
                        },
                        groups: { total: 0, items: [] },
                    },
                    mcp: { connected: true, toolCount: 7 },
                    bot: null,
                    botLogs: [],
                });
            }
            if (url === "/ui/accounts/manage/bot-active/friends/remove" && init?.method === "POST") {
                return ok({
                    accountId: "bot-active",
                    friends: {
                        total: 1,
                        syncedAt: "2026-06-24T03:00:00.000Z",
                        source: "api",
                        items: [{ userId: "u2", displayName: "Tran Thi B", username: "tranthib" }],
                    },
                    groups: { total: 0, items: [] },
                });
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);
        const user = userEvent.setup();

        renderAccountsPage();

        await user.click(await screen.findByRole("button", { name: "Tải dữ liệu đã lưu" }));
        expect(await screen.findByText("Nguyen Van A")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Loại bạn Nguyen Van A" }));
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/friends/remove"))).toBe(false);

        await user.click(screen.getByRole("button", { name: "Xác nhận loại Nguyen Van A" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/ui/accounts/manage/bot-active/friends/remove",
                expect.objectContaining({
                    method: "POST",
                    body: JSON.stringify({ friendId: "u1" }),
                }),
            ),
        );
        expect(await screen.findByText("Đã loại Nguyen Van A khỏi bạn bè của bot-active.")).toBeInTheDocument();
        expect(screen.getByText("1 bạn bè đã lưu")).toBeInTheDocument();
        expect(screen.queryByText("Nguyen Van A")).not.toBeInTheDocument();
        expect(screen.getByText("Tran Thi B")).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Mở workflow tài khoản trong UI cũ" })).not.toBeInTheDocument();
    });
});
