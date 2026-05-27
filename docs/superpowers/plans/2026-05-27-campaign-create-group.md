# Campaign Create Group Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Campaign UI workflow that creates a Zalo group from selected resolved leads plus manual Zalo user IDs.

**Architecture:** Reuse the existing generic API proxy `POST /api/:accountId/createGroup`; no new backend route or store is needed. Add small client-side helper functions in `server/src/ui.ts` for parsing/deduplicating member IDs, and verify those helpers with a non-credentialed script.

**Tech Stack:** TypeScript, Hono server UI string in `server/src/ui.ts`, Node `--experimental-strip-types` verification scripts, existing Bun lint/build commands.

---

## File Structure

- Create `scripts/check-campaign-create-group.ts`: non-credentialed verification for the new client-side helper behavior by extracting helper functions from `server/src/ui.ts`.
- Modify `server/src/ui.ts`: add the Campaign lead-view card, helper functions, render/update handlers, and proxy call to `createGroup`.
- Modify `docs/FRONTEND_FINAL_REPORT.md`: append the Campaign create-group validation report and screenshots.
- Create `docs/frontend-qa/campaign-create-group-{mobile,tablet,desktop}.png`: Playwright QA screenshots.

## Task 1: Verification Script

**Files:**
- Create: `scripts/check-campaign-create-group.ts`
- Read: `server/src/ui.ts`

- [ ] **Step 1: Write the failing verification script**

Create `scripts/check-campaign-create-group.ts` with assertions that require `parsePhase1CreateGroupManualIds` and
`buildPhase1CreateGroupMembers` to exist in `server/src/ui.ts`.

- [ ] **Step 2: Run script to verify it fails**

Run: `node --experimental-strip-types scripts/check-campaign-create-group.ts`

Expected: fail with a message that `parsePhase1CreateGroupManualIds` is missing.

- [ ] **Step 3: Commit after green**

After Task 2 makes the script pass, commit the script with the UI changes.

## Task 2: Campaign UI And Client Behavior

**Files:**
- Modify: `server/src/ui.ts`
- Test: `scripts/check-campaign-create-group.ts`

- [ ] **Step 1: Add the form card**

In `#phase1-view-leads`, add a `phase1-card` titled `Tạo nhóm Zalo` below the phone import card. Include:

- `#phase1CreateGroupName`
- `#phase1CreateGroupLeadList`
- `#phase1CreateGroupManualIds`
- `#phase1CreateGroupPreview`
- `#phase1CreateGroupResult`
- create button calling `createPhase1ZaloGroup()`

- [ ] **Step 2: Add parsing and member-list helpers**

Add helpers near `phase1ParseLines`:

```js
function parsePhase1CreateGroupManualIds(text) {
  return String(text || '')
    .split(/[\n,;\t ]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildPhase1CreateGroupMembers(selectedIds, manualText) {
  const seen = new Set();
  const members = [];
  [...(Array.isArray(selectedIds) ? selectedIds : []), ...parsePhase1CreateGroupManualIds(manualText)].forEach((id) => {
    const value = String(id || '').trim();
    if (!value || seen.has(value)) return;
    seen.add(value);
    members.push(value);
  });
  return members;
}
```

- [ ] **Step 3: Add render and submit handlers**

Add `renderPhase1CreateGroupLeadPicker`, `getPhase1CreateGroupSelectedLeadIds`,
`updatePhase1CreateGroupPreview`, `setPhase1CreateGroupResult`, and `createPhase1ZaloGroup`. The submit handler uses
the selected Campaign account, validates account/name/members, then calls:

```js
fetch('/api/' + encodeURIComponent(accountId) + '/createGroup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ args: [{ name, members }] }),
});
```

- [ ] **Step 4: Wire rendering**

Call `renderPhase1CreateGroupLeadPicker()` from `renderPhase1Leads()` and after lead refresh/import/convert paths so
the picker reflects current `phase1Data.phoneLeads`.

- [ ] **Step 5: Verify helper script passes**

Run: `node --experimental-strip-types scripts/check-campaign-create-group.ts`

Expected: `campaign create group checks passed`.

- [ ] **Step 6: Commit**

Run:

```bash
git add server/src/ui.ts scripts/check-campaign-create-group.ts
git commit -m "feat: add campaign group creation UI"
```

## Task 3: Frontend QA, Report, And Push

**Files:**
- Modify: `docs/FRONTEND_FINAL_REPORT.md`
- Create: `docs/frontend-qa/campaign-create-group-mobile.png`
- Create: `docs/frontend-qa/campaign-create-group-tablet.png`
- Create: `docs/frontend-qa/campaign-create-group-desktop.png`

- [ ] **Step 1: Run verification commands**

Run:

```bash
node --experimental-strip-types scripts/check-campaign-create-group.ts
bun run lint
bun run build
```

Expected: all pass. Do not run credentialed integration tests.

- [ ] **Step 2: Browser QA**

Open `/ui`, switch to `Chiến dịch`, then `Khách tiềm năng`. Check 390x844, 768x1024, and 1440x900. Confirm the form is
visible, empty state is readable, no page-level horizontal overflow appears, and console has no errors beyond the
pre-existing Tailwind CDN warning.

- [ ] **Step 3: Update final report**

Append a `Campaign Create Group Pass` section to `docs/FRONTEND_FINAL_REPORT.md` with changed files, commands, browser
QA, screenshots, and limitations.

- [ ] **Step 4: Commit and push**

Run:

```bash
git add docs/FRONTEND_FINAL_REPORT.md docs/frontend-qa/campaign-create-group-*.png
git commit -m "docs: record campaign create group validation"
git push
```

Expected: `feat/chat-inbox` updates on `origin`.

## Self Review

- Spec coverage: placement, inputs, behavior, errors, API boundary, testing, frontend QA, and out-of-scope items are
  covered by Tasks 1-3.
- Completeness scan: no unresolved markers remain.
- Type consistency: helper names and element IDs are consistent across tasks.
