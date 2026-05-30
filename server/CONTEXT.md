# Operations Server Context

## Purpose

`server/` is a local operations service around the SDK. It manages multiple Zalo accounts, persists local state,
exposes REST/SSE routes, powers the main browser console, runs AI/MCP workflows, tracks inbox data, manages
Phase 1 campaign CRM operations, and integrates payOS payments.

This context is product/runtime code, not the public SDK.

## Owned Paths

- `server/src/index.ts` - Hono app, route mounting, OpenAPI/docs, UI/chat/MCP/LLM routes, session restoration.
- `server/src/sessions.ts` - in-memory sessions, persisted login handling, proxy-aware SDK options.
- `server/src/store.ts` - JSON-file persistence and domain record types.
- `server/src/routes/*.ts` - account, proxy, REST proxy, listener, messages, account manager, payOS, Phase 1 routes.
- `server/src/messages.ts` - normalize raw SDK/listener messages into stored inbox messages.
- `server/src/listener-manager.ts` - listener lease counting so multiple SSE consumers share one SDK listener.
- `server/src/chat.ts` - MCP clients, payOS MCP bridge, LLM agent loop, reply suggestion.
- `server/src/bot.ts` and `server/src/zalo-bot.ts` - Zalo bot runtimes.
- `server/src/llm.ts` - LLM provider config, calls, usage accounting.
- `server/src/payos.ts`, `server/src/payment-notifier.ts` - payOS payment lifecycle and Zalo notifications.
- `server/src/research-sheets.ts` - optional Google Sheets research inbox capture.
- `server/data/` - local JSON-backed runtime data; not source code.

## Domain Vocabulary

- **accountId**: Local key used in routes and store records for a Zalo account.
- **active session**: In-memory `SessionEntry` containing an SDK `API` instance.
- **stored session**: Persisted credentials in `server/data/store.json`; may be inactive until restored or QR-refreshed.
- **account snapshot**: Stored profile/friends/groups/status summary used by UI, inbox enrichment, and exports.
- **proxy**: Optional HTTP(S) proxy assigned to a session. SDK options use `node-fetch` plus `HttpsProxyAgent`.
- **listener lease**: Reference count for consumers using one account listener. Last release stops the SDK listener.
- **method status**: Local map of API method readiness/status labels for the API tester.
- **MCP session**: Stdio MCP client connected for one Zalo account or for global payOS tools.
- **LLM config**: Runtime provider/model/key/routing configuration stored outside source.
- **message inbox**: Stored Zalo message records with search, thread state, hidden/pinned/tags/note fields.
- **sync run**: Stored result of a message synchronization attempt.
- **thread state**: Operator-managed handled/pinned/tags/note state for a conversation.
- **Phase 1**: Campaign/CRM workflow for growth, groups, leads, queue execution, inbox, notifications, and funnel stages.
- **Zalo account role**: Phase 1 role: `scan`, `friend`, `invite`, `group_care`, `inbox_sale`, or `cskh`.
- **Zalo account status**: Phase 1 risk state: `warming`, `active`, `limited`, `reported`, or `locked`.
- **customer stage**: Funnel state such as `new_lead`, `engaged`, `sales_ready`, `ordered`, `paid`, `cskh`, `repeat`, `lost`, or `opt_out`.
- **action queue item**: Phase 1 work item with `type`, target, payload, status, guardrails, result, and audit fields.
- **outbound action**: Mutating Zalo action such as sending messages, friend requests, group invites, joins, posts, or profile updates.
- **agent job**: Persisted Phase 1 work unit for LLM/Codex/Claude workers to claim and complete bounded tasks such as
  source discovery, candidate scoring, content generation, queue building, approved queue running, or campaign audit.
- **managed payment**: payOS payment record persisted locally and optionally mapped to a Zalo thread.

## Key Flows

### Server Boot

`server/src/index.ts` restores proxies and stored sessions. Each stored session is retried through the built SDK
from `../../dist/index.js`. Failed sessions remain stored so operators can retry or QR-refresh them later.

### Account Login

`/accounts/login` logs in with cookie credentials. `/accounts/login/qr` streams QR login events over SSE.
Successful login creates an active session, persists credentials, records IP/proxy/display name, and seeds an
account snapshot.

### Generic API Proxy

`POST /api/:accountId/:method` validates the method against `API_CATEGORIES`, finds the active SDK session,
normalizes body arguments, calls the SDK method, and returns `{ ok, data }` or `{ ok, error }`.

### Listener SSE

`GET /api/:accountId/listen` attaches handlers to SDK listener events, retains a listener lease, streams events
over SSE, persists incoming `message` / `old_messages` into the inbox, and records Phase 1 conversation events
and new-inbox notifications.

### Message Inbox

`server/src/messages.ts` normalizes raw SDK/listener payloads into `StoredSyncedMessage`. Group history sync uses
`api.getGroupChatHistory`. Historical DM fetch is not exposed by the SDK; DM records arrive through listener
events and `old_messages`.

### Phase 1 Campaign CRM

Phase 1 routes import phone leads and group links, inspect groups, scan members, enrich genders, build message
campaigns, batch friend requests/group invites/messages, and execute action queue items. Outbound actions must
pass account status, approval, daily limits, duplicate content checks, and delay/rate guardrails.
Agent jobs coordinate multi-agent work around these operations, but they do not bypass the action queue.

### AI, Bot, MCP, And payOS

`server/src/chat.ts` connects Zalo MCP per account and a global payOS MCP, then runs an LLM tool loop for UI chat
and reply suggestions. `server/src/bot.ts` runs account-scoped bot listeners with thread/user memory, research
capture, payment tools, logs, and optional Zalo replies. payOS routes create/refresh/cancel managed payments and
webhooks can notify mapped Zalo threads.

## Invariants

- The server imports the built SDK from `dist/`. Build root SDK before relying on server runtime after SDK changes.
- The store is JSON-file backed. Update `StoreData`, `emptyStoreData`, and `normalizeStoreData` together when
  adding persisted collections.
- Use `DATA_DIR` in tests/scripts to isolate store state.
- Preserve user-managed inbox fields (`hidden`, `pinned`, `tags`, `note`) when upserting refreshed messages.
- Do not bypass Phase 1 guardrails for outbound actions. Approval, active account status, daily limits, duplicate
  content checks, and stale-running recovery are part of production behavior.
- Do not expose cookies, secret keys, or full internal contexts in new UI/API surfaces unless the endpoint is
  explicitly for credential backup/debugging.
- A listener is account-global. Use `retainListener`/`releaseListener` for new consumers rather than starting
  another listener directly.
- Do not run credentialed Zalo integration tests unless the user explicitly provides credentials and asks.

## Extension Rules

- Add new server routes under `server/src/routes/` and mount them in `server/src/index.ts`.
- Add new persistent records in `server/src/store.ts` with load/save helpers and normalization defaults.
- Add UI-facing routes using `{ ok: true, data }` / `{ ok: false, error }` response shapes for consistency.
- When adding Phase 1 action types, update store union types, route validation, queue creation, execution logic,
  daily limits, dashboard/stats if relevant, and MCP server-backed tool schemas if exposed to agents.
- When adding LLM or MCP capabilities, keep tool results JSON-serializable and account-scoped unless explicitly global.
