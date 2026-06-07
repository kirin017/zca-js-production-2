import { strict as assert } from "node:assert";

const enabled = process.env.RUN_STAGING_INTEGRATION === "1";
const baseUrl = (process.env.STAGING_BASE_URL || "http://127.0.0.1:3324").replace(/\/$/, "");

async function getJson(path: string): Promise<{ status: number; json: unknown }> {
    const response = await fetch(`${baseUrl}${path}`);
    const text = await response.text();
    let json: unknown = null;
    try {
        json = text ? JSON.parse(text) : null;
    } catch {
        json = text;
    }
    return { status: response.status, json };
}

if (!enabled) {
    console.log("staging integration checks skipped; set RUN_STAGING_INTEGRATION=1 to enable");
    process.exit(0);
}

for (const path of ["/healthz", "/readyz", "/accounts", "/phase1/dashboard", "/payos/config"]) {
    const result = await getJson(path);
    assert.ok(result.status >= 200 && result.status < 500, `${path} returned HTTP ${result.status}`);
    console.log(`${path}: HTTP ${result.status}`);
}

console.log(`staging integration checks completed against ${baseUrl}`);
