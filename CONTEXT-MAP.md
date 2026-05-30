# Context Map

This repo uses a multi-context layout. Read this file first, then read the `CONTEXT.md` file for the
area you are changing.

## Contexts

| Context | Domain | Read when touching |
| --- | --- | --- |
| Core Zalo SDK | Public `zca-js` library for logging in to Zalo Web, signing/encrypting requests, exposing API methods, and decoding realtime events. | `src/`, root package build, generated API facade, public types, SDK examples/tests. See `src/CONTEXT.md`. |
| Operations Server | Local Hono service that turns the SDK into account/session management, REST proxying, listener SSE, inbox storage, Phase 1 campaign CRM, AI chat, bot runtime, proxy management, and payOS workflows. | `server/src/`, `server/data/`, server routes, JSON store shape, LLM/MCP/payOS integration. See `server/CONTEXT.md`. |
| Product Console UI | Browser console for operators and developers. There are two UI surfaces: the main server-embedded console and the standalone compact QR AI console. | `server/src/ui.ts`, `ui/`, frontend QA docs, UI routes and client-side workflow code. See `ui/CONTEXT.md`. |
| MCP Tool Servers | MCP stdio servers that expose Zalo, Phase 1, and payOS capabilities to LLM clients and the server chat/bot. | `mcp/`, MCP tool schemas, tool naming, server-backed tool calls. See `mcp/CONTEXT.md`. |
| Build And Verification Tooling | Code generation, static route checks, local verification scripts, examples, and credentialed integration experiments. | `scripts/`, `test/`, `examples/`, build config, generated file workflow. See `scripts/CONTEXT.md`. |
| Zalo Group Workflows | Business language and reusable operating docs for Zalo community commerce, group strategy, content nurture, referral, CTV, and point-of-sale growth. | `docs/zalo-group-workflows/`. See `docs/zalo-group-workflows/CONTEXT.md` and `docs/zalo-group-workflows/COMPACTION-CONTEXT.md`. |

## System Relationships

- `src/` is the source of truth for the package API. It must not depend on `server/`, `ui/`, or `mcp/`.
- `server/` runs against the built SDK from `dist/`, so root `bun run build` must happen before using the
  server in a fresh checkout or after SDK changes.
- `mcp/` imports the packaged SDK through `zca-js` and also calls the server-backed Phase 1 HTTP API.
- `server/src/chat.ts` is the bridge between the server UI/bot, MCP sessions, payOS tools, and the LLM provider.
- `server/src/ui.ts` is frontend code stored inside the server context, but product/UI work should also read
  `ui/CONTEXT.md`.
- `ui/` is a standalone Bun QR-login AI console. It is separate from the main server UI at `/ui`.
- `scripts/buildAPI.js` generates `src/apis.ts`; never edit the generated facade by hand.

## Glossary Across Contexts

- **Zalo account**: A personal Zalo Web account authenticated by cookie, IMEI, and user agent.
- **accountId**: Local server identifier for a Zalo account/session. It may equal the Zalo UID, but should be
  treated as a local key.
- **ownId**: The real Zalo UID of the logged-in account.
- **thread**: A Zalo conversation target. Thread type is user/DM or group.
- **listener**: WebSocket-backed realtime event stream from the SDK.
- **SSE**: Server-Sent Events stream used by the server/UI to expose QR login, listener, and chat progress.
- **Phase 1**: The campaign/CRM workflow for growth, lead capture, group scanning, action queue execution,
  inbox handling, and customer stage tracking.
- **action queue**: Stored Phase 1 work items. Outbound mutations must go through approval and guardrails.
- **MCP tool**: A callable operation exposed to LLM clients through the Model Context Protocol.
- **payOS managed payment**: A payOS payment link/QR stored locally and optionally mapped to a Zalo thread for
  bot notifications.

## Read Order By Task

- Adding or changing a Zalo API method: read `src/CONTEXT.md`, then `scripts/CONTEXT.md`.
- Changing login, cookies, proxy handling, request signing, or listeners: read `src/CONTEXT.md`; if server-facing,
  also read `server/CONTEXT.md`.
- Changing account management, REST proxy, inbox sync, bot, LLM, payOS, or Phase 1 routes: read
  `server/CONTEXT.md`.
- Changing main console UI, responsive behavior, frontend polish, or visual QA: read `ui/CONTEXT.md` and the
  frontend skill files required by `AGENTS.md`.
- Changing MCP tool schemas or tool execution: read `mcp/CONTEXT.md`; if the tool calls Phase 1 or payOS,
  also read `server/CONTEXT.md`.
- Changing build, generated files, scripts, examples, or local checks: read `scripts/CONTEXT.md`.

## ADRs

No ADR files exist yet. If an architectural decision becomes important enough to preserve, add it under
`docs/adr/` for cross-context decisions or under the relevant context's `docs/adr/` directory for local decisions.
