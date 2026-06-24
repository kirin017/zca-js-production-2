import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-ui-tool-datasets-"));
process.env.DATA_DIR = dataDir;

try {
    const app = (await import("../server/src/app.ts")).default;
    const dataset = {
        accountId: "phase1",
        accountLabel: "Phase 1",
        method: "phase1_phoneLeads",
        title: "Khách SĐT",
        createdAt: "2026-06-24T00:00:00.000Z",
        columns: ["phone", "name"],
        rows: [{ phone: "0901000001", name: "Lead One" }],
    };

    let response = await app.request("/ui/tools/datasets");
    assert.equal(response.status, 200);
    let json = await response.json();
    assert.deepEqual(json, { ok: true, data: [] });

    response = await app.request("/ui/tools/datasets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataset),
    });
    assert.equal(response.status, 200);
    json = await response.json();
    assert.equal(json.ok, true);
    assert.equal(json.data.title, "Khách SĐT");
    assert.equal(json.data.rows[0].phone, "0901000001");
    assert.equal(typeof json.data.id, "string");
    assert.equal(typeof json.data.publishedAt, "string");

    response = await app.request("/ui/tools/datasets");
    json = await response.json();
    assert.equal(json.ok, true);
    assert.equal(json.data.length, 1);
    assert.equal(json.data[0].title, "Khách SĐT");
    const publishedId = json.data[0].id;

    response = await app.request(`/ui/tools/datasets/${encodeURIComponent(publishedId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Phone Leads Checked" }),
    });
    assert.equal(response.status, 200);
    json = await response.json();
    assert.equal(json.ok, true);
    assert.equal(json.data.id, publishedId);
    assert.equal(json.data.title, "Phone Leads Checked");
    assert.equal(typeof json.data.updatedAt, "string");

    response = await app.request("/ui/tools/datasets");
    json = await response.json();
    assert.equal(json.ok, true);
    assert.equal(json.data[0].title, "Phone Leads Checked");

    response = await app.request(`/ui/tools/datasets/${encodeURIComponent(publishedId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: [{ phone: "0901000001", name: "Lead Checked" }] }),
    });
    assert.equal(response.status, 200);
    json = await response.json();
    assert.equal(json.ok, true);
    assert.equal(json.data.rows[0].name, "Lead Checked");
    assert.equal(json.data.rows[0].phone, "0901000001");

    response = await app.request("/ui/tools/datasets");
    json = await response.json();
    assert.equal(json.ok, true);
    assert.equal(json.data[0].rows[0].name, "Lead Checked");

    response = await app.request(`/ui/tools/datasets/${encodeURIComponent(publishedId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            rows: [
                { phone: "0901000001", name: "Lead Checked" },
                { phone: "0901000002", name: "Lead Two" },
            ],
        }),
    });
    assert.equal(response.status, 200);
    json = await response.json();
    assert.equal(json.ok, true);
    assert.equal(json.data.rows.length, 2);
    assert.equal(json.data.rows[1].phone, "0901000002");

    response = await app.request(`/ui/tools/datasets/${encodeURIComponent(publishedId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: [{ phone: "0901000002", name: "Lead Two" }] }),
    });
    assert.equal(response.status, 200);
    json = await response.json();
    assert.equal(json.ok, true);
    assert.equal(json.data.rows.length, 1);
    assert.equal(json.data.rows[0].phone, "0901000002");

    response = await app.request(`/ui/tools/datasets/${encodeURIComponent(publishedId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            columns: ["phone", "full_name", "note"],
            rows: [{ phone: "0901000002", full_name: "Lead Two", note: "Checked" }],
        }),
    });
    assert.equal(response.status, 200);
    json = await response.json();
    assert.equal(json.ok, true);
    assert.deepEqual(json.data.columns, ["phone", "full_name", "note"]);
    assert.equal(json.data.rows[0].full_name, "Lead Two");
    assert.equal(json.data.rows[0].note, "Checked");

    response = await app.request(`/ui/tools/datasets/${encodeURIComponent(publishedId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ columns: [] }),
    });
    assert.equal(response.status, 400);

    response = await app.request(`/ui/tools/datasets/${encodeURIComponent(publishedId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: [] }),
    });
    assert.equal(response.status, 400);

    response = await app.request(`/ui/tools/datasets/${encodeURIComponent(publishedId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "" }),
    });
    assert.equal(response.status, 400);

    response = await app.request(`/ui/tools/datasets/${encodeURIComponent(publishedId)}`, { method: "DELETE" });
    assert.equal(response.status, 200);
    json = await response.json();
    assert.deepEqual(json, { ok: true, data: { id: publishedId, deleted: true } });

    response = await app.request("/ui/tools/datasets");
    json = await response.json();
    assert.equal(json.ok, true);
    assert.equal(json.data.length, 0);

    response = await app.request(`/ui/tools/datasets/${encodeURIComponent(publishedId)}`, { method: "DELETE" });
    assert.equal(response.status, 404);
    json = await response.json();
    assert.equal(json.ok, false);

    response = await app.request("/ui/tools/datasets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Missing rows", rows: [] }),
    });
    assert.equal(response.status, 400);

    console.log("ui tool dataset route checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
