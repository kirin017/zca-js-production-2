# Frontend Audit

This file satisfies the local frontend audit skill requirement. The detailed redesign audit is in `docs/FRONTEND_REDESIGN_AUDIT.md`.

## Requested Scope

Redesign the existing frontend into a modern, responsive, production-ready product UI while preserving current Zalo account, API tester, listener, Chat AI, MCP, Phase 1, dataset, and history workflows.

## Files Inspected

- `server/src/ui.ts`
- `server/src/index.ts`
- `server/src/routes/*.ts`
- `ui/public/index.html`
- `ui/server.ts`
- `package.json`
- `ui/package.json`
- `server/package.json`
- `.codex/skills/frontend-audit.md`
- `.codex/skills/design-system-builder.md`
- `.codex/skills/responsive-ui.md`

## Current Patterns And Constraints

- Frontend is server-rendered as embedded HTML strings, not a bundled SPA.
- Main `/ui` uses Tailwind CDN plus inline CSS and vanilla JS.
- Compact `ui/` app uses inline CSS variables and vanilla JS.
- Existing business logic is tightly coupled to DOM IDs and inline `onclick` handlers, so redesign should keep IDs and handlers stable.
- Existing generated/dynamic HTML in JS uses many Tailwind class strings; broad visual improvements should be made through CSS overrides and targeted structural classes.

## Primary Workflows Affected

- Login by cookie or QR.
- Select Zalo account.
- Probe/call API methods and inspect responses.
- Connect listener and filter event stream.
- Chat with AI and inspect MCP tool calls/results.
- Manage account data, proxies, bot state, friends, and groups.
- Use Phase 1 growth/CRM workflows.
- Save/export datasets.

## Risks

- Breaking DOM IDs would break existing handlers.
- Over-aggressive class rewrites could break dynamic render functions.
- Credentialed flows cannot be fully exercised without real Zalo credentials.
- The main UI is dense; mobile support should prioritize access and scanability over showing every desktop control at once.

## Implementation Plan

1. Add production design tokens and shared CSS utilities.
2. Upgrade app shell, navigation, responsive panes, cards, inputs, buttons, tables, modals, drawers, empty states, and focus states.
3. Keep DOM IDs and business logic intact.
4. Apply the same product visual language to `ui/public/index.html`.
5. Run lint/build and browser QA at desktop, tablet, and mobile viewports.

## Non-Goals

- Do not run credentialed integration tests.
- Do not replace the monolithic HTML architecture with React/Vue.
- Do not remove API methods, Phase 1 actions, listener behavior, or MCP integrations.

## Simplification Pass Addendum

Date: 2026-05-21

Requested scope: reduce unnecessary, duplicated, unfinished, or low-value product surface area while preserving the core product value.

Files inspected for this pass:

- `server/src/ui.ts`
- `server/src/index.ts`
- `server/src/routes/*.ts`
- `ui/public/index.html`
- `ui/server.ts`
- Existing frontend audit, product UX, redesign, and polish docs.

Findings:

- The primary `/ui` navigation exposed eight peer tabs even though MCP, Data, and History are secondary utilities.
- MCP controls appeared in Chat AI, the tools drawer, Account Manager, and a standalone tab.
- Data export was useful but should be reached from Chat/Phase 1 export flows rather than primary navigation.
- API history belongs to API testing rather than the product-level nav.
- Sidebar proxy setup was expanded by default, making first-run account login feel more technical than necessary.
- Phase 1 mixed operator workflows with advanced admin/integration pages.

Implementation direction:

- Keep API, Chat AI, Listener, Accounts, and Campaigns as primary navigation.
- Hide MCP, Data, and History from primary navigation by default while keeping them reachable from contextual actions and behind the `?advanced=1` or `localStorage.zca_show_advanced_ui=1` advanced flag.
- Collapse proxy controls by default.
- Hide Phase 1 Accounts, CRM Sync, and manual queue-action creation by default.
- Preserve all backend routes, DOM IDs, and business logic.

## Campaign UI Redesign Addendum

Date: 2026-05-21

Requested scope: redesign the Campaign section so it is more modern, clean, responsive, and easy to use while preserving Phase 1 business logic and API behavior.

Files inspected:

- `AGENTS.md`
- `.codex/skills/frontend-audit.md`
- `.codex/skills/design-system-builder.md`
- `.codex/skills/responsive-ui.md`
- `server/src/ui.ts`
- `server/src/routes/zalo-phase1.ts`
- Browser state for `/ui` -> Campaigns at desktop and mobile viewports.

Primary workflows affected:

- Campaign dashboard monitoring.
- Lead import, filtering, and lead table review.
- Group link import, group scoring, group/member filtering, batch friend requests, and batch direct messages.
- Message campaign queue creation, approval, run-next controls, and action queue review.

Risks:

- Phase 1 UI is tightly coupled to DOM IDs and inline handlers.
- Campaign actions can enqueue or run real Zalo mutations.
- Real credentialed flows are not safe to exercise without explicit user direction.

Implementation direction:

- Improve Campaign shell/header, dashboard hierarchy, search/filter ergonomics, table wrappers, result panels, and responsive layout.
- Keep backend routes, request bodies, DOM IDs, and existing action handlers stable.

## Chat Inbox Operations Addendum

Date: 2026-05-26

Current UI problem:

- The `Chat` tab is still structured as an AI assistant panel with a single account selector, MCP controls, message transcript, and composer.
- Task 3 needs the tab to become an operations inbox shell with account/status/type filters, conversation list, listener status area, and an empty conversation workspace before Task 4 wires data fetching.
- Legacy chat helper functions still assume old DOM nodes exist, so simply removing the old panel can make the Chat tab throw immediate console errors.

