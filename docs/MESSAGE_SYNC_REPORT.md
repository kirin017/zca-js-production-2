# Message Sync And Management Report

Date: 2026-05-21

## Product Scope

Added account-scoped message synchronization and message management for the existing ZCA web console.

Core flow:

- Select an active Zalo account.
- Sync historical group messages for that account.
- Persist live and `old_messages` listener events for both DM and group messages.
- View messages by account.
- Search, filter, pin, note, and hide stored messages.
- Track sync runs, counts, duplicate messages, partial failures, and errors.

## Backend Changes

- Added persistent message storage to `server/src/store.ts`.
- Added sync run history and message stats helpers.
- Added stable message deduplication by account, thread, and message identifiers.
- Added account-scoped message APIs in `server/src/routes/messages.ts`.
- Added message normalization helpers in `server/src/messages.ts`.
- Extended listener ingestion in `server/src/routes/listen.ts` so incoming `message` and `old_messages` events are saved.
- Mounted the new router at `/messages`.

## Frontend Changes

- Added a primary `Tin nhắn` tab in `server/src/ui.ts`.
- Added account selector, sync controls, search/filter controls, stats cards, message list, and sync history panel.
- Added empty, loading, and error states for the message workflow.
- Added responsive layout checks for desktop and mobile.

## API Endpoints

- `GET /messages/:accountId`
- `GET /messages/:accountId/stats`
- `GET /messages/:accountId/sync-runs`
- `POST /messages/:accountId/sync`
- `PATCH /messages/:accountId/:messageId`
- `DELETE /messages/:accountId/:messageId`

## Deduplication

Messages use a SHA-256 key built from:

- `account_id`
- `thread_type`
- `thread_id`
- `msgId`, `cliMsgId`, `realMsgId`, or `actionId`

If no stable Zalo message id is present, the fallback key uses sender, target, timestamp, message type, and content.

Repeated syncs update existing records instead of appending duplicate rows. User management fields such as `hidden`,
`pinned`, `tags`, and `note` are preserved across sync refreshes.

## Known Limitations

- The current SDK exposes historical sync for group chat via `getGroupChatHistory`.
- Historical DM fetch is not exposed as a direct API in this repository. DM messages are persisted when the listener
  receives `message` or `old_messages`.
- Storage remains JSON-file backed. Per-account message retention is capped to keep the local store bounded.
- Real credentialed Zalo sync was not executed in this environment.

## Validation

- `npm run lint`: passed.
- `npm run build:esm`: passed.
- `npm run build`: failed because `bun` is not installed.
- Manual equivalent build passed:
  - `node scripts/buildAPI.js`
  - `npx rimraf dist`
  - `npm run build:esm`
  - `npm run build:cjs`
- Server restarted successfully at `http://localhost:3330/ui`.
- Playwright checked the new `Tin nhắn` tab at 1440x900 and 390x844.
- Console result: no errors; one existing Tailwind CDN warning remains.
- Screenshots:
  - `docs/frontend-qa/message-management-desktop.png`
  - `docs/frontend-qa/message-management-mobile.png`
  - `docs/frontend-qa/message-management-console.log`
