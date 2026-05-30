import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-chat-inbox-routes-"));
process.env.DATA_DIR = dataDir;
process.env.LLM_PROVIDER = "ollama";
process.env.OLLAMA_API_KEY = "test-ollama-key";
process.env.OLLAMA_BASE_URL = "https://ollama.com/api";
const originalFetch = globalThis.fetch;
let aiFetchCalls = 0;
const aiRequestBodies: string[] = [];

globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === "string" || input instanceof URL ? String(input) : input.url;
    if (url.includes("ollama.com")) {
        aiFetchCalls += 1;
        aiRequestBodies.push(typeof init?.body === "string" ? init.body : "");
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
    const { addSession } = await import("../server/src/sessions.ts");
    const messagesRouter = (await import("../server/src/routes/messages.ts")).default;
    const now = "2020-01-01T00:00:00.000Z";
    const crowdedThreadId = "crowded";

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
            msg_id: "local-u1",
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

    saveSyncedMessages([
        ...Array.from({ length: 31 }, (_, index) => {
            const sentAt = new Date(Date.parse(now) + index * 1000).toISOString();
            return {
                message_id: `crowded-pinned-${index}`,
                account_id: "bot1",
                thread_id: crowdedThreadId,
                thread_type: "user" as const,
                direction: "inbound" as const,
                sender_id: "u2",
                sender_name: "User Two",
                message_text: `old pinned ${index}`,
                timestamp: Date.parse(sentAt),
                sent_at: sentAt,
                synced_at: sentAt,
                updated_at: sentAt,
                pinned: true,
            };
        }),
        {
            message_id: "crowded-latest-unpinned",
            account_id: "bot1",
            thread_id: crowdedThreadId,
            thread_type: "user",
            direction: "inbound",
            sender_id: "u2",
            sender_name: "User Two",
            message_text: "LATEST_UNPINNED_MESSAGE",
            timestamp: Date.parse("2020-01-02T00:00:00.000Z"),
            sent_at: "2020-01-02T00:00:00.000Z",
            synced_at: "2020-01-02T00:00:00.000Z",
            updated_at: "2020-01-02T00:00:00.000Z",
        },
    ]);

    aiFetchCalls = 0;
    aiRequestBodies.length = 0;
    response = await messagesRouter.request(`/bot1/thread/user/${crowdedThreadId}/ai-suggest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instruction: "Tra loi ngan gon" }),
    });
    assert.equal(response.status, 200);
    body = (await json(response)) as ApiBody<{ text?: string }>;
    assert.equal(body.ok, true);
    assert.equal(aiFetchCalls, 1);
    assert.match(aiRequestBodies[0] ?? "", /LATEST_UNPINNED_MESSAGE/);

    const recentSyncMaps: Record<string, string | number>[] = [];
    addSession("bot-sync", {
        accountId: "bot-sync",
        ownId: "bot-sync",
        loginAt: new Date(),
        api: {
            getRecentMessages: async (threadIdLocalMsgId: Record<string, string | number>) => {
                recentSyncMaps.push({ ...threadIdLocalMsgId });
                if (recentSyncMaps.length === 1) {
                    return {
                        lastActionId: "a1",
                        lastActionIdOther: "o1",
                        more: 1,
                        clearUnreads: [{ actionId: "a1", idTo: "u-new", lastMsgId: "local-u-new", isGroup: 0, type: 0 }],
                        msgs: [{
                            type: 0,
                            threadId: "u-new",
                            data: {
                                uidFrom: "u-new",
                                idTo: "bot-sync",
                                msg: "new dm",
                                ts: Date.parse(now),
                                msgId: "local-u-new",
                            },
                        }],
                        groupMsgs: [],
                        pageMsgs: [],
                    };
                }

                return {
                    lastActionId: "a2",
                    lastActionIdOther: "o2",
                    more: 0,
                    clearUnreads: [],
                    msgs: [],
                    groupMsgs: [{
                        type: 1,
                        data: {
                            idTo: "g-new",
                            uidFrom: "member-1",
                            msg: "new group",
                            ts: Date.parse(now),
                            msgId: "local-g-new",
                        },
                    }],
                    pageMsgs: [],
                };
            },
        } as never,
    });
    saveSyncedMessages([
        {
            message_id: "sync-existing",
            account_id: "bot-sync",
            thread_id: "u-existing",
            thread_type: "user",
            direction: "inbound",
            sender_id: "u-existing",
            message_text: "existing",
            timestamp: Date.parse(now),
            sent_at: now,
            synced_at: now,
            updated_at: now,
            msg_id: "local-existing",
        },
    ]);

    response = await messagesRouter.request("/bot-sync/sync/recent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxBatches: 5 }),
    });
    assert.equal(response.status, 200);
    body = (await json(response)) as ApiBody<{ batches?: number; run?: { inserted?: number } }>;
    assert.equal(body.ok, true);
    assert.equal(body.data?.batches, 2);
    assert.equal(body.data?.run?.inserted, 2);
    assert.equal(recentSyncMaps.length, 2);
    assert.equal(recentSyncMaps[0]?.["u-existing"], "local-existing");
    assert.equal(recentSyncMaps[1]?.["u-new"], "local-u-new");

    console.log("chat inbox route checks passed");
} finally {
    globalThis.fetch = originalFetch;
    rmSync(dataDir, { recursive: true, force: true });
}
