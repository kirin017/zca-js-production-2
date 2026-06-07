import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";

const requiredFiles = [
    "api/index.js",
    "vercel.json",
    "server/.env.vercel.example",
    "docs/VERCEL_SUPABASE_DEPLOYMENT.md",
    "supabase/README.md",
    "supabase/migrations/202606060001_initial_zca_production.sql",
    "supabase/migrations/202606070002_harden_rls_helpers_and_indexes.sql",
];

for (const file of requiredFiles) {
    assert.equal(existsSync(file), true, `${file} should exist`);
}

const vercel = JSON.parse(readFileSync("vercel.json", "utf-8")) as {
    framework?: string | null;
    buildCommand?: string;
    installCommand?: string;
    functions?: Record<string, unknown>;
    rewrites?: Array<{ source?: string; destination?: string }>;
    env?: Record<string, string>;
};
assert.equal(vercel.framework, null);
assert.equal(vercel.buildCommand, "bun run build && bun run vercel:build-server");
assert.equal(typeof vercel.installCommand, "string");
const apiFunction = vercel.functions?.["api/index.js"] as { includeFiles?: string; excludeFiles?: string } | undefined;
assert.ok(apiFunction, "api/index.js should be configured as a Vercel function");
for (const includedPath of ["server/build/**", "server/node_modules/**", "dist/**"]) {
    assert.ok(apiFunction.includeFiles?.includes(includedPath), `${includedPath} should be included in the Vercel function`);
}
for (const excludedPath of ["server/src/**", "mcp/src/**", "mcp/dist/**"]) {
    assert.ok(apiFunction.excludeFiles?.includes(excludedPath), `${excludedPath} should be excluded from the Vercel function`);
}
assert.deepEqual(vercel.rewrites, [{ source: "/(.*)", destination: "/api" }]);
assert.equal(vercel.env?.ZCA_RUNTIME_MODE, "serverless");
assert.equal(vercel.env?.ZCA_DISABLE_SESSION_RESTORE, "1");

const rootPackage = JSON.parse(readFileSync("package.json", "utf-8")) as { scripts?: Record<string, string> };
assert.equal(
    rootPackage.scripts?.["vercel:build-server"],
    "rimraf server/build && bun build server/src/app.ts --outdir server/build --target node --format esm --packages external",
);

const apiEntry = readFileSync("api/index.js", "utf-8");
assert.match(apiEntry, /server\/build\/app\.js/);

const envExample = readFileSync("server/.env.vercel.example", "utf-8");
for (const key of [
    "SUPABASE_URL",
    "SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "DATABASE_URL",
    "WORKER_BASE_URL",
    "WORKER_SHARED_SECRET",
    "ENCRYPTION_KEY",
]) {
    assert.match(envExample, new RegExp(`^${key}=`, "m"), `${key} should be documented`);
}

const migration = readFileSync("supabase/migrations/202606060001_initial_zca_production.sql", "utf-8");
for (const table of [
    "operator_profiles",
    "zalo_accounts",
    "zalo_credentials",
    "zalo_messages",
    "conversation_events",
    "campaigns",
    "campaign_actions",
    "worker_heartbeats",
    "audit_events",
]) {
    assert.match(migration, new RegExp(`create table if not exists public\\.${table}`), `${table} should be created`);
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security`), `${table} should enable RLS`);
}

const hardeningMigration = readFileSync("supabase/migrations/202606070002_harden_rls_helpers_and_indexes.sql", "utf-8");
for (const expected of [
    "create schema if not exists private",
    "private.current_operator_role",
    "drop function if exists public.current_operator_role",
    "audit_events_actor_user_id_idx",
    "campaign_actions_account_id_idx",
    "zalo_accounts_owner_user_id_idx",
]) {
    assert.match(hardeningMigration, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
}

process.env.ZCA_RUNTIME_MODE = "serverless";
process.env.SUPABASE_URL = "https://example.supabase.co";
process.env.SUPABASE_ANON_KEY = "anon";
process.env.SUPABASE_SERVICE_ROLE_KEY = "service";

const { getReadinessSummary } = await import("../server/src/health.ts");
const { matchStatefulRoute } = await import("../server/src/deployment.ts");

const readiness = getReadinessSummary();
assert.equal(readiness.runtimeMode, "serverless");
assert.equal(readiness.checks.supabase?.ok, true);
assert.equal(readiness.ready, true, JSON.stringify(readiness));

assert.ok(matchStatefulRoute("GET", "/accounts/login/qr"), "QR login should be blocked in serverless mode");
assert.ok(matchStatefulRoute("GET", "/api/demo/listen"), "listener should be blocked in serverless mode");
assert.ok(matchStatefulRoute("POST", "/api/demo/sendMessage"), "Zalo mutations should be blocked in serverless mode");

console.log("vercel + supabase config checks passed");
