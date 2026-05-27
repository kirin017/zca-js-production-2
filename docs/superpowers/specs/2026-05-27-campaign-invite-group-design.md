# Campaign Invite Group Design

Date: 2026-05-27

## Goal

Add a controlled Campaign workflow for inviting selected users into an existing Zalo group while reducing the chance of
triggering Zalo quota failures such as `MAX_QUOTA_INVITE_STRANGER_PHONEID`.

## Placement

The workflow belongs in `Chiến dịch` -> `Nhóm`, near the existing group scan, friend-request batch, and message batch
tools. The new card is titled `Mời vào nhóm hiện có`.

## Inputs

- Account: the logged-in Zalo account that will invite users.
- Target group ID: the existing group that users should be invited into.
- Source group ID: optional scanned group whose saved members provide UID targets.
- Manual UID list: optional newline/comma/space separated UIDs.
- Limit: default `5`, intentionally low.
- Delay and jitter: used only when running immediately.
- Campaign ID: optional metadata for queued actions.

The target group and source group are separate fields so the operator can invite members from one scanned group into a
different destination group.

## Behavior

The backend exposes `POST /phase1/group-invites/batch`.

Dry run:

- validates account and target group
- merges UIDs from the scanned source group and manual input
- removes blanks, duplicates, and the account's own UID
- applies remaining daily `invite_group` quota and the requested limit
- returns preview UIDs and quota metadata without mutating Zalo

Run:

- creates approved `invite_group` action queue items
- optionally executes them sequentially with delay and jitter when `run: true`
- stops execution when a quota/rate/limit error is detected

The route uses existing `executeAction()`, which already calls `api.inviteUserToGroups(uid, groupIds)`.

## UI Behavior

The Campaign UI adds:

- `Xem thử`: calls dry-run and displays selected count, quota remaining, and preview UIDs.
- `Chạy hàng loạt`: asks for confirmation, creates approved queue actions, and can execute immediately.
- shortcut buttons from group rows and member rows to prefill the source group or manual UID list.

## Error Handling

- Missing account: `Chọn tài khoản mời.`
- Missing target group: `Nhập ID nhóm đích.`
- No UIDs: `Nhập UID hoặc chọn nhóm nguồn đã quét.`
- Daily quota exhausted: backend returns HTTP 429 with daily quota metadata.
- Zalo quota/rate failures during execution stop the remaining batch and are shown in the result panel.

## Testing

Add a non-credentialed verification script that checks:

- manual UID parsing
- merging source-group members and manual UIDs
- deduplication across sources
- source group filtering
- backend route exists and uses `invite_group` action queue with dry-run support

Credentialed Zalo invite execution is not run in automated validation.

## Out Of Scope

- Bypassing Zalo stranger-invite quota.
- Automatically finding a target group.
- Inviting every scanned member without an operator-selected limit.
- Replacing the existing action queue or account daily limit system.
