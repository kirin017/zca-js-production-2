# Chat Inbox Design

Date: 2026-05-26

## Goal

Turn the `Chat` tab into the primary multi-account inbox for operating Zalo conversations.

The new `Chat` tab should let an operator receive, save, review, reply to, and mark conversations as handled across all logged-in accounts from one place. It replaces the current split between `Trợ lý AI`, `Tin nhắn`, and the main realtime use of `Sự kiện`.

## Product Decisions

- Primary mode: unified operations inbox.
- Conversation identity: `account_id + thread_type + thread_id`.
- Account handling: conversations from the same customer on different accounts stay separate.
- Message persistence: all received messages are saved automatically.
- CRM/campaign persistence: important messages can also be saved or synced into campaign/CRM flows.
- Realtime behavior: opening `Chat` opens listener SSE connections for logged-in accounts.
- Workflow status: conversations use `Chưa xử lý` and `Đã xử lý`.
- AI behavior: AI reads the selected conversation and fills the composer with a suggested reply; the user edits and sends manually.

## Existing Context

The repository already has separate pieces that should be reused:

- `server/src/routes/listen.ts` starts listeners and saves listener `message` and `old_messages` events into the message store.
- `server/src/routes/messages.ts` exposes message sync, listing, stats, metadata updates, hide, pin, and notes.
- `server/src/chat.ts` runs AI chat against selected account MCP tools.
- `server/src/ui.ts` currently has separate panels for Chat AI, Messages, and Listener.
- `server/src/store.ts` stores `StoredSyncedMessage`, message sync runs, notifications, and Phase 1 conversation events.

The implementation should add a conversation-level view over stored messages instead of replacing the current message store.

## User Experience

The `Chat` tab has a three-region operations layout:

1. Account/filter rail
   - Shows all logged-in accounts.
   - Shows listener status per account: connecting, online, offline, error.
   - Shows unhandled inbound counts per account.
   - Filters by all accounts or one account.
   - Filters by `Chưa xử lý`, `Đã xử lý`, DM, group, pinned, and search.

2. Conversation list
   - Unified list across accounts.
   - Each row shows account label, thread label or fallback ID, DM/group badge, latest message preview, latest timestamp, and unhandled count.
   - Rows are sorted by latest message time, with pinned conversations above normal conversations.
   - Selecting a row opens its thread.

3. Conversation workspace
   - Shows selected account/thread metadata.
   - Shows message timeline from the stored message data.
   - Supports pin, note/tag, hide message, mark conversation handled/unhandled, and save/sync to campaign/CRM.
   - Includes a text composer for sending a reply through the selected account.
   - Includes an AI suggestion action that fills the composer but never sends automatically.

## Backend Design

Add conversation-focused endpoints under the existing message surface. Use an `inbox` prefix for new collection-level routes so they do not conflict with the existing `/messages/:accountId` route.

- `GET /messages/inbox/conversations`
  - Returns conversation summaries across accounts.
  - Query parameters: `accountId`, `status`, `threadType`, `q`, `pinned`, `limit`, `offset`.

- `GET /messages/:accountId/thread/:threadType/:threadId`
  - Returns messages for one conversation.
  - Supports pagination and hidden-message options.

- `PATCH /messages/:accountId/thread/:threadType/:threadId`
  - Updates conversation metadata such as handled/unhandled, pinned, tags, and note.

- `POST /messages/:accountId/thread/:threadType/:threadId/send`
  - Sends a text message using the account API.
  - Saves the outbound message into `StoredSyncedMessage` after send.

- `GET /api/:accountId/listen`
  - Reuse the existing SSE listener route from `server/src/routes/listen.ts`.
  - The Chat UI opens and owns one SSE connection per logged-in account while the tab is active.
  - Incoming events continue to be saved by the existing listener route before they reach the UI.

- `POST /messages/:accountId/thread/:threadType/:threadId/ai-suggest`
  - Uses recent conversation messages and the selected account context to produce a reply suggestion.
  - Returns text only; the UI fills the composer.

