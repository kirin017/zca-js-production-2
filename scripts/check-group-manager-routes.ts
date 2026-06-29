import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-group-manager-routes-"));
process.env.DATA_DIR = dataDir;

type ApiBody<T = unknown> = {
    ok?: boolean;
    error?: unknown;
    data?: T;
};

async function json<T>(response: Response): Promise<ApiBody<T>> {
    return await response.json() as ApiBody<T>;
}

try {
    const phase1Router = (await import("../server/src/routes/zalo-phase1.ts")).default;

    let response = await phase1Router.request("/invite-target-groups/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            rows: [
                {
                    target_group_id: "tg_healthy",
                    target_group_name: "KHỎE LÀ ĐẸP - BẾP YÊU THƯƠNG",
                    target_link: "https://zalo.me/g/healthy",
                    canonical_cluster: "GR THƯƠNG HIỆU",
                    is_link_enabled: true,
                    is_permission_ready: true,
                    is_setting_ready: true,
                    is_description_ready: true,
                    is_avatar_ready: true,
                    is_content_ready: true,
                    is_pull_content_ready: true,
                },
                {
                    target_group_id: "tg_cdtet_internal",
                    target_group_name: "CDTET - My team",
                    target_link: "https://zalo.me/g/cdtetteam",
                    canonical_cluster: "GR SĂN SALE",
                    is_link_enabled: true,
                },
            ],
        }),
    });
    assert.equal(response.status, 200);

    response = await phase1Router.request("/invite-source-groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            source_group_name: "Cộng đồng healthy test",
            source_link: "https://zalo.me/g/sourcehealthy",
            priority: "High",
            tags: ["healthy", "menu"],
            matched_target_group_id: "tg_healthy",
            status: "active",
        }),
    });
    assert.equal(response.status, 200);
    let body = await json<{
        group?: {
            source_group_id?: string;
            matched_target_group_id?: string;
            priority?: string;
            matched_keywords?: string[];
            status?: string;
        };
    }>(response);
    assert.equal(body.ok, true);
    const sourceGroupId = body.data?.group?.source_group_id;
    assert.ok(sourceGroupId);
    assert.equal(body.data?.group?.matched_target_group_id, "tg_healthy");
    assert.equal(body.data?.group?.priority, "High");
    assert.deepEqual(body.data?.group?.matched_keywords, ["healthy", "menu"]);

    response = await phase1Router.request(`/invite-source-groups/${encodeURIComponent(sourceGroupId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            status: "paused",
            priority: "Medium",
            tags: "healthy,paused",
        }),
    });
    assert.equal(response.status, 200);
    body = await json<{ group?: { status?: string; priority?: string; matched_keywords?: string[] } }>(response);
    assert.equal(body.data?.group?.status, "paused");
    assert.equal(body.data?.group?.priority, "Medium");
    assert.deepEqual(body.data?.group?.matched_keywords, ["healthy", "paused"]);

    response = await phase1Router.request(`/invite-source-groups/${encodeURIComponent(sourceGroupId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            matched_target_group_id: "",
        }),
    });
    assert.equal(response.status, 200);
    body = await json<{ group?: { matched_target_group_id?: string } }>(response);
    assert.equal(body.data?.group?.matched_target_group_id, undefined);

    response = await phase1Router.request("/invite-source-groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source_link: "javascript:alert(1)" }),
    });
    assert.equal(response.status, 400);

    response = await phase1Router.request("/invite-source-groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            source_link: "https://zalo.me/g/sourceinternal",
            matched_target_group_id: "tg_cdtet_internal",
        }),
    });
    assert.equal(response.status, 400);

    response = await phase1Router.request(`/invite-source-groups/${encodeURIComponent(sourceGroupId)}`, {
        method: "DELETE",
    });
    assert.equal(response.status, 200);
    body = await json<{ deleted?: boolean }>(response);
    assert.equal(body.data?.deleted, true);

    response = await phase1Router.request(`/invite-source-groups/${encodeURIComponent(sourceGroupId)}`, {
        method: "DELETE",
    });
    assert.equal(response.status, 404);

    console.log("group manager route checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
