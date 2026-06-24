import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-action-queue-routes-"));
process.env.DATA_DIR = dataDir;

async function json<T>(response: Response): Promise<{ ok?: boolean; data?: T; error?: unknown }> {
    return (await response.json()) as { ok?: boolean; data?: T; error?: unknown };
}

try {
    const { default: router } = await import("../server/src/routes/zalo-phase1.ts");

    let response = await router.request("/action-queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            type: "post_group",
            account_id: "bot_1",
            target_type: "group",
            target_id: "src_1",
            campaign_id: "post_june",
            payload: { message: "Ban cu", attachments: [] },
        }),
    });
    assert.equal(response.status, 200);
    let body = await json<{
        action_id?: string;
        account_id?: string;
        campaign_id?: string;
        payload?: { message?: string };
        status?: string;
    }>(response);
    assert.equal(body.ok, true);
    const actionId = body.data?.action_id;
    assert.equal(typeof actionId, "string");

    response = await router.request(`/action-queue/${encodeURIComponent(actionId ?? "")}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            account_id: "bot_2",
            campaign_id: "post_june_reviewed",
            target_id: "src_2",
            payload: { message: "Ban da sua", attachments: [] },
        }),
    });
    assert.equal(response.status, 200);
    body = await json<{
        action_id?: string;
        account_id?: string;
        campaign_id?: string;
        target_id?: string;
        payload?: { message?: string };
        status?: string;
    }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.account_id, "bot_2");
    assert.equal(body.data?.campaign_id, "post_june_reviewed");
    assert.equal(body.data?.target_id, "src_2");
    assert.equal(body.data?.payload?.message, "Ban da sua");
    assert.equal(body.data?.status, "queued");

    response = await router.request(`/action-queue/${encodeURIComponent(actionId ?? "")}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
    });
    assert.equal(response.status, 200);

    response = await router.request(`/action-queue/${encodeURIComponent(actionId ?? "")}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: { message: "Approved edit allowed" } }),
    });
    assert.equal(response.status, 200);
    body = await json<{ payload?: { message?: string }; status?: string }>(response);
    assert.equal(body.data?.status, "approved");
    assert.equal(body.data?.payload?.message, "Approved edit allowed");

    response = await router.request(`/action-queue/${encodeURIComponent(actionId ?? "")}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "running" }),
    });
    assert.equal(response.status, 400);

    response = await router.request("/action-queue/missing_action", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: { message: "No item" } }),
    });
    assert.equal(response.status, 404);

    console.log("action queue route checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
