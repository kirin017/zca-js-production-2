# UI Next Message Draft Panel Design

Date: 2026-06-23

## Summary

Add a safe draft-and-preview workflow to the `/ui-next` `Tin nhắn` module. Operators should be able to choose a
mock template, edit the message text, review a short warning checklist, and save one current draft per account/thread
identity on the server. This increment does not send real Zalo messages and does not add template management.

## Approved Product Decisions

- Module: `/ui-next` -> `Tin nhắn`.
- Priority workflow: compose and preview message drafts, not real sending.
- Send scope: no real send in this increment.
- Template source: static mock templates in the frontend.
- Draft persistence: server-side draft stored by `accountId`, `threadType`, and `threadId`.
- Draft model: one current draft per conversation; saving overwrites the previous draft.
- Draft visibility: show draft in the right operations panel, not inside the real message timeline.
- Validation behavior: warnings only; prototype does not block saving.
- UX model: stepper flow: `Chọn mẫu` -> `Sửa nội dung` -> `Kiểm tra preview` -> `Lưu draft`.
- Implementation level: real UI and real draft API, with mock templates only.

## Goals

- Make the `Tin nhắn` module useful for preparing replies before enabling real send.
- Keep the workflow safe by visually separating drafts from stored/sent messages.
- Persist drafts across refreshes and operator context switches.
- Add small frontend/backend boundaries that can support later real sending, queue approval, or template management.
- Keep the increment focused enough for reliable tests and browser QA.

## Non-Goals

- Do not send real Zalo messages.
- Do not enqueue send actions.
- Do not add bulk UID/customer import.
- Do not build template CRUD or a template library database.
- Do not add AI suggestions.
- Do not add draft history or audit versioning.
- Do not mix saved drafts into the stored message timeline as if they were real messages.
- Do not change existing sync/listener behavior.

## UX Flow

When an operator opens `Tin nhắn` and selects a conversation, the right operations column shows a `Draft hiện tại`
panel. If no conversation is selected, the panel shows a neutral empty state.

The panel uses four fixed steps:

1. `Chọn mẫu`
   - A select control lists several static mock templates.
   - Choosing a template fills the editable message textarea.
   - Operators may also choose a blank/manual option.
2. `Sửa nội dung`
   - A textarea contains the draft content.
   - The operator can edit the selected template text before previewing.
3. `Kiểm tra preview`
   - The UI renders the exact draft content in a message preview surface.
   - A checklist shows warnings for unresolved placeholders, mojibake, generic salutation, and length.
   - Warnings are advisory only.
4. `Lưu draft`
   - Save persists the current draft to the server for the selected `accountId`, `threadType`, and `threadId`.
   - Saving replaces the prior draft for that same conversation.
   - A delete action removes the current draft.

The panel should label the saved state clearly, for example `Đã lưu draft` with an `updatedAt` timestamp. It should
avoid wording that suggests the message has been sent.

## Backend API

Add draft endpoints to the message routes without changing real send contracts:

- `GET /messages/drafts/:accountId/:threadType/:threadId`
  - Returns the current draft for the account/thread identity or `null`.
- `PUT /messages/drafts/:accountId/:threadType/:threadId`
  - Saves or overwrites the current draft.
  - Request body includes `content`, optional `templateId`, and warning metadata.
- `DELETE /messages/drafts/:accountId/:threadType/:threadId`
  - Deletes the current draft if one exists.

Draft response shape:

```ts
type MessageDraft = {
    accountId: string;
    threadType: "user" | "group";
    threadId: string;
    content: string;
    templateId?: string;
    warnings: DraftWarning[];
    updatedAt: string;
};
```

Warning response shape:

```ts
type DraftWarning = {
    code: "placeholder" | "mojibake" | "generic_salutation" | "length";
    severity: "warning";
    message: string;
};
```

The server stores only the current draft per `accountId:threadType:threadId`. The implementation should use the existing
server store style and keep the schema small.

## Frontend File Structure

Extend the existing `ui-next/src/features/messages` module:

- `messageDraftTypes.ts`
  - Draft, warning, and mock template types.
- `messageDraftsApi.ts`
  - `getMessageDraft`, `saveMessageDraft`, and `deleteMessageDraft`.
- `draftValidation.ts`
  - Pure warning generation for the draft text.
- `DraftComposerPanel.tsx`
  - Stepper UI, template select, editor, preview, checklist, save, and delete actions.
- Focused tests beside the files above.

Update `MessagesPage.tsx` to:

- Load the current draft when the selected conversation changes.
- Pass selected account/thread identity, including `threadType`, to `DraftComposerPanel`.
- Refresh local panel state after save/delete.
- Keep the timeline focused on stored messages only.

