# Campaign UI Audit

Date: 2026-05-21

## Scope

Redesign the Campaign section inside the main `/ui` operations console. In the current code this section is the Phase 1 panel in `server/src/ui.ts`, backed by `/phase1/*` routes in `server/src/routes/zalo-phase1.ts`.

This audit covers UI/UX structure, responsive behavior, states, filters, tables, and form ergonomics. It does not propose backend schema or API contract changes.

## Files And Routes Inspected

Frontend:

- `server/src/ui.ts`
- Existing frontend docs under `docs/`
- Existing browser state at `http://localhost:3330/ui`, Campaigns tab

Backend/API routes:

- `GET /phase1/dashboard`
- `GET /phase1/accounts`
- `GET /phase1/profile-sets`
- `POST /phase1/profile-sets`
- `POST /phase1/accounts/:accountId/apply-profile-set`
- `GET /phase1/phone-leads`
- `POST /phase1/phone-leads/import`
- `POST /phase1/phone-leads/resolve`
- `POST /phase1/phone-leads/convert`
- `GET /phase1/group-candidates`
- `POST /phase1/group-candidates/import`
- `POST /phase1/group-candidates/inspect`
- `POST /phase1/group-candidates/convert-members`
- `POST /phase1/group-candidates/:groupId/score`
- `POST /phase1/group-candidates/:groupId/scan-members`
- `GET /phase1/group-members`
- `POST /phase1/group-members/enrich-gender`
- `GET /phase1/friend-requests/stats`
- `GET /phase1/message-campaigns`
- `POST /phase1/message-campaigns`
- `POST /phase1/message-campaigns/:campaignId/approve`
- `POST /phase1/message-campaigns/:campaignId/run-next`
- `POST /phase1/messages/batch`
- `POST /phase1/friend-requests/batch`
- `GET /phase1/action-queue`
- `POST /phase1/action-queue/run-next`
- `GET /phase1/notifications`
- `GET /phase1/zalo-crm/config`

## Current Campaign Structure

Campaign is a single panel with subtabs:

- Dashboard
- Leads
- Groups
- Queue
- Accounts, hidden behind advanced UI
- CRM Sync, hidden behind advanced UI

Main components:

- Campaign subnav and refresh controls.
- Status bar.
- Dashboard KPI cards.
- Queue status grid.
- Stage funnel grid.
- Notification list.
- Leads import form.
- Phone leads table with resolved/stage/source filters.
- Group import/inspect form.
- Group scoring form.
- Batch friend-request form.
- Batch message form.
- Group candidates table.
- Group members table.
- Friend request stats cards.
- Message campaign queue creation form.
- Message campaign stats cards.
- Action queue filters/table.
- Advanced manual action creation form.

## Product Understanding

The Campaign section is an operator workspace for Zalo growth/CRM workflows:

1. Import phone leads or group links.
2. Resolve phones and inspect groups.
3. Scan or enrich group members.
4. Queue friend requests or direct message campaigns.
5. Monitor action queue status, campaign execution, failures, and notifications.

The user is likely a technical operator, not a general marketer. The UI should remain dense but must make risk, state, and next action obvious.

## Current UX Problems

- The section has no strong Campaign-level page header, so the user lands directly into tabs and data blocks.
- Dashboard cards are useful but visually similar and do not guide the next action.
- Queue status and funnel buttons look like generic cards; they need clearer progress and click affordance.
- Notifications are visible on Dashboard but the "Mở list" action points to an advanced/hidden CRM view, creating a confusing default path.
- Leads view has filters but no broad search across phone, UID, name, campaign, source, and segment.
- Groups view has a status filter but no broad group search.
- Queue view has multiple filters but lacks a single quick search across campaign/action/target/account.
- Forms are long and field-heavy, especially Groups and Queue; the hierarchy between required inputs, optional controls, and dangerous/run actions is weak.
- Batch friend and batch message forms sit in the same long column as group import/scoring, making the Groups screen hard to scan.
- Table action buttons are dense and visually repetitive.
- Empty states exist mostly as single text rows, not operator-oriented state panels.

## Responsiveness Problems

- On mobile, the app shell and sidebar mean the Campaign panel starts lower in the viewport, so Campaign controls must be compact.
- Subtabs wrap acceptably, but toolbar controls can crowd small screens.
- Wide tables rely on horizontal scrolling; this is acceptable but needs clearer wrappers and spacing.
- Multi-column forms collapse, but long textareas and action clusters still create heavy scrolling.
- Groups screen stacks many unrelated cards, making mobile navigation through the workflow slow.

## Accessibility Problems

- Most controls are semantic buttons/inputs/selects, which is good.
- Some generated clickable cards rely only on visual styling and need stronger focus/hover states.
- Table action groups are small and repeated; tap target consistency can be improved.
- Status/funnel colors need labels and not color-only meaning.
- The status bar should remain readable and not disappear inside dense chrome.

## Loading, Error, And Empty State Gaps

- Initial Campaign load shows a text status bar but no local skeleton.
- Table empty states use a row string, which is functional but not visually strong.
- Error messages are mostly written into small status/result text, which can be missed.
- Queue and campaign result outputs are plain text; they should be framed as result panels.

## Reuse Opportunities

- Reuse existing `phase1-card`, `phase1-btn`, `phase1-field`, `phase1-table`, `phase1-badge`, and `phase1-progress`.
- Add Campaign-specific layout classes for page header, toolbar, KPI cards, insight cards, form panels, filter bars, and result panels.
- Improve generated dashboard cards in `renderPhase1Dashboard()`.
- Add client-side search filters without changing backend routes.

## Redesign Priorities

1. Campaign shell and page header.
2. Dashboard KPI/queue/funnel hierarchy.
3. Leads search and filter ergonomics.
4. Groups layout, group search, and result framing.
5. Queue campaign creation form and action queue filters.
6. Mobile density and no-overflow behavior.

## Implementation Plan

- Add Campaign-specific CSS utilities in `server/src/ui.ts`.
- Redesign the Campaign header/subnav/status region.
- Improve dashboard markup and generated dashboard cards/buttons.
- Add quick action buttons for primary workflows.
- Add `phase1LeadSearchFilter`, `phase1GroupSearchFilter`, `phase1MemberSearchFilter`, and `phase1QueueSearchFilter`.
- Update render functions to use the new search filters.
- Add clearer section wrappers, filter bars, result panels, and mobile grid constraints.
- Preserve existing IDs, handlers, backend routes, payload shapes, and mutation flows.

## Non-Goals

- No backend or database changes.
- No removal of Phase 1 features.
- No real Zalo mutation/integration tests.
- No new frontend framework or build pipeline.
