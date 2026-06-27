# Frontend Audit

This file satisfies the local frontend audit skill requirement. Current guidance is kept in this file and
`docs/DESIGN_SYSTEM_NOTES.md`; superseded frontend reports were moved to `docs/archive/legacy-reports/`.

## UI Next Zalo Message Box Addendum

Date: 2026-06-27

Requested scope: redesign `/ui-next` -> `Tin nhắn` into a Zalo-like message box for direct conversation handling.

Current state:

-   The backend already supports stored conversation summaries, thread loading, realtime listener SSE, text/file send,
    AI reply suggestion, CRM save, handled state, drafts, sync, and raw diagnostics.
-   The current `MessagesPage.tsx` presents these capabilities as a three-column operations dashboard with cards,
    timeline event blocks, and a separate draft panel.
-   That layout is useful for diagnostics, but it does not feel like Zalo's message box because the composer is not
    integrated with the thread, bubbles are not left/right chat bubbles, and operational controls dominate the main
    screen.

Implementation direction:

-   Replace the primary screen with a two-pane chat app: conversation list and active chat thread.
-   Open listener SSE connections for every active account when `Tin nhắn` is mounted.
-   Send from the sticky composer immediately through the selected conversation's exact account/thread identity.
-   Move AI, CRM, handled state, sync, note/tag, and diagnostics into a secondary tools drawer.
-   Preserve all advanced operations but keep the default visual surface focused on reading and replying.

## UI Next Post Copy Saved Content Addendum

Date: 2026-06-26

Requested scope: continue integrating the old MKT content workflow into `/ui-next` by letting reviewers copy a saved
generated post directly from the posting schedule before the real Zalo posting step.

Current state:

-   `/ui-next` already loads saved generated posts into `Posting schedule review`.
-   Reviewers could edit, approve, mark needs-changes, or apply approved content into the post queue composer.
-   The MKT handoff workflow still lacked a read-only copy action for posts that need to be reviewed or pasted by a
    teammate outside the queue flow.

Implementation direction:

-   Add a per-row `Copy nội dung` action beside existing saved-content actions.
-   Copy only `generated_content` to the browser clipboard and keep the workflow read-only.
-   Disable the copy action when the saved generated content is empty.
-   Show copy success/failure through the existing content-review status message so the UI does not duplicate alerts.

## UI Next Post Daily Status Filter Addendum

Date: 2026-06-26

Requested scope: continue improving the MKT saved-content schedule review workflow by turning daily status counts into
fast review filters.

Current state:

-   The daily board now shows per-day `Chờ MKT`, `Đã duyệt`, and `Cần sửa` counts.
-   Reviewers still had to manually set both `Lọc ngày đăng` and `Lọc trạng thái MKT` to inspect a specific day/status
    bucket.
-   The shortcut must remain read-only and must not approve, mark needs-changes, queue, post, or send content.

Implementation direction:

-   Render status counts as accessible compact buttons that keep the existing badge visual treatment.
-   Clicking a status count sets both the publishing date filter and MKT status filter.
-   Preserve the existing detailed table, manual filters, and clear-filter behavior.

## UI Next Post Daily Status Counts Addendum

Date: 2026-06-26

Requested scope: continue improving the MKT saved-content schedule review workflow so reviewers can see whether a
publishing day is ready before opening individual saved posts.

Current state:

-   `/ui-next` already auto-loads saved generated posts and groups them by publishing day in `Posting schedule review`.
-   The daily board showed total posts plus missing time/group warnings, but it did not summarize MKT review status for
    the day.
-   Reviewers still had to scan the detailed table to know how many posts were `Chờ MKT`, `Đã duyệt`, or `Cần sửa`.

Implementation direction:

-   Count saved content review statuses per publishing day from the existing library response.
-   Render compact status badges in each daily board row using existing MKT review labels and badge tones.
-   Keep the workflow read-only: no queue creation, review-status patch, post, or send action happens from the summary
    itself.

## UI Next Message Timeline Hide Addendum

Date: 2026-06-26

Requested scope: continue moving legacy stored-message review operations into `/ui-next` by exposing the existing
message hide route in the main conversation timeline.

Current state:

-   Backend exposes `DELETE /messages/:accountId/:messageId`, and `/ui-next` already uses it from Diagnostics raw
    message review.
-   The main Messages timeline is where operators review the selected conversation, but it could not hide one noisy or
    sensitive stored message without jumping to Diagnostics.
-   Hiding must remain explicit and must not send a reply, start sync, or mutate thread handled state.

Implementation direction:

-   Add a per-message `Ẩn tin` action in the selected conversation timeline.
-   Require a first-click confirmation before calling `DELETE /messages/:accountId/:messageId`.
-   Replace the hidden message in local timeline state and show a compact `Đã ẩn` badge.
-   Preserve existing draft/send, CRM save, diagnostics, and responsive timeline behavior.

## UI Next Post Schedule Show More Addendum

Date: 2026-06-26

Requested scope: continue improving the MKT saved-content review workflow by making large posting schedules explicit
instead of silently hiding saved posts after the first 20 rows.

Current state:

-   `/ui-next` loads saved generated content and renders the posting schedule sorted by planned date/time.
-   The table rendered only the first 20 matching rows with no visible count or expansion action.
-   When the library has more than 20 matching posts, MKT reviewers can mistake the truncated table for the complete
    schedule.

Implementation direction:

-   Keep the initial table compact at 20 rows to preserve scanability.
-   Show an explicit `Đang hiển thị n/m bài phù hợp` footer whenever rows are listed.
-   Add a responsive `Xem thêm lịch đăng` control that reveals the next 20 matching rows without mutating saved content
    or queue state.
-   Reset the visible count when the library or schedule filters change.

## UI Next Queue Retry Label Addendum

Date: 2026-06-25

Requested scope: align failed/blocked row execution copy with legacy queue retry language.

Current state:

-   Legacy `/ui` labels failed/blocked row execution as `Chạy lại`.
-   `/ui-next` previously used the generic `Chạy` label for all statuses, which makes retry rows look like first-run
    actions.
-   The first click must still only ask for explicit confirmation and must not call `run-next`.

Implementation direction:

-   Detect failed/blocked actions as retry actions.
-   Render `Chạy lại` and `Xác nhận chạy lại` for retry rows while keeping normal rows as `Chạy`/`Xác nhận chạy`.
-   Verify first-click retry confirmation remains read-only and browser QA produces no write calls.

## UI Next Queue Issue KPI Filter Addendum

Date: 2026-06-25

Requested scope: fix the Queue Workbench issue KPI so it filters failed and blocked actions together.

Current state:

-   The KPI label and count represent `failed + blocked`.
-   Clicking the KPI previously set the status filter to `failed`, hiding blocked rows even though the card promises both.
-   Operators need a reliable one-click issue view for retry/review decisions without mutating queue actions.

Implementation direction:

-   Add a synthetic `issues` status filter that matches both `failed` and `blocked`.
-   Add a status select option labeled `failed + blocked` so the selected filter state is visible.
-   Change the issue KPI to toggle `issues` instead of `failed`.
-   Verify KPI filtering remains client-side/read-only and preserves both failed and blocked rows.

## UI Next Queue Skipped KPI Addendum

Date: 2026-06-25

Requested scope: continue queue parity by exposing skipped queue actions in the Queue Workbench KPI/status board.

Current state:

-   Legacy `/ui` includes `skipped` as a first-class queue status in its status board.
-   `/ui-next` already supports the `skipped` status filter, but the KPI board only groups pending, running, success,
    and failed/blocked statuses.
-   Operators need one-click access to skipped actions without sending any queue mutation request.

Implementation direction:

-   Add a `Bỏ qua` KPI card that displays the skipped count and toggles the `skipped` status filter.
-   Keep the existing `skipped` status select option unchanged.
-   Verify loading and KPI filtering remain read-only and do not call approve/run/create/update routes.

## UI Next Queue Issue Hints Addendum

Date: 2026-06-25

Requested scope: continue integrating legacy queue monitoring behavior into `/ui-next` by surfacing old queue issue
hints directly in the Queue Workbench table.

Current state:

-   Legacy `/ui` marks stale running actions and duplicate/skip failures inline in the queue status cell.
-   `/ui-next` Queue Workbench already shows queue status, validation text, manual controls, and selectable
    auto-refresh cadence, but operators must read error text manually to spot stale/duplicate issue classes.
-   Issue hints must remain read-only and must not approve, run, create, patch, or delete queue actions.

Implementation direction:

-   Detect running actions whose `started_at` is older than 15 minutes and render `chạy quá lâu` under the status badge.
-   Detect duplicate/skip issue text from `reason` or `error` and render `trùng / bỏ qua` under the status badge.
-   Add subtle row backgrounds for failed/blocked, stale running, and duplicate rows without changing queue filtering or
    action execution behavior.
-   Verify tests and browser QA fail on any queue mutation while rendering issue hints.

## UI Next Queue Auto-Refresh Cadence Addendum

Date: 2026-06-25

Requested scope: continue integrating legacy queue monitoring behavior into `/ui-next` by letting operators choose the
auto-refresh cadence instead of using one fixed polling interval.

Current state:

-   `/ui-next` Queue Workbench can safely auto-refresh queue items and backend stats with read-only requests.
-   The interval is fixed at 15 seconds, so operators cannot temporarily tighten monitoring during live queue review or
    slow it down during calmer checks.
-   The control must remain monitoring-only and must not approve, run, create, patch, or delete queue actions.

Implementation direction:

-   Add a compact selectable cadence control beside `Tự làm mới hàng đợi` with 5s, 10s, 15s, 30s, and 60s options.
-   Keep the default cadence at 15 seconds.
-   Wire the existing interval effect to the selected cadence while preserving hidden-page skipping and pending run
    confirmation state.
-   Verify tests and browser QA fail on any queue mutation during auto-refresh.

## UI Next Shared Dataset Auto-Load Addendum

Date: 2026-06-25

Requested scope: continue integrating legacy Data review behavior into `/ui-next` by making shared review datasets visible as soon as operators open Tools.

Current state:

-   Campaign workbenches can now publish reviewed data, such as scanned group members, to `/ui/tools/datasets`.
-   Tools already has a shared review dataset panel, but operators must remember to click `Refresh shared datasets` before seeing data published from Campaign.
-   Legacy Data tab showed locally saved review datasets immediately after opening the data workspace.
-   Opening Tools should remain read-only for datasets and must not publish, patch, delete, probe write methods, or run Zalo actions.

Implementation direction:

-   Auto-load `GET /ui/tools/datasets` when `ToolsPage` loads alongside API metadata.
-   Normalize unexpected non-array responses to an empty list, preserving the existing empty state.
-   Keep the manual `Refresh shared datasets` button for explicit reloads.
-   Verify initial Tools load performs only read requests for shared datasets and does not mutate dataset rows or Campaign/Phase 1 state.

## UI Next Group Members Shared Dataset Addendum

Date: 2026-06-25

Requested scope: continue integrating legacy Phase 1 group operations into `/ui-next` by replacing the old `Lưu CSV` group-member action with a shared review dataset publish action.

Current state:

-   Legacy `/ui` could save scanned group members from the Nhóm workbench into the Data tab for review after loading or filtering members.
-   `/ui-next` can download the backend `/phase1/group-members.csv` export and Tools already has shared review datasets backed by `/ui/tools/datasets`.
-   Operators still have to switch to Tools and reload CSV manually if they want the currently reviewed scanned-member list available for team review.
-   Publishing must not scan groups, join groups, enqueue actions, send messages, or run action queue work.

Implementation direction:

-   Add an explicit `Lưu dataset thành viên` button in `GroupsWorkbench` beside the scanned-member CSV controls.
-   Publish only the currently loaded and filtered member rows to `/ui/tools/datasets` with stable columns for group, UID, name, gender, source, stage, tags, and timestamps.
-   Disable publish when no member rows are loaded and show the shared dataset title after success.
-   Verify tests and browser QA fail on accidental scan/enqueue/run/send requests during dataset publish.


## UI Next Message Campaign Run-Next Addendum

Date: 2026-06-25

Requested scope: continue integrating old Phase 1 message campaign operations into `/ui-next` by exposing the existing
campaign-level run-next route safely.

Current state:

-   Legacy `/ui` can run approved send-message actions through `POST /phase1/message-campaigns/:campaignId/run-next`
    with optional account, count, delay, and jitter controls.
-   `/ui-next` Message Workbench can dry-run, queue, view stats, approve queued actions, and open queue review, but it
    cannot execute the next approved campaign actions from the campaign stats panel.
-   This route can send real messages, so the first click must only request explicit confirmation and must not post to
    either campaign run-next or action-queue run-next.

Implementation direction:

-   Add a typed `campaignApi.runMessageCampaign(campaignId, body)` helper for the campaign route.
-   Add run controls in the message campaign stats panel: account filter, count, delay, jitter, and a two-step run
    button.
-   Disable running until a loaded campaign has approved actions.
-   Verify tests and browser QA fail on accidental first-click execution or calls to `/phase1/action-queue/run-next`.

## UI Next Phone Lead Detail Addendum

Date: 2026-06-25

Requested scope: continue integrating old Phase 1 operations into `/ui-next` by exposing the existing phone-lead detail
route in the Phone Leads workbench.

Current state:

-   Backend exposes `GET /phase1/phone-leads/:phone` for fetching one normalized phone lead with the latest Zalo UID,
    profile, segment, stage, source, and raw detail fields.
-   `/ui-next` Phone Leads lists, imports, queues resolve actions, and can run explicit live conversion, but it cannot
    refresh one selected phone lead from the detail route before MKT/ops reviews it.
-   Detail lookup must stay read-only and separate from `resolve`, `convert`, and `run-next` workflows.

Implementation direction:

-   Add a typed `campaignApi.phoneLead(phone)` helper for `GET /phase1/phone-leads/:phone`.
-   Add a per-row read-only Detail action in `PhoneLeadsWorkbench`.
-   Upsert the returned lead into the local list and render a JSON detail panel for review.
-   Verify desktop, tablet, and mobile route-mocked browser QA, failing on unexpected resolve/convert/run mutations.

## UI Next Agent Job Detail Addendum

Date: 2026-06-25

Requested scope: continue integrating old Phase 1 operations into `/ui-next` by exposing the existing agent-job detail
route in the Agent Jobs workbench.

Current state:

-   Backend exposes `GET /phase1/agent-jobs/:jobId` for fetching one saved agent job with current input, output,
    dependencies, errors, and action IDs.
-   `/ui-next` Agent Jobs lists jobs and shows JSON from the list response, but it cannot refresh one selected job from
    the detail route before an operator completes, blocks, cancels, or requeues it.
-   The existing lifecycle controls are explicit and should stay that way; opening detail must remain a read-only action
    and must not claim, complete, requeue, or run action-queue work.

Implementation direction:

-   Add a typed `campaignApi.agentJob(jobId)` helper for `GET /phase1/agent-jobs/:jobId`.
-   Add a per-row read-only Detail action next to the JSON action in `AgentJobsWorkbench`.
-   Upsert the returned job into the local list and select it so the JSON panel reflects the latest detailed payload.
-   Verify the UI against route-mocked desktop, tablet, and mobile viewports, failing on unexpected lifecycle mutations.

## UI Next Phase 1 Account Paths Addendum

Date: 2026-06-25

Requested scope: continue making `/ui-next` usable as the replacement for legacy account operations by ensuring Phase 1
account profile/status actions hit the backend routes that actually exist.

Current state:

-   Backend mounts Phase 1 account role, status, profile-set, and apply-profile-set routes under `/phase1`.
-   `/ui-next` Accounts had UI for role, risk status, profile set creation, and profile apply, but the API helper called
    root paths such as `/profile-sets` and `/accounts/:accountId/role`.
-   Existing UI tests mocked the root paths, so the integration bug could pass tests while failing against the real
    server.

Implementation direction:

-   Move only Phase 1 account-operation helpers to `/phase1/...` paths.
-   Keep root account-manager operations such as QR login, cookie login, proxies, delete account, exports, and snapshots
    unchanged.
-   Update API and Accounts UI tests so mocks prove the new frontend calls the real Phase 1 mounted routes.


## UI Next Queue Auto Refresh Addendum

Date: 2026-06-25

Requested scope: continue migrating old Phase 1 queue monitoring behavior into `/ui-next` by adding auto-refresh to the
Queue Workbench.

Current state:

-   Legacy `/ui` queue monitoring can refresh while operators watch running/queued actions.
-   `/ui-next` Queue Workbench supports manual refresh, queue stats, filters, bulk approval, edit, and explicit run
    confirmation, but it does not refresh itself while a campaign run is being monitored.
-   Auto-refresh must stay read-only and must not approve, run, edit, or create actions.

Implementation direction:

-   Add an explicit `Tự làm mới hàng đợi` toggle near the manual queue controls.
-   Poll `GET /phase1/action-queue` and `GET /phase1/action-queue/stats` every 15 seconds while enabled.
-   Skip polling when the page is hidden.
-   Preserve any pending run confirmation while refreshing so an operator does not lose the safety confirmation state.


## UI Next Saved Event CRM Sync Addendum

Date: 2026-06-25

Requested scope: continue migrating Events operations by allowing operators to sync a saved Phase 1 conversation event
to ZaloCRM directly from the saved-events list.

Current state:

-   `/ui-next` now shows saved Phase 1 conversation events from `GET /phase1/conversation-events`.
-   Operators can manually sync an event by copying its ID into the CRM form, but the saved-events row does not expose
    the old console's faster review-to-sync workflow.
-   Sync must remain explicit: opening Events should still only load data, and no CRM mutation should occur until a row
    button is clicked.

Implementation direction:

-   Add a per-event `Đồng bộ CRM` action in the saved-events panel.
-   Reuse the existing typed CRM sync helper with `{ event_id, account_id }`.
-   Track per-event loading/success/error state inline so operators can verify the exact event that was synced.
-   Preserve safe CRM links and the read-only initial load behavior.


## UI Next Saved Conversation Events Addendum

Date: 2026-06-25

Requested scope: continue integrating safe Phase 1 Events operations into `/ui-next` by exposing saved conversation
events from `GET /phase1/conversation-events`.

Current state:

