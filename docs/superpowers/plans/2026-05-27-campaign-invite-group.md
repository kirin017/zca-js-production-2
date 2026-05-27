# Campaign Invite Group Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a controlled Campaign workflow for inviting users into an existing Zalo group.

**Architecture:** Add one Phase 1 batch route that creates approved `invite_group` queue actions and supports dry-run
preview. Add one Campaign Groups UI card that calls the route, reusing existing account selectors, group member data,
buttons, result panels, and action queue execution.

**Tech Stack:** Hono route in `server/src/routes/zalo-phase1.ts`, inline dashboard UI in `server/src/ui.ts`, Node
verification script, Playwright QA, Bun lint/build.

---

## File Structure

- Create `scripts/check-campaign-group-invite.ts`: non-credentialed verification for UID parsing/merging and static route checks.
- Modify `server/src/routes/zalo-phase1.ts`: add `/group-invites/batch` and quota-error stop matching.
- Modify `server/src/ui.ts`: add Campaign Groups card, helper functions, shortcut prefill buttons, and result renderer.
- Modify `docs/FRONTEND_FINAL_REPORT.md`: append QA report and screenshots.

## Tasks

- [ ] Write `scripts/check-campaign-group-invite.ts` first and verify it fails because invite helpers and route are missing.
- [ ] Add helper functions in `server/src/ui.ts`: `parsePhase1InviteManualUids` and `buildPhase1InviteGroupUids`.
- [ ] Add `POST /phase1/group-invites/batch` in `server/src/routes/zalo-phase1.ts`.
- [ ] Add `quota` to quota/rate stop regex in action execution loops.
- [ ] Add `Mời vào nhóm hiện có` card in `Chiến dịch` -> `Nhóm`.
- [ ] Add `dryRunPhase1GroupInviteBatch`, `runPhase1GroupInviteBatch`, `buildPhase1GroupInviteBody`, and shortcut prefill functions.
- [ ] Run `node --experimental-strip-types scripts/check-campaign-group-invite.ts`.
- [ ] Run `bun run lint`, `bun run build:esm`, and `bun run build`.
- [ ] Run Playwright QA for `/ui` -> `Chiến dịch` -> `Nhóm` at 390x844, 768x1024, and 1440x900.
- [ ] Update `docs/FRONTEND_FINAL_REPORT.md`, commit, and push.

## Self Review

- Spec coverage: placement, inputs, dry-run, run, quota handling, UI behavior, errors, testing, and out-of-scope items are covered.
- Completeness scan: no unresolved markers remain.
- Type consistency: route path, helper names, and DOM IDs match the intended implementation.
