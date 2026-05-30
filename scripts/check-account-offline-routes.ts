import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-account-offline-routes-"));
process.env.DATA_DIR = dataDir;

type ApiBody<T = unknown> = {
    ok?: boolean;
    error?: unknown;
    data?: T;
};

async function json<T = unknown>(response: Response): Promise<T> {
    return await response.json() as T;
}

let exitCode = 0;

try {
    const { saveSession, getAccountSnapshot, loadSessions } = await import("../server/src/store.ts");
    const accountsRouter = (await import("../server/src/routes/accounts.ts")).default;
    const accountManagerRouter = (await import("../server/src/routes/account-manager.ts")).default;

    saveSession({
        accountId: "stored-1",
        imei: "imei-stored-1",
        userAgent: "client-stored-1",
        cookie: [{ name: "zpsid", value: "cookie" }],
        ip: "127.0.0.1",
        proxyUrl: "http://proxy.local:8080",
        displayName: "Stored Account",
        ownId: "own-stored-1",
        loginAt: "2020-01-01T00:00:00.000Z",
    });

    let response = await accountsRouter.request("/");
    assert.equal(response.status, 200);
    let body = await json<ApiBody<Array<{ accountId: string; active?: boolean; hasStoredCredentials?: boolean }>>>(response);
    const account = body.data?.find((item) => item.accountId === "stored-1");
    assert.equal(body.ok, true);
    assert.equal(account?.active, false);
    assert.equal(account?.hasStoredCredentials, true);

    response = await accountManagerRouter.request("/");
    assert.equal(response.status, 200);
    body = await json<ApiBody<{ accounts?: Array<{ accountId: string; active?: boolean; accountCondition?: { message?: string } }> }>>(response);
    const overview = body.data?.accounts?.find((item) => item.accountId === "stored-1");
    assert.equal(body.ok, true);
    assert.equal(overview?.active, false);
    assert.match(overview?.accountCondition?.message ?? "", /Quét QR lại/);

    response = await accountManagerRouter.request("/stored-1");
    assert.equal(response.status, 200);
    body = await json<ApiBody<{
        session?: { active?: boolean; accountId?: string };
        credentials?: { imei?: string; userAgent?: string; cookie?: unknown };
    }>>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.session?.active, false);
    assert.equal(body.data?.session?.accountId, "stored-1");
    assert.equal(body.data?.credentials?.imei, "imei-stored-1");
    assert.equal(body.data?.credentials?.userAgent, "client-stored-1");
    assert.deepEqual(body.data?.credentials?.cookie, [{ name: "zpsid", value: "cookie" }]);

    response = await accountsRouter.request("/stored-1", { method: "DELETE" });
    assert.equal(response.status, 200);
    body = await json<ApiBody>(response);
    assert.equal(body.ok, true);
    assert.equal(loadSessions().some((item) => item.accountId === "stored-1"), false);
    assert.equal(getAccountSnapshot("stored-1"), undefined);
} catch (error) {
    exitCode = 1;
    console.error(error);
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}

process.exit(exitCode);
