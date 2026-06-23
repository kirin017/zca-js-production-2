import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-ui-next-message-drafts-"));
process.env.DATA_DIR = dataDir;

type ApiBody<T = unknown> = {
    ok?: boolean;
    error?: unknown;
    data?: T;
};

async function json<T>(response: Response): Promise<ApiBody<T>> {
    return (await response.json()) as ApiBody<T>;
}

try {
    const messagesRouter = (await import("../server/src/routes/messages.ts")).default;

    let response = await messagesRouter.request("/drafts/bot1/user/u1");
    assert.equal(response.status, 200);
    let body = await json<null>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data, null);

    response = await messagesRouter.request("/drafts/bot1/bad/u1", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "hello" }),
    });
    assert.equal(response.status, 400);

    response = await messagesRouter.request("/drafts/bot1/user/u1", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            content: "Xin chao {{ten_khach}}",
            templateId: "new-customer",
            warnings: [
                {
                    code: "placeholder",
                    severity: "warning",
                    message: "Còn placeholder chưa điền.",
                },
            ],
        }),
    });
    assert.equal(response.status, 200);
    body = await json<{
        accountId?: string;
        threadType?: string;
        threadId?: string;
        content?: string;
        templateId?: string;
        warnings?: unknown[];
        updatedAt?: string;
    }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.accountId, "bot1");
    assert.equal(body.data?.threadType, "user");
    assert.equal(body.data?.threadId, "u1");
    assert.equal(body.data?.content, "Xin chao {{ten_khach}}");
    assert.equal(body.data?.templateId, "new-customer");
    assert.equal(body.data?.warnings?.length, 1);
    assert.equal(typeof body.data?.updatedAt, "string");

    response = await messagesRouter.request("/drafts/bot1/user/u1");
    assert.equal(response.status, 200);
    body = await json<{ content?: string }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.content, "Xin chao {{ten_khach}}");

    response = await messagesRouter.request("/drafts/bot1/user/u1", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "Da sua lai", warnings: [] }),
    });
    assert.equal(response.status, 200);
    body = await json<{ content?: string; templateId?: string }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.content, "Da sua lai");
    assert.equal(body.data?.templateId, undefined);

    response = await messagesRouter.request("/drafts/bot1/group/u1");
    assert.equal(response.status, 200);
    body = await json<null>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data, null);

    response = await messagesRouter.request("/drafts/bot1/user/u1", { method: "DELETE" });
    assert.equal(response.status, 200);
    body = await json<{ deleted?: boolean }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.deleted, true);

    response = await messagesRouter.request("/drafts/bot1/user/u1");
    assert.equal(response.status, 200);
    body = await json<null>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data, null);

    console.log("ui-next message draft route checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
