# Frontend Redesign Audit

Date: 2026-05-21

## Scope

This redesign covers the browser-facing UI surfaces currently present in the repository:

- `server/src/ui.ts`: primary Hono-served admin/product UI at `/ui`.
- `ui/public/index.html`: compact Bun-served Zalo AI QR login, chat, tools, and listener console.

The implementation should preserve existing Zalo account login, API probing, listener, Chat AI, MCP tools, Phase 1 CRM/growth workflows, dataset export, and history behavior.

## Route Map

Primary server routes inspected:

- `GET /`: API health/help response from `server/src/index.ts`.
- `GET /docs`: Swagger UI.
- `GET /openapi.json`: OpenAPI schema.
- `GET /ui`: embedded frontend from `server/src/ui.ts`.
- `GET /accounts`, `GET /accounts/login/qr`, `GET /accounts/:id/login/qr`: account/session flows.
- `GET /method-status`, `POST /method-status`: API probe status persistence.
- `/proxy/*`, `/proxies/*`: API call and proxy management.
- `/listen/:accountId/listen`: event stream listener.
- `/account-manager/*`: managed account actions, bot controls, exports.
- `/ui/mcp/*`: Zalo and PayOS MCP sessions/tools.
- `/phase1/*`: account, lead, group, queue, CRM, notification, and dataset workflows.

Compact UI routes inspected:

- `GET /` and `GET /index.html`: `ui/public/index.html`.
- `GET /api/status`, `/api/tools`, `/api/qr`, `/api/events`, `POST /api/chat`.

## Main Pages And Screens

Primary `/ui` screens:

- App shell with header, account sidebar, proxy panel, and top tab navigation.
- API tester: method list, status filters, argument editor, response viewer.
- Listener: account selector, event filters, connection status, event log.
- Chat AI: account selector, chat sessions/history, MCP status, streaming answer area, tool panel.
- Account manager: account overview, profile/credentials cards, friend/group lists, proxy changes, bot controls, exports.
- Phase 1: dashboard, accounts, leads, groups, queue, CRM sync, notifications, raw JSON drawer.
- MCP: Zalo per-account MCP and global PayOS MCP.
- Data: saved datasets and CSV preview/export.
- History: prior API calls.
- Login modal with cookie and QR login modes.

Compact `ui/public/index.html` screens:

- QR login screen.
- Chat AI tab.
- Listener events tab.
- MCP tools drawer.

## Current Styling System

- `server/src/ui.ts` uses Tailwind CDN classes plus a small inline `<style>` block.
- `ui/public/index.html` uses a full inline CSS system with CSS custom properties and vanilla JavaScript.
- No component framework, bundler, CSS modules, or shadcn/ui.
- Reusable patterns exist as class groups (`phase1-card`, `phase1-field`, `phase1-btn`, `tools-panel`, chat bubbles) but are incomplete and inconsistent.

## UI/UX Problems

- The primary UI feels like a dense internal debug tool rather than a production operations console.
- Header has weak product identity and no clear mobile action.
- Top tab navigation overflows on small screens and has low hierarchy.
- Sidebar is fixed-width and not mobile-friendly.
- Many controls use raw Tailwind class strings with inconsistent padding, radius, and border colors.
- Empty states are mostly terse text lines and do not guide the next action.
- Destructive actions are present but visually inconsistent.
- Tables are dense and functional, but lack consistent wrappers and mobile overflow affordances.
- Chat and listener screens lack strong page framing and clear status/primary-action hierarchy.
- Modal/drawer styling is inconsistent with page surfaces.
- The compact UI uses a different visual language from the main `/ui` app.

## Responsiveness Problems

- Main shell assumes desktop width: fixed sidebar plus wide top tabs.
- Top tabs do not wrap or scroll intentionally.
- API tester has a fixed `340px` left pane and side-by-side layout that can crush content on tablets/mobile.
- Data tab uses a fixed `360px` dataset column.
- Toolbars with many controls depend on wrapping but do not have consistent mobile spacing.
- Login modal width is fixed at `500px`, with limited mobile constraints.
- Compact UI uses `height: 100vh` and fixed header/tab/input regions; mobile browser chrome can cause clipping.

## Accessibility Problems

- Several clickable `div` elements act as tabs/cards without button semantics.
- Focus states are mostly limited to form fields; buttons and tab controls lack consistent visible focus.
- Icon-only or emoji-heavy actions lack consistent accessible labels.
- Contrast is generally acceptable in dark mode, but muted gray on dark backgrounds can be weak.
- Some controls are too small for touch (`text-xs`, narrow padding).
- Motion is not reduced for users who prefer reduced motion.

## Loading, Error, And Empty State Gaps

- QR and chat streaming have loading states, but the main UI lacks a general skeleton/state pattern.
- API response error state is raw text and not visually framed.
- Account, dataset, history, tools, event, and Phase 1 empty states are inconsistent.
- Chat empty state does not suggest examples or next actions.
- Network/API failures are often shown through `alert()` or plain text.

## Reuse Opportunities

- Existing card, field, button, badge, table, drawer, tools panel, chat bubble, and status bar patterns should be normalized through CSS classes rather than a framework migration.
- `phase1-card`, `phase1-field`, and `phase1-btn` can become the baseline system for app cards, inputs, and buttons.
- Empty-state, status-chip, top-tab, sidebar, modal, and responsive-pane classes should be shared across both frontend surfaces where practical.

## Replace Or Rework

- Replace the default-looking header/sidebar/tab treatment with a production app shell.
- Rework tab navigation into horizontally scrollable responsive navigation.
- Rework fixed desktop panes into responsive split views.
- Replace one-line empty states with reusable empty-state panels.
- Normalize button/focus/hover styles.
- Retheme compact UI to match the main app.

## Highest Redesign Priority

1. `/ui` app shell, navigation, sidebar, and responsive layout.
2. API tester and response viewer because this is the default high-traffic workflow.
3. Chat AI and MCP tools because they are primary activation paths.
4. Account manager and Phase 1 operations because they contain high-risk operational actions.
5. Compact QR console for consistency and mobile polish.

## Non-Goals

- No backend rewrites.
- No removal of existing tabs, endpoints, or Zalo/MCP integrations.
- No new frontend framework or build pipeline.
- No credentialed Zalo integration testing.
