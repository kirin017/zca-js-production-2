# UI Next Zalo Message Box Design

Date: 2026-06-27

## Summary

Redesign `/ui-next` -> `Tin nhắn` into a Zalo-like message box focused on direct conversation handling instead of an
operations dashboard. The main experience should be a two-pane chat app: a unified conversation list on the left and a
live chat thread on the right. Operators can send real messages immediately from the composer, attach files/images, and
receive realtime updates from every online account.

Existing backend capabilities should be reused: stored conversation summaries, thread loading, text/file send, AI
suggestions, draft storage, message sync, listener SSE, CRM save, handled state, notes/tags, hidden messages, and raw
diagnostics. The redesign changes the primary UX and frontend boundaries; it should avoid changing message route
contracts unless a small tolerance fix is needed.

## Approved Product Decisions

- Primary layout: **Pure Zalo Chat Box**.
- Primary module: `/ui-next` -> `Tin nhắn`.
- Send behavior: pressing `Gửi` or `Enter` sends immediately through the existing Zalo message route.
- Realtime behavior: opening `Tin nhắn` automatically opens listener SSE connections for every online account.
- Existing operations features remain available, but move out of the main canvas into a tools drawer or compact menu.
- The message box is multi-account by default: conversations remain keyed by `account_id + thread_type + thread_id`.

## Design Intent

- Purpose: give operators a fast, familiar Zalo-style workspace for reading and replying to conversations.
- Tone: industrial-utilitarian chat app; dense, calm, and operational, but visually closer to Zalo than to a dashboard.
- Constraints: React/Vite frontend, existing `/messages` and `/api/:accountId/listen` backend routes, responsive desktop
  and mobile, real sends must target the exact selected account/thread.
- Memorable detail: the active conversation feels like a real chat room, with left/right bubbles, sticky composer, live
  account status, and minimal operational chrome.

## Goals

- Replace the current three-column card-heavy `Tin nhắn` screen with a Zalo-like chat box.
- Let operators browse all stored conversations across active accounts from one list.
- Automatically start realtime listeners for all active accounts while the tab is open.
- Render message timelines as chat bubbles with text and attachments.
- Send text and attachments immediately from the composer.
- Keep send errors recoverable by preserving the composer content.
- Preserve access to AI suggestion, CRM save, handled/unhandled, sync, note/tag, and diagnostics without making them the
  main visual surface.
- Make the layout usable at 1440x900, 768x1024, and 390x844 without page-level horizontal overflow.

## Non-Goals

- Do not build a new backend message store.
- Do not merge conversations from different accounts into one thread.
- Do not send campaign/bulk messages from the chat box.
- Do not auto-approve or run Phase 1 queue actions.
- Do not implement end-to-end encryption, read receipts, or typing indicators beyond what the listener already exposes.
- Do not require a confirmation modal before sending.
- Do not remove advanced diagnostics; move them to secondary UI.
- Do not run credentialed integration tests unless explicitly requested with usable credentials.

## Current Context

Relevant existing backend:

- `server/src/routes/messages.ts`
  - `GET /messages/inbox/conversations`
  - `GET /messages/:accountId/thread/:threadType/:threadId`
  - `POST /messages/:accountId/thread/:threadType/:threadId/send`
  - `PATCH /messages/:accountId/thread/:threadType/:threadId`
  - `POST /messages/:accountId/thread/:threadType/:threadId/ai-suggest`
  - message draft, sync, stats, raw message update, and media routes.
- `server/src/routes/listen.ts`
  - `GET /api/:accountId/listen`
  - listener events save inbound messages into the store before forwarding SSE payloads.

Relevant existing frontend:

- `ui-next/src/features/messages/MessagesPage.tsx`
  - currently handles inbox, thread timeline, draft composer, send, AI, CRM, sync, diagnostics, and runtime state in one
    large component.
- `ui-next/src/features/messages/DraftComposerPanel.tsx`
  - currently provides template/draft/AI/send UI with a send confirmation step.
- `ui-next/src/features/messages/messagesApi.ts`
  - already wraps the required message, send, sync, AI, CRM, and thread APIs.
- `ui-next/src/styles.css`
  - contains scoped message layout and attachment styles that can be reused or replaced.

## Proposed Frontend Structure

Split the current large messages module into focused components:

- `ZaloMessageBoxPage`
  - owns route orchestration, selected conversation, conversation filters, listener status, and high-level error state.
- `ConversationList`
  - renders account scope, search/filter controls, and conversation rows.
  - shows avatar/fallback initials, thread title, account badge, latest preview, timestamp, unread/unhandled indicators,
    pin marker, and active state.
- `ChatThreadPane`
  - renders the chat header, scrollable timeline, empty/loading/error states, composer, and tools drawer trigger.
- `ChatBubble`
  - renders inbound/outbound bubbles, sender labels for group messages, timestamps, hidden state, and attachment blocks.
- `ChatComposer`
  - text input, attachment picker, attachment preview, send button, and keyboard behavior.
  - `Enter` sends when there is content or an attachment; `Shift+Enter` inserts a newline.
