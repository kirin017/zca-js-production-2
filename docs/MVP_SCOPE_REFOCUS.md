# MVP Scope Refocus

Date: 2026-05-21

## Keep

Account login and account selection

- Why: Every meaningful workflow needs a Zalo account.
- User impact: Clear starting point.
- Product impact: Preserves the core operations-console value.
- Technical impact: No backend change.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

API tester

- Why: This is the strongest developer workflow and matches the library purpose.
- User impact: Users can quickly validate methods.
- Product impact: Keeps the console useful even without Phase 1 data.
- Technical impact: No backend change.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

Listener

- Why: Event monitoring is a core Zalo automation need.
- User impact: Operators can verify real-time behavior.
- Product impact: Keeps observability in the MVP.
- Technical impact: No backend change.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

Chat AI with Zalo MCP tools

- Why: This is the high-leverage assisted workflow.
- User impact: Users can ask for Zalo tasks in natural language.
- Product impact: Differentiates the console from a raw API tester.
- Technical impact: Keep existing `/ui/chat` and MCP routes.
- Risk: Medium because MCP availability depends on account/session state.
- Files likely affected: `server/src/ui.ts`.

Account manager

- Why: Operators need account health, sync, bot, proxy assignment, and exports.
- User impact: Reduces need to leave the console.
- Product impact: Supports production operations.
- Technical impact: No backend change.
- Risk: Medium because actions can mutate account-related data.
- Files likely affected: `server/src/ui.ts`.

Phase 1 dashboard, leads, groups, and queue

- Why: These form the campaign operator path.
- User impact: Users can import, review, queue, and run work.
- Product impact: Keeps campaign automation visible.
- Technical impact: No backend change.
- Risk: Medium because Phase 1 actions can enqueue or run mutations.
- Files likely affected: `server/src/ui.ts`.

## Simplify

Primary navigation

- Why: Eight tabs dilute the product.
- User impact: Faster orientation and fewer wrong turns.
- Product impact: The app feels more focused.
- Technical impact: Hide secondary tabs from primary nav, keep panels and functions.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

Chat toolbar

- Why: Too many peer actions make the main send flow feel secondary.
- User impact: Primary task remains asking AI; history/tools stay available.
- Product impact: Better activation path.
- Technical impact: Move destructive delete out of the visible toolbar.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

Proxy controls

- Why: Proxy setup is admin configuration, not first-run core UI.
- User impact: Less sidebar clutter.
- Product impact: Cleaner account-first journey.
- Technical impact: Start collapsed; keep all proxy code.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

Phase 1 nav

- Why: Phase 1 exposes admin/integration pages alongside operator workflows.
- User impact: Users see the workflow they actually run.
- Product impact: Campaign area feels less experimental.
- Technical impact: Hide advanced subtabs by default.
- Risk: Medium if a current operator relies on CRM/account subtabs from primary nav.
- Files likely affected: `server/src/ui.ts`.

## Merge

MCP into Chat AI

- Why: MCP exists to power Chat AI and tools.
- User impact: Users manage tools where they use tools.
- Product impact: Removes duplicate mental model.
- Technical impact: Hide standalone MCP tab from primary nav; keep page for advanced access.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

API History into API page

- Why: History is only useful while testing API calls.
- User impact: History remains discoverable from API context.
- Product impact: Reduces top-level navigation.
- Technical impact: Add a secondary History button in API response header; hide top tab.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

Data into export flows

- Why: Data is a result of Chat/Phase 1 exports, not a destination.
- User impact: Datasets remain available when relevant.
- Product impact: Removes utility-only top tab.
- Technical impact: Add secondary Datasets action in Chat; keep Data panel.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

## Hide

Standalone MCP tab

- Why: Duplicated with Chat AI MCP status/tools.
- User impact: Less navigation noise.
- Product impact: Simpler MVP.
- Technical impact: Add an advanced/hidden nav class.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

Standalone Data tab

- Why: Secondary utility.
- User impact: Still reachable from Chat/export actions.
- Product impact: Cleaner main product.
- Technical impact: Hide primary nav only.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

Standalone History tab

- Why: Supports only API testing.
- User impact: Still reachable from API page.
- Product impact: Cleaner main product.
- Technical impact: Hide primary nav only.
- Risk: Low.
- Files likely affected: `server/src/ui.ts`.

Phase 1 Accounts and CRM Sync

- Why: Advanced admin/integration surfaces.
- User impact: Campaign operators see fewer irrelevant screens.
- Product impact: Phase 1 feels more complete.
- Technical impact: Hide subtabs by default; keep sections/functions.
- Risk: Medium.
- Files likely affected: `server/src/ui.ts`.

Manual Phase 1 action creation

- Why: Debug/admin power tool that can confuse MVP users.
- User impact: Fewer risky manual controls.
- Product impact: Stronger production posture.
- Technical impact: Hide the card; backend and functions remain.
- Risk: Medium for admin users.
- Files likely affected: `server/src/ui.ts`.

## Remove

No backend/API features should be deleted in this pass.

- Why: Many routes are useful for automation or future advanced UI.
- User impact: No core capability loss.
- Product impact: Reduces visible scope without reducing platform capability.
- Technical impact: CSS/HTML/JS-only frontend simplification.
- Risk: Low.
- Files likely affected: none for backend removal.
