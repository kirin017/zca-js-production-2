# Frontend Polish Audit

Date: 2026-05-21

## Scope

Second-pass visual and UX polish for the already-redesigned frontend surfaces:

- Main operations UI in `server/src/ui.ts` at `/ui`.
- Compact QR/chat/listener UI in `ui/public/index.html`.

This pass is intentionally targeted. It preserves existing DOM IDs, inline handlers, API routes, Zalo/MCP logic, and Phase 1 business workflows.

## Current UI Inspected

- Desktop `/ui` at 1440x900.
- Mobile `/ui` at 390x844.
- API default panel.
- Phase 1 dashboard cards.
- Chat AI panel.
- Existing CSS token layer and responsive rules.
- Compact QR UI CSS and layout.

## Strongest Existing Improvements

- The app now has a clear operations-console shell.
- Main nav, sidebar, drawers, modals, cards, and tables share a consistent dark theme.
- Desktop/tablet/mobile no longer show page-level horizontal overflow.
- The UI keeps a practical, dense operations layout.

## Weakest Visual Areas

1. Active navigation is too weak.
   - Browser inspection shows `.app-tabs button` overrides `.tab-active` because of higher selector specificity, leaving active tabs muted and transparent.

2. Mobile first impression is cramped.
   - At 390x844, the header grows to about 105px and the account sidebar consumes about 371px before the main product controls appear.
   - Primary navigation starts too low in the first viewport.

3. Cards still feel flat and internal-tool-like.
   - Dashboard cards have useful spacing but need stronger surface separation, radius, edge highlight, and hover lift.

4. Button hierarchy is underdeveloped.
   - Primary buttons are recognizable, but secondary/toolbar buttons lack enough difference between neutral, selected, and destructive actions.

5. Empty states are more consistent than before but still generic.
   - They need stronger icon/shape treatment, clearer surface depth, and better copy hierarchy without changing generated text.

6. Typography is serviceable but not premium.
   - Titles, metadata, table headers, and monospace blocks need better font weight, line-height, and contrast separation.

7. Compact QR UI is visually aligned but still less premium than the main shell.
   - QR panel, status text, app tabs, event cards, and tool drawer can receive the same higher-grade token treatment.

## UX Risks

- Over-polishing can reduce density in this operational product.
- DOM IDs/classes are used heavily by vanilla JS and must stay stable.
- Real Zalo flows require credentials; visual QA should avoid mutating account or campaign state.
- Tailwind CDN remains a production warning until the frontend architecture changes.

## Implementation Plan

1. Add a second-pass CSS polish layer with higher-specificity selectors.
2. Fix active tab specificity and improve selected/hover states.
3. Tighten mobile header and sidebar proportions.
4. Improve card, table, input, button, empty-state, modal, drawer, and chat surfaces.
5. Add matching compact UI polish.
6. Re-run lint, typecheck/build phases, and browser QA at desktop/tablet/mobile.

## Non-Goals

- No frontend framework migration.
- No new backend endpoints.
- No Zalo credentialed integration tests.
- No removal of existing tabs, actions, or Phase 1 workflows.
