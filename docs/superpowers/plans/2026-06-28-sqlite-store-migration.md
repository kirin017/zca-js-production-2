# SQLite Store Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the server's local operational state from `server/data/store.json` to SQLite while keeping legacy JSON migration and the existing store API.

**Architecture:** Keep the existing `store.ts` public API stable. Add a generic SQLite collection store in `server/src/store-db.ts`, with one row per `StoreData` collection, and make `store.ts` read/write through it. Existing message history remains in `message-db.ts`; legacy `messages`, `messageSyncRuns`, and `messageThreadStates` still migrate into `messages.sqlite`.

**Tech Stack:** Node 22 `node:sqlite`, TypeScript strip-types runtime, existing Hono server store module, script-based verification.

---

### Task 1: Add Failing Migration Check

**Files:**
- Create: `scripts/check-store-sqlite-storage.ts`

- [x] **Step 1: Write the failing check**

```ts
process.env.DATA_DIR = mkdtempSync(join(tmpdir(), "zca-store-sqlite-"));
writeFileSync(join(process.env.DATA_DIR, "store.json"), JSON.stringify(legacyStore, null, 2), "utf-8");
const store = await import("../server/src/store.ts");
assert.equal(store.loadSessions().length, 1);
store.saveSession({ ...legacyStore.sessions[0], displayName: "Updated Account" });
assert.equal(existsSync(join(process.env.DATA_DIR, "store.sqlite")), true);
```

- [x] **Step 2: Run check to verify it fails**

Run: `node --experimental-strip-types scripts/check-store-sqlite-storage.ts`

Expected before implementation: FAIL because `store.sqlite` does not exist and `store.ts` still persists to `store.json`.

### Task 2: Add Generic SQLite Store

**Files:**
- Create: `server/src/store-db.ts`

- [ ] **Step 1: Implement SQLite collection persistence**

Create a `store_collections` table:

```sql
CREATE TABLE IF NOT EXISTS store_collections (
    collection TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
```

Add `readStoreDataFromSqlite`, `writeStoreDataToSqlite`, `getStoreDbPath`, and `closeStoreDb`.

- [ ] **Step 2: Preserve legacy migration**

On first read, if `store_collections` is empty and legacy `store.json` exists, import normalized legacy data into SQLite and set `store_meta.legacy_json_migrated = 1`.

### Task 3: Wire Store API To SQLite

**Files:**
- Modify: `server/src/store.ts`

- [ ] **Step 1: Replace JSON source of truth**

Change `read()` to call `readStoreDataFromSqlite(emptyStoreData(), normalizeStoreData, FILE)`.

- [ ] **Step 2: Replace flush**

Change `flush()` to call `writeStoreDataToSqlite(get())`.

- [ ] **Step 3: Keep method status JSON separate**

Leave `METHOD_STATUS_FILE` on JSON for now because it is not part of `StoreData` and is a small method-status cache.

### Task 4: Verify Focused Behavior

**Files:**
- Modify: `scripts/check-store-sqlite-storage.ts` if additional assertions are needed.

- [ ] **Step 1: Run focused SQLite store check**

Run: `node --experimental-strip-types scripts/check-store-sqlite-storage.ts`

Expected: PASS and prints row counts for `store_collections`.

- [ ] **Step 2: Run message SQLite check**

Run: `node --experimental-strip-types scripts/check-message-sqlite-storage.ts`

Expected: PASS; existing message persistence is still intact.

### Task 5: Update Release Checks

**Files:**
- Modify: `package.json` if needed.

- [ ] **Step 1: Ensure production check no longer fails on Bun's missing `node:sqlite`**

Use Node for checks that import server modules using `node:sqlite`.

- [ ] **Step 2: Run gates**

Run:

```bash
bun run lint
bun run build
node --experimental-strip-types scripts/check-store-sqlite-storage.ts
node --experimental-strip-types scripts/check-message-sqlite-storage.ts
```

Expected: all commands exit 0.
