# Repository Cleanup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the repository easier to scan by separating current docs/source files from legacy reports, QA screenshots, local imports, generated images, and runtime logs.

**Architecture:** This cleanup is intentionally non-destructive: old material is archived or moved to ignored local artifact folders instead of deleted. Current production/frontend documents remain discoverable from `docs/README.md`, while legacy evidence moves under `docs/archive/` or `artifacts/local/`.

**Tech Stack:** PowerShell file moves, Markdown documentation, `.gitignore`, existing Bun/Node validation commands.

---

## File Structure

- Create `docs/README.md` as the main documentation index.
- Create `docs/archive/README.md` to explain archive policy and retained legacy material.
- Create `docs/frontend-qa/README.md` to mark the folder as current QA evidence only.
- Create `artifacts/README.md` to explain local ignored artifacts.
- Create `outputs/README.md` to explain generated output policy.
- Modify `.gitignore` to keep future root screenshots, source spreadsheets, CSVs, backups, and local artifacts out of normal Git status.
- Move legacy root docs from `docs/*.md` into `docs/archive/legacy-reports/`.
- Move old `docs/frontend-qa/*` evidence into `docs/archive/frontend-qa-legacy/`, keeping only `operator-ui-completion-*` screenshots and `operator-ui-readiness-report.json` in the active QA folder.
- Move tracked legacy source spreadsheets into `docs/archive/source-data/legacy-group-imports/`.
- Move top-level meta-harness run folders from `plans/` into `docs/archive/meta-harness-runs/`.
- Move untracked root screenshots, local content drafts, ad hoc CSV/JSON imports, and stale logs into `artifacts/local/`.

### Task 1: Documentation Index And Policy

**Files:**
- Create: `docs/README.md`
- Create: `docs/archive/README.md`
- Create: `docs/frontend-qa/README.md`
- Create: `artifacts/README.md`
- Create: `outputs/README.md`

- [ ] **Step 1: Add the documentation map**

Create `docs/README.md` with current docs, archive docs, domain docs, agent docs, QA evidence, and superpowers plans.

- [ ] **Step 2: Add archive policy**

Create `docs/archive/README.md` explaining that archived files are retained for history but are not the current source of truth.

- [ ] **Step 3: Add QA evidence policy**

Create `docs/frontend-qa/README.md` explaining that only latest active QA artifacts should remain in this folder.

- [ ] **Step 4: Add artifact policy**

Create `artifacts/README.md` and `outputs/README.md` so generated/local material has an obvious home.

### Task 2: Move Legacy Material

**Files:**
- Move: `docs/CAMPAIGN_UI_AUDIT.md` -> `docs/archive/legacy-reports/CAMPAIGN_UI_AUDIT.md`
- Move: `docs/CAMPAIGN_UI_REPORT.md` -> `docs/archive/legacy-reports/CAMPAIGN_UI_REPORT.md`
- Move: `docs/FEATURE_SIMPLIFICATION_AUDIT.md` -> `docs/archive/legacy-reports/FEATURE_SIMPLIFICATION_AUDIT.md`
- Move: `docs/FEATURE_SIMPLIFICATION_REPORT.md` -> `docs/archive/legacy-reports/FEATURE_SIMPLIFICATION_REPORT.md`
- Move: `docs/FRONTEND_POLISH_AUDIT.md` -> `docs/archive/legacy-reports/FRONTEND_POLISH_AUDIT.md`
- Move: `docs/FRONTEND_POLISH_REPORT.md` -> `docs/archive/legacy-reports/FRONTEND_POLISH_REPORT.md`
- Move: `docs/FRONTEND_PRODUCT_UX_PLAN.md` -> `docs/archive/legacy-reports/FRONTEND_PRODUCT_UX_PLAN.md`
- Move: `docs/FRONTEND_REDESIGN_AUDIT.md` -> `docs/archive/legacy-reports/FRONTEND_REDESIGN_AUDIT.md`
- Move: `docs/FRONTEND_REDESIGN_REPORT.md` -> `docs/archive/legacy-reports/FRONTEND_REDESIGN_REPORT.md`
- Move: `docs/FRONTEND_REDESIGN_TASKS.md` -> `docs/archive/legacy-reports/FRONTEND_REDESIGN_TASKS.md`
- Move: `docs/MESSAGE_SYNC_REPORT.md` -> `docs/archive/legacy-reports/MESSAGE_SYNC_REPORT.md`
- Move: `docs/MVP_SCOPE_REFOCUS.md` -> `docs/archive/legacy-reports/MVP_SCOPE_REFOCUS.md`
- Move: `docs/UX_SIMPLIFICATION_PLAN.md` -> `docs/archive/legacy-reports/UX_SIMPLIFICATION_PLAN.md`
- Move: old `docs/frontend-qa/*` -> `docs/archive/frontend-qa-legacy/`
- Move: top-level `plans/*` -> `docs/archive/meta-harness-runs/`
- Move: tracked root spreadsheets -> `docs/archive/source-data/legacy-group-imports/`
- Move: untracked root local artifacts -> `artifacts/local/`

- [ ] **Step 1: Create destination folders**

Run PowerShell commands that create all destination folders before moving files.

- [ ] **Step 2: Move legacy docs**

Move only the known old report files listed above, leaving active docs in place.

- [ ] **Step 3: Move old QA evidence**

Move every file in `docs/frontend-qa/` except `operator-ui-completion-*`, `operator-ui-readiness-report.json`, and the new `README.md`.

- [ ] **Step 4: Move source data and local clutter**

Move tracked legacy spreadsheets to archive and untracked local screenshots/imports/logs to `artifacts/local/`.

### Task 3: Guardrails And Validation

**Files:**
- Modify: `.gitignore`
- Modify: `docs/FRONTEND_AUDIT.md`
- Modify: `docs/FRONTEND_FINAL_REPORT.md`

- [ ] **Step 1: Add future clutter ignores**

Add root-only ignore rules for ad hoc screenshots, source spreadsheets, CSV backups, and `artifacts/local/`.

- [ ] **Step 2: Update current docs with archive notes**

Add short notes to current frontend docs so old report/evidence paths are no longer mistaken for current source of truth.

- [ ] **Step 3: Validate**

Run:

```bash
git diff --check
bun run lint
```

Expected: commands pass, with at most existing line-ending warnings from previously edited files.
