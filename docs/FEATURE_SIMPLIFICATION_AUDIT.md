# Feature Simplification Audit

Date: 2026-05-21

## Product Purpose

The app is a Zalo operations console for `zca-js`. It helps a technical operator connect Zalo accounts, call Zalo API methods, listen to account events, use AI with MCP tools, manage account/session data, and run Phase 1 CRM/growth workflows such as lead import, group discovery, queued friend requests, and queued messages.

The repository is still a library first, with a local/admin web UI layered on top. The frontend should therefore feel like a focused operations tool, not a showcase of every backend endpoint.

## Target Users

- Developers validating and debugging `zca-js` methods.
- Operators managing one or more Zalo accounts.
- Growth/CRM operators importing leads, scanning groups, and running queued outreach.
- Technical admins configuring MCP, proxy, bot, and export utilities.

## Core User Journeys

1. Connect a Zalo account with cookie credentials or QR login.
2. Select an account and call a Zalo API method.
3. Monitor live Zalo events through the listener.
4. Ask Chat AI to use Zalo MCP tools for account operations.
5. Manage account health, friends, groups, proxy, bot status, and exports.
6. Run Phase 1 campaign workflows: import leads/groups, review queue state, run safe actions, and export useful datasets.

## Current Routes And Pages

Primary server routes:

- `GET /`: API help/health JSON.
- `GET /docs`: Swagger UI.
- `GET /openapi.json`: OpenAPI schema.
- `GET /ui`: main operations console from `server/src/ui.ts`.
- `/accounts`: account list, login, QR login, delete account.
- `/proxies`: proxy list, add proxy, delete proxy.
- `/api/{accountId}/{method}`: Zalo API proxy.
- `/api/{accountId}/listen`: listener SSE.
- `/method-status`: API probe status persistence.
- `/ui/accounts/manage`: account manager summary/detail/sync/export/bot/proxy actions.
- `/ui/mcp/*`: Zalo and PayOS MCP status, connect, disconnect, tools.
- `/ui/chat`: Chat AI streaming route.
- `/phase1/*`: Phase 1 accounts, profile sets, phone leads, group candidates, group members, message campaigns, action queue, CRM sync, notifications, dashboard.
- `/payos/*`: PayOS config, payments, webhook, return/cancel routes.

Secondary compact UI:

- `ui/public/index.html`: QR login, Chat AI, listener event log, MCP tools drawer.
- `ui/server.ts`: compact Bun server routes `/api/status`, `/api/tools`, `/api/qr`, `/api/events`, `/api/chat`.

Main `/ui` frontend pages/panels:

- API tester.
- Listener.
- Chat AI.
- Account manager.
- Phase 1 dashboard/accounts/leads/groups/queue/CRM.
- MCP sessions.
- Data.
- History.
- Login modal.
- Tools drawer.
- Phase 1 raw JSON drawer.

## Major Features

- Multi-account session list.
- Cookie login and QR login.
- Proxy management and per-account proxy assignment.
- API method browser, status filters, mock args, request sender, response viewer.
- API probe-all flow for no-arg methods.
- API request history.
- Live Zalo listener with event filters.
- Chat AI with streamed responses and MCP tool calls.
- Chat sessions/history per account.
- MCP tool drawer.
- Standalone MCP sessions page for Zalo and PayOS.
- Saved dataset view and CSV export.
- Account manager overview, sync status, friends/groups lists, bot controls, exports.
- Phase 1 dashboard.
- Phase 1 account/profile-set management.
- Phase 1 phone lead import/resolve/convert.
- Phase 1 group link import/inspect/member conversion.
- Phase 1 group scoring.
- Phase 1 batch friend requests.
- Phase 1 batch direct messages.
- Phase 1 message campaign queue.
- Phase 1 action queue.
- Phase 1 manual action creation.
- Phase 1 CRM sync, manual webhook save, stage update, notifications.
- Compact QR/AI/listener UI.

## Essential Features

- Account login and account selection.
- API tester and response viewer.
- Listener.
- Chat AI with Zalo MCP connect and tools drawer.
- Account manager for account health, sync, export, proxy, and bot controls.
- Phase 1 dashboard, leads, groups, and queue.
- CSV export for datasets produced by Chat AI or Phase 1.

## Nice-To-Have Features

- API probe-all.
- Chat session history.
- Saved Data panel.
- API History panel.
- MCP sessions page.
- Phase 1 notifications list.
- PayOS MCP status/connect controls.
- Compact standalone UI.

## Unnecessary Right Now

- Standalone primary MCP tab. Chat AI already exposes the active Zalo MCP status and tools drawer.
- Primary Data tab. Data is a secondary export/preview utility, not a main workflow.
- Primary History tab. API history supports API testing but does not need top-level navigation.
- Sidebar proxy editor expanded by default. Proxy setup is admin configuration, not the first task.
- Phase 1 Accounts subpage in the primary Phase 1 nav. It duplicates account-management concerns.
- Phase 1 CRM Sync subpage in the primary Phase 1 nav. It is an integration/admin workflow, not a campaign operator's default task.
- Manual Phase 1 raw action creation in the visible queue flow. It is powerful but debug/admin oriented.

## Duplicated Features

- MCP configuration appears in Chat AI, the tools drawer, account manager cards, and a standalone MCP page.
- Account status appears in the sidebar, account manager overview, Phase 1 accounts, and MCP account cards.
- Dataset export appears in Chat AI tool results, Data tab, and Phase 1 CSV actions.
- History exists as a full tab even though it belongs to API testing.
- Proxy creation appears in the sidebar and account manager proxy panel.

## Unfinished Or Broken Features

- Some advanced Phase 1 areas depend heavily on local JSON stores and environment configuration; without data they read like unfinished admin/debug screens.
- Compact UI needs the Bun server/API routes; viewed statically it shows the expected QR API failure.
- `npm run build` cannot run in this environment because the package `prebuild` script calls `bun`, which is unavailable here.
- Real Zalo QR, listener, and mutation flows require credentials and cannot be fully validated here.

## Complexity Without Enough User Value

- Eight primary tabs make the product feel scattered.
- Standalone MCP/Data/History pages increase navigation cost while serving secondary support tasks.
- Phase 1 exposes low-level internals beside operator workflows.
- Proxy controls are visible before the user even chooses or creates an account.
- Destructive chat deletion is too prominent in the main chat toolbar.

## Recommended Remove/Hide/Merge/Simplify Decisions

Remove from primary navigation:

- MCP.
- Data.
- History.

Hide behind advanced UI:

- Standalone MCP sessions page.
- Phase 1 Accounts.
- Phase 1 CRM Sync.
- Manual Phase 1 action creation.
- Sidebar proxy editor body by default.

Merge:

- MCP access into Chat AI controls and tools drawer.
- API history into the API page as a secondary utility entry.
- Dataset access into Chat/Phase 1 export flows as a secondary utility entry.

Simplify:

- Primary navigation to five product areas: API, Chat AI, Listener, Accounts, Campaigns.
- Phase 1 navigation to Dashboard, Leads, Groups, Queue.
- Chat toolbar to New chat, History, Datasets, Tools; leave delete inside the history panel.
- Account/proxy setup so proxy controls start collapsed.