-   Backend stores Phase 1 conversation events when live listener events are saved or when campaign actions record
    conversation outcomes.
-   `/ui-next` Events could save live events, sync saved events to CRM, inspect notifications, and update customer
    stages, but it did not show the saved event list.
-   Operators needed a read-only way to verify stored events before manual CRM sync without falling back to Tools/API.

Implementation direction:

-   Add a typed `listConversationEvents()` helper for `GET /phase1/conversation-events`.
-   Load saved conversation events alongside notifications and stage history in Events ops.
-   Render a full-width read-only saved-events panel with inbound/outbound counts, event metadata, message text, and safe
    CRM links.
-   Opening Events must not sync CRM, create notification tests, or patch customer stages.

## UI Next Campaign Dashboard Addendum

Date: 2026-06-25

Requested scope: continue integrating remaining backend operations into `/ui-next` by surfacing the existing
`GET /phase1/dashboard` snapshot directly inside the Campaign workspace.

Current state:

-   Backend already exposes a consolidated Phase 1 dashboard with account risk, phone leads, group scan progress,
    action queue health, agent jobs, inbox/SLA notifications, and funnel stages.
-   `/ui-next` had a `campaignApi.dashboard()` wrapper but `CampaignPage` did not render the snapshot, so operators had
    to use raw API tooling to see the overview.
-   The dashboard should remain read-only on page load; opening Campaign must not approve, enqueue, run, claim, or mutate
    any campaign state.

Implementation direction:

-   Render a compact Phase 1 dashboard above Campaign goal cards.
-   Show the core operational counts: accounts/risk, phone leads, scanned members, queue health, agent jobs, inbox/SLA,
    notification count, and top funnel stages.
-   Provide a manual refresh action that only reloads `GET /phase1/dashboard`.
-   Verify desktop/tablet/mobile with route-mocked browser QA and no horizontal overflow.

## UI Next Content Review Daily Board Addendum

Date: 2026-06-24

Requested scope: continue improving the MKT content review workflow so saved generated posts are easier to check by
posting date and time before queueing real Zalo posts.

Current state:

-   `/ui-next` can load saved content review items, sort/filter them by `post_date` and `post_time`, edit saved content,
    and apply one saved item to the post queue composer.
-   The saved schedule was still a detail table first, so MKT had to scan rows manually to see per-day volume and missing
    schedule/group metadata.
-   The workflow should remain read-only until an operator explicitly edits saved content or creates queue actions.

Implementation direction:

-   Add a read-only daily schedule board above the saved posting table.
-   Group saved content by `post_date`, list available times, and show warnings for missing time or missing target group.
-   Let reviewers click a day summary to reuse the existing date filter.
-   Keep browser QA route-mocked and block queue/run/send requests.

## UI Next Cookie Login Addendum

Date: 2026-06-24

Requested scope: continue migrating legacy account operations by adding the old cookie/IMEI login flow to `/ui-next`.

Current state:

-   Legacy `/ui` supports `POST /accounts/login` with account id, IMEI, user agent, cookie JSON, optional language, and
    optional proxy.
-   `/ui-next` supports QR login and QR relogin, but operators cannot paste an existing credential bundle into the new
    Accounts hub.
-   Cookie login is sensitive and should stay explicit: no automatic submit, clear validation for JSON parse errors, and
    no QR/EventSource side effects.

Implementation direction:

-   Add a typed `loginWithCookie` wrapper for `POST /accounts/login`.
-   Add a compact Cookie login panel in Accounts near QR login, reusing saved proxy options and existing form styling.
-   Support auto-fill from a credentials JSON blob containing `imei`, `userAgent`, and `cookie`.
-   Refresh accounts/readiness after success and select the logged-in account when returned by the server.

## UI Next Raw Message Review Addendum

Date: 2026-06-24

Requested scope: continue migrating legacy Messages operations by adding local raw-message review actions to the new
`Diagnostics đồng bộ` panel.

Current state:

-   Legacy `/ui` supports raw message pin, note, and hide actions from the message diagnostics list.
-   `/ui-next` now has read-only diagnostics for stats, sync-runs, and filtered raw messages.
-   Operators still lack the local review actions needed to mark important synced messages without returning to legacy UI.

Implementation direction:

-   Add typed helpers for `PATCH /messages/:accountId/:messageId` and `DELETE /messages/:accountId/:messageId`.
-   Add per-message controls in Diagnostics for pin/unpin, internal note save, and hide.
-   Keep actions local to the message store; do not add direct Zalo send, blocking sync, or Phase 1 write calls.
-   Verify mobile because raw-message action rows add multiple buttons and textarea controls inside a narrow ops column.

## UI Next Message Diagnostics Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy message operations into `/ui-next` by exposing the old message sync
diagnostics surface inside the new Messages UI.

Current state:

-   Legacy `/ui` supports per-account message stats, sync-runs, and a raw message list through
    `/messages/:accountId/stats`, `/messages/:accountId/sync-runs`, and `/messages/:accountId`.
-   `/ui-next` Messages already has the higher-level inbox/conversation flow, CRM save, drafts, and background recent
    sync queue.
-   Operators still lack a quick way in `/ui-next` to verify whether the raw message store and recent sync runs look
    healthy before working the inbox.

Implementation direction:

-   Add typed read-only helpers for message stats, sync-runs, and filtered raw message list.
-   Add a compact `Diagnostics đồng bộ` panel under Messages controls with search/thread/direction/hidden filters.
-   Keep this slice read-only: do not add legacy blocking `/messages/:accountId/sync`, send, hide, delete, or per-message
    patch actions.
-   Verify desktop/tablet/mobile layout because the Messages route already has three dense columns.

## UI Next Message Batch Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Phase 1 message operations into `/ui-next` by exposing the old
`POST /phase1/messages/batch` quick batch workflow in the new Campaign message UI.

Current state:

-   Legacy `/ui` supports quick direct-message dry-run and batch queue creation from a UID list or scanned `group_id`.
-   `/ui-next` has the safer multi-account message campaign workflow, campaign stats, approval, and Queue handoff.
-   Operators still lack the legacy single-account quick batch path for small reviewed UID/group-member pools.

Implementation direction:

-   Add typed `messageBatch` API helper and response types for dry-run plus queue creation.
-   Extend `MessageWorkbench` with a compact quick-batch panel for account, group ID or UID list, campaign/template IDs,
    limits, delay/jitter, duplicate-content cap, message text, and attachment paths.
-   Keep execution disabled from this UI: dry-run uses `dry_run:true`; queue creation uses `dry_run:false` and
    `run:false` only.
-   After queue creation, provide Queue handoff filtered to `type=send_message`, `status=approved`, and campaign ID when
    present; do not call `run-next`.

## UI Next Events CRM Ops Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Phase 1 event/CRM operations into `/ui-next` by exposing notification
review and customer-stage review surfaces from the old operational flow.

Current state:

-   Backend already supports `GET /phase1/notifications`, `POST /phase1/notifications/test`,
    `GET /phase1/customer-stage-history`, and `PATCH /phase1/customers/:customerId/stage`.
-   `/ui-next` Events already had listener controls, manual event save, CRM sync, and readiness status.
-   Operators still lacked a safe UI to inspect generated Phase 1 notifications or update customer stages before
    posting/CRM handoff.

Implementation direction:

-   Add typed Events API helpers for notification list/test creation and customer-stage history/update.
-   Add two read-first ops panels under Events: `Thông báo Phase 1` and `Giai đoạn khách hàng`.
-   Keep all writes behind explicit operator clicks; loading Events must not create test notifications, update stages,
    or sync CRM conversations.
-   Verify desktop/tablet/mobile layout because Events already contains dense listener controls and CRM panels.

## UI Next Agent Jobs Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Phase 1 operations into `/ui-next` by exposing the backend
`/phase1/agent-jobs` workflow in the new Campaign UI.

Current state:

-   Backend already supports agent job list/create/claim and lifecycle routes for complete, fail, block, cancel, and
    requeue.
-   `/ui-next` had campaign workbenches for sources, leads, invites, posts, messages, and action queue review, but no
    operator UI for agent jobs.
-   Operators had to fall back to legacy/API tooling to inspect or move agent jobs through their lifecycle.

Implementation direction:

-   Add typed agent job models and `campaignApi` helpers for all explicit agent-job endpoints.
-   Add an `Agent jobs` campaign goal and workbench with filters, KPI summary, create form, lifecycle controls, table,
    and JSON detail.
-   Keep the workflow manual: opening the page must not claim, complete, approve, or run queue actions.
-   Verify desktop/tablet/mobile layout; the wide job table may scroll internally like other ops tables, but the page
    must not overflow horizontally.

## UI Next Account Status Risk Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Phase 1 account operations into `/ui-next` by exposing account status and
risk flag updates from the old UI.

Current state:

-   Legacy `/ui` supports account status updates with `PATCH /accounts/:accountId/status`.
-   The backend accepts status plus `risk_flags`, and the dashboard uses those fields for account risk counts.
-   `/ui-next` now has role/profile-set controls in Accounts detail, but status/risk was still missing.

Implementation direction:

-   Add typed account status/risk API helper.
-   Add `Trạng thái Phase 1` and `Risk flags` controls to `Hồ sơ chiến dịch`.
-   Save status/risk as account metadata only; do not run queue actions.
-   Keep the dense Accounts panel responsive at desktop/tablet/mobile sizes.

## UI Next Account Profile Sets Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Phase 1 account operations into `/ui-next` by exposing account role and
profile-set management from the old UI.

Current state:

-   Legacy `/ui` supports account role updates with `PATCH /accounts/:accountId/role`.
-   Legacy `/ui` supports profile-set creation and applies a profile set by creating an `update_profile` queue action.
-   `/ui-next` had account readiness, QR, proxy, snapshot, export, and bot controls, but no role/profile-set workflow.

Implementation direction:

-   Add typed account role and profile-set API helpers.
-   Add a `Hồ sơ chiến dịch` panel in Accounts detail with role select, profile-set list, create form, and apply action.
-   Keep apply profile-set queue-only: create the backend action but do not run queue actions.
-   Verify desktop/tablet/mobile layout because Accounts detail is dense.

## UI Next Queue Backend Stats Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign operations into `/ui-next` by exposing the backend
`GET /phase1/action-queue/stats` snapshot in the queue review workflow.

Current state:

-   Legacy/backend already exposes action queue stats with total, status counts, and type counts.
-   `/ui-next` Queue Workbench showed local counts derived from `GET /phase1/action-queue`, but did not surface the
    backend snapshot separately.
-   Ops need the backend snapshot while reviewing queue health, without triggering approve/run routes.

Implementation direction:

-   Add a typed `actionQueueStats` API wrapper.
-   Load stats alongside the action queue list and reload both from `Làm mới`.
-   Render a compact backend stats strip with total actions, queued count, failed/blocked count, and top action type.
-   Keep the stats read-only and avoid calling `approve` or `run-next`.

## UI Next Phone Leads Live Convert Addendum

Date: 2026-06-24

Requested scope: continue integrating the legacy phone-lead workflow by exposing `POST /phase1/phone-leads/convert` in
`/ui-next` without making live Zalo account actions easy to trigger accidentally.

Current state:

-   Legacy `/ui` has a direct `Dò SĐT → Zalo` action that imports phone leads and runs resolve actions immediately.
-   `/ui-next` now has the safe phone-lead import and queue-resolve workflow, but not the live convert path.
-   Because convert executes live account work, the new UI should require an explicit confirmation click before calling
    the backend route.

Implementation direction:

-   Add a typed `convertPhoneLeads` API wrapper for `POST /phase1/phone-leads/convert`.
-   Add a `Chạy dò SĐT → Zalo` control to `PhoneLeadsWorkbench` that changes to `Xác nhận dò SĐT → Zalo` on first click.
-   Reset the confirmation state whenever phone/account/source/campaign/segment/limit input changes.
-   After convert returns, refresh the local lead table from `phone_leads` and summarize resolved Zalo UID count.

## UI Next Phone Leads Queue Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign lead operations into `/ui-next` so ops can import phone-number
leads and queue Zalo UID resolution without switching back to `/ui`.

Current state:

-   Legacy `/ui` exposes `GET /phase1/phone-leads`, `POST /phase1/phone-leads/import`, and
    `POST /phase1/phone-leads/resolve`.
-   `/ui-next` can inspect the raw phone-leads dataset from Tools, but Campaign did not have a focused phone-lead
    workflow for import, segmentation, or queue handoff.
-   The safe first slice should be queue-first: import leads and create `resolve_phone` actions, without running the live
    convert workflow.

Implementation direction:

-   Add typed phone-lead API wrappers for list, import, and queue resolve.
-   Add a `Khách SĐT` Campaign goal/workbench with phone textarea, account, source, campaign, segment, limit, and lead
    review table.
-   After queueing resolve actions, provide a handoff button to `Hàng đợi/Kiểm lỗi` filtered to `resolve_phone`.
-   Keep `POST /phase1/phone-leads/convert` out of this slice because it executes live account actions.

## UI Next Group Member CSV Export Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign group operations into `/ui-next` so ops can export scanned group
members for review before invite, friend request, or direct-message workflows.

Current state:

-   Legacy `/ui` exposes `GET /phase1/group-members.csv` with an optional `group_id` filter.
-   `/ui-next` can load scanned group members and enrich gender, but it did not expose the CSV export route.
-   Export should be a download link only; rendering the workbench must not fetch CSV or mutate queue state.

Implementation direction:

-   Add a pure `groupMembersCsvUrl` helper that builds `/phase1/group-members.csv` with optional encoded `group_id`.
-   Add `Tải CSV thành viên` beside `Tải thành viên` in `GroupsWorkbench`, using the current `Nhóm đã quét` filter.
-   Keep the link responsive and styled like existing compact workflow controls.

## UI Next Invite Stats And Events Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign invite operations into `/ui-next` so operators can see the
invite funnel totals and recent workflow events before approving or enqueueing candidates.

Current state:

-   Legacy `/ui` loads `GET /phase1/invite-candidates/stats` and `GET /phase1/invite-events?limit=100` when refreshing
    the invite workflow.
-   `/ui-next` can generate, review, edit, approve, skip, and enqueue invite candidates, but its summary only counted
    currently loaded rows and did not show global funnel totals or event history.
-   This is a read-only integration and should not approve, enqueue, run, or mutate queue state.

Implementation direction:

-   Add typed API wrappers for invite stats and invite events.
-   Render a compact stats row in `InviteWorkbench` with total, pending, approved, queued, ready source/target counts,
    today's generated/sent counts, and top cluster when available.
-   Render a short event timeline for recent invite workflow events.
-   Refresh overview data when candidates are loaded or after invite review actions complete.

## UI Next Group Convert Members Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign group operations into `/ui-next` so ops can run the legacy
inspect-and-scan workflow from pasted group links when they intentionally need immediate member data.

Current state:

-   Legacy `/ui` exposes `POST /phase1/group-candidates/convert-members`, which imports links, runs inspect actions,
    optionally joins groups, runs member scans, and returns scanned group members.
-   `/ui-next` already has safer queued inspect/scan controls plus member review and gender enrichment, but it did not
    expose the combined live workflow.
-   Because the route executes live account actions, the UI should keep it explicit and separate from the queue-only
    `Xếp hàng quét thành viên` control.

Implementation direction:

-   Add a typed `convertGroupCandidateMembers` wrapper for `POST /phase1/group-candidates/convert-members`.
-   Add an explicit `Chạy inspect + quét ngay` button in `GroupsWorkbench` using the existing link, account, campaign,
    source, keyword, pain signal, max-member, and join-before-scan inputs.
-   After the workflow returns, populate the scanned-member table and auto-fill the group filter when only one group was
    scanned.
-   Use route-mocked tests and browser QA to verify the payload and confirm no `/run-next` route is invoked.

## UI Next Group Member Gender Enrichment Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign group operations into `/ui-next` so ops can enrich gender data
for scanned group members before using salutation-aware outreach workflows.

Current state:

- Legacy `/ui` exposes `POST /phase1/group-members/enrich-gender` with a dry-run mode and an update mode backed by
  `getUserInfo`.
- `/ui-next` can queue member scans and view scanned members, but it did not expose the gender enrichment step needed
  before safer personalized messaging.
- The workflow should make the preview/update distinction explicit because update mode calls a live account API.

Implementation direction:

- Add a typed `enrichGroupMemberGender` wrapper for `POST /phase1/group-members/enrich-gender`.
- Add controls in `GroupsWorkbench` for enrichment limit plus `Dò thử giới tính` and `Cập nhật giới tính`.
- Reuse the selected group-member filter and current account field to keep the workflow tied to the member list.
- After update mode, reload the scanned-member table so operators can verify `gender` values before moving to outreach.
- Use route-mocked browser QA so both dry-run and update states are exercised without calling real `getUserInfo`.

## UI Next Group Candidate Scoring Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign group operations into `/ui-next` so ops can manually score group
candidates and set the recommended next action.

Current state:

- Legacy `/ui` can score a group candidate through `POST /phase1/group-candidates/:groupId/score`.
- `/ui-next` can import, inspect, queue member scans, and view scanned members, but it did not expose manual group
  scoring.
- The scoring route updates local candidate data only; it does not run Zalo actions, so it is safe to integrate as a
  setup/review workflow.

Implementation direction:

- Add a typed `scoreGroupCandidate` wrapper for `POST /phase1/group-candidates/:groupId/score`.
- Add scoring controls to `GroupsWorkbench` for activity, leader fit, pain signal, duplicate penalty, and recommended
  action.
- Update the visible candidate row after scoring so operators immediately see the new score/status/recommendation.
- Use route-mocked browser QA to verify the score payload and ensure no execution route is called.

## UI Next Group Members Read-only Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign group operations into `/ui-next` so ops can review members that
were already scanned from Zalo groups.

Current state:

- Legacy `/ui` has a group-member table backed by `GET /phase1/group-members`, plus follow-up buttons for messaging,
  friend requests, group invites, and gender enrichment.
- `/ui-next` can now import groups, queue inspection, and queue `scan_group_member`, but it did not expose the scanned
  member rows needed for MKT/ops review after a scan has run.
- The first safe slice should be read-only; enrichment and outreach actions should remain separate review-first
  integrations.

