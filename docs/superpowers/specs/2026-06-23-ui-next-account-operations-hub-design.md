# UI Next Account Operations Hub Design

Date: 2026-06-23

## Goal

Migrate the `/ui-next` `Tài khoản` tab from a placeholder into a real Account Operations Hub. This is the first
full-parity track for the remaining `/ui-next` modules, chosen because account state is the foundation for messages,
campaigns, listener events, AI tooling, and API tools.

The hub should let an operator understand which Zalo accounts are usable, which need attention, and which safe actions
are available without returning to the legacy `/ui` for routine account operations.

## Non-Goals

- Do not remove the legacy `/ui` account workflow in this increment.
- Do not automatically start QR login, restore sessions, or call credentialed Zalo APIs when the tab renders.
- Do not run credentialed integration tests.
- Do not migrate `AI`, `Sự kiện`, or `API/Công cụ` in this spec.
- Do not redesign the shared `/ui-next` shell beyond what the account hub requires.

## Product Scope

The new `Tài khoản` tab replaces the placeholder route in `/ui-next` with an operations-focused page:

1. Account summary header:
   - total accounts
   - active accounts
   - offline accounts
   - accounts with stored credentials
   - latest refresh/action status

2. Account list:
   - search by display name, account id, UID, IP, or proxy
   - filters for all, active, offline, stored credentials, and proxy
   - selected account state shared with the global `AccountProvider`

3. Account detail:
   - display name, account id, UID, IP, proxy, login time, active/offline state
   - stored credential metadata when available
   - clear empty state when no account is selected

4. Action panel:
   - refresh account list
   - health/status check when a backend route exists or can be added safely
   - restore/relogin QR entry point, started only by explicit user click
   - remove account with confirmation
   - export/snapshot entry point when supported by backend data
   - fallback link to `/ui` for any action not safely migrated yet

## UX Principles

- Safety before convenience.
- The page may show available actions, but it must not execute risky actions implicitly.
- Active and offline account states must be visually distinct but calm.
- Destructive actions require explicit confirmation in the UI.
- QR/relogin flow lives in a dedicated panel state and is never triggered by merely opening the tab.
- Every action has loading, success, error, and retry states.
- Fallback to `/ui` remains visible for parity gaps.

## Architecture

### Frontend

Add a focused `features/accounts` page:

- `AccountsPage.tsx`
  - owns list filters, selected account detail rendering, action result state, and confirmation state
  - consumes `useAccountContext()` for the account list and selected account
  - refreshes `AccountProvider` after actions that change account state

- `accountOperationsApi.ts`
  - typed wrappers for account actions beyond `GET /accounts`
  - only wraps backend routes that are explicit and testable

- `AccountSummaryCards.tsx`, `AccountListPanel.tsx`, and `AccountDetailPanel.tsx` may be added if the page becomes too
  large. Keep abstractions small and local to the accounts feature.

Wire `App.tsx` so `activeRoute === "accounts"` renders `AccountsPage` instead of the placeholder.

### Backend

Reuse existing account routes first:

- `GET /accounts` remains the source for the account list.
- Existing login, QR, and delete routes in `server/src/routes/accounts.ts` should be wrapped only when the UI needs a
  safer action contract.

Add small backend routes only if required for a typed UI action. New routes must:

- return structured `{ ok, data }` or `{ ok, error }`
- avoid starting QR/login/session restore unless requested by the action route
- be covered by a focused script test when behavior is non-trivial

## Data Flow

Initial load:

1. `AccountProvider` calls `GET /accounts`.
2. `AccountsPage` derives summary counts, filters, and visible rows.
3. Selecting an account updates `AccountProvider`, so the selected account remains shared across `/ui-next`.

Action flow:

1. Operator clicks an explicit action.
2. UI shows confirmation when the action is destructive or credential-related.
3. `accountOperationsApi` calls the typed backend route.
4. Page shows action result.
5. `refreshAccounts()` runs after account-changing actions.

QR/relogin flow:

1. Operator selects a relogin action.
2. Page opens a QR/relogin panel for that account.
3. The panel starts streaming only after confirmation.
4. The page reports scanned, done, expired, declined, and error states.
5. On success, account list refreshes.

## Error Handling

The page must represent these states clearly:

- account list loading
- account list error with retry
- no accounts
- no selected account
- action loading
- action success
- action error
- QR expired
- QR declined
- QR mismatch, when backend reports the logged-in UID does not match the expected account
- remove cancelled by user

Errors should be shown inside the relevant panel, not as blocking browser alerts.

## Safety Rules

- Do not call QR/relogin endpoints on render.
- Do not remove an account without an explicit confirmation state.
- Do not hide the legacy `/ui` fallback until the migrated action has browser QA and tests.
- Do not use live Zalo credentials in automated tests.
- Do not rework unrelated account/session internals while building the page.
- Do not allow account action state from a previous selected account to appear as the current account's result.

## Testing Plan

Frontend unit tests:

- account summary counts
- list filter/search behavior
- selected account detail state
- empty account state
- list error state
- action confirmation state
- action success and error result rendering
- stale action result reset when selected account changes

API wrapper tests:

- typed account operation paths
- request methods and bodies
- API error propagation

Backend route tests:

- add focused script checks only for new backend behavior
- avoid credentialed login or QR scan assertions

Browser QA:

- `390x844` mobile
- `768x1024` tablet
- `1440x900` desktop
- verify no horizontal overflow
- verify no console errors
- verify empty, account-list, selected-detail, confirmation, and action-result states
- use fixture data where possible instead of credentials

## Rollout Plan

1. Build the account page with read-only account list, summary, filters, and detail.
2. Add safe action result infrastructure and confirmation UI.
3. Wire low-risk actions such as refresh and fallback links.
4. Add backend wrappers only for missing account operations that need typed UI contracts.
5. Add QR/relogin panel last, behind an explicit click and confirmation.
6. Update frontend audit/final report and capture Playwright screenshots.

## Open Decisions Resolved

- Scope: migrate the remaining placeholder modules by full parity tracks, starting with `Tài khoản`.
- First module: `Tài khoản`, because other modules depend on account context.
- Approach: Account Operations Hub, not a thin placeholder or bridge-only page.
- Safety posture: no implicit QR/login/restore; destructive and credential-related actions require explicit confirmation.

