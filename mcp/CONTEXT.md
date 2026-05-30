# MCP Tool Servers Context

## Purpose

`mcp/` exposes repo capabilities to LLM clients through Model Context Protocol stdio servers.

There are two tool server surfaces:

- `mcp/src/index.ts` - Zalo MCP server with direct SDK tools and server-backed Phase 1 tools.
- `mcp/src/payos.ts` - payOS MCP server backed by `server/src/payos.ts`.

The server UI and bot also connect to these MCP servers through `server/src/chat.ts`.

## Owned Paths

- `mcp/src/index.ts` - tool schemas and call handling for Zalo + Phase 1 tools.
- `mcp/src/payos.ts` - tool schemas and call handling for payOS managed payments.
- `mcp/README.md` - operator setup and tool documentation.
- `mcp/package.json`, `mcp/tsconfig.json` - MCP package build/runtime config.
- `mcp/dist/` - build output; not source of truth.

## Domain Vocabulary

- **MCP server**: Stdio process that lists tools and executes tool calls for an MCP client.
- **direct Zalo tool**: Tool that calls the authenticated SDK `API` in the MCP process.
- **server-backed Phase 1 tool**: Tool that calls the local Hono server's Phase 1 HTTP API.
- **payOS tool**: Tool that calls managed payment helpers from the server context.
- **tool schema**: JSON schema exposed via `ListToolsRequestSchema`.
- **tool result**: Text content, usually JSON stringified, returned to the MCP client.
- **credentials env**: `ZALO_COOKIE`, `ZALO_IMEI`, and `ZALO_USER_AGENT` used for direct Zalo tools.
- **Phase 1 base URL**: `ZCA_PHASE1_BASE_URL`, defaulting to `http://localhost:3324`.

## Tool Groups

`mcp/src/index.ts` exposes:

- `phase1_*` tools for server-backed lead import, group link import/inspect, agent jobs, action queue, dashboard,
  customer stage, and notifications.
- `account_*` tools for account info, settings, avatar, QR, keepalive, language, and profile bio.
- `friend_*` tools for finding users, friends, requests, aliases, blocks, online status, and related groups.
- `group_*` tools for group lists/info/members/history, create, invites, links, membership, admin, settings, and community upgrade.
- `message_*`, `sticker_*`, `conversation_*`, and `autoreply_*` tools for messaging, media, stickers, labels,
  conversation state, recent messages, and sales-support helpers.

`mcp/src/payos.ts` exposes:

- `create_payment_link`
- `get_payment`
- `cancel_payment`
- `list_managed_payments`
- `register_webhook_url`
- `get_payment_service_config`

## Key Flows

### Direct Zalo Mode

If `ZALO_COOKIE`, `ZALO_IMEI`, and `ZALO_USER_AGENT` are present, the MCP server logs into Zalo through the SDK
and direct Zalo tools become available.

### Phase 1 Server-Backed Mode

If credentials are missing, the Zalo MCP server still starts and can expose Phase 1 server-backed tools. These
tools call the Hono server over HTTP and inherit the server's action queue guardrails.

### Server Chat/Bot Integration

`server/src/chat.ts` starts MCP clients for a selected account and for payOS. LLM tool schemas are derived from
MCP `listTools()` responses and passed to the configured LLM provider. Tool results are fed back into the agent loop.

## Invariants

- Tool names are snake_case and grouped by domain prefix.
- Return JSON-serializable data as text content. Keep tool errors explicit.
- Do not read credentials from files inside MCP tools; credentials come from environment variables.
- Direct Zalo tools can mutate Zalo state. Server-backed Phase 1 tools are preferred for campaign mutations because
  they enforce approval, limits, and duplicate-content guardrails.
- `mcp/dist/` is build output. Edit `mcp/src/` and run the MCP build.
- Keep `mcp/README.md` aligned when adding or renaming public tools.
- If a tool calls Phase 1 routes, keep its schema aligned with `server/src/routes/zalo-phase1.ts`.
- If a tool calls payOS helpers, keep its schema aligned with `server/src/payos.ts` and `server/src/routes/payos.ts`.

## Extension Rules

- Add tool schemas in the list handler and execution cases in the call handler together.
- Validate/normalize tool arguments before calling SDK or server helpers.
- Prefer server-backed tools for multi-step operational workflows that need persistence or guardrails.
- Keep direct SDK wrappers thin: translate MCP argument names to SDK method arguments, call the SDK, return the result.