Implementation direction:

- Add a typed `groupMembers` wrapper for `GET /phase1/group-members` with optional `group_id` filtering.
- Add a compact read-only member section in `GroupsWorkbench` with group filter, client-side member search, and table
  columns for group, UID, name, gender, stage, source, and update time.
- Do not add gender enrichment or outreach buttons in this slice.
- Use route-mocked browser QA so member loading and filtering are exercised without calling real scan/enrich/run routes.

## UI Next Group Member Scan Queue Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign group operations into `/ui-next` so ops can queue group-member
scans from the new `Nhóm` workbench without returning to the old console.

Current state:

- Legacy `/ui` can call `POST /phase1/group-candidates/:groupId/scan-members`, but the legacy UI uses `run:true`,
  which can execute real scan work immediately.
- `/ui-next` already imports group links and queues `inspect_group`, but it did not expose the follow-up
  `scan_group_member` action creation path.
- Operators need the scan setup to remain review-first so a scan action can be checked in Queue before any real Zalo
  group join or member scan is run.

Implementation direction:

- Add a typed `scanGroupMembers` wrapper for
  `POST /phase1/group-candidates/:groupId/scan-members`.
- Extend `GroupsWorkbench` with group ID/link, max member count, and optional join-before-scan controls.
- Force `run:false` from `/ui-next`; the workbench creates a `scan_group_member` queue action only.
- Reuse the existing Campaign form/grid patterns and `inline-checkbox` control so the new scan setup stays compact on
  mobile.
- Add a Queue handoff filtered to returned `campaign_id`, `type=scan_group_member`, and returned status.
- Use route-mocked browser QA for form state and Queue handoff so no real scan, join, or Zalo API execution occurs.

## UI Next Groups Import/Inspect Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign group-source operations into `/ui-next` so ops can import Zalo
group links and queue group inspection without returning to the old console.

Current state:

- Legacy `/ui` exposes a `Nhóm` subview for importing group links, queueing group inspection, scanning members, manual
  scoring, and follow-up outreach.
- `/ui-next` already has `Nguồn nhóm`, direct-message invites, group invites, friend requests, posts, messages, and
  Queue review, but it did not expose the initial group-link intake and `inspect_group` queue workflow.
- The scan/member conversion endpoints can trigger real Zalo API work, so they should be integrated in a later slice
  with stricter operator controls and browser QA.

Implementation direction:

- Add a separate `Nhóm` Campaign goal for link intake and group inspection setup.
- Add typed wrappers for `GET /phase1/group-candidates`, `GET /phase1/group-candidates/progress`,
  `POST /phase1/group-candidates/import`, and `POST /phase1/group-candidates/inspect`.
- Build a focused workbench for group links, account, campaign ID, source ID, keywords, pain signals, and inspection
  limit.
- Force `run: false` from `/ui-next` when queueing `inspect_group`; execution remains in Queue.
- Add a Queue handoff filtered to `campaign_id`, `type=inspect_group`, and returned status.
- Use route-mocked browser QA so link import, inspect queue, and Queue filtering are exercised without writing real
  group candidates or running real Zalo actions.

## UI Next Friend Request Queue Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign friend-request operations into `/ui-next` so ops can preview and
queue `send_friend_request` actions without returning to the old console.

Current state:

- Legacy `/ui` exposes a friend-request batch workflow backed by `GET /phase1/friend-requests/stats` and
  `POST /phase1/friend-requests/batch`.
- `/ui-next` Campaign had queue review and message/group-invite workbenches, but no dedicated setup screen for
  previewing UID friend-request batches.
- Operators needed a safe review surface that could create approved queue actions for MKT/ops checks without running
  real Zalo sends from the Campaign setup page.

Implementation direction:

- Add a separate `Kết bạn` Campaign goal so friend requests are not mixed with direct-message invites or group invites.
- Add typed wrappers for friend-request stats and batch preview/queue routes.
- Build a focused workbench for account, scanned group ID, manual UIDs, limit, delay, jitter, campaign ID, and optional
  friend-request message.
- Force `run: false` from the UI for both preview and queue creation; execution remains in the Queue workflow.
- Add a handoff button to Queue filtered by returned `campaign_id`, `type=send_friend_request`, and returned status.
- Use route-mocked browser QA so the preview/queue/filter flow is exercised without creating real friend-request queue
  data or sending real requests.

## UI Next Group Invite Queue Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign group-invite operations into `/ui-next` so ops can preview and
queue `invite_group` actions without returning to the old console.

Current state:

- Legacy `/ui` exposes `Mời vào nhóm hiện có`, backed by `POST /phase1/group-invites/batch` and
  `GET /phase1/group-invites/stats`.
- `/ui-next` Queue can filter and review `invite_group` actions, but Campaign did not have a dedicated setup screen for
  previewing a UID batch or creating approved `invite_group` queue items.
- The existing `/ui-next` `Kéo thành viên` workbench covers direct-message invite candidates, not the separate
  Zalo group invite action type.

Implementation direction:

- Add a separate `Mời nhóm` Campaign goal so operators do not confuse direct-message invites with `invite_group`.
- Add typed wrappers for group invite stats and batch preview/queue routes.
- Build a focused workbench for account, target group ID, optional scanned source group, manual UIDs, limit, delay,
  jitter, and campaign ID.
- Force `run: false` from the UI; the workbench may preview and create approved queue actions but must not execute
  invites.
- Add a handoff button to Queue filtered by `campaign_id`, `type=invite_group`, and returned status.
- Verify route-mocked tests, full UI tests/build, browser QA at 1440x900, 768x1024, and 390x844, and document that no
  real invite was sent.

## UI Next Source Group Bulk Import Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy Campaign source-group management into `/ui-next` so ops can import a
reviewed batch of source groups without returning to the old console.

Current state:

- Legacy `/ui` exposes `Import nhóm nguồn` backed by `POST /phase1/invite-source-groups/import`.
- `/ui-next` `Chiến dịch -> Nguồn nhóm` can create/edit/delete one source group and map source groups to target groups.
- The new Source Groups workbench did not expose the bulk import route, so reviewed source lists still required old UI
  handoff.
- The one-by-one source form also used the UI-only `source_group_link` field, while the backend route expects
  `source_link`.

Implementation direction:

- Add a typed `campaignApi.importSourceGroups()` wrapper for the existing backend route.
- Add a pasted CSV/TSV/JSON bulk import block inside Source Groups using the existing campaign row parser.
- Normalize `source_group_link` to backend `source_link` before import so older pasted data still works.
- Update the source form to send `source_link` and render either backend `source_link` or local `source_group_link`.
- Keep the workflow review-only: import source metadata only, with no invite generation, queue creation, approval, run,
  messaging, or posting side effects.
- Verify targeted API/workbench tests, full UI tests/build, browser QA at 1440x900, 768x1024, and 390x844, and no
  horizontal overflow.

## UI Next Proxy Shortcut Addendum

Date: 2026-06-24

Requested scope: continue removing confusing legacy/setup gaps from `/ui-next` so operators can reach proxy settings
from the app shell without returning to the old UI.

Current state:

- The left account rail shows a persistent `Proxy & thiết lập` button.
- The Account Operations page already contains the full proxy workflow for saved proxies, applying/removing proxy, and
  QR login proxy selection.
- The shell shortcut was a dead button, so operators could click it and see no change.

Implementation direction:

- Make the shell shortcut route to the `Tài khoản` module.
- Add a stable focus target to the `Proxy tài khoản` panel.
- After route change, scroll and focus the proxy panel without triggering proxy apply/delete requests.
- Preserve existing button, panel, and account-page visual patterns.
- Verify desktop/tablet/mobile layout, focus visibility, no horizontal overflow, no console warnings/errors, and no
  mutating proxy request from the shortcut.

## UI Next Messages CRM Save Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy inbox/CRM functionality into `/ui-next` so operators can save a reviewed
conversation to Phase 1/ZaloCRM without returning to the old UI.

Current state:

- Legacy `/ui` has `Lưu CRM`, which stores the selected chat as a Phase 1 Zalo event and then calls the ZaloCRM
  conversation sync endpoint.
- `/ui-next` Messages already supports inbox filters, thread state, background recent sync, AI suggestions, and draft
  review.
- The Messages workspace did not expose the save-to-CRM workflow, leaving CRM handoff dependent on legacy UI.

Implementation direction:

- Add typed Messages API helpers for `POST /phase1/webhooks/zalo-event` and
  `POST /phase1/zalo-crm/sync-conversation`.
- Place a `Lưu CRM` action in the selected conversation workspace beside the handled/unhandled controls.
- Require an explicit click before any Phase 1 or CRM request is sent.
- Save the latest loaded thread message, falling back to the conversation `latest_message` when the thread is still
  loading.
- Treat missing ZaloCRM config as a local-save success state and show a clear status message.
- Verify mocked request bodies, no accidental save before click, responsive layout at 1440x900, 768x1024, and 390x844,
  and no browser console warnings/errors.

## UI Next Account Readiness Board Addendum

Date: 2026-06-24

Requested scope: continue moving legacy account-management overview capabilities into `/ui-next` so operators can
check all accounts without opening the old Account Manager board.

Current state:

- Legacy `/ui` has an account overview board backed by `GET /ui/accounts/manage`.
- The board shows online/offline state, snapshot friend/group counts, account condition, Zalo MCP, PayOS MCP, and bot
  runtime at a glance.
- `/ui-next` Account Operations already has list/detail/snapshot/proxy/bot workflows, but the team-level readiness
  board was still missing.

Implementation direction:

- Add a typed overview API wrapper for `GET /ui/accounts/manage`.
- Load the overview when Account Operations opens and expose an explicit refresh action.
- Render one responsive readiness card per account with status badge, snapshot counts, MCP chips, bot state, and
  account condition.
- Allow selecting an account from the readiness board without triggering destructive operations.
- Verify responsive layout at 1440x900, 768x1024, and 390x844 with no horizontal overflow or console errors.

## UI Next Account Friend Removal Addendum

Date: 2026-06-24

Requested scope: continue integrating remaining legacy account-management functions into `/ui-next` so operators do
not need to open the old account workflow.

Current state:

- `/ui-next` Account Operations already covers QR login/relogin, account filters, safe account deletion, snapshot sync,
  backend snapshot export, bot runtime controls, and proxy management.
- The account safe-actions panel still links to `Mở workflow tài khoản trong UI cũ`.
- Legacy account manager supports removing a saved friend through `POST /ui/accounts/manage/:accountId/friends/remove`,
  but `/ui-next` only previews friends and cannot start that guarded operation.

Implementation direction:

- Add a typed account operation for removing one friend from the selected account snapshot.
- Surface destructive friend removal beside each previewed friend only after snapshot data is loaded.
- Require a second explicit confirmation before posting to `/friends/remove`.
- Update the visible snapshot from the backend response and keep the operation disabled for offline accounts.
- Remove the account workflow link to legacy `/ui`.
- Verify no accidental POST happens before confirmation, responsive row layout at 1440x900, 768x1024, and 390x844, and
  no browser console errors.

## UI Next Events ZaloCRM Readiness Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui-next` dependency on legacy listener/CRM tooling by replacing the Events
`Advanced listener in UI cũ` fallback with the ZaloCRM readiness information that legacy Phase 1 CRM shows.

Current state:

- `/ui-next` Events Monitor can connect/disconnect the listener, filter event types, save listener events to Phase 1,
  sync saved events to ZaloCRM, and manually sync an existing event ID.
- The page still links back to legacy `/ui` for advanced listener work even though the remaining visible legacy CRM
  dependency is mostly configuration visibility.
- Backend `GET /phase1/zalo-crm/config` already exposes base URL readiness, sync path, mock mode, auth-header flags,
  and timeout.

Implementation direction:

- Add a typed Events API wrapper for `/phase1/zalo-crm/config`.
- Load CRM readiness when Events Monitor opens and provide an explicit refresh control.
- Show base URL, sync path, mock mode, auth flags, timeout, and readiness badge in the Listener control panel.
- Remove the `Advanced listener in UI cũ` link from Events Monitor.
- Verify the config card, no legacy link, responsive layout, and console health at 1440x900, 768x1024, and 390x844.

## UI Next Tools Write Method Confirmation Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui-next` dependency on legacy API tooling by allowing write methods to run from
API & Tools Hub only after an explicit operator confirmation.

Current state:

- `/ui-next` API & Tools Hub can load backend method metadata, run read-only probes, save probe responses as datasets,
  inspect shared datasets, and manage MCP connection state.
- Non-read-only/write methods are selected from the same method catalog but the runner blocks them completely with a
  legacy-workflow instruction.
- The backend generic API runner already supports `POST /api/:accountId/:method`; the missing parity is the guarded UI
  flow, not a new backend route.

Implementation direction:

- Keep read-only probes unchanged and disabled for write methods.
- Replace the legacy write-method block with a warning card, labeled `Write confirmation` input, and a separate danger
  action for `Run confirmed write method`.
- Require the exact operator phrase `RUN WRITE METHOD` before enabling the write action.
- Reset confirmation whenever the selected method, selected account, or args JSON changes.
- Reuse the existing response/history/dataset pipeline after a confirmed method call.
- Verify the guard with tests so no write request is sent before confirmation, then verify layout at 1440x900,
  768x1024, and 390x844 without clicking a real write request against live Zalo accounts.

## UI Next AI MCP Session Controls Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui-next` dependency on the legacy `/ui` by moving Advanced MCP controls into the
AI Operations page.

Current state:

- `/ui-next` AI Operations can configure LLM settings, inspect usage, run chat smoke tests, and show selected-account
  MCP readiness.
- Zalo MCP and PayOS MCP connect/disconnect controls still live behind the legacy `Advanced MCP in UI cũ` link.
- Backend routes already exist for Zalo MCP status/connect/disconnect and PayOS MCP status/connect/disconnect.
- The AI status metric row lacks the card styling used by Events/Tools, making labels read cramped at some widths.

Implementation direction:

- Add typed AI API wrappers for `/ui/mcp/zalo/status`, `/ui/mcp/payos/status`, `/ui/mcp/connect`,
  `/ui/mcp/disconnect/:id`, `/ui/mcp/payos/connect`, and `/ui/mcp/payos/disconnect`.
- Load Zalo and PayOS MCP status separately in AI Operations.
- Replace the legacy Advanced MCP link with session cards for the selected Zalo account and global PayOS MCP.
- Keep connect/disconnect explicit and refresh MCP readiness after each action.
- Standardize AI status metric cards and stack MCP session cards on tablet/mobile.
- Verify connect/disconnect behavior and responsive layout at 1440x900, 768x1024, and 390x844.

## UI Next New Account QR Login Addendum

Date: 2026-06-24

Requested scope: continue making `/ui-next` usable without falling back to the legacy `/ui` for first account login.

Current state:

- `/ui-next` Account Operations can relogin existing accounts with QR and manage proxy/sync/export/runtime tasks.
- When there are no accounts, the shell still tells operators to use `/ui` for login or QR recovery.
- The backend already exposes `GET /accounts/login/qr` as an SSE QR login route, but the new UI has no first-login
  control wired to it.

Implementation direction:

- Reuse the existing QR panel as a safe confirm-before-stream component for both first login and relogin.
- Add a typed new-account QR URL builder with optional proxy query support.
- Render a new-account QR login panel above the account list, including proxy selection from saved proxies.
- Refresh accounts after a successful `done` event and select the returned account when present.
- Update empty-account copy so `/ui-next` points operators to the new QR panel instead of the old UI.
- Verify EventSource URL, QR/done states, account refresh behavior, and responsive layout at 1440x900, 768x1024, and
  390x844.

## UI Next Queue Action Edit Addendum

Date: 2026-06-24

Requested scope: continue making `/ui-next` usable for Marketing review by letting reviewers correct queued actions
before approve/run, instead of deleting and recreating jobs.

Current state:

- `/ui-next` Campaign -> Hàng đợi/Kiểm lỗi can filter queue items, approve queued items, run an action, run next by
  account, and inspect raw JSON.
- Reviewers cannot correct account, campaign, template, target, or payload once an action is queued.
- Content/post/message/invite review needs a safe correction step that does not automatically approve or execute.

Implementation direction:

- Add `PATCH /phase1/action-queue/:actionId` for `queued` and `approved` actions only.
- Allow only account, campaign, template, target, and payload edits; reject status changes and unsupported fields.
- Recompute `content_hash` after edits while preserving action type, status, timestamps, and approval/run flow.
- Add a typed `campaignApi.updateAction()` wrapper.
- Add an inline QueueWorkbench editor with labeled fields and JSON payload validation.
- Verify the route, UI save behavior, review-only semantics, console health, and responsive layout at 1440x900,
  768x1024, and 390x844.

## UI Next Content Library Edit Addendum

Date: 2026-06-24

Requested scope: continue making `/ui-next` usable for Marketing review by letting reviewers correct saved generated
post content and schedule metadata before queueing a real group post.

Current state:

- `/ui-next` Campaign -> Đăng bài can load saved content review items as a posting schedule, filter by date/search,
  and apply a saved item to the post queue composer.
- Saved content items cannot be corrected after finalization without going back to the source Sheet or editing store data.
- Marketing needs to adjust post date, time, target group, audience note, final content, and review note before handing
  the content to queue review.

Implementation direction:

- Add `PATCH /content-review/library/:id` for review-safe metadata/content updates with 404 on missing ids and 400 on
  invalid empty required content.
- Add a typed `campaignApi.updateContentReviewItem()` wrapper.
- Add an inline saved-content edit form in PostWorkbench next to the posting schedule table.
- Keep the flow review-only: saving updates the content library; it must not create, approve, run, or post queue
  actions.
- Verify route persistence, UI edit/save state, table refresh, API-backed data, console health, and responsive layout at
  1440x900, 768x1024, and 390x844.

## UI Next Tools Shared Dataset Column Management Addendum

Date: 2026-06-24

Requested scope: continue making the shared Tools dataset review workspace usable by letting reviewers adjust column
names and shape before Marketing checks or schedules the real post data.

Current state:

- `/ui-next` Tools can edit existing shared dataset cell values, add/remove rows, rename datasets, delete datasets, and
  export CSV.
