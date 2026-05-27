# Campaign Create Group Design

Date: 2026-05-27

## Goal

Add a Campaign workflow that creates a new Zalo group from selected Campaign leads plus optional manually entered Zalo
user IDs. The workflow should use the logged-in account selected in Campaign and should make the existing
`createGroup` SDK capability usable from the production dashboard.

## Placement

The feature belongs in the `Chiến dịch` tab, inside the `Khách tiềm năng` view. This keeps it next to the resolved lead
list where `zalo_uid` values are already visible and avoids adding another primary tab or rebuilding the Chat inbox.

The new card is titled `Tạo nhóm Zalo` and sits below the existing phone-lead import card on the left side of the leads
layout. On mobile it stacks naturally above the lead table with the existing Campaign responsive layout.

## Inputs

- Account: reuse `phase1LeadAccount`, falling back to the global selected account when needed.
- Group name: required text input.
- Lead picker: list resolved leads from `phase1Data.phoneLeads` where `zalo_uid` is present.
- Manual IDs: textarea accepting IDs separated by new lines, commas, spaces, or semicolons.

The lead picker should show enough context to avoid mistakes: profile name, phone, segment, and UID. The selected lead
UIDs and manual IDs are merged, trimmed, deduplicated, and counted before submit.

## Behavior

When the operator clicks `Tạo nhóm`:

1. Validate that an account is selected.
2. Validate that the group name is not empty.
3. Build the member list from selected lead UIDs and manual IDs.
4. Validate that at least one member ID remains after deduplication.
5. Call `POST /api/:accountId/createGroup` with:

```json
{
  "args": [
    {
      "name": "Tên nhóm",
      "members": ["USER_ID_1", "USER_ID_2"]
    }
  ]
}
```

6. Show a result panel with `groupId`, successful member count, error member count, and failed member IDs when returned.
7. Keep form data in place after both success and failure so the operator can inspect or retry.

The feature does not automatically send messages, invite more members after creation, or sync the new group into CRM.

## Error Handling

- Missing account: show `Chọn tài khoản để tạo nhóm.`
- Missing group name: show `Nhập tên nhóm.`
- No members: show `Chọn lead đã có UID hoặc nhập thêm Zalo user ID.`
- API failure: show the backend error message in the create-group card.
- Partial member errors: show success and error counts separately without treating the whole UI operation as a client
  failure.

## Data And API Boundaries

No new persistent store is required. The UI reads existing Campaign leads already loaded through `/phase1/phone-leads`
and sends the create request through the existing generic API proxy. The proxy already exposes `createGroup`, and the
SDK method already accepts `{ name, members, avatarSource? }`.

## Testing

Add a small non-credentialed verification script for the client-side member-list behavior:

- parses manual IDs split by common separators
- merges selected lead UIDs and manual IDs
- deduplicates while preserving first-seen order
- ignores unresolved leads and blank manual entries

Run the new script before production code is considered complete. Credentialed Zalo group creation is not run in
automated validation.

## Frontend QA

After implementation, check `/ui` with the Campaign leads view open at:

- 390x844
- 768x1024
- 1440x900

Record screenshots and results in `docs/FRONTEND_FINAL_REPORT.md`. Confirm no page-level horizontal overflow, no
console errors beyond the existing Tailwind CDN warning, and visible empty/error states when there are no resolved
leads.

## Out Of Scope

- Creating a group from phone numbers that have not been resolved to Zalo UID.
- Uploading a group avatar from the dashboard.
- Sending an initial message after group creation.
- Adding a dedicated backend route when the existing `/api/:accountId/createGroup` proxy is sufficient.
- Running real Zalo credentialed integration tests.
