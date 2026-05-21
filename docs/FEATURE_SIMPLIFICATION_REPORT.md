# Feature Simplification Report

Date: 2026-05-21

## Features Kept

- Account login, account list, and account selection.
- API tester with method search, status filters, args editor, response viewer, and probe flow.
- Listener event monitor.
- Chat AI with Zalo MCP status/connect, tools drawer, session history, and dataset export flow.
- Account manager with sync, health, proxy assignment, bot controls, friends/groups, and export actions.
- Phase 1 campaign workflows for dashboard, leads, groups, and queue.
- Backend/API routes for MCP, Data, History, PayOS, Phase 1, and account management.

## Features Simplified

- Primary navigation now shows five core product areas: API, Chat AI, Listener, Accounts, Campaigns.
- Sidebar proxy setup starts collapsed instead of occupying the first-run view.
- Chat toolbar now emphasizes New chat, History, Datasets, and Tools.
- Phase 1 visible subtabs now focus on Dashboard, Leads, Groups, and Queue.

## Features Merged

- MCP is treated as part of Chat AI and the tools drawer instead of a primary product tab.
- API History is reachable from the API response toolbar instead of primary navigation.
- Datasets are reachable from Chat AI/export flows instead of primary navigation.

## Features Hidden

- Primary MCP tab.
- Primary Data tab.
- Primary History tab.
- Phase 1 Accounts subtab.
- Phase 1 CRM Sync subtab.
- Manual Phase 1 create-action card.
- Active-chat delete button in the main chat toolbar.

These are hidden by default, not deleted. Advanced UI can be exposed with `?advanced=1` or `localStorage.zca_show_advanced_ui = "1"`.

## Features Removed

No backend routes, API integrations, or core frontend panels were removed. This pass intentionally reduced primary UI exposure rather than deleting functionality.

## Navigation Changes

Before:

- API
- Listener
- Chat AI
- Account manager
- Phase 1
- MCP
- Data
- History

After:

- API
- Chat AI
- Listener
- Accounts
- Campaigns

Secondary access:

- API -> History.
- Chat AI -> History, Datasets, Tools.
- Advanced flag -> MCP, Data, History, Phase 1 Accounts, Phase 1 CRM Sync.

## UX Improvements

- Faster first impression with fewer top-level choices.
- Less duplicate MCP/account/data surface area.
- Campaign area feels more operator-focused and less like an admin/debug console.
- Proxy setup no longer distracts from the Add account journey.
- Riskier manual queue controls are no longer presented as default workflow actions.
- Mobile nav has fewer competing items and no page-level horizontal overflow in QA.

## Files Changed

- `server/src/ui.ts`
- `docs/FEATURE_SIMPLIFICATION_AUDIT.md`
- `docs/MVP_SCOPE_REFOCUS.md`
- `docs/UX_SIMPLIFICATION_PLAN.md`
- `docs/FEATURE_SIMPLIFICATION_REPORT.md`
- `docs/FRONTEND_AUDIT.md`
- `docs/FRONTEND_FINAL_REPORT.md`
- `docs/frontend-qa/feature-simplification-*.png`
- `src/apis.ts` regenerated during manual build validation.

## Risks

- Existing power users may expect MCP, Data, History, Phase 1 Accounts, or CRM Sync in primary navigation.
- Hidden advanced surfaces are still present in the DOM and backend; this is intentional for safe rollback.
- Real Zalo login/listener/mutation flows require credentials and were not exercised.

## Known Limitations

- The app still uses Tailwind CDN in `server/src/ui.ts`; the browser reports the existing production warning.
- `npm run build` cannot complete in this environment because Bun is unavailable and the `prebuild` script invokes `bun`.
- Compact `ui/public/index.html` was not changed in this pass because it is already a narrow QR/chat/listener surface and does not expose the same duplicated product navigation.

## Commands Run

- `npm run lint` - passed.
- `npm run build:esm` - passed.
- `npm run build` - failed at `prebuild` because `bun` is not installed.
- `node scripts/buildAPI.js; npx rimraf dist; npm run build:esm; npm run build:cjs` - passed.

## Browser QA

Server:

- Started `server/src/index.ts` at `http://localhost:3330/ui`.
- Stopped the server after QA.

Playwright coverage:

- Desktop 1440x900.
- Tablet 768x1024.
- Mobile 390x844.

Checked:

- Default `/ui` primary nav shows only API, Chat AI, Listener, Accounts, Campaigns.
- Advanced nav items are hidden by default.
- `?advanced=1` reveals MCP, Data, and History.
- Proxy panel is collapsed by default.
- API, Chat AI, Listener, Accounts, and Campaigns primary tabs load without broken panels.
- Phase 1 visible subtabs are Dashboard, Leads, Groups, Queue.
- No page-level horizontal overflow at checked viewports.
- Browser console: 0 errors, 1 known Tailwind CDN warning.

Screenshots:

- `docs/frontend-qa/feature-simplification-main-desktop.png`
- `docs/frontend-qa/feature-simplification-main-tablet.png`
- `docs/frontend-qa/feature-simplification-main-mobile.png`
- `docs/frontend-qa/feature-simplification-chat-mobile.png`
- `docs/frontend-qa/feature-simplification-campaigns-mobile.png`