- Reviewers still cannot rename a column, add a missing review column, or remove stale source columns from the shared
  server-backed review copy without leaving the UI.
- The workflow must remain review-only and must not create queue actions, send messages, invite users, or post content.

Implementation direction:

- Add draft-only column controls above the editable shared dataset table: rename, add, and remove columns.
- Keep `Save shared rows` as the only persistence action and send both normalized columns and rows when the column
  shape changes.
- Reject empty or duplicate column names before calling the server, and keep at least one column in the draft.
- Extend `PATCH /ui/tools/datasets/:id` to accept validated `columns` updates while preserving the existing review
  metadata.
- Verify route persistence, API wrapper behavior, UI save state, console health, and responsive layout at 1440x900,
  768x1024, and 390x844.

## UI Next Tools Shared Dataset Row Management Addendum

Date: 2026-06-24

Requested scope: continue making the shared Tools dataset review workspace usable by letting reviewers adjust row count
before saving the server-backed review copy.

Current state:

- `/ui-next` Tools can edit existing shared dataset cell values, rename datasets, delete datasets, and export CSV.
- Reviewers still cannot add a missed row or remove a stale row from the shared review copy without leaving the UI.
- The workflow must remain review-only and must not create queue actions, send messages, invite users, or post content.

Implementation direction:

- Add draft-only row controls to the editable shared dataset table: add a blank row and remove a selected row.
- Keep `Save shared rows` as the only persistence action and continue using `PATCH /ui/tools/datasets/:id` with full
  rows.
- Prevent deleting the last remaining row so the UI stays aligned with the backend non-empty rows validation.
- Keep row action controls visible inside horizontally scrollable tables, especially on 390px mobile.
- Verify UI behavior, route persistence for row count changes, console health, and responsive layout at 1440x900,
  768x1024, and 390x844.

## UI Next Tools Shared Dataset Row Edit Addendum

Date: 2026-06-24

Requested scope: continue making the shared Tools dataset review workspace usable for Marketing by allowing reviewers to
correct published dataset row values before real posting or team handoff.

Current state:

- `/ui-next` Tools can publish, refresh, preview, download, delete, and rename shared datasets.
- Reviewers can label a shared batch, but cannot correct obvious row-level mistakes in the server-backed review copy.
- The workflow must remain review-only and must not create queue actions, send messages, invite users, or post content.

Implementation direction:

- Extend `PATCH /ui/tools/datasets/:id` to accept non-empty `rows` updates while preserving existing columns.
- Add a typed `toolsApi.updateSharedDatasetRows()` wrapper.
- Replace the active shared dataset preview table with labeled editable cell inputs and a disabled-until-dirty
  `Save shared rows` action.
- Keep the table horizontally contained on small screens and keep labels accessible for focused cell editing.
- Verify route persistence, API wrapper behavior, UI save state, console health, and responsive layout at 1440x900,
  768x1024, and 390x844.

## UI Next Tools Shared Dataset Rename Addendum

Date: 2026-06-24

Requested scope: finish the shared Tools dataset maintenance gap by letting Marketing reviewers rename published
datasets after they are loaded into the server-backed review workspace.

Current state:

- `/ui-next` Tools can publish, refresh, preview, download, and delete shared datasets.
- Shared dataset titles may be generated from source methods such as `phase1_phoneLeads`, which is not always clear for
  team review.
- Reviewers need a safe metadata edit without changing table rows or triggering any outbound action.

Implementation direction:

- Add `PATCH /ui/tools/datasets/:id` for title-only updates with 400 on empty titles and 404 on missing ids.
- Preserve dataset rows, columns, account metadata, and published timestamp; add `updatedAt` for renamed records.
- Add a typed `toolsApi.renameSharedDataset()` wrapper.
- Add a labeled title input and `Rename shared dataset` action in the active shared dataset preview.
- Verify route persistence, API wrapper behavior, UI state update, disabled unchanged-title state, console health, and
  responsive layout at 1440x900, 768x1024, and 390x844.

## UI Next Tools Shared Dataset Delete Addendum

Date: 2026-06-24

Requested scope: continue closing the shared Tools dataset handoff by letting Marketing reviewers remove stale published
datasets from the server-backed workspace after review.

Current state:

- `/ui-next` Tools can publish local datasets, refresh shared datasets, preview them, and download CSV exports.
- Shared records persist in `DATA_DIR/ui-tool-datasets.json`, but operators cannot remove stale server records from
  `/ui-next`.
- The action is destructive, so it should remain explicit, selected-record scoped, and separate from any send/post/invite
  workflow.

Implementation direction:

- Add `DELETE /ui/tools/datasets/:id` with a 404 response for missing records.
- Add a typed `toolsApi.deleteSharedDataset()` wrapper.
- Add a danger action for the active shared dataset that removes it from the server and updates the shared list/empty
  state without touching browser-local datasets.
- Keep the workflow review-maintenance only: no queue creation, approval, sending, inviting, or posting.
- Verify the route, API wrapper, UI delete flow, empty state, console health, and responsive layout at 1440x900,
  768x1024, and 390x844.

## UI Next Tools Shared Dataset Review Addendum

Date: 2026-06-24

Requested scope: continue the shared Tools dataset handoff by letting Marketing/team members load and inspect published
datasets from the server workspace inside `/ui-next`.

Current state:

- `/ui-next` Tools can save browser-local datasets and publish one selected dataset to `/ui/tools/datasets`.
- The server route can persist and list shared datasets, but `/ui-next` did not expose a review list/preview for those
  shared records.
- Browser QA context may return stale mocked shapes during repeated QA sessions, so the shared list must not blank the
  page if the response payload is malformed.

Implementation direction:

- Add a `GET /ui/tools/datasets` wrapper in `toolsApi`.
- Add a `Shared review datasets` panel with explicit refresh, dataset list, active preview table, and CSV download.
- Keep the workflow review-only: no queue creation, approval, sending, inviting, posting, or server-side deletion.
- Normalize non-array shared dataset responses to an empty list so malformed/stale responses show an empty state instead
  of crashing the Tools module.
- Verify API wrapper, UI loading, malformed response guard, Vite dev proxy coverage, server route shape, console health,
  and responsive layout at 1440x900, 768x1024, and 390x844.

## UI Next Tools Shared Dataset Publish Addendum

Date: 2026-06-24

Requested scope: continue making `/ui-next` usable for Marketing review by letting operators publish a selected local
Tools dataset to a shared server-backed workspace.

Current state:

- `/ui-next` Tools can save, preview, export, delete, and load Phase 1 datasets locally in the browser.
- Local browser datasets are not visible to another teammate or another browser session.
- MKT review still needs a shared handoff surface before real posting/sending workflows.

Implementation direction:

- Add a read-only review-oriented server route at `/ui/tools/datasets`.
- Store published datasets in a separate JSON file under `DATA_DIR`, without changing the main store schema.
- Add a `Publish shared dataset` action for the active local dataset.
- Keep publish separate from queue approval, sends, invites, and posts.
- Verify API wrapper behavior, route persistence, browser publish workflow, console health, and responsive layout at
  1440x900, 768x1024, and 390x844.

## UI Next Tools Phase 1 Quick Loaders Addendum

Date: 2026-06-24

Requested scope: continue closing the legacy Data workspace parity gap by bringing the remaining Phase 1 quick dataset
loaders from `/ui` into `/ui-next` Tools.

Current state:

- Legacy `/ui` Data has quick loaders for phone leads, group candidates, group members, action queue, and conversation
  events.
- `/ui-next` Tools already supports the action queue loader plus local dataset preview/export/delete.
- Operators still need legacy `/ui` for the other four Phase 1 review datasets.

Implementation direction:

- Add read-only quick loaders for `Khách SĐT`, `Nhóm ứng viên`, `Thành viên nhóm`, and `Sự kiện hội thoại`.
- Reuse the existing `GET /phase1/*` endpoints and the current local dataset normalization/persistence flow.
- Keep all loaders client-side and review-only; do not add queue mutation, approval, send, or post behavior.
- Verify all five quick loaders together, localStorage persistence, responsive button wrapping, table scroll behavior,
  and console health at 1440x900, 768x1024, and 390x844.

## UI Next Tools Phase 1 Dataset Loader Addendum

Date: 2026-06-24

Requested scope: continue closing the legacy Data workspace parity gap by letting operators pull reviewed Phase 1
campaign data directly into `/ui-next` Tools without copying from legacy `/ui`.

Current state:

- Legacy `/ui` Data exposes quick Phase 1 dataset loaders, including the action queue.
- `/ui-next` Tools can save, preview, export, and delete local probe datasets, but it cannot import Phase 1 datasets
  directly.
- The action queue is a safe first loader because the operation is read-only and supports Marketing review before real
  sending/posting work.

Implementation direction:

- Add a read-only Phase 1 dataset loader section inside the Local datasets panel.
- Start with `Hàng đợi thao tác`, backed by `GET /phase1/action-queue`.
- Normalize the returned rows through the existing local dataset table builder and persist under the existing UI Next
  dataset storage key.
- Keep this slice client-side/read-only. Other Phase 1 quick loaders remain separate follow-up work.
- Verify the loader, localStorage persistence, table preview, console health, and responsive behavior at 1440x900,
  768x1024, and 390x844.

## UI Next Tools Dataset Delete Addendum

Date: 2026-06-24

Requested scope: continue closing the legacy Data workspace parity gap by letting operators remove stale local datasets
from `/ui-next` Tools.

Current state:

- Legacy `/ui` Data exposes an active dataset delete action.
- `/ui-next` Tools can save, preview, and export local probe datasets, but stale datasets accumulate until browser
  storage is manually cleared.

Implementation direction:

- Add a destructive `Delete selected dataset` action beside CSV download.
- Remove only the selected dataset from the UI Next localStorage dataset list.
- Return the panel to the empty state when the last dataset is deleted.
- Verify save -> delete behavior, hidden download action after delete, console health, and desktop/tablet/mobile
  responsiveness.

## UI Next Tools Local Datasets Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui` fallback dependence by bringing a lightweight version of the legacy Data
workspace into `/ui-next` Tools.

Current state:

- Legacy `/ui` can detect tabular tool/API responses, store datasets locally, preview rows, and export CSV.
- `/ui-next` Tools can run read-only probes and keep probe history, but it has no dataset workspace.
- Operators who need to hand a scanned/probed result to Marketing still have to copy JSON or return to legacy `/ui`.

Implementation direction:

- Detect array/object read-only probe responses that can be represented as rows and columns.
- Add a client-side `Save response as dataset` action after a successful probe.
- Persist saved datasets in browser localStorage under a UI Next-specific key.
- Add a Local datasets panel with saved dataset list, table preview, and CSV download.
- Keep this slice local/read-only; do not add write method execution or backend persistence.
- Verify save, preview, persistence, CSV export, local-date filename, console health, and responsive behavior at
  1440x900, 768x1024, and 390x844.

## UI Next AI Chat History Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui` fallback dependence by preserving basic AI chat smoke history in `/ui-next`.

Current state:

- Legacy `/ui` keeps chat sessions locally and offers controls to clear/delete chat history.
- `/ui-next` AI Operations loses chat messages when the page is refreshed or remounted.
- `/ui-next` also lacks an explicit clear action for the Chat smoke panel.

Implementation direction:

- Store user/assistant chat smoke messages in localStorage under a UI Next-specific key.
- Scope stored messages by selected `accountId`.
- Restore stored messages when the selected account is available.
- Add an explicit `Clear chat` action that clears messages, tool events, and the selected account storage entry.
- Verify reload/remount persistence and clear behavior with mocked chat responses and responsive browser QA.

## UI Next AI Chat Tool Events Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui` fallback dependence by showing MCP/tool-call debug events returned by
`/ui/chat` inside `/ui-next` AI Operations.

Current state:

- Backend `/ui/chat` streams `tool_call`, `tool_result`, `llm_done`, and `error` events.
- Legacy `/ui` renders tool call/result blocks during chat agent runs.
- `/ui-next` AI Operations only shows the user/assistant messages and event count, so operators cannot inspect tool
  calls without returning to legacy `/ui`.

Implementation direction:

- Capture `tool_call`, `tool_result`, and `error` events from the existing `aiApi.chat()` stream result.
- Render a compact tool event timeline below the chat log with event type, tool name, payload/result, and duration.
- Clear stale tool events before each new send.
- Keep this as display-only; no direct tool execution is added in this slice.
- Verify with mocked SSE chat events and responsive browser QA.

## UI Next AI OpenRouter Advanced Config Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui` fallback dependence by moving OpenRouter advanced routing config into
`/ui-next` AI Operations.

Current state:

- Backend already accepts `referer`, `appTitle`, and `openRouter` routing config in `PUT /ui/llm/config`.
- Legacy `/ui` exposes HTTP Referer, App title, OpenRouter order/only, fallback, data collection, require parameters,
  and ZDR controls.
- `/ui-next` AI Operations only exposes provider, model, base URL, API key, temperature, and max tokens.

Implementation direction:

- Load advanced OpenRouter fields from `GET /ui/llm/config`.
- Add compact controls in the existing Provider config panel.
- Save advanced fields through the existing `aiApi.saveConfig()` path.
- Parse CSV provider lists into arrays and preserve explicit boolean choices for fallback, require parameters, and ZDR.
- Verify save payloads with tests and browser QA without writing real LLM config.

## UI Next AI OpenRouter Key Usage Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui` fallback dependence by exposing the existing OpenRouter key usage reader in
`/ui-next` AI Operations.

Current state:

- Backend already exposes `GET /ui/llm/openrouter/key`.
- Legacy `/ui` loads OpenRouter key usage in the AI usage panel.
- `/ui-next` AI Operations shows local LLM usage counters and reset controls, but cannot inspect provider key usage.

Implementation direction:

- Add a typed `aiApi.openRouterKeyUsage()` wrapper for `GET /ui/llm/openrouter/key`.
- Add a manual `Refresh key usage` action inside the Usage & readiness panel.
- Render legacy parity fields: label, usage, daily/monthly usage, limit remaining, and limit reset.
- Keep the action explicit. Opening AI Operations must not call the OpenRouter key endpoint.
- Handle empty provider responses with a clear empty state instead of showing stale data.
- Verify with mocked endpoint data and responsive browser QA.

## UI Next AI Usage Reset Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui` fallback dependence by exposing the existing LLM usage reset action in
`/ui-next` AI Operations.

Current state:

- Backend already exposes `POST /ui/llm/usage/reset`.
- `/ui-next` AI Operations loads usage totals, today usage, config, MCP status, and chat smoke.
- `aiApi.resetUsage()` exists, but the UI does not expose a reset action, so operators must return to legacy `/ui` or
  call the route manually.

Implementation direction:

- Add a visible `Reset usage` action to the Usage & readiness panel.
- Require a second confirmation click before calling `POST /ui/llm/usage/reset`.
- Update usage counters from the reset response and show an inline status message.
- Keep the action explicit. Opening AI Operations or clicking the first reset button must not call the reset route.
- Verify with mocked config/usage/MCP routes and responsive browser QA.

## UI Next Events Manual ZaloCRM Sync Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui` fallback dependence by moving the legacy manual ZaloCRM sync form into
`/ui-next` Events Monitor.

Current state:

- Legacy `/ui` Phase 1 exposes a manual `event_id` + `account_id` form for `POST /phase1/zalo-crm/sync-conversation`.
- `/ui-next` Events Monitor can save captured listener events to Phase 1 and sync those saved event cards to ZaloCRM.
- Operators still need legacy `/ui` when they already have a Phase 1 event ID but the event is not present in the live
  `/ui-next` listener log.

Implementation direction:

- Reuse the existing typed `syncListenerEventToCrm` wrapper.
- Add a compact manual CRM sync form inside the Events listener control panel.
- Default account ID to the selected account, while still allowing operators to edit it for historical events.
- Keep the action explicit. Opening Events Monitor must not call the CRM sync route.
- Verify with mocked accounts, mocked CRM sync route, and responsive browser QA.

## UI Next Tools Zalo MCP Controls Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui` fallback dependence by moving the legacy Zalo MCP connect/disconnect controls
into `/ui-next` API/Công cụ.

Current state:

- Legacy `/ui` can connect and disconnect Zalo MCP for an account through `/ui/mcp/connect` and
  `/ui/mcp/disconnect/:id`.
- `/ui-next` API/Công cụ can inspect method metadata, run read-only API probes, show local probe history, show MCP
  readiness, and list MCP tools when they are already connected.
- Operators still need legacy `/ui` to connect or disconnect Zalo MCP before the new Tools hub can show account tools.

Implementation direction:

- Add typed wrappers for `POST /ui/mcp/connect` and `DELETE /ui/mcp/disconnect/:id`.
- Render one selected-account MCP control inside the existing `MCP tools` panel.
- Keep the action explicit. Opening `/ui-next` must not connect or disconnect MCP automatically.
- Refresh MCP status and tool list after connect/disconnect.
- Do not add arbitrary MCP tool execution in this slice because the legacy UI does not expose a safe direct tool-call
  route for operators.

## UI Next Events ZaloCRM Sync Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui` fallback dependence by adding the legacy listener-event ZaloCRM sync action to
`/ui-next` Events Monitor.

Current state:

- Legacy `/ui` can save a listener event into Phase 1 and then call `POST /phase1/zalo-crm/sync-conversation`.
- `/ui-next` can capture listener events and save business events to `POST /phase1/webhooks/zalo-event`.
- `/ui-next` does not yet expose the follow-up CRM sync action, so operators must return to legacy UI for that step.

Implementation direction:

- Add a typed wrapper for `POST /phase1/zalo-crm/sync-conversation`.
- Keep CRM sync explicit per event. Receiving a live event must not auto-save, auto-sync, enqueue, send, or run anything.
- Enable the CRM sync action only after the event has been saved and the saved Phase 1 event has an `event_id` and
  `account_id`.
- Show per-event loading/success/error state inline for both save and sync actions.
- Verify the workflow with mocked EventSource, mocked Phase 1 save, mocked CRM sync, and responsive browser QA.

## UI Next Events Phase1 Save Addendum

Date: 2026-06-24

