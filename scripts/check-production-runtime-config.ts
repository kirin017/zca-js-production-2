import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";

function readJson(path: string): Record<string, unknown> {
    return JSON.parse(readFileSync(path, "utf-8")) as Record<string, unknown>;
}

const requiredFiles = [
    "Dockerfile",
    "docker-compose.production.yml",
    "server/.env.production.example",
    "docs/PRODUCTION_RUNBOOK.md",
    "scripts/check-staging-integrations.ts",
];

for (const file of requiredFiles) {
    assert.equal(existsSync(file), true, `${file} should exist`);
}

const rootPackage = readJson("package.json");
const rootScripts = rootPackage.scripts as Record<string, string>;
assert.equal(typeof rootScripts["production:check"], "string");
assert.equal(typeof rootScripts["staging:check"], "string");

const serverPackage = readJson("server/package.json");
const serverScripts = serverPackage.scripts as Record<string, string>;
assert.equal(typeof serverScripts["start:prod"], "string");

const compose = readFileSync("docker-compose.production.yml", "utf-8");
assert.match(compose, /healthcheck:/);
assert.match(compose, /\/readyz/);

const dockerfile = readFileSync("Dockerfile", "utf-8");
assert.match(dockerfile, /bun run build/);
assert.match(dockerfile, /\/readyz/);

console.log("production runtime config checks passed");
