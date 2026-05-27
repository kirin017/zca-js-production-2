# Campaign Create Group From Scanned Members Design

Date: 2026-05-27

## Goal

Make the existing Campaign create-group form usable with members collected from scanned source groups, so operators do
not need to know or manually type Zalo UID values.

## Approved Direction

The user chose the replacement source `Thành viên nhóm đã quét`. The workflow keeps the existing resolved-lead and
manual-ID inputs, but adds scanned group members as the friendlier primary source when group discovery has already
collected members.

## Placement

The feature remains in `Chiến dịch` -> `Khách tiềm năng` -> `Tạo nhóm Zalo`. The card adds a new picker titled
`Chọn thành viên nhóm đã quét` below the resolved lead picker and above the manual ID textarea.

## Data Source

The picker reads `phase1Data.groupMembers`, loaded from `/phase1/group-members`. Each selectable row uses:

- `zalo_uid` as the member ID sent to `createGroup`
- `name` as the display label
- `group_id` as source context
- `stage` as CRM context when present

Rows without `zalo_uid` are ignored.

## Behavior

When creating a group, the final member list is built from:

1. selected resolved leads
2. selected scanned group members
3. manually entered Zalo user IDs

The list is trimmed and deduplicated while preserving first-seen order. Result handling and API boundaries remain the
same as the current create-group form: `POST /api/:accountId/createGroup` with `{ args: [{ name, members }] }`.

## Error Handling

If no scanned members are available, the picker shows an empty state that points the operator to `Chiến dịch` -> `Nhóm`
to scan members first. Existing validations for missing account, missing group name, and no selected members remain.

## Testing And QA

Update the non-credentialed verification script to cover:

- extracting scanned member IDs from `phase1Data.groupMembers`
- ignoring blank/unresolved member rows
- merging lead IDs, scanned member IDs, and manual IDs
- deduplicating across all sources

After implementation, verify Campaign Leads at mobile, tablet, and desktop viewports and update
`docs/FRONTEND_FINAL_REPORT.md`.