Requested scope: continue reducing `/ui` fallback dependence by moving the legacy listener-event save action into
`/ui-next` Events Monitor.

Current state:

- Legacy `/ui` can save a captured listener event to `POST /phase1/webhooks/zalo-event`.
- `/ui-next` can connect to `/api/:accountId/listen`, display event payloads, filter event types, disconnect, and clear
  logs, but captured events cannot be handed into Phase 1 review/CRM data from the new UI.
- The new action must be explicit per event. Receiving a live event must not save automatically, sync CRM, enqueue any
  action, or run anything.

Implementation direction:

- Add a typed wrapper for `POST /phase1/webhooks/zalo-event`.
- Normalize listener payloads using the same account/thread/message fallback keys as legacy `/ui`.
- Render `Lưu Phase 1` only for business events, not system events such as `ready`, `ping`, `connected`, `disconnected`,
  or `error`.
- Show per-event loading/success/error state inline.
- Verify Events Monitor across desktop, tablet, and mobile with a mocked EventSource and mocked Phase 1 route.

## UI Next Messages Editable AI Instruction Addendum

Date: 2026-06-24

Requested scope: make the `/ui-next` message AI draft suggestion usable for different MKT reply contexts by letting
operators edit the AI instruction before generating the draft.

Current state:

- `/ui-next` can call `/messages/:accountId/thread/:threadType/:threadId/ai-suggest` and fill the draft editor.
- The instruction is fixed to a conservative default, so operators cannot ask for a context-specific emphasis such as
  stock availability, posting schedule, or no hard sell.
- The instruction control must stay inside the review-only draft composer. Editing the instruction must not save drafts,
  send messages, or enqueue actions.

Implementation direction:

- Add an editable `Hướng dẫn AI` textarea to the selected-conversation draft panel.
- Seed it with the conservative default instruction and reset it when the selected conversation changes.
- Pass the edited instruction to the AI suggestion API; fall back to the default when the field is blank.
- Keep the existing review reminder, draft save/delete behavior, and no-send guarantee unchanged.
- Verify desktop, tablet, and mobile composer layout after adding the extra textarea.

## UI Next Messages AI Draft Suggestion Addendum

Date: 2026-06-24

Requested scope: continue closing `/ui-next` message workflow parity by adding the legacy AI reply suggestion route to
the draft composer.

Current state:

- Legacy `/ui` exposes `POST /messages/:accountId/thread/:threadType/:threadId/ai-suggest` for operator-assisted reply
  drafting.
- `/ui-next` can load conversations, inspect threads, save drafts, and delete drafts, but operators still have to write
  reply drafts manually.
- AI suggestions must remain review-only. The new UI must not send messages, save drafts, or call the suggestion route
  when a thread is merely selected.

Implementation direction:

- Add a typed API wrapper for the AI suggestion route with encoded account/thread IDs.
- Add an explicit `Gợi ý AI` action inside `DraftComposerPanel`.
- Fill the textarea with the returned suggestion and show a reminder that the operator must review before saving.
- Keep save/delete/send behavior unchanged; no queued action or real message should be created by suggestion alone.
- Verify desktop, tablet, and mobile layouts keep the composer usable without horizontal overflow.

## UI Next Account Snapshot Detail Addendum

Date: 2026-06-24

Requested scope: continue closing `/ui-next` account parity by letting operators inspect saved account snapshots without
returning to legacy `/ui`.

Current state:

- Legacy `/ui` can open `/ui/accounts/manage/:accountId` and show the account snapshot, including saved friends/groups.
- `/ui-next` can sync snapshots and export friends/groups, but cannot view previously saved snapshot rows unless the
  operator downloads a file.
- Snapshot detail loading must be explicit and read-only; it must not sync, QR-login, start bots, or call export routes
  during render.

Implementation direction:

- Add a typed GET wrapper for `/ui/accounts/manage/:accountId`.
- Add a `Tải snapshot đã lưu` action in the account sync panel, separate from the credentialed sync button.
- Render compact saved friends/groups totals and a small preview list so operators can confirm snapshot contents before
  exporting.
- Keep the preview responsive and limited; full data remains available through the CSV/JSON export links.

## UI Next Account Snapshot Export Addendum

Date: 2026-06-24

Requested scope: continue closing `/ui-next` account parity by exposing legacy friend/group snapshot exports.

Current state:

- Legacy `/ui` can download synced friends or groups through
  `/ui/accounts/manage/:accountId/export?target=friends|groups&format=csv|json`.
- `/ui-next` only exports a compact local account JSON summary and does not expose the backend snapshot export.
- Export should be an explicit download action and must not call the export route while rendering the account page.

Implementation direction:

- Add a small URL builder for account manager export links with encoded account ID and query parameters.
- Add a compact `Xuất dữ liệu` panel in `AccountsPage` with friends/groups CSV and JSON links.
- Keep local summary export separate from backend snapshot export.
- Use responsive grid styles so the four export actions wrap cleanly on mobile.

## UI Next Account Bot Runtime Addendum

Date: 2026-06-24

Requested scope: continue closing `/ui-next` account parity by migrating safe bot runtime controls from legacy account
management.

Current state:

- Legacy `/ui` can start/stop a bot per active account, refresh bot logs, and clear bot logs through existing account
  manager routes.
- `/ui-next` `Tài khoản` can inspect, remove, relogin, manage proxy, and sync account snapshots, but still links back
  to `/ui` for bot runtime operations.
- Starting/stopping a bot is a runtime mutation, so UI Next must not call these routes on render or account selection.

Implementation direction:

- Add typed wrappers for `/ui/accounts/manage/:accountId/bot/start`, `/bot/stop`, and `/bot/logs`.
- Add a compact `Bot runtime` panel in `AccountsPage` with refresh logs, start, stop, and clear logs actions.
- Disable start/stop for offline accounts and keep bot-log fetching behind explicit operator click.
- Show recent logs inline with level, event, time, thread context, and message text.

## UI Next Account Snapshot Sync Addendum

Date: 2026-06-24

Requested scope: continue closing `/ui-next` account parity by adding explicit account snapshot sync controls.

Current state:

- Legacy `/ui` can sync account status, friends, and groups through `/ui/accounts/manage/:accountId/sync`.
- `/ui-next` `Tài khoản` can inspect accounts, manage proxies, remove accounts, export a compact local JSON summary,
  and QR-relogin, but cannot refresh richer account snapshot data.
- Sync can call credentialed Zalo APIs, so it must never run on page render or account selection.

Implementation direction:

- Add a typed wrapper for `/ui/accounts/manage/:accountId/sync`.
- Add a compact `Đồng bộ dữ liệu` panel in `AccountsPage` with source selection, target checkboxes, and one explicit
  sync button.
- Show synced status/friends/groups totals from the returned snapshot.
- Keep errors inline and keep all sync calls behind operator click only.

## UI Next Account Proxy Management Addendum

Date: 2026-06-24

Requested scope: continue closing `/ui-next` account parity by moving routine proxy management out of legacy `/ui`.

Current state:

- Legacy `/ui` can list saved proxies, add/delete proxy entries, and apply or remove a proxy on an active stored
  account through existing backend routes.
- `/ui-next` `Tài khoản` can inspect, filter, export, remove, and QR-relogin accounts, but still links back to legacy
  `/ui` for proxy work.
- Proxy changes are credential-sensitive because applying a proxy can re-login with stored cookies, so the new UI must
  keep the action explicit and visible.

Implementation direction:

- Add typed wrappers for `/proxies` list/add/delete and `/ui/accounts/manage/:accountId/proxy` apply/remove.
- Add a compact proxy panel to `AccountsPage` that loads proxy entries, adds entries, deletes entries, and applies or
  clears the selected account proxy only on operator click.
- Keep QR relogin as the fallback path when stored cookies can no longer apply a proxy.
- Preserve responsive account-page layout and do not start credentialed proxy/login work during render.

## UI Next Post Review Notes Addendum

Date: 2026-06-24

Requested scope: continue improving the MKT saved-content review workflow by surfacing the notes already stored with
content-review items.

Current state:

- The backend content-review library stores `review_note`, `target_audience_note`, `source_post_excerpt`, and
  `source_sheet_row_number`.
- `/ui-next` only shows schedule, group, generated content, saved time, and queue action.
- MKT reviewers lose useful review context and cannot search by review note without returning to source sheet data.

Implementation direction:

- Extend the UI-next content-review library item type with the stored note fields.
- Render notes as compact metadata under each saved generated-content preview.
- Include review note, audience note, source excerpt, and source sheet row number in the existing schedule search.
- Keep queue behavior and content-library API calls unchanged.
- Preserve the existing responsive table wrapper on mobile.

## UI Next Post Schedule Filters Addendum

Date: 2026-06-24

Requested scope: continue improving the MKT content-review workflow by making saved generated posts easier to inspect
by planned posting date and target/content search before queueing them for real posting.

Current state:

- `/ui-next` can save approved generated content to the content-review library with `post_date` and `post_time`.
- `Đăng bài` shows saved rows as a sorted posting schedule and can apply an item to the post queue composer.
- The schedule list can grow quickly, but it has no focused filter controls for a MKT reviewer checking one planned day
  or one group.

Implementation direction:

- Add client-side filters to `Posting schedule review` for exact `post_date` and text search.
- Search should include content ID, date/time, group name/link, generated content, and saved timestamps.
- Show a filtered count such as `1/3 saved posts`.
- Keep loading, saving, applying-to-queue, and backend content-library APIs unchanged.
- Preserve the responsive table wrapper and stack the filter controls on mobile.

## UI Next Queue Run Confirmation Addendum

Date: 2026-06-24

Requested scope: continue integrating legacy workflow parity by hardening the `/ui-next` queue execution controls now
that invite and post flows can hand operators directly into `Hàng đợi/Kiểm lỗi`.

Current state:

- The Queue workbench is the only UI-next surface that can intentionally run queued or approved actions.
- Row-level `Chạy` and account-level `Run next` controls post directly to `/phase1/action-queue/run-next` on the first
  click.
- Recent queue handoffs make it faster to reach this screen, which raises the cost of an accidental execution click.

Implementation direction:

- Add a local pending confirmation state for either an explicit `action_id` run or an account `run-next` run.
- Make the first click show a clear confirmation message and danger-state button without calling `/run-next`.
- Make the second click on the same target perform the existing run API call and clear the pending confirmation.
- Clear stale pending confirmations after queue refresh/load, successful execution, failed execution, or account input
  changes.
- Preserve the existing queue table, filters, bulk approval, and horizontal table-scroll behavior.

## UI Next Post Queue Handoff Addendum

Date: 2026-06-24

Requested scope: continue closing legacy post workflow parity by letting `/ui-next` open the filtered queue review
immediately after creating queued group-post actions.

Current state:

- `/ui-next` can create `post_group` actions with `status: queued` through the existing action queue API.
- Operators still have to manually switch to `Hàng đợi/Kiểm lỗi` and re-enter `campaign/type/status` filters after
  queue creation.
- Message and invite workflows now have safe queue handoffs, so `Đăng bài` should follow the same review pattern.

Implementation direction:

- Store created `post_group` action results from `createAction`.
- Add `Mở hàng đợi post` only after at least one queue action is created.
- Pass `campaignId`, `type: post_group`, and returned/fallback `status: queued` to the existing Queue workbench.
- Keep all execution controls in Queue workbench. The post screen must not approve, run, or send actions.
- Verify unrelated message actions are hidden by the queue filter and `/run-next` is not called.

## UI Next Invite Queue Handoff Addendum

Date: 2026-06-24

Requested scope: continue closing legacy invite workflow parity by letting operators jump from invite candidate enqueue
to the filtered queue review in `/ui-next`.

Current state:

- `/ui-next` can review invite candidates and call `/phase1/invite-candidates/enqueue-approved` safely without
  passing `run: true`.
- The backend enqueue-approved route creates `send_message` queue actions with `approved` status for invite workflow
  candidates, while candidate rows move to `queued`.
- After enqueue, operators still have to manually switch to `Hàng đợi/Kiểm lỗi` and re-enter campaign/type/status
  filters, which is slow and error-prone during review.

Implementation direction:

- Derive the queue handoff filters from the enqueue response action when available.
- Fallback to `campaignId` from the form, `type: send_message`, and `status: approved`, matching the current backend
  invite workflow behavior.
- Add a `Mở hàng đợi invite` button only after at least one action is enqueued.
- Reuse the existing Queue workbench and filters; do not add approve/run behavior to the invite workbench.
- Verify the handoff does not call `/run-next`, and unrelated campaigns/actions are hidden by the queue filters.

## UI Next Invite Cluster Mapping Addendum

Date: 2026-06-24

Requested scope: continue closing legacy invite workflow parity by letting `/ui-next` generate invite candidates from a
source/target cluster instead of requiring operators to paste exact source and target IDs.

Current state:

- Legacy `/ui` can choose an invite cluster and, when exact source/target IDs are blank, derive source group IDs and
  target group IDs from existing mapped group data.
- `/ui-next` already supports dry-run, save pending candidates, bulk review, message editing, and queue-only enqueue,
  but source and target group IDs must be typed manually.
- This makes the new workbench slower for daily MKT use when source/target mappings already exist in the app.

Implementation direction:

- Load source groups and target groups with safe GET requests when `Kéo thành viên` opens.
- Add a `Cụm vận hành` select that lists available `canonical_cluster` values from both datasets.
- If source/target ID textareas are blank, derive active source IDs and non-paused target IDs from the selected cluster.
- Preserve manual source/target IDs as the explicit override when either textarea has values.
- Keep the workflow safe: dry-run remains dry-run, save remains pending candidate creation, and no enqueue/run endpoint
  should be called by cluster selection.

## UI Next Message Campaign Queue Handoff Addendum

Date: 2026-06-24

Requested scope: continue making the new message-campaign workflow usable by letting operators open the filtered queue
review directly from a loaded campaign stats panel.

Current state:

- `/ui-next` can create a queue and open `Hàng đợi/Kiểm lỗi` from the immediate queue result.
- If an operator loads stats for an existing campaign later, the stats panel shows queued/approved counts but has no
  direct handoff to the filtered queue table.
- Queue review already has the safe filter surface and explicit approve/run controls, so this slice should reuse it
  instead of adding new backend behavior.

Implementation direction:

- Add a `Mở hàng đợi campaign` button inside the message campaign stats actions when the parent page provides
  `onOpenQueueReview`.
- Pass `campaignId`, `type: send_message`, and a status filter based on the current stats: `queued` while queued actions
  remain, otherwise `approved` when approved actions exist.
- Keep the button as a local UI handoff only. It must not call `/approve`, `/run-next`, or any POST endpoint.
- Verify the Queue workbench filters hide unrelated campaigns and unrelated action types.

## UI Next Message Campaign Approve Addendum

Date: 2026-06-24

Requested scope: continue integrating remaining legacy message-campaign functionality into `/ui-next` by adding a safe
campaign-level approve action for queued direct-message actions.

Current state:

- Legacy `/ui` exposes `POST /phase1/message-campaigns/:campaignId/approve` for approving queued message campaign
  actions without running them.
- `/ui-next` can create message campaign queues and refresh read-only stats, but operators still need to approve queued
  message actions outside the new workflow.
- Legacy also has run-next controls, but those can send real messages and remain out of scope for this slice.

Implementation direction:

- Add a typed `approveMessageCampaign` API wrapper that calls only `/approve` with `POST {}`.
- Add an explicit `Duyệt campaign` button inside `Chiến dịch -> Nhắn tin` stats panel after stats are loaded.
- Update the stats panel from the approve response when the backend returns refreshed stats.
- Show a compact `queued / approved` badge so operators can verify the queue state before and after approving.
- Disable the approve button when `by_status.queued` is `0`, falling back to `pending` only when the backend does not
  return a status breakdown.
- Verify the workflow does not call `/run-next` or any send endpoint.

## UI Next Message Campaign Stats Addendum

Date: 2026-06-24

Requested scope: continue integrating safe legacy message-campaign support into `/ui-next` by adding read-only campaign
stats before operators review or approve queued sends.

Current state:

- Legacy `/ui` can refresh message-campaign stats from `/phase1/message-campaigns` or
  `/phase1/message-campaigns/:campaignId`.
- `/ui-next` can dry-run message campaigns, create safe review queues, and open the queue workbench with filters.
- `/ui-next` still does not show campaign-level totals, pending/sent/failed counts, or per-account stats after a queue
  exists, so operators must infer queue health from the broad action queue table.

Implementation direction:

- Add a typed read-only API wrapper for message-campaign stats.
- Add `Làm mới số liệu` to `Chiến dịch -> Nhắn tin`.
- If a Campaign ID is present, fetch that specific campaign; otherwise fetch the campaign list and show the newest
  available campaign.
- Render campaign total targets/actions, pending/sent/failed/skipped counts, status breakdown, updated time, and
  per-account rows.
- Keep approve/run campaign-level routes out of this slice. Verify refresh does not call POST, approve, or run-next.

## UI Next Queue Filter Summary Addendum

Date: 2026-06-24

Requested scope: continue making `/ui-next` queue review usable after message-campaign handoff and filtered bulk
selection by making the active filtered result count visible.

Current state:

- `/ui-next` can open `Hàng đợi/Kiểm lỗi` with campaign/type/status filters and select only the currently filtered
  actions.
- The KPI cards still summarize the full queue. For example, `Đang chờ` can include hidden post or invite actions
  while the table is filtered to one message campaign.
- Operators reviewing a campaign need a compact signal that the table is showing `X/Y` queue actions before selecting
  or approving.

Implementation direction:

- Add a small `Tóm tắt kết quả lọc` region below the queue bulk controls.
- Show filtered total versus global total, queued count inside the current filter, and failed/blocked count inside the
  current filter.
- Reuse the existing `Badge` pattern and wrapping bulk-panel layout instead of introducing a new component.
- Keep global KPI cards unchanged so operators can still see total queue health.
- Verify the summary updates with campaign/type/status/search filters and does not call approve, run-next, or send
  endpoints by itself.

## UI Next Queue Filtered Selection Addendum

Date: 2026-06-24

Requested scope: continue making `/ui-next` queue review usable after message campaign handoff by removing the need to
find the table header checkbox before bulk review.

Current state:

