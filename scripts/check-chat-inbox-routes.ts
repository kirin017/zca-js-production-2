import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-chat-inbox-routes-"));
process.env.DATA_DIR = dataDir;

async function json(response: Response): Promise<unknown> {
    return await response.json();
}

try {
    const { saveSyncedMessages } = await import("../server/src/store.ts");
    const messagesRouter = (await import("../server/src/routes/messages.ts")).default;
    const now = "2020-01-01T00:00:00.000Z";

    saveSyncedMessages([
        {
            message_id: "m1",
            account_id: "bot1",
            thread_id: "u1",
            thread_type: "user",
            direction: "inbound",
            sender_id: "u1",
            sender_name: "User One",
            message_text: "Xin chao",
            timestamp: Date.parse(now),
            sent_at: now,
            synced_at: now,
            updated_at: now,
        },
    ]);

    let response = await messagesRouter.request("/inbox/conversations?status=unhandled");
    assert.equal(response.status, 200);
    let body = (await json(response)) as { ok?: boolean; data?: { total?: number } };
    assert.equal(body.ok, true);
    assert.equal(body.data?.total, 1);

    response = await messagesRouter.request("/bot1/thread/user/u1");
    assert.equal(response.status, 200);
    body = (await json(response)) as { ok?: boolean; data?: { items?: unknown[] } };
    assert.equal(body.ok, true);
    assert.equal(body.data?.items?.length, 1);

    response = await messagesRouter.request("/bot1/thread/bad/u1");
    assert.equal(response.status, 400);

    response = await messagesRouter.request("/bot1/thread/user/u1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handled: true, note: "Da xu ly" }),
    });
    assert.equal(response.status, 200);
    body = (await json(response)) as { ok?: boolean; data?: { handled?: boolean; note?: string } };
    assert.equal(body.ok, true);
    assert.equal(body.data?.handled, true);
    assert.equal(body.data?.note, "Da xu ly");

    response = await messagesRouter.request("/inbox/conversations?status=handled");
    assert.equal(response.status, 200);
    body = (await json(response)) as { ok?: boolean; data?: { total?: number } };
    assert.equal(body.ok, true);
    assert.equal(body.data?.total, 1);

    response = await messagesRouter.request("/bot1/thread/user/u1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: "{",
    });
    assert.equal(response.status, 400);

    console.log("chat inbox route checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
