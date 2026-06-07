# Production Readiness 3-6 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement production-readiness items 3 through 6: safer JSON persistence, deploy/runtime scaffolding, observability/audit logging, and staging integration checks.

**Architecture:** Keep the current Hono/Node server architecture and avoid a database migration in this pass. Harden the current JSON-file storage with atomic writes and corrupt-file backups, add health/readiness/audit modules with narrow interfaces, and provide deploy/staging artifacts that can be verified without real Zalo credentials.

**Tech Stack:** Node.js, Bun, TypeScript strip-types runtime, Hono, Docker/Compose config, JSON-lines audit logs.

---

## File Structure

- Create `server/src/json-file.ts`: shared JSON file helper for atomic writes, corrupt backups, and file status checks.
- Modify `server/src/store.ts`: use shared helper for `store.json` and `method-status.json`.
- Modify `server/src/llm.ts`: use shared helper for `llm-config.json` and `llm-usage.json`.
- Create `server/src/audit.ts`: JSON-lines audit writer and status helper.
- Create `server/src/health.ts`: liveness/readiness summaries for data directory, store files, audit file, and active sessions.
- Modify `server/src/index.ts`: add audit middleware and `/healthz` plus `/readyz`.
- Create `scripts/check-json-file-atomic.ts`: regression check for atomic writes and corrupt backup behavior.
- Create `scripts/check-production-observability.ts`: regression check for health and audit modules.
- Create `scripts/check-production-runtime-config.ts`: static check for production runtime and staging artifacts.
- Create `scripts/check-staging-integrations.ts`: explicit gated staging smoke test harness.
- Modify `package.json` and `server/package.json`: add production-readiness scripts.
- Create `Dockerfile`, `docker-compose.production.yml`, `server/.env.production.example`, and `docs/PRODUCTION_RUNBOOK.md`.

## Task 1: Storage Safety

**Files:**

- Create: `server/src/json-file.ts`
- Modify: `server/src/store.ts`
- Modify: `server/src/llm.ts`
- Test: `scripts/check-json-file-atomic.ts`

- [ ] **Step 1: Write failing JSON helper check**

Create `scripts/check-json-file-atomic.ts` that imports `writeJsonFileAtomic`, `readJsonFile`, and `getJsonFileStatus`, writes to a nested temp directory, verifies parsed content, writes corrupt JSON manually, verifies fallback value, and verifies a `.corrupt-*.bak` file exists.

- [ ] **Step 2: Run red check**

Run: `bun run scripts/check-json-file-atomic.ts`

Expected: fail because `server/src/json-file.ts` does not exist yet.

- [ ] **Step 3: Implement shared JSON helper**

Add `readJsonFile`, `writeJsonFileAtomic`, and `getJsonFileStatus`. `writeJsonFileAtomic` writes to a temp file in the same directory and renames it over the target. `readJsonFile` backs up corrupt JSON to a timestamped `.corrupt-*.bak` file and returns fallback.

- [ ] **Step 4: Wire current storage modules**

Update `server/src/store.ts` and `server/src/llm.ts` to use the shared helper for JSON reads/writes.

- [ ] **Step 5: Run green check**

Run: `bun run scripts/check-json-file-atomic.ts`

Expected: pass.

## Task 2: Observability And Audit

**Files:**

- Create: `server/src/audit.ts`
- Create: `server/src/health.ts`
- Modify: `server/src/index.ts`
- Test: `scripts/check-production-observability.ts`

- [ ] **Step 1: Write failing observability check**

Create `scripts/check-production-observability.ts` that uses a temp `DATA_DIR`, records one audit event, checks the JSON-lines file, and asserts readiness reports a writable data directory and `ready: true`.

- [ ] **Step 2: Run red check**

Run: `bun run scripts/check-production-observability.ts`

Expected: fail because `server/src/audit.ts` and `server/src/health.ts` do not exist yet.

- [ ] **Step 3: Implement audit module**

Add `recordAudit`, `getAuditStatus`, and path helpers. Do not persist request bodies or secrets. Include request id, method, path, status, duration, account id if detectable, and timestamp.

- [ ] **Step 4: Implement health module**

Add `getHealthSummary` and `getReadinessSummary`. Readiness checks data dir writability and JSON file health.

- [ ] **Step 5: Wire server routes and middleware**

Add `/healthz`, `/readyz`, request id header, and audit logging for mutation methods.

- [ ] **Step 6: Run green check**

Run: `bun run scripts/check-production-observability.ts`

Expected: pass.

## Task 3: Runtime And Deploy Scaffolding

**Files:**

- Create: `Dockerfile`
- Create: `docker-compose.production.yml`
- Create: `server/.env.production.example`
- Modify: `package.json`
- Modify: `server/package.json`
- Test: `scripts/check-production-runtime-config.ts`

- [ ] **Step 1: Write failing runtime config check**

Create `scripts/check-production-runtime-config.ts` that asserts the deploy files exist and package scripts expose production checks.

- [ ] **Step 2: Run red check**

Run: `bun run scripts/check-production-runtime-config.ts`

Expected: fail because deploy artifacts/scripts do not exist yet.

- [ ] **Step 3: Add runtime scripts and deploy files**

Add root scripts for production readiness checks, server package scripts for production start, a Dockerfile that builds the root library before starting the server, and compose config with a healthcheck against `/readyz`.

- [ ] **Step 4: Run green check**

Run: `bun run scripts/check-production-runtime-config.ts`

Expected: pass.

## Task 4: Staging Integration Harness

**Files:**

- Create: `scripts/check-staging-integrations.ts`
- Create: `docs/PRODUCTION_RUNBOOK.md`

- [ ] **Step 1: Add gated staging script**

Create a staging script that exits as skipped unless `RUN_STAGING_INTEGRATION=1`. When enabled, it checks `/healthz`, `/readyz`, `/accounts`, `/phase1/dashboard`, and payOS config/status routes against `STAGING_BASE_URL`.

- [ ] **Step 2: Add runbook**

Document deployment, environment variables, data backup, health checks, staging smoke tests, rollback, and remaining hardening work.

- [ ] **Step 3: Verify static and skipped modes**

Run: `bun run scripts/check-staging-integrations.ts`

Expected: skipped with exit 0 when `RUN_STAGING_INTEGRATION` is not set.

## Acceptance Checks

- `bun run scripts/check-json-file-atomic.ts` passes.
- `bun run scripts/check-production-observability.ts` passes.
- `bun run scripts/check-production-runtime-config.ts` passes.
- `bun run scripts/check-staging-integrations.ts` skips cleanly without credentials.
- `bun run lint` passes.
- `bun run build:esm` passes.
- `bun run build` passes.
- Main server still starts on `http://localhost:3324/ui`.
