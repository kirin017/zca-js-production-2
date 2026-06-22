# UI Next Messages Inbox Design

Date: 2026-06-22

## Summary

Build the first `Tin nhắn` module for `/ui-next` as a three-column operations inbox. The MVP should let an operator
review stored conversations, filter by account/status/type, inspect a thread, mark conversations handled or unhandled,
edit note/tag metadata, and keep a local reply draft. It should not send real Zalo messages, auto-open listeners, or
run background sync automatically in this increment.

## Approved Product Decisions

- Module: `Tin nhắn` in `/ui-next`.
- Scope model: hybrid.
  - Default to the selected account from the global account rail.
  - Provide a `Tất cả` scope for cross-account review.
- Layout: three-column operations inbox.
- Data source: stored messages from existing backend routes.
- Sync model: manual `Đồng bộ gần đây` button.
- Composer model: local draft only; no real send in this increment.
- Implementation approach: create a proper `features/messages` frontend module using existing backend endpoints.

## Goals

- Make `Tin nhắn` useful as a daily review surface before deeper realtime/send work.
- Reuse the existing backend message routes and store behavior.
- Keep the module small enough to verify with focused tests and browser QA.
- Establish frontend boundaries that can support later send, AI suggestion, listener, and queue enhancements.

## Non-Goals

- Do not send real Zalo messages.
- Do not add AI suggestions.
- Do not auto-start listener SSE connections.
- Do not automatically sync when the tab opens.
- Do not batch sync every account in `Tất cả` scope.
- Do not support attachments or media sending.
- Do not persist drafts across browser reloads.
- Do not change backend message route contracts unless a small response-shape tolerance fix is required.

## Existing Backend Contracts

Use the existing message endpoints:

- `GET /messages/inbox/conversations`
  - Query: `accountId`, `status`, `threadType`, `q`, `pinned`, `limit`, `offset`.
- `GET /messages/:accountId/thread/:threadType/:threadId`
  - Loads stored messages for one conversation.
- `PATCH /messages/:accountId/thread/:threadType/:threadId`
  - Updates handled state, pinned state, tags, and note.
- `POST /messages/:accountId/sync/recent`
  - Use `background: true` for manual recent sync.
- `GET /messages/sync/recent/queue`
  - Poll light queue status after manual sync.

The frontend should tolerate missing optional fields in conversation summaries and messages.

## Frontend File Structure

Add a new feature module:

- `ui-next/src/features/messages/messageTypes.ts`
- `ui-next/src/features/messages/messagesApi.ts`
- `ui-next/src/features/messages/messagesApi.test.ts`
- `ui-next/src/features/messages/MessagesPage.tsx`
- `ui-next/src/features/messages/MessagesPage.test.tsx`
- Optional focused components if the page becomes hard to scan:
  - `MessageFilters.tsx`
  - `ConversationList.tsx`
  - `ConversationWorkspace.tsx`
  - `MessageTimeline.tsx`

Update:

- `ui-next/src/app/App.tsx`
  - Render `MessagesPage` when `activeRoute === "messages"`.
- `ui-next/src/styles.css`
  - Add responsive layout styles for the messages module.
- `docs/FRONTEND_AUDIT.md`
  - Add the required frontend audit addendum before coding.
- `docs/FRONTEND_FINAL_REPORT.md`
  - Record final validation after implementation.

## UX Layout

### Left Column: Filters

The left column is the operations control rail for the messages module.

It includes:

- Scope segmented control:
  - `Tài khoản đang chọn`
  - `Tất cả`
- Status filters:
  - `Tất cả`
  - `Chưa xử lý`
  - `Đã xử lý`
- Thread type filters:
  - `DM`
  - `Nhóm`
- Pinned filter:
  - `Ghim`
- Search input.
- `Đồng bộ gần đây` button.
- Sync queue status after a manual sync action.

Default state:

- Scope: selected account.
- Status: `Chưa xử lý` if there are unhandled conversations; otherwise `Tất cả`.
- Thread type: all.
- Pinned: off.

### Middle Column: Conversation List

Each row shows:

- Account badge.
- DM/group badge.
- Thread label when available, otherwise fallback thread id.
- Latest message preview.
- Latest timestamp.
- Unhandled/unread count when present.
- Pinned indicator when present.
- Handled/unhandled visual weight.

Ordering:

- Pinned conversations first.
- Then latest message time descending.

Selecting a row loads its thread in the right column.

