# Campaign Create Group Scanned Members Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add scanned group members as a selectable source for Campaign group creation.

**Architecture:** Keep the existing create-group proxy and result handling. Extend the existing Campaign create-group
client helpers and UI picker to merge selected leads, selected scanned members, and manual IDs.

**Tech Stack:** TypeScript source files, inline dashboard HTML/JS in `server/src/ui.ts`, Node verification script,
Playwright QA, Bun lint/build.

---

## Tasks

- [ ] Update `scripts/check-campaign-create-group.ts` first so it fails until scanned-member helpers exist.
- [ ] Add `getPhase1CreateGroupScannedMemberIds` and change `buildPhase1CreateGroupMembers` to accept lead IDs,
  scanned member IDs, and manual text.
- [ ] Add `#phase1CreateGroupMemberList` to the Campaign create-group card.
- [ ] Render scanned group member rows from `phase1Data.groupMembers`, preserving selection across refreshes.
- [ ] Update preview and submit handlers to include selected scanned members.
- [ ] Run `node --experimental-strip-types scripts/check-campaign-create-group.ts`, `bun run lint`, and `bun run build`.
- [ ] Run Playwright QA for `/ui` -> `Chiến dịch` -> `Khách tiềm năng` at 390x844, 768x1024, and 1440x900.
- [ ] Update `docs/FRONTEND_FINAL_REPORT.md`, commit, and push.

## Self Review

- Spec coverage: data source, UI placement, merge behavior, empty state, tests, and QA are covered.
- Completeness scan: no unresolved markers remain.
- Type consistency: helper names and DOM IDs match the intended implementation.