Affected files:

- `server/src/ui.ts`
- `docs/FRONTEND_AUDIT.md`

Severity:

- High for the Chat workflow because the current structure does not support the planned multi-account inbox.
- Medium implementation risk because the frontend is inline HTML/CSS/JS with DOM IDs referenced by existing helpers.

Proposed fix:

- Replace the visible `panel-chat` markup with the three-region inbox layout from Task 3.
- Add inbox CSS using existing app tokens such as `--app-bg`, `--app-bg-soft`, `--border-soft`, `--text`, `--text-muted`, and `--text-strong`.
- Keep required IDs and handler names stable for Task 4.
- Add small null guards to legacy Chat helper functions so switching to the Chat tab does not crash while behavior wiring is still pending.

Implementation order:

1. Append this audit addendum before changing frontend code.
2. Replace the Chat panel markup with the filter rail, conversation list, and workspace regions.
3. Add the inbox layout, list, message, composer, and responsive CSS.
4. Add compatibility null guards around old Chat helper DOM access.
5. Run lint, ESM build, and static ID checks.

## Campaign Groups UX Redesign Addendum

Date: 2026-05-27

Requested scope: redesign the `Chiến dịch` -> `Nhóm` workspace because the existing group tools were visually crowded and hard to operate.

Findings:

- The group workflow mixed source import, scoring, member scanning, invite/friend/message follow-up, and review tables in one long stack.
- Frequently used setup controls were not visually separated from advanced scoring and follow-up actions.
- Group/member row actions wrapped inconsistently and were hard to scan on tablet/mobile widths.
- Existing invite-group controls and stats need to remain available inside the redesigned Groups workflow.

Implementation direction:

- Keep every existing DOM ID and action handler stable.
- Reframe the Groups tab as a workbench with a hero, progress strip, source/import area, compact workflow rail, collapsed advanced sections, invite dashboard, and review tables.
- Move scoring and follow-up actions into disclosures so the default screen is easier to scan.
- Preserve group invite dashboard, group invite batch form, friend batch form, message batch form, member filters, and CSV/export actions.
- Validate with browser QA at mobile, tablet, and desktop viewports.

## AI Provider Configuration Addendum

Date: 2026-05-28

Requested scope: make the bot default to OpenRouter and add controls for provider selection, API key management, usage, cost, and token tracking.

Findings:

- The standalone `ui/` app and main server chat both expose AI workflows, but provider/model behavior is not configurable from the UI.
- Existing chat metadata shows timing and token totals after each answer, but there is no persistent usage ledger or cost summary.
- API keys must not be embedded in frontend HTML or committed source; management should mask saved keys and allow delete/replace.
- Adding provider controls affects navigation and settings-level workflows, so the change should stay focused and reuse existing card, field, button, and tab patterns.

Implementation direction:

- Add a compact AI settings panel using existing tokens and form components.
- Surface provider, model, OpenRouter routing options, masked key state, local usage totals, and remote OpenRouter key usage where available.
- Keep chat and bot workflows intact while routing model calls through a shared backend provider module.
- Validate responsive layout at mobile, tablet, and desktop widths and record results in `docs/FRONTEND_FINAL_REPORT.md`.

## Chat Inbox Handling And Sync Addendum

Date: 2026-05-28

Requested scope: keep conversations visible after marking them handled, make unhandled conversations visually stand out
with a Messenger-like bold row and red notification badge, and improve recent conversation sync so repeated scans do not
behave like a fresh device every time.

Findings:

- The Chat inbox defaults to the `unhandled` status filter, so marking the selected conversation handled removes it
  from the active list immediately.
- Conversation rows use neutral badges for both handled and unhandled states, so the operator cannot scan urgency as
  quickly as a familiar unread inbox pattern.
- Recent sync currently posts an empty `threadIdLocalMsgId` map on every run. That makes each run look like a fresh
  local device state and can return only the same preload batch instead of progressing through all conversations.

Implementation direction:

- Default the Chat inbox to `all` conversations and keep explicit filters available.
- Render unhandled rows with bold title/preview text plus a red unread-count indicator.
- Build recent sync from the stored latest per-thread message IDs, then loop through Zalo `more` batches while updating
  the local map from returned messages and `clearUnreads`.
- Keep QR relogin bound to the same account ID and UID; document that a QR refresh can still create a new Zalo Web
  device if Zalo rotates the cookie/IMEI pair.

## Stored Account QR Relogin Addendum

Date: 2026-05-28

Requested scope: make QR relogin available when a saved account is no longer active, and preserve IMEI/client per
account so later account switching can reuse the same device identity.

Findings:

- `/accounts` only returned active in-memory sessions, so a saved account disappeared from the sidebar after session
  restore failed.
- Account Manager overview and detail depended on active sessions, which hid the QR relogin action exactly when the
  operator needed it.
- The QR relogin route already had a per-account path, but the UI made it secondary and inaccessible for stored-only
  accounts.
- Once `/accounts` includes stored offline accounts, QR polling must ignore inactive stored records or it can falsely
  finish before the relogin stream creates a real active session.

Implementation direction:

- Merge active sessions and stored credentials in account list APIs without exposing cookies in the list response.
- Let Account Manager render stored-only/offline account detail with saved IMEI, client/User-Agent, proxy, and cookie
  visibility.
- Move the QR relogin action into prominent sidebar and Account Manager controls.
- Disable live-only actions for offline accounts while keeping historical data and QR relogin reachable.
