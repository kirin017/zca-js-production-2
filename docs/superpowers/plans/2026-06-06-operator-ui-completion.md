# Operator UI Completion Plan

Date: 2026-06-06

Goal: execute the approved UI/UX improvement order for the main operations console at `http://localhost:3324/ui`.

## Scope

- Main app only: `server/src/ui.ts`.
- Do not start or redesign the standalone QR console in `ui/`.
- Preserve DOM IDs, inline handlers, API calls, and business logic.
- Optimize for desktop/tablet operator work.
- Keep mobile usable for emergency checks: no horizontal overflow, reachable tabs/actions, compact message inbox entry.

## Implementation Steps

1. Record the audit/design-system decisions in docs before coding.
2. Add `scripts/qa-operator-ui-readiness.mjs` to measure route health, console errors, tab overflow, and mobile message
   compactness.
3. Run the QA script against the current app and keep the expected mobile-message failure as the red check.
4. Add a final operator CSS layer to `server/src/ui.ts`:
   - normalize command bars and action groups
   - compact `Tin nhắn` mobile filter/listener area
   - tighten `Tin nhắn` desktop grid and selected row states
   - clarify `Chiến dịch` header/nav/control layout
   - improve desktop/tablet workflow wrapping
5. Restart only the main server on port `3324`.
6. Rerun readiness QA plus browser visual checks at desktop, tablet, and mobile.
7. Run available static checks and update `docs/FRONTEND_FINAL_REPORT.md`.

## Acceptance Checks

- `/ui` returns 200 on port `3324`.
- No browser console errors on primary tabs.
- No page-level horizontal overflow at 390x844, 768x1024, or 1440x900.
- Mobile `Tin nhắn` shows the conversation list in the first viewport after filters are compacted.
- Campaign controls wrap cleanly and remain reachable on tablet/mobile.
- Lint/type/build checks are run or documented if blocked by environment.
