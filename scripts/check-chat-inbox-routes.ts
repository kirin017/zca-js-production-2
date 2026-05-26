import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-chat-inbox-routes-"));
process.env.DATA_DIR = dataDir;
const originalFetch = globalThis.fetch;
let aiFetchCalls = 0;

globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === "string" || input instanceof URL ? String(input) : input.url;
    if (url.includes("ollama.com")) {
        aiFetchCalls += 1;
        return new Response(JSON.stringify({ message: { role: "assistant", content: "stub suggestion" } }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    }
    return await originalFetch(input, init);
};

type ApiBody<T = unknown> = {
    ok?: boolean;
    error?: unknown;
    data?: T;
};

async function json(response: Response): Promise<unknown> {
    return await response.json();
}

try {
    const { loadMessages, saveSyncedMessages } = await import("../server/src/store.ts");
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
    let body = (await json(response)) as ApiBody<{ total?: number }>;
    assert.equal(body.ok, true);
    assert.equal(body.data?.total, 1);

    response = await messagesRouter.request("/bot1/thread/user/u1");
    assert.equal(response.status, 200);
    body = (await json(response)) as ApiBody<{ items?: unknown[] }>;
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
    body = (await json(response)) as ApiBody<{ handled?: boolean; note?: string }>;
    assert.equal(body.ok, true);
    assert.equal(body.data?.handled, true);
    assert.equal(body.data?.note, "Da xu ly");

    response = await messagesRouter.request("/inbox/conversations?status=handled");
    assert.equal(response.status, 200);
    body = (await json(response)) as ApiBody<{ total?: number }>;
    assert.equal(body.ok, true);
    assert.equal(body.data?.total, 1);

    response = await messagesRouter.request("/bot1/thread/user/u1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: "{",
    });
    assert.equal(response.status, 400);

    aiFetchCalls = 0;
    response = await messagesRouter.request("/bot1/thread/user/u1/ai-suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{",
    });
    assert.equal(response.status, 400);
    body = (await json(response)) as ApiBody;
    assert.equal(body.ok, false);
    assert.equal(body.error, "Invalid JSON body");
    assert.equal(aiFetchCalls, 0);

    const beforeSendCount = loadMessages({ accountId: "bot1", threadType: "user", threadId: "u1", includeHidden: true }).total;
    response = await messagesRouter.request("/bot1/thread/user/u1/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "hello" }),
    });
    assert.equal(response.status, 404);
    body = (await json(response)) as ApiBody;
    assert.equal(body.ok, false);
    const afterSendCount = loadMessages({ accountId: "bot1", threadType: "user", threadId: "u1", includeHidden: true }).total;
    assert.equal(afterSendCount, beforeSendCount);

    console.log("chat inbox route checks passed");
} finally {
    globalThis.fetch = originalFetch;
    rmSync(dataDir, { recursive: true, force: true });
}