- `/ui-next` can open `Hàng đợi/Kiểm lỗi` with campaign/type/status filters after creating a message queue.
- Operators can approve selected queued actions, but selecting all currently filtered rows requires using the table
  header checkbox, which is easy to miss on mobile and after horizontal table scrolling.
- Legacy `/ui` has campaign-level queue controls; UI Next should preserve safety while making the filtered review path
  efficient.

Implementation direction:

- Add `Chọn kết quả lọc` and `Bỏ chọn` controls to the existing queue bulk panel.
- Reuse the already filtered visible action IDs instead of adding new backend behavior.
- Keep approval explicit through the existing `Duyệt đã chọn` button.
- Verify selecting filtered rows does not include hidden campaign/type/status results.
- Verify this selection flow does not call run-next or send anything.

## UI Next Message Queue Handoff Addendum

Date: 2026-06-24

Requested scope: continue closing the message campaign parity gap by making the safe review queue immediately usable
after creating message campaign actions in `/ui-next`.

Current state:

- `/ui-next` can create queued message campaign actions with `auto_approve: false`.
- The existing `Hàng đợi/Kiểm lỗi` workbench can filter, approve, inspect JSON, and run actions, but operators must
  manually switch screens and re-enter campaign filters after creating a queue.
- Legacy `/ui` keeps message campaign creation and queue review close together with campaign-level controls.

Implementation direction:

- Keep execution in the existing queue review workbench rather than adding send/run controls to the message form.
- Add a handoff action after queue creation that opens `Hàng đợi/Kiểm lỗi`.
- Preload queue filters for the created campaign with status `queued` and type `send_message`.
- Keep direct clicks on the `Hàng đợi/Kiểm lỗi` goal card as a broad, unfiltered queue view.
- Verify the handoff does not call approve or run-next automatically.

## UI Next Message Queue Creation Addendum

Date: 2026-06-24

Requested scope: continue closing the legacy message campaign parity gap by letting `/ui-next` create safe review
queue items after a personalized message dry-run.

Current state:

- Legacy `/ui` can submit `POST /phase1/message-campaigns` without dry-run to create queued message actions for review.
- `/ui-next` can now dry-run message campaigns with UID placeholder rows and attachments, but it still stops before
  creating the review queue.
- Operators need a single flow to generate copy, check rendered variables, and create queued actions for MKT review
  without approving or sending messages automatically.

Implementation direction:

- Add a typed queue creation API wrapper for `POST /phase1/message-campaigns`.
- Reuse the same validated request body as dry-run, including `template_rows` and `attachment_paths`.
- Force `dry_run: false` and `auto_approve: false` in the UI Next client so the created actions stay review-only.
- Add a secondary command in `Chiến dịch -> Nhắn tin` for creating the review queue.
- Render the queue result beside the dry-run preview and verify no approve or run-next routes are called.

## UI Next Message Placeholder Rows Addendum

Date: 2026-06-24

Requested scope: continue closing the legacy campaign parity gap by moving per-UID spreadsheet placeholder rows and
message attachments from legacy `/ui` into `/ui-next` message dry-run.

Current state:

- Legacy `/ui` supports `Dữ liệu placeholder theo UID` and attachment paths in the message campaign form, sending
  `template_rows` and `attachment_paths` to `POST /phase1/message-campaigns`.
- `/ui-next` can dry-run a basic message campaign, but it cannot validate spreadsheet headers such as `{{Tên nhóm}}`
  or `{{Ghi chú}}`, and it cannot include attachment paths in the dry-run request.
- Operators still need legacy `/ui` to check personalized direct-message campaigns prepared from a spreadsheet before
  moving toward queue creation.

Implementation direction:

- Reuse the existing CSV/TSV/JSON placeholder parser in `workbenchUtils`.
- Add a compact UID placeholder block to `Chiến dịch -> Nhắn tin`.
- Derive the UID audience from `zalo_uid` or `uid` rows when the manual UID list is empty.
- Send `template_rows` and `attachment_paths` with the dry-run request.
- Treat parsed row headers as valid template variables in frontend validation and show returned attachment count in
  preview.

## UI Next Post Sheet URL Import Addendum

Date: 2026-06-24

Requested scope: continue closing the legacy group-post parity gap by letting `/ui-next` load placeholder rows from a
Google Sheet URL or public CSV URL, not only from pasted rows.

Current state:

- Legacy `/ui` uses `POST /phase1/template-sheet/rows` to import placeholder rows from a Sheet/CSV URL, converts the
  returned rows into the placeholder textarea, then previews and queues `post_group` actions from that same data.
- `/ui-next` can now paste CSV/TSV/JSON placeholder rows, but operators still need manual copy/paste when a public
  Sheet URL is already prepared for review.
- The backend endpoint exists, so the frontend gap is API wiring, URL/limit controls, import feedback, and preserving
  the existing queue-only safety model.

Implementation direction:

- Add a typed `templateSheetRows` API wrapper for `/phase1/template-sheet/rows`.
- Add compact URL and row-limit controls inside the existing placeholder data block.
- Convert returned headers/rows into TSV and store them in the same textarea used by manual paste.
- Reuse the existing parsed placeholder rows for preview, unresolved-placeholder blocking, and queued
  `payload.template_variables`.
- Verify desktop, tablet, and mobile layouts with the imported URL state visible.

## UI Next Post Placeholder Rows Addendum

Date: 2026-06-24

Requested scope: continue closing the legacy group-post parity gap by supporting pasted placeholder rows for per-group
post rendering and queue variables.

Current state:

- Legacy `/ui` lets operators paste CSV/TSV/JSON placeholder rows, choose a match column, preview rendered post copy per
  group, and queue `post_group` actions with `payload.template_variables`.
- `/ui-next` can carry workbook variables, but it cannot yet use a separate copied Sheet/table of placeholders for
  ad-hoc group post personalization.
- Operators still need the old console when the post template needs values from a manually prepared row table rather
  than from the workbook parser.

Implementation direction:

- Add a lightweight parser for pasted CSV, TSV, or JSON placeholder rows.
- Match rows by source group ID first, then by the selected group-name column such as `Nhóm Zalo final`.
- Merge matched row variables with source group and workbook variables before preview and queue creation.
- Keep unresolved placeholder blocking before the action queue API call.
- Keep the UI as a compact block in the existing Post workbench, with responsive wrapping and no live posting.

## UI Next Workbook Template Variables Addendum

Date: 2026-06-24

Requested scope: continue closing the legacy workbook posting parity gap by preserving placeholder variables and showing
the rendered group-post preview before queue creation.

Current state:

- Legacy `/ui` builds `template_variables` from workbook group metadata, schedule rows, and matched app groups, then
  blocks queue creation when selected groups still have unresolved placeholders.
- `/ui-next` can apply a workbook row to the post composer, but it queues only the raw message and attachments, so the
  backend cannot render workbook placeholders when the queued action runs.
- `/ui-next` preview validation still focuses on the draft example instead of the actual queued post message.

Implementation direction:

- Reuse legacy-compatible template variable key normalization for `{{CTA/chuyen doi}}` and Vietnamese sheet headers.
- Store workbook-derived variables per matched app group when applying a workbook schedule row.
- Merge source-group base variables with workbook variables before queue creation.
- Block queue creation and show the affected group/token list when placeholders remain unresolved.
- Show a rendered post preview in the validation panel for the currently selected groups.

## UI Next Workbook Plan Addendum

Date: 2026-06-24

Requested scope: continue integrating the legacy posting workbook workflow into `/ui-next`, focused on turning a
loaded workbook plan into a queue-ready post without copy/paste from the old console.

Current state:

- Legacy `/ui` can load `/phase1/template-workbook/plan`, choose a workbook group, choose a schedule row, apply the
  row message to the composer, and select mapped app groups.
- `/ui-next` could call the workbook plan route, but it only exposed a raw load/preview state and did not let operators
  apply a specific schedule row into the posting queue composer.
- Without group and schedule selectors, MKT still needed the old console to move workbook-planned posts into a
  reviewable queue.

Implementation direction:

- Add typed workbook plan shapes to the UI-next campaign API.
- Store the loaded workbook plan in `PostWorkbench` and expose workbook group plus schedule-row selectors.
- Apply the selected schedule row to `Nội dung đăng nhóm`, default `Campaign đăng bài` to the workbook group ID, and
  auto-select mapped `matched_app_groups` when present.
- Preserve the safety boundary: applying workbook content only prepares the composer, and queue creation remains an
  explicit queued `post_group` action with no approve/run calls.
- Keep the workbook panel responsive on desktop, tablet, and mobile.

## UI Next Post Library Auto-Match Addendum

Date: 2026-06-23

Requested scope: reduce manual steps after applying saved MKT content by matching the saved content row to a source
group when there is a safe single match.

Current state:

- The saved content table can copy `generated_content` into the group-post queue composer.
- Operators still need to manually pick the posting group even when the saved row includes the same Zalo group link as a
  known source group.
- Auto-selection must be conservative because a wrong group match would create a queued post for the wrong audience.

Implementation direction:

- Match by normalized `target_group_link` to `source_group_link` first, allowing trailing slash differences.
- Fall back to exact normalized group-name matching only when there is exactly one source-group match.
- Auto-select the matched group only when no group is already selected; otherwise preserve the operator's existing
  selection.
- Keep queue creation explicit and queue-only.

## UI Next Post Library To Queue Addendum

Date: 2026-06-23

Requested scope: continue integrating the saved MKT content review workflow into `/ui-next`, focused on moving an
approved saved content item into the group-post queue composer without copy/paste.

Current state:

- `/ui-next` `Chiến dịch -> Đăng bài` can load saved content review rows and can create queued `post_group` actions,
  but the two workflows are still disconnected.
- Operators must copy generated content from the posting schedule table into the queue composer manually before they
  can create reviewable posting jobs.
- The safety boundary from the post queue slice remains important: the Post screen should create queued actions only,
  not approve or run them.

Implementation direction:

- Add a per-row action to the saved posting schedule table.
- Copy the saved `generated_content` into `Nội dung đăng nhóm` and default `Campaign đăng bài` to `content_id` only
  when the campaign field is still empty.
- Keep group selection explicit so an operator still chooses the Zalo source group before queue creation.
- Keep the added table action responsive by preserving the horizontal table wrapper on tablet and mobile.

## UI Next Post Group Queue Addendum

Date: 2026-06-23

Requested scope: continue integrating legacy Campaign posting into `/ui-next`, focused on creating group-post queue
actions from the new `Đăng bài` workbench without triggering live posting.

Current state:

- `/ui-next` `Chiến dịch -> Đăng bài` supports workbook/content review and saved schedule inspection, but it cannot
  select real app groups or create `post_group` queue actions.
- Legacy `/ui` already loads source groups into the post composer and creates `post_group` actions through
  `POST /phase1/action-queue`.
- Operators still need the old console to move approved MKT copy into a reviewable Zalo posting queue.

Implementation direction:

- Add a typed API wrapper for creating action queue items.
- Load invite/source groups into the Post workbench and provide search plus multi-select controls.
- Add account, campaign, message, and attachment inputs for creating `post_group` actions.
- Keep this slice queue-only: create queued actions for later review, do not approve or run them from the Post screen.
- Keep the group picker bounded and responsive, with the final queue action visible on desktop, tablet, and mobile.

## UI Next Target Group Import Addendum

Date: 2026-06-23

Requested scope: continue integrating the remaining legacy Campaign group-management features into `/ui-next`, focused
on letting operators add target groups before mapping source groups.

Current state:

- `/ui-next` `Chiến dịch -> Nguồn nhóm` can load target groups and map source groups to them, but it cannot create or
  import new target groups.
- Legacy `/ui` already has a target-group import form and bulk JSON route backed by
  `POST /phase1/invite-target-groups/import`.
- Without target-group import in `/ui-next`, MKT/ops still need the old console before they can review or map newly
  planned groups.

Implementation direction:

- Add a typed API wrapper for the existing target-group import route.
- Add a compact target-group import block inside the Source Groups workbench with ID, name, cluster, link, and link
  enabled controls.
- Refresh the local target list from the import response so newly imported groups are immediately selectable in source
  mapping controls.
- Continue hiding internal CDTET targets from all visible mapping and target-list UI.
- Keep the form responsive inside the existing panel pattern and keep the source review table horizontally scrollable
  on narrow screens.

## UI Next Source Group Management Addendum

Date: 2026-06-23

Requested scope: continue integrating legacy Campaign source-group management into `/ui-next`, focused on making
`Chiến dịch -> Nguồn nhóm` usable for operator review and MKT/ops planning without returning to the old console.

Current state:

- `/ui-next` could load and create source groups, but could not edit, delete, quick-update status/priority, or map
  source groups to target groups.
- Legacy `/ui` already exposes source-group CRUD controls, priority/status selectors, and target mapping while blocking
  internal CDTET targets from mapping lists.
- Without target-group labels and review controls, operators still need the old console to validate source quality
  before invite or content workflows.

Implementation direction:

- Load source and target groups together and filter internal CDTET targets from selectable mapping options.
- Add create/edit form fields for status, priority, and target mapping while preserving existing backend CRUD routes.
- Add review-table quick updates for status, priority, and mapping plus explicit edit/delete row controls.
- Keep the table inside a horizontal scroll wrapper on tablet/mobile, and make the Source Groups workbench full-width on
  desktop so source, mapping, metrics, and actions are scannable.

## UI Next Messages Background Sync Addendum

Date: 2026-06-23

Requested scope: continue integrating main-console message inbox behavior into `/ui-next`, focused on recent-message
sync safety and multi-account operations.

Current state:

- `/ui-next` `Tin nhắn` can load conversations, open threads, save drafts, mark handled, and run recent sync for only
  the selected active account.
- Main `/ui` already enqueues recent sync as a background queue with `background: true`, supports all active accounts,
  and exposes `/messages/sync/recent/queue` for queue status polling.
- Blocking sync from UI-next does not scale to many accounts and makes the all-account scope misleading.

Implementation direction:

- Add typed API wrappers for background recent-sync enqueue and queue snapshot loading.
- Change `Đồng bộ gần đây` to enqueue background sync for the selected account, or every active account when scope is
  `Tất cả tài khoản`.
- Show queue status counts in the existing sync panel and poll while work is pending.
- Keep offline/stored accounts excluded and avoid running any direct blocking sync loop from UI-next.

## UI Next Queue Review Addendum

Date: 2026-06-23

Requested scope: continue closing parity gaps between the legacy Campaign queue monitor and `/ui-next`, focused on
making `Chiến dịch -> Hàng đợi/Kiểm lỗi` usable for operator review without creating new backend execution behavior.

Current state:

- `/ui-next` can load the action queue and run the next action for a typed account ID.
- Legacy `/ui` exposes queue KPI groups, status/type/account/campaign/search filters, row-level approve/run controls,
  and JSON inspection.
- Generic action skip/cancel is not an existing legacy/backend contract; skip remains candidate-specific for invite
  candidates.

Implementation direction:

- Add KPI/filter/search controls and expose the legacy queue fields operators need to inspect actions.
- Add selected-row approval for queued actions using `POST /phase1/action-queue/:actionId/approve`.
- Add explicit row-level run using `POST /phase1/action-queue/run-next` with `action_id`, separate from account
  `run-next`.
- Add an inline JSON detail panel for payload/error/result debugging.
- Keep the table responsive with horizontal scroll and do not auto-run after approval.

## UI Next Invite Bulk Review Addendum

Date: 2026-06-23

Requested scope: keep closing parity gaps between the legacy Campaign invite workflow and `/ui-next`, focused on team
review ergonomics before approved invite candidates are queued.

Current state:

- `/ui-next` can approve, override, skip, and enqueue candidates one row at a time.
- Legacy `/ui` supports selecting multiple candidates and editing invite message text before queueing.
- Without bulk selection and message editing, operators still need the old console for realistic MKT/ops review passes.

Implementation direction:

- Add row selection plus select-all-visible for actionable candidates.
- Add bulk approve and bulk skip controls that reuse the same guarded backend endpoints as row actions.
- Add a message editor for the selected candidate, using `/phase1/invite-candidates/:candidateId/message`.
- Keep status feedback explicit and preserve queue safety: no send/run action is triggered from this slice.

## UI Next Invite Review Addendum

Date: 2026-06-23

Requested scope: continue integrating legacy/main-console campaign workflows into `/ui-next`, with the next gap focused
on operator review for invite candidates before any queue execution.

Current state:

- `Chiến dịch -> Kéo thành viên` can load candidates and run generation in dry-run mode, but the UI cannot filter by
  campaign/status or act on individual candidates.
- The backend already exposes guarded routes to list candidates, approve, skip, edit message text, and enqueue approved
  candidates without automatically running the queue unless `run` is explicitly sent.
- Candidate type aliases in `/ui-next` do not fully match the server contract, so message preview and recipient fields
  are weaker than the legacy workflow.

Implementation direction:

- Add campaign/status filters and reload candidates through `/phase1/invite-candidates` query params.
- Show recipient, target group/link, sender account, message preview, risk flags, and action state in the review table.
- Add explicit approve, override-risk approve, skip, and enqueue-approved controls; do not send `run: true`.
- Keep the layout responsive with horizontal table scroll and compact action controls on mobile.

## UI Next Message Campaign Dry-Run Addendum

Date: 2026-06-23

Requested scope: continue integrating old/main-console workflows into `/ui-next` until the new app is usable for daily
operations, without sending real Zalo messages unless the operator explicitly uses an approved workflow.

Current state:

- `Chiến dịch -> Nhắn tin` in `/ui-next` is a local template textarea with a disabled dry-run button while placeholders
  remain unresolved.
- The legacy/main console already supports `POST /phase1/message-campaigns` with `dry_run: true`, UID lists, account
  selection, template variables, limits, and rendered previews.
- Operators cannot currently validate a message campaign plan from `/ui-next` before queueing or sending.

Implementation direction:

- Add a focused dry-run form for message campaigns: campaign ID, UID list, optional account IDs, limit, per-account
  limit, and message text.
- Always call `/phase1/message-campaigns` with `dry_run: true` from `/ui-next`; do not enqueue actions in this slice.
- Render selected/skipped counts, account assignment summary, and rendered preview rows so the operator can inspect the
  plan.