### Right Column: Conversation Workspace

The workspace shows:

- Conversation header with account, thread type, thread id/label, and handled state.
- Timeline of stored messages.
- Actions:
  - `Đã xử lý`
  - `Chưa xử lý`
  - note/tag controls
- Local draft composer.

The composer:

- Stores draft text by `accountId:threadType:threadId`.
- Keeps draft text when switching to another conversation and back during the same page session.
- Does not call the send endpoint.
- Shows copy that sending is not enabled in this increment.

## Data Flow

1. `MessagesPage` reads `selectedAccount` from `AccountContext`.
2. If scope is selected account, fetch conversations with `accountId=selectedAccount.accountId`.
3. If scope is `Tất cả`, fetch conversations without `accountId`.
4. Filter controls update the query and refresh the list.
5. Selecting a conversation fetches thread detail.
6. Mark handled/unhandled or update note/tags via `PATCH`.
7. After patch success, refresh the conversation list and keep the selected thread open.
8. Manual sync:
   - Selected-account scope calls `POST /messages/:accountId/sync/recent` with `{ background: true }`.
   - `Tất cả` scope requires choosing or using the currently selected account for sync; it does not batch all accounts.
   - After enqueue, poll `GET /messages/sync/recent/queue` briefly and show queue status.

## Empty, Loading, And Error States

- No account:
  - Show an empty state that points to `/ui` for login or QR refresh.
- No conversations:
  - Show a calm empty state and the manual sync button when an account exists.
- Loading conversations:
  - Show compact loading rows in the list column.
- Conversation list error:
  - Show an inline error panel with retry.
- No selected conversation:
  - Workspace shows a neutral empty state.
- Loading thread:
  - Keep the list visible and show workspace loading.
- Thread error:
  - Workspace shows error and retry.
- Patch error:
  - Keep current workspace state and show error near the action controls.
- Sync enqueue error:
  - Keep filters/list visible and show error near the sync button.

## Responsive Behavior

- Desktop `1440x900`:
  - Three columns: filters, conversation list, workspace.
- Tablet `768x1024`:
  - Filters become compact.
  - Conversation list and workspace remain side by side when space allows; otherwise stack list above workspace.
- Mobile `390x844`:
  - Conversation list is the primary view.
  - Selecting a conversation opens the workspace as the main view.
  - A back action returns to the list.
  - No page-level horizontal overflow.

## Accessibility

- Filters, conversation rows, sync, handled actions, and draft controls are keyboard reachable.
- Conversation rows are semantic buttons.
- Draft textarea has a visible label.
- Status and error text is visible, not icon-only.
- Icons are decorative with `aria-hidden` unless they carry unique meaning.

## Testing Plan

Add focused Vitest coverage:

- `messagesApi` builds the expected query strings and request bodies.
- `MessagesPage` defaults to selected account scope.
- Switching to `Tất cả` removes `accountId` from the conversations query.
- Clicking a conversation loads the thread workspace.
- Mark handled calls `PATCH` and refreshes the list.
- Draft text is preserved when switching away and back to a conversation.
- Manual sync sends `{ background: true }`.
- Empty and error states render without crashing.

Keep existing `accounts` and `campaigns` tests passing.

## Browser QA Plan

Use the main app at `http://localhost:3324/ui-next`.

Viewports:

- Desktop: `1440x900`
- Tablet: `768x1024`
- Mobile: `390x844`

Check:

- `Tin nhắn` route loads.
- Empty state with no conversations.
- Stored-data state if local messages exist.
- Scope switch selected account versus `Tất cả`.
- Conversation selection and workspace.
- Draft persistence within the page session.
- Manual sync enqueue state.
- Console errors are zero.
- No page-level horizontal overflow.

## Acceptance Criteria

- `Tin nhắn` is no longer a placeholder in `/ui-next`.
- The module renders the three-column operations inbox on desktop.
- Default conversation query uses the selected account context.
- Operators can switch to `Tất cả`.
- Operators can filter stored conversations by handled status, thread type, pinned state, and search.
- Operators can open a conversation and inspect stored messages.
- Operators can mark a conversation handled or unhandled.
- Operators can edit note/tag metadata if backend data supports it.
- Operators can write a local draft without sending.
- Operators can manually enqueue recent sync for the selected account.
- Tests, lint, typecheck, build, and browser QA are recorded in `docs/FRONTEND_FINAL_REPORT.md`.