- `ChatToolsDrawer`
  - secondary tools: AI suggestion, save CRM, handled/unhandled, sync recent, note/tag, pin, hide selected message, and
    diagnostics entry points.
- `RealtimeAccountStatus`
  - compact account listener status shown above or inside the list rail.
- `useMessageListeners`
  - opens and closes EventSource connections for active accounts, exposes per-account status, and notifies the page when
    conversation data should refresh.

The implementation may keep names close to local conventions, but the boundaries above should be preserved so
`MessagesPage.tsx` no longer owns every behavior directly.

## Layout

Desktop `1440x900`:

- App shell remains unchanged.
- `Tin nhắn` content uses a full-height message box inside the module area.
- Left pane:
  - fixed responsive width around 320-380px.
  - top row includes search and compact filters.
  - list scrolls independently.
- Right pane:
  - header fixed at top of pane.
  - timeline scrolls independently.
  - composer is sticky at the bottom.
  - no separate always-visible operations column.

Tablet `768x1024`:

- Conversation list and chat pane remain side by side if space allows.
- The list becomes narrower and uses compact row metadata.
- Tools drawer opens over the chat pane.

Mobile `390x844`:

- Default view is the conversation list.
- Selecting a conversation switches to the chat pane.
- Chat header includes a back action.
- Composer stays reachable at the bottom.
- Tools drawer is full-screen or bottom-sheet style.
- No page-level horizontal overflow.

## Conversation List Behavior

Default query:

- Load stored conversations with `status=all`, not only unhandled, because chat apps should show the whole inbox.
- Include all accounts by default.
- Keep lightweight filters for account, DM/group, unhandled, pinned, and search.

Conversation row content:

- thread avatar from `thread_avatar` when available.
- fallback initials from thread label or thread id.
- title from `thread_label`, latest sender name, or thread id.
- account badge from `account_id` or account display name if available.
- latest message preview via existing message text/attachment fallback.
- timestamp from `latest_message_at` or latest message time.
- badges for unhandled, group/user, pinned, and listener error when relevant.

Ordering:

- Use backend ordering when provided.
- If the frontend needs a fallback, pinned first, then latest message time descending.

## Chat Thread Behavior

Header:

- thread title, account badge, thread type, listener status, handled status.
- tools button opens `ChatToolsDrawer`.
- mobile back button returns to conversation list.

Timeline:

- inbound messages align left.
- outbound messages align right.
- group messages show sender name above inbound bubbles when available.
- attachments render inside bubbles:
  - images: inline preview with click-through.
  - videos: compact playable media when source is safe.
  - files: file chip with name and size.
- hidden messages remain visibly marked and visually subdued.
- empty thread shows a neutral empty state.

Scroll:

- Opening a thread scrolls to the latest message.
- Sending a message scrolls to the sent bubble.
- Realtime update for the active thread appends or refreshes and keeps the bottom anchored when the operator is already
  near the bottom.

## Composer Behavior

Send:

- `Enter` sends immediately.
- `Shift+Enter` inserts a newline.
- Clicking `Gửi` sends immediately.
- Text is trimmed for send, but newlines inside the message are preserved.
- At least text or one attachment is required.

Attachments:

- Operators can attach multiple files.
- Selected attachments show a preview list before send.
- Images show thumbnail previews when available.
- Removing an attachment does not clear message text.

Failure:

- If send fails, keep text and attachments selected.
- Show the error near the composer.
- Do not append an outbound bubble unless the backend returns a saved message or an explicit optimistic-send strategy is
  implemented with rollback. Prefer append-on-success for this increment.

Drafts:

- Existing server-side draft support can remain, but the primary composer should behave like a normal chat input.
- MVP does not autosave drafts. Composer text is kept in local component state while the page is open, and existing
  server draft tools move into secondary UI if still needed.

## Realtime Listener Behavior

On mount:

- Determine online accounts from `AccountContext` where `active === true`.
- Open `EventSource('/api/:accountId/listen')` for every online account.
- Track each listener as `connecting`, `connected`, `error`, or `closed`.

On incoming events:

- `message` and `old_messages` cause conversation refresh.
- If the event appears to match the active conversation, refresh the active thread.
- Use a small debounce window so bursts do not spam `GET /messages/inbox/conversations`.
- Listener events are not the source of truth; backend message storage remains the source of truth.

On unmount:

- Close all EventSource connections.

On account changes:

- Start listeners for newly online accounts.
- Close listeners for accounts that disappear or become offline.

Failure:

- A listener failure for one account should not stop the whole message box.
- Show status in the account/listener strip.
- Keep manual sync available.

## Tools Drawer

The tools drawer keeps operations features available without turning the main screen back into a dashboard.

Initial drawer sections:

- Conversation state:
  - mark handled/unhandled.
  - pin/unpin if supported by thread state.
  - note and tags.
- Reply help:
  - AI instruction input.
  - `Gợi ý AI` fills the composer; it never sends automatically.
- CRM:
  - save the latest message or conversation event to CRM using existing wrappers.
- Sync:
  - recent sync for the selected account.
  - visible sync status and queue state.
