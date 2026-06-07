import { strict as assert } from "node:assert";
import { mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { getJsonFileStatus, readJsonFile, writeJsonFileAtomic } from "../server/src/json-file.ts";

const tempDir = mkdtempSync(join(tmpdir(), "zca-json-file-"));
const file = join(tempDir, "nested", "store.json");

writeJsonFileAtomic(file, { ok: true, count: 2 });

assert.deepEqual(readJsonFile(file, { ok: false, count: 0 }), { ok: true, count: 2 });
assert.equal(getJsonFileStatus(file).ok, true);

writeFileSync(file, "{bad json", "utf-8");

assert.deepEqual(readJsonFile(file, { recovered: true }), { recovered: true });

const backups = readdirSync(join(tempDir, "nested")).filter((name) => name.includes(".corrupt-") && name.endsWith(".bak"));
assert.equal(backups.length, 1, "corrupt JSON should be backed up once");
assert.equal(getJsonFileStatus(file).ok, false, "corrupt file status should be reported");

console.log("json-file atomic checks passed");
