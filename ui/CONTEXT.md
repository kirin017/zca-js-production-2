# Product Console UI Context

## Purpose

This context covers browser-facing operator and developer workflows. The repo currently has two UI surfaces:

- **Main operations console** at `GET /ui`, implemented as inline HTML/CSS/JS in `server/src/ui.ts`.
- **Standalone compact QR AI console** in `ui/`, served by `ui/server.ts` with static HTML in `ui/public/index.html`.

The UI is for account login, API testing, listener inspection, AI chat with MCP tools, message inbox handling,
account management, Phase 1 campaign operations, payOS visibility, and production-style operator workflows.

## Owned Paths

- `server/src/ui.ts` - main Zalo operations console embedded in the Hono server.
- `ui/server.ts` - standalone Bun server for QR login, listener events, MCP connection, and AI chat.
- `ui/public/index.html` - standalone compact QR AI UI.
- `docs/frontend-qa/` - screenshots/logs from visual QA.
- `docs/FRONTEND_*`, `docs/*_UI_*`, `docs/*_UX_*` - frontend audit/report/plan history.

## Domain Vocabulary

- **operations console**: Main multi-account server UI at `/ui`.
- **compact QR AI console**: Standalone QR-login chat/listener UI served from `ui/`.
- **account sidebar**: Main UI surface for selecting active/stored accounts and proxy context.
- **API tester**: UI flow for selecting an SDK method, editing mock args, calling REST proxy, and reading response/history.
- **Chat AI**: Natural-language assistant that can use account MCP tools and payOS tools.
- **tool call block**: UI rendering of an LLM tool call and result.
- **listener panel**: Realtime Zalo event viewer for message, reaction, typing, undo, friend/group events, seen/delivered events.
- **message inbox**: Operator view of stored messages and conversations, with sync, search, handled state, notes, pins, and AI reply suggestions.
- **Phase 1 panel**: Campaign workflow UI for leads, groups, queue, message campaigns, invites, notifications, and dashboard KPIs.
- **account manager**: UI for account health, snapshots, friends/groups sync, bot control, proxy assignment, and exports.
- **advanced panels**: MCP, data, and history sections that support core workflows but are not always primary navigation.

## Key Flows

### Main Console

`server/src/ui.ts` renders the full console and calls server routes under `/accounts`, `/api`, `/messages`,
`/phase1`, `/ui/mcp`, `/ui/chat`, `/ui/llm`, `/payos`, and `/ui/accounts/manage`.

Primary journeys:

- Log in or QR-refresh a Zalo account.
- Select an account and test SDK methods.
- Connect/listen to realtime Zalo events.
- Connect MCP and chat with AI using Zalo/payOS tools.
- Sync and manage inbox conversations.
- Manage account health, snapshots, proxies, bot state, logs, and exports.
- Run Phase 1 campaign workflows with queue guardrails.

### Standalone Compact Console

`ui/server.ts` directly uses `zca-js`, runs QR login, starts a listener, connects MCP, and streams chat/tool
progress to `ui/public/index.html`. This is not the same app as the main `/ui` console.

## Invariants

- Frontend work must follow the frontend skill order in `AGENTS.md`.
- After frontend changes, update `docs/FRONTEND_FINAL_REPORT.md` with changed files, validation, browser coverage,
  and limitations.
- The main console should call server routes; do not import SDK code into `server/src/ui.ts` client-side snippets.
- The standalone `ui/` console may use `zca-js` from its Bun server because it is its own runtime.
- Preserve account-first workflows. Most operations need a selected/active account.
- Treat mutating Zalo actions as operationally risky. UI copy and placement should make approval/run states clear.
- Keep UI dense but scannable. This product is an operations console, not a marketing page.
- Do not remove backend routes just to simplify UI; hide or de-emphasize advanced surfaces when needed.
- Credentialed behavior cannot be fully verified without real Zalo accounts; document that limitation in reports.

## Extension Rules

- For main console features, add or reuse server endpoints first, then wire UI state to those endpoints.
- Keep frontend state names aligned with server terms: accountId, ownId, threadId, threadType, action queue,
  campaign, phone lead, group candidate, message sync run, thread state.
- Use existing visual QA screenshot conventions under `docs/frontend-qa/`.
- For new Phase 1 UI flows, preserve dry-run/preview paths and do not make outbound execution the default.
- For new Chat AI/tool UI, show tool call progress and failures explicitly; do not hide tool errors behind a generic answer.