Conversation metadata can be stored in a new store collection, for example `messageThreadStates`, keyed by `account_id + thread_type + thread_id`.

Conversation handled state defaults to unhandled when there is no thread state and at least one visible inbound message exists. After a user marks a conversation handled, any newer inbound message should make the conversation unhandled again.

## Data Model Additions

Add a lightweight thread state type:

```ts
type StoredMessageThreadState = {
    account_id: string;
    thread_id: string;
    thread_type: "user" | "group";
    handled: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
    handled_at?: string;
    handled_by?: string;
    updated_at: string;
};
```

Conversation summaries should be derived from stored messages plus this state:

- latest message
- message count
- unhandled inbound count
- account label
- display thread label when available
- listener/account status when available

## Frontend Design

Update `server/src/ui.ts`:

- Replace the current Chat AI panel with the inbox layout.
- Remove the primary `Tin nhắn` tab from navigation after its core functions exist inside `Chat`.
- Move the main realtime listener status into `Chat`; keep raw event logging hidden behind advanced UI if needed.
- Keep existing account selector behavior but make account management secondary to inbox operations.
- Keep responsive behavior:
  - Desktop: filter rail, conversation list, workspace side by side.
  - Tablet: filter rail compressed, conversation list and workspace remain usable.
  - Mobile: conversation list first, selected conversation opens the workspace as the main view with a back action.

## AI Suggestion Flow

1. User selects a conversation.
2. User clicks `Gợi ý trả lời`.
3. Frontend sends recent messages and selected account/thread context to backend.
4. Backend calls the AI flow with a system instruction to produce a concise Vietnamese reply.
5. Frontend fills the composer with the suggestion.
6. User edits and clicks send.
7. Backend sends via Zalo API and saves outbound message.

AI must not send messages automatically in this MVP.

## Listener Flow

When `Chat` opens:

1. Frontend opens `/api/:accountId/listen` SSE connections for logged-in accounts.
2. Backend retains each listener while the SSE connection is active.
3. Listener events continue saving into `StoredSyncedMessage`.
4. UI refreshes conversation summaries after relevant SSE events and also uses a light polling fallback.

If listener start fails for an account, the UI shows an account-level error and still allows viewing stored messages.

## Error Handling

- No accounts: show empty state with login action.
- Listener failure: show per-account error and retry action.
- Send failure: keep composer content, show error, do not create outbound stored message.
- AI failure: show error and leave composer unchanged.
- Missing thread: show empty conversation state.
- Zalo credential expiry: surface account as offline/needs login.

## Accessibility And Responsive Requirements

- Account filters, conversation rows, tabs, and send actions must be keyboard reachable.
- Buttons must have clear text labels.
- Mobile view must avoid horizontal page overflow at 390px width.
- Conversation list and timeline must scroll independently where appropriate.
- Composer must stay reachable without covering message content.

## Validation Plan

Commands:

- `bun run lint`
- `bun run build:esm`
- `bun run build`

Browser QA:

- `/ui` at 390x844, 768x1024, 1440x900.
- Chat default load with no accounts.
- Chat load with stored messages if local data exists.
- Account filter and handled/unhandled filter.
- Conversation selection.
- Composer error state.
- AI suggestion error and success stub where possible.

Credentialed Zalo send/listener flows should not be run unless credentials are explicitly provided.

## MVP Acceptance Criteria

- `Chat` is the primary inbox tab.
- A unified conversation list appears across logged-in accounts.
- Opening `Chat` attempts to open listener SSE connections for all logged-in accounts.
- Incoming listener messages continue saving automatically.
- Users can filter by account and handled state.
- Users can mark a conversation handled or unhandled.
- Users can view messages in a selected conversation.
- Users can send a text reply from the selected conversation.
- AI suggestion fills the composer and never sends automatically.
- The old primary `Tin nhắn` nav item is removed once equivalent inbox functions exist in `Chat`.
- Frontend final validation is recorded in `docs/FRONTEND_FINAL_REPORT.md`.