- Advanced:
  - link to or collapsible diagnostics for raw message filters and full sync controls.

## Backend Contract Changes

Prefer no backend contract changes. Small additions are acceptable if needed:

- Include enough thread/account label data in conversation summaries when available.
- Add a lightweight response field only if frontend cannot infer it safely.
- Keep existing send route and listener route behavior.

No new send route is required for the MVP.

## Safety Requirements

- Every send request must be built from the active conversation object, not from loose text inputs.
- The composer must display the account and thread title near the send button/header so the operator can see the target.
- Disable send while a send is in progress for that conversation.
- Do not retry failed sends automatically.
- Do not send on `Enter` during IME composition.
- Do not send if the active conversation changed while a send request is being prepared.

## Empty, Loading, And Error States

- No accounts:
  - show a message that QR login is required in `Tài khoản`.
- No online accounts:
  - still show stored conversations if available, but realtime status says no online listeners.
- No conversations:
  - show empty inbox with `Đồng bộ gần đây` action.
- Loading conversations:
  - show row skeletons or compact loading rows.
- Conversation load error:
  - keep the page shell visible and show retry in the list pane.
- No selected conversation:
  - desktop right pane prompts the operator to select a conversation.
- Thread load error:
  - show retry inside the chat pane.
- Send error:
  - preserve composer content and attachment selection.
- Listener error:
  - show account-level status and continue with stored data.

## Accessibility

- Conversation rows are buttons with clear labels.
- Composer textarea has a visible label or accessible name.
- Send, attach, tools, and mobile back buttons are keyboard reachable.
- Message bubbles preserve readable contrast and text wrapping.
- Status is represented with text, not color alone.
- Tools drawer traps focus while open and is dismissible with Escape.
- No important command is icon-only without an accessible label.

## Testing Plan

Frontend unit/component tests:

- `ConversationList` renders conversations with account badges, latest preview, active state, and empty state.
- `ChatBubble` renders inbound/outbound alignment, text, hidden state, and attachments.
- `ChatComposer` sends on Enter, inserts newline on Shift+Enter, ignores Enter during IME composition, and preserves
  content after send failure.
- `ChatComposer` sends multipart when attachments exist.
- `useMessageListeners` opens one EventSource per active account and closes them on unmount/account change.
- `ZaloMessageBoxPage` loads all conversations by default.
- `ZaloMessageBoxPage` selects a conversation and loads its thread.
- Realtime message event refreshes the list and active thread without calling send.
- Send uses the selected conversation's `accountId`, `threadType`, and `threadId`.
- AI suggestion fills the composer and does not send.
- Tools drawer handled/unhandled action patches thread state and updates the active conversation.

Existing tests:

- Keep current `messagesApi`, draft, account, campaign, and shared client tests passing.

Backend tests:

- Only add backend tests if a route contract needs to change.
- Do not run credentialed Zalo integration tests.

## Browser QA Plan

Use `http://localhost:3324/ui-next`.

Viewports:

- Desktop `1440x900`.
- Tablet `768x1024`.
- Mobile `390x844`.

Route-mocked QA:

- conversation list with multiple accounts.
- selecting a DM and group thread.
- inbound/outbound bubble rendering.
- attachment preview in timeline and composer.
- Enter send path using mocked backend send.
- send failure preserving composer text.
- listener multi-account startup and error display with mocked EventSource.
- tools drawer open/close and AI suggestion fill.
- no page-level horizontal overflow.
- console errors are zero.

Live/local QA:

- start main app if needed on port `3324`.
- verify route loads without mocks.
- do not send real Zalo messages in QA unless the user explicitly asks for a live send test with a chosen account/thread.

## Acceptance Criteria

- `Tin nhắn` visually behaves like a chat app, not a dashboard.
- Default desktop layout is conversation list plus chat thread.
- Mobile supports list view, thread view, back navigation, and sticky composer.
- All online accounts start listener SSE connections when the tab opens.
- Listener failures are shown per account and do not break stored conversation review.
- Conversation list loads all stored conversations by default.
- Selecting a conversation loads the stored thread.
- Timeline renders inbound/outbound chat bubbles and attachments.
- Composer sends real messages immediately with text or attachments.
- Send failures preserve composer state.
- `Enter` sends and `Shift+Enter` inserts a newline.
- AI suggestion fills the composer but never sends automatically.
- Handled/unhandled and CRM save remain available from secondary tools.
- Tests, lint, typecheck, build, and browser QA are recorded in `docs/FRONTEND_FINAL_REPORT.md`.

## Implementation Notes

- This is a major frontend change. Before coding, update `docs/FRONTEND_AUDIT.md` with a current addendum for this
  redesign.
- After implementation, apply the visual QA and production frontend repo skills, then update
  `docs/FRONTEND_FINAL_REPORT.md`.
- Keep edits scoped to frontend message files and `ui-next/src/styles.css`. Backend edits are limited to a documented
  route-shape tolerance fix only if frontend implementation proves an existing response is insufficient.
- Because immediate send is enabled, tests around selected account/thread targeting are mandatory.
