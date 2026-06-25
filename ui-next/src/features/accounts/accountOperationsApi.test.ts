import { afterEach, describe, expect, it, vi } from "vitest";
import {
    accountOperationsApi,
    buildAccountExportUrl,
    buildAccountQrLoginUrl,
    buildNewAccountQrLoginUrl,
} from "./accountOperationsApi";

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("accountOperationsApi", () => {
    it("deletes accounts through the existing account route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { accountId: "bot/1" },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(accountOperationsApi.remove("bot/1")).resolves.toEqual({ accountId: "bot/1" });
        expect(fetchMock).toHaveBeenCalledWith("/accounts/bot%2F1", expect.objectContaining({ method: "DELETE" }));
    });

    it("builds a QR relogin URL without starting the stream", () => {
        expect(buildAccountQrLoginUrl("bot/1")).toBe("/accounts/bot%2F1/login/qr");
        expect(buildAccountQrLoginUrl("bot/1", "http://proxy.local:8080")).toBe(
            "/accounts/bot%2F1/login/qr?proxyUrl=http%3A%2F%2Fproxy.local%3A8080",
        );
    });

    it("builds a new account QR login URL without requiring the legacy UI", () => {
        expect(buildNewAccountQrLoginUrl()).toBe("/accounts/login/qr");
        expect(buildNewAccountQrLoginUrl("http://proxy.local:8080")).toBe(
            "/accounts/login/qr?proxyUrl=http%3A%2F%2Fproxy.local%3A8080",
        );
    });

    it("logs in with legacy cookie credentials through the existing login route", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            expect(String(input)).toBe("/accounts/login");
            expect(init?.method).toBe("POST");
            expect(JSON.parse(String(init?.body))).toEqual({
                accountId: "bot-cookie",
                imei: "imei-cookie",
                userAgent: "Zalo PC",
                cookie: [{ name: "zpsid", value: "cookie-value" }],
                language: "vi",
                proxyUrl: "http://proxy.local:8080",
            });
            return new Response(
                JSON.stringify({
                    ok: true,
                    data: { accountId: "bot-cookie", ownId: "999", displayName: "Bot Cookie" },
                }),
            );
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            accountOperationsApi.loginWithCookie({
                accountId: "bot-cookie",
                imei: "imei-cookie",
                userAgent: "Zalo PC",
                cookie: [{ name: "zpsid", value: "cookie-value" }],
                language: "vi",
                proxyUrl: "http://proxy.local:8080",
            }),
        ).resolves.toEqual({ accountId: "bot-cookie", ownId: "999", displayName: "Bot Cookie" });
    });

    it("builds account manager export URLs for synced friends and groups", () => {
        expect(buildAccountExportUrl("bot/1", "friends", "csv")).toBe(
            "/ui/accounts/manage/bot%2F1/export?target=friends&format=csv",
        );
        expect(buildAccountExportUrl("bot/1", "groups", "json")).toBe(
            "/ui/accounts/manage/bot%2F1/export?target=groups&format=json",
        );
    });

    it("manages saved proxies and applies them to accounts through existing routes", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/proxies" && (!init || init.method === "GET")) {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: [{ id: "proxy/1", label: "Proxy 1", url: "http://proxy.local:8080" }],
                    }),
                );
            }
            if (url === "/proxies" && init?.method === "POST") {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: { id: "proxy/2", label: "Proxy 2", url: "http://proxy2.local:8080" },
                    }),
                );
            }
            if (url === "/proxies/proxy%2F1" && init?.method === "DELETE") {
                return new Response(JSON.stringify({ ok: true, data: { id: "proxy/1" } }));
            }
            if (url === "/ui/accounts/manage/bot%2F1/proxy" && init?.method === "POST") {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: { accountId: "bot/1", proxyUrl: "http://proxy.local:8080" },
                    }),
                );
            }
            return new Response(JSON.stringify({ ok: false, error: `unexpected ${url}` }), { status: 500 });
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(accountOperationsApi.listProxies()).resolves.toEqual([
            { id: "proxy/1", label: "Proxy 1", url: "http://proxy.local:8080" },
        ]);
        await expect(
            accountOperationsApi.addProxy({ id: "proxy/2", label: "Proxy 2", url: "http://proxy2.local:8080" }),
        ).resolves.toEqual({ id: "proxy/2", label: "Proxy 2", url: "http://proxy2.local:8080" });
        await expect(accountOperationsApi.deleteProxy("proxy/1")).resolves.toEqual({ id: "proxy/1" });
        await expect(accountOperationsApi.applyProxy("bot/1", "http://proxy.local:8080")).resolves.toEqual({
            accountId: "bot/1",
            proxyUrl: "http://proxy.local:8080",
        });

        expect(fetchMock).toHaveBeenCalledWith("/proxies", expect.objectContaining({ method: "POST" }));
        expect(fetchMock).toHaveBeenCalledWith("/proxies/proxy%2F1", expect.objectContaining({ method: "DELETE" }));
        expect(fetchMock).toHaveBeenCalledWith(
            "/ui/accounts/manage/bot%2F1/proxy",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ proxyUrl: "http://proxy.local:8080" }),
            }),
        );
    });

    it("manages Phase 1 account roles and profile sets through existing routes", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/profile-sets" && (!init || init.method === "GET")) {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: [{ profile_set_id: "profile_1", display_name: "BYT Seller", campaign_id: "camp_june" }],
                    }),
                );
            }
            if (url === "/phase1/accounts/bot%2F1/role" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({ role: "friend" });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: { account_id: "bot/1", role: "friend" },
                    }),
                );
            }
            if (url === "/phase1/profile-sets" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    campaign_id: "camp_june",
                    display_name: "BYT Seller 2",
                    bio: "Cham soc khach hang an lanh",
                    target_segment: "healthy",
                    opening_script_id: "script_1",
                });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            profile_set_id: "profile_2",
                            campaign_id: "camp_june",
                            display_name: "BYT Seller 2",
                        },
                    }),
                );
            }
            if (url === "/phase1/accounts/bot%2F1/apply-profile-set" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ profile_set_id: "profile_2" });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            account: { account_id: "bot/1", profile_set_id: "profile_2" },
                            action: { action_id: "act_profile", type: "update_profile", status: "queued" },
                        },
                    }),
                );
            }
            return new Response(JSON.stringify({ ok: false, error: `unexpected ${url}` }), { status: 500 });
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(accountOperationsApi.listProfileSets()).resolves.toEqual([
            { profile_set_id: "profile_1", display_name: "BYT Seller", campaign_id: "camp_june" },
        ]);
        await expect(accountOperationsApi.updateRole("bot/1", "friend")).resolves.toMatchObject({ role: "friend" });
        await expect(
            accountOperationsApi.createProfileSet({
                campaign_id: "camp_june",
                display_name: "BYT Seller 2",
                bio: "Cham soc khach hang an lanh",
                target_segment: "healthy",
                opening_script_id: "script_1",
            }),
        ).resolves.toMatchObject({ profile_set_id: "profile_2" });
        await expect(accountOperationsApi.applyProfileSet("bot/1", "profile_2")).resolves.toMatchObject({
            action: { action_id: "act_profile", type: "update_profile", status: "queued" },
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/accounts/bot%2F1/role",
            expect.objectContaining({ method: "PATCH" }),
        );
        expect(fetchMock).toHaveBeenCalledWith("/phase1/profile-sets", expect.objectContaining({ method: "POST" }));
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/accounts/bot%2F1/apply-profile-set",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("updates Phase 1 account status and risk flags through the existing status route", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/accounts/bot%2F1/status" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({
                    status: "limited",
                    risk_flags: ["daily_limit", "manual_review"],
                });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            account_id: "bot/1",
                            status: "limited",
                            risk_flags: ["daily_limit", "manual_review"],
                        },
                    }),
                );
            }
            return new Response(JSON.stringify({ ok: false, error: `unexpected ${url}` }), { status: 500 });
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            accountOperationsApi.updateStatus("bot/1", {
                status: "limited",
                risk_flags: ["daily_limit", "manual_review"],
            }),
        ).resolves.toMatchObject({ status: "limited", risk_flags: ["daily_limit", "manual_review"] });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/accounts/bot%2F1/status",
            expect.objectContaining({
                method: "PATCH",
                body: JSON.stringify({ status: "limited", risk_flags: ["daily_limit", "manual_review"] }),
            }),
        );
    });

    it("syncs managed account snapshots through the account manager route", async () => {
        const fetchMock = vi.fn(async () =>
            new Response(
                JSON.stringify({
                    ok: true,
                    data: {
                        accountId: "bot/1",
                        lastStatus: {
                            ok: true,
                            message: "Tài khoản hoạt động bình thường",
                            checkedAt: "2026-06-24T01:00:00.000Z",
                            source: "mcp",
                        },
                        friends: { total: 12, syncedAt: "2026-06-24T01:00:00.000Z", source: "mcp", items: [] },
                        groups: { total: 4, syncedAt: "2026-06-24T01:00:00.000Z", source: "mcp", items: [] },
                    },
                }),
            ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            accountOperationsApi.syncAccount("bot/1", { source: "mcp", targets: ["status", "groups"] }),
        ).resolves.toMatchObject({
            accountId: "bot/1",
            lastStatus: { ok: true, source: "mcp" },
            friends: { total: 12 },
            groups: { total: 4 },
        });
        expect(fetchMock).toHaveBeenCalledWith(
            "/ui/accounts/manage/bot%2F1/sync",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ source: "mcp", targets: ["status", "groups"] }),
            }),
        );
    });

    it("loads managed account detail snapshots through the account manager route", async () => {
        const fetchMock = vi.fn(async () =>
            new Response(
                JSON.stringify({
                    ok: true,
                    data: {
                        session: { accountId: "bot/1", active: true, displayName: "Bot 1" },
                        snapshot: {
                            accountId: "bot/1",
                            friends: {
                                total: 2,
                                syncedAt: "2026-06-24T02:00:00.000Z",
                                source: "api",
                                items: [{ userId: "u1", displayName: "Nguyen Van A" }],
                            },
                            groups: {
                                total: 1,
                                syncedAt: "2026-06-24T02:05:00.000Z",
                                source: "api",
                                items: [{ groupId: "g1", name: "Nhom Ban Si", totalMember: 120 }],
                            },
                        },
                        mcp: { connected: true, toolCount: 7 },
                        bot: null,
                        botLogs: [],
                    },
                }),
            ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(accountOperationsApi.detail("bot/1")).resolves.toMatchObject({
            session: { accountId: "bot/1", active: true },
            snapshot: {
                friends: { total: 2, items: [{ displayName: "Nguyen Van A" }] },
                groups: { total: 1, items: [{ name: "Nhom Ban Si" }] },
            },
        });
        expect(fetchMock).toHaveBeenCalledWith(
            "/ui/accounts/manage/bot%2F1",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("controls managed account bot runtime through existing account manager routes", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/ui/accounts/manage/bot%2F1/bot/start" && init?.method === "POST") {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: { running: true, processedMessages: 7, lastReplyAt: "2026-06-24T01:00:00.000Z" },
                    }),
                );
            }
            if (url === "/ui/accounts/manage/bot%2F1/bot/stop" && init?.method === "POST") {
                return new Response(JSON.stringify({ ok: true, data: null }));
            }
            if (url === "/ui/accounts/manage/bot%2F1/bot/logs" && (!init || init.method === "GET")) {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            bot: { running: true, processedMessages: 7 },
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
                        },
                    }),
                );
            }
            if (url === "/ui/accounts/manage/bot%2F1/bot/logs" && init?.method === "DELETE") {
                return new Response(JSON.stringify({ ok: true, data: [] }));
            }
            return new Response(JSON.stringify({ ok: false, error: `unexpected ${url}` }), { status: 500 });
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(accountOperationsApi.startBot("bot/1")).resolves.toMatchObject({ running: true });
        await expect(accountOperationsApi.stopBot("bot/1")).resolves.toBeNull();
        await expect(accountOperationsApi.getBotLogs("bot/1")).resolves.toMatchObject({
            bot: { running: true },
            botLogs: [{ event: "reply_sent" }],
        });
        await expect(accountOperationsApi.clearBotLogs("bot/1")).resolves.toEqual([]);

        expect(fetchMock).toHaveBeenCalledWith(
            "/ui/accounts/manage/bot%2F1/bot/start",
            expect.objectContaining({ method: "POST" }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/ui/accounts/manage/bot%2F1/bot/stop",
            expect.objectContaining({ method: "POST" }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/ui/accounts/manage/bot%2F1/bot/logs",
            expect.objectContaining({ method: "GET" }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/ui/accounts/manage/bot%2F1/bot/logs",
            expect.objectContaining({ method: "DELETE" }),
        );
    });
});