- Keep unresolved `{{placeholder}}` warnings visible, but let the backend dry-run return rendered/unresolved detail for
  the actual UID set.

## UI Next Content Review Schedule Addendum

Date: 2026-06-23

Requested scope: continue integrating old/main-console workflows into `/ui-next` until the new app is usable for daily
operations, with MKT able to check generated posts before real posting.

Current state:

- `Chiến dịch -> Đăng bài` can generate and finalize Sheet rows through `/content-review/*`.
- Saved library items already include `post_date`, `post_time`, group, link, generated content, and saved timestamps.
- The UI library table only shows content ID, group, and saved time, so MKT cannot scan the posting calendar or review
  copy by scheduled day/time.

Implementation direction:

- Add a schedule-oriented saved content review table inside the existing `MKT content review` flow.
- Sort saved content by `post_date` and `post_time`, with incomplete schedule metadata at the end.
- Show scheduled date/time, target group/link, saved timestamp, and generated content preview without creating any
  Zalo post queue action.
- Keep the table responsive with horizontal scroll and no nested card layout.

## UI Next Tools Probe History Addendum

Date: 2026-06-23

Requested scope: continue integrating old/main-console workflows into `/ui-next` until the new app is usable for daily
operations.

Current state:

- `/ui-next` `API/Công cụ` can run read-only probes, but probe results only live in the current response panel.
- The legacy API surface keeps recent request history in browser storage so operators can revisit arguments and
  responses without retyping JSON.
- MKT/ops review needs a lightweight saved history that does not trigger write methods or live Zalo actions.

Implementation direction:

- Add a local `Probe history` panel to the `API & Tools Hub`.
- Save read-only probe args, response, selected account, method, status, duration, and timestamp in browser storage.
- Let operators reload a saved entry back into the args/response panel for review.
- Keep history local to the browser, capped, clearable, and separate from the legacy `zca_history` key.

## UI Next API & Tools Hub Addendum

Date: 2026-06-23

Requested scope: continue integrating old/main-console workflows into `/ui-next` until the new app is usable for daily
operations.

Current state:

- `/ui-next` top navigation still sends `API/Công cụ` to a placeholder with a fallback link to `/ui`.
- Backend already exposes OpenAPI metadata at `/openapi.json`, method health at `/method-status`, generic API proxy at
  `/api/:accountId/:method`, and MCP tool metadata under `/ui/mcp/*`.
- Legacy UI can run many direct API methods, including write methods; the new console needs a safer first slice that
  does not make destructive calls by default.

Implementation direction:

- Add a focused `API & Tools Hub` page to `/ui-next`.
- Load API method metadata, method status, MCP readiness, and MCP tool schemas when available.
- Allow explicit probes only for read-only methods and block write/sensitive methods in the new UI.
- Keep Swagger docs and legacy UI as fallback surfaces for advanced or write-oriented operations.

## UI Next Events Monitor Addendum

Date: 2026-06-23

Requested scope: continue integrating old/main-console workflows into `/ui-next` until the new app is usable for daily
operations.

Current state:

- `/ui-next` top navigation still sends `Sự kiện` to a placeholder with a fallback link to `/ui`.
- Backend SSE already exists at `/api/:accountId/listen` and emits listener events such as `ready`, `message`,
  `group_event`, `friend_event`, `error`, and ping-style traffic.
- Operators need a safe listener view in the new console, but opening the page must not start QR/login or live listener
  side effects automatically.

Implementation direction:

- Add a focused `Events Monitor` page to `/ui-next`.
- Require an explicit `Connect listener` click before opening `EventSource`.
- Show connection status, selected account, captured event count, event-type filters, empty state, and raw payload log.
- Close the EventSource on disconnect, account change, or unmount; keep `/ui` available for advanced listener details.

## UI Next AI Operations Addendum

Date: 2026-06-23

Requested scope: continue integrating old/main-console workflows into `/ui-next` until the new app is usable for daily
operations.

Current state:

- `/ui-next` top navigation still sends `AI` to a placeholder with a fallback link to `/ui`.
- Backend routes already expose LLM provider config, usage totals, OpenRouter key checks, MCP status, and streaming chat
  through `/ui/llm/*`, `/ui/mcp/*`, and `/ui/chat`.
- The content-review workflow now depends on a working LLM key, but operators cannot configure or verify that key from
  `/ui-next`.

Implementation direction:

- Add a focused `AI Operations` page to `/ui-next`.
- Start with provider config, usage summary, MCP readiness, and a basic selected-account chat smoke workflow.
- Keep destructive actions explicit: deleting keys and resetting usage need clear operator intent.
- Preserve the legacy `/ui` fallback for advanced MCP/tool-history details not migrated in this increment.

## UI Next Content Review Addendum

Date: 2026-06-23

Requested scope: continue integrating old/main-console workflows into `/ui-next` until the new app is usable for daily
operations.

Current state:

- Backend content review routes now support generating and final-saving Sheet rows, but `/ui-next` has no operator
  surface for the MKT review workflow.
- Legacy posting workflows in `/ui` include workbook/post planning controls, while `/ui-next` `Đăng bài` only has a
  workbook URL loader and template placeholder warning.
- MKT needs a lightweight way to paste Sheet rows, generate drafts, optionally write back through an Apps Script
  webhook, finalize approved rows, and inspect saved content without leaving `/ui-next`.

Implementation direction:

- Extend `Campaign -> Đăng bài` with a focused `MKT content review` workflow.
- Keep Google Sheet as the source of truth by supporting pasted CSV/TSV rows and optional webhook write-back.
- Keep the UI non-destructive: generate and finalize content only, no Zalo post queue and no send actions.
- Add tests for parsing, API calls, and primary UI states before styling.

## UI Next Account Operations Hub Addendum

Date: 2026-06-23

Requested scope: migrate `/ui-next` `Tài khoản` from fallback route into a safe account operations hub.

Current state:

- `/ui-next` has shared account context in the shell, but the `Tài khoản` top-nav route still falls back to legacy
  `/ui`.
- Operators can see selected account state globally but cannot inspect, filter, or run account actions inside
  `/ui-next`.
- QR/relogin and remove-account workflows need explicit safety states before they can move out of legacy UI.

Implementation direction:

- Add a focused React account hub that consumes `AccountProvider`.
- Keep QR/relogin explicit-start only; never start credential flows on render.
- Add confirmation before remove-account actions.
- Preserve `/ui` fallback for any account operation not migrated with tests and browser QA.

## UI Next Message Draft Panel Addendum

Date: 2026-06-23

Requested scope: add a safe draft-and-preview workflow to `/ui-next` `Tin nhắn`.

Current state:

- The messages module has stored conversation review and a local session-only draft textarea.
- Drafts do not persist across reloads.
- The composer does not separate template selection, editing, preview, warning review, and saving.

Implementation direction:

- Add server-side current draft persistence by `accountId:threadType:threadId`.
- Replace the local textarea with a right-panel `Draft hiện tại` stepper.
- Keep templates mocked in the frontend for this increment.
- Keep all warnings non-blocking and avoid any real send or queue action.

## UI Next Messages Inbox Addendum

Date: 2026-06-22

Requested scope: migrate the first `Tin nhắn` screen into `/ui-next` as a three-column operations inbox.

Current state:

- `/ui-next` has Campaign and account context foundation.
- `Tin nhắn` was still a placeholder with a fallback link to `/ui`.
- Backend message routes already expose stored conversation summaries, thread detail, thread state patching, and recent
  sync endpoints.

Implementation direction:

- Add a focused `features/messages` module in `ui-next`.
- Use existing backend routes without changing credentialed Zalo behavior.
- Default to the selected account from `AccountContext`, with an explicit `Tất cả tài khoản` scope.
- Support stored conversation review, handled state, manual sync enqueue, and local draft composer.
- Keep real send, AI suggestion, realtime listener startup, and batch sync all accounts out of this increment.

## UI Next Account Context Foundation

Date: 2026-06-22

Requested scope: continue `/ui-next` by wiring real account context into the shared shell before migrating more modules.

Current UI problems:

1. The account rail is hardcoded to `Chưa chọn`, so operators cannot see whether `/ui-next` has usable account context.
   Severity: high.

2. The global status strip always shows a static message instead of loading, empty, error, or selected-account state.
   Severity: medium.

3. Unmigrated modules show placeholder copy without a direct fallback to the legacy `/ui` workflow.
   Severity: medium.

Proposed fix:

1. Add an account API service and context provider around `GET /accounts`.
2. Render active/offline account buttons in the account rail and preserve selected account across refresh.
3. Update the status strip from account context state.
4. Add clear legacy `/ui` fallback links for modules that are not migrated yet.

## UI Next Foundation And Campaign Redesign

Date: 2026-06-22

Requested scope: create a new React/Vite `/ui-next` console that runs beside `/ui`, with full-parity direction and the
first implementation increment focused on the goal-first Campaign module.

Current UI problems:

1. The legacy `/ui` console is implemented in a very large inline `server/src/ui.ts` file, making continued redesign
   risky and difficult to validate in small units.
   Severity: high.

2. The Campaign area exposes too many peer-level tabs and forms, so daily operators must know implementation details
   before choosing the next business action.
   Severity: high.

3. Invite, workbook posting, direct-message, and queue workflows share safety concerns but present preview, validation,
   approval, and execution controls inconsistently.
   Severity: high.

Proposed fix:

1. Add `/ui-next` as a React + Vite + TypeScript SPA served by Hono while keeping `/ui` unchanged.
2. Build a reusable app shell, account rail, status strip, API client, and UI primitives.
3. Rebuild Campaign as goal-first cards: `Nguồn nhóm`, `Kéo thành viên`, `Đăng bài`, `Nhắn tin`, and
   `Hàng đợi/Kiểm lỗi`.
4. Use split workbenches so setup stays on the left and preview/validation/approval stays on the right.
5. Preserve existing Phase 1 guardrails and server routes.

## Requested Scope

Redesign the existing frontend into a modern, responsive, production-ready product UI while preserving current Zalo account, API tester, listener, Chat AI, MCP, Phase 1, dataset, and history workflows.

## Files Inspected

- `server/src/ui.ts`
- `server/src/index.ts`
- `server/src/routes/*.ts`
- `ui/public/index.html`
- `ui/server.ts`
- `package.json`
- `ui/package.json`
- `server/package.json`
- `.codex/skills/frontend-audit.md`
- `.codex/skills/design-system-builder.md`
- `.codex/skills/responsive-ui.md`

## Current Patterns And Constraints

- Frontend is server-rendered as embedded HTML strings, not a bundled SPA.
- Main `/ui` uses Tailwind CDN plus inline CSS and vanilla JS.
- Compact `ui/` app uses inline CSS variables and vanilla JS.
- Existing business logic is tightly coupled to DOM IDs and inline `onclick` handlers, so redesign should keep IDs and handlers stable.
- Existing generated/dynamic HTML in JS uses many Tailwind class strings; broad visual improvements should be made through CSS overrides and targeted structural classes.

## Primary Workflows Affected

- Login by cookie or QR.
- Select Zalo account.
- Probe/call API methods and inspect responses.
- Connect listener and filter event stream.
- Chat with AI and inspect MCP tool calls/results.
- Manage account data, proxies, bot state, friends, and groups.
- Use Phase 1 growth/CRM workflows.
- Save/export datasets.

## Risks

- Breaking DOM IDs would break existing handlers.
- Over-aggressive class rewrites could break dynamic render functions.
- Credentialed flows cannot be fully exercised without real Zalo credentials.
- The main UI is dense; mobile support should prioritize access and scanability over showing every desktop control at once.

## Implementation Plan

1. Add production design tokens and shared CSS utilities.
2. Upgrade app shell, navigation, responsive panes, cards, inputs, buttons, tables, modals, drawers, empty states, and focus states.
3. Keep DOM IDs and business logic intact.
4. Apply the same product visual language to `ui/public/index.html`.
5. Run lint/build and browser QA at desktop, tablet, and mobile viewports.

## Non-Goals

- Do not run credentialed integration tests.
- Do not replace the monolithic HTML architecture with React/Vue.
- Do not remove API methods, Phase 1 actions, listener behavior, or MCP integrations.

## Simplification Pass Addendum

Date: 2026-05-21

Requested scope: reduce unnecessary, duplicated, unfinished, or low-value product surface area while preserving the core product value.

Files inspected for this pass:

- `server/src/ui.ts`
- `server/src/index.ts`
- `server/src/routes/*.ts`
- `ui/public/index.html`
- `ui/server.ts`
- Existing frontend audit, product UX, redesign, and polish docs.

Findings:

- The primary `/ui` navigation exposed eight peer tabs even though MCP, Data, and History are secondary utilities.
- MCP controls appeared in Chat AI, the tools drawer, Account Manager, and a standalone tab.
- Data export was useful but should be reached from Chat/Phase 1 export flows rather than primary navigation.
- API history belongs to API testing rather than the product-level nav.
- Sidebar proxy setup was expanded by default, making first-run account login feel more technical than necessary.
- Phase 1 mixed operator workflows with advanced admin/integration pages.

Implementation direction:

- Keep API, Chat AI, Listener, Accounts, and Campaigns as primary navigation.
- Hide MCP, Data, and History from primary navigation by default while keeping them reachable from contextual actions and behind the `?advanced=1` or `localStorage.zca_show_advanced_ui=1` advanced flag.
- Collapse proxy controls by default.
- Hide Phase 1 Accounts, CRM Sync, and manual queue-action creation by default.
- Preserve all backend routes, DOM IDs, and business logic.

## Campaign UI Redesign Addendum

Date: 2026-05-21

Requested scope: redesign the Campaign section so it is more modern, clean, responsive, and easy to use while preserving Phase 1 business logic and API behavior.

Files inspected:

- `AGENTS.md`
- `.codex/skills/frontend-audit.md`
- `.codex/skills/design-system-builder.md`
- `.codex/skills/responsive-ui.md`
- `server/src/ui.ts`
- `server/src/routes/zalo-phase1.ts`
- Browser state for `/ui` -> Campaigns at desktop and mobile viewports.

Primary workflows affected:

- Campaign dashboard monitoring.
- Lead import, filtering, and lead table review.
- Group link import, group scoring, group/member filtering, batch friend requests, and batch direct messages.
- Message campaign queue creation, approval, run-next controls, and action queue review.

Risks:

- Phase 1 UI is tightly coupled to DOM IDs and inline handlers.
- Campaign actions can enqueue or run real Zalo mutations.
- Real credentialed flows are not safe to exercise without explicit user direction.

Implementation direction:

- Improve Campaign shell/header, dashboard hierarchy, search/filter ergonomics, table wrappers, result panels, and responsive layout.
- Keep backend routes, request bodies, DOM IDs, and existing action handlers stable.

## Chat Inbox Operations Addendum

Date: 2026-05-26

Current UI problem:

- The `Chat` tab is still structured as an AI assistant panel with a single account selector, MCP controls, message transcript, and composer.
- Task 3 needs the tab to become an operations inbox shell with account/status/type filters, conversation list, listener status area, and an empty conversation workspace before Task 4 wires data fetching.
- Legacy chat helper functions still assume old DOM nodes exist, so simply removing the old panel can make the Chat tab throw immediate console errors.

Affected files:

- `server/src/ui.ts`
- `docs/FRONTEND_AUDIT.md`

Severity:

- High for the Chat workflow because the current structure does not support the planned multi-account inbox.
- Medium implementation risk because the frontend is inline HTML/CSS/JS with DOM IDs referenced by existing helpers.

Proposed fix:

- Replace the visible `panel-chat` markup with the three-region inbox layout from Task 3.
- Add inbox CSS using existing app tokens such as `--app-bg`, `--app-bg-soft`, `--border-soft`, `--text`, `--text-muted`, and `--text-strong`.
- Keep required IDs and handler names stable for Task 4.
- Add small null guards to legacy Chat helper functions so switching to the Chat tab does not crash while behavior wiring is still pending.

Implementation order:

1. Append this audit addendum before changing frontend code.
2. Replace the Chat panel markup with the filter rail, conversation list, and workspace regions.
3. Add the inbox layout, list, message, composer, and responsive CSS.
4. Add compatibility null guards around old Chat helper DOM access.
5. Run lint, ESM build, and static ID checks.

## Campaign Groups UX Redesign Addendum

Date: 2026-05-27

Requested scope: redesign the `Chiến dịch` -> `Nhóm` workspace because the existing group tools were visually crowded and hard to operate.

Findings:

- The group workflow mixed source import, scoring, member scanning, invite/friend/message follow-up, and review tables in one long stack.
- Frequently used setup controls were not visually separated from advanced scoring and follow-up actions.
- Group/member row actions wrapped inconsistently and were hard to scan on tablet/mobile widths.
- Existing invite-group controls and stats need to remain available inside the redesigned Groups workflow.

Implementation direction:

- Keep every existing DOM ID and action handler stable.
- Reframe the Groups tab as a workbench with a hero, progress strip, source/import area, compact workflow rail, collapsed advanced sections, invite dashboard, and review tables.
- Move scoring and follow-up actions into disclosures so the default screen is easier to scan.
- Preserve group invite dashboard, group invite batch form, friend batch form, message batch form, member filters, and CSV/export actions.
- Validate with browser QA at mobile, tablet, and desktop viewports.

## AI Provider Configuration Addendum

Date: 2026-05-28

Requested scope: make the bot default to OpenRouter and add controls for provider selection, API key management, usage, cost, and token tracking.

Findings:

- The standalone `ui/` app and main server chat both expose AI workflows, but provider/model behavior is not configurable from the UI.
- Existing chat metadata shows timing and token totals after each answer, but there is no persistent usage ledger or cost summary.
- API keys must not be embedded in frontend HTML or committed source; management should mask saved keys and allow delete/replace.
- Adding provider controls affects navigation and settings-level workflows, so the change should stay focused and reuse existing card, field, button, and tab patterns.

Implementation direction:

- Add a compact AI settings panel using existing tokens and form components.
- Surface provider, model, OpenRouter routing options, masked key state, local usage totals, and remote OpenRouter key usage where available.
- Keep chat and bot workflows intact while routing model calls through a shared backend provider module.
- Validate responsive layout at mobile, tablet, and desktop widths and record results in `docs/FRONTEND_FINAL_REPORT.md`.

