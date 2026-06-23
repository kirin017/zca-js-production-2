import { describe, expect, it } from "vitest";
import {
    accountDisplayName,
    buildAccountExportPayload,
    filterAccounts,
    getAccountSummary,
    type AccountFilter,
} from "./accountHubModel";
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

describe("accountHubModel", () => {
    it("builds summary counts", () => {
        expect(getAccountSummary(accounts)).toEqual({
            total: 3,
            active: 2,
            offline: 1,
            storedCredentials: 2,
            proxied: 1,
        });
    });

    it.each([
        ["all", ["bot-active", "bot-offline", "bot-runtime"]],
        ["active", ["bot-active", "bot-runtime"]],
        ["offline", ["bot-offline"]],
        ["stored", ["bot-active", "bot-offline"]],
        ["proxied", ["bot-active"]],
    ] satisfies Array<[AccountFilter, string[]]>)("filters %s accounts", (filter, expectedIds) => {
        expect(filterAccounts(accounts, { filter, query: "" }).map((account) => account.accountId)).toEqual(
            expectedIds,
        );
    });

    it("searches display name, account id, uid, ip, and proxy", () => {
        expect(filterAccounts(accounts, { filter: "all", query: "proxy.local" }).map((account) => account.accountId))
            .toEqual(["bot-active"]);
        expect(filterAccounts(accounts, { filter: "all", query: "222" }).map((account) => account.accountId)).toEqual(
            ["bot-offline"],
        );
        expect(filterAccounts(accounts, { filter: "all", query: "runtime" }).map((account) => account.accountId))
            .toEqual(["bot-runtime"]);
    });

    it("falls back to account id for display names", () => {
        expect(accountDisplayName(accounts[2])).toBe("bot-runtime");
    });

    it("builds a compact export payload", () => {
        expect(buildAccountExportPayload(accounts[0])).toEqual({
            accountId: "bot-active",
            displayName: "Bot Active",
            ownId: "111",
            ip: "10.0.0.1",
            proxyUrl: "http://proxy.local:8080",
            active: true,
            hasStoredCredentials: true,
            loginAt: undefined,
            storedLoginAt: "2026-06-23T01:00:00.000Z",
        });
    });
});