Update `ui-next/src/styles.css` only for scoped message draft styles and responsive behavior.

## Mock Templates

Use static frontend templates for the prototype. They should be realistic enough to test the flow but not treated as
editable app data.

Initial template examples:

- `Chào hỏi khách mới`
- `Follow-up sau tư vấn`
- `Nhắc lịch trao đổi`
- `Cảm ơn và hẹn bước tiếp theo`

Templates may contain example placeholders such as `{{ten_khach}}` to exercise validation. Operators can edit the text
before saving.

## Validation

The validation function returns warnings and never blocks saving in this increment.

Rules:

- `placeholder`
  - Warn when content still contains `{{...}}`.
- `mojibake`
  - Warn when content contains likely encoding artifacts such as `Ã`, `Â`, or `�`.
- `generic_salutation`
  - Warn when content contains generic `anh/chị` phrasing.
- `length`
  - Warn when content is longer than 800 characters.

Validation runs locally in the UI before saving. The generated warnings are sent with the draft payload so the server
can return the saved draft exactly as reviewed.

## Empty, Loading, And Error States

The draft panel should cover these states:

- No selected conversation:
  - Show a neutral empty panel that asks the operator to choose a conversation.
- Loading draft:
  - Show compact loading copy inside the draft panel while the conversation timeline remains visible.
- No saved draft:
  - Show the stepper with a blank/manual starting state.
- Saved draft exists:
  - Pre-fill template/content where possible and show the saved timestamp.
- Save success:
  - Show a small success state and keep the saved content in the panel.
- Save error:
  - Keep unsaved editor text and show retryable error copy.
- Delete success:
  - Return to blank/manual draft state.
- Delete error:
  - Keep the current draft visible and show retryable error copy.

## Responsive Behavior

- Desktop:
  - Keep the existing messages layout: conversation list, timeline workspace, operations panel.
  - The draft stepper lives in the operations panel.
- Tablet:
  - The operations panel can stack below or beside the workspace according to the existing messages breakpoint.
  - Step controls wrap without creating horizontal overflow.
- Mobile:
  - The draft panel stacks under the selected conversation workspace.
  - Template select, textarea, checklist, and actions use full-width controls.
  - No page-level horizontal overflow.

## Accessibility

- Template select, textarea, save, and delete controls have visible labels.
- Step labels are text, not icon-only.
- Warning checklist uses readable text and does not rely only on color.
- Save/delete buttons are keyboard reachable.
- Success and error states are visible inline.

## Testing Plan

Add focused tests:

- `draftValidation` detects unresolved placeholders.
- `draftValidation` detects mojibake.
- `draftValidation` detects generic `anh/chị`.
- `draftValidation` detects long content.
- `messageDraftsApi` calls the expected draft endpoints and request bodies.
- `DraftComposerPanel` fills textarea from a mock template.
- `DraftComposerPanel` shows preview and warning checklist.
- `DraftComposerPanel` saves a draft even when warnings exist.
- `DraftComposerPanel` deletes the current draft.
- `MessagesPage` loads a draft when a conversation is selected and does not render the draft as a timeline message.

Existing `ui-next` account, campaign, and messages tests should remain passing.

## Browser QA Plan

Use the main app at `http://localhost:3324/ui-next`.

Viewports:

- Desktop: `1440x900`
- Tablet: `768x1024`
- Mobile: `390x844`

Check:

- `Tin nhắn` route loads.
- Selecting a conversation shows the draft panel.
- Template selection fills the editor.
- Preview shows the edited content.
- Warning checklist appears for placeholder/generic salutation cases.
- Save persists the draft and shows a saved timestamp.
- Reloading or reselecting the same conversation reloads the saved draft.
- Delete clears the saved draft.
- Console errors are zero.
- No page-level horizontal overflow.

If the local QA environment has no stored conversations, component tests should cover selected-conversation states and
browser QA should record that live conversation visual checks were limited by available data.

## Acceptance Criteria

- `/ui-next` `Tin nhắn` has a `Draft hiện tại` panel for the selected conversation.
- Operators can choose a mock template or write manually.
- Operators can edit draft content.
- Operators can preview the draft before saving.
- Operators can see a non-blocking warning checklist.
- Operators can save one server-side draft per `accountId:threadType:threadId`.
- Saving overwrites the existing draft for the same `accountId:threadType:threadId`.
- Operators can delete the current draft.
- Saved drafts are not shown as real timeline messages.
- No real Zalo send or queue action is introduced.
- Tests, lint, typecheck, build, and browser QA results are recorded in `docs/FRONTEND_FINAL_REPORT.md` after
  implementation.