## Chat Inbox Handling And Sync Addendum

Date: 2026-05-28

Requested scope: keep conversations visible after marking them handled, make unhandled conversations visually stand out
with a Messenger-like bold row and red notification badge, and improve recent conversation sync so repeated scans do not
behave like a fresh device every time.

Findings:

- The Chat inbox defaults to the `unhandled` status filter, so marking the selected conversation handled removes it
  from the active list immediately.
- Conversation rows use neutral badges for both handled and unhandled states, so the operator cannot scan urgency as
  quickly as a familiar unread inbox pattern.
- Recent sync currently posts an empty `threadIdLocalMsgId` map on every run. That makes each run look like a fresh
  local device state and can return only the same preload batch instead of progressing through all conversations.

Implementation direction:

- Default the Chat inbox to `all` conversations and keep explicit filters available.
- Render unhandled rows with bold title/preview text plus a red unread-count indicator.
- Build recent sync from the stored latest per-thread message IDs, then loop through Zalo `more` batches while updating
  the local map from returned messages and `clearUnreads`.
- Keep QR relogin bound to the same account ID and UID; document that a QR refresh can still create a new Zalo Web
  device if Zalo rotates the cookie/IMEI pair.

## Stored Account QR Relogin Addendum

Date: 2026-05-28

Requested scope: make QR relogin available when a saved account is no longer active, and preserve IMEI/client per
account so later account switching can reuse the same device identity.

Findings:

- `/accounts` only returned active in-memory sessions, so a saved account disappeared from the sidebar after session
  restore failed.
- Account Manager overview and detail depended on active sessions, which hid the QR relogin action exactly when the
  operator needed it.
- The QR relogin route already had a per-account path, but the UI made it secondary and inaccessible for stored-only
  accounts.
- Once `/accounts` includes stored offline accounts, QR polling must ignore inactive stored records or it can falsely
  finish before the relogin stream creates a real active session.

Implementation direction:

- Merge active sessions and stored credentials in account list APIs without exposing cookies in the list response.
- Let Account Manager render stored-only/offline account detail with saved IMEI, client/User-Agent, proxy, and cookie
  visibility.
- Move the QR relogin action into prominent sidebar and Account Manager controls.
- Disable live-only actions for offline accounts while keeping historical data and QR relogin reachable.

## Unified Dark Operations Redesign Addendum

Date: 2026-06-01

Requested scope:

- Audit and redesign the frontend UI while preserving business logic.
- Keep the dark theme but make the interface more professional and consistent.
- Remove or replace unrelated/random imagery; use abstract gradient, technical pattern, icon illustration, or visuals tied to teamwork, coding, learning, and analytics.
- Standardize cards, buttons, filters, badges, icons, spacing, typography, empty/loading/error states, and responsive behavior.

Files inspected:

- `server/src/ui.ts`
- `server/src/index.ts`
- `ui/public/index.html`
- `ui/server.ts`
- `docs/FRONTEND_AUDIT.md`
- `docs/DESIGN_SYSTEM_NOTES.md`
- Required local frontend skills in `.codex/skills/`

Current UI problems:

- Severity high: `server/src/ui.ts` has multiple accumulated polish layers. Tokens are redefined several times, causing inconsistent radius, elevation, button treatment, and active states across Account, AI, Inbox, Campaign, Listener, MCP, Data, and modal surfaces.
- Severity high: components use a mix of pill buttons, rounded cards, old Tailwind utility strings, and custom classes without a single visual contract. The result feels less deliberate than the product workflow deserves.
- Severity medium: empty states are mostly plain text blocks. They do not communicate a consistent product state, and loading/error states do not share a common panel style.
- Severity medium: visual background treatment depends mostly on broad radial gradients. It needs a more intentional abstract/technical pattern while avoiding unrelated images or random photos.
- Severity medium: the UI uses real avatars/attachments/QR images where they are business data, but no decorative image audit path distinguishes operational media from decoration.
- Severity medium: mobile layout is usable, but primary controls can feel large and stacked unevenly; spacing and touch targets need a tighter shared rhythm.

Design direction:

- Aesthetic: industrial-utilitarian operations console.
- Purpose: operators manage Zalo accounts, conversations, AI, and campaign queues with dense but readable information.
- Constraints: no framework rewrite, no business-logic change, preserve DOM IDs and inline handlers, keep dark theme, avoid unrelated photos/random imagery.
- Memorable detail: a subtle `signal grid` visual language: abstract grid/circuit patterns, analytics glows, and compact status rails on cards and empty states.

Proposed fix:

- Add a final unified design-system CSS layer in `server/src/ui.ts` that normalizes tokens, shell surfaces, cards, buttons, fields, filters, badges, tables, drawers, modals, empty/loading/error states, and responsive spacing.
- Keep business media intact: QR image, contact avatars, profile avatars, and message attachments remain because they are user/account content, not decorative stock imagery.
- Replace decorative treatment with CSS-only abstract gradients and technical grid/pattern overlays.
- Tighten radius to a more professional product system and make cards/buttons/filters share the same spacing and typography scale.
- Update `docs/DESIGN_SYSTEM_NOTES.md` and `docs/FRONTEND_FINAL_REPORT.md`.

Implementation order:

1. Append this audit addendum before code changes.
2. Update design-system notes with the unified token/component contract.
3. Add the final CSS system layer to `server/src/ui.ts` without changing route calls, IDs, or handlers.
4. Restart the server and run browser visual QA at 390x844, 768x1024, and 1440x900.
5. Run lint/type/build checks that are available in the current environment.

## Campaign Friendly Redesign Addendum

Date: 2026-06-01

Requested scope: redesign the `Chiến dịch` area so it is friendlier and easier to use while preserving existing
Phase 1 business logic.

Files inspected before coding:

- `server/src/ui.ts`
- `docs/FRONTEND_AUDIT.md`
- `docs/DESIGN_SYSTEM_NOTES.md`
- `docs/FRONTEND_FINAL_REPORT.md`
- Required local frontend skills in `.codex/skills/`
- Meta-harness artifacts archived in `docs/archive/meta-harness-runs/campaign-friendly-redesign-2026-06-01/`

Current Campaign UX findings:

- Severity high: the Campaign dashboard exposes useful actions, but the first screen reads as metrics plus buttons
  rather than an operator workflow. New users have to infer whether they should import leads, find groups, create a
  queue, or inspect errors.
- Severity high: `Chiến dịch` contains high-risk operations such as queue creation, approval, and run-next controls.
  The UI needs clearer sequencing and safer visual grouping without changing the underlying handlers.
- Severity medium: Dashboard quick actions, KPI cards, queue/funnel buttons, result panels, and empty states still
  vary in density and affordance even after the unified dark pass.
- Severity medium: mobile Campaign navigation is functional, but the hierarchy can feel compressed because header,
  status, filters, and cards compete for attention.
- Severity low: the section has abstract gradients, but the Campaign-specific visual language can better communicate
  teamwork, pipeline, and analytics without introducing image assets.

Design direction:

- Treat Campaign as an operations workbench with a clear path: prepare sources, qualify audience, build queue, then
  monitor results.
- Add a friendly workflow guide and more descriptive action tiles on the dashboard.
- Keep dense operational data, but separate "what to do next" from "what is happening now".
- Use CSS-only technical patterning, numbered steps, compact icons, and consistent state panels.

Implementation direction:

- Update Campaign markup/CSS in `server/src/ui.ts`, keeping existing IDs and inline handlers intact.
- Improve Campaign dashboard guidance, action card labels, KPI/status hierarchy, empty states, form affordances, and
  mobile wrapping.
- Keep all backend/API behavior unchanged.
- Validate with Playwright/browser screenshots at desktop, tablet, and mobile, then run available lint/type/build
  checks.

## Operator UI Completion Addendum

Date: 2026-06-06

Requested scope:

- Execute the recommended UI/UX improvement order: standardize the main operations console, optimize `Tin nhắn` and
  `Chiến dịch`, then polish desktop/tablet workflow density.
- Treat `http://localhost:3324/ui` as the main app. Do not touch the standalone QR console unless explicitly requested.
- Mobile is not a primary operating surface yet, but the app must remain usable for emergency checks without
  horizontal overflow or hidden primary navigation.

Files inspected before coding:

- `server/src/ui.ts`
- `docs/FRONTEND_AUDIT.md`
- `docs/DESIGN_SYSTEM_NOTES.md`
- `docs/FRONTEND_FINAL_REPORT.md`
- Required local frontend skills in `.codex/skills/`

Current UI findings:

- Severity high: `Tin nhắn` has the right three-region inbox model on desktop, but on mobile the filter rail, sync
  controls, and listener cards consume too much vertical space before the conversation list appears.
- Severity high: the app has several accumulated CSS polish layers. Visual quality is much better than the baseline,
  but operator controls still need one final contract for toolbar density, surface rhythm, selected states, and compact
  responsive behavior.
- Severity medium: `Chiến dịch` already exposes the correct workflow, but the header/nav/control area can still be more
  scannable as an operations command band, especially on tablet and smaller desktop widths.
- Severity medium: mobile is not a target workflow today, so the correct product decision is not to redesign every
  screen for mobile-first use. It should instead provide a compact, non-overflow fallback where key panels remain
  reachable.
- Severity low: Tailwind CDN warning remains from the existing no-build frontend approach and should be recorded as a
  known production limitation unless the project adopts a build-time CSS pipeline.

Proposed fix:

- Add a focused readiness QA script that checks main `/ui`, primary tabs, console errors, horizontal overflow, and the
  mobile `Tin nhắn` compactness threshold.
- Add a final "operator completion" CSS layer in `server/src/ui.ts` that normalizes command bars, cards, buttons,
  segmented filters, `Tin nhắn`, `Chiến dịch`, and responsive fallbacks without changing DOM IDs, handlers, routes, or
  business logic.
- Make `Tin nhắn` mobile compact by turning the filter rail into a short command block and moving heavy realtime/sync
  details out of the first viewport on small screens.
- Tighten Campaign and Account Manager command areas so primary actions remain obvious on desktop/tablet while still
  wrapping cleanly on mobile.

Implementation order:

1. Append this audit addendum and design-system notes before changing frontend code.
2. Add a QA script and run it once against the current app as the red check.
3. Implement the final CSS/markup polish in `server/src/ui.ts`.
4. Restart only the main server on port `3324`, then rerun the QA script.
5. Run browser visual QA at 390x844, 768x1024, and 1440x900.
6. Run lint/type/build checks that are available without credentialed Zalo integration tests.
7. Update `docs/FRONTEND_FINAL_REPORT.md` with changed files, validation commands, screenshots, and limitations.

## UI-Next Queue Manual Action Addendum

Date: 2026-06-25

Requested scope: continue integrating legacy Phase 1 workflows into `ui-next` until the new UI is usable without
falling back to the old console.

Files inspected:

-   `server/src/ui.ts`
-   `server/src/routes/zalo-phase1.ts`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/*Workbench.tsx`

Current UI problem:

1. `ui-next` can review, edit, approve, and run existing action-queue rows, but the Queue screen cannot create a
   one-off action through the generic `/phase1/action-queue` route.
   Severity: medium-high. Operators still need a safe replacement for legacy ad hoc action creation when generators
   are not the right entry point.

Proposed fix:

1. Add a compact manual action composer inside Queue using the existing `createAction` API.
2. Require `type`, `account_id`, `target_type`, `target_id`, and object-shaped payload JSON before submit.
3. Create only queued actions. Do not approve or run the action automatically.
4. After creation, prepend the action to the visible queue and open its JSON detail for review.
5. Reuse the existing Queue editor grid, badge, button, and JSON textarea patterns so the responsive layout remains
   consistent.

## UI-Next Safe Batch Queue Addendum

Date: 2026-06-25

Requested scope: continue making `ui-next` safe enough for marketing/ops to use without falling back to legacy batch
screens.

Files inspected:

-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupInviteWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/FriendRequestWorkbench.tsx`
-   `server/src/routes/zalo-phase1.ts`

Current UI problem:

1. Quick direct-message, group-invite, and friend-request batch flows created `approved` actions by default.
   Severity: high. This skips the explicit review state even though the new UI direction is safe queue review before
   execution.

Proposed fix:

1. Keep backend legacy-compatible: missing `auto_approve` still behaves as before.
2. Make `ui-next` send `auto_approve:false` for non-dry-run safe batch creation.
3. Keep created actions in `queued`, show queued copy, and open Queue review filtered to `queued`.
4. Keep all execution behind existing Queue approval/run controls.


## UI-Next MKT Saved Content Review Addendum

Date: 2026-06-25

Requested scope: continue the saved-content scheduling tool so the MKT team can check generated posts before the real
posting queue is created.

Files inspected:

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `server/src/routes/content-review.ts`
-   `server/src/content-review/rewrite-service.ts`
-   `server/src/store.ts`

Current UI problem:

1. Saved generated posts had date/time and content, but no explicit MKT review state.
   Severity: high. Operators could apply a saved draft into the post queue composer before MKT had marked it approved.

2. Existing saved rows needed a safe default state.
   Severity: medium. Old library rows must not silently become publishable when the review-status field is introduced.

Proposed fix:

1. Persist `review_status` with values `pending_review`, `approved`, and `needs_changes`.
2. Default older saved content items to `pending_review` during store normalization.
3. Mark rows saved through final MKT approval as `approved`.
4. Add review badges, status filter, edit-field support, and inline `Duyệt` / `Cần sửa` actions to the saved-content
   schedule review table.
5. Block `Dùng nội dung` until the saved content is `approved`, while still allowing operators to inspect and edit the
   draft first.

## UI-Next Campaign Profile Sets Addendum

Date: 2026-06-25

Requested scope: continue integrating remaining legacy Phase 1 operations into `ui-next`, specifically the account
profile-set workflow used before marketing outreach.

Files inspected:

-   `server/src/routes/zalo-phase1.ts`
-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/GoalCards.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/workbenches/*Workbench.tsx`

Current UI problem:

1. Legacy `/ui` exposed account/profile-set operations, but `ui-next` did not provide a campaign workbench for creating
   profile sets or queueing `update_profile` actions.
   Severity: medium-high. Operators had to leave the new campaign console to prepare MKT account profiles.

2. Profile updates need the same safe review-first behavior as other campaign actions.
   Severity: high. The new UI must create `queued` actions only and leave approval/execution to Queue review.

Proposed fix:

1. Add a new Campaign goal named `Tài khoản` for account profile preparation.
2. Add `campaignApi` wrappers for Phase 1 accounts, profile sets, profile-set creation, and profile-set application.
3. Build a `ProfileSetsWorkbench` that loads accounts/profile sets, creates a reusable profile set, and queues
   `update_profile` for a selected account/profile set.
4. Do not call approve or run endpoints from the workbench.
5. Provide a direct handoff to Queue review filtered to `update_profile` and `queued`.

## UI-Next Campaign Account Role/Status Addendum

Date: 2026-06-25

Requested scope: continue the Campaign `Tài khoản` workflow so operators can manage Phase 1 account readiness without
leaving the campaign console.

Files inspected:

-   `server/src/routes/zalo-phase1.ts`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/campaigns/workbenches/ProfileSetsWorkbench.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`

Current UI problem:

1. `ui-next` already had account role/status controls in the main Account page, but Campaign > `Tài khoản` still showed
   Phase 1 role/status as read-only.
   Severity: medium. Operators preparing campaign accounts had to leave the campaign workflow to change account
   readiness metadata.

2. Role/status edits should remain local metadata updates and must not approve or run queue actions.
   Severity: high. The account workbench should make safe setup changes only.

Proposed fix:

1. Add Campaign API wrappers for `PATCH /phase1/accounts/:accountId/role` and
   `PATCH /phase1/accounts/:accountId/status`.
2. Add role, status, and risk-flag controls to `ProfileSetsWorkbench` bound to the selected account.
3. Update the account table immediately after save so operators can verify readiness metadata.
4. Keep queue execution unchanged; no approve/run endpoint should be called by role/status edits.

## UI-Next Queue Global Run-Next Addendum

Date: 2026-06-25

Requested scope: continue restoring legacy Queue operations in `ui-next` while keeping explicit operator confirmation.

Files inspected:

-   `server/src/ui.ts`
-   `server/src/routes/zalo-phase1.ts`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`

Current UI problem:

1. Legacy `/ui` Queue had `Chạy tiếp`, which calls `POST /phase1/action-queue/run-next` without an account filter.
   `ui-next` only supported run-next by explicit action ID or by account ID.
   Severity: medium-high. Operators could not run the next globally approved action from the new Queue screen.

2. Global run-next is operationally sensitive.
   Severity: high. Restoring it should not make accidental execution easier.

Proposed fix:

1. Add a dedicated `runNextAnyAction()` API wrapper that posts `{}` to `/phase1/action-queue/run-next`.
2. Add a separate `Run next global` button in Queue.
3. Require a two-step confirmation before the global run request is sent.
4. Preserve the returned run result message after refreshing the queue.
5. Browser-test the workflow with route mocks so no real backend run-next is executed during QA.

## UI-Next Queue Account Suggestions Addendum

Date: 2026-06-25

Requested scope: continue restoring legacy Queue usability in `ui-next` without weakening Queue execution safeguards.

Files inspected:

-   `server/src/ui.ts`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`

Current UI problem:

1. Legacy `/ui` Queue populated account selects for filtering/run-next/manual action creation, but `ui-next` required
   operators to type account IDs manually.
   Severity: medium. Manual account entry increases mistakes during sensitive queue review work.

2. The Queue screen still needs to support ad hoc account IDs.
   Severity: medium. Converting the fields to hard selects would block manual recovery workflows where an account is
   not present in the current snapshot.

Proposed fix:

1. Load `GET /phase1/accounts` when Queue mounts.
2. Add a shared `datalist` with account display name, ID, role, and status.
3. Attach that datalist to both `Account ID để run-next` and `New action account` while preserving free-text input.
4. Show a compact readiness badge with the account suggestion count.
5. Keep account suggestions read-only: loading the list must not approve, run, or create queue actions.
