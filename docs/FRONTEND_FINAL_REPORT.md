# Frontend Final Report

Current source of truth: use the latest dated section first. Older sections are retained as historical notes, and old
browser evidence has been moved to `docs/archive/frontend-qa-legacy/` so `docs/frontend-qa/` can hold only current QA
artifacts.

## UI Next Sales Mode

Date: 2026-06-28

## Request Summary

Make the web app easier for Sales/Marketing operators who are not technical users by changing confusing technical
wording, making the default navigation focus on daily work, and moving lower-level controls behind an advanced area.

## Implementation Summary

-   Added a default Sales Mode navigation model: `Chiến dịch`, `Tin nhắn`, and `Tài khoản` stay visible as the primary
    workflow; `Thiết lập AI`, `Theo dõi hệ thống`, and `Công cụ kỹ thuật` now sit under `Nâng cao`.
-   Reworded the application shell from technical console language to operator language, including the brand, selected
    account strip, readiness badge, and account shortcut.
-   Reworked Campaign dashboard labels so Sales users see business workflow terms such as `Hàng chờ gửi`,
    `Tác vụ tự động`, `Tin nhắn & nhắc việc`, and `Giai đoạn khách`.
-   Updated account management wording around login status, QR relogin, cookie login, proxies, snapshots, bot runtime,
    MCP tools, and safe account actions.
-   Renamed the Agent Jobs workbench surface to `Tác vụ tự động` and changed the common controls to operator-facing
    verbs such as `Nhận`, `Hoàn tất`, and `Chạy lại`.
-   Reframed the tools page as `Công cụ kỹ thuật` inside the advanced area while keeping API details available for
    technical operators.

## Files Changed

-   `docs/superpowers/specs/2026-06-28-sales-mode-design.md`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `ui-next/src/app/routes.ts`
-   `ui-next/src/app/shell/AppShell.tsx`
-   `ui-next/src/styles.css`
-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/GoalCards.tsx`
-   `ui-next/src/features/campaigns/workbenches/AgentJobsWorkbench.tsx`
-   `ui-next/src/features/accounts/accountHubModel.ts`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountQrPanel.tsx`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/app/App.test.tsx`
-   `ui-next/src/app/AppFallback.test.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/features/accounts/AccountQrPanel.test.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/AgentJobsWorkbench.test.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `ui-next/src/features/events/EventsPage.test.tsx`

## Validation Status

-   `npm --prefix ui-next test -- App.test.tsx`: passed.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx`: passed.
-   `npm --prefix ui-next test -- AccountsPage.test.tsx AccountQrPanel.test.tsx accountHubModel.test.ts`: passed.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx AgentJobsWorkbench.test.tsx`: passed.
-   `npm --prefix ui-next test -- ToolsPage.test.tsx`: passed.
-   `npm --prefix ui-next test -- AiPage.test.tsx`: passed.
-   `npm --prefix ui-next test -- EventsPage.test.tsx`: passed.
-   `npm --prefix ui-next test -- AppFallback.test.tsx`: passed.
-   `npm --prefix ui-next test`: passed with 36 test files and 339 tests.
-   `npm --prefix ui-next run build`: passed. Vite still reports the existing chunk-size warning for the main bundle.
-   `bun run build`: passed.
-   `bun run lint`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   The local server on port `3324` was already running, so it was not restarted. `/ui-next` served the rebuilt UI.
-   Desktop 1440x1000: verified the primary navigation only exposes Sales workflows by default, the `Nâng cao` menu
    contains technical routes, and account/runtime status labels use operator wording.
-   Mobile 390x844: verified the navigation stacks without visible overlap and the advanced menu remains reachable.
-   Screenshots:
    -   `docs/frontend-qa/sales-mode-desktop-1440.png`
    -   `docs/frontend-qa/sales-mode-advanced-menu-desktop-1440.png`
    -   `docs/frontend-qa/sales-mode-mobile-390.png`
    -   `docs/frontend-qa/sales-mode-advanced-menu-mobile-390.png`

## Known Limitations

-   Deep technical workflows still intentionally expose backend concepts such as API method names, JSON payloads, and
    raw job/status identifiers where operators need exact system detail or where changing terms would risk breaking
    existing workflows.
-   The Vite main bundle still exceeds the default 500 kB warning threshold; this was already present and should be
    handled as a separate code-splitting or bundle-budget task.
-   This slice improves wording and navigation only. It does not change campaign execution, account login behavior,
    message sending, queue processing, or Zalo API integration logic.

## Message Thread Identity Labels

Date: 2026-06-28

## Request Summary

Fix the message inbox so chat boxes show Zalo names or group names instead of only numeric UID/thread IDs, covering both
`/ui-next` and the legacy `/ui` console.

## Implementation Summary

-   Added a persisted message thread identity cache used by conversation summaries.
-   Added `POST /messages/:accountId/thread-identities/resolve`, resolving DM names with `getUserInfo` and group names
    with `getGroupInfo`, then saving the labels for future inbox loads.
-   Updated `/ui-next` to show `Chưa rõ tên · UID ...` for unresolved numeric IDs and added `Cập nhật tên hội thoại`.
-   Updated legacy `/ui` with the same unresolved UID fallback and a `Cập nhật tên hội thoại` action in the inbox header.
-   Kept the resolve action metadata-only; browser QA confirmed it does not call message send endpoints.

## Files Changed

-   `server/src/store.ts`
-   `server/src/routes/messages.ts`
-   `server/src/ui.ts`
-   `ui-next/src/features/messages/messageTypes.ts`
-   `ui-next/src/features/messages/messagesApi.ts`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/messagesApi.test.ts`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `scripts/check-chat-inbox-store.ts`
-   `scripts/check-chat-inbox-routes.ts`
-   `scripts/check-legacy-ui-thread-identities.ts`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-thread-identity-desktop-1440.png`
-   `docs/frontend-qa/ui-next-thread-identity-tablet-768.png`
-   `docs/frontend-qa/ui-next-thread-identity-mobile-390.png`
-   `docs/frontend-qa/legacy-ui-thread-identity-desktop-1440.png`
-   `docs/frontend-qa/legacy-ui-thread-identity-tablet-768.png`
-   `docs/frontend-qa/legacy-ui-thread-identity-mobile-390.png`

## Validation Status

-   `node --experimental-strip-types scripts\check-legacy-ui-thread-identities.ts` passed.
-   `node --experimental-strip-types scripts\check-chat-inbox-store.ts` passed.
-   `node --experimental-strip-types scripts\check-chat-inbox-routes.ts` passed.
-   `npm run test -- MessagesPage.test.tsx messagesApi.test.ts` from `ui-next/` passed with 44 tests.
-   `npm run build` from `ui-next/` passed. Vite reported the existing chunk-size warning.
-   `bun run lint` passed.
-   `bun run build` passed.

## Browser QA Evidence

-   Routes checked: `http://localhost:3324/ui-next` and `http://localhost:3324/ui`.
-   Current local server: PID `14724`, `GET /`, `/ui`, `/ui-next`, and `/accounts` returned `200`.
-   `/ui-next` mocked message APIs and verified unresolved UID display changed to `Khach Browser Resolve` after pressing
    `Cập nhật tên hội thoại`.
-   `/ui` mocked message APIs with real Tailwind CDN loading and verified unresolved UID display changed to
    `Khach Legacy Resolve`; one resolve POST was made and no `/send` request was made.
-   Viewports checked for both UI surfaces: desktop 1440x900, tablet 768x1024, mobile 390x844.
-   Legacy `/ui` responsive metrics showed no horizontal overflow on all three checked viewports.

## Known Limitations

-   Resolving names requires an active logged-in account session. If Zalo hides a profile, the user is not reachable, or
    group info is unavailable, the UI will keep showing `Chưa rõ tên · UID ...`.
-   Browser QA used mocked Zalo API responses and did not send real messages or call live Zalo profile/group APIs.

## UI Next QR Login Fix

Date: 2026-06-27

## Request Summary

Fix the `/ui-next` QR Login flow so operators can generate a visible QR code from the new account console.

## Implementation Summary

-   Normalized account QR images in the backend SSE route so `qr` events now send browser-ready data URLs.
-   Added matching QR image normalization in `AccountQrPanel` to tolerate either raw base64 or complete data URLs.
-   Added a 30 second pre-QR generation timeout so stalled upstream/proxy requests surface as QR errors before scan
    waiting begins.
-   Preserved the existing two-step QR start flow, scan callbacks, and credential save path.

## Files Changed

-   `server/src/routes/accounts.ts`
-   `ui-next/src/features/accounts/AccountQrPanel.tsx`
-   `ui-next/src/features/accounts/AccountQrPanel.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-qr-login-fixed-desktop-1440.png`
-   `docs/frontend-qa/ui-next-qr-login-fixed-tablet-768.png`
-   `docs/frontend-qa/ui-next-qr-login-fixed-mobile-390.png`

## Validation Status

-   Targeted account tests passed with `npm run test -- AccountQrPanel.test.tsx AccountsPage.test.tsx`.
-   Real backend SSE route checked with Node `fetch` streaming against
    `http://localhost:3324/accounts/login/qr`; it emitted `event: qr` with `image` starting
    `data:image/png;base64,`, image length `22214`, and token length `82`.
-   Full UI Next tests: `npm run test` from `ui-next/` passed with 36 files and 337 tests.
-   UI Next build/typecheck: `npm run build` from `ui-next/` passed. Vite reported the existing chunk-size warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Browser QA mocked `EventSource` to emit a raw base64 QR payload, then verified `AccountQrPanel` rendered it as an
    `<img>` data URL.
-   Viewports checked:
    -   Desktop 1440x900.
    -   Tablet 768x1024.
    -   Mobile 390x844.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-qr-login-fixed-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-qr-login-fixed-tablet-768.png`
    -   `docs/frontend-qa/ui-next-qr-login-fixed-mobile-390.png`

## Known Limitations

-   Browser QA did not complete a real Zalo device scan or login confirmation. The verified scope is QR generation,
    SSE delivery, image rendering, and error handling before scan wait.
-   Native browser `EventSource` automation was unreliable in Playwright for this local SSE path, so real SSE delivery
    was verified with `curl` and responsive image rendering was verified with a mocked browser event.

## UI Next Login Proxy Parity

Date: 2026-06-27

## Request Summary

Make `/ui-next` login and proxy workflows usable like the legacy `/ui` console, especially QR relogin with a selectable
proxy for offline stored accounts.

## Implementation Summary

-   Reused the `AccountQrPanel` proxy selector for both new-account QR login and QR relogin.
-   Added relogin proxy state in `AccountsPage`, defaulting to the selected account's current/stored proxy.
-   Operators can now choose no proxy or any saved proxy before starting QR relogin.
-   QR relogin still uses the existing two-step safety gate and does not open EventSource until explicit confirmation.
-   Account context and readiness overview refresh after relogin completes.

## Files Changed

-   `ui-next/src/features/accounts/AccountQrPanel.tsx`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-login-proxy-parity-desktop-1440.png`
-   `docs/frontend-qa/ui-next-login-proxy-parity-tablet-768.png`
-   `docs/frontend-qa/ui-next-login-proxy-parity-mobile-390.png`

## Validation Status

-   Targeted tests: `npm run test -- AccountsPage.test.tsx AccountQrPanel.test.tsx` passed with 2 files and 18 tests.
-   Full UI Next tests: `npm run test` from `ui-next/` passed with 36 files and 337 tests.
-   UI Next build/typecheck: `npm run build` from `ui-next/` passed. Vite reported the existing chunk-size warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Active server during QA: port `3324`.
-   Browser QA opened `Tài khoản`, selected an offline account, selected a saved proxy in `Proxy cho QR relogin`, then
    clicked `Chuẩn bị QR relogin` and `Bắt đầu QR relogin`.
-   `EventSource` was mocked in the browser page so no real QR/Zalo login was triggered during QA.
-   Verified the QR relogin URL included the selected proxy:
    `/accounts/201717167719575333/login/qr?proxyUrl=http%3A%2F%2Fmobi4%3Atanlong04%40proxy.longnguyenrealtortx.asia%3A8003`.
-   Console errors and page errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: no horizontal overflow.
    -   Tablet 768x1024: no horizontal overflow.
    -   Mobile 390x844: no horizontal overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-login-proxy-parity-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-login-proxy-parity-tablet-768.png`
    -   `docs/frontend-qa/ui-next-login-proxy-parity-mobile-390.png`

## Known Limitations

-   Browser QA intentionally mocked `EventSource`, so it verified UI behavior and generated QR URL without opening a real
    Zalo QR session. A real scan still requires an operator-owned Zalo device.

## UI Next Post Copy Saved Content

Date: 2026-06-26

## Request Summary

Add a safe MKT handoff action so saved generated posts can be copied from the schedule review table without queueing,
posting, or sending anything.

## Implementation Summary

-   Added a `Copy nội dung` action for each saved content row in `Posting schedule review`.
-   The action copies trimmed `generated_content` to the browser clipboard and is disabled when content is empty.
-   Copy success, clipboard-unavailable, and error states are reported through the existing content-review status text.
-   The copy path stays read-only and does not call action queue, review patch, post, or send APIs.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-copy-content-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-copy-content-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-copy-content-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/PostWorkbench.test.tsx -t "copies saved content"`
    failed because no `Copy nội dung content_review_1` button existed.
-   Targeted GREEN: the same focused command passed after implementation.
-   Post workbench suite:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/PostWorkbench.test.tsx` passed with 25 tests.
-   Full UI Next tests: `npm --prefix ui-next test -- --run` passed with 36 files and 336 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing large chunk warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 20468; `/ui-next` returned 200.
-   Browser QA used cached Playwright with mocked `/accounts`, `/phase1/dashboard`, `/phase1/accounts`,
    `/phase1/invite-source-groups`, `/phase1/invite-target-groups`, and `/content-review/library`.
-   The QA script opened `Chiến dịch`, selected `Đăng bài`, clicked `Copy nội dung content_review_1`, verified clipboard
    text was `Noi dung can copy cho MKT.`, and verified no non-GET API write occurred.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-copy-content-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-copy-content-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-copy-content-mobile-390.png`

## Known Limitations

-   This slice only copies one saved post at a time; it does not add bulk export, bulk copy, or scheduled auto-posting.

## UI Next Post Daily Status Filter

Date: 2026-06-26

## Request Summary

Make the saved-post daily board faster for MKT review by letting reviewers jump from a day/status count directly to the
matching saved-post rows.

## Implementation Summary

-   Converted per-day MKT status counts into compact accessible filter buttons.
-   Clicking a status count sets both `Lọc ngày đăng` and `Lọc trạng thái MKT`.
-   The shortcut keeps the existing badge visual treatment and reuses the existing client-side filtering.
-   The flow remains read-only: it does not approve, mark needs-changes, queue, post, or send content.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-daily-status-filter-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-daily-status-filter-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-daily-status-filter-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/PostWorkbench.test.tsx -t "filters the saved schedule by day and MKT status"`
    failed because no `Lọc Cần sửa ngày 2026-06-24` button existed.
-   Targeted GREEN: the same focused command passed.
-   Post workbench suite:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/PostWorkbench.test.tsx` passed with 24 tests.
-   Full UI Next tests: `npm --prefix ui-next test -- --run` passed with 36 files and 335 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing large chunk warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 20468; `/ui-next` returned 200.
-   Browser QA used cached Playwright with mocked `/accounts`, `/phase1/dashboard`, `/phase1/accounts`,
    `/phase1/invite-source-groups`, `/phase1/invite-target-groups`, and `/content-review/library`.
-   The QA script opened `Chiến dịch`, selected `Đăng bài`, clicked `Lọc Cần sửa ngày 2026-06-24`, verified the date
    filter became `2026-06-24`, verified the MKT status filter became `needs_changes`, and confirmed only the matching
    saved post stayed visible.
-   Browser QA failed on any unexpected API write call under `/phase1/*` or `/content-review/*`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-daily-status-filter-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-daily-status-filter-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-daily-status-filter-mobile-390.png`

## Known Limitations

-   This slice adds filtering shortcuts only; it does not add bulk approval, bulk editing, or exporting filtered day
    buckets.

## UI Next Post Daily Status Counts

Date: 2026-06-26

## Request Summary

Continue moving the new UI toward full daily MKT usability by making the saved-post schedule board show review readiness
per publishing day.

## Implementation Summary

-   Added per-day MKT review status counts to `Posting schedule review`.
-   The daily board now shows badges such as `1 Chờ MKT`, `1 Đã duyệt`, and `1 Cần sửa` alongside missing time/group
    readiness badges.
-   Counts are derived client-side from the existing `/content-review/library` response.
-   No queue, posting, sending, or review-status mutation is triggered by the daily summary.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-daily-status-counts-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-daily-status-counts-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-daily-status-counts-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/PostWorkbench.test.tsx -t "summarizes MKT review status counts"`
    failed because the daily board only rendered total posts, times, and missing field badges.
-   Targeted GREEN: the same focused command passed.
-   Post workbench suite:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/PostWorkbench.test.tsx` passed with 23 tests.
-   Full UI Next tests: `npm --prefix ui-next test -- --run` passed with 36 files and 334 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing large chunk warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 20468; `/ui-next` returned 200.
-   Browser QA used cached Playwright with mocked `/accounts`, `/phase1/dashboard`, `/phase1/accounts`,
    `/phase1/invite-source-groups`, `/phase1/invite-target-groups`, and `/content-review/library`.
-   The QA script opened `Chiến dịch`, selected `Đăng bài`, verified the daily board showed `1 Chờ MKT`,
    `1 Đã duyệt`, and `1 Cần sửa`, then clicked the date filter and verified `3/3 saved posts`.
-   Browser QA failed on any unexpected API write call under `/phase1/*` or `/content-review/*`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-daily-status-counts-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-daily-status-counts-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-daily-status-counts-mobile-390.png`

## Known Limitations

-   This slice summarizes MKT review status per day; it does not add one-click bulk approve, bulk edit, or a day-level
    export.

## UI Next Message Timeline Hide

Date: 2026-06-26

## Request Summary

Expose the existing stored-message hide operation directly in the main Messages conversation timeline.

## Implementation Summary

-   Added a per-message `Ẩn tin` action to selected conversation timeline messages.
-   Added a two-step confirmation flow: first click shows `Xác nhận ẩn tin ...`; second click calls
    `DELETE /messages/:accountId/:messageId`.
-   Replaced the hidden message in local timeline/conversation state and rendered a `Đã ẩn` badge.
-   Kept the action separate from draft send, sync, CRM save, and diagnostics flows.
-   Reused existing `Button`, `Badge`, and `EyeOff` icon patterns with responsive wrapping.

## Files Changed

-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-timeline-hide-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-timeline-hide-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-timeline-hide-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- --run src/features/messages/MessagesPage.test.tsx -t "hides a selected timeline"`
    failed because the timeline did not render `Ẩn tin m2`.
-   Targeted GREEN: the same focused command passed.
-   Messages suite:
    `npm --prefix ui-next test -- --run src/features/messages/MessagesPage.test.tsx` passed with 26 tests.
-   Full UI Next tests: `npm --prefix ui-next test -- --run` passed with 36 files and 333 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing large chunk warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 20468; `/ui-next` returned 200.
-   Browser QA used cached Playwright with mocked `/accounts`, conversation list, selected thread, draft load, and
    message hide routes.
-   The QA script selected `Tin nhắn`, opened `Khach A`, clicked `Ẩn tin m2`, verified no DELETE happened, clicked
    `Xác nhận ẩn tin m2`, verified exactly one DELETE, and checked the `Đã ẩn` badge.
-   Browser QA failed on any unexpected write call such as send, sync, or Phase 1 mutation.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without page-level horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-timeline-hide-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-timeline-hide-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-timeline-hide-mobile-390.png`

## Known Limitations

-   This slice hides one stored timeline message at a time; it does not add bulk hide, undo, or a hidden-message filter
    to the main conversation timeline.

## UI Next Post Schedule Show More

Date: 2026-06-26

## Request Summary

Continue improving the MKT saved-content review workflow by making truncated posting schedules visible and expandable.

## Implementation Summary

-   Added a 20-row default visible window for saved posting schedule rows.
-   Added `Đang hiển thị n/m bài phù hợp` so reviewers know whether the table is complete.
-   Added `Xem thêm lịch đăng` to reveal the next 20 matching saved posts without mutating content or queue state.
-   Reset the visible window when saved content or schedule filters change.
-   Reused the existing table/button styles and added a small responsive footer pattern.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-schedule-show-more-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-schedule-show-more-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-schedule-show-more-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/PostWorkbench.test.tsx -t "truncated"`
    failed because the schedule table did not render `Đang hiển thị 20/25 bài phù hợp.`.
-   Targeted GREEN: the same focused command passed.
-   Post Workbench suite:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/PostWorkbench.test.tsx` passed with 22
    tests.
-   Full UI Next tests: `npm --prefix ui-next test -- --run` passed with 36 files and 332 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 20468; `/ui-next` returned 200.
-   Browser QA used cached Playwright with mocked read-only Phase 1 and content-review routes for `/phase1/dashboard`,
    `/phase1/accounts`, `/phase1/invite-source-groups`, and `/content-review/library`.
-   The QA script selected Campaign > `Đăng bài`, loaded 25 saved posts, verified the first view showed `20/25`, clicked
    `Xem thêm lịch đăng`, verified `25/25` and `content_bulk_25`, and failed on any unexpected write call.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without page-level horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-schedule-show-more-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-schedule-show-more-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-schedule-show-more-mobile-390.png`

## Known Limitations

-   This slice adds incremental reveal for the saved posting schedule only; it does not add pagination URLs, CSV export,
    or bulk schedule actions.

## UI Next Queue Retry Label

Date: 2026-06-25

## Request Summary

Align Queue Workbench failed/blocked action copy with legacy retry wording.

## Implementation Summary

-   Added retry-action detection for `failed` and `blocked` rows.
-   Rendered retry rows as `Chạy lại` and pending retry confirmation as `Xác nhận chạy lại`.
-   Kept normal action rows on the existing `Chạy` and `Xác nhận chạy` copy.
-   Preserved the two-step safety flow; the first retry click does not call `run-next`.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-queue-retry-label-desktop-1440.png`
-   `docs/frontend-qa/ui-next-queue-retry-label-tablet-768.png`
-   `docs/frontend-qa/ui-next-queue-retry-label-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/QueueWorkbench.test.tsx -t "labels failed and blocked"`
    failed because the failed row button was still labeled `Chạy act_failed`.
-   Targeted GREEN: the same focused command passed.
-   Queue Workbench suite: `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
    passed with 15 tests.
-   Full UI Next tests: `npm --prefix ui-next test -- --run` passed with 36 files and 331 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Browser QA used cached Playwright with mocked read-only Phase 1 routes for `/phase1/dashboard`,
    `/phase1/action-queue`, `/phase1/action-queue/stats`, and `/phase1/accounts`.
-   The QA script selected Campaign > `Hàng đợi/Kiểm lỗi`, verified the failed row button text was `Chạy lại`, clicked
    it once, verified it changed to `Xác nhận chạy lại`, and confirmed no write call occurred.
-   Browser QA failed on any POST, PUT, PATCH, or DELETE to `/phase1/*`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without page-level horizontal overflow.
-   Console errors and page errors were empty during the clean Playwright QA run.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-retry-label-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-retry-label-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-retry-label-mobile-390.png`

## Known Limitations

-   This slice changes operator-facing retry copy only; actual retry execution remains the existing explicit second-click
    run-next flow.

## UI Next Queue Issue KPI Filter

Date: 2026-06-25

## Request Summary

Fix Queue Workbench issue KPI filtering so `failed` and `blocked` actions stay visible together.

## Implementation Summary

-   Added a synthetic `issues` queue status filter in `filterQueueItems`.
-   Added a `failed + blocked` option to the status select so grouped filtering is visible.
-   Changed the `Lỗi / bị chặn` KPI to toggle `issues` instead of only `failed`.
-   Kept the behavior client-side/read-only; no queue mutation is triggered while filtering.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/workbenchUtils.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-queue-issue-kpi-filter-desktop-1440.png`
-   `docs/frontend-qa/ui-next-queue-issue-kpi-filter-tablet-768.png`
-   `docs/frontend-qa/ui-next-queue-issue-kpi-filter-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/QueueWorkbench.test.tsx -t "failed and blocked actions together"`
    failed because `act_blocked` disappeared after clicking the issue KPI.
-   Targeted GREEN: the same focused command passed.
-   Queue Workbench suite: `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
    passed with 14 tests.
-   Full UI Next tests: `npm --prefix ui-next test -- --run` passed with 36 files and 330 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Browser QA used cached Playwright with mocked read-only Phase 1 routes for `/phase1/dashboard`,
    `/phase1/action-queue`, `/phase1/action-queue/stats`, and `/phase1/accounts`.
-   The QA script selected Campaign > `Hàng đợi/Kiểm lỗi`, clicked the `Lỗi / bị chặn` KPI, verified both
    `act_failed` and `act_blocked` stayed visible, and confirmed the status select value was `issues`.
-   Browser QA failed on any POST, PUT, PATCH, or DELETE to `/phase1/*`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without page-level horizontal overflow.
-   Console errors and page errors were empty during the clean Playwright QA run.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-issue-kpi-filter-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-issue-kpi-filter-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-issue-kpi-filter-mobile-390.png`

## Known Limitations

-   This slice only fixes grouped filtering; retry/remediation actions remain the existing explicit run controls.

## UI Next Queue Skipped KPI

Date: 2026-06-25

## Request Summary

Continue queue parity in `/ui-next` by exposing skipped queue actions in the Queue Workbench KPI board.

## Implementation Summary

-   Added a `Bỏ qua` KPI card beside pending/running/success/failed cards.
-   Displayed the skipped action count and a compact `action đã bỏ qua` summary.
-   Made the card toggle the existing `skipped` status filter.
-   Kept the behavior client-side/read-only; loading and filtering do not mutate queue actions.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-queue-skipped-kpi-desktop-1440.png`
-   `docs/frontend-qa/ui-next-queue-skipped-kpi-tablet-768.png`
-   `docs/frontend-qa/ui-next-queue-skipped-kpi-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/QueueWorkbench.test.tsx -t "skipped queue totals"`
    failed because `1 action đã bỏ qua` was not rendered.
-   Targeted GREEN: the same focused command passed.
-   Queue Workbench suite: `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
    passed with 13 tests.
-   Full UI Next tests: `npm --prefix ui-next test -- --run` passed with 36 files and 329 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Browser QA used cached Playwright with mocked read-only Phase 1 routes for `/phase1/dashboard`,
    `/phase1/action-queue`, `/phase1/action-queue/stats`, and `/phase1/accounts`.
-   The QA script selected Campaign > `Hàng đợi/Kiểm lỗi`, verified the fifth KPI card displayed
    `Bỏ qua / 1 / 1 action đã bỏ qua`, clicked it, and confirmed only `act_skipped` remained visible.
-   Browser QA failed on any POST, PUT, PATCH, or DELETE to `/phase1/*`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without page-level horizontal overflow.
-   Console errors and page errors were empty during the clean Playwright QA run.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-skipped-kpi-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-skipped-kpi-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-skipped-kpi-mobile-390.png`

## Known Limitations

-   This slice adds skipped visibility and filtering only; it does not add retry/remediation for skipped actions.

## UI Next Queue Issue Hints

Date: 2026-06-25

## Request Summary

Continue integrating legacy queue monitoring into `/ui-next` by showing stale-running and duplicate/skip issue hints in
Queue Workbench.

## Implementation Summary

-   Added stale running detection for `running` actions whose `started_at` is older than 15 minutes.
-   Added duplicate issue detection from `reason` and `error` text.
-   Rendered `chạy quá lâu` and `trùng / bỏ qua` hints under the existing status badge.
-   Added subtle row backgrounds for failed/blocked, stale running, and duplicate queue rows.
-   Kept the issue hint behavior read-only; no queue action mutation is triggered while loading/rendering.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-queue-issue-hints-desktop-1440.png`
-   `docs/frontend-qa/ui-next-queue-issue-hints-tablet-768.png`
-   `docs/frontend-qa/ui-next-queue-issue-hints-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/QueueWorkbench.test.tsx -t "stale running and duplicate-recipient hints"`
    failed because `chạy quá lâu` was not rendered.
-   Targeted GREEN: the same focused command passed.
-   Queue Workbench suite: `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
    passed with 12 tests.
-   Full UI Next tests: `npm --prefix ui-next test -- --run` passed with 36 files and 328 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 20468; `/ui-next` returned 200.
-   Browser QA used cached Playwright with mocked read-only Phase 1 routes for `/phase1/dashboard`,
    `/phase1/action-queue`, `/phase1/action-queue/stats`, and `/phase1/accounts`.
-   The QA script selected Campaign > `Hàng đợi/Kiểm lỗi` and verified both issue hints appeared for mocked stale and
    duplicate queue rows.
-   Browser QA failed on any POST, PUT, PATCH, or DELETE to `/phase1/*`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without page-level horizontal overflow.
-   Console errors and page errors were empty during the clean Playwright QA run.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-issue-hints-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-issue-hints-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-issue-hints-mobile-390.png`

## Known Limitations

-   This slice only surfaces issue hints in the table; it does not add notifications, SLA escalation, or automatic queue
    remediation.

## UI Next Queue Auto-Refresh Cadence

Date: 2026-06-25

## Request Summary

Continue integrating legacy queue monitoring into `/ui-next` by making Queue Workbench auto-refresh cadence selectable.

## Implementation Summary

-   Added a compact `Chu kỳ tự làm mới` select beside the existing `Tự làm mới hàng đợi` toggle.
-   Kept the default cadence at 15 seconds and added 5s, 10s, 30s, and 60s options.
-   Reused the existing read-only refresh flow for queue items and backend stats.
-   Preserved hidden-page skip behavior and pending run confirmation state during refresh.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-queue-refresh-cadence-desktop-1440.png`
-   `docs/frontend-qa/ui-next-queue-refresh-cadence-tablet-768.png`
-   `docs/frontend-qa/ui-next-queue-refresh-cadence-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/QueueWorkbench.test.tsx -t "selected auto-refresh interval"`
    failed because `Chu kỳ tự làm mới` did not exist.
-   Targeted GREEN: the same focused command passed.
-   Queue Workbench suite: `npm --prefix ui-next test -- --run src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
    passed with 11 tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 36 files and 327 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo lint: `bun run lint` passed.
-   Repo typecheck: `bun run build:esm` passed.
-   Repo build: `bun run build` passed.
-   Whitespace check: `git diff --check -- ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx ui-next/src/styles.css`
    passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 20468; `/ui-next` returned 200.
-   Browser QA used MCP Playwright with mocked Phase 1 reads for `/phase1/dashboard`, `/phase1/action-queue`,
    `/phase1/action-queue/stats`, and `/phase1/accounts`.
-   The QA script selected Campaign > `Hàng đợi/Kiểm lỗi`, changed cadence to 5 seconds, enabled auto-refresh, and
    verified queue/stats reads changed from 1/1 to 2/2 after one 5-second interval.
-   Browser QA failed on any POST, PUT, PATCH, or DELETE to `/phase1/action-queue`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without page-level horizontal overflow.
-   Console errors and page errors were empty during the clean Playwright QA run.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-refresh-cadence-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-refresh-cadence-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-refresh-cadence-mobile-390.png`

## Known Limitations

-   This slice only makes the polling interval selectable; it does not add background notifications or queue SLA alerts.

## UI Next Message Campaign Run-Next

Date: 2026-06-25

## Request Summary

Continue integrating old Phase 1 campaign operations into `/ui-next` by exposing campaign-level message `run-next`
with explicit safety confirmation.

## Implementation Summary

-   Added `campaignApi.runMessageCampaign(campaignId, body)` for
    `POST /phase1/message-campaigns/:campaignId/run-next`.
-   Added run controls to the Message Workbench stats panel: account, count, delay, jitter, and a two-click run button.
-   Kept execution gated: the first click only shows confirmation, and the live POST occurs only on `Xác nhận chạy
    campaign`.
-   Kept campaign run separate from `/phase1/action-queue/run-next`.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-campaign-run-next-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-campaign-run-next-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-campaign-run-next-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- campaignApi.test.ts MessageWorkbench.test.tsx` failed because
    `campaignApi.runMessageCampaign` did not exist and the UI had no campaign run controls.
-   Targeted GREEN: the same focused command passed with 42 tests.
-   Focused ESLint:
    `npm exec eslint -- src/features/campaigns/campaignApi.ts src/features/campaigns/campaignApi.test.ts src/features/campaigns/campaignTypes.ts src/features/campaigns/workbenches/MessageWorkbench.tsx src/features/campaigns/workbenches/MessageWorkbench.test.tsx`
    passed from `ui-next/`.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 272 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 5160; `/ui-next` returned 200.
-   Browser QA used MCP Playwright. API calls were route-mocked for `/accounts`, `/phase1/dashboard`,
    `/phase1/invite-source-groups`, `/phase1/invite-target-groups`, `/phase1/message-campaigns/mkt_queue`, and
    `/phase1/message-campaigns/mkt_queue/run-next`.
-   The QA script selected Campaign > Nhắn tin, loaded campaign stats, entered account/count/delay/jitter, clicked
    `Chạy campaign`, verified no POST occurred, then clicked `Xác nhận chạy campaign` and verified the campaign
    run-next body.
-   Browser QA failed on any `/phase1/action-queue/run-next`, approve endpoint, or unexpected POST call.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without page-level horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-campaign-run-next-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-campaign-run-next-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-campaign-run-next-mobile-390.png`

## Known Limitations

-   This slice runs only the next approved campaign actions. It does not add bulk campaign-run scheduling.

## UI Next Phone Lead Detail

Date: 2026-06-25

## Request Summary

Continue integrating old Phase 1 campaign operations into `/ui-next` by exposing the backend phone-lead detail route in
the Phone Leads workbench.

## Implementation Summary

-   Added `campaignApi.phoneLead(phone)` for `GET /phase1/phone-leads/:phone`.
-   Added a per-row `Detail` action in `PhoneLeadsWorkbench` that fetches one lead detail, upserts it into the list, and
    renders a read-only JSON detail panel.
-   Kept detail lookup separate from resolve, convert, and run-next workflows.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/PhoneLeadsWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-phone-lead-detail-desktop-1440.png`
-   `docs/frontend-qa/ui-next-phone-lead-detail-tablet-768.png`
-   `docs/frontend-qa/ui-next-phone-lead-detail-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- campaignApi.test.ts CampaignPage.test.tsx` failed because `campaignApi.phoneLead`
    did not exist and the UI had no `Mở detail SĐT ...` button.
-   Targeted GREEN: the same focused command passed with 52 tests.
-   Focused ESLint:
    `npm exec eslint -- src/features/campaigns/campaignApi.ts src/features/campaigns/campaignApi.test.ts src/features/campaigns/CampaignPage.test.tsx src/features/campaigns/workbenches/PhoneLeadsWorkbench.tsx`
    passed from `ui-next/`.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 270 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 5160.
-   Browser QA used MCP Playwright. API calls were route-mocked for `/accounts`, `/phase1/dashboard`,
    `/phase1/invite-source-groups`, `/phase1/invite-target-groups`, `/phase1/phone-leads`, and
    `/phase1/phone-leads/84901000001`.
-   The QA script selected Campaign > Khách SĐT, clicked `Mở detail SĐT 84901000001`, verified the detail JSON
    contained `uid_1` and the mocked raw note, and failed on unexpected resolve, convert, run-next, or POST mutations.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without page-level horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-phone-lead-detail-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-phone-lead-detail-tablet-768.png`
    -   `docs/frontend-qa/ui-next-phone-lead-detail-mobile-390.png`

## Known Limitations

-   This slice exposes one-lead detail lookup only; it does not add bulk phone-lead detail refresh.

## UI Next Agent Job Detail

Date: 2026-06-25

## Request Summary

Continue integrating old Phase 1 campaign operations into `/ui-next` by exposing the backend agent-job detail route in
the Agent Jobs workbench.

## Implementation Summary

-   Added `campaignApi.agentJob(jobId)` for `GET /phase1/agent-jobs/:jobId`.
-   Added a per-row `Detail` action in `AgentJobsWorkbench` that fetches one job detail, upserts it into the list, and
    selects it in the JSON panel.
-   Kept lifecycle actions explicit; opening detail does not claim, complete, block, cancel, requeue, or run queue work.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/AgentJobsWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-agent-job-detail-desktop-1440.png`
-   `docs/frontend-qa/ui-next-agent-job-detail-tablet-768.png`
-   `docs/frontend-qa/ui-next-agent-job-detail-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- campaignApi.test.ts CampaignPage.test.tsx` failed because `campaignApi.agentJob` did
    not exist and the UI had no `Mở detail job ...` button.
-   Targeted GREEN: the same focused command passed with 51 tests.
-   Focused ESLint:
    `npm exec eslint -- src/features/campaigns/campaignApi.ts src/features/campaigns/campaignApi.test.ts src/features/campaigns/CampaignPage.test.tsx src/features/campaigns/workbenches/AgentJobsWorkbench.tsx`
    passed from `ui-next/`.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 269 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 5160; `/ui` and `/ui-next` both returned 200.
-   Browser QA used MCP Playwright. API calls were route-mocked for `/accounts`, `/phase1/dashboard`,
    `/phase1/invite-source-groups`, `/phase1/invite-target-groups`, `/phase1/agent-jobs?limit=200`, and
    `/phase1/agent-jobs/job_qa_detail`.
-   The QA script selected Campaign > Agent jobs, clicked `Mở detail job job_qa_detail`, verified the detail JSON
    contained the updated input and `act_post_1`, and failed on unexpected lifecycle mutations.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without page-level horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-agent-job-detail-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-agent-job-detail-tablet-768.png`
    -   `docs/frontend-qa/ui-next-agent-job-detail-mobile-390.png`

## Known Limitations

-   This slice exposes the detail route only; it does not add live polling or history/diff views for agent jobs.

## UI Next Phase 1 Account Paths

Date: 2026-06-25

## Request Summary

Continue making `/ui-next` usable by fixing Phase 1 account profile/status calls so they target the backend routes
mounted under `/phase1`.

## Implementation Summary

-   Updated Phase 1 account role/status/profile-set/apply-profile-set helpers to call `/phase1/...` routes.
-   Left root account-manager routes unchanged for QR login, cookie login, proxies, exports, account delete, bot runtime,
    and snapshots.
-   Updated API and Accounts UI tests so they fail if the frontend regresses to the old root paths.

## Files Changed

-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.test.ts`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-accounts-phase1-paths-desktop-1440.png`
-   `docs/frontend-qa/ui-next-accounts-phase1-paths-tablet-768.png`
-   `docs/frontend-qa/ui-next-accounts-phase1-paths-mobile-390.png`

## Validation Status

-   TDD RED verified first: focused account API and Accounts UI tests failed because helpers still called root
    `/profile-sets` and `/accounts/:accountId/...` paths.
-   Targeted GREEN:
    `npm --prefix ui-next test -- src/features/accounts/accountOperationsApi.test.ts -t "Phase 1 account roles|account status"` passed with 2 tests.
-   Targeted GREEN:
    `npm --prefix ui-next test -- src/features/accounts/AccountsPage.test.tsx -t "account role|account status"` passed with 2 tests.
-   Accounts regression: `npm --prefix ui-next test -- src/features/accounts/accountOperationsApi.test.ts src/features/accounts/AccountsPage.test.tsx` passed with 25 tests.
-   Focused ESLint: `npm exec eslint -- src/features/accounts/accountOperationsApi.ts src/features/accounts/accountOperationsApi.test.ts src/features/accounts/AccountsPage.test.tsx` passed from `ui-next/`.
-   Real server route check: `http://localhost:3324/phase1/profile-sets` returned 200 and `http://localhost:3324/profile-sets` returned 404.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 267 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 5160.
-   Browser QA used Playwright installed temporarily under `.codex-run/playwright`.
-   API calls were route-mocked for `/accounts`, `/proxies`, `/ui/accounts/manage`,
    `/phase1/profile-sets`, `/phase1/accounts/bot-active/role`,
    `/phase1/accounts/bot-active/apply-profile-set`, and `/phase1/accounts/bot-active/status`.
-   The QA script failed on forbidden root calls to `/profile-sets` and root
    `/accounts/:accountId/(role|status|apply-profile-set)`.
-   The workflow updated role, created a profile set, applied it, and updated Phase 1 status using only `/phase1/...`
    routes.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-accounts-phase1-paths-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-accounts-phase1-paths-tablet-768.png`
    -   `docs/frontend-qa/ui-next-accounts-phase1-paths-mobile-390.png`

## Known Limitations

-   This slice fixes route integration only; it does not redesign the Account profile panel.

## UI Next Queue Auto Refresh

Date: 2026-06-25

## Request Summary

Continue integrating legacy queue-monitoring behavior into `/ui-next` by adding an explicit auto-refresh toggle to the
Phase 1 Queue Workbench.

## Implementation Summary

-   Added `Tự làm mới hàng đợi` to the Queue Workbench controls.
-   When enabled, the UI polls `GET /phase1/action-queue` and `GET /phase1/action-queue/stats` every 15 seconds.
-   Auto-refresh skips polling while the document is hidden.
-   Auto-refresh preserves pending run confirmation state and does not approve, run, edit, or create queue actions.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-queue-auto-refresh-desktop-1440.png`
-   `docs/frontend-qa/ui-next-queue-auto-refresh-tablet-768.png`
-   `docs/frontend-qa/ui-next-queue-auto-refresh-mobile-390.png`

## Validation Status

-   TDD RED verified first: `npm --prefix ui-next test -- src/features/campaigns/workbenches/QueueWorkbench.test.tsx -t "auto-refreshes queue"` failed because the auto-refresh control did not exist.
-   Targeted GREEN: same focused command passed after implementation.
-   Queue regression: `npm --prefix ui-next test -- src/features/campaigns/workbenches/QueueWorkbench.test.tsx` passed with 7 tests.
-   Focused ESLint: `npm exec eslint -- src/features/campaigns/workbenches/QueueWorkbench.tsx src/features/campaigns/workbenches/QueueWorkbench.test.tsx` passed from `ui-next/`.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 267 tests after fixing an existing race in the QueueWorkbench filtered-summary test.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 5160.
-   Browser QA used Playwright installed temporarily under `.codex-run/playwright`.
-   API calls were route-mocked for `/accounts`, `/phase1/dashboard`, `/phase1/invite-source-groups`,
    `/phase1/invite-target-groups`, `/phase1/action-queue`, and `/phase1/action-queue/stats`.
-   The QA script selected Campaign > Queue, enabled `Tự làm mới hàng đợi`, verified the initial queue/stats load
    happened once, verified auto-refresh made additional GET calls, and failed on any unexpected Phase 1 mutation.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-auto-refresh-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-auto-refresh-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-auto-refresh-mobile-390.png`

## Known Limitations

-   The interval is fixed at 15 seconds and does not yet expose a user-selectable polling cadence.

## UI Next Saved Event CRM Sync

Date: 2026-06-25

## Request Summary

Continue integrating legacy Events operations into `/ui-next` by letting operators sync a saved Phase 1 conversation
event to ZaloCRM directly from the saved-events list.

## Implementation Summary

-   Added per-event CRM sync state for saved Phase 1 conversation events.
-   Added an explicit `Đồng bộ CRM` button on each saved-event row, posting `{ event_id, account_id }` through the
    existing ZaloCRM sync helper.
-   Kept page load read-only: saved events, notifications, stage history, and CRM config still load through GET requests
    only until an operator clicks a sync button.
-   Kept existing safe CRM links available beside the sync action.

## Files Changed

-   `ui-next/src/features/events/EventsPage.tsx`
-   `ui-next/src/features/events/EventsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-events-saved-event-crm-sync-desktop-1440.png`
-   `docs/frontend-qa/ui-next-events-saved-event-crm-sync-tablet-768.png`
-   `docs/frontend-qa/ui-next-events-saved-event-crm-sync-mobile-390.png`

## Validation Status

-   TDD RED verified first: `npm --prefix ui-next test -- src/features/events/EventsPage.test.tsx -t "syncs a saved Phase 1 conversation event"` failed because the saved-event row did not have a CRM sync button.
-   Targeted GREEN: same focused command passed after implementation.
-   Events regression: `npm --prefix ui-next test -- src/features/events/eventsApi.test.ts src/features/events/EventsPage.test.tsx` passed with 16 tests.
-   Focused ESLint: `npm exec eslint -- src/features/events/EventsPage.tsx src/features/events/EventsPage.test.tsx` passed from `ui-next/`.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 266 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 5160.
-   Browser QA used Playwright installed temporarily under `.codex-run/playwright`.
-   API calls were route-mocked for `/accounts`, `/phase1/zalo-crm/config`, `/phase1/conversation-events`,
    `/phase1/notifications`, `/phase1/customer-stage-history`, and the explicit POST to
    `/phase1/zalo-crm/sync-conversation`.
-   The QA script clicked `Đồng bộ CRM event đã lưu evt_saved_1`, verified no sync call happened before the click, and
    verified exactly one sync payload `{ event_id: "evt_saved_1", account_id: "bot1" }`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-events-saved-event-crm-sync-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-events-saved-event-crm-sync-tablet-768.png`
    -   `docs/frontend-qa/ui-next-events-saved-event-crm-sync-mobile-390.png`

## Known Limitations

-   Sync status is inline and per event, but the list does not refresh a CRM URL returned by an external CRM response.
-   Bulk sync and filtering remain out of scope.

## UI Next Saved Conversation Events

Date: 2026-06-25

## Request Summary

Continue integrating safe Phase 1 Events operations into `/ui-next` by exposing the saved conversation event list from
`GET /phase1/conversation-events`.

## Implementation Summary

-   Added `Phase1ConversationEvent` typing and `listConversationEvents()` in the Events API layer.
-   Loaded saved conversation events with Phase 1 notifications and customer stage history.
-   Added a full-width `Sự kiện Phase 1 đã lưu` panel with saved-event counts, inbound/outbound split, message text,
    account/thread/type metadata, campaign/source metadata, created time, and safe CRM links.
-   Kept the panel read-only: opening Events only performs GET requests and does not sync CRM, create notifications, or
    patch stages.

## Files Changed

-   `ui-next/src/features/events/eventsApi.ts`
-   `ui-next/src/features/events/eventsApi.test.ts`
-   `ui-next/src/features/events/EventsPage.tsx`
-   `ui-next/src/features/events/EventsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-events-saved-events-desktop-1440.png`
-   `docs/frontend-qa/ui-next-events-saved-events-tablet-768.png`
-   `docs/frontend-qa/ui-next-events-saved-events-mobile-390.png`

## Validation Status

-   TDD RED verified first: `npm --prefix ui-next test -- src/features/events/eventsApi.test.ts src/features/events/EventsPage.test.tsx -t "conversation events"` failed because `listConversationEvents` and the saved-events panel did not exist.
-   Targeted GREEN: same focused command passed.
-   Events regression: `npm --prefix ui-next test -- src/features/events/eventsApi.test.ts src/features/events/EventsPage.test.tsx` passed with 15 tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 265 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 5160.
-   Browser QA used Playwright installed temporarily under `.codex-run/playwright`; the temp directory was removed after
    QA.
-   API calls were route-mocked for `/accounts`, `/phase1/zalo-crm/config`, `/phase1/conversation-events`,
    `/phase1/notifications`, and `/phase1/customer-stage-history`.
-   The QA script failed on any unexpected non-GET `/phase1/*` request; no mutation request occurred.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-events-saved-events-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-events-saved-events-tablet-768.png`
    -   `docs/frontend-qa/ui-next-events-saved-events-mobile-390.png`

## Known Limitations

-   The saved-events panel is a recent read-only list. It does not add pagination, filtering, or bulk CRM sync.
-   CRM links render only when the stored URL is `http` or `https`.

## UI Next Campaign Dashboard

Date: 2026-06-25

## Request Summary

Continue integrating remaining backend operations into `/ui-next` by exposing the existing Phase 1 dashboard snapshot
inside the Campaign workspace.

## Implementation Summary

-   Added a read-only `Tổng quan Phase 1` dashboard above Campaign goal cards.
-   Loaded `GET /phase1/dashboard` through the existing `campaignApi.dashboard()` wrapper.
-   Rendered account risk, phone lead resolution, scanned group members, queue health, agent jobs, inbox/SLA, notification
    count, and top funnel stages.
-   Added a manual refresh button that reloads only the dashboard snapshot.
-   Tightened the `Phase1Dashboard` frontend type to match the backend dashboard payload.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-campaign-dashboard-desktop-1440.png`
-   `docs/frontend-qa/ui-next-campaign-dashboard-tablet-768.png`
-   `docs/frontend-qa/ui-next-campaign-dashboard-mobile-390.png`

## Validation Status

-   TDD RED verified first: `npm --prefix ui-next test -- src/features/campaigns/CampaignPage.test.tsx -t "loads backend Phase 1 dashboard"` failed because `Tổng quan Phase 1` was not rendered.
-   Targeted GREEN: same focused test passed.
-   Campaign tests: `npm --prefix ui-next test -- src/features/campaigns/campaignApi.test.ts src/features/campaigns/CampaignPage.test.tsx` passed with 49 tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 263 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 5160; `/ui`, `/ui-next`, and `/accounts` returned 200.
-   Browser QA used Playwright installed temporarily under `.codex-run/playwright`; the temp directory was removed after
    QA.
-   API calls were route-mocked for `/phase1/dashboard`, `/accounts`, `/phase1/invite-source-groups`, and
    `/phase1/invite-target-groups`, so no real campaign mutation or Zalo action was executed.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-campaign-dashboard-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-campaign-dashboard-tablet-768.png`
    -   `docs/frontend-qa/ui-next-campaign-dashboard-mobile-390.png`

## Known Limitations

-   The dashboard is a read-only snapshot and does not auto-refresh in the background.
-   Drill-down remains in the existing workbenches and queue filters; this slice does not add clickable KPI deep links.

## UI Next AI Usage Detail

Date: 2026-06-25

## Request Summary

Continue reducing legacy AI console fallback by exposing the existing `/ui/llm/usage` provider breakdown and recent
request history inside `/ui-next`.

## Implementation Summary

-   Added provider breakdown rows with request count, total tokens, and cost credits.
-   Added recent request cards with source, timestamp, provider/routed provider, model, tokens, cost, and error text.
-   Extended `LlmUsageRecord` with `routedProvider` and `costCredits` to match backend usage payloads.
-   Added responsive usage-card styling so tablet/mobile panels avoid horizontal scrolling and text clipping.

## Files Changed

-   `ui-next/src/features/ai/AiPage.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `ui-next/src/features/ai/aiTypes.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-ai-usage-detail-desktop-1440.png`
-   `docs/frontend-qa/ui-next-ai-usage-detail-tablet-768.png`
-   `docs/frontend-qa/ui-next-ai-usage-detail-mobile-390.png`

## Validation Status

-   TDD RED verified first: `npm --prefix ui-next test -- src/features/ai/AiPage.test.tsx` failed because
    `Provider breakdown` was not rendered.
-   Targeted GREEN: `npm --prefix ui-next test -- src/features/ai/AiPage.test.tsx` passed with 13 tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 262 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server remained on port 3324 as PID 5160.
-   Browser QA used Playwright installed under `.codex-run/playwright`; `/ui/llm/usage`, config, account, and MCP status
    endpoints were patched in the page.
-   Workflow exercised: open AI and confirm provider breakdown rows plus recent request cards render success and failure
    records, including `openrouter:deepinfra` and `quota exceeded`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-ai-usage-detail-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-ai-usage-detail-tablet-768.png`
    -   `docs/frontend-qa/ui-next-ai-usage-detail-mobile-390.png`

## Known Limitations

-   This slice renders existing usage history only; it does not add filtering, export, or pagination controls.
-   Recent usage depends on the backend limit returned by `/ui/llm/usage?limit=50`.

## UI Next AI Done Event Summary

Date: 2026-06-25

## Request Summary

Continue integrating legacy AI console behavior into `/ui-next`, focusing on backend chat streams that finish with a
legacy `done` event carrying the final answer, token usage, cost, provider routing, and duration.

## Implementation Summary

-   Updated AI chat parsing so `/ui-next` prefers final `done.content`, then falls back to `llm_done` and streaming
    deltas.
-   Added a compact run summary under the chat log with prompt tokens, completion tokens, total tokens, cost credits,
    provider/routed provider, and duration when the backend sends those fields.
-   Cleared the run summary on account changes, new chats, session switches, session deletion, clear-chat, and before a
    new send.
-   Extended the AI chat event type to reflect existing backend payload fields.

## Files Changed

-   `ui-next/src/features/ai/AiPage.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `ui-next/src/features/ai/aiTypes.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-ai-done-summary-desktop-1440.png`
-   `docs/frontend-qa/ui-next-ai-done-summary-tablet-768.png`
-   `docs/frontend-qa/ui-next-ai-done-summary-mobile-390.png`

## Validation Status

-   TDD RED verified first: `npm --prefix ui-next test -- src/features/ai/AiPage.test.tsx` failed because
    `Legacy final answer` from the `done` event was not rendered.
-   Targeted GREEN: `npm --prefix ui-next test -- src/features/ai/AiPage.test.tsx` passed with 12 tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 261 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server was already listening on port 3324 as PID 5160; `/ui` and `/ui-next` returned 200.
-   Browser QA used Playwright installed under `.codex-run/playwright`; only `/ui/chat` and supporting API endpoints
    were patched in the page, so no real LLM call was made.
-   Workflow exercised: open AI, send a chat prompt, receive `llm_done` plus `done`, render `Legacy final answer`, and
    verify run summary chips for `10 prompt`, `20 completion`, `30 tokens`, `0.001 credits`, `openrouter:deepinfra`,
    and `1.2s`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without horizontal overflow.
-   Console errors and page errors were empty during Playwright QA.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-ai-done-summary-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-ai-done-summary-tablet-768.png`
    -   `docs/frontend-qa/ui-next-ai-done-summary-mobile-390.png`

## Known Limitations

-   The run summary is intentionally per active chat run and is not persisted into saved chat sessions.
-   This slice does not add token/cost rows to the global usage table; it only displays the run summary returned by the
    chat stream.

## UI Next AI Tool Result Datasets

Date: 2026-06-25

## Request Summary

Continue integrating legacy AI console functionality into `/ui-next` by restoring the ability to turn AI tool results
into reviewable/exportable datasets.

## Implementation Summary

-   Added a shared local dataset helper for the existing Tools dataset schema at `zca_ui_next_tools_datasets_v1`.
-   Added `Save <tool> dataset` actions to AI `tool_result` events when the result can be normalized into rows and
    columns.
-   Saved AI-generated datasets with selected account metadata so they appear immediately in `API/Công cụ` local
    datasets for preview, CSV download, or publishing to the shared review workspace.
-   Kept non-tabular tool results as read-only event payloads with no dataset action.

## Files Changed

-   `ui-next/src/features/ai/AiPage.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `ui-next/src/features/tools/toolDatasets.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-ai-tool-dataset-desktop-1440.png`
-   `docs/frontend-qa/ui-next-ai-tool-dataset-tablet-768.png`
-   `docs/frontend-qa/ui-next-ai-tool-dataset-mobile-390.png`

## Validation Status

-   TDD RED verified first: `npm --prefix ui-next test -- AiPage.test.tsx -t "saves tabular tool results"` failed
    because the AI tool event had no `Save getAllGroups dataset` action.
-   Targeted GREEN: the same focused test passed.
-   Focused AI/Tools regression: `npm --prefix ui-next test -- AiPage.test.tsx ToolsPage.test.tsx toolsApi.test.ts`
    passed with 36 tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 260 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Main server was started from `server/`; `/`, `/ui-next`, and `/accounts` returned 200.
-   Browser QA patched only `/ui/chat` in the page to return a local SSE stream with a `getAllGroups` tool result, so no
    real LLM call was made.
-   Workflow exercised: open AI, send chat, see `Save getAllGroups dataset`, save the dataset, confirm localStorage
    contains `QA Group 2`, open `API/Công cụ`, and confirm the Local datasets panel previews the saved rows.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered the AI tool dataset action without horizontal
    overflow.
-   Playwright MCP reported the same verbose Chromium password-field message from the existing API key input; no page
    crash or functional regression was observed.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-ai-tool-dataset-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-ai-tool-dataset-tablet-768.png`
    -   `docs/frontend-qa/ui-next-ai-tool-dataset-mobile-390.png`

## Known Limitations

-   AI tool datasets are local browser state until the operator opens `API/Công cụ` and publishes them to the shared
    review workspace.
-   This slice adds dataset capture from tool results; it does not add automatic cross-session AI tool-event replay.

## UI Next AI Chat Sessions

Date: 2026-06-25

## Request Summary

Continue integrating remaining legacy console functionality into `/ui-next`, focusing on AI chat history parity for
the operations console.

## Implementation Summary

-   Added account-scoped AI chat sessions to `AiPage`, including session restore, session switching, New chat, Clear
    chat, and Delete active session.
-   Preserved local data compatibility by reading `zca-ui-next-ai-chat-sessions-v1`, falling back to legacy
    `zca_chat_session_store_v1`, then migrating the previous single-history `zca-ui-next-ai-chat-v1` store.
-   Kept the old single-history key synced with the active session so existing persisted chat history still works.
-   Added responsive session-list styling that keeps the desktop chat workspace split and stacks sessions above the
    chat composer on tablet/mobile.

## Files Changed

-   `ui-next/src/features/ai/AiPage.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-ai-chat-sessions-desktop-1440.png`
-   `docs/frontend-qa/ui-next-ai-chat-sessions-tablet-768.png`
-   `docs/frontend-qa/ui-next-ai-chat-sessions-mobile-390.png`

## Validation Status

-   TDD RED verified first: `npm --prefix ui-next test -- AiPage.test.tsx` failed on the two new chat-session tests
    because `/ui-next` had no session list or session-store restore.
-   Targeted GREEN: `npm --prefix ui-next test -- AiPage.test.tsx` passed with 10 tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 259 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed. Vite reported the existing >500 kB chunk warning.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server was already listening on port 3324; `GET /ui-next` returned 200.
-   Browser QA used the real running app, seeded two local chat sessions for active account `618357667163361711`, opened
    the AI tab, verified the active session log, switched to another session, and verified the chat log changed.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without horizontal overflow. Tablet and mobile stacked
    the session list above the composer/log as intended.
-   Playwright MCP reported one verbose Chromium message for the existing API key password field not being inside a form;
    no page crash or functional regression was observed.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-ai-chat-sessions-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-ai-chat-sessions-tablet-768.png`
    -   `docs/frontend-qa/ui-next-ai-chat-sessions-mobile-390.png`

## Known Limitations

-   Chat sessions are local browser state, matching the legacy console behavior. This slice does not add backend
    persistence or cross-device sync.
-   It restores AI chat history parity only; tool dataset extraction from AI tool results remains a separate legacy
    parity slice.

## UI Next App Fallback No Old UI Link

Date: 2026-06-25

## Request Summary

Continue removing `/ui-next` fallback paths that send operators back to the legacy `/ui` while the new console becomes
the primary operations surface.

## Implementation Summary

-   Removed the legacy `/ui` link from the generic unmapped-route fallback in `App.tsx`.
-   Updated fallback copy to keep operators inside UI Next and point them to completed tabs or Account Operations.
-   Added a regression test that mocks a runtime route not handled by `renderRoute`, opens it from the app shell, and
    verifies no old-UI link appears.

## Files Changed

-   `ui-next/src/app/App.tsx`
-   `ui-next/src/app/AppFallback.test.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-app-fallback-no-old-ui-desktop-1440.png`
-   `docs/frontend-qa/ui-next-app-fallback-no-old-ui-tablet-768.png`
-   `docs/frontend-qa/ui-next-app-fallback-no-old-ui-mobile-390.png`

## Validation Status

-   TDD RED verified first: `npm --prefix ui-next test -- AppFallback.test.tsx` failed because the old fallback heading
    and `/ui` link were still rendered.
-   Targeted GREEN: the same test passed.
-   Focused App regression: `npm --prefix ui-next test -- AppFallback.test.tsx App.test.tsx` passed with 7 tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 31 files and 257 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server was already listening on port 3324; `GET /ui-next` returned 200.
-   Playwright route-mocked `/accounts` and smoke-checked the built app shell.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, or horizontal
    overflow.
-   Browser QA observed zero visible `Mở trong UI cũ`, `UI cũ`, or `old UI` references in the normal app shell.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-app-fallback-no-old-ui-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-app-fallback-no-old-ui-tablet-768.png`
    -   `docs/frontend-qa/ui-next-app-fallback-no-old-ui-mobile-390.png`

## Known Limitations

-   The fallback route itself is only reachable if a runtime route is registered without a matching `renderRoute`
    implementation, so direct fallback rendering is covered by React Testing Library rather than the production browser
    shell.
-   This slice removes the fallback to legacy UI; it does not add any new operational module.

## UI Next Events Listener Error Guidance

Date: 2026-06-25

## Request Summary

Continue reducing `/ui-next` dependency on legacy UI by removing the remaining Events listener error copy that directed
operators to check the account session in the old UI.

## Implementation Summary

-   Updated the Events listener `onerror` status message to point operators to Account Operations and reconnect from
    `/ui-next`.
-   Added a regression test that simulates the EventSource error path after an explicit listener connection click.
-   Kept the workflow read-only for QA: browser verification mocked EventSource and blocked real listener requests.

## Files Changed

-   `ui-next/src/features/events/EventsPage.tsx`
-   `ui-next/src/features/events/EventsPage.test.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-events-listener-account-ops-desktop-1440.png`
-   `docs/frontend-qa/ui-next-events-listener-account-ops-tablet-768.png`
-   `docs/frontend-qa/ui-next-events-listener-account-ops-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- EventsPage.test.tsx -t "points listener connection errors"` failed because the old UI
    guidance was still rendered.
-   Targeted GREEN: the same test passed.
-   Focused Events regression: `npm --prefix ui-next test -- EventsPage.test.tsx eventsApi.test.ts` passed with 13
    tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 30 files and 256 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server was already listening on port 3324; `GET /ui-next` returned 200.
-   Playwright route-mocked `/accounts`, ZaloCRM config, Phase 1 notifications, customer-stage history, and mock
    EventSource.
-   Browser workflow opened `Sự kiện`, clicked `Connect listener`, triggered the EventSource error callback, and verified
    `Listener connection error. Check Account Operations, then reconnect.`
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, HTTP errors, or
    horizontal overflow.
-   Browser QA observed zero visible `old UI` references in the Events error state and no real listener request.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-events-listener-account-ops-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-events-listener-account-ops-tablet-768.png`
    -   `docs/frontend-qa/ui-next-events-listener-account-ops-mobile-390.png`

## Known Limitations

-   This slice updates the operator recovery guidance only. It does not change live SSE listener behavior or account
    recovery flows.
-   Browser QA used a mocked EventSource so no real `/api/:accountId/listen` stream was opened.

## UI Next Message Runtime Status

Date: 2026-06-25

## Request Summary

Continue integrating legacy Messages visibility into `/ui-next` by restoring per-account realtime/listener status in
the Messages workflow without adding another start/stop control surface.

## Implementation Summary

-   Added a read-only `Realtime & bot` panel to the Messages operations column.
-   The panel uses existing `/accounts` data from `AccountContext` to show active listener readiness, bot running/error
    state, processed reply count, and last bot reply time.
-   Kept the feature read-only: it does not call listener SSE, QR login, bot start/stop, send, sync, or queue routes.
-   Added compact runtime-card styles using existing panel, badge, border, and muted text tokens.

## Files Changed

-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-runtime-status-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-runtime-status-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-runtime-status-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- MessagesPage.test.tsx -t "shows realtime and bot status in Messages without starting listeners"`
    failed because the runtime status panel did not exist.
-   Targeted GREEN: the same test passed.
-   Focused Messages regression: `npm --prefix ui-next test -- MessagesPage.test.tsx messagesApi.test.ts` passed with
    41 tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 30 files and 255 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server was already listening on port 3324; `GET /ui-next` returned 200.
-   Playwright route-mocked accounts with bot runtime data, inbox conversations, source-group reads, and recent sync
    queue status.
-   Browser workflow opened `Tin nhắn` and verified `Listener sẵn sàng`, `Bot đang chạy`, `14 phản hồi`, `Cần quét QR`,
    and `Bot lỗi: QR expired`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, HTTP errors, or
    horizontal overflow.
-   Browser QA observed zero listener SSE, bot start/stop, QR login, run-next, send, or sync writes.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-runtime-status-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-runtime-status-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-runtime-status-mobile-390.png`

## Known Limitations

-   Runtime status is read-only and reflects the latest `/accounts` snapshot; use the Accounts or Events modules to
    actually start/stop bot/listener flows.
-   Browser QA used route-mocked account runtime data. It verifies rendering and read-only behavior, not live bot
    message processing.

## UI Next Message Diagnostics Thread Filter

Date: 2026-06-25

## Request Summary

Continue integrating legacy Messages diagnostics into `/ui-next` by restoring the old raw-message "filter by thread"
workflow in the new diagnostics panel.

## Implementation Summary

-   Added an exact `Diagnostics thread ID` filter to the Messages diagnostics controls.
-   Added a per-raw-message `Lọc thread` action that sets the exact thread ID and reloads diagnostics immediately.
-   Kept the action read-only: it only calls the diagnostics list endpoint with `threadId`, not send/sync/queue routes.
-   Used a short visible button label with an accessible name that includes the thread ID for precise testing and screen
    reader context.

## Files Changed

-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-diagnostics-thread-filter-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-diagnostics-thread-filter-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-diagnostics-thread-filter-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- MessagesPage.test.tsx -t "filters diagnostics to a raw message thread from the review list"`
    failed because the `Lọc thread raw message u1` action did not exist.
-   Targeted GREEN: the same test passed.
-   Focused Messages regression: `npm --prefix ui-next test -- MessagesPage.test.tsx messagesApi.test.ts` passed with
    40 tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 30 files and 254 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server was already listening on port 3324; `GET /ui-next` returned 200.
-   Playwright route-mocked accounts, inbox conversations, source-group reads, diagnostics stats, sync-runs, and raw
    message list responses.
-   Browser workflow opened `Tin nhắn`, loaded diagnostics, verified the exact-thread request did not happen before
    clicking `Lọc thread`, clicked the raw-message action, and verified `/messages/bot1?threadId=u1&limit=10`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, HTTP errors, or
    horizontal overflow.
-   Browser QA observed zero QR login, run-next, queue-approve, send, or sync writes.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-diagnostics-thread-filter-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-diagnostics-thread-filter-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-diagnostics-thread-filter-mobile-390.png`

## Known Limitations

-   Browser QA used route-mocked data. It verifies UI behavior, request shape, and responsive layout, not live stored
    message database contents.
-   The filter is exact `threadId`; broad search remains available through `Diagnostics search`.

## UI Next Full Message Sync

Date: 2026-06-25

## Request Summary

Continue integrating remaining legacy inbox features into `/ui-next` by adding the legacy full message sync workflow
with explicit operator confirmation before calling the backend sync route.

## Implementation Summary

-   Added typed `syncMessages` API support for `POST /messages/:accountId/sync` with mode, thread type, optional
    thread ID, per-thread limit, and max-thread limit.
-   Added full-sync controls inside the Messages diagnostics panel using the existing form/button styles.
-   Kept the operation confirm-gated: `Đồng bộ đầy đủ` only opens confirmation; `Xác nhận đồng bộ` performs the POST.
-   After a successful full sync, diagnostics stats/runs update locally and the conversation list reloads.
-   Added responsive full-sync panel styling so controls and confirmation actions stay inside the Messages sidebar on
    desktop, tablet, and mobile.

## Files Changed

-   `ui-next/src/features/messages/messageTypes.ts`
-   `ui-next/src/features/messages/messagesApi.ts`
-   `ui-next/src/features/messages/messagesApi.test.ts`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-full-sync-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-full-sync-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-full-sync-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- messagesApi.test.ts MessagesPage.test.tsx` failed because `syncMessages` and the
    `Đồng bộ đầy đủ` UI did not exist yet.
-   Focused GREEN: `npm --prefix ui-next test -- messagesApi.test.ts MessagesPage.test.tsx` passed with 39 tests.
-   Full UI Next tests: first run hit an unrelated `AccountsPage.test.tsx` timeout; the failed proxy test passed when
    rerun directly, and the full suite then passed with 30 files and 253 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Existing main server was already listening on port 3324; `GET /ui-next` returned 200.
-   Playwright route-mocked accounts, inbox conversations, thread messages, source-group reads, sync stats, sync-runs,
    and the full-sync endpoint.
-   Browser workflow opened `Tin nhắn`, opened `Đồng bộ đầy đủ`, verified no `/messages/bot1/sync` request happened
    before confirmation, then clicked `Xác nhận đồng bộ`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, HTTP errors, or
    horizontal overflow.
-   Each viewport sent exactly one POST after confirmation with body:
    `{ "mode": "groups", "threadType": "group", "limitPerThread": 50, "maxThreads": 25 }`.
-   Browser QA blocked and observed zero QR login, run-next, queue-approve, or message-send calls.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-full-sync-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-full-sync-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-full-sync-mobile-390.png`

## Known Limitations

-   Browser QA used route-mocked data. It verifies UI behavior, confirm gating, request body, and responsive layout, not
    live Zalo sync reliability.
-   Tablet layout follows the existing Messages grid behavior where the timeline panel can move below the right-side
    controls; it remains readable and has no horizontal overflow.

## UI Next Message Attachment Send

Date: 2026-06-25

## Request Summary

Continue integrating the legacy chat inbox into `/ui-next` by letting operators attach files to a reviewed Messages
draft, keep the existing explicit confirmation gate, and send the final payload through the backend multipart route.

## Implementation Summary

-   Extended `sendThreadMessage` so text-only replies still use JSON, while replies with selected files use `FormData`
    with trimmed `text` and repeated `attachments` fields.
-   Added a file picker, attachment chips, remove controls, and attachment summary inside `DraftComposerPanel`.
-   Kept the send guard intact: clicking `Gửi thật` opens confirmation, and only `Xác nhận gửi` calls `/send`.
-   Cleared queued attachments after successful send or when the selected conversation/draft changes.
-   Added responsive styles for the picker, chips, and confirmation panel using existing UI tokens.

## Files Changed

-   `ui-next/src/features/messages/messageTypes.ts`
-   `ui-next/src/features/messages/messagesApi.ts`
-   `ui-next/src/features/messages/messagesApi.test.ts`
-   `ui-next/src/features/messages/DraftComposerPanel.tsx`
-   `ui-next/src/features/messages/DraftComposerPanel.test.tsx`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-attachment-send-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-attachment-send-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-attachment-send-mobile-390.png`

## Validation Status

-   TDD RED verified first:
    `npm --prefix ui-next test -- messagesApi.test.ts DraftComposerPanel.test.tsx MessagesPage.test.tsx` failed because
    multipart send and the file picker did not exist yet.
-   Focused GREEN:
    `npm --prefix ui-next test -- messagesApi.test.ts DraftComposerPanel.test.tsx MessagesPage.test.tsx` passed with
    44 tests.
-   Full UI Next tests: `npm --prefix ui-next test` passed with 30 files and 251 tests.
-   UI Next build/typecheck: `npm --prefix ui-next run build` passed.
-   Repo build: `bun run build` passed.
-   Repo lint: `bun run lint` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Main server was started from `server/src/index.ts`; `/`, `/ui`, `/ui-next`, and `/accounts` returned 200.
-   Playwright route-mocked accounts, inbox conversations, thread messages, drafts, and the send endpoint.
-   Browser workflow opened `Tin nhắn`, selected `Khach A`, filled a draft, attached `bao-gia.pdf`, opened confirmation,
    verified no send happened before confirmation, then clicked `Xác nhận gửi`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, HTTP errors, or
    horizontal overflow.
-   Each viewport sent exactly one multipart request containing `text` and `bao-gia.pdf`.
-   Browser QA blocked and observed zero QR login, run-next, or queue-approve calls.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-attachment-send-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-attachment-send-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-attachment-send-mobile-390.png`

## Known Limitations

-   Browser QA used route-mocked data and a synthetic PDF file. It verifies UI behavior and multipart payload shape, not
    live Zalo media upload reliability.
-   Attachments are intentionally not persisted with saved text drafts; they are queued only for the immediate confirmed
    send action.

## UI Next Message Attachments

Date: 2026-06-24

## Request Summary

Continue integrating the legacy chat inbox into `/ui-next` by showing synced message attachments in the Messages
timeline instead of losing image/file context.

## Implementation Summary

-   Added attachment parsing for synced message payloads that may use `url`, `href`, `fileUrl`, `thumbUrl`, `params`,
    `title`, `fileName`, `type`, and size fields.
-   Added timeline rendering for image previews, video elements, and file links.
-   Kept the change read-only: selecting a conversation with attachments does not call `/send`, sync, run-next, QR login,
    or queue approval routes.
-   Added responsive attachment styles so image and file cards stay inside the message event on mobile and desktop.

## Files Changed

-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-attachments-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-attachments-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-attachments-mobile-390.png`

## Validation Status

-   TDD failed first because the Messages timeline did not render the synced attachment image or file link.
-   Focused `MessagesPage.test.tsx` passed with 21 tests.
-   Full UI Next tests passed with 30 files and 248 tests.
-   `npm --prefix ui-next run build` passed.
-   Browser QA passed for the changed state at desktop, tablet, and mobile sizes.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=message-attachments-*`.
-   Existing main server was already listening on port 3324; `GET /ui` and `GET /ui-next` returned 200.
-   Playwright route-mocked accounts, dashboard invite group reads, inbox conversations, thread, draft, and sync queue.
-   Browser QA opened `Tin nhắn`, selected a conversation whose thread contained one image attachment and one PDF
    attachment, then verified one rendered image and one rendered file card.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, HTTP errors, or
    horizontal overflow.
-   Browser QA blocked and observed zero `/send`, QR login, run-next, queue-approve, or other unsafe write calls.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-attachments-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-attachments-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-attachments-mobile-390.png`

## Known Limitations

-   Browser QA used route-mocked attachment data. It verifies rendering of stored attachment payloads, not live Zalo
    media fetch reliability.

## UI Next Message Send Guard

Date: 2026-06-24

## Request Summary

Continue integrating legacy message operations into `/ui-next` by allowing operators to send a reviewed draft from the
Messages inbox without introducing auto-send behavior.

## Implementation Summary

-   Added a typed `sendThreadMessage` API wrapper for `POST /messages/:accountId/thread/:threadType/:threadId/send`.
-   Added a guarded `Gửi thật` flow inside `DraftComposerPanel`: first click opens an inline confirmation, and only
    `Xác nhận gửi` calls the send endpoint.
-   Reused the existing draft action status area for loading, success, and error feedback.
-   Appends the backend-returned outbound message to the active timeline and refreshes the active conversation summary.

## Files Changed

-   `ui-next/src/features/messages/DraftComposerPanel.tsx`
-   `ui-next/src/features/messages/DraftComposerPanel.test.tsx`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `ui-next/src/features/messages/messagesApi.ts`
-   `ui-next/src/features/messages/messagesApi.test.ts`
-   `ui-next/src/features/messages/messageTypes.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-send-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-send-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-send-mobile-390.png`

## Validation Status

-   TDD failed first because `sendThreadMessage` did not exist.
-   TDD failed first because the draft composer and Messages page had no `Gửi thật` / `Xác nhận gửi` flow.
-   Focused `messagesApi.test.ts`, `DraftComposerPanel.test.tsx`, and `MessagesPage.test.tsx` passed.
-   Full UI Next tests passed with 30 files and 247 tests.
-   `npm --prefix ui-next run build` passed.
-   `bun run lint` passed.
-   `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=message-send-*`.
-   Existing main server was already listening on port 3324; `GET /ui` and `GET /ui-next` returned 200.
-   Playwright route-mocked accounts, dashboard invite group reads, inbox conversations, thread, draft, sync queue, and
    `POST /messages/bot1/thread/user/u1/send`.
-   Browser QA opened `Tin nhắn`, selected `Khach A`, entered a draft, confirmed no `/send` call before `Gửi thật`,
    confirmed no `/send` call before `Xác nhận gửi`, then confirmed exactly one POST with trimmed text after confirmation.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, HTTP errors, or
    horizontal overflow.
-   Browser QA observed zero QR login, run-next, queue-approve, or other unsafe calls.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-send-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-send-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-send-mobile-390.png`

## Known Limitations

-   Browser QA used a route-mocked send endpoint. The guarded UI flow was verified without sending a real Zalo message.

## UI Next Content Review Daily Board

Date: 2026-06-24

## Request Summary

Continue improving the MKT content review workflow so saved generated posts can be checked quickly by posting day and
time before queueing real group posts.

## Implementation Summary

-   Added a read-only `MKT daily schedule board` inside the existing Posting schedule review area.
-   Groups loaded saved content by `post_date`, shows the available posting times per day, and flags missing time or
    missing target group/link metadata.
-   Reuses the existing date filter when a reviewer clicks a day summary.
-   Kept the workflow non-sending: loading and filtering the board does not create, approve, run, or send queue actions.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-content-daily-board-desktop-1440.png`
-   `docs/frontend-qa/ui-next-content-daily-board-tablet-768.png`
-   `docs/frontend-qa/ui-next-content-daily-board-mobile-390.png`

## Validation Status

-   TDD failed first because `MKT daily schedule board` did not exist.
-   Focused `PostWorkbench.test.tsx` passed with 17 tests.
-   Full UI Next tests passed with 30 files and 244 tests.
-   `npm --prefix ui-next run build` passed.
-   `bun run lint` passed.
-   `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=content-daily-board-*`.
-   Playwright route-mocked `/accounts`, `/phase1/dashboard`, `/phase1/invite-source-groups`,
    and `/content-review/library`.
-   Browser QA opened `Chiến dịch`, selected `Đăng bài`, loaded the saved content library, verified day summaries,
    clicked the `2026-06-25` day summary, and confirmed the date filter reduced the schedule table to the matching post.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, HTTP errors, or
    horizontal overflow.
-   Browser QA observed zero QR login, send, run-next, queue-create, or queue-approve calls.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-content-daily-board-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-content-daily-board-tablet-768.png`
    -   `docs/frontend-qa/ui-next-content-daily-board-mobile-390.png`

## Known Limitations

-   The board summarizes loaded library items only. It does not auto-load the library or validate live Google Sheet
    freshness.

## UI Next Cookie Login

Date: 2026-06-24

## Request Summary

Continue integrating legacy account operations into `/ui-next` by adding the old cookie/IMEI login workflow to the new
Accounts hub.

## Implementation Summary

-   Added a typed `loginWithCookie` API wrapper for `POST /accounts/login`.
-   Added a Cookie login panel beside the QR login/account list workflow in Accounts.
-   Supports credentials JSON auto-fill for `imei`, `userAgent`, optional `language`, and cookie payload.
-   Requires an explicit `Đăng nhập cookie` click; credentials JSON paste does not submit automatically.
-   Reuses saved proxy options and refreshes account/readiness state after a successful login.
-   Clears credentials JSON, account ID, IMEI, user agent, language, cookie JSON, and proxy selection after success.

## Files Changed

-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.test.ts`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-cookie-login-desktop-1440.png`
-   `docs/frontend-qa/ui-next-cookie-login-tablet-768.png`
-   `docs/frontend-qa/ui-next-cookie-login-mobile-390.png`

## Validation Status

-   TDD failed first because `loginWithCookie` did not exist.
-   TDD failed first because Accounts had no `Cookie login` panel.
-   Security regression failed first because the successful login left credential fields populated.
-   Focused `accountOperationsApi.test.ts` and `AccountsPage.test.tsx` passed with 25 tests.
-   Full UI Next tests passed with 30 files and 243 tests.
-   `npm --prefix ui-next run build` passed.
-   `bun run lint` passed.
-   `bun run build` passed.
-   `GET http://localhost:3324/ui-next` returned 200 from the existing main server.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=cookie-login-*`.
-   Playwright route-mocked `/accounts`, `/proxies`, `/profile-sets`, `/ui/accounts/manage`,
    `/phase1/accounts/readiness`, and `POST /accounts/login`.
-   Browser QA opened `Tài khoản`, auto-filled credentials from JSON, confirmed `/accounts/login` was not called before
    submit, selected a proxy, submitted cookie login, confirmed the new account appeared, and confirmed sensitive fields
    were cleared after success.
-   Desktop 1440x950, tablet 768x960, and mobile 390x920 rendered without console errors, page errors, 404s, or
    horizontal overflow.
-   Browser QA observed zero QR login, send, run-next, or Phase 1 write calls.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-cookie-login-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-cookie-login-tablet-768.png`
    -   `docs/frontend-qa/ui-next-cookie-login-mobile-390.png`

## Known Limitations

-   This slice only restores manual cookie/IMEI login. It does not attempt to validate live Zalo credentials during
    mocked browser QA.

## UI Next Raw Message Review

Date: 2026-06-24

## Request Summary

Continue integrating legacy message operations into `/ui-next` by adding local raw-message review actions to the
Messages diagnostics panel.

## Implementation Summary

-   Added typed helpers for `PATCH /messages/:accountId/:messageId` and `DELETE /messages/:accountId/:messageId`.
-   Added per-message Diagnostics controls for pin/unpin, internal note save, and hide.
-   Updates raw message cards in place after backend responses, including `Đã ghim` and `Đã ẩn` badges.
-   Preserves local note edits while a pin/hide response resolves, so fast operator input is not reset to stale note
    text.
-   Kept the workflow local to the message store; it does not send Zalo messages or run blocking sync.

## Files Changed

-   `ui-next/src/features/messages/messageTypes.ts`
-   `ui-next/src/features/messages/messagesApi.ts`
-   `ui-next/src/features/messages/messagesApi.test.ts`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-raw-message-review-desktop-1440.png`
-   `docs/frontend-qa/ui-next-raw-message-review-tablet-768.png`
-   `docs/frontend-qa/ui-next-raw-message-review-mobile-390.png`

## Validation Status

-   TDD failed first because `updateMessage` did not exist.
-   TDD failed first because raw Diagnostics cards had no `Ghim raw message` action.
-   Regression failed first because a delayed pin response reset the note textarea and saved `old note`.
-   Focused `messagesApi.test.ts` and `MessagesPage.test.tsx` passed with 32 tests.
-   Full UI Next tests passed with 30 files and 241 tests.
-   `npm --prefix ui-next run build` passed.
-   `bun run build` passed.
-   `bun run lint` passed.
-   `GET http://localhost:3324/ui-next` returned 200 from the existing main server.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=raw-message-review-*`.
-   Playwright route-mocked `/accounts`, `/messages/inbox/conversations`, `/messages/bot1/stats`,
    `/messages/bot1/sync-runs?limit=30`, filtered `/messages/bot1`, `PATCH /messages/bot1/msg_diag`,
    `DELETE /messages/bot1/msg_diag`, and harmless Campaign default GETs.
-   Browser QA opened `Tin nhắn`, loaded Diagnostics with hidden messages, pinned a raw message, typed and saved a note
    while the pin response was delayed, then hid the raw message.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, 404s, or
    horizontal overflow.
-   Browser QA observed zero unexpected send calls, blocking `/messages/:accountId/sync` calls, or Phase 1 write calls.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-raw-message-review-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-raw-message-review-tablet-768.png`
    -   `docs/frontend-qa/ui-next-raw-message-review-mobile-390.png`

## Known Limitations

-   This slice only covers local raw-message metadata review. Direct Zalo sending from the Messages module remains
    intentionally outside scope.

## UI Next Message Diagnostics

Date: 2026-06-24

## Request Summary

Continue integrating legacy message operations into `/ui-next` by adding per-account message diagnostics to the new
Messages module.

## Implementation Summary

-   Added typed read-only helpers for `/messages/:accountId/stats`, `/messages/:accountId/sync-runs`, and filtered
    `/messages/:accountId` raw message list.
-   Added a `Diagnostics đồng bộ` panel under Messages controls with search, thread type, direction, and hidden-message
    filters.
-   Shows account message totals, recent sync-runs, and up to 10 raw messages for quick sync health review.
-   Kept this slice read-only; it does not call blocking sync, send, hide, delete, or per-message patch routes.

## Files Changed

-   `ui-next/src/features/messages/messageTypes.ts`
-   `ui-next/src/features/messages/messagesApi.ts`
-   `ui-next/src/features/messages/messagesApi.test.ts`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-diagnostics-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-diagnostics-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-diagnostics-mobile-390.png`

## Validation Status

-   TDD failed first because `getMessageStats` did not exist.
-   TDD failed first because Messages had no `Diagnostics đồng bộ` panel.
-   Focused `messagesApi.test.ts` and `MessagesPage.test.tsx` passed with 29 tests.
-   Full UI Next tests passed with 30 files and 238 tests.
-   `npm --prefix ui-next run build` passed.
-   `bun run build` passed.
-   `bun run lint` passed.
-   `GET http://localhost:3324/ui-next` returned 200 from the existing main server.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=message-diagnostics-2026-06-24-clean`.
-   Playwright route-mocked `/accounts`, `/messages/inbox/conversations`, `/messages/bot1/stats`,
    `/messages/bot1/sync-runs?limit=30`, filtered `/messages/bot1`, and harmless Campaign default GETs.
-   Browser QA opened `Tin nhắn`, filled diagnostics filters, loaded stats, sync-runs, and raw messages.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, or page-level
    horizontal overflow.
-   Browser QA observed zero unexpected send, blocking sync, or Phase 1 write calls.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-diagnostics-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-diagnostics-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-diagnostics-mobile-390.png`

## Known Limitations

-   This slice intentionally omits legacy blocking sync and raw message mutation actions; it is a diagnostics/read-only
    migration only.

## UI Next Message Batch

Date: 2026-06-24

## Request Summary

Continue integrating legacy Phase 1 operations into `/ui-next` by adding the old quick direct-message batch workflow to
the Campaign message UI.

## Implementation Summary

-   Added typed `campaignApi.messageBatch` support for `POST /phase1/messages/batch`.
-   Added `Quick batch tin nhắn` inside the Message workbench for account, scanned group ID or UID list,
    campaign/template IDs, rate limits, message text, and attachment paths.
-   Kept execution disabled from this UI: dry-run sends `dry_run:true` and queue creation sends `dry_run:false` with
    `run:false`.
-   Added Queue handoff filtered to approved `send_message` actions and the relevant campaign when available.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-batch-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-batch-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-batch-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.messageBatch` did not exist.
-   TDD failed first because the Message workbench had no `Quick batch tin nhắn` panel.
-   Focused `campaignApi.test.ts` passed with 32 tests.
-   Focused `MessageWorkbench.test.tsx` passed with 7 tests.
-   Focused `CampaignPage.test.tsx` passed with 16 tests.
-   Focused `AccountsPage.test.tsx` passed with 13 tests after the full-suite timeout did not reproduce.
-   Full UI Next tests passed with 30 files and 236 tests.
-   `npm --prefix ui-next run build` passed.
-   `bun run build` passed.
-   `bun run lint` passed after rerun; the first concurrent run hit a transient `dist` cleanup race while build was
    still running.
-   `GET http://localhost:3324/ui-next` returned 200 from the existing main server.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=message-batch-2026-06-24`.
-   Playwright route-mocked `/accounts`, `/phase1/messages/batch`, `/phase1/action-queue`,
    `/phase1/action-queue/stats`, and fallback `/phase1/*` routes.
-   Browser QA selected `Chiến dịch`, opened `Nhắn tin`, dry-ran a quick batch, created approved quick queue actions,
    and opened the approved queue review handoff.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, or page-level
    horizontal overflow.
-   Browser QA observed two `/phase1/messages/batch` POSTs, both with `run:false`; the dry-run request used
    `dry_run:true`, the queue request used `dry_run:false`, and no `/phase1/action-queue/run-next` call was made.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-batch-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-batch-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-batch-mobile-390.png`

## Known Limitations

-   Browser QA used route mocks and did not mutate live message queues or send real Zalo messages.
-   Quick batch creates approved queue actions only; actual send execution remains in the Queue workflow.

## UI Next Events CRM Ops

Date: 2026-06-24

## Request Summary

Continue integrating legacy Phase 1 operations into `/ui-next` by adding Events CRM notification review and
customer-stage review controls.

## Implementation Summary

-   Added typed Events API helpers for Phase 1 notifications and customer-stage history/update routes.
-   Added a `Thông báo Phase 1` panel with notification summary, refresh, test notification form, and recent
    notification list.
-   Added a `Giai đoạn khách hàng` panel with strict customer lookup, stage update form, and stage history list.
-   Kept notification creation and stage updates behind explicit operator clicks; page load only performs GET requests.
-   Did not call `/phase1/zalo-crm/sync-conversation` from the new notification/stage review workflow.

## Files Changed

-   `ui-next/src/features/events/EventsPage.tsx`
-   `ui-next/src/features/events/EventsPage.test.tsx`
-   `ui-next/src/features/events/eventsApi.ts`
-   `ui-next/src/features/events/eventsApi.test.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-events-crm-ops-desktop-1440.png`
-   `docs/frontend-qa/ui-next-events-crm-ops-tablet-768.png`
-   `docs/frontend-qa/ui-next-events-crm-ops-mobile-390.png`

## Validation Status

-   TDD failed first because `listPhase1Notifications` did not exist.
-   TDD failed first because Events had no `Thông báo Phase 1` panel.
-   Focused `eventsApi.test.ts` passed.
-   Focused `EventsPage.test.tsx` passed.
-   Full UI Next tests passed with 30 files and 234 tests.
-   `npm --prefix ui-next run build` passed.
-   `bun run build` passed.
-   `bun run lint` passed.
-   `GET http://localhost:3324/ui-next` returned 200 from existing server PID 12140 before browser QA.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=events-crm-ops-2026-06-24`.
-   Playwright route-mocked `/accounts`, `/phase1/zalo-crm/config`, `/phase1/notifications`,
    `/phase1/notifications/test`, `/phase1/customer-stage-history`, and
    `/phase1/customers/uid_1/stage?strict=true`.
-   Browser QA selected `Sự kiện`, verified notification/stage panels, created one test notification, and updated
    `uid_1` to `sales_ready` with strict lookup.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors, page errors, or page-level
    horizontal overflow.
-   Browser QA observed one notification POST, one stage PATCH, and zero `/phase1/zalo-crm/sync-conversation` calls.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-events-crm-ops-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-events-crm-ops-tablet-768.png`
    -   `docs/frontend-qa/ui-next-events-crm-ops-mobile-390.png`

## Known Limitations

-   Browser QA used route mocks and did not mutate live notification or customer-stage data.
-   The new panels expose notification/stage review only; remaining legacy CRM automation coverage should be handled in
    separate migration slices.

## UI Next Agent Jobs

Date: 2026-06-24

## Request Summary

Continue integrating legacy Phase 1 operations into `/ui-next` by adding the missing agent-job workflow to the Campaign
UI.

## Implementation Summary

-   Added typed Phase 1 agent-job models and `campaignApi` helpers for list, create, claim, complete, fail, block,
    cancel, and requeue.
-   Added an `Agent jobs` campaign goal and workbench with filters, status summary, create form, lifecycle inputs,
    job table, and raw JSON detail.
-   Kept all lifecycle writes behind explicit operator clicks; opening the workbench only loads jobs.
-   Did not call action queue `approve` or `run-next` routes from this workflow.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/GoalCards.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/AgentJobsWorkbench.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-agent-jobs-desktop-1440.png`
-   `docs/frontend-qa/ui-next-agent-jobs-tablet-768.png`
-   `docs/frontend-qa/ui-next-agent-jobs-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.agentJobs` did not exist.
-   TDD failed first because Campaign goals had no `Agent jobs` workbench.
-   Focused `campaignApi.test.ts` passed.
-   Focused `CampaignPage.test.tsx` passed.
-   Full UI Next tests passed with 30 files and 232 tests.
-   `npm --prefix ui-next run build` passed.
-   `bun run build` passed.
-   `bun run lint` passed.
-   `GET http://localhost:3324/ui-next` returned 200 from existing server PID 12140 before browser QA.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=agent-jobs-2026-06-24`.
-   Playwright route-mocked `/accounts`, `/phase1/invite-source-groups`, `/phase1/invite-target-groups`, and
    `/phase1/agent-jobs` lifecycle routes.
-   Browser QA selected `Chiến dịch`, opened `Agent jobs`, entered an agent id, claimed a job, completed it with output
    and action id, then requeued it.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors or page-level horizontal
    overflow.
-   The wide job table scrolls internally on narrow panels, consistent with other operations tables.
-   Browser QA did not call action queue `approve` or `run-next`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-agent-jobs-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-agent-jobs-tablet-768.png`
    -   `docs/frontend-qa/ui-next-agent-jobs-mobile-390.png`

## Known Limitations

-   Browser QA used route mocks and did not mutate live agent-job data.
-   Agent jobs are now manageable in `/ui-next`; remaining migration areas still include notification/customer-stage
    review surfaces outside this slice.

## UI Next Account Status Risk

Date: 2026-06-24

## Request Summary

Continue integrating legacy Phase 1 account operations into `/ui-next` by adding account status and risk-flag controls
to Account Operations Hub.

## Implementation Summary

-   Added Phase 1 account status typing to account summaries.
-   Added a typed API helper for `PATCH /accounts/:accountId/status`.
-   Added `Trạng thái Phase 1` and comma-separated `Risk flags` controls to the existing `Hồ sơ chiến dịch` panel.
-   Kept status/risk save metadata-only; it does not call queue approval or run routes.

## Files Changed

-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.test.ts`
-   `ui-next/src/features/accounts/accountTypes.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-account-status-desktop-1440.png`
-   `docs/frontend-qa/ui-next-account-status-tablet-768.png`
-   `docs/frontend-qa/ui-next-account-status-mobile-390.png`

## Validation Status

-   TDD failed first because `accountOperationsApi.updateStatus` did not exist.
-   TDD failed first because AccountsPage had no `Trạng thái Phase 1` control.
-   Focused account API and AccountsPage tests passed.
-   Full UI Next tests passed with 30 files and 230 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run build` passed.
-   `bun run lint` passed.
-   `GET http://localhost:3324/ui-next` returned 200 from the running main server before browser QA.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright route-mocked `/accounts`, `/accounts/:accountId/status`, `/profile-sets`, `/proxies`, and readiness.
-   Browser QA selected `Tài khoản`, changed status to `limited`, entered risk flags, and saved.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors or page-level horizontal
    overflow.
-   Browser QA did not call `approve` or `run-next`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-status-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-status-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-status-mobile-390.png`

## Known Limitations

-   Browser QA used route mocks and did not alter live account health state.
-   Downstream dashboard risk counts depend on backend data refresh after status/risk save.

## UI Next Account Profile Sets

Date: 2026-06-24

## Request Summary

Continue integrating legacy Phase 1 account operations into `/ui-next` by adding account role and profile-set controls
to Account Operations Hub.

## Implementation Summary

-   Added Phase 1 account role typing to account summaries.
-   Added typed API helpers for profile-set list/create, account role update, and apply profile-set.
-   Added a `Hồ sơ chiến dịch` panel in Accounts detail with role select, saved profile sets, profile-set creation, and
    profile-set apply.
-   Kept profile-set apply queue-only: it calls the backend apply route that creates an `update_profile` action, but it
    does not call queue run routes.

## Files Changed

-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.test.ts`
-   `ui-next/src/features/accounts/accountTypes.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-account-profile-desktop-1440.png`
-   `docs/frontend-qa/ui-next-account-profile-tablet-768.png`
-   `docs/frontend-qa/ui-next-account-profile-mobile-390.png`

## Validation Status

-   TDD failed first because `accountOperationsApi.listProfileSets` did not exist.
-   TDD failed first because AccountsPage did not render `Hồ sơ chiến dịch`.
-   Focused account API and AccountsPage tests passed.
-   Full UI Next tests passed with 30 files and 228 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run build` passed.
-   `bun run lint` passed.
-   `GET http://localhost:3324/ui-next` returned 200 from the running main server.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright route-mocked `/accounts`, `/profile-sets`, `/accounts/:accountId/role`, and
    `/accounts/:accountId/apply-profile-set`.
-   Browser QA selected `Tài khoản`, changed role, created a profile set, selected it, and applied it.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered without console errors or page-level horizontal
    overflow.
-   Browser QA did not call `approve` or `run-next`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-profile-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-profile-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-profile-mobile-390.png`

## Known Limitations

-   Browser QA used route mocks and did not apply a real Zalo profile update.
-   Account status/risk editing remains in legacy UI and should be a separate slice because it affects health state.

## UI Next Queue Backend Stats

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign queue operations into `/ui-next` by showing the backend
`GET /phase1/action-queue/stats` snapshot inside `Hàng đợi/Kiểm lỗi`.

## Implementation Summary

-   Added typed `ActionQueueStats` and `campaignApi.actionQueueStats()`.
-   Loaded backend stats alongside the action queue list and from `Làm mới`.
-   Added a read-only backend stats strip showing total actions, queued backend count, failed/blocked backend count, and
    the largest action type.
-   Kept the stats workflow read-only; approve and run routes are still only reachable through existing guarded buttons.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-queue-backend-stats-desktop-1440.png`
-   `docs/frontend-qa/ui-next-queue-backend-stats-tablet-768.png`
-   `docs/frontend-qa/ui-next-queue-backend-stats-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.actionQueueStats` did not exist.
-   TDD failed first because Queue Workbench did not render `Tóm tắt backend hàng đợi`.
-   Focused API and Queue Workbench tests passed.
-   Full UI Next tests passed with 30 files and 226 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run build` passed.
-   `bun run lint` passed.
-   `GET http://localhost:3324/ui-next` returned 200 from the running main server.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright route-mocked `/accounts`, `/phase1/action-queue`, and `/phase1/action-queue/stats`.
-   Browser QA selected `Chiến dịch` then `Hàng đợi`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered the backend stats strip without console errors or
    page-level horizontal overflow.
-   Browser QA made only `GET /phase1/action-queue` and `GET /phase1/action-queue/stats`; it did not call `approve` or
    `run-next`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-backend-stats-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-backend-stats-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-backend-stats-mobile-390.png`

## Known Limitations

-   Browser QA used route mocks and did not depend on live Zalo account state.
-   The existing queue table remains horizontally scrollable on mobile; this slice did not redesign the table.

## UI Next Phone Leads Live Convert

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign phone-lead operations into `/ui-next` by exposing the live SĐT-to-Zalo convert
workflow with an explicit confirmation step.

## Implementation Summary

-   Added a typed API helper for `POST /phase1/phone-leads/convert`.
-   Added `Chạy dò SĐT → Zalo` to `PhoneLeadsWorkbench`.
-   Required a first click to arm the live action, then a second `Xác nhận dò SĐT → Zalo` click before calling the
    backend route.
-   Reset live confirmation whenever phone/account/source/campaign/segment/limit input changes.
-   Updated the lead table from `phone_leads` after convert returns and summarized resolved Zalo UID count.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/PhoneLeadsWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-phone-leads-convert-desktop-1440.png`
-   `docs/frontend-qa/ui-next-phone-leads-convert-tablet-768.png`
-   `docs/frontend-qa/ui-next-phone-leads-convert-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.convertPhoneLeads` did not exist.
-   TDD failed first because `PhoneLeadsWorkbench` had no `Chạy dò SĐT → Zalo` control.
-   Focused phone convert API and Campaign confirmation tests passed.
-   Full UI Next tests passed with 30 files and 224 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run build` passed.
-   `bun run lint` passed.
-   `GET http://localhost:3324/ui-next` returned 200.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright route-mocked accounts, source/target groups, phone leads, and phone convert.
-   Browser QA selected `Khách SĐT`, filled convert inputs, verified the first click did not call `/convert`, then
    confirmed and verified the request body and updated lead table.
-   No `run-next` route was called during browser QA.
-   Desktop, tablet, and mobile checks rendered without console errors or page-level horizontal overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-phone-leads-convert-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-phone-leads-convert-tablet-768.png`
    -   `docs/frontend-qa/ui-next-phone-leads-convert-mobile-390.png`

## Known Limitations

-   Browser QA route-mocked the backend and did not call the real Zalo account API.
-   Detailed executed-action history still belongs in the action queue/audit surfaces; this slice only summarizes the
    convert result and refreshed leads.

## UI Next Phone Leads Queue

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign lead operations into `/ui-next` by adding a safe phone-lead import and queue
workflow.

## Implementation Summary

-   Added typed API helpers for `GET /phase1/phone-leads`, `POST /phase1/phone-leads/import`, and
    `POST /phase1/phone-leads/resolve`.
-   Added the `Khách SĐT` Campaign goal/workbench with phone import, account/source/campaign/segment/limit controls, and
    a phone-lead review table.
-   Added queue-first `resolve_phone` creation with `run: false`.
-   Added handoff to `Hàng đợi/Kiểm lỗi` filtered to campaign `phone_june`, type `resolve_phone`, and status `queued`
    after queueing.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/GoalCards.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/PhoneLeadsWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-phone-leads-desktop-1440.png`
-   `docs/frontend-qa/ui-next-phone-leads-tablet-768.png`
-   `docs/frontend-qa/ui-next-phone-leads-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.phoneLeads` did not exist.
-   TDD failed first because Campaign had no `Khách SĐT` goal.
-   Focused phone-lead API and Campaign workflow tests passed.
-   Full UI Next tests passed with 30 files and 222 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run build` passed.
-   `bun run lint` passed.
-   `GET http://localhost:3324/ui-next` returned 200.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright route-mocked accounts, source/target groups, phone leads, phone import, phone resolve, and action queue.
-   Browser QA selected `Khách SĐT`, imported two numbers, queued `resolve_phone`, and verified the queue handoff filters.
-   No `run-next` or live Zalo action occurred during browser QA.
-   Desktop, tablet, and mobile checks rendered without console errors or page-level horizontal overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-phone-leads-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-phone-leads-tablet-768.png`
    -   `docs/frontend-qa/ui-next-phone-leads-mobile-390.png`

## Known Limitations

-   `POST /phase1/phone-leads/convert` remains intentionally unported in this slice because it executes live account
    actions; it should get its own explicit confirmation flow.
-   Customer stage editing for phone leads remains in the broader CRM/events workflow and is not part of this queue
    slice.

## UI Next Group Member CSV Export

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign group operations into `/ui-next` by exposing the scanned-member CSV export.

## Implementation Summary

-   Added a pure `groupMembersCsvUrl` helper for `/phase1/group-members.csv` with optional encoded `group_id`.
-   Added `Tải CSV thành viên` to the `Nhóm` workbench beside the scanned-member load action.
-   Styled the export link like the existing button controls, including explicit padding and mobile full-width behavior.
-   Kept the export as a link only; render/QA did not fetch CSV, enqueue actions, or call mutation routes.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-group-member-export-desktop-1440.png`
-   `docs/frontend-qa/ui-next-group-member-export-tablet-768.png`
-   `docs/frontend-qa/ui-next-group-member-export-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.groupMembersCsvUrl` did not exist.
-   TDD failed first because `GroupsWorkbench` had no `Tải CSV thành viên` link.
-   Focused CSV API and workbench tests passed.
-   Full UI Next tests passed with 30 files and 220 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run build` passed.
-   `bun run lint` passed.
-   `GET http://localhost:3324/ui-next` returned 200.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright route-mocked accounts, source groups, target groups, group candidates, group progress, and group members.
-   Browser QA selected the `Nhóm` goal, filled `Nhóm đã quét` with `group/abc`, and verified the export href:
    `/phase1/group-members.csv?group_id=group%2Fabc`.
-   No CSV fetch, queue mutation, or Zalo action occurred during render QA.
-   Desktop, tablet, and mobile checks rendered without console errors or page-level horizontal overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-group-member-export-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-member-export-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-member-export-mobile-390.png`

## Known Limitations

-   The link delegates the actual download to the browser and backend CSV route; QA verified URL generation and layout,
    not file contents from a real data export.

## UI Next Invite Stats And Events

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign invite operations into `/ui-next` by showing global invite stats and recent
workflow events in the `Kéo thành viên` workbench.

## Implementation Summary

-   Added typed API helpers for `GET /phase1/invite-candidates/stats` and `GET /phase1/invite-events?limit=100`.
-   Added a read-only invite overview row with total, pending, approved, queued, ready source/target counts, generated
    today, sent today, and top cluster.
-   Added a compact recent-event timeline to show invite approval/queue history without opening the old console.
-   Refreshed overview data with candidate loads and after review/enqueue actions finish.
-   Kept the stats/events integration read-only; it does not approve, enqueue, run, or mutate queue state.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/InviteWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/InviteWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-invite-stats-desktop-1440.png`
-   `docs/frontend-qa/ui-next-invite-stats-tablet-768.png`
-   `docs/frontend-qa/ui-next-invite-stats-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.inviteCandidateStats` did not exist.
-   TDD failed first because `InviteWorkbench` had no `Invite workflow overview` section.
-   Focused API and InviteWorkbench stats/events regressions passed.
-   Full UI Next tests passed with 29 files and 218 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright route-mocked invite candidates, source groups, target groups, invite stats, and invite events.
-   Browser QA exercised the `Kéo thành viên` overview/timeline at desktop, tablet, and mobile viewports.
-   No approve, enqueue, queue run, or Zalo send action occurred during browser QA.
-   Desktop, tablet, and mobile checks rendered without console errors or page-level horizontal overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-invite-stats-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-invite-stats-tablet-768.png`
    -   `docs/frontend-qa/ui-next-invite-stats-mobile-390.png`

## Known Limitations

-   The event timeline is intentionally compact and shows the newest five invite events; detailed per-candidate audit can
    still be expanded in a later slice.
-   Browser QA used route mocks and did not call real invite approval or queue endpoints.

## UI Next Group Convert Members Workflow

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign group operations into `/ui-next` by exposing the explicit inspect-and-scan workflow
for pasted group links.

## Implementation Summary

-   Added a typed API helper for `POST /phase1/group-candidates/convert-members`.
-   Added `Chạy inspect + quét ngay` to the `Nhóm` workbench, separate from the queue-only scan button.
-   Reused existing link/account/campaign/source/keyword/pain/max-member/join inputs for the live workflow payload.
-   Loaded returned group members into the member table and auto-filled `Nhóm đã quét` when the result contains one group.
-   Kept the action explicit because the backend route runs real inspect/scan account actions.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-group-convert-desktop-1440.png`
-   `docs/frontend-qa/ui-next-group-convert-tablet-768.png`
-   `docs/frontend-qa/ui-next-group-convert-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.convertGroupCandidateMembers` did not exist.
-   TDD failed first because Campaign `Nhóm` had no `Chạy inspect + quét ngay` control.
-   Focused API and Campaign convert-members regressions passed.
-   Full UI Next tests passed with 29 files and 216 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright route-mocked `group-candidates`, `group-candidates/progress`, and
    `group-candidates/convert-members`.
-   Browser QA exercised the explicit live-workflow button, member table population, and desktop/tablet/mobile rendering.
-   No real Zalo API, queue run, or `/run-next` action occurred during browser QA.
-   Desktop, tablet, and mobile checks rendered without console errors or page-level horizontal overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-group-convert-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-convert-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-convert-mobile-390.png`

## Known Limitations

-   The real backend route runs inspect/scan actions immediately; operators should use the queue-only controls when they
    want a review queue instead.
-   Browser QA used route mocks and did not call real Zalo inspect, join, or scan APIs.
-   Candidate/member tables keep the existing internal horizontal scroll pattern on narrow mobile screens.

## UI Next Group Member Gender Enrichment

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign group operations into `/ui-next` by adding gender enrichment for already scanned
group members.

## Implementation Summary

-   Added a typed API helper for `POST /phase1/group-members/enrich-gender`.
-   Added `Dò thử giới tính` and `Cập nhật giới tính` controls to the scanned-member section in `GroupsWorkbench`.
-   Reused the existing account field and group-member filter so enrichment stays tied to the selected source group.
-   Reloaded the member table after update mode so operators can verify enriched `gender` values.
-   Kept the dry-run/update distinction visible because update mode uses `getUserInfo` through the backend.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-group-gender-desktop-1440.png`
-   `docs/frontend-qa/ui-next-group-gender-tablet-768.png`
-   `docs/frontend-qa/ui-next-group-gender-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.enrichGroupMemberGender` did not exist.
-   TDD failed first because Campaign `Nhóm` had no `Giới hạn giới tính` controls.
-   Focused API and Campaign gender-enrichment regressions passed.
-   Full UI Next tests passed with 29 files and 214 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright MCP route-mocked `group-candidates`, `group-candidates/progress`, `group-members`,
    and `group-members/enrich-gender`.
-   Browser QA exercised dry-run enrichment, update enrichment, member-table reload, and desktop/tablet/mobile rendering.
-   No real `getUserInfo`, queue run, or Zalo send action occurred during browser QA.
-   Desktop, tablet, and mobile checks rendered without console errors or page-level horizontal overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-group-gender-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-gender-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-gender-mobile-390.png`

## Known Limitations

-   Update mode still requires an active account session with `getUserInfo`; browser QA used route mocks and did not call
    the real Zalo API.
-   Salutation-aware outreach actions remain separate workflows and are not triggered from the gender controls.
-   Candidate/member tables keep the existing internal horizontal scroll pattern on narrow mobile screens.

## UI Next Group Candidate Scoring

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign group operations into `/ui-next` by adding manual candidate scoring to the `Nhóm`
workbench.

## Implementation Summary

-   Added a typed API helper for `POST /phase1/group-candidates/:groupId/score`.
-   Added scoring controls to `GroupsWorkbench` for group ID/link, activity score, leader score, pain score, duplicate
    penalty, and recommended action.
-   Updated the visible candidate row after a successful score update.
-   Kept the workflow side-effect safe: scoring does not call Queue run or Zalo execution routes.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-group-score-desktop-1440.png`
-   `docs/frontend-qa/ui-next-group-score-tablet-768.png`
-   `docs/frontend-qa/ui-next-group-score-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.scoreGroupCandidate` did not exist.
-   TDD failed first because Campaign `Nhóm` had no `Nhóm cần chấm điểm` scoring controls.
-   Focused API and Campaign scoring regressions passed.
-   Full UI Next tests passed with 29 files and 212 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright MCP route-mocked `group-candidates`, `group-candidates/progress`, and
    `group-candidates/:groupId/score`.
-   Browser QA exercised scoring form fill, POST payload verification, visible candidate score/status/action update, and
    desktop/tablet/mobile rendering.
-   No queue run or Zalo API execution occurred during browser QA.
-   Desktop, tablet, and mobile checks rendered without console errors or page-level horizontal overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-group-score-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-score-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-score-mobile-390.png`

## Known Limitations

-   Scoring is manual and uses the existing backend formula; this slice does not add automated scoring or scoring history.
-   Candidate/member tables keep the existing internal horizontal scroll pattern on narrow mobile screens.

## UI Next Group Members Read-only

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign group operations into `/ui-next` by adding a read-only view of already scanned
group members.

## Implementation Summary

-   Added a typed API helper for `GET /phase1/group-members` with optional `group_id` filtering.
-   Added a scanned-member section to `GroupsWorkbench` with group filter, member search, load button, and member table.
-   Kept this slice read-only; no gender enrichment, message, friend-request, invite, or run action is triggered.
-   Reused existing Campaign table and form patterns.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-group-members-desktop-1440.png`
-   `docs/frontend-qa/ui-next-group-members-tablet-768.png`
-   `docs/frontend-qa/ui-next-group-members-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.groupMembers` did not exist.
-   TDD failed first because Campaign `Nhóm` had no `Nhóm đã quét` member-list controls.
-   Focused API and Campaign member-list regressions passed.
-   Full UI Next tests passed with 29 files and 210 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright MCP route-mocked `group-candidates`, `group-candidates/progress`, and `group-members`.
-   Browser QA exercised member load for `group_abc`, client-side search filtering, and read-only table rendering.
-   No real group scan, gender enrichment, queue run, or Zalo API execution occurred during browser QA.
-   Desktop, tablet, and mobile checks rendered without console errors or page-level horizontal overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-group-members-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-members-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-members-mobile-390.png`

## Known Limitations

-   Gender enrichment and member-to-message/friend/group-invite shortcuts remain legacy workflows to integrate later.
-   Member tables keep the existing internal horizontal scroll pattern on narrow mobile screens.

## UI Next Group Member Scan Queue

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign operations into `/ui-next` by adding safe `scan_group_member` queue creation from
the `Nhóm` workbench.

## Implementation Summary

-   Added a typed API helper for `POST /phase1/group-candidates/:groupId/scan-members`.
-   Extended `GroupsWorkbench` with scan group ID/link, max member count, and join-before-scan controls.
-   Forced `run:false` so the workbench only creates a queued `scan_group_member` action; real scan/join execution stays
    in Queue.
-   Added Queue handoff filtered to the returned campaign, `scan_group_member`, and returned status.
-   Kept the controls inside the existing Campaign form/grid and `inline-checkbox` patterns.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-group-scan-form-desktop-1440.png`
-   `docs/frontend-qa/ui-next-group-scan-form-tablet-768.png`
-   `docs/frontend-qa/ui-next-group-scan-form-mobile-390.png`
-   `docs/frontend-qa/ui-next-group-scan-desktop-1440.png`
-   `docs/frontend-qa/ui-next-group-scan-tablet-768.png`
-   `docs/frontend-qa/ui-next-group-scan-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.scanGroupMembers` did not exist.
-   TDD failed first because Campaign `Nhóm` had no `Nhóm cần quét` scan controls.
-   Focused API and Campaign scan-queue regressions passed.
-   Full UI Next tests passed with 29 files and 208 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.
-   `GET http://localhost:3324/ui-next` returned 200 on the already-running main server.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Playwright MCP route-mocked `group-candidates`, `group-candidates/progress`,
    `group-candidates/:groupId/scan-members`, and `action-queue`.
-   Browser QA exercised scan form fill, `scan_group_member` queue creation with `run:false`, Queue handoff, and filtering
    to `campaign_id=groups_june`, `type=scan_group_member`, `status=queued`.
-   No real group scan, group join, queue run, or Zalo API execution occurred during browser QA.
-   Desktop, tablet, and mobile checks rendered without console errors or page-level horizontal overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-group-scan-form-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-scan-form-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-scan-form-mobile-390.png`
    -   `docs/frontend-qa/ui-next-group-scan-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-scan-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-scan-mobile-390.png`

## Known Limitations

-   This slice queues member scans for review only; it intentionally does not run real scans or join groups.
-   Member table browsing and gender enrichment remain legacy workflows to integrate in a later slice.
-   Candidate and Queue tables keep the existing internal horizontal scroll pattern on narrow mobile screens.

## UI Next Groups Import/Inspect

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign operations into `/ui-next` by adding the old group-link intake and
`inspect_group` queue workflow as a safe setup screen.

## Implementation Summary

-   Added a new Campaign goal: `Nhóm`.
-   Added typed API helpers for group candidates, group scan progress, group link import, and group inspect queue.
-   Added `GroupsWorkbench` for group links, account ID, campaign ID, source ID, keywords, pain signals, inspection
    limit, import, and queue inspection.
-   Forced `run: false` from the UI so the workbench queues `inspect_group` actions but cannot run real group inspection.
-   Added a Queue handoff button filtered to the returned campaign, `inspect_group`, and returned status.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/GoalCards.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-groups-desktop-1440.png`
-   `docs/frontend-qa/ui-next-groups-tablet-768.png`
-   `docs/frontend-qa/ui-next-groups-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.importGroupCandidates` and `campaignApi.inspectGroupCandidates` did not exist.
-   TDD failed first because Campaign had no `Nhóm` goal/workbench.
-   Focused group candidate API regressions passed.
-   Focused Campaign group import/inspect workflow regression passed.
-   Full UI Next tests passed with 29 files and 206 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.
-   `GET http://localhost:3324/ui-next` returned 200.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=groups-2026-06-24&v=groups-import-inspect`.
-   Playwright MCP route-mocked `group-candidates`, `group-candidates/progress`, `group-candidates/import`,
    `group-candidates/inspect`, and `action-queue`.
-   Browser QA exercised `Nhóm` form fill, link import, `inspect_group` queue creation with `run:false`, Queue handoff,
    and filtering to `campaign_id=groups_june`, `type=inspect_group`, `status=queued`.
-   No real group candidate was written and no real Zalo inspect action was run during browser QA.
-   Desktop, tablet, and mobile screenshots rendered without console errors or horizontal page overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-groups-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-groups-tablet-768.png`
    -   `docs/frontend-qa/ui-next-groups-mobile-390.png`

## Known Limitations

-   This slice intentionally covers safe group intake and inspection queueing only. Member scan/conversion, joining before
    scan, gender enrichment, and manual group scoring remain legacy workflows to integrate separately with stricter
    side-effect controls.
-   The candidate list uses the existing Campaign table wrapper pattern on mobile, so non-primary columns are available
    through horizontal table scroll rather than stacked cards.

## UI Next Friend Request Queue

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign operations into `/ui-next` by adding the old friend-request batch workflow as a
safe preview-and-queue screen.

## Implementation Summary

-   Added a new Campaign goal: `Kết bạn`.
-   Added typed API helpers for `GET /phase1/friend-requests/stats` and `POST /phase1/friend-requests/batch`.
-   Added `FriendRequestWorkbench` for account ID, scanned group ID, manual UIDs, limit, delay, jitter, campaign ID,
    optional friend-request message, dry-run preview, and queue creation.
-   Forced `run: false` from the UI so the workbench can create approved `send_friend_request` queue actions but cannot
    execute real sends.
-   Added a queue handoff button that opens `Hàng đợi/Kiểm lỗi` filtered to the returned campaign,
    `send_friend_request`, and returned status.
-   Replaced the mobile stats table with compact account cards to avoid clipped table headers on 390px screens.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/GoalCards.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/FriendRequestWorkbench.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-friend-requests-desktop-1440.png`
-   `docs/frontend-qa/ui-next-friend-requests-tablet-768.png`
-   `docs/frontend-qa/ui-next-friend-requests-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.friendRequestBatch` did not exist.
-   TDD failed first because Campaign had no `Kết bạn` goal/workbench.
-   Focused friend-request API regression passed.
-   Focused Campaign friend-request workflow regression passed.
-   Full UI Next tests passed with 29 files and 203 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.
-   `GET http://localhost:3324/ui-next` returned 200.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=friend-requests-2026-06-24&v=friend-action-grid`.
-   Playwright MCP route-mocked `friend-requests/stats`, `friend-requests/batch`, and `action-queue`.
-   Browser QA exercised `Kết bạn` form fill, dry-run preview, queue creation with `run:false`, Queue handoff, and queue
    filtering to `campaign_id=friend_june`, `type=send_friend_request`, `status=approved`.
-   No real friend request was queued or sent during browser QA.
-   Desktop, tablet, and mobile screenshots rendered without console errors or horizontal page overflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-friend-requests-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-friend-requests-tablet-768.png`
    -   `docs/frontend-qa/ui-next-friend-requests-mobile-390.png`

## Known Limitations

-   Browser QA used mocked route responses for safety. It validates UI behavior and request shape, while real backend
    credential/session behavior remains covered by the existing server routes and should only be exercised on an approved
    campaign run.

## UI Next Group Invite Queue

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign operations into `/ui-next` by adding the old `Mời vào nhóm hiện có` batch workflow
as a safe preview-and-queue screen.

## Implementation Summary

-   Added a new Campaign goal: `Mời nhóm`.
-   Added typed API helpers for `GET /phase1/group-invites/stats?limit=100` and
    `POST /phase1/group-invites/batch`.
-   Added `GroupInviteWorkbench` for account ID, target group ID, optional scanned source group, manual UIDs, limit,
    delay, jitter, campaign ID, dry-run preview, and queue creation.
-   Forced `run: false` from the UI so the workbench creates approved `invite_group` queue actions but does not execute
    real invites.
-   Added a queue handoff button that opens `Hàng đợi/Kiểm lỗi` filtered to the returned campaign, `invite_group`, and
    returned status.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/GoalCards.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/GroupInviteWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-group-invites-desktop-1440.png`
-   `docs/frontend-qa/ui-next-group-invites-tablet-768.png`
-   `docs/frontend-qa/ui-next-group-invites-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.groupInviteBatch` did not exist.
-   TDD failed first because Campaign had no `Mời nhóm` goal/workbench.
-   Focused group invite API regression passed.
-   Focused Campaign group invite workflow regression passed.
-   Campaign feature tests passed with 9 files and 68 tests.
-   Full UI Next tests passed with 29 files and 201 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.
-   `GET http://localhost:3324/ui-next` returned 200.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=group-invites-2026-06-24`.
-   Browser MCP opened `/ui-next`, selected `Mời nhóm`, and captured desktop, tablet, and mobile screenshots.
-   The goal card, form labels, primary buttons, stats badges, and recent `invite_group` table rendered on 1440x900,
    768x1024, and 390x844.
-   No real group invite was sent during browser QA. Route side-effect safety is covered by automated tests that fail if
    the workflow calls `run-next` or sends `run: true`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-group-invites-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-invites-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-invites-mobile-390.png`

## Known Limitations

-   Browser MCP in this session did not expose route interception or console inspection, so side-effect and console checks
    are covered by automated tests and build/lint rather than a live intercepted browser run.
-   The recent invite table can be wider than the mobile viewport and relies on the existing table wrapper scrolling
    pattern used by the rest of Campaign.

## UI Next Source Group Bulk Import

Date: 2026-06-24

## Request Summary

Continue integrating legacy Campaign source-group management into `/ui-next` so operators can import reviewed source
group batches without switching back to the old console.

## Implementation Summary

-   Added a typed `campaignApi.importSourceGroups()` wrapper for `POST /phase1/invite-source-groups/import`.
-   Added an `Import nhóm nguồn` CSV/TSV/JSON paste block to `Chiến dịch -> Nguồn nhóm`.
-   Normalized pasted `source_group_link` values into backend `source_link` values before import.
-   Updated the one-by-one source group form to send `source_link`, while still rendering either `source_link` or legacy
    `source_group_link` in the table.
-   Kept the workflow review-only: the import UI updates source metadata and does not generate candidates, create queue
    actions, approve, run, send messages, or post content.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/workbenches/SourceGroupsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/SourceGroupsWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-source-group-bulk-import-desktop-1440.png`
-   `docs/frontend-qa/ui-next-source-group-bulk-import-tablet-768.png`
-   `docs/frontend-qa/ui-next-source-group-bulk-import-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.importSourceGroups` did not exist.
-   TDD failed first for the workbench because the `Dữ liệu nhóm nguồn CSV/TSV/JSON` import control did not exist.
-   TDD failed first for the manual source form because it posted `source_group_link` instead of backend `source_link`.
-   Focused source group workbench tests passed with 1 file and 5 tests.
-   Campaign feature tests passed with 9 files and 66 tests.
-   Full UI Next tests passed with 29 files and 199 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.
-   `GET http://localhost:3324/ui-next` returned 200, and the live route loaded in browser MCP.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Visual evidence covers the Source Groups import block after a mocked import at 1440x900, 768x1024, and 390x844.
-   Screenshot review confirmed the import textarea, button, success status, review counters, and source table render on
    desktop, tablet, and mobile without visible horizontal overflow.
-   Side-effect safety is covered by route-mocked workbench tests that fail if source import calls invite candidate,
    action queue, or run-next routes.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-source-group-bulk-import-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-source-group-bulk-import-tablet-768.png`
    -   `docs/frontend-qa/ui-next-source-group-bulk-import-mobile-390.png`

## Known Limitations

-   Browser MCP in this session exposed navigation/snapshot/screenshot only, so console and network side-effect assertions
    are recorded through automated tests rather than a live browser route interceptor.
-   The import UI intentionally stores/reviews source groups only. Candidate generation and queue execution remain in the
    existing explicit campaign workflows.

## UI Next Proxy Shortcut

Date: 2026-06-24

## Request Summary

Continue integrating legacy/setup functionality into `/ui-next` by making the shell `Proxy & thiết lập` shortcut open
the actual proxy workflow in Account Operations.

## Implementation Summary

-   The shell proxy shortcut now switches to the `Tài khoản` route.
-   Added a stable `account-proxy-panel` focus target around the `Proxy tài khoản` panel.
-   The shortcut scrolls and focuses the proxy panel after route render.
-   Added a visible focus outline for the proxy target.
-   Added an App shell regression test proving the shortcut opens Account Operations and does not show the old UI link.

## Files Changed

-   `ui-next/src/app/App.test.tsx`
-   `ui-next/src/app/shell/AppShell.tsx`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/shared/ui/Panel.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-proxy-shortcut-desktop-1440.png`
-   `docs/frontend-qa/ui-next-proxy-shortcut-tablet-768.png`
-   `docs/frontend-qa/ui-next-proxy-shortcut-mobile-390.png`

## Validation Status

-   TDD failed first because clicking `Proxy & thiết lập` kept the app on Campaigns.
-   Focused App shell tests passed with 1 file and 6 tests.
-   Focused Account page tests passed with 1 file and 11 tests.
-   Full UI Next tests passed with 29 files and 196 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build:esm` passed.
-   `bun run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against `http://localhost:3324/ui-next`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=proxy-shortcut-2026-06-24-v2`.
-   Clicked `Proxy & thiết lập`, verified active nav changed to `Tài khoản`, the proxy panel was focused, no proxy write
    request was made, no horizontal overflow appeared, and console warnings/errors were zero.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-proxy-shortcut-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-proxy-shortcut-tablet-768.png`
    -   `docs/frontend-qa/ui-next-proxy-shortcut-mobile-390.png`

## Known Limitations

-   The shortcut is navigation-only; applying, removing, adding, or deleting proxies still requires the existing explicit
    buttons in Account Operations.

## UI Next Messages CRM Save

Date: 2026-06-24

## Request Summary

Continue integrating legacy inbox/CRM functionality into `/ui-next` by adding the legacy `Lưu CRM` conversation save
workflow to the Messages screen.

## Implementation Summary

-   Added typed helpers for saving a Phase 1 Zalo conversation event and syncing that saved event to ZaloCRM.
-   Messages workspace now shows an explicit `Lưu CRM` action after a conversation is selected.
-   The action saves the latest thread message, falls back to the conversation latest message, and shows success/error
    state inline.
-   Missing `ZALOCRM_BASE_URL` is treated as a successful local save with a clear "CRM chưa cấu hình" message.
-   Added tests proving no Phase 1/CRM request is sent before the operator clicks `Lưu CRM`.

## Files Changed

-   `ui-next/src/features/messages/messageTypes.ts`
-   `ui-next/src/features/messages/messagesApi.ts`
-   `ui-next/src/features/messages/messagesApi.test.ts`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-messages-crm-save-desktop-1440.png`
-   `docs/frontend-qa/ui-next-messages-crm-save-tablet-768.png`
-   `docs/frontend-qa/ui-next-messages-crm-save-mobile-390.png`

## Validation Status

-   TDD failed first because `saveConversationEvent` was missing and the page had no `Lưu CRM` button.
-   Focused Messages tests passed with 2 files and 27 tests.
-   Full UI Next tests passed with 29 files and 195 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build:esm` passed.
-   `bun run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against `http://localhost:3324/ui-next`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=messages-crm-save-2026-06-24-v2` -> Tin nhắn.
-   Verified all-account/all-status filter, selected a real saved group conversation, confirmed the `Lưu CRM` action is
    visible, checked no horizontal overflow at all required viewports, and found no console warnings/errors.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-messages-crm-save-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-messages-crm-save-tablet-768.png`
    -   `docs/frontend-qa/ui-next-messages-crm-save-mobile-390.png`

## Known Limitations

-   Browser QA did not click `Lưu CRM` against live data to avoid writing a real Phase 1/CRM event; the full click path
    and request bodies are covered by automated tests.

## UI Next Account Readiness Board

Date: 2026-06-24

## Request Summary

Continue integrating legacy Account Manager functionality into `/ui-next` by moving the all-account readiness overview
board into Account Operations.

## Implementation Summary

-   Added typed account overview support for `GET /ui/accounts/manage`.
-   Account Operations now loads a team-level `Account readiness board` when opened.
-   Each card shows account condition, friend/group snapshot counts, Zalo MCP tool count, PayOS MCP tool count, and bot
    runtime state.
-   Added explicit `Làm mới readiness` and `Xem ...` actions.
-   Reused existing panel, badge, button, and account-state patterns with responsive board CSS.

## Files Changed

-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-account-readiness-board-desktop-1440.png`
-   `docs/frontend-qa/ui-next-account-readiness-board-tablet-768.png`
-   `docs/frontend-qa/ui-next-account-readiness-board-mobile-390.png`

## Validation Status

-   TDD failed first because Account Operations had no `Account readiness board` heading.
-   Focused Account test passed with 1 file and 11 tests.
-   Full UI Next tests passed with 29 files and 193 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against `http://localhost:3324/ui-next`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=account-readiness-board-2026-06-24` -> Tài khoản.
-   Verified real overview data for 4 accounts, stable card wrapping, no horizontal overflow, and no console
    warnings/errors.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-readiness-board-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-readiness-board-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-readiness-board-mobile-390.png`

## Known Limitations

-   The board is read-only apart from selecting an account and refreshing. Bot/proxy/QR actions remain in the existing
    dedicated Account Operations panels to preserve confirmation boundaries.

## UI Next Account Friend Removal

Date: 2026-06-24

## Request Summary

Continue integrating legacy account-management functionality into `/ui-next` by moving saved-snapshot friend removal
out of the old account workflow.

## Implementation Summary

-   Added a typed `removeFriend()` account operation for `POST /ui/accounts/manage/:accountId/friends/remove`.
-   Account Operations now shows a guarded `Loại bạn ...` action for each previewed saved friend after snapshot load.
-   Added a second-step confirmation before the destructive POST is sent.
-   Refreshes the preview snapshot from the backend response after removal.
-   Removes the `Mở workflow tài khoản trong UI cũ` link from the Account safe-actions panel.
-   Reused existing card, button, danger, and validation styles; added responsive row rules so friend actions stack on
    mobile.

## Files Changed

-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-account-friend-remove-desktop-1440.png`
-   `docs/frontend-qa/ui-next-account-friend-remove-tablet-768.png`
-   `docs/frontend-qa/ui-next-account-friend-remove-mobile-390.png`

## Validation Status

-   TDD failed first because the loaded snapshot rendered friends but had no `Loại bạn ...` action.
-   Focused Account test passed with 1 file and 10 tests.
-   Full UI Next tests passed with 29 files and 192 tests.
-   `npm --prefix ui-next run build` passed, including UI Next typecheck.
-   `bun run lint` passed.
-   `bun run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against `http://localhost:3324/ui-next`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> Tài khoản.
-   Verified saved snapshot load, visible friend removal actions, second-step confirmation, cancel path, no account
    legacy workflow link, no horizontal overflow, and no console warnings/errors.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-friend-remove-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-friend-remove-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-friend-remove-mobile-390.png`

## Known Limitations

-   Browser QA did not click `Xác nhận loại ...` against live Zalo data; the destructive POST path is covered by the
    mocked automated test.

## UI Next Events ZaloCRM Readiness

Date: 2026-06-24

## Request Summary

Continue integrating legacy listener/CRM functionality into `/ui-next` by replacing the Events Monitor legacy listener
fallback with live ZaloCRM readiness details from the existing backend config route.

## Implementation Summary

-   Added `getZaloCrmConfig()` for `GET /phase1/zalo-crm/config`.
-   Events Monitor now loads CRM readiness when the page opens.
-   Added a `ZaloCRM readiness` card showing base URL status, sync path, mock mode, auth header readiness, and timeout.
-   Added explicit `Refresh CRM readiness`.
-   Removed the `Advanced listener in UI cũ` fallback link from Events Monitor.

## Files Changed

-   `ui-next/src/features/events/eventsApi.ts`
-   `ui-next/src/features/events/eventsApi.test.ts`
-   `ui-next/src/features/events/EventsPage.tsx`
-   `ui-next/src/features/events/EventsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-events-crm-readiness-desktop-1440.png`
-   `docs/frontend-qa/ui-next-events-crm-readiness-tablet-768.png`
-   `docs/frontend-qa/ui-next-events-crm-readiness-mobile-390.png`

## Validation Status

-   TDD failed first because Events Monitor did not render `ZaloCRM readiness`.
-   Focused Events tests passed with 2 files and 10 tests.
-   Full UI Next tests passed with 29 files and 191 tests.
-   `npm --prefix ui-next run typecheck` passed.
-   `npm --prefix ui-next run build` passed.
-   `bun run lint` passed.
-   `bun run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against `http://localhost:3324/ui-next`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=events-crm-readiness-2026-06-24` -> Sự kiện.
-   Verified CRM readiness card, sync path display, refresh action, no `Advanced listener in UI cũ` link, no horizontal
    overflow, mobile key-value stacking, and no console errors or warnings.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-events-crm-readiness-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-events-crm-readiness-tablet-768.png`
    -   `docs/frontend-qa/ui-next-events-crm-readiness-mobile-390.png`

## Known Limitations

-   This slice surfaces readiness only. It does not edit ZaloCRM environment variables or run a real CRM sync during
    browser QA.

## UI Next Tools Write Method Confirmation

Date: 2026-06-24

## Request Summary

Continue integrating legacy API tooling into `/ui-next` by allowing selected write methods to run from API & Tools Hub
only after explicit operator confirmation.

## Implementation Summary

-   Replaced the write-method legacy block with a guarded confirmation flow in API & Tools Hub.
-   Added a labeled `Write confirmation` input and a separate danger action for `Run confirmed write method`.
-   Requires `RUN WRITE METHOD` before enabling the write action.
-   Resets the confirmation when the method, account, or args JSON changes.
-   Reuses the existing API method response, history, and dataset-preview pipeline after confirmed execution.

## Files Changed

-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-write-confirm-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-write-confirm-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-write-confirm-mobile-390.png`

## Validation Status

-   TDD failed first because `sendMessage` still showed the old blocked copy and no confirmed write action existed.
-   Focused Tools test passed with 1 file and 16 tests.
-   Full UI Next tests passed with 29 files and 189 tests.
-   `npm --prefix ui-next run typecheck` passed.
-   `npm --prefix ui-next run build` passed.
-   `bun run lint` passed.
-   `bun run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against `http://localhost:3324/ui-next`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> API/Công cụ -> `sendMessage`.
-   Verified write warning copy, labeled confirmation input, read-only button disabled for write methods, write button
    disabled before confirmation and enabled after `RUN WRITE METHOD`.
-   Verified no horizontal overflow, no visible text clipping/overlap, mobile action buttons full-width, and no console
    errors or warnings.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-write-confirm-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-write-confirm-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-write-confirm-mobile-390.png`

## Known Limitations

-   Browser QA did not click the final write execution button because the running server had live Zalo accounts selected.
    Confirmed execution is covered by the mocked Vitest regression.

## UI Next AI MCP Session Controls

Date: 2026-06-24

## Request Summary

Continue integrating legacy functionality into `/ui-next` by moving MCP session management out of the old Advanced MCP
screen and into AI Operations.

## Implementation Summary

-   Added typed AI API wrappers for Zalo MCP status/connect/disconnect and PayOS MCP status/connect/disconnect.
-   AI Operations now loads Zalo MCP and PayOS MCP readiness separately.
-   Replaced the `Advanced MCP in UI cũ` link with explicit session cards for the selected account's Zalo MCP and global
    PayOS MCP.
-   Connect/disconnect actions refresh MCP readiness and update the page status message after each operation.
-   Standardized AI status metric cards to match the Events/Tools dashboard cards.
-   Added responsive MCP session card behavior so tablet/mobile layouts stack cleanly.

## Files Changed

-   `ui-next/src/features/ai/aiApi.ts`
-   `ui-next/src/features/ai/aiApi.test.ts`
-   `ui-next/src/features/ai/aiTypes.ts`
-   `ui-next/src/features/ai/AiPage.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-ai-mcp-desktop-1440.png`
-   `docs/frontend-qa/ui-next-ai-mcp-tablet-768.png`
-   `docs/frontend-qa/ui-next-ai-mcp-mobile-390.png`

## Validation Status

-   TDD failed first because the AI API MCP methods and AI page MCP controls did not exist.
-   Focused AI tests passed with 2 files and 13 tests.
-   Full UI Next tests passed with 29 files and 189 tests.
-   `npm --prefix ui-next run build` passed during implementation and after responsive fixes.
-   `bun run lint` passed.
-   `bun run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against `http://localhost:3324/ui-next` with mocked MCP routes,
    no horizontal page overflow, and no console warnings/errors.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=ai-mcp-final2-*` -> AI Operations.
-   Verified no `Advanced MCP in UI cũ` link, Zalo MCP connect/disconnect for `bot1`, PayOS MCP connect/disconnect,
    refreshed tool counts, styled AI metric cards, and stacked MCP cards on tablet/mobile.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-ai-mcp-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-ai-mcp-tablet-768.png`
    -   `docs/frontend-qa/ui-next-ai-mcp-mobile-390.png`

## Known Limitations

-   Browser QA used mocked MCP endpoints to avoid launching real Zalo/PayOS MCP sessions.
-   PayOS status endpoint can attempt backend bootstrap when configured; this slice exposes the controls but does not
    change backend MCP lifecycle behavior.

## UI Next New Account QR Login

Date: 2026-06-24

## Request Summary

Continue integrating missing account functionality into `/ui-next` by allowing operators to add the first/new account
with QR login directly in the new Account Operations hub.

## Implementation Summary

-   Added `buildNewAccountQrLoginUrl()` for `/accounts/login/qr` with optional proxy query support.
-   Extended `AccountQrPanel` with `login` and `relogin` modes while preserving confirm-before-stream behavior.
-   Added a new-account QR login panel above the account list, including saved proxy selection.
-   Refreshes the account list after a successful QR login and selects the returned account ID when available.
-   Updated empty-account shell copy to point operators to the new QR login panel instead of `/ui` legacy login.

## Files Changed

-   `ui-next/src/app/App.test.tsx`
-   `ui-next/src/app/shell/AppShell.tsx`
-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.test.ts`
-   `ui-next/src/features/accounts/AccountQrPanel.tsx`
-   `ui-next/src/features/accounts/AccountQrPanel.test.tsx`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-account-qr-login-desktop-1440.png`
-   `docs/frontend-qa/ui-next-account-qr-login-tablet-768.png`
-   `docs/frontend-qa/ui-next-account-qr-login-mobile-390.png`

## Validation Status

-   TDD failed first because the new QR URL builder, login-mode panel, Accounts page panel, and empty-account copy did
    not exist.
-   Focused account/app tests passed with 4 files and 25 tests.
-   Full UI Next tests passed with 29 files and 187 tests.
-   `npm --prefix ui-next run build` passed.
-   `bun run lint` passed.
-   `bun run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against a temporary server on
    `http://localhost:3340/ui-next` with no horizontal page overflow.

## Browser QA Evidence

-   Route checked: `http://localhost:3340/ui-next?qa=account-qr-login-*` -> Account Operations.
-   Verified saved proxy selection, confirm gate, EventSource URL
    `/accounts/login/qr?proxyUrl=http%3A%2F%2Fproxy.qa%3A8080`, QR image render, success message, and updated
    empty-account guidance.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-qr-login-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-qr-login-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-qr-login-mobile-390.png`

## Known Limitations

-   Browser QA uses a mocked EventSource and does not scan a real Zalo QR code.
-   The legacy account workflow link remains available for advanced account operations that are still outside this slice.

## UI Next Queue Action Edit

Date: 2026-06-24

## Request Summary

Continue integrating the old/new UI workflow by letting Marketing edit queued actions in `/ui-next` before approve or
run.

## Implementation Summary

-   Added `PATCH /phase1/action-queue/:actionId` for `queued` and `approved` actions only.
-   Restricted edits to account, campaign, template, target, and JSON payload fields; unsupported fields such as `status`
    return 400.
-   Recomputed `content_hash` after edits while preserving action type, status, timestamps, and approval/run flow.
-   Added `campaignApi.updateAction()` and the `ActionQueueUpdateRequest` type.
-   Added an inline QueueWorkbench edit panel with labeled fields, JSON payload validation, and row refresh after save.
-   Kept the operation review-only: saving an edit does not approve, run, send, invite, or post.

## Files Changed

-   `server/src/routes/zalo-phase1.ts`
-   `scripts/check-action-queue-routes.ts`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-queue-action-edit-desktop-1440.png`
-   `docs/frontend-qa/ui-next-queue-action-edit-tablet-768.png`
-   `docs/frontend-qa/ui-next-queue-action-edit-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.updateAction`, `PATCH /phase1/action-queue/:id`, and the QueueWorkbench edit
    controls did not exist.
-   Focused campaign tests passed with 2 files and 20 tests.
-   `node --experimental-strip-types scripts/check-action-queue-routes.ts` passed and covered create, queued edit,
    approved edit, unsupported `status` edit 400, and missing action 404.
-   `npm --prefix ui-next run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against a temporary server on
    `http://localhost:3339/ui-next` with no horizontal page overflow and no console warnings/errors.

## Browser QA Evidence

-   Route checked: `http://localhost:3339/ui-next?qa=queue-action-edit-final-*` -> Campaign -> Hàng đợi/Kiểm lỗi.
-   Verified seeded queued action load, edit panel open, account/campaign/template/target/payload edit, save, live API
    persistence, unchanged `queued` status, and no approve/run call in the UI workflow.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-action-edit-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-action-edit-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-action-edit-mobile-390.png`

## Known Limitations

-   Reviewers can now correct individual queued/approved actions before execution.
-   Bulk editing, action-type-specific form helpers, and retry/requeue flows remain out of scope for this slice.

## UI Next Content Library Edit

Date: 2026-06-24

## Request Summary

Continue integrating the old/new UI workflow by letting Marketing edit saved generated post content and its date/time
inside `/ui-next` before queueing a real group post.

## Implementation Summary

-   Added `PATCH /content-review/library/:id` to update saved content review items while preserving source excerpt,
    source row, content id, and original `saved_at`.
-   Added validation for missing items, empty request bodies, and empty required fields such as generated content.
-   Added `campaignApi.updateContentReviewItem()` and the `ContentReviewLibraryUpdate` type.
-   Added an inline saved-content edit form in Campaign -> Đăng bài with fields for date, time, group, link, audience
    note, generated content, and review note.
-   Kept the operation review-only: saving a library edit does not create, approve, run, or post queue actions.

## Files Changed

-   `server/src/routes/content-review.ts`
-   `scripts/check-content-review-routes.ts`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-content-library-edit-desktop-1440.png`
-   `docs/frontend-qa/ui-next-content-library-edit-tablet-768.png`
-   `docs/frontend-qa/ui-next-content-library-edit-mobile-390.png`

## Validation Status

-   TDD failed first because `campaignApi.updateContentReviewItem`, `PATCH /content-review/library/:id`, and the saved
    content edit controls did not exist.
-   Focused campaign tests passed with 2 files and 30 tests.
-   `node --experimental-strip-types scripts/check-content-review-routes.ts` passed and covered finalize, library update,
    empty generated content 400, missing content 404, and library listing.
-   `npm --prefix ui-next run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against a temporary server on
    `http://localhost:3338/ui-next` with no horizontal page overflow and no console warnings/errors.

## Browser QA Evidence

-   Route checked: `http://localhost:3338/ui-next?qa=content-library-edit-*` -> Campaign -> `Đăng bài`.
-   Verified saved content library load, edit form open, date/time/group/link/audience/content/note edit, save, live API
    persistence, and refreshed schedule row.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-content-library-edit-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-content-library-edit-tablet-768.png`
    -   `docs/frontend-qa/ui-next-content-library-edit-mobile-390.png`

## Known Limitations

-   Marketing can now correct saved generated posts before queueing them.
-   Bulk editing, per-item approval status labels, and calendar-style drag scheduling remain out of scope for this slice.

## UI Next Tools Shared Dataset Column Management

Date: 2026-06-24

## Request Summary

Continue the shared Tools dataset review workspace by letting `/ui-next` rename, add, and remove shared dataset columns
before Marketing saves the server-backed review copy.

## Implementation Summary

-   Extended `PATCH /ui/tools/datasets/:id` to accept validated `columns` updates with the saved row set.
-   Added `toolsApi.updateSharedDatasetStructure()` for column-and-row saves.
-   Added labeled column draft controls in the shared review table for rename, add, and remove actions.
-   Preserved draft row values when renaming columns through the UI and normalized column names before persistence.
-   Kept persistence explicit through `Save shared rows`; column edits do not create queue actions, sends, invites, or
    posts.

## Files Changed

-   `server/src/routes/tool-datasets.ts`
-   `scripts/check-ui-tool-datasets-routes.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-column-manage-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-column-manage-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-column-manage-mobile-390.png`

## Validation Status

-   TDD failed first because `toolsApi.updateSharedDatasetStructure`, shared column labels, and route column persistence
    did not exist.
-   Focused Tools tests passed with 2 files and 25 tests.
-   `node --experimental-strip-types scripts/check-ui-tool-datasets-routes.ts` passed and covered column updates,
    invalid empty columns 400, row edit, row count changes, rename, delete, missing-id delete 404, and invalid publish
    payload 400.
-   `npm --prefix ui-next run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against a temporary live server on
    `http://localhost:3337/ui-next` with no horizontal page overflow and no console warnings/errors.

## Browser QA Evidence

-   Route checked: `http://localhost:3337/ui-next?qa=shared-dataset-column-manage-*` -> `API/Công cụ`.
-   Verified shared dataset refresh, column rename, column remove, column add, cell editing in the new column, save, and
    live route persistence.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-column-manage-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-column-manage-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-column-manage-mobile-390.png`

## Known Limitations

-   The shared review workspace can now edit existing values, add/remove rows, rename/add/remove columns, rename
    datasets, delete datasets, and export CSV.
-   Approving, scheduling, or posting content from this workspace remains out of scope for this slice.

Date: 2026-06-23

## UI Next Tools Shared Dataset Row Management

Date: 2026-06-24

## Request Summary

Continue the shared Tools dataset review workspace by letting `/ui-next` add missed rows and remove stale rows before
Marketing saves the shared review copy.

## Implementation Summary

-   Added `Add shared row` to append a blank draft row using the active shared dataset columns.
-   Added per-row `Remove shared row N` controls in the editable shared dataset table.
-   Kept persistence explicit through the existing `Save shared rows` action and `PATCH /ui/tools/datasets/:id`.
-   Prevented removing the final row so the UI respects backend non-empty rows validation.
-   Made the row action column sticky and wider so delete controls remain visible in the mobile table.
-   Extended the route smoke to verify increasing and decreasing shared row counts persists.

## Files Changed

-   `scripts/check-ui-tool-datasets-routes.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-row-manage-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-row-manage-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-row-manage-mobile-390.png`

## Validation Status

-   TDD failed first because `Remove shared row 1` and `Add shared row` did not exist in the shared review table.
-   Focused Tools tests passed with 2 files and 23 tests.
-   `node --experimental-strip-types scripts/check-ui-tool-datasets-routes.ts` passed and covered row edit, row count
    increase, row count decrease, empty rows 400, rename, delete, missing-id delete 404, and invalid publish payload 400.
-   `npm --prefix ui-next run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against a temporary live server on
    `http://localhost:3336/ui-next` with no horizontal page overflow, no console warnings/errors, and sticky remove
    buttons visible in the viewport.

## Browser QA Evidence

-   Route checked: `http://localhost:3336/ui-next?qa=shared-dataset-row-manage-sticky-*` -> `API/Công cụ`.
-   Verified shared dataset refresh, row remove, row add, cell editing on the new row, save, live route persistence, and
    mobile sticky action visibility.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-row-manage-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-row-manage-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-row-manage-mobile-390.png`

## Known Limitations

-   The shared review workspace can now edit existing values, add/remove rows, rename datasets, delete datasets, and
    export CSV.
-   Editing columns and approving or posting content from this workspace remain out of scope for this slice.

## UI Next Tools Shared Dataset Row Edit

Date: 2026-06-24

## Request Summary

Continue the shared Tools dataset handoff by letting `/ui-next` edit existing row/cell values in published shared
datasets so Marketing can correct review data before using it for real scheduling or posting.

## Implementation Summary

-   Extended `PATCH /ui/tools/datasets/:id` to accept non-empty `rows` updates in addition to title updates.
-   Preserved the original dataset columns when saving row edits and added `updatedAt` on row changes.
-   Added `toolsApi.updateSharedDatasetRows()`.
-   Added labeled editable cell inputs in the active shared dataset preview and a disabled-until-dirty `Save shared rows`
    action.
-   Added stable input styling inside the shared dataset table so desktop, tablet, and mobile layouts stay contained.

## Files Changed

-   `server/src/routes/tool-datasets.ts`
-   `scripts/check-ui-tool-datasets-routes.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-row-edit-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-row-edit-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-row-edit-mobile-390.png`

## Validation Status

-   TDD failed first because row PATCH, `toolsApi.updateSharedDatasetRows`, and the editable shared table UI did not yet
    exist.
-   Focused Tools tests passed with 2 files and 22 tests.
-   `node --experimental-strip-types scripts/check-ui-tool-datasets-routes.ts` passed and covered publish, rename,
    persisted row edits, empty rows 400, delete, missing-id delete 404, and invalid payload 400.
-   `npm --prefix ui-next run build` passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 against a temporary live server on
    `http://localhost:3335/ui-next` with no horizontal page overflow and no console warnings/errors.
-   Live dataset route confirmed the edited row persisted with `firstRowName: Lead Mobile 45044`.

## Browser QA Evidence

-   Route checked: `http://localhost:3335/ui-next?qa=shared-dataset-row-edit-*` -> `API/Công cụ`.
-   Verified shared dataset refresh, editable cell labels, disabled save before changes, enabled save after typing, success
    message, persisted edited value, and responsive containment.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-row-edit-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-row-edit-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-row-edit-mobile-390.png`

## Known Limitations

-   The shared review workspace can now edit existing cell values, rename datasets, delete datasets, and export CSV.
-   Adding/removing rows, editing columns, and approving or posting content from this workspace remain out of scope for
    this slice.

## UI Next Tools Shared Dataset Rename

Date: 2026-06-24

## Request Summary

Continue the shared Tools dataset handoff by letting `/ui-next` rename published datasets in the server-backed review
workspace so Marketing can label review batches clearly.

## Implementation Summary

-   Added `PATCH /ui/tools/datasets/:id` for title-only shared dataset updates.
-   Added validation for empty titles and missing dataset ids.
-   Added `updatedAt` metadata for renamed shared datasets while preserving rows, columns, account metadata, and
    `publishedAt`.
-   Added `toolsApi.renameSharedDataset()`.
-   Added a labeled `Shared dataset title` input and `Rename shared dataset` action to the active shared dataset preview.
-   Added responsive styling so the title input and rename button wrap cleanly on mobile.

## Files Changed

-   `server/src/routes/tool-datasets.ts`
-   `scripts/check-ui-tool-datasets-routes.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-rename-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-rename-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-rename-mobile-390.png`

## Validation Status

-   TDD failed first because `PATCH /ui/tools/datasets/:id`, `toolsApi.renameSharedDataset`, and the UI title input/action
    did not exist.
-   Focused Tools tests passed with 2 files and 20 tests.
-   Full `ui-next` tests passed with 29 files and 174 tests.
-   `node --experimental-strip-types scripts/check-ui-tool-datasets-routes.ts` passed and covered publish, rename,
    persisted renamed title, empty-title 400, delete, missing-id delete 404, and invalid payload 400.
-   `npm --prefix ui-next run build` passed after fixing the mock type to include optional `updatedAt`.
-   `bun run lint` passed.
-   `bun run build` passed and regenerated `src/apis.ts`/`dist`.
-   The route check and lint were rerun after the root build and passed.
-   Temporary live server check on `http://127.0.0.1:3335/ui/tools/datasets` published a record, renamed it, and confirmed
    `ListedTitle: Phone Leads Route Renamed`.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 with no horizontal page overflow and no console warnings/errors.

## Browser QA Evidence

-   Route checked on a temporary server: `http://127.0.0.1:3335/ui-next?qa=shared-dataset-rename-*` -> `API/Công cụ`.
-   The current Playwright browser context still had a stale page-level fetch mock for `/ui/tools/datasets`, so visual QA
    used a page-local mock with the same list and patch response contract while the live PATCH route was verified
    separately by shell.
-   Verified shared dataset refresh, title input, disabled rename before title change, enabled rename after typing, success
    message, updated title in list/preview, and responsive wrapping.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-rename-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-rename-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-rename-mobile-390.png`

## Known Limitations

-   Shared dataset metadata can now be renamed, but row/cell editing is still intentionally out of scope for this review
    workspace.

## UI Next Tools Shared Dataset Delete

Date: 2026-06-24

## Request Summary

Continue the shared Tools dataset handoff by letting `/ui-next` remove stale published datasets from the server-backed
review workspace after Marketing has checked them.

## Implementation Summary

-   Added `DELETE /ui/tools/datasets/:id`, including a 404 response when the dataset id is not found.
-   Added `toolsApi.deleteSharedDataset()` for the shared dataset delete endpoint.
-   Added a `Delete shared dataset` danger action in `Shared review datasets`.
-   Updated UI state so the deleted shared record disappears immediately and the panel returns to the empty state when the
    last shared dataset is removed.
-   Kept the workflow review-maintenance only. It does not approve, run, send, invite, post, or create queue actions.

## Files Changed

-   `server/src/routes/tool-datasets.ts`
-   `scripts/check-ui-tool-datasets-routes.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-delete-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-delete-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-delete-mobile-390.png`

## Validation Status

-   TDD failed first because `DELETE /ui/tools/datasets/:id`, `toolsApi.deleteSharedDataset`, and the UI delete button did
    not exist.
-   Focused Tools tests passed with 2 files and 18 tests.
-   Full `ui-next` tests passed with 29 files and 172 tests.
-   `node --experimental-strip-types scripts/check-ui-tool-datasets-routes.ts` passed and covered publish, list, delete,
    empty list after delete, missing-id 404, and invalid payload 400.
-   `npm --prefix ui-next run build` passed after the implementation.
-   `bun run lint` passed.
-   `bun run build` passed and regenerated `src/apis.ts`/`dist`.
-   The route check and lint were rerun after the root build and passed.
-   Temporary live server check on `http://127.0.0.1:3335/ui/tools/datasets` deleted the seeded record and returned count
    `Before: 1`, `After: 0`.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 with no horizontal page overflow and no console warnings/errors.

## Browser QA Evidence

-   Route checked on a temporary server: `http://127.0.0.1:3335/ui-next?qa=shared-dataset-delete-*` -> `API/Công cụ`.
-   The current Playwright browser context had a stale page-level fetch mock for `/ui/tools/datasets`, so visual QA used a
    page-local mock with the same `{ ok: true, data }` and delete response contract while the live route was verified
    separately by shell.
-   Verified shared dataset refresh, selected dataset preview, `Delete shared dataset`, success message, empty state after
    deleting the last record, and responsive action wrapping.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-delete-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-delete-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-delete-mobile-390.png`

## Known Limitations

-   Shared datasets can now be listed, previewed, downloaded, published, and deleted. Server-side edit/rename remains a
    follow-up parity item.

## UI Next Tools Shared Dataset Review

Date: 2026-06-24

## Request Summary

Continue the shared dataset handoff by letting `/ui-next` load, inspect, and export datasets already published to the
server-backed Tools review workspace.

## Implementation Summary

-   Added `toolsApi.sharedDatasets()` for `GET /ui/tools/datasets`.
-   Added a `Shared review datasets` panel in Tools with explicit refresh, server dataset list, selected dataset preview,
    and CSV download.
-   Updated Vite dev proxy so `/ui/tools/*` routes work when running `npm --prefix ui-next run dev`.
-   Added a runtime guard so non-array shared dataset payloads render an empty state instead of crashing the Tools module.
-   Kept the surface review-only. It does not approve, run, send, invite, post, create queue actions, or delete shared
    server records.

## Files Changed

-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/test/viteConfig.test.ts`
-   `ui-next/vite.config.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-shared-datasets-review-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-shared-datasets-review-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-shared-datasets-review-mobile-390.png`

## Validation Status

-   TDD failed first because `toolsApi.sharedDatasets`, `Refresh shared datasets`, and `/ui/tools` Vite proxy did not
    exist.
-   Added and failed a crash-guard test with `TypeError: sharedDatasets.find is not a function`, then normalized non-array
    responses and passed it.
-   Focused Tools/config tests passed with 3 files and 17 tests.
-   Full `ui-next` tests passed with 29 files and 170 tests.
-   `npm --prefix ui-next run build` passed after the final guard change.
-   Server QA route `GET http://localhost:3335/ui/tools/datasets` returned `{ ok: true, data: [...] }`.
-   Browser QA passed on the production bundle at 1440x900, 768x1024, and 390x844 with no horizontal page overflow and no
    console warnings/errors.

## Browser QA Evidence

-   Route checked on a temporary server: `http://localhost:3335/ui-next?qa=shared-datasets-*` -> `API/Công cụ`.
-   Verified malformed shared dataset response guard, valid shared dataset refresh, active list row, preview table,
    download action visibility, and internal table scroll on mobile.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-shared-datasets-review-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-shared-datasets-review-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-shared-datasets-review-mobile-390.png`

## Known Limitations

-   Shared datasets can be listed, previewed, and downloaded, but there is no server-side delete/edit flow yet.

## UI Next Tools Shared Dataset Publish

Date: 2026-06-24

## Request Summary

Continue moving legacy Data workflow capability into `/ui-next` by letting an operator publish a selected local Tools
dataset to a shared server-backed review workspace for team handoff.

## Implementation Summary

-   Added `POST /ui/tools/datasets` and `GET /ui/tools/datasets`.
-   Persisted shared Tools datasets in `DATA_DIR/ui-tool-datasets.json`, separate from the main store schema.
-   Added `Publish shared dataset` to the Local datasets panel when a dataset is selected.
-   Reused the existing local dataset shape, table extraction, and row/column limits.
-   Kept the action review-only. Publishing a dataset does not approve, run, send, invite, or post anything.

## Files Changed

-   `server/src/app.ts`
-   `server/src/routes/tool-datasets.ts`
-   `scripts/check-ui-tool-datasets-routes.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-publish-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-publish-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-shared-dataset-publish-mobile-390.png`

## Validation Status

-   TDD checks failed first because `toolsApi.publishDataset`, `Publish shared dataset`, and `/ui/tools/datasets` did not
    exist, then passed after implementation.
-   Focused Tools tests passed with 2 files and 13 tests.
-   Full `ui-next` tests passed with 28 files and 166 tests.
-   UI Next build/typecheck passed.
-   `node --experimental-strip-types scripts/check-ui-tool-datasets-routes.ts` passed; Node printed its existing
    experimental SQLite warning while importing the app.
-   `bun run vercel:build-server`, `bun run build`, and `bun run lint` passed when run sequentially. A parallel lint/build
    attempt failed earlier because `bun run build` deletes `dist`; the sequential rerun is the authoritative result.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 with no horizontal page overflow and no console warnings/errors.

## Browser QA Evidence

-   Route checked on a temporary current-code server: `http://localhost:3335/ui-next?qa=tools-shared-dataset-publish-*`
    -> `API/Công cụ`.
-   Seeded one local dataset, clicked `Publish shared dataset`, and verified `GET /ui/tools/datasets` returned the
    persisted shared dataset with phone `0901000001`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-publish-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-publish-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-shared-dataset-publish-mobile-390.png`

## Known Limitations

-   UI Next can publish shared datasets but does not yet list/open shared datasets from the server. That is the next
    parity step for team review.

## UI Next Tools Phase 1 Quick Loaders

Date: 2026-06-24

## Request Summary

Continue integrating the legacy Data workspace into `/ui-next` by adding the remaining Phase 1 quick dataset loaders
beside the action queue loader.

## Implementation Summary

-   Added `Khách SĐT`, `Nhóm ứng viên`, `Thành viên nhóm`, and `Sự kiện hội thoại` loaders to the Tools Local datasets
    panel.
-   Reused the same read-only `GET /phase1/*` dataset API wrapper and local dataset workspace introduced for action
    queue.
-   The Phase 1 loader set now covers the legacy `/ui` Data quick loaders: phone leads, group candidates, group members,
    action queue, and conversation events.
-   Kept the change review-only. The loaders do not create, approve, run, send, or post anything.

## Files Changed

-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-phase1-all-datasets-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-phase1-all-datasets-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-phase1-all-datasets-mobile-390.png`

## Validation Status

-   TDD check failed first because `Load Phase 1 phone leads dataset` did not exist, then passed after implementation.
-   Focused Tools tests passed with 1 file and 8 tests.
-   Full `ui-next` tests passed with 28 files and 164 tests.
-   UI Next build/typecheck passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 with no horizontal page overflow.
-   Browser console capture returned `0` warnings/errors during the five-loader workflow.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=tools-phase1-all-datasets-*` -> `API/Công cụ`.
-   Runtime mock returned one row for each Phase 1 dataset endpoint because the existing Playwright context already had
    prior QA fetch mocks installed.
-   Verified five loader buttons, success message for `Sự kiện hội thoại`, five saved local datasets, representative
    dataset values in `zca_ui_next_tools_datasets_v1`, responsive button wrapping, and table preview scroll behavior.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-phase1-all-datasets-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-phase1-all-datasets-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-phase1-all-datasets-mobile-390.png`

## Known Limitations

-   The quick loaders are still browser-local datasets. Shared/backend dataset storage remains a separate parity item.

## UI Next Tools Phase 1 Dataset Loader

Date: 2026-06-24

## Request Summary

Continue integrating legacy Data workspace functionality into `/ui-next` by adding a read-only loader for Phase 1
action queue data so Marketing can review queued actions from the Tools dataset workspace.

## Implementation Summary

-   Added a Phase 1 dataset loader section to the Local datasets panel.
-   Added `Hàng đợi thao tác`, backed by `GET /phase1/action-queue`.
-   Reused the existing dataset normalization, localStorage persistence, preview table, CSV download, and delete flow.
-   Kept the new loader read-only and client-side; it does not create, approve, or run queue actions.
-   Adjusted the saved probe dataset title so row counts are not duplicated in the dataset list.

## Files Changed

-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-phase1-action-queue-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-phase1-action-queue-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-phase1-action-queue-mobile-390.png`

## Validation Status

-   TDD check failed first because `Load Phase 1 action queue dataset` did not exist, then passed after implementation.
-   Focused Tools tests passed with 1 file and 7 tests.
-   Full `ui-next` tests passed with 28 files and 163 tests.
-   UI Next build/typecheck passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 with no horizontal page overflow.
-   Browser console capture returned `0` warnings/errors during the Tools action queue loader workflow.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=tools-phase1-action-queue-*` -> `API/Công cụ`.
-   Runtime mock returned one action queue row for `GET /phase1/action-queue` because the existing Playwright context had
    a prior fetch mock installed.
-   Verified loader success message, `Hàng đợi thao tác` dataset row, `action_id` table column, `act_browser_qa_1` cell,
    and `zca_ui_next_tools_datasets_v1` persistence.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-phase1-action-queue-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-phase1-action-queue-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-phase1-action-queue-mobile-390.png`

## Known Limitations

-   This slice only adds the Phase 1 action queue loader. Legacy quick loaders for phone leads, group candidates, group
    members, and conversation events remain follow-up parity work.

## UI Next Tools Dataset Delete

Date: 2026-06-24

## Request Summary

Continue integrating the legacy Data workspace into `/ui-next` by letting operators remove stale local datasets without
clearing browser storage manually.

## Implementation Summary

-   Added `Delete selected dataset` to the Local datasets panel.
-   Deleting removes only the active dataset from `zca_ui_next_tools_datasets_v1`.
-   After deleting the last dataset, the panel returns to the empty state and hides CSV download.
-   Reused the existing destructive button variant and local dataset persistence helpers.

## Files Changed

-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-dataset-delete-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-dataset-delete-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-dataset-delete-mobile-390.png`

## Validation Status

-   TDD check failed first because `Delete selected dataset` did not exist, then passed after implementation.
-   Focused Tools tests passed with 1 file and 6 tests.
-   Full `ui-next` tests passed with 28 files and 162 tests.
-   UI-next build/typecheck passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 with no horizontal overflow.
-   Browser QA verified delete button visibility, dataset empty state after deletion, localStorage value `[]`, hidden CSV
    download button, and `0` console/page errors.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=tools-dataset-delete-*` -> `API/Công cụ`.
-   Runtime mock intercepted `GET /accounts`, `GET /openapi.json`, `GET /method-status`, `GET /ui/mcp/status`, and
    `POST /api/bot-ai/getAllGroups`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-dataset-delete-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-dataset-delete-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-dataset-delete-mobile-390.png`

## Known Limitations

-   Dataset deletion is still browser-local. Shared/backend dataset persistence remains a separate legacy parity item.

## UI Next Tools Local Datasets

Date: 2026-06-24

## Request Summary

Continue integrating legacy `/ui` functionality into `/ui-next` by letting operators save read-only API probe results as
local datasets for Marketing review/export.

## Implementation Summary

-   Added table extraction for array/object probe responses in Tools.
-   Added `Save response as dataset` after successful read-only probes.
-   Persisted local datasets under `zca_ui_next_tools_datasets_v1`.
-   Added a Local datasets panel with saved dataset list, row/column preview, and CSV download.
-   Added local-calendar CSV filename formatting so Vietnam early-morning saves do not download with the previous UTC
    date.
-   Adjusted the Tools tablet breakpoint so dataset previews do not become cramped at 768px.

## Files Changed

-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-datasets-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-datasets-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-datasets-mobile-390.png`

## Validation Status

-   TDD check failed first because the Tools UI did not expose probe rows or dataset saving, then passed after
    implementation.
-   Timezone regression test failed first because CSV naming used the UTC ISO date, then passed after adding local-date
    formatting.
-   Focused Tools tests passed with 1 file and 6 tests.
-   Full `ui-next` tests passed with 28 files and 162 tests.
-   UI-next build/typecheck passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844 with no horizontal overflow.
-   Browser console/page-error capture returned `0` warnings/errors during the mocked Tools dataset workflow.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=tools-datasets-*` -> `API/Công cụ`.
-   Runtime mock intercepted `GET /accounts`, `GET /openapi.json`, `GET /method-status`, `GET /ui/mcp/status`, and
    `POST /api/bot-ai/getAllGroups`.
-   Verified dataset rows: `Group 1`, `Group 2`, `group_name`.
-   Verified localStorage contained `Group 2`.
-   Verified CSV download filename: `getAllGroups-2026-06-24.csv`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-datasets-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-datasets-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-datasets-mobile-390.png`

## Known Limitations

-   This slice saves generic tabular read-only probe responses locally in the browser. It does not yet replace the full
    legacy Data module's richer dataset detection, MCP-origin labeling, or backend/shared dataset persistence.

## UI Next AI Chat History

Date: 2026-06-24

## Request Summary

Continue integrating legacy AI chat ergonomics into `/ui-next` by preserving Chat smoke messages per selected account
and adding a clear action.

## Implementation Summary

-   Added localStorage persistence for UI Next AI chat messages under `zca-ui-next-ai-chat-v1`.
-   Scoped stored chat messages by selected `accountId`.
-   Restored stored messages when the selected account becomes available.
-   Added `Clear chat` to remove chat messages, tool events, and the account's stored history.
-   Kept storage client-side only; no backend chat history route was added.

## Files Changed

-   `ui-next/src/features/ai/AiPage.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-ai-chat-history-desktop-1440.png`
-   `docs/frontend-qa/ui-next-ai-chat-history-tablet-768.png`
-   `docs/frontend-qa/ui-next-ai-chat-history-mobile-390.png`

## Validation Status

-   TDD check failed first because chat history was not stored, then passed after implementation.
-   Focused AI page tests passed with 1 file and 7 tests.
-   Full `ui-next` tests passed with 28 files and 160 tests.
-   UI-next build/typecheck passed.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified mocked chat answer persisted to localStorage, restored after route remount, and was removed by
    `Clear chat`, with no horizontal overflow, no clipped buttons, and console warnings/errors at `0`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=ai-chat-history-*` -> `AI`.
-   Runtime mock intercepted `GET /ui/llm/config`, `GET /ui/llm/usage?limit=50`, `GET /ui/mcp/status`, and `POST
/ui/chat`.
-   Verified answer: `Persisted answer`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-ai-chat-history-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-ai-chat-history-tablet-768.png`
    -   `docs/frontend-qa/ui-next-ai-chat-history-mobile-390.png`

## Known Limitations

-   This is a lightweight per-account smoke-chat history, not the full legacy multi-session chat history panel.

## UI Next AI Chat Tool Events

Date: 2026-06-24

## Request Summary

Continue integrating legacy AI chat diagnostics into `/ui-next` by showing tool call and tool result events returned by
`/ui/chat`.

## Implementation Summary

-   Added a `Tool events` timeline to Chat smoke.
-   Captured `tool_call`, `tool_result`, and `error` events from the existing streamed chat response.
-   Rendered event type, tool name, JSON payload/result, and duration.
-   Cleared stale tool events before each new chat send.
-   Kept the change display-only; no direct tool execution UI was added.

## Files Changed

-   `ui-next/src/features/ai/AiPage.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-ai-tool-events-desktop-1440.png`
-   `docs/frontend-qa/ui-next-ai-tool-events-tablet-768.png`
-   `docs/frontend-qa/ui-next-ai-tool-events-mobile-390.png`

## Validation Status

-   TDD check failed first because `Tool events` was not rendered, then passed after implementation.
-   Focused AI page tests passed with 1 file and 6 tests.
-   Full `ui-next` tests passed with 28 files and 159 tests.
-   UI-next build/typecheck passed after fixing the missing `AiChatEvent` type import.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified mocked `tool_call` and `tool_result` stream events rendered `sendMessage`, `group-1`, `ok`, and
    `33ms`, with no horizontal overflow, no clipped buttons, and console warnings/errors at `0`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=ai-tool-events-*` -> `AI`.
-   Runtime mock intercepted `GET /ui/llm/config`, `GET /ui/llm/usage?limit=50`, `GET /ui/mcp/status`, and `POST
/ui/chat`.
-   Verified message: `Da gui tin nhan.`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-ai-tool-events-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-ai-tool-events-tablet-768.png`
    -   `docs/frontend-qa/ui-next-ai-tool-events-mobile-390.png`

## Known Limitations

-   The timeline shows events from the current chat run only; persistent multi-session chat history remains a separate
    legacy parity item.

## UI Next AI OpenRouter Advanced Config

Date: 2026-06-24

## Request Summary

Continue integrating legacy AI operations into `/ui-next` by exposing OpenRouter advanced routing settings in AI
Operations.

## Implementation Summary

-   Added Provider config controls for HTTP Referer, App title, OpenRouter order, OpenRouter only, fallback, data
    collection, require parameters, and ZDR.
-   Loaded existing advanced config from `GET /ui/llm/config`.
-   Saved advanced config through the existing `PUT /ui/llm/config` path.
-   Parsed comma-separated provider lists into arrays and preserved explicit boolean routing flags.
-   Kept browser QA writes mocked so the real LLM config was not changed.

## Files Changed

-   `ui-next/src/features/ai/AiPage.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-ai-openrouter-advanced-desktop-1440.png`
-   `docs/frontend-qa/ui-next-ai-openrouter-advanced-tablet-768.png`
-   `docs/frontend-qa/ui-next-ai-openrouter-advanced-mobile-390.png`

## Validation Status

-   TDD check failed first because advanced OpenRouter labels were missing, then passed after implementation.
-   Focused AI page tests passed with 1 file and 5 tests.
-   Full `ui-next` tests passed with 28 files and 158 tests.
-   UI-next build/typecheck passed.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified the saved payload contained `referer`, `appTitle`, `openRouter.order`, `openRouter.only`,
    `allowFallbacks`, `dataCollection`, `requireParameters`, and `zdr`, with no horizontal overflow, no clipped buttons,
    and console warnings/errors at `0`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=openrouter-advanced-*` -> `AI`.
-   Runtime mock intercepted `GET/PUT /ui/llm/config`, `GET /ui/llm/usage?limit=50`, and `GET /ui/mcp/status`.
-   Verified saved values: `https://mkt.example`, `Marketing Bot`, `openai, anthropic`, `allow`, `requireParameters:
true`, `zdr: false`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-ai-openrouter-advanced-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-ai-openrouter-advanced-tablet-768.png`
    -   `docs/frontend-qa/ui-next-ai-openrouter-advanced-mobile-390.png`

## Known Limitations

-   The backend preserves stored `referer` and `appTitle` when blank strings are submitted, matching legacy behavior.

## UI Next AI OpenRouter Key Usage

Date: 2026-06-24

## Request Summary

Continue integrating legacy AI operations into `/ui-next` by exposing the existing OpenRouter key usage check from the
AI Operations usage panel.

## Implementation Summary

-   Added `aiApi.openRouterKeyUsage()` for `GET /ui/llm/openrouter/key`.
-   Added a manual `Refresh key usage` action to the Usage & readiness panel.
-   Rendered legacy key usage fields for label, usage, daily/monthly usage, limit remaining, and limit reset.
-   Kept the action explicit: opening AI Operations does not call the OpenRouter key endpoint.
-   Added a clear empty state when OpenRouter returns no usage fields.

## Files Changed

-   `ui-next/src/features/ai/aiApi.ts`
-   `ui-next/src/features/ai/aiApi.test.ts`
-   `ui-next/src/features/ai/aiTypes.ts`
-   `ui-next/src/features/ai/AiPage.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-ai-openrouter-key-desktop-1440.png`
-   `docs/frontend-qa/ui-next-ai-openrouter-key-tablet-768.png`
-   `docs/frontend-qa/ui-next-ai-openrouter-key-mobile-390.png`

## Validation Status

-   TDD check failed first because `aiApi.openRouterKeyUsage()` and `Refresh key usage` did not exist, then passed after
    implementation.
-   Focused AI tests passed with 2 files and 8 tests.
-   Full `ui-next` tests passed with 28 files and 157 tests.
-   UI-next build/typecheck passed.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified no automatic OpenRouter key fetch on page open, explicit refresh loaded mocked usage fields, no
    horizontal overflow appeared, no buttons were clipped, and console warnings/errors were `0`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=openrouter-key-*` -> `AI`.
-   Runtime mock intercepted `GET /ui/llm/openrouter/key` in `window.fetch` before the manual refresh click.
-   Verified fields: `marketing-key`, `Limit remaining`, `12345`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-ai-openrouter-key-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-ai-openrouter-key-tablet-768.png`
    -   `docs/frontend-qa/ui-next-ai-openrouter-key-mobile-390.png`

## Known Limitations

-   This displays provider-side key usage returned by OpenRouter; when OpenRouter returns an empty payload, UI Next shows
    an empty state instead of inferred usage.

## UI Next AI Usage Reset

Date: 2026-06-24

## Request Summary

Continue integrating legacy AI operations into `/ui-next` by exposing the existing LLM usage reset action in AI
Operations.

## Implementation Summary

-   Added `Reset usage` to the Usage & readiness panel.
-   Added a confirmation panel before calling `POST /ui/llm/usage/reset`.
-   Updated usage counters from the reset response.
-   Kept the action explicit: opening AI Operations and clicking the first reset button do not call the reset route.

## Files Changed

-   `ui-next/src/features/ai/AiPage.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-ai-usage-reset-desktop-1440.png`
-   `docs/frontend-qa/ui-next-ai-usage-reset-tablet-768.png`
-   `docs/frontend-qa/ui-next-ai-usage-reset-mobile-390.png`

## Validation Status

-   TDD check failed first because `Reset usage` did not exist, then passed after implementation.
-   Focused usage reset test passed with 1 test.
-   Full AI tests passed with 2 files and 7 tests.
-   Full `ui-next` tests passed with 28 files and 156 tests.
-   UI-next build/typecheck passed.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified opening AI Operations did not call usage reset, clicking `Reset usage` opened a confirmation without
    calling reset, clicking `Xác nhận reset usage` created exactly one `POST /ui/llm/usage/reset`, counters updated to
    zero, no horizontal overflow appeared, and console warnings/errors were `0`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=ai-usage-reset-2026-06-24-rerun` -> `AI`.
-   Runtime mock intercepted:
    -   `GET /accounts`
    -   `GET /ui/llm/config`
    -   `GET /ui/llm/usage?limit=50`
    -   `GET /ui/mcp/status`
    -   `POST /ui/llm/usage/reset`
-   Verified message: `Usage counters reset.`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-ai-usage-reset-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-ai-usage-reset-tablet-768.png`
    -   `docs/frontend-qa/ui-next-ai-usage-reset-mobile-390.png`

## Known Limitations

-   This resets the local LLM usage counters returned by `/ui/llm/usage/reset`; it does not reset provider-side billing or
    external account usage.

## UI Next Events Manual ZaloCRM Sync

Date: 2026-06-24

## Request Summary

Continue integrating legacy listener/CRM operations into `/ui-next` by letting operators manually sync an existing
Phase 1 event ID to ZaloCRM from Events Monitor.

## Implementation Summary

-   Added a manual `Event ID CRM` + `Account ID CRM` form to the Events listener control panel.
-   Reused `syncListenerEventToCrm` for `POST /phase1/zalo-crm/sync-conversation`.
-   Defaulted the manual account ID to the selected account while allowing edits for historical events.
-   Kept the action explicit: opening Events Monitor does not call the CRM sync route.
-   Preserved the existing per-event save/sync flow for live listener cards.

## Files Changed

-   `ui-next/src/features/events/EventsPage.tsx`
-   `ui-next/src/features/events/EventsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-events-manual-crm-sync-desktop-1440.png`
-   `docs/frontend-qa/ui-next-events-manual-crm-sync-tablet-768.png`
-   `docs/frontend-qa/ui-next-events-manual-crm-sync-mobile-390.png`

## Validation Status

-   TDD check failed first because the manual CRM sync fields did not exist, then passed after implementation.
-   Focused manual CRM sync test passed with 1 test.
-   Full Events tests passed with 2 files and 8 tests.
-   Full `ui-next` tests passed with 28 files and 155 tests.
-   UI-next build/typecheck passed.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified opening Events Monitor did not call CRM sync, account ID defaulted to the selected account, entering
    an event ID and clicking `Đồng bộ CRM thủ công` created exactly one `POST /phase1/zalo-crm/sync-conversation`, no
    horizontal overflow appeared, and console warnings/errors were `0`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=events-manual-crm-sync-2026-06-24` -> `Sự kiện`.
-   Runtime mock intercepted:
    -   `GET /accounts`
    -   `POST /phase1/zalo-crm/sync-conversation`
-   Verified message: `Đã đồng bộ CRM thủ công: evt_manual_browser`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-events-manual-crm-sync-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-events-manual-crm-sync-tablet-768.png`
    -   `docs/frontend-qa/ui-next-events-manual-crm-sync-mobile-390.png`

## Known Limitations

-   `/phase1/zalo-crm/sync-conversation` still depends on backend CRM environment configuration. Without
    `ZALOCRM_BASE_URL`, the backend returns 424 unless mock sync is explicitly allowed.

## UI Next Tools Zalo MCP Controls

Date: 2026-06-24

## Request Summary

Continue integrating legacy operations into `/ui-next` by letting operators connect and disconnect Zalo MCP for the
selected account from API/Công cụ.

## Implementation Summary

-   Added `connectMcp` for `POST /ui/mcp/connect`.
-   Added `disconnectMcp` for `DELETE /ui/mcp/disconnect/:id`.
-   Added a selected-account Zalo MCP control card and explicit connect/disconnect action in the existing `MCP tools`
    panel.
-   Refreshed MCP status and tool list after connect/disconnect.
-   Kept the action explicit: opening API/Công cụ does not auto-connect or auto-disconnect MCP.
-   Kept arbitrary direct MCP tool execution out of scope because the legacy UI does not expose a safe direct operator
    route for it.

## Files Changed

-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/features/tools/toolsTypes.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-mcp-controls-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-mcp-controls-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-mcp-controls-mobile-390.png`

## Validation Status

-   TDD check failed first because `connectMcp`, `disconnectMcp`, and the Tools MCP buttons did not exist, then passed
    after implementation.
-   Focused MCP controls tests passed with 2 tests.
-   Full Tools tests passed with 2 files and 7 tests.
-   Full `ui-next` tests passed with 28 files and 154 tests.
-   UI-next build/typecheck passed.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified opening API/Công cụ did not auto-connect or auto-disconnect MCP, `Connect MCP` created exactly one
    `POST /ui/mcp/connect` with the selected account, MCP tools reloaded after connect, `Disconnect MCP` created exactly
    one `DELETE /ui/mcp/disconnect/:id`, no horizontal overflow appeared, and console warnings/errors were `0`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=tools-mcp-controls-2026-06-24` -> `API/Công cụ`.
-   Runtime mock intercepted:
    -   `GET /accounts`
    -   `GET /openapi.json`
    -   `GET /method-status`
    -   `GET /ui/mcp/status`
    -   `GET /ui/mcp/tools?accountId=bot-tools`
    -   `POST /ui/mcp/connect`
    -   `DELETE /ui/mcp/disconnect/bot-tools`
-   Verified messages: `Connected MCP for bot-tools with 1 tool.` and `Disconnected MCP for bot-tools.`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-mcp-controls-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-mcp-controls-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-mcp-controls-mobile-390.png`

## Known Limitations

-   This slice connects/disconnects and lists Zalo MCP tools only. It does not add arbitrary MCP tool execution.

## UI Next Events ZaloCRM Sync

Date: 2026-06-24

## Request Summary

Continue integrating legacy listener operations into `/ui-next` by letting operators explicitly sync saved listener
events into ZaloCRM from Events Monitor.

## Implementation Summary

-   Added `syncListenerEventToCrm` for `POST /phase1/zalo-crm/sync-conversation`.
-   Added per-event `Đồng bộ CRM` actions for business listener events.
-   Kept the CRM action disabled until `Lưu Phase 1` returns a saved `event_id` and `account_id`.
-   Kept the action explicit: incoming SSE events do not auto-save, auto-sync, enqueue, send, or run anything.
-   System events such as `ready`, `ping`, `connected`, `disconnected`, and `error` stay display-only.

## Files Changed

-   `ui-next/src/features/events/eventsApi.ts`
-   `ui-next/src/features/events/eventsApi.test.ts`
-   `ui-next/src/features/events/EventsPage.tsx`
-   `ui-next/src/features/events/EventsPage.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-events-crm-sync-desktop-1440.png`
-   `docs/frontend-qa/ui-next-events-crm-sync-tablet-768.png`
-   `docs/frontend-qa/ui-next-events-crm-sync-mobile-390.png`

## Validation Status

-   TDD check failed first because `syncListenerEventToCrm` and the `Đồng bộ CRM` button did not exist, then passed after
    implementation.
-   Focused Events CRM sync tests passed with 2 tests.
-   Full Events tests passed with 2 files and 7 tests.
-   Full `ui-next` tests passed with 28 files and 152 tests.
-   UI-next build/typecheck passed.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified an incoming `group_event` did not auto-save or auto-sync, `Lưu Phase 1` created exactly one POST,
    `Đồng bộ CRM` stayed disabled until the saved event returned, CRM sync created exactly one POST with `event_id` and
    `account_id`, system event `ready` did not expose save/sync actions, no horizontal overflow appeared, and console
    warnings/errors were `0`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=events-crm-sync-2026-06-24` -> `Sự kiện`.
-   Runtime mock intercepted:
    -   `GET /accounts`
    -   `new EventSource("/api/bot-events/listen")`
    -   `POST /phase1/webhooks/zalo-event`
    -   `POST /phase1/zalo-crm/sync-conversation`
-   Verified messages: `Đã lưu Phase 1: evt_saved_browser` and `Đã đồng bộ CRM: evt_saved_browser`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-events-crm-sync-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-events-crm-sync-tablet-768.png`
    -   `docs/frontend-qa/ui-next-events-crm-sync-mobile-390.png`

## Known Limitations

-   `/phase1/zalo-crm/sync-conversation` still depends on backend CRM environment configuration. Without
    `ZALOCRM_BASE_URL`, the backend returns 424 unless mock sync is explicitly allowed.

## UI Next Events Phase1 Save

Date: 2026-06-24

## Request Summary

Continue integrating legacy listener operations into `/ui-next` by letting operators save captured listener events into
Phase 1 from Events Monitor.

## Implementation Summary

-   Added `saveListenerEventToPhase1` for `POST /phase1/webhooks/zalo-event`.
-   Added per-event `Lưu Phase 1` actions for business listener events.
-   Normalized account, event type, thread ID/type, direction, message text, and raw payload using the legacy fallback keys.
-   Kept the action explicit: incoming SSE events do not auto-save, auto-sync CRM, enqueue, send, or run anything.
-   System events such as `ready`, `ping`, `connected`, `disconnected`, and `error` stay display-only.

## Files Changed

-   `ui-next/src/features/events/eventsApi.ts`
-   `ui-next/src/features/events/eventsApi.test.ts`
-   `ui-next/src/features/events/EventsPage.tsx`
-   `ui-next/src/features/events/EventsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-events-phase1-save-desktop-1440.png`
-   `docs/frontend-qa/ui-next-events-phase1-save-tablet-768.png`
-   `docs/frontend-qa/ui-next-events-phase1-save-mobile-390.png`

## Validation Status

-   TDD check failed first because `eventsApi` and `Lưu Phase 1` did not exist, then passed after implementation.
-   Focused Events Phase 1 save tests passed with 2 tests.
-   Full Events tests passed with 2 files and 5 tests.
-   Full `ui-next` tests passed with 28 files and 150 tests.
-   UI-next build/typecheck passed.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified an incoming `group_event` did not auto-save, `Lưu Phase 1` created exactly one POST, the payload
    included `account_id`, `event_type`, `thread_id`, `thread_type`, `direction`, and `message_text`, system event `ready`
    did not expose a save action, no horizontal overflow appeared, and console warnings/errors were `0`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=events-phase1-save-2026-06-24` -> `Sự kiện`.
-   Runtime mock intercepted:
    -   `GET /accounts`
    -   `new EventSource("/api/bot-events/listen")`
    -   `POST /phase1/webhooks/zalo-event`
-   Verified saved message: `Đã lưu Phase 1: evt_saved_browser`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-events-phase1-save-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-events-phase1-save-tablet-768.png`
    -   `docs/frontend-qa/ui-next-events-phase1-save-mobile-390.png`

## Known Limitations

-   This slice saves listener events into Phase 1 only. It does not automatically run the legacy ZaloCRM sync action.

## UI Next Messages Editable AI Instruction

Date: 2026-06-24

## Request Summary

Make the `/ui-next` AI draft suggestion more usable for MKT review by letting operators edit the instruction before
generating a reply suggestion.

## Implementation Summary

-   Added a `Hướng dẫn AI` textarea to the selected-conversation draft composer.
-   Seeded the field with the conservative default: `Trả lời ngắn, lịch sự, không chốt đơn.`
-   Passed the edited instruction into `suggestMessageReply`.
-   Preserved the review-only flow: suggestion fills the draft editor, but does not save, send, run, or enqueue anything.

## Files Changed

-   `ui-next/src/features/messages/DraftComposerPanel.tsx`
-   `ui-next/src/features/messages/DraftComposerPanel.test.tsx`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-messages-ai-instruction-desktop-1440.png`
-   `docs/frontend-qa/ui-next-messages-ai-instruction-tablet-768.png`
-   `docs/frontend-qa/ui-next-messages-ai-instruction-mobile-390.png`

## Validation Status

-   TDD check failed first because `Hướng dẫn AI` did not exist, then passed after implementation.
-   Focused editable AI tests passed with 2 tests.
-   Message tests passed with 5 files and 38 tests.
-   Full `ui-next` tests passed with 27 files and 148 tests.
-   UI-next build/typecheck passed.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified the custom instruction was sent in the `/ai-suggest` request body, the returned text filled the
    draft editor, save/send counters stayed `0`, no horizontal overflow appeared, and console warnings/errors were `0`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=messages-ai-instruction-2026-06-24` -> `Tin nhắn`.
-   Custom instruction checked: `Nhấn mạnh còn hàng, hẹn MKT kiểm tra trước khi đăng`.
-   Verified counters after the explicit click:
    -   `suggestCalls: 1`
    -   `saveCalls: 0`
    -   `sendCalls: 0`
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-messages-ai-instruction-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-messages-ai-instruction-tablet-768.png`
    -   `docs/frontend-qa/ui-next-messages-ai-instruction-mobile-390.png`

## Known Limitations

-   The instruction is per composer session and resets on conversation change. This slice does not persist per-group or
    per-campaign prompt presets.

## UI Next Messages AI Draft Suggestion

Date: 2026-06-24

## Request Summary

Continue integrating remaining legacy message workflows into `/ui-next` by letting MKT generate an AI reply suggestion
inside the saved-draft review flow.

## Implementation Summary

-   Added `suggestMessageReply` for `POST /messages/:accountId/thread/:threadType/:threadId/ai-suggest`.
-   Added an explicit `Gợi ý AI` button to the draft composer.
-   The suggestion fills the draft textarea and shows a review reminder.
-   Suggestion does not save the draft, send a real message, or create any queue action.
-   Existing manual template, save draft, and delete draft controls remain unchanged.

## Files Changed

-   `ui-next/src/features/messages/messageTypes.ts`
-   `ui-next/src/features/messages/messagesApi.ts`
-   `ui-next/src/features/messages/messagesApi.test.ts`
-   `ui-next/src/features/messages/DraftComposerPanel.tsx`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-messages-ai-draft-desktop-1440.png`
-   `docs/frontend-qa/ui-next-messages-ai-draft-tablet-768.png`
-   `docs/frontend-qa/ui-next-messages-ai-draft-mobile-390.png`

## Validation Status

-   TDD check failed first because `suggestMessageReply` and `Gợi ý AI` did not exist, then passed after implementation.
-   Focused AI tests passed with 2 tests.
-   Focused message/app tests passed with 6 files and 41 tests.
-   Full `ui-next` tests passed with 27 files and 147 tests.
-   UI-next build/typecheck passed.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified zero AI suggestion calls before the explicit click, exactly one AI suggestion call after the
    click, zero draft save calls, zero send/run calls, no horizontal overflow, and zero console warnings/errors.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=messages-ai-draft-2026-06-24` -> `Tin nhắn`.
-   Runtime mock intercepted:
    -   `GET /messages/inbox/conversations?...`
    -   `GET /messages/:accountId/thread/user/u1`
    -   `GET /messages/drafts/:accountId/user/u1`
    -   `POST /messages/:accountId/thread/user/u1/ai-suggest`
-   Verified states:
    -   `Gợi ý AI` appears only after selecting a conversation.
    -   textarea is filled with `Em chào chị, bên em còn hàng và có thể tư vấn thêm ạ.`
    -   success reminder says the operator should check before saving.
    -   request body used `Trả lời ngắn, lịch sự, không chốt đơn.`
    -   save and send counters stayed `0`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-messages-ai-draft-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-messages-ai-draft-tablet-768.png`
    -   `docs/frontend-qa/ui-next-messages-ai-draft-mobile-390.png`

## Known Limitations

-   The default instruction is fixed in this slice. Operators can edit the generated text before saving, but there is no
    custom prompt field yet.

## UI Next Account Snapshot Detail

Date: 2026-06-24

## Request Summary

Continue integrating legacy account management into `/ui-next` by letting operators inspect saved friends/groups
snapshots before exporting.

## Implementation Summary

-   Added `accountOperationsApi.detail` for read-only `GET /ui/accounts/manage/:accountId`.
-   Added `Tải snapshot đã lưu` to the account sync panel; it does not run during render.
-   Rendered saved friends/groups totals plus a small preview list for snapshot contents.
-   Kept credentialed sync, export downloads, bot controls, and QR relogin as separate explicit actions.
-   Added responsive snapshot summary/list styles for desktop, tablet, and mobile layouts.

## Files Changed

-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.test.ts`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-account-snapshot-detail-desktop-1440.png`
-   `docs/frontend-qa/ui-next-account-snapshot-detail-tablet-768.png`
-   `docs/frontend-qa/ui-next-account-snapshot-detail-mobile-390.png`

## Validation Status

-   TDD check failed first because `accountOperationsApi.detail` and `Tải snapshot đã lưu` did not exist, then passed
    after implementation.
-   Focused account tests passed with 7 files and 34 tests.
-   Full `ui-next` tests passed with 27 files and 145 tests.
-   UI-next build/typecheck passed.
-   Repo lint and full repo build passed.
-   Browser QA passed at 1440x900, 768x1024, and 390x844.
-   Browser QA verified no saved snapshot detail request before the explicit click, one detail request after the click,
    zero export calls, no horizontal overflow, and zero console warnings/errors.
-   Post-build smoke also verified mocked credential strings from the legacy detail payload were not rendered.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=account-snapshot-detail-2026-06-24` -> `Tài khoản`.
-   Runtime mock intercepted only `GET /ui/accounts/manage/:accountId` after the explicit click.
-   Verified text:
    -   `12 bạn bè đã lưu`
    -   `4 nhóm đã lưu`
    -   `Nguyen Van A`
    -   `Nhom Ban Si`
    -   `120 thành viên`
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-snapshot-detail-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-snapshot-detail-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-snapshot-detail-mobile-390.png`

## Known Limitations

-   The preview intentionally shows only the first few saved friends/groups. Full snapshot review still uses CSV/JSON
    export links.

## UI Next Account Snapshot Export

Date: 2026-06-24

## Request Summary

Continue integrating legacy account operations into `/ui-next` by exposing backend exports for synced friends and groups.

## Implementation Summary

-   Added `buildAccountExportUrl` for `/ui/accounts/manage/:accountId/export?target=friends|groups&format=csv|json`.
-   Added a `Xuất dữ liệu` panel to `AccountsPage` with explicit friends/groups CSV and JSON links.
-   Kept backend snapshot export separate from the existing local account summary JSON export.
-   Ensured the export route is not fetched on render; the route is reached only if the operator clicks a download link.
-   Added responsive grid styles for the four export actions.
-   Tightened an existing account summary test to wait for loaded account data instead of the static page heading.

## Files Changed

-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.test.ts`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-account-export-desktop-1440.png`
-   `docs/frontend-qa/ui-next-account-export-tablet-768.png`
-   `docs/frontend-qa/ui-next-account-export-mobile-390.png`

## Validation Status

-   TDD check failed first because `buildAccountExportUrl` and the `Xuất dữ liệu` panel did not exist, then passed after
    implementation.
-   Full `ui-next` tests passed with 27 files and 143 tests.
-   UI-next build/typecheck, repo lint, and full repo build passed.
-   Main server on `http://localhost:3324` was already serving `/ui-next` with HTTP 200.
-   Browser QA mocked `/accounts`, `/proxies`, and guarded the export route to prove it was not called during render.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow or clipped text.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/accounts/accountOperationsApi.test.ts src/features/accounts/AccountsPage.test.tsx -t "export"`:
    failed first, then passed.
-   `npm --prefix ui-next run test -- src/features/accounts src/app/App.test.tsx`: passed, 7 files and 32 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 143 tests.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=account-export-2026-06-24` -> `Tài khoản`.
-   Mocked routes only:
    -   `GET /accounts`
    -   `GET /proxies`
    -   guarded `/ui/accounts/manage/:accountId/export?...` to count accidental calls
-   Verified states:
    -   `Xuất dữ liệu` panel visible
    -   `Xuất bạn bè CSV` href was `/ui/accounts/manage/bot-active/export?target=friends&format=csv`
    -   `Xuất nhóm JSON` href was `/ui/accounts/manage/bot-active/export?target=groups&format=json`
    -   export route call count stayed `0` during render
    -   console warnings/errors: `0`
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-export-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-export-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-export-mobile-390.png`

## Accessibility And Production Checks

-   Export actions are semantic links with visible text and download icons.
-   Links wrap to one column on mobile and retain tap-sized dimensions.
-   No real export download, QR scan, bot action, or credentialed Zalo API call was run during automated QA.

## Known Limitations

-   Backend export still requires synced friends/groups data; if the snapshot is missing, the existing backend route
    returns its current error message.
-   This slice exposes downloads only; it does not render the full friend/group table in UI Next.

## UI Next Account Bot Runtime

Date: 2026-06-24

## Request Summary

Continue integrating legacy account operations into `/ui-next` by moving safe bot runtime controls into the account
operations hub.

## Implementation Summary

-   Added typed wrappers for `/ui/accounts/manage/:accountId/bot/start`, `/bot/stop`, and `/bot/logs`.
-   Extended account summaries with optional bot runtime state from `/accounts`.
-   Added a `Bot runtime` panel to `AccountsPage` with explicit load logs, start bot, stop bot, and clear logs actions.
-   Rendered bot metrics, current running state, and recent log rows with level, event, timestamp, thread context, and
    message.
-   Kept all bot runtime mutations and log fetching behind operator clicks; opening the page or selecting an account does
    not call bot routes.
-   Disabled bot start for offline accounts and kept errors inline in the panel description.

## Files Changed

-   `ui-next/src/features/accounts/accountTypes.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.test.ts`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-account-bot-desktop-1440.png`
-   `docs/frontend-qa/ui-next-account-bot-tablet-768.png`
-   `docs/frontend-qa/ui-next-account-bot-mobile-390.png`

## Validation Status

-   TDD check failed first because `accountOperationsApi.startBot` and the `Bot runtime` panel did not exist, then passed
    after implementation.
-   Full `ui-next` tests passed with 27 files and 141 tests.
-   UI-next build/typecheck, repo lint, and full repo build passed.
-   Main server on `http://localhost:3324` was already serving `/ui-next` with HTTP 200.
-   Browser QA mocked `/accounts`, `/proxies`, and the bot runtime routes, then exercised
    `Tài khoản -> Bot runtime`.
-   Browser QA confirmed bot route call counts stayed `0` until explicit clicks, then each route was called exactly once.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow or clipped text.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/accounts/accountOperationsApi.test.ts src/features/accounts/AccountsPage.test.tsx -t "bot runtime"`:
    failed first, then passed.
-   `npm --prefix ui-next run test -- src/features/accounts src/app/App.test.tsx`: passed, 7 files and 30 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 141 tests.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=account-bot-2026-06-24` -> `Tài khoản`.
-   Mocked routes only:
    -   `GET /accounts`
    -   `GET /proxies`
    -   `GET/DELETE /ui/accounts/manage/:accountId/bot/logs`
    -   `POST /ui/accounts/manage/:accountId/bot/start`
    -   `POST /ui/accounts/manage/:accountId/bot/stop`
-   Verified states:
    -   `Bot runtime` panel visible
    -   bot routes not called before explicit clicks
    -   log message `Đã phản hồi khách hàng` visible after `Tải log bot`
    -   running badge `Đang chạy` visible after `Bật bot`
    -   stopped message visible after `Dừng bot`
    -   empty log state visible after `Xóa log bot`
    -   console warnings/errors: `0`
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-bot-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-bot-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-bot-mobile-390.png`

## Accessibility And Production Checks

-   Bot controls are semantic buttons with icons and visible text.
-   Bot metrics and log rows wrap long text and collapse to one column on mobile.
-   Start is disabled for offline accounts.
-   No real bot start, bot stop, QR scan, or credentialed Zalo API call was run during automated QA.

## Known Limitations

-   Real bot behavior still depends on active account sessions and the existing backend bot runtime.
-   Bot logs are loaded only when the operator clicks `Tải log bot`; no polling was added in this slice.

## UI Next Account Snapshot Sync

Date: 2026-06-24

## Request Summary

Continue integrating legacy account operations into `/ui-next` by adding explicit account snapshot sync controls for
status, friends, and groups.

## Implementation Summary

-   Added a typed `/ui/accounts/manage/:accountId/sync` wrapper with API/MCP source and status/friends/groups targets.
-   Added a `Đồng bộ dữ liệu` panel to `AccountsPage` with source selection, target checkboxes, and one explicit sync
    button.
-   Rendered the returned status message plus synced friends/groups totals in the account operations hub.
-   Kept credential-sensitive sync work behind an operator click; selecting an account or rendering the page does not
    call sync.
-   Added responsive styles for sync target controls and result cards.

## Files Changed

-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.test.ts`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-account-sync-desktop-1440.png`
-   `docs/frontend-qa/ui-next-account-sync-tablet-768.png`
-   `docs/frontend-qa/ui-next-account-sync-mobile-390.png`

## Validation Status

-   TDD check failed first because `accountOperationsApi.syncAccount` and the `Đồng bộ dữ liệu` panel did not exist,
    then passed after implementation.
-   Full `ui-next` tests passed with 27 files and 139 tests.
-   UI-next build/typecheck, repo lint, and full repo build passed.
-   Main server on `http://localhost:3324` was already serving `/ui-next` with HTTP 200.
-   Browser QA mocked `/accounts`, `/proxies`, and `/ui/accounts/manage/:accountId/sync`, then exercised
    `Tài khoản -> Đồng bộ dữ liệu`.
-   Browser QA confirmed sync call count stayed `0` until the explicit `Đồng bộ snapshot` click and became `1` after
    click.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow or clipped text.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/accounts/accountOperationsApi.test.ts src/features/accounts/AccountsPage.test.tsx -t "syncs"`:
    failed first, then passed.
-   `npm --prefix ui-next run test -- src/features/accounts src/app/App.test.tsx`: passed, 7 files and 28 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 139 tests.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=account-sync-2026-06-24` -> `Tài khoản`.
-   Mocked routes only:
    -   `GET /accounts`
    -   `GET /proxies`
    -   `POST /ui/accounts/manage/:accountId/sync`
-   Verified states:
    -   `Đồng bộ dữ liệu` panel visible
    -   sync route not called before explicit click
    -   status message `Tài khoản hoạt động bình thường` visible after click
    -   totals `12 bạn bè` and `4 nhóm` visible after click
    -   console warnings/errors: `0`
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-sync-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-sync-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-sync-mobile-390.png`

## Accessibility And Production Checks

-   Source selector and sync target checkboxes use native labeled controls.
-   Sync action is a semantic button with icon and visible text.
-   Result cards wrap long status text and collapse to one column on mobile.
-   The browser skill's Node runtime was not exposed in this session, so visual QA used Playwright MCP fallback.
-   No credentialed Zalo API call, QR scan, or real account sync was run during automated QA.

## Known Limitations

-   Real account sync still depends on stored credentials and the backend's existing API/MCP behavior; backend errors are
    shown inline in the panel.
-   The UI displays the latest snapshot returned in the current session; durable snapshot persistence remains backend
    responsibility.

## UI Next Account Proxy Management

Date: 2026-06-24

## Request Summary

Continue integrating remaining legacy account operations into `/ui-next` by moving routine proxy management into the
new `Tài khoản` hub.

## Implementation Summary

-   Added typed wrappers for `/proxies` list/add/delete and `/ui/accounts/manage/:accountId/proxy` apply/remove.
-   Added a `Proxy tài khoản` panel to `AccountsPage` with saved proxy selection, add/delete controls, apply proxy, and
    clear proxy actions.
-   Kept proxy application explicit; no apply-proxy or credential-sensitive route is called on page render.
-   Kept QR relogin available as the fallback when stored cookies cannot apply a proxy.
-   Added responsive styles for the proxy selector, saved proxy rows, and add-proxy form.

## Files Changed

-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.test.ts`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-account-proxy-desktop-1440.png`
-   `docs/frontend-qa/ui-next-account-proxy-tablet-768.png`
-   `docs/frontend-qa/ui-next-account-proxy-mobile-390.png`

## Validation Status

-   TDD check failed first because `accountOperationsApi.listProxies` and the proxy panel did not exist, then passed
    after implementation.
-   Full `ui-next` tests passed with 27 files and 137 tests.
-   UI-next build/typecheck, repo lint, and full repo build passed.
-   Main server on `http://localhost:3324` was already listening; `/ui-next`, `/accounts`, and `/proxies` returned 200.
-   Browser QA mocked `/accounts`, `/proxies`, and `/ui/accounts/manage/:accountId/proxy`, then exercised
    `Tài khoản -> Proxy tài khoản`: list saved proxy, add proxy, select saved proxy, and apply proxy.
-   Browser QA confirmed apply-proxy was not called before the explicit `Áp dụng proxy` click.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/accounts/accountOperationsApi.test.ts src/features/accounts/AccountsPage.test.tsx -t "proxy|proxies"`: failed first, then passed.
-   `npm --prefix ui-next run test -- src/features/accounts src/app/App.test.tsx`: passed, 7 files and 26 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 137 tests.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next?qa=account-proxy-2026-06-24` -> `Tài khoản`.
-   Mocked routes only:
    -   `GET /accounts`
    -   `GET/POST/DELETE /proxies`
    -   `POST /ui/accounts/manage/:accountId/proxy`
-   Verified states:
    -   saved proxy row visible
    -   add-proxy success message visible
    -   apply-proxy success message visible
    -   apply-proxy call count stayed `0` until the explicit apply click
    -   console warnings/errors: `0`
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-proxy-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-proxy-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-proxy-mobile-390.png`

## Accessibility And Production Checks

-   Proxy controls use native labeled `select` and `input` fields.
-   Apply, clear, refresh, add, and delete controls are semantic buttons with icons and visible text.
-   The proxy form stacks to one column on mobile; saved proxy rows wrap long URLs.
-   No credentialed Zalo login, QR scan, or real proxy application was run during automated QA.

## Known Limitations

-   Applying a proxy against a real account still depends on active stored credentials and may fail with the existing
    backend cookie/session guard; the UI reports that backend error inline.
-   Deleting a saved proxy entry does not automatically clear that proxy from already-stored account snapshots.

## UI Next Post Review Notes Workflow

Date: 2026-06-24

## Request Summary

Continue integrating the MKT content-review workflow by showing saved review context that the backend already stores
with finalized generated posts.

## Implementation Summary

-   Extended `ContentReviewLibraryItem` with `review_note`, `target_audience_note`, `source_post_excerpt`, and
    `source_sheet_row_number`.
-   Added compact note metadata under each saved generated-content preview in `Posting schedule review`.
-   Included the note fields and source sheet row number in the existing schedule search.
-   Kept content-library loading, filter controls, and `Dùng nội dung` queue handoff behavior unchanged.

## Files Changed

-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-review-notes-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-review-notes-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-review-notes-mobile-390.png`

## Validation Status

-   TDD check failed first because saved review notes were not rendered or searchable, then passed after implementation.
-   Full `ui-next` tests passed with 27 files and 135 tests.
-   UI-next build, repo lint, and full repo build passed.
-   Browser QA opened `http://localhost:3324/ui-next?qa=post-review-notes-2026-06-24`, mocked only
    `/content-review/library` and `/phase1/invite-source-groups`, then exercised `Chiến dịch -> Đăng bài -> Load library`.
-   Browser QA verified review note, audience note, source excerpt, and `Sheet row 12` were visible, and search
    `cta inbox` narrowed the library to `1/2 saved posts`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow.

## Commands Run And Results

-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx`: failed first, then passed, 15 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 135 tests.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Đăng bài`.
-   Verified saved-content metadata:
    -   `Ghi chú`: `Can them CTA inbox truoc khi dang`.
    -   `Audience`: `Me bim quan tam bua sang nhanh`.
    -   `Nguồn`: `Bai goc ve bua sang healthy`.
    -   `Sheet row 12`.
-   Verified search behavior:
    -   Initial library: `2/2 saved posts`.
    -   Search `cta inbox`: `1/2 saved posts`, only `content_note` visible.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-review-notes-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-review-notes-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-review-notes-mobile-390.png`

## Accessibility And Production Checks

-   Notes render as semantic `dl/dt/dd` metadata inside the content cell.
-   Existing search and date filters remain native labeled inputs.
-   The saved-content table remains inside the existing horizontal scroll wrapper on small screens.
-   Browser console had 0 warnings and 0 errors during the checked workflow.

## Known Limitations

-   Notes are read-only in UI-next; editing still happens through the content-review sheet/finalize workflow.
-   Browser QA used mocked saved library rows to avoid depending on current production saved content.

## UI Next Post Schedule Filters Workflow

Date: 2026-06-24

## Request Summary

Continue improving the MKT content-review tool so saved generated posts can be checked by planned date/time and narrowed
by group/content before queueing them for real posting.

## Implementation Summary

-   Added `post_date` and text-search filters to `Posting schedule review`.
-   Added a visible filtered count such as `1/3 saved posts`.
-   Search now covers content ID, date/time, target group name/link, generated content, and saved/updated timestamps.
-   Kept saved-content loading and `Dùng nội dung` queue handoff behavior unchanged.
-   Added responsive CSS so the filter controls stack on mobile and the schedule table remains horizontally contained.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-schedule-filters-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-schedule-filters-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-schedule-filters-mobile-390.png`

## Validation Status

-   TDD check failed first because the schedule had no `3/3 saved posts` count or date/search controls, then passed after
    implementation.
-   Full `ui-next` tests passed with 27 files and 134 tests.
-   UI-next build, repo lint, and full repo build passed.
-   Browser QA opened `http://localhost:3324/ui-next?qa=post-schedule-filters-2026-06-24`, mocked only
    `/content-review/library` and `/phase1/invite-source-groups`, then exercised `Chiến dịch -> Đăng bài -> Load library`.
-   Browser QA verified the initial `3/3 saved posts` state, date filter `2026-06-24` narrowing to `1/3`, and combined
    date plus search `chieu` showing the empty state.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow.

## Commands Run And Results

-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx`: failed first, then passed, 14 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 134 tests.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Đăng bài`.
-   Verified filter behavior:
    -   Initial library: `3/3 saved posts`, rows `content_early`, `content_late`, and `content_unscheduled`.
    -   Date `2026-06-24`: `1/3 saved posts`, only `content_early` visible.
    -   Date `2026-06-24` plus search `chieu`: `0/3 saved posts`, empty state visible.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-schedule-filters-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-schedule-filters-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-schedule-filters-mobile-390.png`

## Accessibility And Production Checks

-   Filter controls are native labeled inputs.
-   `Xóa lọc` is a native button and is disabled when no filters are active.
-   The filtered count is a badge beside the schedule heading.
-   The schedule table remains in the existing horizontal scroll wrapper on small screens.
-   Browser console had 0 warnings and 0 errors during the checked workflow.

## Known Limitations

-   Filters are client-side over the loaded content-review library; very large libraries may later need server-side query
    parameters.
-   Browser QA used mocked library rows to avoid depending on current production saved content.

## UI Next Queue Run Confirmation Workflow

Date: 2026-06-24

## Request Summary

Continue integrating the remaining legacy workflows safely by making `/ui-next` queue execution require a deliberate
confirmation before any `run-next` call is sent.

## Implementation Summary

-   Added a local pending-run state to `QueueWorkbench` for explicit row actions and account `Run next`.
-   Changed row `Chạy` so the first click only arms `Xác nhận chạy {action_id}` and updates the validation message.
-   Changed account `Run next` so the first click only arms `Xác nhận run next` for the typed account ID.
-   Kept the second click on the same target as the only path that posts to `/phase1/action-queue/run-next`.
-   Cleared pending confirmations after queue reloads, successful/failed run attempts, and account input changes.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-queue-run-confirmation-desktop-1440.png`
-   `docs/frontend-qa/ui-next-queue-run-confirmation-tablet-768.png`
-   `docs/frontend-qa/ui-next-queue-run-confirmation-mobile-390.png`

## Validation Status

-   TDD check failed first because one `Chạy act_approved` click still posted to `/run-next`, then passed after adding
    pending confirmation.
-   Full `ui-next` tests passed with 27 files and 133 tests.
-   UI-next build, repo lint, and full repo build passed.
-   Browser QA opened `http://localhost:3324/ui-next?qa=queue-run-confirmation-2026-06-24`, mocked only the action queue
    endpoints in-tab, then exercised `Chiến dịch -> Hàng đợi/Kiểm lỗi`.
-   Browser QA verified first clicks made zero new run calls, second clicks posted `{ action_id: "act_approved" }` and
    `{ account_id: "acc_2" }`, and the buttons reset to the non-confirming labels afterward.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow.

## Commands Run And Results

-   `npm --prefix ui-next run test -- QueueWorkbench.test.tsx`: failed first, then passed.
-   `npm --prefix ui-next run test`: passed, 27 files and 133 tests.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Hàng đợi/Kiểm lỗi`.
-   Verified explicit action flow:
    -   First `Chạy act_approved` click: no `/phase1/action-queue/run-next` call.
    -   Confirmation copy: `Xác nhận chạy act_approved`.
    -   Second `Xác nhận chạy act_approved` click: posted `{ action_id: "act_approved" }`.
-   Verified account flow:
    -   First `Run next` click with `acc_2`: no new `/phase1/action-queue/run-next` call.
    -   Confirmation copy: `Xác nhận run next cho acc_2`.
    -   Second `Xác nhận run next` click: posted `{ account_id: "acc_2" }`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-run-confirmation-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-run-confirmation-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-run-confirmation-mobile-390.png`

## Accessibility And Production Checks

-   Confirmation controls remain native buttons with visible text and stable `aria-label` values that include the action
    ID for row runs.
-   The danger button variant is reused for armed run confirmations instead of introducing a new visual pattern.
-   Account, campaign, status, type, and search controls keep native labels.
-   The queue table remains inside the existing responsive horizontal scroll wrapper on small screens.
-   Browser console had 0 warnings and 0 errors during the checked workflow.

## Known Limitations

-   Browser QA used mocked action queue responses to avoid running real Zalo actions.
-   This slice adds a front-end confirmation guard; backend authorization and queue execution semantics are unchanged.

## UI Next Post Queue Handoff Workflow

Date: 2026-06-24

## Request Summary

Continue integrating the legacy group-post workflow into `/ui-next` by opening the filtered queue review immediately
after creating queued `post_group` actions.

## Implementation Summary

-   Added an optional queue handoff callback to `PostWorkbench`.
-   Stored created `post_group` action results returned by `campaignApi.createAction`.
-   Added `Mở hàng đợi post`, shown only after at least one post action is created.
-   Connected `CampaignPage` so `Đăng bài` can open the existing Queue workbench with `campaignId`, `type: post_group`,
    and `status: queued`.
-   Kept approval and execution out of the post composer; the workflow does not call `/run-next`.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-queue-handoff-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-queue-handoff-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-queue-handoff-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because `Mở hàng đợi post` did not exist, then passed after implementation.
-   Campaign page integration test failed first because `PostWorkbench` was not receiving the queue callback, then passed
    after wiring `CampaignPage`.
-   Full `ui-next` tests passed with 27 files and 133 tests.
-   Browser QA opened `http://localhost:3324/ui-next?qa=post-queue-handoff-2026-06-24`, mocked source groups and queue
    APIs in-tab, then exercised `Đăng bài -> Tạo hàng đợi chờ duyệt -> Mở hàng đợi post`.
-   Browser QA verified `Campaign ID = post_june`, `Lọc loại = post_group`, `Lọc trạng thái = queued`, visible row
    `act_post`, hidden unrelated row `act_msg`, and zero `/run-next` calls.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow.

## Commands Run And Results

-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx`: failed first on the new handoff test, then passed.
-   `npm --prefix ui-next run test -- CampaignPage.test.tsx`: failed first on the new integration test, then passed.
-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx CampaignPage.test.tsx`: passed, 18 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 133 tests.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Đăng bài` -> `Mở hàng đợi post`.
-   Verified create-action body:
    -   `type: post_group`.
    -   `account_id: bot_1`.
    -   `target_id: src_post`.
    -   `campaign_id: post_june`.
    -   `payload.message: Bai dang cho nhom`.
-   Verified Queue filters:
    -   `Campaign ID`: `post_june`.
    -   `Lọc loại`: `post_group`.
    -   `Lọc trạng thái`: `queued`.
    -   Visible table row: `act_post`.
    -   Hidden unrelated row: `act_msg`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-queue-handoff-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-queue-handoff-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-queue-handoff-mobile-390.png`

## Accessibility And Production Checks

-   `Mở hàng đợi post` is a native button with visible text and a lucide icon.
-   The post composer keeps labeled inputs for account, campaign, group search, message, and attachments.
-   Queue filters remain labeled native inputs/selects after handoff.
-   The queue table remains inside the existing responsive horizontal table wrapper on mobile.
-   Browser console had 0 warnings and 0 errors during the checked workflow.

## Known Limitations

-   Browser QA used mocked source group and queue responses to avoid creating real Zalo post actions.
-   This slice only opens the queue review. Approving and running post actions remain explicit Queue workbench actions.

## UI Next Invite Queue Handoff Workflow

Date: 2026-06-24

## Request Summary

Continue integrating the legacy invite workflow into `/ui-next` by letting operators open the filtered queue review
immediately after enqueueing approved invite candidates.

## Implementation Summary

-   Added an optional queue handoff callback to `InviteWorkbench`.
-   After `/phase1/invite-candidates/enqueue-approved` returns at least one action, the workbench stores queue filters
    derived from the response action.
-   Added `Mở hàng đợi invite`, which opens `Hàng đợi/Kiểm lỗi` with `campaignId`, `type: send_message`, and
    `status: approved`.
-   Connected `CampaignPage` so the invite workbench can reuse the existing Queue workbench handoff.
-   Kept execution out of the invite screen; the workflow does not call `/run-next`.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/InviteWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/InviteWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-invite-queue-handoff-desktop-1440.png`
-   `docs/frontend-qa/ui-next-invite-queue-handoff-tablet-768.png`
-   `docs/frontend-qa/ui-next-invite-queue-handoff-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because `Mở hàng đợi invite` did not exist, then passed after implementation.
-   Campaign page integration test failed first because `InviteWorkbench` was not receiving the queue callback, then
    passed after wiring `CampaignPage`.
-   Full `ui-next` tests passed with 27 files and 131 tests.
-   Browser QA opened `http://localhost:3324/ui-next?qa=invite-queue-handoff-2026-06-24`, mocked the invite enqueue and
    queue APIs in-tab, and exercised `Kéo thành viên -> Xếp hàng approved -> Mở hàng đợi invite`.
-   Browser QA verified `Campaign ID = invite_june`, `Lọc loại = send_message`, `Lọc trạng thái = approved`,
    visible row `act_invite`, hidden row `act_post`, and zero `/run-next` calls.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow.

## Commands Run And Results

-   `npm --prefix ui-next run test -- InviteWorkbench.test.tsx`: failed first on the new handoff test, then passed.
-   `npm --prefix ui-next run test -- CampaignPage.test.tsx`: failed first on the new integration test, then passed.
-   `npm --prefix ui-next run test -- InviteWorkbench.test.tsx CampaignPage.test.tsx`: passed, 8 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 131 tests.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Kéo thành viên` -> `Mở hàng đợi invite`.
-   Verified enqueue body:
    -   `campaign_id: invite_june`.
    -   `account_id: bot_1`.
    -   `limit: 10`, `delay_ms: 15000`, `jitter_ms: 5000`.
-   Verified Queue filters:
    -   `Campaign ID`: `invite_june`.
    -   `Lọc loại`: `send_message`.
    -   `Lọc trạng thái`: `approved`.
    -   Visible table row: `act_invite`.
    -   Hidden unrelated row: `act_post`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-invite-queue-handoff-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-invite-queue-handoff-tablet-768.png`
    -   `docs/frontend-qa/ui-next-invite-queue-handoff-mobile-390.png`

## Accessibility And Production Checks

-   `Mở hàng đợi invite` is a native button with visible text and a lucide icon.
-   Queue filters remain labeled native inputs/selects after handoff.
-   The queue table remains inside the existing responsive horizontal table wrapper on mobile.
-   Loading, empty, and success messaging reuse the existing workbench message panel.
-   Browser console had 0 warnings and 0 errors during the checked workflow.

## Known Limitations

-   Browser QA used mocked invite and queue responses to avoid creating real queue actions.
-   The handoff follows the current backend behavior where approved invite workflow candidates create `send_message`
    actions with `approved` status. It does not add `invite_group` execution behavior.

## UI Next Invite Cluster Mapping Workflow

Date: 2026-06-24

## Request Summary

Continue integrating legacy invite workflow behavior into `/ui-next` by allowing candidate generation from a
source/target cluster instead of requiring exact group IDs.

## Implementation Summary

-   Added safe GET loading of invite source groups and target groups in `Chiến dịch -> Kéo thành viên`.
-   Added `Cụm vận hành` selection based on `canonical_cluster` values from source and target datasets.
-   When source/target ID textareas are blank, the workbench derives active source group IDs and non-paused target group
    IDs from the selected cluster.
-   Manual source/target ID textareas remain the explicit override.
-   Cluster selection does not enqueue, approve, or run actions.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/InviteWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/InviteWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-invite-cluster-mapping-desktop-1440.png`
-   `docs/frontend-qa/ui-next-invite-cluster-mapping-tablet-768.png`
-   `docs/frontend-qa/ui-next-invite-cluster-mapping-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because the `Cụm vận hành` option did not exist, then passed after implementation.
-   Full `ui-next` tests passed with 27 files and 129 tests.
-   Browser QA opened `http://localhost:3324/ui-next?qa=invite-cluster-mapping-20260624`, selected
    `Chiến dịch -> Kéo thành viên`, selected cluster `food`, and clicked `Xem thử ứng viên`.
-   Browser QA verified the dry-run body included `source_group_ids: ["src_food_1"]` and
    `target_group_ids: ["tg_food_1", "tg_food_2"]`, excluding paused source/target groups.
-   Browser QA verified no `/enqueue-approved` calls and no `/run-next` calls.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow.

## Commands Run And Results

-   `npm --prefix ui-next run test -- InviteWorkbench.test.tsx -t "generates candidates from a selected source and target cluster"`:
    failed first, then passed.
-   `npm --prefix ui-next run test -- InviteWorkbench.test.tsx`: passed, 3 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 129 tests.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Kéo thành viên`.
-   Verified cluster state:
    -   `Cụm vận hành`: `food`.
    -   Cluster count text: `Cụm food: 1 nguồn / 2 đích.`
    -   Dry-run message: `Dry-run hoàn tất: 3 ứng viên.`
    -   API body: `dry_run: true`, cluster-derived source/target IDs.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-invite-cluster-mapping-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-invite-cluster-mapping-tablet-768.png`
    -   `docs/frontend-qa/ui-next-invite-cluster-mapping-mobile-390.png`

## Accessibility And Production Checks

-   Cluster, campaign, status, limit, source IDs, target IDs, and account IDs remain labeled form controls.
-   The new cluster helper text is plain text and wraps naturally on mobile.
-   The workflow preserves the existing dry-run and pending-save buttons with visible labels and icons.
-   Empty candidate table state remains visible after dry-run when no candidates are returned by the mocked list.

## Known Limitations

-   Browser QA used mocked source/target group data; no real Zalo scan, invite, or send action was executed.
-   Cluster mapping only applies when both source and target ID textareas are blank. Manual IDs intentionally override the
    selected cluster.

## UI Next Message Campaign Queue Handoff Workflow

Date: 2026-06-24

## Request Summary

Continue integrating the new message-campaign workflow by letting operators open the filtered queue review directly
from loaded campaign stats.

## Implementation Summary

-   Added `Mở hàng đợi campaign` to the `Chiến dịch -> Nhắn tin` stats panel when the page can open queue review.
-   The handoff passes `campaignId`, `type: send_message`, and a status filter derived from campaign stats.
-   If queued actions remain, the Queue workbench opens with `status=queued`; if queued is `0` and approved actions exist,
    it opens with `status=approved`.
-   Reused the existing `QueueWorkbench` filters and did not add any backend route or mutation behavior.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-campaign-queue-handoff-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-campaign-queue-handoff-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-campaign-queue-handoff-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because `Mở hàng đợi campaign` did not exist, then passed after implementation.
-   Full `ui-next` tests passed with 27 files and 128 tests.
-   Browser QA opened `http://localhost:3324/ui-next?qa=message-campaign-queue-handoff-20260624`, selected
    `Chiến dịch -> Nhắn tin`, loaded `mkt_queue` stats with `0 queued / 3 approved`, clicked
    `Mở hàng đợi campaign`, and verified Queue Workbench filters.
-   Browser QA verified only `GET /phase1/message-campaigns/mkt_queue` and `GET /phase1/action-queue` were called.
-   Browser QA verified no `/approve`, no `/run-next`, and no POST calls during the handoff.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow.

## Commands Run And Results

-   `npm --prefix ui-next run test -- MessageWorkbench.test.tsx -t "opens queue review from loaded message campaign stats"`:
    failed first, then passed.
-   `npm --prefix ui-next run test -- MessageWorkbench.test.tsx`: passed, 6 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 128 tests.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Nhắn tin` -> `Mở hàng đợi campaign`.
-   Verified Queue filters:
    -   `Campaign ID`: `mkt_queue`.
    -   `Lọc loại`: `send_message`.
    -   `Lọc trạng thái`: `approved`.
    -   Visible table row: `act_approved`.
    -   Hidden rows: `act_queued`, `act_other`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-campaign-queue-handoff-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-campaign-queue-handoff-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-campaign-queue-handoff-mobile-390.png`

## Accessibility And Production Checks

-   Handoff is a native button with visible label and lucide icon.
-   Queue filters remain labeled native inputs/selects.
-   The queue table stays inside the existing responsive table wrapper.
-   Existing Queue Workbench `Run next` control is still visible after handoff; this slice does not trigger it.

## Known Limitations

-   Browser QA used mocked stats and queue data; no real Zalo action was executed.
-   The handoff does not add new approval or sending behavior. It only opens the existing queue review with filters.

## UI Next Message Campaign Approve Workflow

Date: 2026-06-24

## Request Summary

Continue integrating legacy message-campaign functionality into `/ui-next` by adding a safe campaign-level approve
action for queued direct-message actions.

## Implementation Summary

-   Added typed support for `POST /phase1/message-campaigns/:campaignId/approve`.
-   Added `Duyệt campaign` in `Chiến dịch -> Nhắn tin` after campaign stats are loaded.
-   The action updates the stats panel from the approve response and reports the number of approved actions.
-   Added a compact `queued / approved` status badge before and after approval.
-   Disabled the approve button when `by_status.queued` reaches `0`.
-   Kept campaign run/send behavior out of scope; this workflow does not call `/run-next`.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-campaign-approve-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-campaign-approve-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-campaign-approve-mobile-390.png`

## Validation Status

-   Targeted TDD checks failed first because `campaignApi.approveMessageCampaign` and the approve UI did not exist, then
    passed after implementation.
-   A follow-up TDD check failed first because the approve button stayed enabled when `queued = 0`; it now passes and the
    button disables after approval.
-   Browser QA opened `http://localhost:3324/ui-next?qa=message-campaign-approve-final-20260624`, selected
    `Chiến dịch -> Nhắn tin`, mocked message-campaign stats, entered `Campaign ID = mkt_queue`, refreshed stats, and
    clicked `Duyệt campaign`.
-   Browser QA verified only `GET /phase1/message-campaigns/mkt_queue` and
    `POST /phase1/message-campaigns/mkt_queue/approve` were called, with approve body `{}`.
-   Browser QA verified no `/run-next` calls, no unexpected `console.error`, no warnings, and no window error or
    unhandled-rejection events during the workflow.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow.

## Commands Run And Results

-   `npm --prefix ui-next run test -- campaignApi.test.ts -t "approves queued message campaign"`: failed first, then
    passed.
-   `npm --prefix ui-next run test -- MessageWorkbench.test.tsx -t "approves a loaded message campaign"`: failed first,
    then passed.
-   `npm --prefix ui-next run test -- campaignApi.test.ts`: passed, 13 tests.
-   `npm --prefix ui-next run test -- MessageWorkbench.test.tsx`: passed, 5 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 127 tests.
-   `npm --prefix ui-next run typecheck`: passed.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: initially caught one unused test mock parameter, then passed after the test cleanup.
-   `bun run build`: passed; regenerated `src/apis.ts`.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Nhắn tin`.
-   Verified approve state:
    -   Before approve: `2 queued / 1 approved`.
    -   After approve: `0 queued / 3 approved`.
    -   Confirmation message: `Đã duyệt 2 action đang chờ.`
    -   `Duyệt campaign` disabled after queued actions reached `0`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-campaign-approve-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-campaign-approve-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-campaign-approve-mobile-390.png`

## Accessibility And Production Checks

-   The stats panel retains `aria-label="Số liệu chiến dịch tin nhắn"`.
-   Approve and refresh are native buttons with visible labels and lucide icons.
-   Campaign input remains a labeled form control.
-   The account stats table stays inside the existing horizontal table wrapper on mobile.
-   Loading, success, empty, and API error states are covered by the existing workbench message panel and tests.

## Known Limitations

-   Browser QA used mocked API responses; no real Zalo send or queue mutation was executed.
-   Campaign-level run-next/send controls remain intentionally out of scope until there is a separate safety design.
-   Local `playwright` and `@playwright/test` packages are not installed in this repo; visual QA used the available
    Playwright MCP browser tool.

## UI Next Message Campaign Stats Workflow

Date: 2026-06-24

## Request Summary

Continue integrating legacy message-campaign functionality into `/ui-next` by adding a safe read-only stats panel for
queued message campaigns.

## Implementation Summary

-   Added typed support for `GET /phase1/message-campaigns` and `GET /phase1/message-campaigns/:campaignId`.
-   Added `Làm mới số liệu` in `Chiến dịch -> Nhắn tin`.
-   Rendered campaign total targets/actions, pending/sent/failed/skipped counts, status breakdown, updated time, and
    per-account stats.
-   Kept the slice read-only. No approve, run-next, or message send behavior was added.
-   Added responsive styling for the stats panel header and reused existing badges/table wrappers.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-campaign-stats-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-campaign-stats-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-campaign-stats-mobile-390.png`

## Validation Status

-   Targeted TDD checks failed first because `campaignApi.messageCampaignStats` and `Làm mới số liệu` did not exist,
    then passed after implementation.
-   Browser QA opened `http://localhost:3324/ui-next`, selected `Chiến dịch -> Nhắn tin`, mocked message-campaign stats,
    entered `Campaign ID = mkt_queue`, and clicked `Làm mới số liệu`.
-   Browser QA verified only `GET /phase1/message-campaigns/mkt_queue` was called.
-   Browser QA verified no POST calls, no `/approve` calls, and no `/run-next` calls during stats refresh.
-   Browser QA verified visible stats: `mkt_queue`, `5 mục tiêu / 6 action`, `3 đang chờ`, `2 đã gửi`, `1 lỗi`, and
    account rows including `bot1` with `2 chờ / 2 gửi / 0 lỗi`.
-   Empty-state QA verified an empty stats list shows `Chưa có hàng đợi chiến dịch tin nhắn.`
-   Error-state QA verified a mocked stats API failure surfaces `message stats unavailable for QA`; the forced 500 console
    entry was classified as test-induced, with no unexpected console warnings/errors.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow and visible stats.

## Commands Run And Results

-   `npm --prefix ui-next run test -- campaignApi.test.ts -t "loads message campaign stats"`: failed first, then passed.
-   `npm --prefix ui-next run test -- MessageWorkbench.test.tsx -t "loads read-only message campaign stats"`: failed
    first, then passed.
-   `npm --prefix ui-next run test -- campaignApi.test.ts MessageWorkbench.test.tsx`: passed, 16 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 125 tests.
-   `npm --prefix ui-next run build`: initially failed on union narrowing, then passed after adding an explicit type
    predicate.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts` with no content diff.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Nhắn tin`.
-   Verified stats refresh state:
    -   `Campaign ID`: `mkt_queue`.
    -   Endpoint: `GET /phase1/message-campaigns/mkt_queue`.
    -   Write calls: none.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-campaign-stats-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-campaign-stats-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-campaign-stats-mobile-390.png`

## Accessibility And Production Checks

-   The stats panel has an accessible label: `Số liệu chiến dịch tin nhắn`.
-   Refresh is a native button with a visible label and refresh icon.
-   Campaign input remains a labeled form control.
-   The account stats table stays inside the existing horizontal table wrapper on mobile.

## Known Limitations

-   Browser QA used mocked stats responses; no real Zalo send or queue mutation was executed.
-   This slice does not port legacy campaign-level approve/run controls. Those remain intentionally out of scope pending a
    separate safety design.

## UI Next Queue Filter Summary Workflow

Date: 2026-06-24

## Request Summary

Continue making the new queue review workflow usable by showing a compact summary of the currently filtered queue
results before operators select or approve rows.

## Implementation Summary

-   Added a `Tóm tắt kết quả lọc` region below the queue bulk controls.
-   Shows `Kết quả lọc X/Y action`, queued count inside the active filter, and failed/blocked count inside the active
    filter.
-   Reused existing `Badge` styling and the wrapping bulk-panel layout so the controls stay compact on mobile.
-   Left global KPI cards unchanged; they still show whole-queue health, while the new summary explains the filtered
    table state.
-   Did not add or change any execution behavior. The summary is read-only and does not call approve or run-next.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-queue-filter-summary-desktop-1440.png`
-   `docs/frontend-qa/ui-next-queue-filter-summary-tablet-768.png`
-   `docs/frontend-qa/ui-next-queue-filter-summary-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because `Tóm tắt kết quả lọc` did not exist, then passed after implementation.
-   Browser QA opened `http://localhost:3324/ui-next`, selected `Chiến dịch -> Hàng đợi/Kiểm lỗi`, mocked three queue
    rows, filtered to `Campaign ID = mkt_queue`, `Lọc trạng thái = queued`, and `Lọc loại = send_message`.
-   Browser QA verified summary text: `Kết quả lọc 1/3 action`, `1 queued trong lọc`, and `0 lỗi/chặn trong lọc`.
-   Browser QA verified `act_post` was hidden by the filter, `Chọn kết quả lọc` selected only one visible action, and
    `Duyệt đã chọn` called only `/phase1/action-queue/act_msg/approve`.
-   Browser QA verified no `/phase1/action-queue/run-next` calls during summary, selection, or approval checks.
-   Empty-state QA verified search with no matching action shows `Kết quả lọc 0/3 action` and `Không có action phù hợp.`
-   Error-state QA verified a mocked queue API failure shows `queue unavailable for QA` and `Kết quả lọc 0/0 action`;
    the forced 500 console entry was classified as test-induced, with no unexpected console warnings/errors.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow, visible summary
    badges, visible bulk controls, and table overflow contained inside `.table-wrap`.

## Commands Run And Results

-   `npm --prefix ui-next run test -- QueueWorkbench.test.tsx -t "summarizes filtered"`: failed first, then passed.
-   `npm --prefix ui-next run test -- QueueWorkbench.test.tsx`: passed, 4 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 123 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck and Vite production build.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts` with no content diff.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Hàng đợi/Kiểm lỗi`.
-   Verified filter state:
    -   `Campaign ID`: `mkt_queue`.
    -   `Lọc trạng thái`: `queued`.
    -   `Lọc loại`: `send_message`.
-   Verified result summary:
    -   `Kết quả lọc 1/3 action`.
    -   `1 queued trong lọc`.
    -   `0 lỗi/chặn trong lọc`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-filter-summary-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-filter-summary-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-filter-summary-mobile-390.png`

## Accessibility And Production Checks

-   The new summary region has an accessible label: `Tóm tắt kết quả lọc`.
-   The visible text uses native badge text, not icon-only controls.
-   Existing labeled form inputs and native buttons remain unchanged.
-   The summary wraps at small widths and stays above the wide queue table on mobile.

## Known Limitations

-   Browser QA used mocked endpoint responses; no real Zalo queue mutation or send was executed.
-   The mocked happy-path approval reload kept the test row visually queued because the mock source data stayed static;
    production behavior depends on the backend returning refreshed action statuses.

## UI Next Queue Filtered Selection Workflow

Date: 2026-06-24

## Request Summary

Continue making the new queue review usable by adding a visible way to select the currently filtered queue actions
before bulk approval.

## Implementation Summary

-   Added `Chọn kết quả lọc` to the queue bulk panel.
-   Added `Bỏ chọn` beside the existing selected-count badge and `Duyệt đã chọn` action.
-   Reused the existing filtered `visibleIds` list so hidden campaign/type/status results are not selected.
-   Kept bulk approval explicit; selecting filtered rows does not approve or run anything by itself.
-   Kept execution behavior unchanged: running still requires existing per-action or account run-next controls.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-queue-select-filtered-desktop-1440.png`
-   `docs/frontend-qa/ui-next-queue-select-filtered-tablet-768.png`
-   `docs/frontend-qa/ui-next-queue-select-filtered-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because `Chọn kết quả lọc` did not exist, then passed after implementation.
-   Browser QA opened `http://localhost:3324/ui-next`, selected `Chiến dịch -> Hàng đợi/Kiểm lỗi`, mocked queue rows,
    filtered to `Campaign ID = mkt_queue`, `Lọc trạng thái = queued`, and `Lọc loại = send_message`.
-   Browser QA verified `Chọn kết quả lọc` selected only `act_msg`, did not include hidden `act_post`, and `Duyệt đã chọn`
    called only `/phase1/action-queue/act_msg/approve`.
-   Browser QA verified no `/phase1/action-queue/run-next` calls during selection or approval.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow, no clipped
    controls, visible bulk controls, and zero console warnings/errors.

## Commands Run And Results

-   `npm --prefix ui-next run test -- QueueWorkbench.test.tsx -t "selects only filtered"`: failed first, then passed.
-   `npm --prefix ui-next run test -- QueueWorkbench.test.tsx`: passed, 3 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 122 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck and Vite production build.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts` with no content diff.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Hàng đợi/Kiểm lỗi`.
-   Verified filter state:
    -   `Campaign ID`: `mkt_queue`.
    -   `Lọc trạng thái`: `queued`.
    -   `Lọc loại`: `send_message`.
-   Verified selection state: `Chọn kết quả lọc` selected one visible action and `Bỏ chọn` remained available.
-   Verified approval state: `Đã duyệt 1/1 action đã chọn.` after approving.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-select-filtered-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-select-filtered-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-select-filtered-mobile-390.png`

## Accessibility And Production Checks

-   New controls are native buttons with visible Vietnamese labels.
-   Disabled state is used when there are no visible rows or no selected rows.
-   The buttons live in the existing queue bulk panel, so they stay accessible before the wide table on mobile.
-   The selection flow does not call execution endpoints.

## Known Limitations

-   This slice improves selecting and approving filtered review rows. It does not add direct campaign-level run controls
    from the legacy UI; those should require a separate explicit safety design if added later.
-   Browser QA used mocked endpoint responses; no real Zalo send or queue mutation was executed.

## UI Next Message Queue Handoff Workflow

Date: 2026-06-24

## Request Summary

Continue making the new campaign UI usable end-to-end by linking message campaign queue creation directly into the
existing queue review workflow.

## Implementation Summary

-   Added shared queue filter state in `CampaignPage`.
-   Added `Mở hàng đợi kiểm lỗi` after a message campaign queue is created.
-   Opening the handoff switches to `Hàng đợi/Kiểm lỗi` with `campaignId`, `status: queued`, and `type: send_message`
    preloaded.
-   Kept manual clicks on the `Hàng đợi/Kiểm lỗi` goal card as an unfiltered broad queue view.
-   Did not add approve/run behavior to the message form; review and execution stay in the queue workbench.

## Files Changed

-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-queue-handoff-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-queue-handoff-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-queue-handoff-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because `Mở hàng đợi kiểm lỗi` did not exist after queue creation, then passed after
    implementation.
-   Browser QA opened `http://localhost:3324/ui-next`, selected `Chiến dịch -> Nhắn tin`, dry-ran a UID placeholder row,
    created a safe message queue, clicked `Mở hàng đợi kiểm lỗi`, and verified the queue screen filters.
-   Browser QA verified `Campaign ID = mkt_queue`, `Lọc loại = send_message`, `Lọc trạng thái = queued`, `act_msg`
    visible, and unrelated `act_post` hidden.
-   Browser QA verified no approve calls and no `/phase1/action-queue/run-next` calls during handoff.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow, no clipped
    controls, visible queue filters, and zero console warnings/errors.

## Commands Run And Results

-   `npm --prefix ui-next run test -- CampaignPage.test.tsx -t "opens the queue workbench filtered"`: failed first, then
    passed.
-   `npm --prefix ui-next run test -- CampaignPage.test.tsx`: passed, 3 tests.
-   `npm --prefix ui-next run test -- MessageWorkbench.test.tsx`: passed, 3 tests.
-   `npm --prefix ui-next run test -- QueueWorkbench.test.tsx`: passed, 2 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 121 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck and Vite production build.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts` with no content diff.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Nhắn tin` -> `Mở hàng đợi kiểm lỗi`.
-   Verified request body:
    -   Dry-run request keeps `dry_run: true`.
    -   Queue request sends `dry_run: false` and `auto_approve: false`.
-   Verified queue filter state:
    -   `Campaign ID`: `mkt_queue`.
    -   `Lọc trạng thái`: `queued`.
    -   `Lọc loại`: `send_message`.
-   Verified table state: `act_msg` visible and `act_post` hidden.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-queue-handoff-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-queue-handoff-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-queue-handoff-mobile-390.png`

## Accessibility And Production Checks

-   The handoff is a native button with visible Vietnamese label text.
-   Queue review form controls keep visible labels and focusable native inputs/selects.
-   The mobile queue table remains inside the existing table scroll wrapper, avoiding page-level horizontal overflow.
-   The handoff does not execute destructive send behavior; approval/run controls remain isolated in queue review.

## Known Limitations

-   This slice improves handoff into queue review only. Campaign-level approve-all and run-next-by-campaign routes still
    exist only in the legacy UI/backend path unless a later slice intentionally adds them to UI Next with explicit safety
    confirmation.
-   Browser QA used mocked endpoint responses; no real Zalo message send or queue mutation was executed.

## UI Next Message Queue Creation Workflow

Date: 2026-06-24

## Request Summary

Continue integrating legacy message campaign behavior into `/ui-next` by adding a safe queue creation step after the
personalized dry-run workflow.

## Implementation Summary

-   Added `campaignApi.createMessageCampaign()` for the existing `POST /phase1/message-campaigns` backend route.
-   Forced queue creation requests from UI Next to include `dry_run: false` and `auto_approve: false`.
-   Reused the dry-run request builder so queue creation carries the same campaign ID, UID audience, account IDs,
    limits, `template_rows`, and `attachment_paths`.
-   Added `Tạo hàng đợi chờ duyệt` to `Chiến dịch -> Nhắn tin`.
-   Rendered the returned queue count and first action statuses in the preview panel after queue creation.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-queue-create-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-queue-create-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-queue-create-mobile-390.png`

## Validation Status

-   Targeted API TDD check failed first because `campaignApi.createMessageCampaign` did not exist, then passed after
    implementation.
-   Targeted workbench TDD check failed first because `Tạo hàng đợi chờ duyệt` did not exist, then passed after
    implementation.
-   Browser QA opened `http://localhost:3324/ui-next`, selected `Chiến dịch -> Nhắn tin`, mocked only message campaign
    and action-run endpoints, dry-ran one UID placeholder row, then created the review queue.
-   Browser QA verified two message campaign requests: the first with `dry_run: true`, the second with `dry_run: false`
    and `auto_approve: false`.
-   Browser QA verified no approve endpoint calls and no `/phase1/action-queue/run-next` calls.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 showed the rendered preview and queue result with no
    page-level horizontal overflow, no clipped controls, and zero console warnings/errors.

## Commands Run And Results

-   `npm --prefix ui-next run test -- campaignApi.test.ts -t "creates a message campaign queue"`: failed first, then
    passed.
-   `npm --prefix ui-next run test -- MessageWorkbench.test.tsx -t "creates queued message campaign"`: failed first, then
    passed.
-   `npm --prefix ui-next run test -- MessageWorkbench.test.tsx`: passed, 3 tests.
-   `npm --prefix ui-next run test -- campaignApi.test.ts`: passed, 11 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 120 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck and Vite production build.
-   `bun run lint`: passed.
-   `bun run build`: passed; regenerated `src/apis.ts` with no content diff.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Nhắn tin`.
-   Verified request body:
    -   Dry-run request keeps `dry_run: true` and does not include `auto_approve`.
    -   Queue request sends `dry_run: false` and `auto_approve: false`.
    -   Queue request keeps `uids: ["123"]`, `template_rows` with `Tên nhóm: STARLAKE`, and
        `attachment_paths: ["D:/assets/post-a.png"]`.
-   Verified rendered preview text: `Tin cho STARLAKE`.
-   Verified queue confirmation: `Đã tạo 1 job nhắn tin chờ duyệt` and `act_1: queued`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-queue-create-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-queue-create-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-queue-create-mobile-390.png`

## Accessibility And Production Checks

-   The new queue command is a native button with visible text and disabled state tied to the existing busy state.
-   Existing visible labels are reused for all request inputs.
-   Queue creation is blocked when unresolved placeholders remain.
-   The queue result uses the existing preview card structure and wraps cleanly on mobile.

## Known Limitations

-   This slice creates review queue items only. Approving and running message queue actions remains in the existing
    `Hàng đợi/Kiểm lỗi` workflow until a later UI Next parity slice migrates those controls into the message workbench.
-   Browser QA used mocked endpoint responses; no real Zalo message send or queue mutation was executed.

## UI Next Message Placeholder Rows Workflow

Date: 2026-06-24

## Request Summary

Continue integrating legacy campaign tools into `/ui-next` by adding per-UID spreadsheet placeholder rows and
attachment paths to the safe message-campaign dry-run workflow.

## Implementation Summary

-   Added UID placeholder rows to `Chiến dịch -> Nhắn tin`, using the shared CSV/TSV/JSON parser.
-   Let the dry-run use `zalo_uid` or `uid` values from placeholder rows when the manual UID list is empty.
-   Sent parsed rows as `template_rows` and attachment paths as `attachment_paths` to `POST /phase1/message-campaigns`.
-   Treated parsed row headers as valid frontend template variables so `{{Tên nhóm}}`, `{{Ghi chú}}`, and similar sheet
    headers no longer show as unresolved before dry-run.
-   Displayed returned attachment count and paths in the dry-run preview panel.

## Files Changed

-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-placeholder-attachments-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-placeholder-attachments-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-placeholder-attachments-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because `UID placeholder rows CSV/TSV/JSON` did not exist, then passed after
    implementation.
-   `MessageWorkbench.test.tsx` passed with 2 tests.
-   UI Next build/typecheck passed before browser QA.
-   Browser QA opened `http://localhost:3324/ui-next`, selected `Chiến dịch -> Nhắn tin`, mocked only
    `/phase1/message-campaigns`, pasted one UID row, left UID list empty, added two attachment paths, and verified the
    dry-run request body and rendered preview.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow, no clipped
    controls, visible placeholder-row state, visible attachment state, and zero console warnings/errors.

## Commands Run And Results

-   `npm --prefix ui-next run test -- MessageWorkbench.test.tsx -t "UID placeholder rows"`: failed first, then passed.
-   `npm --prefix ui-next run test -- MessageWorkbench.test.tsx`: passed, 2 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 118 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Nhắn tin`.
-   Verified request body:
    -   `uids: ["123"]` derived from the `zalo_uid` placeholder row.
    -   `template_rows` containing `zalo_uid`, `Tên nhóm`, and `Ghi chú`.
    -   `attachment_paths` containing `D:/assets/post-a.png` and `D:/assets/post-b.png`.
    -   `dry_run: true`.
-   Verified rendered preview text: `Tin cho STARLAKE - Ưu tiên deal sáng - 123`.
-   Verified attachment preview text: `Attachments: 2`.
-   Verified no approve or action-run API calls.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-placeholder-attachments-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-placeholder-attachments-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-placeholder-attachments-mobile-390.png`

## Accessibility And Production Checks

-   New UID rows and attachment controls use visible native labels.
-   Parse errors are visible before the dry-run request is sent.
-   The dry-run button remains the only command in this slice; no queue approval or send execution was added.
-   The new placeholder block reuses existing workbench panel styling and wraps cleanly on mobile.

## Known Limitations

-   This slice extends dry-run only. Creating, approving, and running message-campaign queues in `/ui-next` remains a
    separate parity step.
-   Browser QA used mocked endpoint responses; no real Zalo message send or queue mutation was executed.

## UI Next Post Sheet URL Import Workflow

Date: 2026-06-24

## Request Summary

Continue integrating legacy group-post functionality into `/ui-next` by restoring placeholder-row import from a public
Google Sheet/CSV URL for reviewable group post queues.

## Implementation Summary

-   Added typed `templateSheetRows` API wiring for the existing `POST /phase1/template-sheet/rows` backend route.
-   Added `Placeholder Sheet URL`, row limit, loading state, and import feedback inside the existing post placeholder
    data block.
-   Converted imported headers and rows into TSV, then reused the same textarea/parser path as manual CSV/TSV/JSON paste.
-   Kept preview, unresolved-placeholder blocking, and queued `payload.template_variables` on the existing shared
    placeholder-row path.
-   Preserved queue-only safety: browser QA confirmed no approve or run-next API calls.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-sheet-url-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-sheet-url-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-sheet-url-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because `Placeholder Sheet URL` did not exist, then passed after implementation.
-   `PostWorkbench.test.tsx` passed with 12 tests.
-   UI Next build/typecheck passed before browser QA.
-   Browser QA opened `http://localhost:3324/ui-next`, mocked only the touched endpoints, loaded placeholder rows from
    URL, verified TSV import into the textarea, rendered the resolved preview, and created one queued `post_group`
    request with imported row variables.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no page-level horizontal overflow, no clipped
    controls, visible import feedback, visible preview, and zero console warnings/errors.

## Commands Run And Results

-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx -t "loads placeholder rows from a sheet URL"`: failed first,
    then passed.
-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx`: passed, 12 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 117 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Đăng bài`.
-   Mocked endpoint request:
    -   `POST /phase1/template-sheet/rows` with `spreadsheet_url:
"https://docs.google.com/spreadsheets/d/demo/edit#gid=0"` and `limit: 1000`.
-   Verified imported textarea value:
    `Nhóm Zalo final\tCTA/chuyển đổi\nNhom An Lanh\tĐặt lịch trước 20h`.
-   Verified rendered preview text: `CTA Đặt lịch trước 20h cho Nhom An Lanh`.
-   Verified queue request payload contained `type: "post_group"`, `target_id: "src_match"`, raw template
    `payload.message`, and `payload.template_variables["CTA/chuyển đổi"] = "Đặt lịch trước 20h"`.
-   Verified no calls to `/phase1/action-queue/run-next` or action approve routes.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-sheet-url-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-sheet-url-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-sheet-url-mobile-390.png`

## Accessibility And Production Checks

-   URL and row-limit inputs use visible native labels.
-   The import command is a semantic button with the existing refresh icon.
-   Loading, empty URL, import error, and success messages are visible text in the placeholder block.
-   The URL import path writes into the editable textarea, so operators can inspect or correct imported rows before
    queue creation.

## Known Limitations

-   Browser QA used mocked endpoint responses; no external Google Sheet was fetched during QA.
-   Private sheets still require copy/paste or a public CSV export, matching the backend endpoint's current permission
    model.

## UI Next Post Placeholder Rows Workflow

Date: 2026-06-24

## Request Summary

Continue integrating legacy group-post parity into `/ui-next` by supporting pasted placeholder rows so MKT can prepare
CSV/TSV/JSON values by date/time, preview resolved copy, and queue posts for review.

## Implementation Summary

-   Added a lightweight CSV/TSV/JSON parser for pasted placeholder rows in `workbenchUtils`.
-   Added group-row matching by source group ID first, then by the selected match column such as `Nhóm Zalo final`.
-   Merged pasted row values with source-group and workbook variables before post preview and queue creation.
-   Added a compact `Dữ liệu placeholder` block to `Chiến dịch -> Đăng bài` with match-column input, row count, and parse
    error feedback.
-   Preserved queue-only safety: unresolved placeholders block queue creation, and no approve/run API is called.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/workbenchUtils.ts`
-   `ui-next/src/features/campaigns/workbenches/workbenchUtils.test.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-placeholder-rows-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-placeholder-rows-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-placeholder-rows-mobile-390.png`

## Validation Status

-   Targeted TDD checks failed first for missing parser exports and missing placeholder-row UI, then passed after
    implementation.
-   Full UI test suite passed with 27 files and 116 tests.
-   Browser QA mocked accounts, source groups, workbook plan loading, and action queue creation. The flow pasted a TSV
    row with `CTA/chuyển đổi`, rendered the personalized preview, and queued one `post_group` action with row variables
    inside `payload.template_variables`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no console errors/warnings, no page-level
    horizontal overflow, visible preview, visible placeholder OK state, and visible queue confirmation.

## Commands Run And Results

-   `npm --prefix ui-next run test -- workbenchUtils.test.ts -t "parses pasted placeholder rows"`: failed first, then
    passed.
-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx -t "uses pasted placeholder rows"`: failed first, then
    passed.
-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx`: passed, 11 tests.
-   `npm --prefix ui-next run test -- workbenchUtils.test.ts`: passed, 6 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 116 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Đăng bài`.
-   Pasted placeholder data:
    `Nhóm Zalo final\tCTA/chuyển đổi\nNhom An Lanh\tĐặt deal hôm nay`.
-   Verified preview text: `CTA Đặt deal hôm nay cho Nhom An Lanh`.
-   Verified queue request payload:
    -   `POST /phase1/action-queue` with `type: "post_group"`, `target_type: "group"`, `target_id: "src_match"`,
        `campaign_id: "post_june"`, raw template `payload.message`, and `payload.template_variables` containing
        `source_group_id`, `source_group_name`, `Nhóm Zalo final`, and `CTA/chuyển đổi`.
-   Verified no calls to `/phase1/action-queue/run-next` or action approve routes.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-placeholder-rows-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-placeholder-rows-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-placeholder-rows-mobile-390.png`

## Accessibility And Production Checks

-   Native labels remain intact for match-column and placeholder-data controls.
-   Parse errors and unresolved placeholders are shown before the action queue API is called.
-   The placeholder block uses the existing workbench panel styling and wraps safely on mobile.
-   The rendered preview remains visible text in the validation panel.

## Known Limitations

-   Browser QA used mocked endpoints; no live Zalo post action was created or run.
-   This slice supports pasted CSV/TSV/JSON placeholder rows. Direct "nạp sheet từ URL" remains for a later slice.

## UI Next Workbook Template Variables Workflow

Date: 2026-06-24

## Request Summary

Continue integrating legacy workbook posting into `/ui-next` by carrying workbook placeholder variables through preview
and queued `post_group` actions.

## Implementation Summary

-   Added legacy-compatible template variable normalization in `workbenchUtils`.
-   Applying a workbook schedule row now stores per-group template variables from workbook group metadata, overview,
    detailed plan, schedule row fields, and matched app-group IDs.
-   Queue creation merges source-group base variables with workbook variables and sends them as
    `payload.template_variables` when the post message contains `{{placeholder}}` tokens.
-   Queue creation is blocked when selected groups still have unresolved placeholders, with the missing tokens shown in
    the queue status and validation panel.
-   Added a rendered `Preview đăng nhóm` block in `Preview & validation` so MKT can check the actual resolved copy before
    creating queue jobs.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/workbenchUtils.ts`
-   `ui-next/src/features/campaigns/workbenches/workbenchUtils.test.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-workbook-template-preview-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-workbook-template-preview-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-workbook-template-preview-mobile-390.png`

## Validation Status

-   Targeted TDD checks failed first for missing `template_variables`, unresolved-placeholder queue blocking, normalized
    variable lookup, and rendered post preview; each passed after implementation.
-   Full UI test suite passed with 27 files and 114 tests.
-   Browser QA mocked accounts, source groups, workbook plan loading, and action queue creation. The flow applied a
    workbook template with `{{workbook_group_name}}`, `{{poster_prompt}}`, and normalized `{{CTA/chuyen doi}}`, verified
    the rendered preview, and created one queued `post_group` action with `payload.template_variables`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no console errors/warnings, no page-level
    horizontal overflow, visible preview, visible placeholder OK state, and visible queue confirmation.

## Commands Run And Results

-   `npm --prefix ui-next run test -- workbenchUtils.test.ts -t "ignores resolved placeholders"`: failed first, then
    passed.
-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx -t "queues workbook posts with template variables"`: failed
    first, then passed.
-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx -t "blocks queued workbook posts"`: failed first, then
    passed.
-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx -t "shows rendered workbook post preview"`: failed first,
    then passed.
-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx`: passed, 10 tests.
-   `npm --prefix ui-next run test -- workbenchUtils.test.ts`: passed, 5 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 114 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Đăng bài`.
-   Verified preview text: `Xin Nhom An Lanh - Prompt anh workbook - Dat deal hom nay`.
-   Verified queue request payload:
    -   `POST /phase1/action-queue` with `type: "post_group"`, `target_type: "group"`, `target_id: "src_match"`,
        `campaign_id: "wb_1"`, raw template `payload.message`, and `payload.template_variables` containing
        `workbook_group_name`, `poster_prompt`, normalized `CTA/chuyển đổi`, and `source_group_id`.
-   Verified no calls to `/phase1/action-queue/run-next` or action approve routes.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-workbook-template-preview-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-workbook-template-preview-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-workbook-template-preview-mobile-390.png`

## Accessibility And Production Checks

-   The preview remains in the existing validation panel and uses visible text, not hidden hover-only state.
-   Native form labels remain intact for workbook, account, campaign, group, message, and attachment controls.
-   Missing placeholders are shown before the action queue API is called.
-   The preview block wraps long rendered copy and does not widen the page on mobile.

## Known Limitations

-   Browser QA used mocked endpoints; no live Zalo post action was created or run.
-   This slice renders preview for selected groups and the first few filtered groups only, matching legacy lightweight
    preview behavior.
-   Queue approval/running remains in `Chiến dịch -> Hàng đợi/Kiểm lỗi`.

Date: 2026-06-23

## UI Next Workbook Plan Workflow

Date: 2026-06-24

## Request Summary

Continue integrating the legacy workbook posting flow into `/ui-next` so MKT can load a planned workbook row, apply it
to the post composer, and create a reviewable queue item without copying from the old console.

## Implementation Summary

-   Added typed UI-next workbook plan models for groups, schedule tabs, schedule rows, and matched app groups.
-   Changed the workbook plan API wrapper to return the typed plan instead of an unstructured record.
-   Added a workbook plan block to `Chiến dịch -> Đăng bài` with loaded stats, warnings, group selector, schedule-row
    selector, and an explicit `Áp dòng lịch vào composer` action.
-   Applying a row now copies the row message into `Nội dung đăng nhóm`, defaults `Campaign đăng bài` to the workbook
    group ID, filters to the workbook group name, and selects mapped app groups when present.
-   Preserved queue-only safety: the posting flow still creates queued `post_group` actions only and does not approve or
    run them.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-workbook-plan-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-workbook-plan-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-workbook-plan-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because `Áp dòng lịch vào composer` did not exist, then passed after the workbook
    plan UI was implemented.
-   Full UI test suite passed with 27 files and 110 tests.
-   Browser QA mocked accounts, source groups, workbook plan loading, and action queue creation. The flow loaded one
    workbook group, applied one schedule row, auto-selected `src_match`, and created a queued `post_group` action.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no console errors/warnings, no page-level
    horizontal overflow, visible workbook controls, visible selected mapped group, and visible queue confirmation.

## Commands Run And Results

-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx -t "loads a workbook plan"`: failed first, then passed.
-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx`: passed, 7 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 110 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Đăng bài`.
-   Verified queue request payload:
    -   `POST /phase1/action-queue` with `type: "post_group"`, `target_type: "group"`, `target_id: "src_match"`,
        `campaign_id: "wb_1"`, and `payload.message: "Noi dung tu workbook."`.
-   Verified no calls to `/phase1/action-queue/run-next` or action approve routes.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-workbook-plan-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-workbook-plan-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-workbook-plan-mobile-390.png`

## Accessibility And Production Checks

-   Workbook group and schedule controls use visible labels and native `select` elements.
-   The apply action is a semantic button and does not automatically queue, approve, or post anything.
-   Loading, empty, and warning states are visible through button disabled state, missing-row guard messages, and
    workbook warnings.
-   The workbook block uses existing panel, form, badge, and responsive grid conventions.

## Known Limitations

-   Browser QA used mocked endpoints; no live Zalo post action was created or run.
-   This slice applies the first matching schedule tab from the workbook plan; deeper workbook editing remains outside
    `/ui-next`.
-   Queue approval/running remains in `Chiến dịch -> Hàng đợi/Kiểm lỗi`.

Date: 2026-06-23

## UI Next Post Library Auto-Match Workflow

## Request Summary

Continue reducing manual posting prep in `/ui-next` by auto-selecting the source group when a saved content review row
matches exactly one known group.

## Implementation Summary

-   Added conservative source-group matching for saved content rows applied to the post queue composer.
-   Matching checks normalized Zalo links first and tolerates trailing slash differences.
-   If no link match exists, matching falls back to exact normalized group-name matching only when the match is unique.
-   Applying saved content now auto-selects the matched group only when the operator has not already selected groups.
-   The post queue still requires an explicit click on `Tạo hàng đợi chờ duyệt`; no approve/run action is triggered.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-library-auto-match-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-library-auto-match-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-library-auto-match-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because the matching source-group checkbox stayed unchecked, then passed after
    conservative auto-match was implemented.
-   `PostWorkbench` tests passed with 6 tests.
-   Full UI test suite passed with 27 files and 109 tests.
-   Browser QA mocked a saved content row whose `target_group_link` matched one source group's `source_group_link` with a
    trailing slash difference. The flow applied the row, verified `src_match` was checked without manual checkbox click,
    and created a queued `post_group` action for `src_match`.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no console errors/warnings, no page-level
    horizontal overflow, visible auto-selected group state, and visible queue confirmation.

## Commands Run And Results

-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx -t "selects the matching source group"`: failed first, then
    passed.
-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx`: passed, 6 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 109 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Đăng bài`.
-   Verified queue request payload:
    -   `POST /phase1/action-queue` with `type: "post_group"`, `target_type: "group"`, `target_id: "src_match"`,
        `campaign_id: "content_review_1"`, and `payload.message: "Noi dung da duyet cho nhom an lanh."`.
-   Verified no calls to `/phase1/action-queue/run-next` or action approve routes.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-library-auto-match-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-library-auto-match-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-library-auto-match-mobile-390.png`

## Accessibility And Production Checks

-   Auto-match does not remove any visible control: the source-group checkbox remains visible and selected.
-   The operator can still change search, uncheck the group, or select another group before queueing.
-   Existing labels and semantic buttons are unchanged.

## Known Limitations

-   Browser QA used mocked endpoints; no live Zalo post action was created or run.
-   Auto-match intentionally does not choose a group when link/name matching is ambiguous.
-   Queue approval/running remains in `Chiến dịch -> Hàng đợi/Kiểm lỗi`.

Date: 2026-06-23

## UI Next Post Library To Queue Workflow

## Request Summary

Continue closing `/ui-next` posting workflow gaps by letting MKT-approved saved content feed the group-post queue
composer directly.

## Implementation Summary

-   Added a `Dùng nội dung` action to each saved content review schedule row.
-   Clicking the action copies the row's saved `generated_content` into `Nội dung đăng nhóm`.
-   The same action defaults `Campaign đăng bài` to the saved `content_id` only when the campaign field is empty.
-   Kept the workflow queue-only: the operator still selects groups and explicitly creates queued `post_group` actions;
    no approve or run route is called.
-   Widened the schedule table minimum width so the new action column remains scannable inside the existing responsive
    scroll wrapper.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/superpowers/plans/2026-06-23-ui-next-post-library-to-queue.md`
-   `docs/frontend-qa/ui-next-post-library-queue-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-library-queue-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-library-queue-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first because `Dùng nội dung content_review_1` did not exist, then passed after the UI
    action was implemented.
-   Full UI test suite passed with 27 files and 108 tests.
-   Browser QA mocked accounts, source groups, saved content library, and action queue creation. The flow loaded the
    saved library, applied `content_review_1`, selected `src_1`, and created queued `post_group` actions with the saved
    message.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no console errors/warnings, no page-level
    horizontal overflow, visible schedule action, visible selected group state, and visible queue confirmation.

## Commands Run And Results

-   `npm --prefix ui-next run test -- PostWorkbench.test.tsx -t "applies saved content"`: failed first, then passed.
-   `npm --prefix ui-next run test`: passed, 27 files and 108 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Đăng bài`.
-   Verified queue request payload:
    -   `POST /phase1/action-queue` with `type: "post_group"`, `target_type: "group"`, `target_id: "src_1"`,
        `campaign_id: "content_review_1"`, and `payload.message: "Noi dung da duyet cho MKT."`.
-   Verified no calls to `/phase1/action-queue/run-next` or action approve routes.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-library-queue-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-library-queue-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-library-queue-mobile-390.png`

## Accessibility And Production Checks

-   The new schedule action is a semantic button with an explicit accessible label including the `content_id`.
-   Existing form labels continue to drive the account, campaign, message, attachment, and group controls.
-   The schedule table remains inside `.data-table-wrap`, so the added action column scrolls horizontally on narrow
    screens instead of widening the page.
-   Loading, empty, and error states for the library remain unchanged; saved rows now have an explicit action state.

## Known Limitations

-   Browser QA used mocked endpoints; no live Zalo post action was created or run.
-   This slice does not auto-match saved target group links to source groups; group selection remains explicit.
-   Queue approval/running remains in `Chiến dịch -> Hàng đợi/Kiểm lỗi`.

Date: 2026-06-23

## UI Next Post Group Queue Workflow

## Request Summary

Continue closing parity gaps in `/ui-next` by adding a safe group-post queue composer to `Chiến dịch -> Đăng bài`.

## Implementation Summary

-   Added typed UI-next support for creating action queue items through `POST /phase1/action-queue`.
-   Added a queue-only group post block in the Post workbench with account, campaign, group search, group selection,
    message, and attachment controls.
-   Loaded existing source groups into the post composer so operators can choose real app group IDs.
-   Preserved safety: this workflow creates `post_group` actions in `queued` state only and does not approve or run them.
-   Kept MKT content review and saved schedule inspection intact in the same `Đăng bài` screen.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-post-group-queue-desktop-1440.png`
-   `docs/frontend-qa/ui-next-post-group-queue-tablet-768.png`
-   `docs/frontend-qa/ui-next-post-group-queue-mobile-390.png`

## Validation Status

-   Targeted TDD checks failed first against missing `createAction` and missing post queue UI, then passed with 14 tests.
-   Full UI test suite passed with 27 files and 107 tests.
-   Browser QA mocked accounts, source groups, and action queue creation, selected two groups, created two queued
    `post_group` actions, and verified no approve/run-next requests were issued.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no console warnings/errors, no page-level
    horizontal overflow, no undersized controls, visible queue confirmation, and visible selected group state.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/campaigns/campaignApi.test.ts src/features/campaigns/workbenches/PostWorkbench.test.tsx`: failed first, then passed with 14 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 107 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Đăng bài`.
-   Verified queue requests:
    -   `POST /phase1/action-queue` with `type: "post_group"`, `target_type: "group"`, `target_id: "src_1"`.
    -   `POST /phase1/action-queue` with `type: "post_group"`, `target_type: "group"`, `target_id: "src_2"`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-post-group-queue-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-group-queue-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-group-queue-mobile-390.png`

## Accessibility And Production Checks

-   Queue controls use visible labels.
-   Group checkboxes use explicit labels such as `Chọn nhóm src_1`.
-   The queue action is a semantic button and remains separate from queue approval/execution controls.
-   The group picker is bounded with internal scroll, and the form stacks on mobile.

## Known Limitations

-   Browser QA used mocked endpoints; no live Zalo post action was created or run.
-   This slice does not yet auto-fill post copy from saved content review rows or workbook schedule rows.
-   Queue approval/running remains in `Chiến dịch -> Hàng đợi/Kiểm lỗi`.

Date: 2026-06-23

## UI Next Target Group Import Workflow

## Request Summary

Continue closing parity gaps in `/ui-next` by adding target-group import to `Chiến dịch -> Nguồn nhóm`, so operators
can create a new nhóm đích and map source groups without returning to the old console.

## Implementation Summary

-   Added typed UI-next support for `POST /phase1/invite-target-groups/import`.
-   Added a target-group import block with ID, name, cluster, link, and link-enabled controls.
-   Updated the local target list from the import response so new target groups immediately appear in mapping selectors.
-   Rendered a compact public target-group list while keeping internal CDTET targets hidden.
-   Kept the target import form responsive and aligned with the existing Source Groups workbench pattern.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/SourceGroupsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/SourceGroupsWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-target-groups-import-desktop-1440.png`
-   `docs/frontend-qa/ui-next-target-groups-import-tablet-768.png`
-   `docs/frontend-qa/ui-next-target-groups-import-mobile-390.png`

## Validation Status

-   Targeted TDD checks failed first against missing `importTargetGroups` and missing target-group form controls, then
    passed with 13 tests.
-   Full UI test suite passed with 27 files and 105 tests.
-   Browser QA mocked source/target group endpoints, exercised target import, verified the import request body, and
    selected the new target group in the source mapping selector.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no console warnings/errors, no page-level
    horizontal overflow, no undersized controls, visible import confirmation, and internal CDTET target text hidden.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/campaigns/campaignApi.test.ts src/features/campaigns/workbenches/SourceGroupsWorkbench.test.tsx`: failed first, then passed with 13 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 105 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Nguồn nhóm`.
-   Verified target import request:
    -   `POST /phase1/invite-target-groups/import` with one `rows` item containing `target_group_id`,
        `target_group_name`, `canonical_cluster`, `target_link`, and `is_link_enabled`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-target-groups-import-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-target-groups-import-tablet-768.png`
    -   `docs/frontend-qa/ui-next-target-groups-import-mobile-390.png`

## Accessibility And Production Checks

-   Import controls use visible labels.
-   Import action is a semantic button with an upload icon from the existing icon set.
-   The source mapping selector receives the newly imported target without rendering internal CDTET targets.
-   The target form stacks on mobile, and the wide source review table remains bounded by the table wrapper.

## Known Limitations

-   Browser QA used mocked source/target endpoints; no live target group data was mutated.
-   Bulk JSON import remains available in the legacy console/backend route, while this slice adds the single-row operator
    import flow in `/ui-next`.

Date: 2026-06-23

## UI Next Source Group Management Workflow

## Request Summary

Continue closing parity gaps in `/ui-next` by making `Chiến dịch -> Nguồn nhóm` support source-group create/edit,
quick review updates, target mapping, and delete from the new console.

## Implementation Summary

-   Loaded target groups alongside source groups and hid internal CDTET targets from mapping selectors.
-   Added source-group form controls for status, priority, and target mapping.
-   Added row-level quick update controls for status, priority, and mapping, plus explicit edit and delete actions.
-   Added source-group summary badges and a full-width management layout so the table is readable on desktop while
    remaining horizontally scrollable on tablet/mobile.
-   Added runtime guards so unexpected non-array target/source responses cannot crash the app shell.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/SourceGroupsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/SourceGroupsWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-source-groups-management-desktop-1440.png`
-   `docs/frontend-qa/ui-next-source-groups-management-tablet-768.png`
-   `docs/frontend-qa/ui-next-source-groups-management-mobile-390.png`

## Validation Status

-   Targeted TDD checks failed first against missing target labels/row controls and linkless edit handling, then passed
    with 11 tests.
-   Full UI test suite passed after adding response-shape guards for shell-level fallback mocks.
-   Browser QA mocked source/target group endpoints, exercised create, quick priority/status/mapping updates, edit, and
    delete.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no console warnings/errors, no page-level
    horizontal overflow, no undersized controls, and internal CDTET target text hidden.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/campaigns/campaignApi.test.ts src/features/campaigns/workbenches/SourceGroupsWorkbench.test.tsx`: failed first, then passed with 11 tests.
-   `npm --prefix ui-next run test`: passed, 27 files and 103 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Nguồn nhóm`.
-   Verified source-group requests:
    -   `POST /phase1/invite-source-groups` with link, name, `status`, `priority`, and `matched_target_group_id`.
    -   `PATCH /phase1/invite-source-groups/src_1` for priority, status, mapping, and edit form updates.
    -   `DELETE /phase1/invite-source-groups/src_1`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-source-groups-management-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-source-groups-management-tablet-768.png`
    -   `docs/frontend-qa/ui-next-source-groups-management-mobile-390.png`

## Accessibility And Production Checks

-   Form fields use visible labels.
-   Row controls use action-specific accessible names such as `Sửa src_1` and `Xóa src_1`.
-   Internal CDTET targets are not rendered in mapping selectors.
-   The wide management table stays bounded by the table wrapper on narrow screens.

## Known Limitations

-   Browser QA used mocked source/target endpoints; no live source-group data was mutated.
-   Bulk import/source scoring workflows remain in their existing legacy/backend surfaces.

Date: 2026-06-23

## UI Next Messages Background Sync Queue

## Request Summary

Continue integrating main-console message inbox behavior into `/ui-next` by moving `Tin nhắn` recent sync to the
background queue flow and supporting all active accounts.

## Implementation Summary

-   Added typed UI-next API wrappers for `POST /messages/:accountId/sync/recent` with `background: true` and
    `GET /messages/sync/recent/queue`.
-   Changed `Đồng bộ gần đây` to enqueue selected active account, or all active accounts when the inbox scope is
    `Tất cả tài khoản`.
-   Added queue status display and polling while background sync is pending.
-   Preserved safety: stored/offline accounts stay excluded; UI-next no longer starts a blocking recent-sync run.

## Files Changed

-   `ui-next/src/features/messages/messageTypes.ts`
-   `ui-next/src/features/messages/messagesApi.ts`
-   `ui-next/src/features/messages/messagesApi.test.ts`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-messages-background-sync-desktop-1440.png`
-   `docs/frontend-qa/ui-next-messages-background-sync-tablet-768.png`
-   `docs/frontend-qa/ui-next-messages-background-sync-mobile-390.png`

## Validation Status

-   Targeted TDD check failed first against missing background queue API/UI, then passed with 23 tests.
-   Browser QA mocked accounts, inbox, background sync, and queue-status endpoints, exercised all-account sync enqueue, and
    verified request payloads.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no console warnings/errors, no page-level
    horizontal overflow, queue status visible, enqueue confirmation visible, and no undersized buttons.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/messages/messagesApi.test.ts src/features/messages/MessagesPage.test.tsx`: failed first, then passed with 23 tests.
-   `npm --prefix ui-next run test`: passed, 26 files and 99 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Tin nhắn`.
-   Verified sync requests:
    -   `POST /messages/bot1/sync/recent` with `{ "maxBatches": 5, "background": true }`.
    -   `POST /messages/bot2/sync/recent` with `{ "maxBatches": 5, "background": true }`.
    -   `GET /messages/sync/recent/queue`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-messages-background-sync-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-messages-background-sync-tablet-768.png`
    -   `docs/frontend-qa/ui-next-messages-background-sync-mobile-390.png`

## Accessibility And Production Checks

-   Scope buttons keep `aria-pressed`.
-   Sync action remains disabled when no active account is available.
-   Queue status is rendered as readable status text in the existing operations panel.
-   Mobile layout stacks the sync panel and keeps tap targets full width.

## Known Limitations

-   Browser QA mocked sync endpoints; no live message sync was enqueued.
-   Queue polling is client-side while the page is open; a refresh relies on the backend queue snapshot.

Date: 2026-06-23

## UI Next Queue Review Workflow

## Request Summary

Continue integrating legacy Campaign queue review into `/ui-next`, so operators can approve, run, filter, and inspect
action queue items without returning to the old console for basic queue audit.

## Implementation Summary

-   Added typed API wrappers for queue action approval and explicit action execution.
-   Expanded the action queue type to include target, template, payload, reason, timestamps, and attempt metadata used by
    the backend/legacy console.
-   Upgraded `Chiến dịch -> Hàng đợi/Kiểm lỗi` with KPI tiles, account/campaign/status/type/search filters, row
    selection, bulk approval for queued actions, row-level approve/run controls, and an inline JSON detail panel.
-   Preserved safety: approval does not auto-run, and account `Run next` remains an explicit account-scoped action.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/workbenchUtils.ts`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`

## Validation Status

-   Targeted TDD check failed first against missing queue API/UI, then passed with 9 tests.
-   Browser QA mocked only the queue write endpoints, exercised filter/search, bulk approval, JSON inspection, row run, and
    account run-next, then verified request payloads.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 passed with no console warnings/errors, no page-level
    horizontal overflow, queue table present, JSON detail present, and no undersized buttons.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/campaigns/campaignApi.test.ts src/features/campaigns/workbenches/QueueWorkbench.test.tsx`: failed first, then passed with 9 tests.
-   `npm --prefix ui-next run test`: passed, 26 files and 96 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next` -> `Chiến dịch` -> `Hàng đợi/Kiểm lỗi`.
-   Verified queue requests:
    -   `POST /phase1/action-queue/act_queued/approve` with `{}`.
    -   `POST /phase1/action-queue/run-next` with `{ "action_id": "act_approved" }`.
    -   `POST /phase1/action-queue/run-next` with `{ "account_id": "acc_2" }`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-queue-review-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-review-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-review-mobile-390.png`

## Accessibility And Production Checks

-   Queue filters use visible labels.
-   Row selection and select-all checkboxes use explicit accessible labels.
-   Row run and JSON buttons include action-specific accessible names.
-   The wide queue table remains inside the existing horizontal scroll wrapper; primary row actions were moved near the
    left side so they are visible in the default table position.

## Known Limitations

-   Browser QA mocked queue write endpoints; no live Zalo action was approved or run.
-   Generic action skip/cancel remains old-scope-only because no backend/legacy route exists for it.
-   The queue table still scrolls horizontally for lower-priority metadata on narrow panels.

Date: 2026-06-23

## UI Next Invite Bulk Review

## Request Summary

Continue closing parity gaps between legacy `/ui` and `/ui-next` for the Campaign invite workflow by adding bulk review
controls and candidate message editing before invite actions are queued.

## Implementation Summary

-   Added typed API support for `POST /phase1/invite-candidates/:candidateId/message`.
-   Added select-all-visible and per-row selection checkboxes to the invite review table.
-   Added bulk `Duyệt đã chọn` and `Bỏ qua đã chọn` controls that call the same guarded per-candidate backend endpoints.
-   Added a candidate message editor so operators can update invite copy before queueing.
-   Tightened responsive behavior for Campaign workbenches at tablet width so setup/review panels stack before they become
    cramped.

## Files Changed

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/workbenches/InviteWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/InviteWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-invite-bulk-review-desktop-1440.png`
-   `docs/frontend-qa/ui-next-invite-bulk-review-tablet-768.png`
-   `docs/frontend-qa/ui-next-invite-bulk-review-mobile-390.png`

## Routes And States Checked

-   Main server: `http://localhost:3324`.
-   `/ui-next` -> `Chiến dịch` -> `Kéo thành viên`.
-   Browser QA mocked invite candidate list, approve, skip, and message-edit endpoints.
-   Verified bulk approve calls selected candidates individually, bulk skip sends the edited skip reason, and message edit
    posts the updated message text.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/campaigns/campaignApi.test.ts src/features/campaigns/workbenches/InviteWorkbench.test.tsx`: failed first against missing API/UI, then passed with 8 tests.
-   `npm --prefix ui-next run test`: passed, 25 files and 93 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Status

-   Playwright MCP opened `http://localhost:3324/ui-next`, selected `Kéo thành viên`, injected mock fetch handlers, selected
    all visible candidates, bulk-approved, bulk-skipped, edited `inv_1` message, and verified request payloads.
-   Desktop 1440x900: passed; no console warnings/errors, no page-level overflow, no clipped buttons.
-   Tablet 768x1024: passed after responsive breakpoint fix; no page-level overflow, no clipped buttons.
-   Mobile 390x844: passed; editor stacks vertically and the candidate table remains inside horizontal table scroll.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-invite-bulk-review-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-invite-bulk-review-tablet-768.png`
    -   `docs/frontend-qa/ui-next-invite-bulk-review-mobile-390.png`

## Accessibility And Production Checks

-   Row checkboxes and select-all use explicit accessible labels.
-   Bulk approve/skip buttons are disabled when no candidate is selected.
-   Message edit fields and enqueue controls all use visible labels.
-   The wide review table stays in the existing scroll wrapper on narrow screens.

## Known Limitations

-   Browser QA mocked write endpoints; no live invite candidate was modified in this pass.
-   Bulk actions call per-candidate endpoints sequentially; there is no backend bulk endpoint yet.
-   Legacy event-history viewing for invite candidates remains old-console-only.

Date: 2026-06-23

## UI Next Invite Review Workflow

## Request Summary

Continue moving legacy `/ui` campaign functionality into `/ui-next` by upgrading `Chiến dịch -> Kéo thành viên` from a
candidate list into a usable invite review workflow.

## Implementation Summary

-   Expanded the UI Next invite candidate contract to match backend fields such as recipient display name, recipient UID,
    target link, template key, message text, sending account, action ID, and timestamps.
-   Added campaign/status/limit filters for `/phase1/invite-candidates`.
-   Added generate controls for dry-run and saving pending candidates with account/source/target IDs and per-source limit.
-   Added review summary badges, message preview, target links, risk flags, per-row approve/override/skip actions, and
    enqueue-approved controls.
-   Preserved safety: enqueue-approved omits `run: true`, so the workflow queues approved actions but does not execute
    real sends from this UI state.

## Files Changed

-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/InviteWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/InviteWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-invite-review-desktop-1440.png`
-   `docs/frontend-qa/ui-next-invite-review-tablet-768.png`
-   `docs/frontend-qa/ui-next-invite-review-mobile-390.png`

## Routes And States Checked

-   Main server: `http://localhost:3324`.
-   `GET http://localhost:3324/ui-next`: 200.
-   `GET http://localhost:3324/accounts`: 200.
-   `/ui-next` -> `Chiến dịch` -> `Kéo thành viên`.
-   Mocked `/phase1/invite-candidates`, approve, skip, and enqueue-approved calls in browser QA to avoid mutating live
    invite data.
-   Verified enqueue-approved request body contains campaign/account/limit/delay/jitter and does not contain `run: true`.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/campaigns/workbenches/InviteWorkbench.test.tsx`: failed first against
    missing recipient/message/review UI, then passed with 1 test.
-   `npm --prefix ui-next run test`: passed, 25 files and 91 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.

## Browser QA Status

-   Playwright MCP opened `http://localhost:3324/ui-next`, selected `Kéo thành viên`, injected mock fetch handlers, loaded
    candidates, approved, skipped, and enqueued approved actions.
-   Desktop 1440x900: passed; no console warnings/errors, no page-level overflow, no clipped buttons.
-   Tablet 768x1024: passed; no console warnings/errors, no page-level overflow, no clipped buttons.
-   Mobile 390x844: passed; no console warnings/errors, no page-level overflow, no clipped buttons; the wide candidate
    table remains inside horizontal table scroll.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-invite-review-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-invite-review-tablet-768.png`
    -   `docs/frontend-qa/ui-next-invite-review-mobile-390.png`

## Accessibility And Production Checks

-   Campaign, status, limit, source IDs, target IDs, account IDs, enqueue controls, and skip reason all use visible labels.
-   Approve, override, skip, refresh, and enqueue are semantic buttons with disabled states while requests are busy.
-   Target group links open with `rel="noreferrer"` and only render for safe `https://zalo.me` links.
-   Empty, loading/error, and long-table states remain bounded by the existing table wrapper.

## Known Limitations

-   Browser QA mocked invite write endpoints; real approve/skip/enqueue behavior is covered by the existing backend routes
    but was not executed against live data in this pass.
-   Bulk checkbox actions and inline message editing from the legacy console are still not migrated into `/ui-next`.
-   Enqueued actions still require the existing queue execution workflow; this screen does not run them.

Date: 2026-06-23

## UI Next Message Campaign Dry-Run

## Request Summary

Continue moving legacy `/ui` campaign functionality into `/ui-next` by replacing the local-only `Nhắn tin` workbench
with a safe message-campaign dry-run flow that previews assignment and rendered messages without enqueueing sends.

## Implementation Summary

-   Added typed API support for `POST /phase1/message-campaigns` with `dry_run: true`.
-   Added a `Nhắn tin` dry-run form for campaign ID, UID list, optional account IDs, total limit, per-account limit, and
    message template.
-   Rendered dry-run summary badges, account assignment table, and rendered message previews.
-   Preserved safety: `/ui-next` only sends `dry_run: true` in this slice and does not create queue actions.
-   Kept unresolved template warnings visible while still allowing backend dry-run to report rendered/unresolved details.

## Files Changed

-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-campaign-dryrun-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-campaign-dryrun-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-campaign-dryrun-mobile-390.png`

## Routes And States Checked

-   Main server: `http://localhost:3324`.
-   `GET http://localhost:3324/`, `/ui`, `/ui-next`, and `/accounts`: 200.
-   `/ui-next` -> `Chiến dịch` -> `Nhắn tin`.
-   Mocked POST `/phase1/message-campaigns` and asserted the request carried `dry_run: true`.
-   Filled campaign ID, UID list, account IDs, limits, and template, then verified selected counts and rendered preview.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/campaigns/campaignApi.test.ts src/features/campaigns/workbenches/MessageWorkbench.test.tsx`: failed first against missing API/UI, then passed with 6 tests.
-   `npm --prefix ui-next run test`: passed, 24 files and 90 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Status

-   Playwright MCP opened `http://localhost:3324/ui-next`, selected `Nhắn tin`, mocked the dry-run route, filled the form,
    clicked `Dry-run campaign`, and verified rendered previews.
-   Desktop 1440x900: passed; no console warnings/errors, no overflow elements, no clipped buttons.
-   Tablet 768x1024: passed; no console warnings/errors, no overflow elements, no clipped buttons.
-   Mobile 390x844: passed; no console warnings/errors, no overflow elements, no clipped buttons.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-campaign-dryrun-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-campaign-dryrun-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-campaign-dryrun-mobile-390.png`

## Accessibility And Production Checks

-   Campaign ID, UID list, account IDs, limits, and template all use visible labels.
-   `Dry-run campaign` is a semantic button and is disabled only while the request is busy.
-   Account assignments use a scrollable data table.
-   Rendered previews wrap long text inside bounded preview items.

## Known Limitations

-   `/ui-next` still does not approve, enqueue, or run message campaigns; those remain in existing approved workflows.
-   Browser QA mocked `/phase1/message-campaigns` to guarantee no real send/queue side effect.
-   Per-UID spreadsheet placeholder rows and attachments are still legacy-only in this increment.

Date: 2026-06-23

## UI Next Content Review Schedule

## Request Summary

Continue making `/ui-next` usable for the MKT content workflow by letting the team review saved generated posts by
scheduled posting date and time before any real Zalo posting.

## Implementation Summary

-   Replaced the saved-content library table with a schedule-oriented review table.
-   Sorted saved content by `post_date` and `post_time`, with incomplete schedule metadata falling to the end.
-   Displayed schedule, content ID, target group/link, generated content preview, and saved timestamp.
-   Kept the workflow review-only: no post queue or Zalo send action is created from this table.
-   Added responsive table styling so the schedule table scrolls inside its wrapper on tablet/mobile without page
    overflow.

## Files Changed

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-content-review-schedule-desktop-1440.png`
-   `docs/frontend-qa/ui-next-content-review-schedule-tablet-768.png`
-   `docs/frontend-qa/ui-next-content-review-schedule-mobile-390.png`

## Routes And States Checked

-   Temporary current-code server: `http://localhost:3334`.
-   `GET http://localhost:3334/ui-next`: 200.
-   `/ui-next` -> `Chiến dịch` -> `Đăng bài`.
-   Mocked `/content-review/library` response with two saved content items in unsorted order.
-   `Load library` workflow rendered the schedule table, date/time, content preview, and sorted the earlier post first.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/campaigns/workbenches/PostWorkbench.test.tsx`: failed first against
    the missing schedule table, then passed with 3 tests.
-   `npm --prefix ui-next run test`: passed, 23 files and 88 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Status

-   Playwright MCP opened `http://localhost:3334/ui-next`, selected `Đăng bài`, mocked the saved content library, clicked
    `Load library`, and verified `Posting schedule review`.
-   Desktop 1440x900: passed; no console warnings/errors, no overflow elements, no clipped buttons.
-   Tablet 768x1024: passed; no console warnings/errors, table scroll stayed inside `.data-table-wrap`.
-   Mobile 390x844: passed; no console warnings/errors, table scroll stayed inside `.data-table-wrap`.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-content-review-schedule-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-content-review-schedule-tablet-768.png`
    -   `docs/frontend-qa/ui-next-content-review-schedule-mobile-390.png`

## Accessibility And Production Checks

-   `Load library` remains a semantic button.
-   Target group links are semantic anchors when a saved item has `target_group_link`.
-   Long group links and generated content wrap inside table cells.
-   The wide table intentionally scrolls inside its wrapper instead of forcing horizontal page overflow.

## Known Limitations

-   This table reviews saved generated content only; it does not yet provide shared assignment/comment workflow for MKT.
-   Browser QA mocked `/content-review/library`; backend route behavior is covered by existing route/API tests and the
    UI test verifies rendering/sorting behavior.
-   Real Zalo posting remains separate from this review table and still requires explicit queue/post workflows.

Date: 2026-06-23

## UI Next Tools Probe History

## Request Summary

Continue integrating legacy `/ui` functionality into `/ui-next` by adding a reviewable history for generated/read-only
API probe results in the new `API/Công cụ` surface.

## Implementation Summary

-   Added browser-local probe history for read-only API probes, capped at 50 entries.
-   Stored method, selected account label, args, response, success/error status, duration, and timestamp.
-   Added a `Probe history` panel with saved response preview, load-back action, empty state, and clear action.
-   Kept invalid JSON parse errors out of saved history so only real probe attempts are recorded.
-   Fixed long account IDs and API method names to wrap cleanly instead of clipping on tablet/mobile.

## Files Changed

-   `ui-next/src/features/tools/toolsTypes.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-history-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-history-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-history-mobile-390.png`

## Routes And States Checked

-   Temporary current-code server: `http://localhost:3334`.
-   `GET http://localhost:3334/ui-next`: 200.
-   `/ui-next` -> `API/Công cụ` top-nav route.
-   Seeded saved history state in browser storage.
-   Read-only probe save/load workflow through component tests.
-   Empty and clearable history states through rendered UI paths.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/tools/ToolsPage.test.tsx`: passed, 3 tests.
-   `npm --prefix ui-next run test`: passed, 23 files and 87 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Status

-   Playwright MCP opened `http://localhost:3334/ui-next`, clicked `API/Công cụ`, seeded one history entry, and verified
    `Probe history` plus saved response content rendered.
-   Desktop 1440x900: passed; no console warnings/errors, no overflow elements, no clipped buttons.
-   Tablet 768x1024: passed; no console warnings/errors, no overflow elements, no clipped buttons.
-   Mobile 390x844: passed; no console warnings/errors, no overflow elements, no clipped buttons.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-history-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-history-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-history-mobile-390.png`

## Accessibility And Production Checks

-   History load and clear actions are semantic buttons.
-   The history list has an accessible label for scoped test and assistive-tech navigation.
-   Long identifiers wrap instead of forcing horizontal overflow.
-   JSON response previews stay inside scrollable/wrapping `pre` blocks.

## Known Limitations

-   Probe history is local to the current browser; it is not yet a shared team review queue.
-   Browser QA seeded `localStorage` instead of calling live Zalo APIs. Component tests cover probe request, save, and
    load-back behavior.
-   Write methods remain blocked in `/ui-next`; approved write workflows still live in dedicated campaign or legacy
    surfaces.

Date: 2026-06-23

## UI Next API & Tools Hub

## Request Summary

Continue moving legacy `/ui` functionality into `/ui-next` by replacing the `API/Công cụ` placeholder with a safe API
metadata, method-status, MCP-tool, and read-only probe surface.

## Implementation Summary

-   Added typed Tools API helpers for `/openapi.json`, `/method-status`, `/ui/mcp/status`, `/ui/mcp/tools`, and
    `/api/:accountId/:method`.
-   Added OpenAPI method extraction from the generic proxy enum.
-   Added read-only method gating that blocks write and sensitive methods in `/ui-next`.
-   Added `API & Tools Hub` page with method catalog, method-status badges, selected-account read-only probe panel, MCP
    tool browser, empty/error states, and Swagger fallback link.
-   Wired `API/Công cụ` top-nav route to the new page instead of the placeholder.
-   Added `/openapi.json` to the Vite proxy for local `ui-next` dev.
-   Added responsive Tools CSS and fixed mobile method-row clipping found during visual QA.

## Files Changed

-   `ui-next/src/features/tools/toolsTypes.ts`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/app/App.tsx`
-   `ui-next/src/app/App.test.tsx`
-   `ui-next/src/styles.css`
-   `ui-next/vite.config.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-tools-hub-desktop-1440.png`
-   `docs/frontend-qa/ui-next-tools-hub-tablet-768.png`
-   `docs/frontend-qa/ui-next-tools-hub-mobile-390.png`

## Routes And States Checked

-   Temporary current-code server: `http://localhost:3334`.
-   `GET http://localhost:3334/ui-next`: 200.
-   `/ui-next` -> `API/Công cụ` top-nav route.
-   Method catalog load from live `/openapi.json`.
-   Method status load from live `/method-status`.
-   MCP disconnected empty state without 404 console errors.
-   Read-only probe and write-method block behavior through component/API tests.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/tools/toolsApi.test.ts src/features/tools/ToolsPage.test.tsx`: failed
    first against missing implementation, then passed with 4 tests.
-   `npm --prefix ui-next run test`: passed, 23 files and 86 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Status

-   Playwright MCP opened `http://localhost:3334/ui-next`, clicked `API/Công cụ`, and verified `API & Tools Hub` rendered
    instead of the legacy placeholder.
-   Desktop 1440x900: passed; no horizontal overflow and method catalog/probe/MCP panels rendered.
-   Tablet 768x1024: passed; `document.scrollWidth` matched client width.
-   Mobile 390x844: passed; `document.scrollWidth` matched client width and method rows had 0 clipped rows after fix.
-   Console result: 0 errors and 0 warnings after suppressing the unnecessary `/ui/mcp/tools` 404 fetch when MCP is not
    connected.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-tools-hub-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-hub-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-hub-mobile-390.png`

## Accessibility And Production Checks

-   Search fields, JSON args textarea, and MCP tool search use visible labels.
-   Method rows, refresh, and run-probe actions are semantic buttons.
-   Write methods are visibly blocked and the run button is disabled.
-   Response and schema payloads wrap inside scrollable `pre` blocks.

## Known Limitations

-   Browser QA did not run a live API probe against Zalo; mocked tests cover the request body and response rendering.
-   `/ui-next` only permits read-only probes in this increment. Write methods remain available through approved legacy or
    campaign workflows.
-   MCP connect/disconnect management remains in the AI/legacy surfaces; this page only reads existing tool metadata.

Date: 2026-06-23

## UI Next Events Monitor

## Request Summary

Continue moving legacy `/ui` functionality into `/ui-next` by replacing the `Sự kiện` placeholder with a safe live
listener monitor for the selected account.

## Implementation Summary

-   Added typed listener event models and an `Events Monitor` page.
-   Wired the `Sự kiện` top-nav route to the new page instead of the placeholder fallback.
-   Added explicit manual `Connect listener`, `Disconnect`, and `Clear log` controls.
-   Added EventSource cleanup on disconnect, account change, and unmount.
-   Added event-type filters, empty state, captured-event metrics, raw payload rendering, and a legacy `/ui` fallback link.
-   Added responsive Events CSS scoped to the new page and fixed the filter checkbox layout found during visual QA.

## Files Changed

-   `ui-next/src/features/events/eventsTypes.ts`
-   `ui-next/src/features/events/EventsPage.tsx`
-   `ui-next/src/features/events/EventsPage.test.tsx`
-   `ui-next/src/app/App.tsx`
-   `ui-next/src/app/App.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-events-monitor-desktop-1440.png`
-   `docs/frontend-qa/ui-next-events-monitor-tablet-768.png`
-   `docs/frontend-qa/ui-next-events-monitor-mobile-390.png`

## Routes And States Checked

-   Temporary current-code server: `http://localhost:3334`.
-   `GET http://localhost:3334/ui-next`: 200.
-   `/ui-next` -> `Sự kiện` top-nav route.
-   Empty event log state.
-   Disconnected state with selected account.
-   Connect/disconnect/log handling through mocked `EventSource` component tests.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/events/EventsPage.test.tsx`: failed first against the placeholder, then
    passed after implementation with 3 tests.
-   `npm --prefix ui-next run test`: passed, 21 files and 82 tests.
-   `npm --prefix ui-next run build`: passed; includes UI Next typecheck.
-   `bun run lint`: passed after rerunning sequentially; an earlier parallel lint/build attempt raced with `dist` cleanup.
-   `bun run build`: passed.

## Browser QA Status

-   Playwright MCP opened `http://localhost:3334/ui-next`, clicked `Sự kiện`, and verified `Events Monitor` rendered
    instead of the legacy placeholder.
-   Desktop 1440x900: passed; no horizontal overflow, no placeholder, connect control visible.
-   Tablet 768x1024: passed; `document.scrollWidth` matched client width.
-   Mobile 390x844: passed; `document.scrollWidth` matched client width and controls stacked without clipping.
-   Console result: 0 errors and 0 warnings across checked states.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-events-monitor-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-events-monitor-tablet-768.png`
    -   `docs/frontend-qa/ui-next-events-monitor-mobile-390.png`

## Accessibility And Production Checks

-   Listener actions are semantic buttons with icon+text labels.
-   Event filters use labeled checkboxes and keep mobile tap targets above 38px.
-   The legacy fallback is a semantic link.
-   Raw payloads wrap and scroll inside their own area instead of forcing page overflow.

## Known Limitations

-   Browser QA did not click `Connect listener` against the live server to avoid opening a real Zalo listener session.
    Connect, log, and disconnect behavior is covered by mocked `EventSource` tests.
-   Advanced listener tooling still lives behind the `/ui` fallback link in this increment.

Date: 2026-06-23

## UI Next AI Operations

## Request Summary

Continue moving legacy `/ui` functionality into `/ui-next` by replacing the `AI` placeholder with a usable operations
surface for LLM configuration, usage visibility, MCP readiness, and a selected-account chat smoke test.

## Implementation Summary

-   Added typed AI API wrappers for `/ui/llm/config`, `/ui/llm/usage`, `/ui/llm/key`, `/ui/mcp/status`, and `/ui/chat`.
-   Added SSE `data:` parsing for the existing `/ui/chat` response format.
-   Added `AI Operations` page with provider/model/base URL/API key form, usage summary, MCP readiness, legacy advanced
    MCP link, and a selected-account chat smoke panel.
-   Wired the `AI` top-nav route to the new page instead of the placeholder fallback.
-   Added responsive AI layout CSS for desktop two-column panels and mobile single-column controls.

## Files Changed

-   `ui-next/src/features/ai/aiTypes.ts`
-   `ui-next/src/features/ai/aiApi.ts`
-   `ui-next/src/features/ai/aiApi.test.ts`
-   `ui-next/src/features/ai/AiPage.tsx`
-   `ui-next/src/features/ai/AiPage.test.tsx`
-   `ui-next/src/app/App.tsx`
-   `ui-next/src/app/App.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-ai-operations-desktop-1440.png`
-   `docs/frontend-qa/ui-next-ai-operations-tablet-768.png`
-   `docs/frontend-qa/ui-next-ai-operations-mobile-390.png`

## Routes And States Checked

-   Temporary current-code server: `http://localhost:3334`.
-   `GET http://localhost:3334/ui-next`: 200.
-   `/ui-next` -> `AI` top-nav route.
-   AI config load state with live `/ui/llm/config`.
-   Usage summary with live `/ui/llm/usage`.
-   MCP readiness with live `/ui/mcp/status`.
-   Form labels and chat prompt controls in desktop, tablet, and mobile layouts.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/ai/aiApi.test.ts src/features/ai/AiPage.test.tsx`: passed, 6 tests.
-   `npm --prefix ui-next run test`: passed, 20 files and 79 tests.
-   `npm --prefix ui-next run typecheck`: passed.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Status

-   Playwright MCP opened `http://localhost:3334/ui-next`, clicked `AI`, and verified the new page rendered instead of the
    legacy placeholder.
-   Desktop 1440x900: passed; provider config, usage/readiness, and chat smoke panels rendered without console
    warnings/errors.
-   Tablet 768x1024: passed; `document.scrollWidth` stayed at 768.
-   Mobile 390x844: passed; `document.scrollWidth` stayed at 390 and no overflowing elements were detected.
-   Console result: 0 errors and 0 warnings across checked states.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-ai-operations-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-ai-operations-tablet-768.png`
    -   `docs/frontend-qa/ui-next-ai-operations-mobile-390.png`

## Accessibility And Production Checks

-   Provider, model, base URL, API key, temperature, max-token, and chat prompt fields use visible labels.
-   Save, refresh, delete-key, and send-chat actions are semantic buttons with icon+text labels.
-   Empty chat, missing-key, selected-account, MCP disconnected, loading, save, delete, and chat busy states are represented
    in tests or browser QA.
-   Live Save/Delete key actions were not clicked during browser QA to avoid modifying real server configuration; request
    bodies and UI state are covered by component/API tests.

## Known Limitations

-   The page provides a basic chat smoke test, not the full legacy MCP tool-call inspector/history UI.
-   Real successful chat requires a valid LLM key; the live checked state had no API key.
-   Advanced MCP tool details remain available through the `/ui` fallback link in this increment.

Date: 2026-06-23

## UI Next Content Review Workbench

## Request Summary

Integrate the new MKT content review workflow into `/ui-next` so operators can paste Sheet rows, generate draft content,
finalize approved rows into a saved library, and optionally write updates back through a Google Apps Script webhook.

## Implementation Summary

-   Added CSV/TSV parsing and row summary helpers for copied Google Sheet rows.
-   Added typed `/content-review/rows/generate`, `/content-review/rows/finalize`, and `/content-review/library` API calls.
-   Extended Campaign -> `Đăng bài` with an `MKT content review` panel, write-back settings, generate/finalize/library
    actions, result updates, and saved-library preview.
-   Added responsive CSS for the post workbench, wrapped badges/actions, mobile full-width actions, and horizontally
    scrollable result tables.
-   Added `/content-review` to the Vite dev proxy so the workflow works through the `ui-next` dev server.

## Files Changed

-   `ui-next/vite.config.ts`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/contentReviewModel.ts`
-   `ui-next/src/features/campaigns/workbenches/contentReviewModel.test.ts`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/content-review-post-desktop-1440.png`
-   `docs/frontend-qa/content-review-post-tablet-768.png`
-   `docs/frontend-qa/content-review-post-mobile-390.png`

## Routes And States Checked

-   Temporary current-code server: `http://localhost:3334`.
-   Existing main server: `http://localhost:3324/ui` returned 200, but `/content-review/library` returned 404 because that
    running process predates the new backend route.
-   `GET http://localhost:3334/ui-next`: 200.
-   `GET http://localhost:3334/accounts`: 200.
-   `GET http://localhost:3334/content-review/library`: 200.
-   `/ui-next` -> `Chiến dịch` -> `Đăng bài` -> MKT content review panel.
-   Generate flow with pasted Sheet rows: UI rendered row-level error update when LLM key was missing.
-   Finalize flow with approved/generated row: saved 1 row, displayed `final_content_id`, `final_saved`, and review note.
-   Library flow: loaded the saved item, then QA data was removed from `server/data/store.json` and the temp server was
    restarted; `GET /content-review/library` returned `[]`.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/campaigns/workbenches/PostWorkbench.test.tsx src/features/campaigns/workbenches/contentReviewModel.test.ts src/features/campaigns/campaignApi.test.ts`: passed, 8 tests.
-   `npm --prefix ui-next run test`: passed, 18 files and 73 tests.
-   `npm --prefix ui-next run typecheck`: passed.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Status

-   Playwright MCP opened `http://localhost:3334/ui-next`, clicked `Chiến dịch`, selected `Đăng bài`, pasted Sheet rows,
    clicked `Generate drafts`, clicked `Finalize approved`, and clicked `Load library`.
-   Desktop 1440x900: passed; content review panel and preview table rendered without console warnings/errors.
-   Tablet 768x1024: passed; no page-level horizontal overflow or overlapping controls.
-   Mobile 390x844: passed; `document.scrollWidth` stayed at 390, action buttons stacked full-width, and wide tables stayed
    inside their horizontal-scroll wrapper.
-   Console result: 0 errors and 0 warnings across checked states.
-   Screenshot evidence:
    -   `docs/frontend-qa/content-review-post-desktop-1440.png`
    -   `docs/frontend-qa/content-review-post-tablet-768.png`
    -   `docs/frontend-qa/content-review-post-mobile-390.png`

## Accessibility And Production Checks

-   Sheet rows, write-back checkbox, webhook settings, and workbook fields use visible labels.
-   Generate, finalize, and load-library actions are semantic buttons with icons and disabled busy states.
-   Missing headers, unresolved placeholders, generation errors, empty library, saved library, and update-table states are
    represented in tests or browser QA.
-   Result and library tables use an overflow wrapper on narrow screens instead of widening the page.

## Known Limitations

-   Live generation requires an LLM API key; browser QA confirmed the UI surfaces `Missing API key for LLM provider
"openrouter"` as a row-level review note.
-   Google Apps Script webhook write-back was not exercised against a real Sheet endpoint.
-   The existing server on port `3324` must be restarted before the new `/content-review/*` routes are available there.
-   This increment saves reviewed content only; it does not queue or publish Zalo group posts.

Date: 2026-06-23

## UI Next Account Operations Hub

## Request Summary

Migrate `/ui-next` `Tài khoản` from fallback route into a safe account operations hub as the next full-parity track for
the remaining `/ui-next` modules.

## Implementation Summary

-   Added account hub model helpers for summary counts, filters, search, display labels, and export payloads.
-   Added typed account operation wrappers for remove-account and QR relogin URL construction.
-   Added an explicit-start QR relogin panel that never opens an `EventSource` until the operator confirms.
-   Added `AccountsPage` with summary cards, filterable account list, selected account detail, refresh/export/remove
    actions, remove confirmation, and legacy fallback.
-   Wired the `Tài khoản` top-nav route to the new page instead of the placeholder module.
-   Reused the existing dark operations tokens and `Panel`, `Button`, and `Badge` primitives with scoped `.accounts-*`
    CSS, 8px radius, responsive grids, and wrapping controls.

## Files Changed

-   `ui-next/src/features/accounts/accountHubModel.ts`
-   `ui-next/src/features/accounts/accountHubModel.test.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.ts`
-   `ui-next/src/features/accounts/accountOperationsApi.test.ts`
-   `ui-next/src/features/accounts/AccountQrPanel.tsx`
-   `ui-next/src/features/accounts/AccountQrPanel.test.tsx`
-   `ui-next/src/features/accounts/AccountsPage.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `ui-next/src/app/App.tsx`
-   `ui-next/src/app/App.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-account-operations-qa.json`
-   `docs/frontend-qa/ui-next-account-operations-desktop-1440.png`
-   `docs/frontend-qa/ui-next-account-operations-tablet-768.png`
-   `docs/frontend-qa/ui-next-account-operations-mobile-390.png`

## Routes And States Checked

-   Worktree server: `http://localhost:3339` with `ZCA_DISABLE_SESSION_RESTORE=1`.
-   `GET http://localhost:3339/`: 200.
-   `GET http://localhost:3339/ui`: 200.
-   `GET http://localhost:3339/accounts`: 200.
-   `GET http://localhost:3339/ui-next`: 200.
-   `/ui-next` -> `Tài khoản` route.
-   Account empty state via live non-credentialed server data.
-   Account list/detail/filter/remove-confirmation/QR-prepared states via browser-mocked account fixtures.
-   QR relogin prepared state verified with `EventSource` instrumentation: 0 streams opened before final confirmation.
-   Remove-account safety verified in browser QA: 0 `DELETE /accounts/:id` calls while opening the confirmation only.

## Commands Run And Results

-   `npm --prefix ui-next run test -- src/features/accounts src/app/App.test.tsx`: passed, 7 files and 24 tests.
-   `npm --prefix ui-next run test`: passed, 16 files and 67 tests.
-   `npm --prefix ui-next run typecheck`: passed.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed in the clean worktree.
-   `node --experimental-strip-types scripts/check-ui-next-route.ts`: passed.

## Browser QA Status

-   Browser automation used headless Microsoft Edge through Chrome DevTools Protocol, equivalent browser coverage because
    Playwright was not installed in this repo package.
-   Desktop 1440x900: passed; no horizontal overflow, account hub list/detail/actions rendered, QR prepare did not stream.
-   Tablet 768x1024: passed; stacked account layout rendered without horizontal overflow.
-   Mobile 390x844: passed; stacked cards, filter buttons, destructive confirmation, and QR controls remained usable.
-   Console result: 0 errors and 0 warnings.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-operations-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-operations-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-operations-mobile-390.png`

## Accessibility And Production Checks

-   Primary controls are semantic buttons or links.
-   Account search uses a visible label.
-   QR image has contextual alt text when rendered.
-   Destructive remove action requires a second confirmation click.
-   Empty, loading, error, filtered, selected, remove-confirmation, and QR-prepared states are represented in tests or
    browser QA.
-   Text wraps with scoped min-width/overflow rules; no viewport-scaled font sizing was added.

## Known Limitations

-   Credentialed QR scan and real Zalo login completion were not exercised.
-   Browser account-list/detail QA used mocked account data; the live worktree server had an empty `/accounts` response.
-   The legacy `/ui` account workflow remains available for account actions not covered by this hub.
-   `AI`, `Sự kiện`, and `API/Công cụ` remain separate full-parity tracks.

Date: 2026-06-23

## UI Next Message Draft Panel

## Request Summary

Add a safe draft-and-preview workflow to `/ui-next` `Tin nhắn` so operators can prepare replies per conversation without
mixing draft text into the real message timeline or triggering a send.

## Implementation Summary

-   Added server-side current draft persistence keyed by `accountId`, `threadType`, and `threadId`.
-   Added typed `GET`, `PUT`, and `DELETE` draft API client helpers in `ui-next`.
-   Added draft templates, non-blocking draft validation, warning display, preview, save, and delete behavior.
-   Replaced the local session-only draft textarea with a `Draft hiện tại` right-panel workflow.
-   Kept all real send, queue, AI suggestion, and credentialed Zalo behavior out of this increment.

## Files Changed

-   `server/src/store.ts`
-   `server/src/routes/messages.ts`
-   `scripts/check-ui-next-message-drafts-routes.ts`
-   `ui-next/src/features/messages/messageDraftTypes.ts`
-   `ui-next/src/features/messages/draftValidation.ts`
-   `ui-next/src/features/messages/draftValidation.test.ts`
-   `ui-next/src/features/messages/messageDraftsApi.ts`
-   `ui-next/src/features/messages/messageDraftsApi.test.ts`
-   `ui-next/src/features/messages/DraftComposerPanel.tsx`
-   `ui-next/src/features/messages/DraftComposerPanel.test.tsx`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-message-draft-desktop-1440.png`
-   `docs/frontend-qa/ui-next-message-draft-tablet-768.png`
-   `docs/frontend-qa/ui-next-message-draft-mobile-390.png`

## Routes And States Checked

-   Worktree server: `http://localhost:3339` with `ZCA_DISABLE_SESSION_RESTORE=1`.
-   `GET http://localhost:3339/`: 200.
-   `GET http://localhost:3339/ui`: 200.
-   `GET http://localhost:3339/ui-next`: 200.
-   `GET http://localhost:3339/accounts`: 200.
-   `GET /messages/drafts/:accountId/:threadType/:threadId`: existing and missing draft cases.
-   `PUT /messages/drafts/:accountId/:threadType/:threadId`: create/update persisted draft.
-   `DELETE /messages/drafts/:accountId/:threadType/:threadId`: delete and repeated-delete behavior.
-   `/ui-next` -> `Tin nhắn` -> selected conversation -> draft panel load, preview, warning, save, and delete behavior.
-   Browser QA used an ignored local `server/data/store.json` fixture with stored conversations; no Zalo login or QR flow was
    triggered.

## Commands Run And Results

-   `node --experimental-strip-types scripts/check-ui-next-message-drafts-routes.ts`: passed.
-   `npm --prefix ui-next run test`: passed, 12 files and 50 tests.
-   `npm --prefix ui-next run test -- src/features/messages`: passed, 5 files and 32 tests.
-   `npm --prefix ui-next run typecheck`: passed.
-   `npm --prefix ui-next run build`: passed.
-   `bun run lint`: passed.
-   `bun run build`: passed.
-   `node --experimental-strip-types --check server/src/app.ts`: passed after root `dist/` was generated.
-   `node --experimental-strip-types scripts/check-ui-next-route.ts`: passed.

## Browser QA Status

-   Playwright opened `http://localhost:3339/ui-next`, clicked `Tin nhắn`, selected a seeded conversation, edited draft text,
    clicked `Lưu draft`, and confirmed `Đã lưu draft.`.
-   Desktop 1440x900: passed; no horizontal overflow, draft panel and preview visible, save state visible.
-   Tablet 768x1024: passed; no horizontal overflow, draft panel and preview visible.
-   Mobile 390x844: passed; no horizontal overflow, stacked layout remains usable.
-   Console result: 0 errors and 0 warnings.
-   Tap target check: passed after increasing the messages checkbox control to 32px.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-message-draft-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-draft-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-draft-mobile-390.png`

## Accessibility And Production Checks

-   Draft template select, textarea, preview, checklist, save, and delete controls have visible labels or semantic buttons.
-   Empty, loading, error, saved, deleted, and warning states are covered by component tests or browser QA.
-   Draft text wraps in preview/checklist and cannot resize the right panel into horizontal overflow.
-   Destructive delete action uses the existing danger button variant and is disabled when no draft is saved.
-   Warnings are non-blocking and stored with the draft for review; they do not enqueue or send messages.

## Known Limitations

-   Browser QA used local fixture data, not live Zalo credentials.
-   The draft panel still uses mocked templates; template management and AI suggestions are future work.
-   This increment persists drafts only; it does not send messages or create queue actions.
-   Port `3324` was already in use by the main app, so worktree browser QA used port `3339`.

Date: 2026-06-22

## UI Next Messages Inbox

## Request Summary

Migrate the first `Tin nhắn` module into `/ui-next` as a stored-message operations inbox with selected-account default,
all-account scope, manual recent sync, handled-state actions, responsive three-column layout, and local reply drafts.

## Implementation Summary

-   Added `features/messages` types, API wrapper, and tests for stored conversation, thread, thread-state, and recent-sync
    endpoints.
-   Added `MessagesPage` with filters, conversation list, workspace timeline, handled/unhandled actions, sync control,
    loading/empty/error states, and session-local drafts.
-   Wired the `Tin nhắn` top-nav route in `App.tsx` so it no longer shows the legacy placeholder.
-   Added responsive CSS for desktop three-column, tablet two-column, and mobile single-column layouts.
-   Kept real message sending, AI suggestion, realtime listener startup, and all-account batch sync out of this MVP.

## Files Changed

-   `ui-next/src/features/messages/messageTypes.ts`
-   `ui-next/src/features/messages/messagesApi.ts`
-   `ui-next/src/features/messages/messagesApi.test.ts`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/features/messages/MessagesPage.test.tsx`
-   `ui-next/src/app/App.tsx`
-   `ui-next/src/app/App.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-messages-desktop-1440.png`
-   `docs/frontend-qa/ui-next-messages-tablet-768.png`
-   `docs/frontend-qa/ui-next-messages-mobile-390.png`

## Routes And States Checked

-   Worktree server: `http://localhost:3339` with `ZCA_DISABLE_SESSION_RESTORE=1`.
-   `GET http://localhost:3339/`: 200.
-   `GET http://localhost:3339/ui`: 200.
-   `GET http://localhost:3339/accounts`: 200, empty account list in this QA environment.
-   `GET http://localhost:3339/ui-next`: 200.
-   `/ui-next` -> `Tin nhắn` top-nav route.
-   Messages route no longer shows `Mở trong UI cũ`.
-   All-account scope empty state.
-   No-account selected-account/sync-disabled state.
-   Component tests cover selected-account scope, all-account scope, thread selection, local draft, handled PATCH,
    recent-sync enqueue body, stale workspace reset, empty state, and conversation error state.

## Commands Run And Results

-   `npm --prefix ui-next run test`: passed, 9 files and 36 tests.
-   `npm --prefix ui-next run typecheck`: passed.
-   `npm --prefix ui-next run build`: passed.
-   `node --experimental-strip-types --check server/src/app.ts`: passed.
-   `bun run build:esm`: passed.
-   `node --experimental-strip-types scripts/check-ui-next-route.ts`: passed after root `dist/` was generated by
    `bun run build:esm`.
-   `bun run lint`: passed.
-   `bun run build`: passed.

## Browser QA Status

-   Playwright opened `http://localhost:3339/ui-next`, clicked `Tin nhắn`, and checked desktop, tablet, and mobile.
-   Desktop 1440x900: passed; three-column messages layout rendered without horizontal overflow.
-   Tablet 768x1024: passed; layout collapsed to usable two-column flow with workspace spanning below.
-   Mobile 390x844: passed; layout stacked into one column without page-level horizontal overflow.
-   Breakpoint overflow checks at widths 1200, 1220, 1221, and 1280: passed.
-   Disabled sync button state in the no-account browser state: passed; button is disabled with muted styling and
    `cursor: not-allowed`.
-   Active scope buttons have persistent selected styling via `aria-pressed` and `.ui-button.active`.
-   Console result: 0 errors and 0 warnings.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-messages-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-messages-tablet-768.png`
    -   `docs/frontend-qa/ui-next-messages-mobile-390.png`

## Accessibility And Production Checks

-   Top navigation, scope controls, conversation rows, handled actions, refresh, and sync are semantic buttons.
-   Filters and draft composer use visible labels.
-   Empty, loading, error, disabled sync, and success states are represented in tests or browser QA.
-   Fallback from `unhandled` to `all` repeats on manual reload when no unhandled conversations are present.
-   Offline stored accounts cannot enqueue recent sync from `/ui-next`.
-   Stale async refreshes from sync or handled-state actions do not overwrite the inbox after the operator changes
    account/filter context.
-   Icons are decorative with `aria-hidden` where used.
-   Text uses fixed sizing and wrapping constraints; no viewport-scaled font sizing was added.

## Known Limitations

-   Port `3324` was already occupied by another process, so worktree browser QA used port `3339`.
-   The live QA environment had no accounts or stored conversations, so selected-account conversation and sync-success
    visuals were verified by component tests rather than live credentialed browser data.
-   Composer drafts are local only and do not send real Zalo messages.
-   AI suggestion and realtime listener startup are not included in this increment.
-   Credentialed Zalo login, listener streaming effects, real message sync, and message sending were not exercised.

## UI Next Account Context Foundation

## Request Summary

Continue the `/ui-next` redesign by adding the account context foundation before migrating more modules, so the new
shell can load accounts from the real server, show selected-account state, and keep fallback access to `/ui` for
unmigrated modules.

## Implementation Summary

-   Added a typed `/accounts` API service for `ui-next`.
-   Added `AccountProvider` and `useAccountContext` with loading, success, empty, error, refresh, default selection, and
    selection preservation behavior.
-   Wired `AccountProvider` into `App` and rendered account status, empty/error states, refresh, selected-account details,
    and online counts in `AppShell`.
-   Added `/ui` fallback links to placeholder modules that are not migrated yet.
-   Added focused Vitest coverage for the account API, account context, and app shell behavior.

## Files Changed

-   `ui-next/src/features/accounts/accountTypes.ts`
-   `ui-next/src/features/accounts/accountsApi.ts`
-   `ui-next/src/features/accounts/accountsApi.test.ts`
-   `ui-next/src/features/accounts/AccountContext.tsx`
-   `ui-next/src/features/accounts/AccountContext.test.tsx`
-   `ui-next/src/app/App.tsx`
-   `ui-next/src/app/App.test.tsx`
-   `ui-next/src/app/shell/AppShell.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/superpowers/specs/2026-06-22-ui-next-account-context-design.md`
-   `docs/superpowers/plans/2026-06-22-ui-next-account-context.md`
-   `docs/frontend-qa/ui-next-account-context-*.png`
-   `docs/frontend-qa/ui-next-account-context-*.snapshot.md`

## Routes And States Checked

-   Main server from the worktree: `http://localhost:3324`.
-   `GET http://localhost:3324/`: 200.
-   `GET http://localhost:3324/ui`: 200.
-   `GET http://localhost:3324/accounts`: 200.
-   `GET http://localhost:3324/ui-next`: 200.
-   `/ui-next` default Campaign route with account shell empty state.
-   `/ui-next` placeholder module via `Tin nhắn`, including `Mở trong UI cũ` fallback link to `/ui`.
-   Account context unit states: default account selection, manual selection, refresh preservation, and load error.

## Commands Run And Results

-   `npm install`: passed; npm audit reported existing root vulnerabilities.
-   `npm --prefix server install`: passed; npm audit reported existing server vulnerabilities.
-   `npm --prefix ui-next install`: passed.
-   `npm --prefix ui-next run test`: passed, 7 files and 17 tests.
-   `npm --prefix ui-next run typecheck`: passed.
-   `npm --prefix ui-next run build`: passed.
-   `node --experimental-strip-types scripts/check-ui-next-route.ts`: passed.
-   `node --experimental-strip-types --check server/src/app.ts`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.

## Browser QA Status

-   Playwright MCP opened `http://localhost:3324/ui-next` from the worktree server.
-   Desktop 1440x900: passed; account rail empty state, status strip, top navigation, and Campaign workspace rendered
    without overlap.
-   Desktop fallback state: passed; `Tin nhắn` placeholder exposed `Mở trong UI cũ` with `href="/ui"`.
-   Tablet 768x1024: passed; account rail stacked above content, nav wrapped cleanly, and no page-level horizontal
    overflow was visible.
-   Mobile 390x844: passed; account rail, status strip, nav rows, goal cards, and workbench stacked within the viewport.
-   Console result: 0 errors and 0 warnings.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-account-context-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-context-fallback-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-context-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-context-mobile-390.png`

## Accessibility And Production Checks

-   Account selector entries, refresh, navigation, goal cards, and fallback controls are semantic buttons or links.
-   Important loading, empty, error, selected, and fallback states are represented.
-   Keyboard tabbing reaches primary navigation and campaign controls.
-   Icons are decorative with `aria-hidden` where appropriate.

## Known Limitations

-   The live QA environment had zero accounts, so selected-account visual QA was covered by component tests rather than a
    real credentialed browser account.
-   Real Zalo login, QR refresh, account switching side effects, and credentialed campaign actions were not exercised.
-   `/ui-next` still intentionally falls back to `/ui` for non-Campaign modules until those modules are migrated.

## UI Next Foundation And Campaign Redesign

## Request Summary

Create a new React/Vite `/ui-next` operations console beside the existing `/ui`, prioritizing daily growth/CRM
operators and redesigning Campaign around goal-first workbenches.

## Implementation Summary

-   Added `ui-next/` as a React + Vite + TypeScript app with build, typecheck, and Vitest scripts.
-   Added shared API client and UI primitives for the new app.
-   Served built `/ui-next` assets from the Hono server while preserving `/ui`.
-   Added a goal-first Campaign module with `Nguồn nhóm`, `Kéo thành viên`, `Đăng bài`, `Nhắn tin`, and
    `Hàng đợi/Kiểm lỗi`.
-   Added first-pass split workbenches wired to existing Phase 1 APIs and validation helpers.
-   Excluded `ui-next/` from the root SDK `tsconfig.json` so `bun run build:esm` does not compile the independent Vite
    app package.
-   Fixed browser QA issues found during Playwright: missing favicon console error and mobile table overflow.

## Files Changed

-   `ui-next/`
-   `server/src/app.ts`
-   `scripts/check-ui-next-route.ts`
-   `tsconfig.json`
-   `.gitignore`
-   `eslint.config.js`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-campaign-desktop-1440.png`
-   `docs/frontend-qa/ui-next-campaign-tablet-768.png`
-   `docs/frontend-qa/ui-next-campaign-mobile-390.png`

## Routes And States Checked

-   Main server: `http://localhost:3324`.
-   `GET http://localhost:3324/`: 200.
-   `GET http://localhost:3324/ui`: 200.
-   `GET http://localhost:3324/accounts`: 200.
-   `GET http://localhost:3324/ui-next`: 200.
-   Campaign goal order: `Nguồn nhóm`, `Kéo thành viên`, `Đăng bài`, `Nhắn tin`, `Hàng đợi/Kiểm lỗi`.
-   Goal switching: each goal card opened its corresponding workbench.
-   Source Groups empty state and table wrapper.
-   Post/Message unresolved placeholder validation states.
-   Queue empty state and account-required run-next controls.

## Commands Run And Results

-   `npm --prefix ui-next install`: passed.
-   `npm --prefix ui-next install --save-dev @testing-library/user-event`: passed.
-   `npm --prefix ui-next run test`: passed, 4 files and 11 tests.
-   `npm --prefix ui-next run typecheck`: passed.
-   `npm --prefix ui-next run build`: passed.
-   `node --experimental-strip-types scripts/check-ui-next-route.ts`: passed.
-   `node --experimental-strip-types --check server/src/app.ts`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.

## Browser QA Status

-   Playwright opened `http://localhost:3324/ui-next`.
-   Desktop 1440x900: passed; five goal cards render in the approved order.
-   Tablet 768x1024: passed; navigation wraps cleanly and the split workbench remains usable.
-   Mobile 390x844: passed after fixing `min-width: 0` on panel/grid children; page-level horizontal overflow was removed
    and the source table remains contained in its scroll wrapper.
-   Console result after fixes: 0 errors.
-   Screenshot evidence:
    -   `docs/frontend-qa/ui-next-campaign-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-campaign-tablet-768.png`
    -   `docs/frontend-qa/ui-next-campaign-mobile-390.png`

## Accessibility And Production Checks

-   Primary navigation and goal cards are semantic buttons.
-   Forms use visible labels for inputs, selects, and textareas.
-   Workbench tables use table markup and are wrapped for narrow viewports.
-   Empty, loading, API error, and validation states are represented in the first-pass workbenches.
-   Icons are decorative with `aria-hidden` where appropriate.

## Known Limitations

-   `/ui-next` is not full parity yet. This increment covers the foundation and Campaign first pass.
-   `Tin nhắn`, `Tài khoản`, `Sự kiện`, and `AI/API/Công cụ` still need follow-up migration plans.
-   Credentialed Zalo actions, real QR login, message sending, member scanning, and queue execution were not exercised.
-   First-pass workbenches call existing APIs but do not yet implement every review/edit/approval affordance from the full
    parity spec.

Date: 2026-06-19

## Workbook-Based Group Posting

## Request Summary

Redesign the group-post workflow around the Google Sheet workbook where `01_TỔNG QUAN GR ZALO` holds target group
names/links and the `Lich_*` tabs hold templates/schedules suited to each group.

## Implementation Summary

-   Added `POST /phase1/template-workbook/plan` to parse the public workbook tabs:
    `01_TỔNG QUAN GR ZALO`, `KeHoach_ChiTiet`, `02_Pillars`, `03_MauDeal`, and all `Lich_*` tabs.
-   Filled down operational overview metadata inside each fixed group cluster so blank child rows inherit cadence,
    content focus, preferred time, and source notes.
-   Mapped groups to schedule tabs using `KeHoach_ChiTiet` first, then a conservative group-name fallback.
-   Added a `Workbook Zalo` section to `Chiến dịch` -> `Đăng bài` for loading the workbook, selecting a planned group,
    selecting a schedule row, applying the schedule message to the composer, and generating placeholder variables.
-   Kept the send safety model unchanged: workbook Zalo links are for planning/preview; queue/send still requires a
    selected app group with a real `source_group_id`.

## Files Changed

-   `server/src/routes/zalo-phase1.ts`
-   `server/src/ui.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/template-workbook-post-desktop-1440.png`
-   `docs/frontend-qa/template-workbook-post-tablet-768.png`
-   `docs/frontend-qa/template-workbook-post-mobile-390.png`

## Routes And States Checked

-   `GET http://localhost:3324/ui`: 200 after restarting the main app.
-   `POST http://localhost:3324/phase1/template-workbook/plan`: returned 55 workbook groups, 8 schedule tabs, 1020
    schedule rows, and 19 template catalog rows.
-   Browser workflow: `Chiến dịch` -> `Đăng bài`, loaded the workbook, selected the first overview group, applied the
    first `Lich_LMTD` schedule row, and verified the rendered preview plus poster prompt.

## Viewport Coverage

-   Desktop: 1440x900, no horizontal overflow; page `scrollWidth` 1425.
-   Tablet: 768x1024, no horizontal overflow; page `scrollWidth` 753.
-   Mobile: 390x844, no horizontal overflow; page `scrollWidth` 375.

## Browser QA Status

-   Playwright MCP was used against `http://localhost:3324/ui`.
-   Console result: 0 errors. The pre-existing Tailwind CDN production warning remains.
-   Screenshot references:
    -   `docs/frontend-qa/template-workbook-post-desktop-1440.png`
    -   `docs/frontend-qa/template-workbook-post-tablet-768.png`
    -   `docs/frontend-qa/template-workbook-post-mobile-390.png`

## Commands Run And Results

-   `node --experimental-strip-types --check server/src/routes/zalo-phase1.ts`: passed.
-   `node --experimental-strip-types --check server/src/ui.ts`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.

## Known Limitations

-   Workbook import uses public Google Sheet CSV export. If sharing is disabled, the current fallback is still manual
    paste/import through the existing placeholder panel.
-   In the checked workbook, all 55 overview groups had Zalo links but none matched an existing app `source_group_id`, so
    the UI correctly allowed preview/template generation but did not auto-select a group for sending.
-   Schedule messages still contain bracket placeholders such as `[tên sản phẩm]`; only `{{placeholder}}` values are
    auto-rendered by the app.

## Template Placeholder Messaging

## Request Summary

Add support for sending/posting Zalo messages from templates where `{{placeholder}}` values are replaced from
spreadsheet-style rows, matching the Google Sheet tab `KeHoach_ChiTiet`.

## Implementation Summary

-   Extended the Phase 1 template renderer to support arbitrary placeholder names, including Vietnamese sheet headers and
    keys containing punctuation such as `{{CTA/chuyển đổi}}`.
-   Preserved existing direct-message placeholders: `{{salutation}}`, `{{gender}}`, `{{gender_code}}`, `{{name}}`,
    `{{first_name}}`, and `{{zalo_uid}}`.
-   Added `template_variables` payload support so queued `send_message` and `post_group` actions render per target at
    execution time.
-   Added `POST /phase1/template-sheet/rows` for reading pasted CSV/TSV or public Google Sheet CSV exports.
-   Added a template-data panel to `Chiến dịch` -> `Đăng bài` with Google Sheet URL import, pasted CSV/TSV/JSON rows,
    token display, per-group row matching, and preview.
-   Added optional UID-based placeholder rows to the message campaign form.
-   Added a mobile overflow fix for the header/tool area and group picker labels.

## Files Changed

-   `server/src/routes/zalo-phase1.ts`
-   `server/src/ui.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/template-placeholder-post-desktop-1440-final.png`
-   `docs/frontend-qa/template-placeholder-post-tablet-768-final.png`
-   `docs/frontend-qa/template-placeholder-post-mobile-390-final.png`

## Routes And States Checked

-   `GET http://localhost:3324/ui`: 200 after restarting the main app.
-   `POST http://localhost:3324/phase1/template-sheet/rows`: parsed the provided Google Sheet URL and detected headers
    including `Nhóm Zalo final`, `Nhánh vận hành`, and `CTA/chuyển đổi`.
-   `POST http://localhost:3324/phase1/message-campaigns` with `dry_run: true`: rendered `Nhóm STARLAKE CTA ĐẶT UID
1234567890` with no unresolved placeholders.
-   Browser workflow: `Chiến dịch` -> `Đăng bài`, selected one group, pasted TSV placeholder rows, clicked `Xem preview`,
    and verified rendered output contained `CTA: ĐẶT` and the personalized note.

## Viewport Coverage

-   Desktop: 1440x900, preview rendered correctly.
-   Tablet: 768x1024, preview rendered correctly; page `scrollWidth` 753 on viewport 768.
-   Mobile: 390x844, preview rendered correctly; page `scrollWidth` 375 on viewport 390 after overflow fix.

## Browser QA Status

-   Playwright MCP was used against the running main app at `http://localhost:3324/ui`.
-   Console result: 0 errors. The pre-existing Tailwind CDN production warning remains.
-   Screenshot references:
    -   `docs/frontend-qa/template-placeholder-post-desktop-1440-final.png`
    -   `docs/frontend-qa/template-placeholder-post-tablet-768-final.png`
    -   `docs/frontend-qa/template-placeholder-post-mobile-390-final.png`

## Commands Run And Results

-   `node --experimental-strip-types --check server/src/routes/zalo-phase1.ts`: passed.
-   `node --experimental-strip-types --check server/src/ui.ts`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.

## Accessibility And Production Checks

-   Reused existing Phase 1 labels, inputs, textareas, buttons, result panels, and confirmation gates.
-   Preview and error states are visible before any queue/send action.
-   Unresolved placeholders block group-post queueing from the UI.
-   No real Zalo send/post action was executed during QA.

## Known Limitations

-   Google Sheet URL import uses public CSV export. Private sheets must be copied into the CSV/TSV/JSON textarea unless
    the server later gets authenticated Google access.
-   Row matching for group posts uses group ID first, then the configured group-name column such as `Nhóm Zalo final`.
-   The existing Tailwind CDN production warning remains until the frontend CSS pipeline changes.

Date: 2026-06-08

## Source Group Management Tab

## Request Summary

Add a Phase 1 tab to manage Zalo source groups by group link, with add/remove, group status, importance tagging, and
mapping to target groups.

## Implementation Summary

-   Added `QL nhóm nguồn` as a Phase 1 subtab in the main operations console.
-   Added a compact add/edit form for source link, name, cluster, priority, status, tags, account/source note, member
    count, conversion score, and target mapping.
-   Added a responsive management table with search, status, priority, cluster, and mapping filters.
-   Added inline quick updates for priority, status, target mapping, pause/activate/reject, edit, and delete.
-   Added source-group CRUD routes: `POST`, `PATCH`, and `DELETE /phase1/invite-source-groups`.
-   Preserved the existing review/send separation: this tab manages source-group data only; sending remains in the
    existing invite/queue workflow.
-   Added CDTET/internal target protection: CDTET targets are hidden from mapping dropdowns and rejected by source-group
    CRUD validation.

## Files Changed

-   `server/src/ui.ts`
-   `server/src/routes/zalo-phase1.ts`
-   `server/src/store.ts`
-   `server/src/phase1-invite-workflow.ts`
-   `scripts/check-group-manager-routes.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/phase1-source-groups-desktop-1440.png`
-   `docs/frontend-qa/phase1-source-groups-tablet-768.png`
-   `docs/frontend-qa/phase1-source-groups-mobile-390.png`

## Routes And States Checked

-   `GET http://localhost:3324/ui`: 200 after restarting the main app.
-   `GET http://localhost:3324/phase1/invite-source-groups`: 200.
-   UI navigation: `Chiến dịch` -> `QL nhóm nguồn`.
-   Add/edit/delete workflow: created a temporary source group through the UI form, changed status/priority/mapping,
    verified mapping clear, then deleted it. Final source-group count returned to 25.
-   Target dropdown safety: confirmed CDTET does not appear in form or table mapping options.

## Viewport Coverage

-   Desktop: 1440x900, no page-level horizontal overflow; wide table scrolls inside `.campaign-table-wrap`.
-   Tablet: 768x1024, no page-level horizontal overflow; filters and form remain usable.
-   Mobile: 390x844, no page-level horizontal overflow; form/filter controls keep tap-sized dimensions and the wide
    table scrolls horizontally inside its wrapper.

## Browser QA Status

-   In-app Browser `iab` was not available in this session; fallback Playwright MCP was available and used.
-   Console result for the current page state: 0 errors. One pre-existing Tailwind CDN production warning remains.
-   Screenshot references:
    -   `docs/frontend-qa/phase1-source-groups-desktop-1440.png`
    -   `docs/frontend-qa/phase1-source-groups-tablet-768.png`
    -   `docs/frontend-qa/phase1-source-groups-mobile-390.png`

## Commands Run And Results

-   `node --experimental-strip-types scripts/check-group-manager-routes.ts`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.

## Accessibility And Production Checks

-   Reused existing semantic buttons, labels, inputs, selects, status text, badges, cards, and table patterns.
-   Empty state is visible when filters return no source groups.
-   Error states are surfaced in the form result text and top status bar.
-   No credentialed Zalo scan/send/invite action is triggered from this tab.

## Known Limitations

-   The frontend is still served from the large inline `server/src/ui.ts`; long-term production cleanup should split it
    into frontend assets and a build-time CSS pipeline.
-   The Tailwind CDN production warning remains until the frontend CSS architecture is changed.
-   Real source-group scanning and invite sending were not exercised during this UI QA.

## Messages Recent Sync Background Queue

## Request Summary

Move the Messages tab "Đồng bộ hội thoại" flow from a long blocking HTTP request to an in-process background queue,
because the operator may run 40-50 Zalo accounts without deploying to Vercel/Supabase.

## Implementation Summary

-   Added a background recent-message sync queue in `server/src/routes/messages.ts`.
-   Kept the existing direct `/messages/:accountId/sync/recent` behavior for compatibility.
-   Added `background: true` support so UI calls enqueue jobs and receive a fast 202 response.
-   Added `GET /messages/sync/recent/queue` for polling active/queued job counts.
-   Changed the Messages Inbox sync button to enqueue selected account, or all active accounts when the inbox is in
    "Tất cả tài khoản" mode and no conversation is selected.
-   Reduced UI-triggered recent sync to 5 batches per account and added polling text for running/queued counts.
-   Added route checks for background enqueue, duplicate account guard, worker completion, and idle queue status.

## Files Changed

-   `server/src/routes/messages.ts`
-   `server/src/ui.ts`
-   `scripts/check-chat-inbox-routes.ts`
-   `docs/FRONTEND_FINAL_REPORT.md`

## Routes And States Checked

-   `GET http://localhost:3324/ui`: 200 after restarting the main app.
-   `GET http://localhost:3324/messages/sync/recent/queue`: 200, `maxConcurrent=2`, `pendingCount=0`.
-   In-memory route check: direct recent sync, background enqueue, duplicate enqueue prevention, worker completion, and
    queue idle state.

## Viewport Coverage

-   Playwright MCP opened `/ui` and captured a desktop smoke screenshot.
-   Responsive code/static review covered the changed controls in the existing Messages sidebar layout.
-   Mobile/tablet viewport resizing was not available from the exposed Playwright MCP controls in this session, so full
    390x844 and 768x1024 visual screenshots were not captured for this small behavior-only change.

## Browser QA Status

-   Playwright MCP opened `http://localhost:3324/ui`.
-   Console result: 0 errors. One pre-existing Tailwind CDN production warning remains.
-   Screenshot reference: `docs/frontend-qa/zca-messages-queue-ui-smoke.png`.
-   Snapshot reference: `docs/frontend-qa/zca-messages-queue-ui-snapshot.md`.

## Commands Run And Results

-   `node --experimental-strip-types scripts/check-chat-inbox-routes.ts`: passed.
-   `node --experimental-strip-types scripts/check-chat-inbox-store.ts`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.

## Accessibility And Production Checks

-   Reused existing semantic buttons/selects and status text regions.
-   Added loading/running/queued/error copy without changing the established visual system.
-   Preserved the existing layout and control sizes; no new dense controls or fixed-width elements were introduced.
-   The queue defaults are configurable by `MESSAGE_RECENT_SYNC_MAX_CONCURRENT` and `MESSAGE_RECENT_SYNC_MAX_PENDING`.

## Known Limitations

-   The queue is in-process memory. Restarting the Node server clears queued jobs that have not completed.
-   Message persistence still uses `server/data/store.json`; this queue prevents blocking requests but does not make JSON
    storage suitable for unlimited message history.
-   Real Zalo recent-message sync was not exercised during browser QA to avoid triggering account API calls from the UI.
-   The existing Tailwind CDN production warning remains until the frontend gets a build-time CSS pipeline.

Date: 2026-06-07

## Controlled Zalo Invite Workflow

## Request Summary

Add a controlled Zalo invite/kéo nhóm workflow to the main Phase 1 console, with source/target group import, candidate
generation, operator review, skip/approve actions, and guarded enqueueing of approved invite messages. The app startup
and QA target is the main operations console, not the standalone QR console.

## Implementation Summary

-   Added invite target/source group storage, candidate storage, invite event logging, and pure mapping/message helpers.
-   Added Phase 1 invite routes for importing target/source groups, generating/listing candidates, approving, skipping,
    editing messages, enqueueing approved candidates, stats, and event history.
-   Added the `Chiến dịch` -> `Kéo nhóm` operator UI with import panels, generation controls, review table, bulk
    approve/skip, enqueue controls, empty/error states, and mobile/tablet stacking.
-   Added seven MCP tools for the server-backed invite workflow and updated both `mcp/src/index.ts` and the tracked
    runtime `mcp/dist/index.js`.
-   Hardened the static workflow check so it now fails if MCP source or runtime dist is missing the invite tools.
-   Hardened review follow-up guards so approve/enqueue reject missing or unsafe target links, enqueue relinks an existing
    active invite action instead of creating a duplicate, and skip no longer hides failed/blocked/missing linked actions.

## Files Changed

-   `server/src/ui.ts`
-   `server/src/routes/zalo-phase1.ts`
-   `server/src/store.ts`
-   `server/src/phase1-invite-workflow.ts`
-   `mcp/src/index.ts`
-   `mcp/dist/index.js`
-   `scripts/check-zalo-invite-workflow.ts`
-   `docs/FRONTEND_FINAL_REPORT.md`

## Routes And States Checked

-   Existing server on `http://localhost:3324/ui`: returned 200, but it was a stale process and did not contain the new
    `Kéo nhóm` UI.
-   Worktree verification server: `http://localhost:3334/ui`.
-   `GET http://localhost:3334/`: 200.
-   `GET http://localhost:3334/ui`: 200.
-   `GET http://localhost:3334/accounts`: 200.
-   Main navigation: `Chiến dịch`.
-   Campaign subtab: `Kéo nhóm`.
-   Empty invite dashboard/stats state.
-   Empty candidates table state.
-   Client-side error state from `Xem thử ứng viên` without a campaign id.
-   In-memory route guard QA with temporary `DATA_DIR`: approve missing/unsafe target links, enqueue duplicate active
    invite action, and skip linked failed action.

## Viewport Coverage

-   Desktop: 1440x900.
-   Tablet: 768x1024.
-   Mobile: 390x844.

## Browser QA Status

-   Playwright MCP opened the main app at `http://localhost:3334/ui`, activated `Chiến dịch` -> `Kéo nhóm`, and captured
    screenshots at all required viewports.
-   Console result: 0 errors. The only warning is the pre-existing Tailwind CDN production warning.
-   Desktop invite view: forms, stats, actions, and table empty state rendered without visible overlap.
-   Tablet invite view: forms stack correctly; the wide candidate table scrolls inside `.campaign-table-wrap`.
-   Mobile invite view: nav, subtabs, stats, forms, CTA rows, enqueue controls, and error state remain usable; the wide
    candidate table scrolls inside its table wrapper.
-   Screenshot references from Playwright MCP:
    -   `zalo-invite-desktop-1440x900.png`
    -   `zalo-invite-tablet-768x1024.png`
    -   `zalo-invite-mobile-390x844.png`

## Commands Run And Results

-   `npm ci` in `server/`: passed; installed runtime dependencies needed to start the main server.
-   `node --experimental-strip-types scripts/check-zalo-invite-workflow.ts`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.
-   `bun run build` in `mcp/`: passed and regenerated MCP runtime dist.
-   In-memory route guard QA script: passed.

## Accessibility And Production Checks

-   Invite workflow uses semantic buttons, inputs, selects, checkboxes, textareas, links, and table markup.
-   Visible focus treatment is inherited from the existing operations design system.
-   Target group links are rendered only when safe and use `rel="noopener noreferrer"`.
-   Candidate selection is only rendered for actionable candidates.
-   Empty/error states are visible and do not crash the UI.

## Known Limitations

-   Google Sheet direct OAuth sync is not included. Import uses pasted/exported JSON rows.
-   Real Zalo login, member scanning, message sending, listener streaming, and queue execution require credentials and
    were not exercised.
-   The existing Tailwind CDN production warning remains until the frontend gets a build-time CSS pipeline.
-   `server/src/ui.ts` remains a large inline HTML/CSS/JS file; splitting frontend assets is still needed for stronger
    production maintainability.
-   `npm ci` reported two moderate dependency vulnerabilities in `server/`; `npm audit fix` was not run because it may
    change dependencies outside this feature scope.

Date: 2026-05-21

## Request Summary

Apply the repository frontend skill workflow, audit the existing frontend, create planning/design docs, redesign the whole frontend, validate with lint/build/browser QA, and document the result.

## Implementation Summary

-   Created the required audit, product UX, design system, task, and final report docs.
-   Redesigned `server/src/ui.ts` with a modern operations-console shell, shared design tokens, normalized component styles, responsive panes, improved modals/drawers/cards/tables/forms/buttons, and mobile overflow fixes.
-   Redesigned `ui/public/index.html` to match the main product visual language and added a chat empty state.
-   Completed a second-pass polish layer that strengthens active navigation, card elevation, mobile first impression, button hierarchy, empty states, and compact QR styling.
-   Added favicon links to both frontend entry points.
-   Preserved existing business logic, route contracts, element IDs, and event handlers.

## Files Changed

-   `server/src/ui.ts`
-   `ui/public/index.html`
-   `eslint.config.js`
-   `tsconfig.json`
-   `src/apis.ts` (regenerated by `scripts/buildAPI.js` during manual build validation)
-   `docs/FRONTEND_REDESIGN_AUDIT.md`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_PRODUCT_UX_PLAN.md`
-   `docs/DESIGN_SYSTEM.md`
-   `docs/DESIGN_SYSTEM_NOTES.md`
-   `docs/FRONTEND_REDESIGN_TASKS.md`
-   `docs/FRONTEND_REDESIGN_REPORT.md`
-   `docs/FRONTEND_POLISH_AUDIT.md`
-   `docs/FRONTEND_POLISH_REPORT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/*.png`

## Routes, Screens, And States Checked

-   `http://localhost:3330/ui`
-   API default panel.
-   Phase 1 dashboard.
-   Chat AI panel.
-   MCP tools drawer.
-   Login modal.
-   Compact QR screen via static server at `http://localhost:3331/`.

## Viewport Coverage

-   Desktop: 1440x900.
-   Tablet: 768x1024.
-   Mobile: 390x844.

## Playwright / Browser QA Status

-   Main `/ui`: passed visual smoke checks with no horizontal page overflow.
-   Compact HTML: passed static visual smoke checks with no horizontal page overflow.
-   Screenshots captured in `docs/frontend-qa/`:
    -   `frontend-redesign-main-desktop.png`
    -   `frontend-redesign-main-modal-desktop.png`
    -   `frontend-redesign-main-tablet.png`
    -   `frontend-redesign-main-mobile-fixed.png`
    -   `frontend-redesign-chat-mobile.png`
    -   `frontend-redesign-compact-desktop-static.png`
    -   `frontend-redesign-compact-mobile-static.png`
    -   `frontend-polish-main-desktop.png`
    -   `frontend-polish-phase1-desktop.png`
    -   `frontend-polish-main-tablet.png`
    -   `frontend-polish-main-mobile.png`
    -   `frontend-polish-chat-mobile.png`
    -   `frontend-polish-compact-desktop-static.png`
    -   `frontend-polish-compact-mobile-static.png`

## Console Results

-   Main `/ui`: no console errors after adding the favicon. One Tailwind CDN production warning remains.
-   Compact static HTML: one expected `/api/qr` 404 because the real Bun server was not running.

## Commands Run And Results

-   `bun run lint`: failed, `bun` not found.
-   `npm run lint`: passed after excluding `tmp-work/**`.
-   `npm run build:esm`: passed after excluding `tmp-work/**`.
-   `npm run build`: failed in `prebuild`, `bun` not found.
-   Manual equivalent build phases passed: `node scripts/buildAPI.js`, `npx rimraf dist`, `npm run build:esm`, `npm run build:cjs`.
-   `npx eslint server/src/ui.ts`: passed.

## Accessibility Checks Performed

-   Verified visible focus styling is present for buttons, tabs, inputs, selects, and textareas.
-   Increased mobile tap target sizes for primary shell controls.
-   Checked mobile navigation remains reachable through horizontal tab scrolling.
-   Checked modal and drawer sizing at mobile width.
-   Checked important text/controls do not horizontally overflow the page at required viewports.
-   Added reduced-motion handling for redesigned CSS animation/transition surfaces.

## Issues Fixed During QA

-   Fixed missing favicon 404 on the main UI.
-   Fixed mobile sidebar content painting beyond its constrained height.
-   Fixed active tab styling being overridden by generic tab button specificity.
-   Tightened mobile header/sidebar proportions so the main workflow appears earlier.

## Known Limitations

-   Bun is unavailable in this environment, so the required Bun commands and compact Bun server could not run.
-   `tmp-work/**` is now excluded from lint and TypeScript so source-tree checks can pass while scratch copies remain in the worktree.
-   Real Zalo QR login, listener, and mutation flows require credentials and were not exercised.
-   The existing Tailwind CDN warning remains until the app gets a build-time CSS pipeline.

## API Tab Removal

Date: 2026-05-26

Request summary:

-   Remove the unnecessary API tab from the main dashboard UI.

Implementation summary:

-   Removed the visible API tab and API tester panel from `server/src/ui.ts`.
-   Made `Tài khoản` the default active tab so the app opens into account management instead of the API tester.
-   Updated the header subtitle to remove the API-testing emphasis.
-   Preserved the hidden shared account selector used by existing account/message/campaign flows.
-   Added guards around legacy API helper paths so stored API history or old shortcuts do not break the page.

Files changed:

-   `server/src/ui.ts`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `src/apis.ts` was regenerated by `bun run build` through `scripts/buildAPI.js`.

Routes and states checked:

-   `http://127.0.0.1:3324/ui`
-   Default dashboard load.
-   Main navigation: `Tin nhắn` and `Chiến dịch` tab switching.

Viewport coverage:

-   Mobile: 390x844.
-   Tablet: 768x1024.
-   Desktop: 1440x900.

Playwright / browser QA status:

-   Playwright MCP visual QA passed for `/ui`.
-   Confirmed `#tab-api` and `#panel-api` are absent.
-   Confirmed `Tài khoản` is the active default tab.
-   Confirmed no horizontal page overflow at required viewports.
-   Screenshots captured:
    -   `docs/frontend-qa/api-tab-removed-mobile.png`
    -   `docs/frontend-qa/api-tab-removed-tablet.png`
    -   `docs/frontend-qa/api-tab-removed-desktop.png`

Commands run and results:

-   `npm run lint`: passed.
-   `npx eslint server/src/ui.ts`: passed.
-   Cached Bun binary `bun run lint`: passed.
-   Cached Bun binary `bun run build:esm`: passed.
-   Cached Bun binary `bun run build`: passed.
-   `npx --yes bun run lint`: failed before script execution because npm could not fetch/write cache under sandbox constraints.

Known limitations:

-   The existing Tailwind CDN production warning remains pre-existing and out of scope.
-   Real Zalo login, listener, API mutations, and campaign execution still require credentials and were not exercised.

## Feature Simplification Pass

Date: 2026-05-21

Request summary:

-   Analyze the whole product for unnecessary, duplicated, unfinished, or low-value features.
-   Define a tighter MVP scope.
-   Simplify the UI without deleting working backend functionality.

Implementation summary:

-   Added feature simplification audit, MVP scope, UX plan, and final report docs.
-   Reduced primary `/ui` navigation to API, Chat AI, Listener, Accounts, and Campaigns.
-   Hid MCP, Data, and History primary tabs by default while keeping them available through contextual actions and `?advanced=1` / `localStorage.zca_show_advanced_ui=1`.
-   Collapsed the sidebar proxy panel by default.
-   Hid Phase 1 Accounts, CRM Sync, and manual queue-action creation by default.
-   Moved API History and Datasets into secondary workflow actions.

Routes, screens, and states checked:

-   `http://localhost:3330/ui`
-   `http://localhost:3330/ui?advanced=1`
-   Primary tabs: API, Chat AI, Listener, Accounts, Campaigns.
-   Hidden/default advanced navigation state.
-   Advanced navigation revealed with `?advanced=1`.
-   Collapsed proxy panel.
-   Phase 1 simplified subtabs.

Viewport coverage:

-   Desktop: 1440x900.
-   Tablet: 768x1024.
-   Mobile: 390x844.

Playwright/browser QA status:

-   Main `/ui`: passed visual/navigation smoke checks with no page-level horizontal overflow.
-   Console: 0 errors, 1 known Tailwind CDN production warning.
-   Screenshots captured:
    -   `docs/frontend-qa/feature-simplification-main-desktop.png`
    -   `docs/frontend-qa/feature-simplification-main-tablet.png`
    -   `docs/frontend-qa/feature-simplification-main-mobile.png`
    -   `docs/frontend-qa/feature-simplification-chat-mobile.png`
    -   `docs/frontend-qa/feature-simplification-campaigns-mobile.png`

Commands run and results:

-   `npm run lint`: passed.
-   `npm run build:esm`: passed.
-   `npm run build`: failed at `prebuild` because `bun` is not installed.
-   `node scripts/buildAPI.js; npx rimraf dist; npm run build:esm; npm run build:cjs`: passed.

Known limitations:

-   Advanced surfaces are hidden, not removed, so backend and DOM complexity remain for future cleanup.
-   Credentialed Zalo flows were not exercised.
-   Tailwind CDN warning remains.

## Campaign Section Redesign Pass

Date: 2026-05-21

Request summary:

-   Redesign the Campaign section to be modern, clean, responsive, and easier to use.
-   Inspect Campaign routes, pages, components, forms, tables, filters, states, and mobile layout before coding.
-   Preserve existing business logic and API behavior.

Implementation summary:

-   Created `docs/CAMPAIGN_UI_AUDIT.md` before implementation and added a Campaign addendum to `docs/FRONTEND_AUDIT.md`.
-   Redesigned the Phase 1 Campaign panel in `server/src/ui.ts` with a dedicated Campaign header, responsive subnav, status pill, KPI grid, quick action strip, insight cards, polished forms, filter bars, table wrappers, result panels, and empty states.
-   Improved Campaign dashboard, Leads, Groups, and Queue screens while preserving existing route contracts, element IDs, and click handlers.
-   Added practical search filters for leads, group candidates, group members, and action queue.
-   Fixed mobile/tablet table behavior so wide data scrolls inside table panels instead of stretching the Campaign page.

Browser QA:

-   Checked `http://localhost:3330/ui` with Playwright at 1440x900, 768x1024, and 390x844.
-   Checked Campaign subtabs: Dashboard, Leads, Groups, Queue.
-   Result: no page-level or Campaign-panel horizontal overflow.
-   Console result: no errors; one existing Tailwind CDN production warning remains.
-   Campaign screenshots saved under `docs/frontend-qa/campaign-*.png`.

Commands run:

-   `npm run lint`: passed.
-   `npm run build:esm`: passed.
-   `npm run build`: failed because `bun` is not installed.
-   Manual equivalent build passed: `node scripts/buildAPI.js`, `npx rimraf dist`, `npm run build:esm`, `npm run build:cjs`.
-   Final `npm run lint`: passed.

Known limitations:

-   Real credentialed Zalo flows were not tested.
-   Tailwind CDN production warning remains from the existing frontend setup.
-   Campaign UI remains in the large inline `server/src/ui.ts` file.

## Vietnamese UI Localization Pass

Date: 2026-05-21

Request summary:

-   Localize selected user-facing frontend text into clear, natural Vietnamese.
-   Preserve internal variable names, API routes, enum values, database fields, and business behavior.

Implementation summary:

-   Localized the main `/ui` shell title, navigation, account/API controls, login QR flow, data panel, MCP tools panel, chat toolbar, and Campaign section labels.
-   Rewrote hard-to-scan mixed English/Vietnamese Campaign copy for dashboard cards, forms, filters, tables, queue states, empty states, errors, and action feedback.
-   Kept technical identifiers visible where they are actual data or field keys, such as API method names, tool names, `account_id`, `campaign_id`, `template_id`, and JSON payload keys.
-   Updated the compact static UI in `ui/public/index.html` for QR alt text, page title, tools empty states, and parameter labels.

Files changed:

-   `server/src/ui.ts`
-   `ui/public/index.html`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and screens checked:

-   `http://localhost:3330/ui`
-   Main tabs: API, Trợ lý AI, Sự kiện, Tài khoản, Chiến dịch.
-   Campaign subtabs: Tổng quan, Khách tiềm năng, Nhóm, Hàng đợi.
-   Secondary Data panel opened from Trợ lý AI.
-   MCP tools drawer opened from Trợ lý AI.

Viewport coverage:

-   Desktop: 1440x900.
-   Tablet: 768x1024.
-   Mobile: 390x844.

Playwright/browser QA status:

-   No page-level horizontal overflow detected on checked viewports.
-   Console: 0 errors, 1 known Tailwind CDN production warning.
-   Localized text smoke check found no targeted English leaks for the changed shell/Campaign/Data/MCP surfaces.
-   Screenshots captured:
    -   `docs/frontend-qa/vietnamese-localization-campaign-desktop.png`
    -   `docs/frontend-qa/vietnamese-localization-campaign-tablet.png`
    -   `docs/frontend-qa/vietnamese-localization-campaign-mobile.png`
    -   `docs/frontend-qa/vietnamese-localization-console.log`

Commands run:

-   `npm run lint`: passed.
-   `npm run build:esm`: passed.
-   `npm run build`: failed at `prebuild` because `bun` is not installed.
-   Manual equivalent build passed: `node scripts/buildAPI.js`, `npx rimraf dist`, `npm run build:esm`, `npm run build:cjs`.

Known limitations:

-   API method names, MCP tool names, JSON keys, and data column names remain technical by design.
-   Real credentialed Zalo login/listener/mutation flows were not exercised.
-   Tailwind CDN production warning remains from the existing frontend setup.

## Message Management Pass

Date: 2026-05-21

Request summary:

-   Add complete message synchronization and message management for each account.
-   Preserve existing account/session architecture and avoid duplicate messages across repeated syncs.

Implementation summary:

-   Added a primary `Tin nhắn` tab to `server/src/ui.ts`.
-   Added account selection, group/thread sync controls, search/filter controls, stats cards, message list, message actions,
    empty/loading/error states, and sync history.
-   Added responsive desktop/mobile layout for the message workflow.
-   Added docs in `docs/MESSAGE_SYNC_REPORT.md`.

Browser QA:

-   Checked `http://localhost:3330/ui` with Playwright at 1440x900 and 390x844.
-   Checked the new `Tin nhắn` tab, empty state, stats cards, sync controls, filters, and responsive overflow.
-   Result: no page-level horizontal overflow.
-   Console: 0 errors, 1 existing Tailwind CDN production warning.
-   Screenshots:
    -   `docs/frontend-qa/message-management-desktop.png`
    -   `docs/frontend-qa/message-management-mobile.png`
    -   `docs/frontend-qa/message-management-console.log`

Commands run:

-   `npm run lint`: passed.
-   `npm run build:esm`: passed.
-   `npm run build`: failed at `prebuild` because `bun` is not installed.
-   Manual equivalent build passed: `node scripts/buildAPI.js`, `npx rimraf dist`, `npm run build:esm`, `npm run build:cjs`.

Known limitations:

-   Historical DM fetch is not exposed by the current SDK; DM messages are persisted from listener `message` and
    `old_messages` events.
-   Real credentialed Zalo sync was not executed.

## Chat Inbox Operations Pass

Date: 2026-05-26

Request summary:

-   Replace the separate message-management tab with a Chat inbox that can receive, store, send, and manage messages
    across accounts.
-   Keep stored-message access usable without requiring a live Zalo login.
-   Remove the now-unnecessary primary `Tin nhắn` tab and keep Chat as the message operations surface.

Implementation summary:

-   Added stored conversation summaries, per-thread handled state, recent message loading, and AI suggestion support.
-   Added message inbox routes for conversation lists, thread detail, handled-state updates, AI suggestions, sync, and send.
-   Rebuilt the Chat tab as a three-pane inbox with account filters, thread filters, listener controls, conversation list,
    empty/loading/error states, thread workspace, composer, AI reply draft, and CRM handoff.
-   Hardened frontend event handling by removing dynamic inline conversation row handlers, closing Chat-owned listener
    streams when leaving the tab, and guarding concurrent CRM saves.
-   Removed the primary `Tin nhắn` tab from the dashboard while preserving the underlying message APIs.

Files changed:

-   `server/src/store.ts`
-   `server/src/routes/messages.ts`
-   `server/src/chat.ts`
-   `server/src/ui.ts`
-   `server/src/index.ts`
-   `server/src/bot.ts`
-   `server/src/routes/listen.ts`
-   `scripts/check-chat-inbox-store.ts`
-   `scripts/check-chat-inbox-routes.ts`
-   `docs/CHAT_INBOX_SPEC.md`
-   `docs/CHAT_INBOX_PLAN.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/chat-inbox-mobile.png`
-   `docs/frontend-qa/chat-inbox-tablet.png`
-   `docs/frontend-qa/chat-inbox-desktop.png`

Routes and states checked:

-   `http://localhost:3434/ui`
-   Chat tab open from the dashboard.
-   No-account empty state.
-   Account filter, status filter, thread-type filter, search input, sync action, listener account rail, conversation
    list empty state, and thread workspace empty state.
-   Primary navigation no longer exposes `Tin nhắn`.

Viewport coverage:

-   Mobile: 390x844.
-   Tablet: 768x1024.
-   Desktop: 1440x900.

Playwright/browser QA status:

-   Codex in-app browser was unavailable in this session (`iab` browser not available), so Playwright MCP was used as
    the real-browser fallback.
-   Playwright opened `/ui`, activated Chat, and captured screenshots at all required viewports.
-   No console errors or page errors were reported. The existing Tailwind CDN production warning remains pre-existing.
-   No page-level horizontal overflow was detected at the checked viewports.
-   Screenshots captured:
    -   `docs/frontend-qa/chat-inbox-mobile.png`
    -   `docs/frontend-qa/chat-inbox-tablet.png`
    -   `docs/frontend-qa/chat-inbox-desktop.png`

Commands run and results:

-   `node --experimental-strip-types scripts/check-chat-inbox-store.ts`: passed.
-   `node --experimental-strip-types scripts/check-chat-inbox-routes.ts`: passed.
-   Cached Bun binary `bun run lint`: passed.
-   Cached Bun binary `bun run build:esm`: passed.
-   Cached Bun binary `bun run build`: passed.

Accessibility and production checks:

-   Chat filters use semantic buttons/select/input controls with visible focus states from the existing design system.
-   Status and thread filters expose `role="tab"` and `aria-selected`.
-   Empty states are visible when no accounts or conversations exist.
-   Error-state copy is present for conversation load, thread load, send, sync, listener, AI suggestion, and CRM failures.
-   Mobile/tablet/desktop layouts were checked for clipping, overlap, and page-level overflow.

Known limitations:

-   Real Zalo login, listener streaming, message send, historical group sync, and CRM external sync require credentials or
    external service configuration and were not exercised.
-   The Chat workspace composer appears after a real conversation is selected; the no-account QA state only verifies the
    empty workspace.
-   The existing Tailwind CDN production warning remains until the app moves to a build-time CSS pipeline.

## Campaign Create Group Pass

Date: 2026-05-27

Request summary:

-   Add a Campaign workflow for creating a new Zalo group from selected resolved leads plus manually entered Zalo user
    IDs.

Implementation summary:

-   Added a `Tạo nhóm Zalo` card to `Chiến dịch` → `Khách tiềm năng`.
-   The form accepts a group name, selected leads that already have `zalo_uid`, and extra manual Zalo user IDs.
-   Member IDs are parsed from common separators, deduplicated, and previewed before submit.
-   Submit reuses the existing proxy route `POST /api/:accountId/createGroup`; no new backend store or route was added.
-   Added a non-credentialed verification script for member parsing and deduplication behavior.

Files changed:

-   `server/src/ui.ts`
-   `scripts/check-campaign-create-group.ts`
-   `docs/superpowers/specs/2026-05-27-campaign-create-group-design.md`
-   `docs/superpowers/plans/2026-05-27-campaign-create-group.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/campaign-create-group-mobile.png`
-   `docs/frontend-qa/campaign-create-group-tablet.png`
-   `docs/frontend-qa/campaign-create-group-desktop.png`

Routes and states checked:

-   `http://localhost:3434/ui`
-   `Chiến dịch` primary tab.
-   `Khách tiềm năng` Campaign subtab.
-   Empty resolved-lead state for the create-group picker.
-   Manual-ID preview state with duplicate IDs.

Viewport coverage:

-   Mobile: 390x844.
-   Tablet: 768x1024.
-   Desktop: 1440x900.

Playwright/browser QA status:

-   Playwright MCP opened `/ui`, switched to `Chiến dịch` → `Khách tiềm năng`, and scrolled the create-group card into
    view for screenshots.
-   No console errors or page errors were reported. The existing Tailwind CDN production warning remains pre-existing.
-   No page-level horizontal overflow was detected at the checked viewports.
-   Screenshots captured:
    -   `docs/frontend-qa/campaign-create-group-mobile.png`
    -   `docs/frontend-qa/campaign-create-group-tablet.png`
    -   `docs/frontend-qa/campaign-create-group-desktop.png`

Commands run and results:

-   `node --experimental-strip-types scripts/check-campaign-create-group.ts`: passed.
-   `npx eslint server/src/ui.ts`: passed.
-   Cached Bun binary `bun run lint`: passed.
-   Cached Bun binary `bun run build:esm`: passed.
-   Cached Bun binary `bun run build`: passed.

Accessibility and production checks:

-   The new workflow uses labeled inputs, textarea, checkbox rows, semantic buttons, existing visible focus styles, and
    the existing Campaign empty/result panels.
-   Error messages are shown in-place for missing account, missing group name, no members, and API failures.
-   The form preserves entered data on validation or API failure so the operator can retry.

Known limitations:

-   Real group creation was not clicked during QA because it mutates a live Zalo account.
-   The local QA data had no resolved leads, so the lead-picker empty state was verified; the member-building helper covers
    resolved lead IDs through non-credentialed checks.
-   Group avatar upload and first-message automation are intentionally out of scope for this pass.

## Campaign Create Group Scanned Members Pass

Date: 2026-05-27

Request summary:

-   Make the create-group workflow use `Thành viên nhóm đã quét` so operators can create groups from members collected in
    the Campaign group-scanning workflow instead of handling Zalo UID manually.

Implementation summary:

-   Added a `Chọn thành viên nhóm đã quét` picker to the existing `Tạo nhóm Zalo` card.
-   The picker reads `phase1Data.groupMembers`, shows member name, source group ID, CRM stage, and UID, and preserves
    selected rows while sources refresh.
-   Renamed the resolved lead source to `Chọn khách đã dò Zalo` for clearer product language.
-   Updated create-group member building so it merges selected resolved leads, selected scanned group members, and manual
    IDs with deduplication.
-   Extended the non-credentialed verification script to cover scanned member extraction and cross-source deduplication.

Files changed:

-   `server/src/ui.ts`
-   `scripts/check-campaign-create-group.ts`
-   `docs/superpowers/specs/2026-05-27-campaign-create-group-scanned-members-design.md`
-   `docs/superpowers/plans/2026-05-27-campaign-create-group-scanned-members.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/campaign-create-group-scanned-members-mobile.png`
-   `docs/frontend-qa/campaign-create-group-scanned-members-tablet.png`
-   `docs/frontend-qa/campaign-create-group-scanned-members-desktop.png`

Routes and states checked:

-   `http://localhost:3434/ui`
-   `Chiến dịch` primary tab.
-   `Khách tiềm năng` Campaign subtab.
-   Scanned group member picker populated from local `groupMembers` data.
-   Preview state after selecting a scanned member and entering duplicate manual IDs.

Viewport coverage:

-   Mobile: 390x844.
-   Tablet: 768x1024.
-   Desktop: 1440x900.

Playwright/browser QA status:

-   Playwright MCP opened `/ui`, switched to `Chiến dịch` → `Khách tiềm năng`, and scrolled the scanned-member picker into
    view for screenshots.
-   Local data exposed 160 scanned member checkbox rows in the create-group picker.
-   No console errors or page errors were reported. The existing Tailwind CDN production warning remains pre-existing.
-   No page-level horizontal overflow was detected at the checked viewports.
-   Screenshots captured:
    -   `docs/frontend-qa/campaign-create-group-scanned-members-mobile.png`
    -   `docs/frontend-qa/campaign-create-group-scanned-members-tablet.png`
    -   `docs/frontend-qa/campaign-create-group-scanned-members-desktop.png`

Commands run and results:

-   `node --experimental-strip-types scripts/check-campaign-create-group.ts`: passed.
-   `npx eslint server/src/ui.ts scripts/check-campaign-create-group.ts`: passed.
-   Cached Bun binary `bun run lint`: passed.
-   Cached Bun binary `bun run build:esm`: passed.
-   Cached Bun binary `bun run build`: passed.

Known limitations:

-   Real group creation was not clicked during QA because it mutates a live Zalo account.
-   The picker currently shows up to 160 unique scanned member UIDs in the create-group card; larger member operations
    should continue to use the dedicated Groups/member table workflows.

## Campaign Group Invite Pass

Date: 2026-05-27

Request summary:

-   Add a Campaign workflow for inviting users into an existing Zalo group.
-   Account for Zalo-side quota errors such as `MAX_QUOTA_INVITE_STRANGER_PHONEID`.

Implementation summary:

-   Added `POST /phase1/group-invites/batch` with dry-run preview, daily `invite_group` quota metadata, low default limit,
    delay/jitter controls, approved action-queue creation, and optional sequential execution.
-   Extended action execution stop rules so quota errors stop remaining delayed batch actions.
-   Added a `Mời vào nhóm hiện có` card in `Chiến dịch` -> `Nhóm`.
-   Added shortcuts from group rows to prefill a source group and from scanned member rows to append a UID.
-   Added a non-credentialed verification script for invite UID parsing, source-group filtering, deduplication, and static
    route coverage.

Files changed:

-   `server/src/routes/zalo-phase1.ts`
-   `server/src/ui.ts`
-   `scripts/check-campaign-group-invite.ts`
-   `docs/superpowers/specs/2026-05-27-campaign-invite-group-design.md`
-   `docs/superpowers/plans/2026-05-27-campaign-invite-group.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/campaign-group-invite-mobile.png`
-   `docs/frontend-qa/campaign-group-invite-tablet.png`
-   `docs/frontend-qa/campaign-group-invite-desktop.png`
-   `docs/frontend-qa/campaign-group-invite-card-mobile.png`
-   `docs/frontend-qa/campaign-group-invite-card-tablet.png`
-   `docs/frontend-qa/campaign-group-invite-card-desktop.png`

Routes and states checked:

-   `http://localhost:3434/ui`
-   `Chiến dịch` primary tab.
-   `Nhóm` Campaign subtab.
-   Invite-card default state.
-   Browser dry-run state with target group ID and two manual UID values; no real Zalo invite was executed.

Viewport coverage:

-   Mobile: 390x844.
-   Tablet: 768x1024.
-   Desktop: 1440x900.

Playwright/browser QA status:

-   Playwright MCP opened `/ui`, switched to `Chiến dịch` -> `Nhóm`, scrolled the invite card into view, and captured
    screenshots at all required viewports.
-   No console errors were reported. The existing Tailwind CDN production warning remains pre-existing.
-   No page-level horizontal overflow was detected at the checked viewports.
-   Dry-run returned the expected preview result without mutating Zalo.

Commands run and results:

-   `node --experimental-strip-types scripts/check-campaign-group-invite.ts`: passed.
-   `node --experimental-strip-types scripts/check-campaign-create-group.ts`: passed.
-   `npx eslint server/src/ui.ts server/src/routes/zalo-phase1.ts scripts/check-campaign-group-invite.ts`: passed.
-   Cached Bun binary `bun run lint`: passed.
-   Cached Bun binary `bun run build:esm`: passed.
-   Cached Bun binary `bun run build`: passed.

Accessibility and production checks:

-   The new workflow uses labeled inputs, textarea, semantic buttons, existing visible focus styles, and the existing
    Campaign result panel pattern.
-   Missing account, missing target group, missing UID/source, daily quota, dry-run, action IDs, and quota-stop feedback
    have explicit UI/backend messages.
-   Mobile, tablet, and desktop layouts were checked for clipping, overlap, and page-level overflow.

Known limitations:

-   Real group invites were not executed during QA because they mutate a live Zalo account and can consume quota.
-   `MAX_QUOTA_INVITE_STRANGER_PHONEID` is enforced by Zalo; the app can limit, preview, queue, delay, and stop batches,
    but it cannot bypass that quota.
-   The existing Tailwind CDN production warning remains until the app moves to a build-time CSS pipeline.

## Campaign Group Invite Dashboard Pass

Date: 2026-05-27

Request summary:

-   Add a dashboard to track invitation status and see which account sent or queued each group invite.

Implementation summary:

-   Added `GET /phase1/group-invites/stats` to summarize `invite_group` action queue items.
-   The stats endpoint returns overall pending/running/success/failed/quota counts, today counts, per-account daily
    capacity, latest account errors, and recent invite rows.
-   Added `Dashboard lời mời nhóm` to `Chiến dịch` -> `Nhóm`.
-   The dashboard shows KPI cards, per-account cards, an account filter, refresh action, and a recent invite table with
    account, target group, target UID, status, timestamp, and error/quota notes.

Files changed:

-   `server/src/routes/zalo-phase1.ts`
-   `server/src/ui.ts`
-   `scripts/check-campaign-group-invite.ts`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/campaign-group-invite-dashboard-mobile.png`
-   `docs/frontend-qa/campaign-group-invite-dashboard-tablet.png`
-   `docs/frontend-qa/campaign-group-invite-dashboard-desktop.png`
-   `docs/frontend-qa/campaign-group-invite-dashboard-card-mobile.png`
-   `docs/frontend-qa/campaign-group-invite-dashboard-card-tablet.png`
-   `docs/frontend-qa/campaign-group-invite-dashboard-card-desktop.png`

Routes and states checked:

-   `http://localhost:3434/ui`
-   `Chiến dịch` primary tab.
-   `Nhóm` Campaign subtab.
-   Group invite dashboard populated from local action queue data.
-   Stats endpoint smoke check: `GET /phase1/group-invites/stats?limit=5`.

Viewport coverage:

-   Mobile: 390x844.
-   Tablet: 768x1024.
-   Desktop: 1440x900.

Playwright/browser QA status:

-   Playwright MCP opened `/ui`, switched to `Chiến dịch` -> `Nhóm`, verified the dashboard rendered, and captured
    screenshots at all required viewports.
-   The local data set showed 20 group invite actions: 8 `success` and 12 `approved`, grouped under account `Mai Linh`.
-   No console errors were reported. The existing Tailwind CDN production warning remains pre-existing.
-   No page-level horizontal overflow was detected at the checked viewports.

Commands run and results:

-   `node --experimental-strip-types scripts/check-campaign-group-invite.ts`: passed.
-   `node --experimental-strip-types scripts/check-campaign-create-group.ts`: passed.
-   `npx eslint server/src/ui.ts server/src/routes/zalo-phase1.ts scripts/check-campaign-group-invite.ts`: passed.
-   Cached Bun binary `bun run lint`: passed.
-   Cached Bun binary `bun run build:esm`: passed.
-   Cached Bun binary `bun run build`: passed.

Accessibility and production checks:

-   Dashboard controls use labeled select/button elements and existing visible focus styles.
-   Statuses use existing Campaign badges and result colors.
-   Recent invite rows are inside the existing horizontally scrollable table wrapper for mobile safety.

Known limitations:

-   Dashboard status reflects local `invite_group` action queue state. Zalo does not provide a separate accepted/joined
    confirmation in this workflow.
-   Real new group invites were not executed during this QA pass.

## Chat Inbox Zalo Name Resolution Pass

Date: 2026-05-27

Request summary:

-   Fix Chat inbox rows and chat boxes showing numeric UID as the main name instead of the Zalo display name.

Implementation summary:

-   Added backend display-name resolution for stored messages and conversation summaries.
-   Conversation labels now prefer known Zalo names from account friend snapshots, group snapshots, scanned group members,
    and resolved phone leads before falling back to UID.
-   Message timeline sender labels now resolve missing inbound `sender_name` values from the same local data sources.
-   Existing stored messages benefit from the new read-time resolution without requiring re-sync.

Files changed:

-   `server/src/store.ts`
-   `scripts/check-chat-inbox-store.ts`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/chat-inbox-zalo-names-mobile.png`
-   `docs/frontend-qa/chat-inbox-zalo-names-tablet.png`
-   `docs/frontend-qa/chat-inbox-zalo-names-desktop.png`

Routes and states checked:

-   `http://localhost:3434/ui`
-   Chat tab.
-   Conversation list with local data containing `Huyền My` and `Nguyễn Hữu Huy`.
-   Selected chat workspace and message timeline sender labels.

Viewport coverage:

-   Mobile: 390x844.
-   Tablet: 768x1024.
-   Desktop: 1440x900.

Playwright/browser QA status:

-   Playwright MCP opened `/ui`, switched to Chat, and verified conversation titles are `Huyền My` and
    `Nguyễn Hữu Huy` instead of UID-only strings.
-   Selected workspace title rendered `Huyền My`; inbound message bubble sender rendered `Huyền My`.
-   No console errors were reported. The existing Tailwind CDN production warning remains pre-existing.
-   No page-level horizontal overflow was detected at the checked viewports.

Commands run and results:

-   `node --experimental-strip-types scripts/check-chat-inbox-store.ts`: passed.
-   `node --experimental-strip-types scripts/check-chat-inbox-routes.ts`: passed.
-   `npx eslint server/src/store.ts scripts/check-chat-inbox-store.ts`: passed.
-   Cached Bun binary `bun run lint`: passed.
-   Cached Bun binary `bun run build:esm`: passed.
-   Cached Bun binary `bun run build`: passed.

Known limitations:

-   If a UID has never appeared in friends, group members, phone leads, group snapshots, or any named stored message, the
    UI still falls back to UID because no local Zalo name is available.

## Message Contact Identity Fix

Date: 2026-05-28

Request summary:

-   The `Tin nhắn` inbox showed raw Zalo UIDs such as `3182083541976711499 · 20:59:47 21/5/2026`
    instead of the sender/conversation name and avatar.

Implementation summary:

-   Enriched stored message reads with account snapshot, friends, groups, lead, and scanned-member metadata.
-   Added `sender_avatar` on normalized messages and `thread_avatar` on conversation summaries.
-   Updated the inbox conversation row, workspace header, and message timeline to render contact avatars with initials fallback.
-   Kept raw thread IDs visible only in the workspace metadata line for operator lookup.

Files changed:

-   `server/src/messages.ts`
-   `server/src/store.ts`
-   `server/src/ui.ts`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/chat-inbox-contact-avatars-desktop.png`
-   `docs/frontend-qa/chat-inbox-contact-avatars-tablet.png`
-   `docs/frontend-qa/chat-inbox-contact-avatars-mobile.png`

Browser QA status:

-   Checked `http://localhost:3324/ui` after restarting the local server.
-   Verified the affected DM now renders `Tân Long` in the conversation list, workspace header, and message timeline.
-   Verified `/messages/inbox/conversations` and `/messages/:accountId/thread/user/:threadId` return enriched name/avatar metadata.
-   Viewports checked with Playwright: 1440x900, 768x1024, 390x844.
-   No page-level horizontal overflow was detected. Playwright reported no console errors; the existing Tailwind CDN warning remains pre-existing.

Commands run and results:

-   `npx eslint server/src/store.ts server/src/messages.ts server/src/ui.ts`: passed.
-   `node --experimental-strip-types --check server/src/ui.ts`: passed.
-   `node --experimental-strip-types --check server/src/store.ts`: passed.
-   `node --experimental-strip-types --check server/src/messages.ts`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.
-   `npx tsc --noEmit -p server/tsconfig.json`: failed on pre-existing server project issues, mainly `.ts` import-extension config and unrelated strict typing gaps.

Known limitations:

-   Names and avatars are limited to metadata already available in local snapshots/raw events. Unknown users still fall back to UID until friends/groups/member data is synced.

## Message Attachments

Date: 2026-05-28

Request summary:

-   The `Tin nhắn` inbox could not view images, send images, send files, or open received files.
-   Received file messages such as `FINAL_KHÓA LUẬN TỐT NGHIỆP_TÂN LONG 2805.pdf` appeared as plain filename text only.

Implementation summary:

-   Added attachment rendering in the inbox timeline for images, video, and generic files.
-   Image messages now show an inline preview and open the original URL in a new tab.
-   File messages now show a file card with extension, size when available, and an `Mở` link for opening/downloading.
-   Added file selection and preview to the inbox composer.
-   Updated the message send route to accept `multipart/form-data`, persist browser uploads to local server media storage, call `sendMessage({ msg, attachments })`, and store local attachment metadata for immediate UI display.
-   Added `GET /messages/media/:fileName` for local previews of files sent from the UI.

Files changed:

-   `server/src/routes/messages.ts`
-   `server/src/ui.ts`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/chat-inbox-attachments-desktop.png`
-   `docs/frontend-qa/chat-inbox-attachments-tablet.png`
-   `docs/frontend-qa/chat-inbox-attachments-mobile.png`

Browser QA status:

-   Checked `http://localhost:3324/ui` after restarting the local server.
-   Opened the Tân Long DM containing the provided `photo-stal-29.zdn.vn` image and the received PDF.
-   Verified one inline image preview, one file card with open/download link, no raw image URL text, and a composer file input with preview.
-   Verified file input preview with a local test file without sending a live Zalo message.
-   Viewports checked with Playwright: 1440x900, 768x1024, 390x844.
-   No page-level horizontal overflow was detected. Playwright reported no console errors; the existing Tailwind CDN warning remains pre-existing.

Commands run and results:

-   `npx eslint server/src/routes/messages.ts server/src/messages.ts server/src/store.ts server/src/ui.ts`: passed.
-   `node --experimental-strip-types --check server/src/routes/messages.ts`: passed.
-   `node --experimental-strip-types --check server/src/ui.ts`: passed.
-   `node --experimental-strip-types --check server/src/messages.ts`: passed.
-   `node --experimental-strip-types --check server/src/store.ts`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.

Known limitations:

-   The upload/send path was wired and UI-previewed, but a live file send was not executed during QA to avoid sending test files to a real Zalo recipient.
-   Local copies of files sent from the UI are retained under server data media storage so the local inbox can preview them immediately.

## AI Provider Configuration Pass

Date: 2026-05-28

Request summary:

-   Make the bot use OpenRouter by default with model `openai/gpt-oss-120b:free`.
-   Add provider selection, key management, usage, cost, and token tracking.

Implementation summary:

-   Added shared LLM configuration and usage tracking in `server/src/llm.ts`.
-   Set the default provider to OpenRouter and the default model to `openai/gpt-oss-120b:free`.
-   Added provider support for OpenRouter, OpenAI, and Ollama, including local key storage with masked key display.
-   Added local request usage ledger with prompt/completion/total tokens, reasoning/cached tokens, cost credits, upstream cost, request status, source, model, provider, and routed provider.
-   Updated dashboard chat and the Zalo bot runtime to use the shared LLM client instead of hard-coded model credentials.
-   Added AI configuration and usage API routes under `/ui/llm/*` and matching standalone UI routes under `/api/llm/*`.
-   Added an `AI` dashboard tab with provider/model/key controls, OpenRouter routing options, usage cards, OpenRouter key usage, provider-route breakdown, and recent usage table.

Files changed:

-   `server/src/llm.ts`
-   `server/src/chat.ts`
-   `server/src/index.ts`
-   `server/src/ui.ts`
-   `server/src/zalo-bot.ts`
-   `ui/server.ts`
-   `ui/server.js`
-   `ui/public/index.html`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ai-provider-desktop.png`
-   `docs/frontend-qa/ai-provider-tablet.png`
-   `docs/frontend-qa/ai-provider-mobile.png`

Routes, screens, and states checked:

-   `http://localhost:3325/ui`
-   Main dashboard `AI` tab.
-   Provider config form.
-   OpenRouter key status panel.
-   Usage summary cards.
-   Provider-route breakdown.
-   Recent usage table.
-   Server chat smoke path through `/ui/chat`.

Viewport coverage:

-   Desktop: 1440x900.
-   Tablet: 768x1024.
-   Mobile: 390x844.

Playwright/browser QA status:

-   Playwright MCP visual QA passed for the `AI` tab at all required viewports.
-   Confirmed no page-level horizontal overflow at 390x844, 768x1024, and 1440x900.
-   Fixed a mobile header/action wrapping issue found during QA.
-   Console result: 0 errors; one existing Tailwind CDN production warning remains.
-   Screenshots captured:
    -   `docs/frontend-qa/ai-provider-desktop.png`
    -   `docs/frontend-qa/ai-provider-tablet.png`
    -   `docs/frontend-qa/ai-provider-mobile.png`

Commands run and results:

-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.
-   `node --experimental-strip-types --check server/src/llm.ts`: passed.
-   `node --experimental-strip-types --check server/src/chat.ts`: passed.
-   `node --experimental-strip-types --check server/src/zalo-bot.ts`: passed.
-   `node --experimental-strip-types --check ui/server.ts`: passed.
-   `npx tsc -p server/tsconfig.json --noEmit`: failed on existing server TypeScript configuration and typing issues, including `.ts` extension imports without `allowImportingTsExtensions`, missing `qrcode` types, and pre-existing route typing errors.
-   `GET /ui/llm/config`: passed; returned OpenRouter config with masked stored key.
-   `GET /ui/llm/openrouter/key`: passed; returned OpenRouter key usage metadata.
-   `POST /ui/chat`: passed; returned `OK` through OpenRouter with token and provider-route metadata.

Accessibility checks performed:

-   Verified the AI tab uses semantic buttons, inputs, selects, and labeled fields.
-   Checked the provider/key form remains usable at mobile width.
-   Checked focusable controls remain reachable in the AI panel.
-   Confirmed status text, empty/loading/error surfaces are present for config and usage panels.

Known limitations:

-   Real Zalo bot message sending was not exercised; credentialed integration flows remain out of scope.
-   The existing Tailwind CDN production warning remains until the UI gets a build-time CSS pipeline.
-   LLM key material is stored only in ignored local runtime data and is masked in API/UI responses; rotate any key pasted into chat history.

## Chat Inbox Handling And Sync Pass

Date: 2026-05-28

Request summary:

-   Marking a conversation handled should not make it disappear from the default inbox.
-   Unhandled conversations should look like a familiar unread inbox row: bold content plus a red notification count.
-   Recent conversation sync should progress through all available preload batches instead of sending an empty local
    message map on every scan.

Implementation summary:

-   Changed Chat inbox default status filter from `Chưa xử lý` to `Tất cả`.
-   Added unread row styling: bold title/preview, red timestamp emphasis, and red unread-count pill.
-   If an operator marks a conversation handled while explicitly viewing `Chưa xử lý`, the UI switches back to `Tất cả`
    so the selected conversation remains visible.
-   Updated recent sync to seed `threadIdLocalMsgId` from stored latest per-thread message IDs, merge returned
    `clearUnreads`, and loop while Zalo reports `more`.
-   Updated QR relogin to reuse the stored IMEI/User-Agent for that account instead of always generating a new IMEI.
-   Fixed mobile Chat inbox layout so filters, search, sync controls, and conversation list stack without overlap.

Files changed:

-   `server/src/ui.ts`
-   `server/src/routes/messages.ts`
-   `server/src/routes/accounts.ts`
-   `server/src/store.ts`
-   `src/zalo.ts`
-   `scripts/check-chat-inbox-store.ts`
-   `scripts/check-chat-inbox-routes.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/chat-inbox-unread-desktop.png`
-   `docs/frontend-qa/chat-inbox-unread-tablet.png`
-   `docs/frontend-qa/chat-inbox-unread-mobile.png`

Routes, screens, and states checked:

-   `http://localhost:3337/ui`
-   Chat/Tin nhắn inbox default `Tất cả` state.
-   Unhandled conversation row with red unread badge and bold preview.
-   Mobile stacked filter/search/sync layout.

Viewport coverage:

-   Desktop: 1440x900.
-   Tablet: 768x1024.
-   Mobile: 390x844.

Playwright/browser QA status:

-   Playwright MCP was unavailable because its Chrome profile was already in use.
-   Browser QA was completed with Playwright 1.60.0 installed temporarily under `/tmp/zca-playwright`.
-   Confirmed no page-level horizontal overflow at 390x844, 768x1024, and 1440x900.
-   Confirmed default `Tất cả` tab is active, unread row class is present, red unread badge renders, title weight is
    `800`, preview weight is `700`, and no browser console errors were emitted during the checked state.

Commands run and results:

-   `bun run scripts/check-chat-inbox-store.ts`: passed.
-   `bun run scripts/check-chat-inbox-routes.ts`: passed.
-   `node --experimental-strip-types --check server/src/routes/messages.ts`: passed.
-   `node --experimental-strip-types --check server/src/routes/accounts.ts`: passed.
-   `node --experimental-strip-types --check server/src/store.ts`: passed.
-   `node --experimental-strip-types --check server/src/ui.ts`: passed.
-   `node --experimental-strip-types --check src/zalo.ts`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.

Known limitations:

-   Live Zalo credentialed sync was not executed. The route-level check verifies multi-batch recent sync behavior with a
    stubbed API, and browser QA verifies the stored inbox display.
-   QR relogin still depends on Zalo's web-session behavior. The app keeps the same local account ID and UID guard, but
    Zalo may still register a refreshed QR cookie/IMEI pair as a new web device.

## Stored Account QR Relogin Pass

Date: 2026-05-28

Request summary:

-   Add a visible QR relogin path for accounts that are saved locally but no longer active.
-   Keep IMEI and client/User-Agent saved per account so switching back can reuse the same identity.

Implementation summary:

-   `/accounts` now returns both active sessions and stored-only offline accounts with `active` and
    `hasStoredCredentials` state.
-   Account Manager overview/detail can render offline saved accounts, including saved IMEI, User-Agent, cookie, proxy,
    and an offline status banner.
-   Added prominent QR relogin controls in the sidebar, Account Manager toolbar, account cards, and credentials panel.
-   QR relogin for an existing account reuses stored IMEI/User-Agent/language and stored proxy by default, with UID guard.
-   Live-only actions such as sync, proxy apply, bot, listener, and recent-message sync are blocked or skipped while an
    account is offline.
-   QR polling now filters out inactive stored records so an offline saved account cannot be mistaken for a successful
    relogin.

Files changed:

-   `server/src/routes/accounts.ts`
-   `server/src/routes/account-manager.ts`
-   `server/src/ui.ts`
-   `scripts/check-account-offline-routes.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes, screens, and states checked:

-   `http://127.0.0.1:3338/ui` with temporary offline stored account data.
-   Sidebar account card for a stored-only account.
-   Account Manager overview offline account card.
-   Account Manager offline detail with credential fields.
-   QR relogin modal launched from the credentials panel.

Viewport coverage:

-   Desktop: 1440x900.
-   Tablet: 768x1024.
-   Mobile: 390x844.

Playwright/browser QA status:

-   Browser QA was completed with Playwright 1.60.0 installed temporarily under `/tmp/zca-playwright`.
-   Confirmed no page-level horizontal overflow at 390x844, 768x1024, and 1440x900.
-   Confirmed no browser console errors in the checked state.
-   Confirmed the sidebar and Account Manager show offline state plus QR relogin controls.
-   Confirmed the offline account detail reads saved IMEI and User-Agent values.
-   Confirmed the QR relogin modal explains it is reusing stored IMEI/client.
-   Screenshots captured:
    -   `docs/frontend-qa/account-qr-relogin-desktop.png`
    -   `docs/frontend-qa/account-qr-relogin-tablet.png`
    -   `docs/frontend-qa/account-qr-relogin-mobile.png`

Commands run and results:

-   `node --experimental-strip-types --check server/src/routes/accounts.ts`: passed.
-   `node --experimental-strip-types --check server/src/routes/account-manager.ts`: passed.
-   `node --experimental-strip-types --check server/src/ui.ts`: passed.
-   `node --experimental-strip-types --check scripts/check-account-offline-routes.ts`: passed.
-   `bun run scripts/check-account-offline-routes.ts`: passed.
-   `bun run scripts/check-chat-inbox-store.ts`: passed.
-   `bun run scripts/check-chat-inbox-routes.ts`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.

Known limitations:

-   Real Zalo QR confirmation was not executed without credentials. The route check verifies stored-only account behavior,
    and browser QA verifies the relogin UI path.
-   Zalo can still decide how it classifies refreshed web sessions, but this app now reuses the saved local IMEI/client
    and protects relogin with the stored UID when available.

## Unified Dark Operations Redesign Pass

Date: 2026-06-01

Request summary:

-   Audit and redesign the frontend UI.
-   Keep dark theme while making the interface more professional, consistent, and production-oriented.
-   Remove or replace unrelated/random imagery with abstract gradient, technical pattern, icon illustration, and visuals related to teamwork, coding, learning, and analytics.
-   Standardize cards, buttons, filters, badges, icons, spacing, typography, empty/loading/error states, and responsive behavior.
-   Preserve business logic.

Implementation summary:

-   Added an audit addendum to `docs/FRONTEND_AUDIT.md`.
-   Updated `docs/DESIGN_SYSTEM_NOTES.md` with the unified dark operations design system.
-   Added a final CSS design-system layer to `server/src/ui.ts` for the main `/ui` app.
-   Added a matching compact override layer to `ui/public/index.html`.
-   Kept all existing DOM IDs, routes, inline handlers, request bodies, and backend behavior intact.
-   Kept functional media such as QR codes, account/contact avatars, and message attachments. No unrelated/random decorative photos or landscape imagery were introduced.
-   Fixed mobile page-level horizontal overflow caused by closed offscreen drawers and tool panels.
-   Prevented the AI tab from calling OpenRouter key usage when no OpenRouter key is configured, replacing the network error with a normal empty state.

Files changed:

-   `server/src/ui.ts`
-   `ui/public/index.html`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/DESIGN_SYSTEM_NOTES.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-redesign-final-*.png`
-   `docs/frontend-qa/ui-redesign-*.md`
-   `docs/frontend-qa/ui-redesign-*.json`

Routes and states checked:

-   `http://localhost:3324/ui`
-   Main tabs: `Tài khoản`, `AI`, `Tin nhắn`, `Chiến dịch`, `Sự kiện`.
-   Static compact UI via temporary static server at `http://localhost:3331/`.

Viewport coverage:

-   Desktop: 1440x900.
-   Tablet: 768x1024.
-   Mobile: 390x844.

Playwright/browser QA status:

-   Main `/ui`: passed visual QA on desktop, tablet, and mobile.
-   Main `/ui`: mobile overflow checks passed across `manage`, `ai`, `messages`, `phase1`, and `listener`; document/body scroll width matched viewport width.
-   Compact UI: visually checked through a temporary static server on desktop and mobile; mobile overflow passed.
-   Console: main `/ui` had 0 errors and 1 known Tailwind CDN production warning.
-   Compact static server showed an expected `/api/qr` 404 because only static files were served, not the Bun QR backend.
-   Screenshots captured:
    -   `docs/frontend-qa/ui-redesign-final-manage-desktop.png`
    -   `docs/frontend-qa/ui-redesign-final-ai-desktop.png`
    -   `docs/frontend-qa/ui-redesign-final-messages-desktop.png`
    -   `docs/frontend-qa/ui-redesign-final-campaign-desktop.png`
    -   `docs/frontend-qa/ui-redesign-final-campaign-tablet.png`
    -   `docs/frontend-qa/ui-redesign-final-campaign-mobile.png`
    -   `docs/frontend-qa/ui-redesign-final-compact-desktop.png`
    -   `docs/frontend-qa/ui-redesign-final-compact-mobile.png`

Commands run and results:

-   `node --experimental-strip-types --check server/src/ui.ts`: passed.
-   `npx eslint server/src/ui.ts`: passed.
-   `npm run lint`: passed.
-   `npm run build:esm`: passed.
-   `git diff --check -- server/src/ui.ts ui/public/index.html docs/FRONTEND_AUDIT.md docs/DESIGN_SYSTEM_NOTES.md`: passed.
-   `npm run build`: blocked because `bun` is not installed and the root prebuild calls `bun run scripts/buildAPI.js`.
-   `npx tsc -p server/tsconfig.json --noEmit`: fails on pre-existing server TypeScript configuration and legacy typing issues, mainly `.ts` import extension handling.

Accessibility and production checks:

-   Buttons, tabs, form inputs, selects, drawers, and modal surfaces retain visible focus states.
-   Functional images retain alt handling where meaningful; decorative visuals are CSS-only.
-   Empty states now use a consistent technical pattern treatment.
-   Error and loading states use shared status color and panel styling.
-   Mobile primary navigation and primary workflow controls remain reachable without page-level horizontal overflow.

Known limitations:

-   The Tailwind CDN production warning remains until the frontend gets a build-time CSS pipeline.
-   The standalone compact UI backend requires Bun; only static rendering was checked in this environment.
-   Real Zalo login, listener streaming, campaign mutations, message sending, and QR flows require credentials and were not exercised.

## Campaign Friendly Redesign Pass

Date: 2026-06-01

Request summary:

-   Run `$meta-harness`.
-   Redesign the `Chiến dịch` area to be friendlier and easier to use.
-   Keep dark theme and preserve business logic.

Implementation summary:

-   Added meta-harness artifacts now archived under
    `docs/archive/meta-harness-runs/campaign-friendly-redesign-2026-06-01/`.
-   Added a Campaign audit addendum to `docs/FRONTEND_AUDIT.md`.
-   Updated `docs/DESIGN_SYSTEM_NOTES.md` with Campaign workbench patterns.
-   Redesigned Campaign in `server/src/ui.ts` with a clearer header flow, dashboard workflow guide, numbered action tiles, Leads intro, Queue intro, queue sequence strip, better result placeholder state, and responsive refinements.
-   Preserved existing DOM IDs, inline handlers, API calls, request bodies, and backend behavior.

Files changed:

-   `server/src/ui.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/DESIGN_SYSTEM_NOTES.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/archive/meta-harness-runs/campaign-friendly-redesign-2026-06-01/`
-   `docs/frontend-qa/campaign-friendly-*.png`
-   `docs/frontend-qa/campaign-friendly-*.md`
-   `docs/frontend-qa/campaign-friendly-*.json`

Routes and states checked:

-   `http://localhost:3324/ui`
-   Campaign subtabs: `Tổng quan`, `Khách tiềm năng`, `Nhóm`, `Hàng đợi`.

Viewport coverage:

-   Desktop: 1440x900.
-   Tablet: 768x1024.
-   Mobile: 390x844.

Playwright/browser QA status:

-   Campaign desktop screenshots captured for Dashboard, Leads, Groups, and Queue.
-   Campaign tablet screenshot captured for Dashboard.
-   Campaign mobile screenshots captured for Dashboard and Queue.
-   Mobile overflow check passed across Dashboard, Leads, Groups, and Queue; page-level overflow was false.
-   Console: 0 errors, 1 known Tailwind CDN production warning.
-   Screenshots and QA files:
    -   `docs/frontend-qa/campaign-friendly-dashboard-desktop.png`
    -   `docs/frontend-qa/campaign-friendly-leads-desktop.png`
    -   `docs/frontend-qa/campaign-friendly-groups-desktop.png`
    -   `docs/frontend-qa/campaign-friendly-queue-desktop.png`
    -   `docs/frontend-qa/campaign-friendly-dashboard-tablet.png`
    -   `docs/frontend-qa/campaign-friendly-dashboard-mobile.png`
    -   `docs/frontend-qa/campaign-friendly-queue-mobile.png`
    -   `docs/frontend-qa/campaign-friendly-console.md`
    -   `docs/frontend-qa/campaign-friendly-mobile-overflow.json`
    -   `docs/frontend-qa/campaign-friendly-snapshot.md`

Commands run and results:

-   `node --experimental-strip-types --check server/src/ui.ts`: passed.
-   `npx eslint server/src/ui.ts`: passed.
-   `npm run lint`: passed.
-   `npm run build:esm`: passed.
-   `git diff --check -- server/src/ui.ts docs/FRONTEND_AUDIT.md docs/DESIGN_SYSTEM_NOTES.md docs/FRONTEND_FINAL_REPORT.md docs/archive/meta-harness-runs/campaign-friendly-redesign-2026-06-01`: passed with line-ending warnings only.
-   `npm run build`: blocked because `bun` is not installed and the root prebuild calls `bun run scripts/buildAPI.js`.

Known limitations:

-   Tailwind CDN production warning remains from the existing frontend setup.
-   Real Zalo campaign mutations and message sending require credentials and were not exercised.

## Operator UI Completion Pass

Date: 2026-06-06

Request summary:

-   Execute the approved UI/UX improvement order for the main operations console.
-   Use `http://localhost:3324/ui` as the app, not the standalone QR console.
-   Standardize the operator UI first, optimize `Tin nhắn` and `Chiến dịch`, then tune desktop/tablet workflow.
-   Since mobile is not the primary operating surface yet, keep it usable and non-overflowing instead of doing a full
    mobile-first redesign.

Implementation summary:

-   Added an Operator UI Completion audit addendum to `docs/FRONTEND_AUDIT.md`.
-   Updated `docs/DESIGN_SYSTEM_NOTES.md` with the command-bar, inbox, Campaign, and mobile fallback contract.
-   Added `docs/superpowers/plans/2026-06-06-operator-ui-completion.md`.
-   Added `scripts/qa-operator-ui-readiness.js` for repeatable route, tab, console, overflow, screenshot, and mobile
    message compactness checks.
-   Added a final CSS completion layer to `server/src/ui.ts`:
    -   normalized Account Manager command toolbar density
    -   tightened primary/secondary action hierarchy
    -   refined `Tin nhắn` desktop grid, segmented controls, listener cards, and active conversation states
    -   compacted mobile `Tin nhắn` by hiding heavy sync/listener controls from the first viewport
    -   clarified `Chiến dịch` header/nav/control layout on desktop/tablet/mobile
    -   preserved DOM IDs, inline handlers, routes, request payloads, and backend logic

Files changed:

-   `server/src/ui.ts`
-   `scripts/qa-operator-ui-readiness.js`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/DESIGN_SYSTEM_NOTES.md`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/superpowers/plans/2026-06-06-operator-ui-completion.md`
-   `docs/frontend-qa/operator-ui-readiness-report.json`
-   `docs/frontend-qa/operator-ui-completion-desktop-manage.png`
-   `docs/frontend-qa/operator-ui-completion-desktop-messages.png`
-   `docs/frontend-qa/operator-ui-completion-desktop-phase1.png`
-   `docs/frontend-qa/operator-ui-completion-tablet-phase1.png`
-   `docs/frontend-qa/operator-ui-completion-mobile-messages.png`
-   `docs/frontend-qa/operator-ui-completion-mobile-phase1.png`

Routes and states checked:

-   `GET http://127.0.0.1:3324/`: 200.
-   `GET http://127.0.0.1:3324/ui`: 200.
-   `GET http://127.0.0.1:3324/accounts`: 200.
-   Main tabs checked by QA script: `Tài khoản`, `AI`, `Tin nhắn`, `Chiến dịch`, `Sự kiện`.

Viewport coverage:

-   Desktop: 1440x900.
-   Tablet: 768x1024.
-   Mobile: 390x844.

Browser QA status:

-   Initial readiness run failed as expected on mobile `Tin nhắn`: filter rail 492px, conversation list top 801px, first
    row top 862px.
-   Final readiness run passed with 0 failures and 0 console errors.
-   Final mobile `Tin nhắn`: filter rail 233px, conversation list top 542px, first row top 593px.
-   Page-level horizontal overflow passed across checked tabs and viewports.
-   Screenshots were captured under `docs/frontend-qa/operator-ui-completion-*.png`.
-   The Codex in-app Browser surface was unavailable in this session (`iab` unavailable), so visual QA used equivalent
    headless Chrome/CDP automation plus saved screenshots.

Commands run and results:

-   `node --experimental-strip-types --check server/src/ui.ts`: passed.
-   `node --check scripts/qa-operator-ui-readiness.js`: passed.
-   `node scripts/qa-operator-ui-readiness.js`: failed before the fix on the intended mobile message compactness checks,
    then passed after the fix.
-   `npx eslint server/src/ui.ts scripts/qa-operator-ui-readiness.js`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.
-   `git diff --check -- server/src/ui.ts scripts/qa-operator-ui-readiness.js docs/FRONTEND_AUDIT.md docs/DESIGN_SYSTEM_NOTES.md docs/FRONTEND_FINAL_REPORT.md docs/superpowers/plans/2026-06-06-operator-ui-completion.md docs/frontend-qa/operator-ui-readiness-report.json docs/frontend-qa/operator-ui-completion-*.png`: passed with line-ending warnings only.

Accessibility and production checks:

-   Buttons, selects, segmented filters, details menus, tabs, and modal/drawer surfaces retain visible focus treatment
    through the existing design-system tokens.
-   Mobile tap targets remain at practical control heights for tabs, filters, and command buttons.
-   Text uses fixed responsive constraints and normal wrapping; no viewport-scaled font sizing was introduced.
-   Meaningful business images such as avatars and QR content remain functional content; no decorative image assets were
    added.
-   Empty, loading, and error states continue using the shared operations-panel treatments from the prior design-system
    pass.

Known limitations:

-   The existing Tailwind CDN production warning remains until the app adopts a build-time CSS pipeline.
-   On mobile, heavy `Tin nhắn` sync and listener controls are intentionally hidden from the first viewport. Operators
    should use desktop/tablet for full message sync and realtime listener management.
-   Real Zalo QR login, message sending, listener streaming effects, and Campaign mutations require credentials and were
    not exercised.
-   `server/src/ui.ts` is still a large inline HTML/CSS/JS file; future maintainability work should split static assets
    or component templates.

## UI-Next Queue Manual Action Composer

Date: 2026-06-25

Summary of changes:

-   Added a queued-only manual action composer to `ui-next` Campaign > Hàng đợi/Kiểm lỗi.
-   The composer posts to `/phase1/action-queue`, validates object-shaped payload JSON, prepends the created action to
    the table, and opens its JSON detail.
-   It does not approve or run created actions. Review and execution remain in the existing Queue controls.

Files changed:

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server: port `3324`, PID `5160`.
-   Campaign route: goal `Hàng đợi/Kiểm lỗi`, manual action composer visible and usable.
-   QA mocked only `POST /phase1/action-queue` so no real action was written during browser verification.

Viewport coverage:

-   Desktop: 1440x900, no horizontal overflow, composer visible.
-   Tablet: 768x1024, no horizontal overflow, composer visible.
-   Mobile: 390x844, no horizontal overflow, composer visible.

Browser QA status:

-   Manual composer workflow created one mocked queued action `qa_manual_action`.
-   Browser call audit showed one `POST /phase1/action-queue` and no `/approve` or `/run-next` calls.
-   Console errors: 0.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-queue-manual-action-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-manual-action-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-manual-action-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- QueueWorkbench.test.tsx`: failed first for the expected missing label `New action type`,
    then passed after implementation.
-   `npm --prefix ui-next test`: passed, 31 files / 273 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Accessibility and production checks:

-   New controls use semantic labels, select/input/textarea controls, shared buttons, badges, and existing focus styles.
-   JSON validation and required-field validation are surfaced through the existing Queue validation message.
-   Empty/loading/error behavior for Queue data remains unchanged.

Known limitations:

-   Manual action creation is an ops power tool. Operators still need to know the payload shape required by each action
    type before approval.
-   Browser QA did not execute a real Zalo action; execution remains intentionally behind Queue approval/run controls.

## UI-Next Safe Batch Queue Review

Date: 2026-06-25

Summary of changes:

-   Changed quick direct-message, group-invite, and friend-request batch creation in `ui-next` to request queued review
    actions instead of approved actions.
-   Added backend `auto_approve` support while preserving legacy behavior for callers that omit the flag.
-   Queue handoff now opens review filtered to `queued`, not `approved`.

Files changed:

-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupInviteWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/FriendRequestWorkbench.tsx`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.test.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `server/src/routes/zalo-phase1.ts`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server: port `3324`, PID `5160`.
-   Campaign > Nhắn tin quick batch.
-   Campaign > Mời nhóm batch.
-   Campaign > Kết bạn batch.

Viewport coverage:

-   Desktop: 1440x900, message quick batch, no horizontal overflow.
-   Tablet: 768x1024, group invite batch, no horizontal overflow.
-   Mobile: 390x844, friend request batch, no horizontal overflow.

Browser QA status:

-   Mocked non-dry-run batch requests included `auto_approve:false`.
-   No `/approve` or `/run-next` requests were made by the safe batch flows.
-   Console errors: 0.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-safe-batch-message-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-safe-batch-group-invite-tablet-768.png`
    -   `docs/frontend-qa/ui-next-safe-batch-friend-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- MessageWorkbench.test.tsx CampaignPage.test.tsx`: failed before implementation for
    the expected missing queued/`auto_approve` behavior, then passed after implementation.
-   `npm --prefix ui-next test`: passed, 31 files / 273 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Backend route behavior was verified by build and UI request assertions; no credentialed Zalo send was executed.
-   Legacy callers that omit `auto_approve` still get approved actions by design.

## UI-Next MKT Saved Content Review Status

Date: 2026-06-25

Summary of changes:

-   Added persisted `review_status` for saved MKT content with `pending_review`, `approved`, and `needs_changes`.
-   Defaulted existing library rows to `pending_review` and saved finalized MKT-approved rows as `approved`.
-   Added review badges, status filter, edit support, and inline `Duyệt` / `Cần sửa` actions in the posting schedule
    review.
-   Blocked `Dùng nội dung` until the saved draft is approved by MKT.

Files changed:

-   `server/src/store.ts`
-   `server/src/routes/content-review.ts`
-   `server/src/content-review/rewrite-service.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   `GET http://localhost:3324/content-review/library`: restored to 0 QA items after browser validation.
-   Active server after cleanup: port `3324`, PID `20412`.

Browser QA status:

-   Created one temporary local content-library item, patched it to `pending_review`, verified the UI blocked
    `Dùng nội dung`, approved it with `Duyệt`, then verified the post composer was filled after approval.
-   Restored `server/data/store.json` from backup and restarted the server after QA; the temporary QA item is no longer
    present.
-   Console errors: 0.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-mkt-review-status-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-mkt-review-status-tablet-768.png`
    -   `docs/frontend-qa/ui-next-mkt-review-status-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- PostWorkbench.test.tsx campaignApi.test.ts`: failed first for the expected missing
    MKT status UI, then passed after implementation.
-   `npm --prefix ui-next test`: passed, 31 files / 274 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA did not create a real Zalo post queue action. The checked flow intentionally stops at filling the post
    composer; creating the real action still requires the existing explicit queue button.
-   Mobile uses the existing horizontally scrollable schedule table for dense review data.

## UI-Next Campaign Profile Sets

Date: 2026-06-25

Summary of changes:

-   Added Campaign goal `Tài khoản` for Phase 1 account profile preparation.
-   Added API wrappers for `/phase1/accounts`, `/phase1/profile-sets`, profile-set creation, and profile-set apply.
-   Added `ProfileSetsWorkbench` to create profile sets and queue `update_profile` actions for review.
-   Kept profile application review-first: the workbench queues actions only and does not approve or run them.

Files changed:

-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/GoalCards.tsx`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/ProfileSetsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/ProfileSetsWorkbench.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/`: 200.
-   `GET http://localhost:3324/ui-next`: 200.
-   `GET http://localhost:3324/accounts`: 200.
-   Active server after cleanup: port `3324`, PID `14960`.

Browser QA status:

-   Opened `ui-next`, navigated to Campaign > `Tài khoản`, created temporary profile set
    `profile_qa_1782384030806`, and queued one `update_profile` action.
-   Verified the created action stayed `queued` and no approve/run endpoint was used by the workbench.
-   Restored `server/data/store.json` from `.codex-run/store-before-profile-set-qa.json` and restarted the server; no
    `profile_qa_*` profile set or update-profile QA action remains.
-   Console errors: 0.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-profile-sets-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-profile-sets-tablet-768.png`
    -   `docs/frontend-qa/ui-next-profile-sets-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- ProfileSetsWorkbench.test.tsx campaignApi.test.ts CampaignPage.test.tsx`: failed
    first for the expected missing API/workbench/goal, then passed after implementation.
-   `npm --prefix ui-next test`: passed, 32 files / 276 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA did not execute a real Zalo profile update. The checked flow intentionally stops at creating a queued
    review action.
-   The backend apply route currently stores `campaign_id` on the selected profile set and account, while the queued
    action payload is keyed by `profile_set_id`.

## UI-Next Campaign Account Role/Status

Date: 2026-06-25

Summary of changes:

-   Added Campaign API wrappers for Phase 1 account role and status updates.
-   Added role, status, and risk-flag controls to Campaign > `Tài khoản`.
-   Updated the account table after saves so operators can verify Phase 1 readiness metadata in the same workflow.
-   Kept these edits metadata-only; no approve/run route is called.

Files changed:

-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/workbenches/ProfileSetsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/ProfileSetsWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after cleanup: port `3324`, PID `17048`.
-   Browser QA mutated account `201717167719575333` to role `invite`, status `limited`, and risk flags
    `qa_role_status, manual_review`, then restored `server/data/store.json` from backup.
-   Post-restore check: no account has risk flag `qa_role_status`.

Browser QA status:

-   Opened `ui-next`, navigated to Campaign > `Tài khoản`, saved role/status/risk flags through the UI, and verified the
    account table showed the new risk flag.
-   Restored the store from `.codex-run/store-before-account-role-status-qa.json` and restarted the server after QA.
-   Console errors: 0.
-   Mobile overflow check: document scroll width `375`, viewport `390`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-account-role-status-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-account-role-status-tablet-768.png`
    -   `docs/frontend-qa/ui-next-account-role-status-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- ProfileSetsWorkbench.test.tsx campaignApi.test.ts`: failed first for missing
    wrappers/controls, then passed after implementation.
-   `npm --prefix ui-next test`: passed, 32 files / 277 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA did not call real Zalo account update APIs; these role/status routes update Phase 1 metadata only.
-   Campaign role/status controls intentionally reuse the selected account in the profile-set workbench rather than
    adding a separate account-management page.

## UI-Next Queue Global Run-Next

Date: 2026-06-25

Summary of changes:

-   Restored the legacy Queue `Chạy tiếp` capability in `ui-next` as a separate `Run next global` action.
-   Added `campaignApi.runNextAnyAction()` for `POST /phase1/action-queue/run-next` with an empty body.
-   Required two clicks before sending the global run-next request.
-   Preserved the global run result message after queue reload.

Files changed:

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/phase1/action-queue`, `/phase1/action-queue/stats`, and
    `/phase1/action-queue/run-next`.

Browser QA status:

-   Opened `ui-next`, navigated to Campaign > `Hàng đợi/Kiểm lỗi`, clicked `Run next global`, verified no request was
    sent before confirmation, then clicked `Xác nhận run next global`.
-   Verified exactly one mocked `POST /phase1/action-queue/run-next` request with body `{}`.
-   Verified `Global run-next result` stayed visible after queue reload.
-   No real backend run-next was executed during QA.
-   Console errors: 0.
-   Mobile overflow check: document scroll width `375`, viewport `390`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-queue-global-run-next-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-global-run-next-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-global-run-next-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- QueueWorkbench.test.tsx campaignApi.test.ts`: failed first for missing helper/button,
    then passed after implementation.
-   `npm --prefix ui-next test`: passed, 32 files / 279 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA route-mocked run-next by design. Executing a real global action still requires an operator to use the
    live Queue screen and confirm the action.

## UI-Next Queue Account Suggestions

Date: 2026-06-25

Summary of changes:

-   Restored legacy Queue account-picking convenience in `ui-next` by loading Phase 1 accounts on Queue mount.
-   Added a shared account `datalist` for `Account ID để run-next` and `New action account`.
-   Preserved free-text entry for ad hoc recovery cases while showing a visible account-readiness badge.
-   Verified account suggestions stay read-only during screen load.

Files changed:

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `docs/FRONTEND_AUDIT.md`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/phase1/dashboard`, `/phase1/accounts`, `/phase1/action-queue`,
    `/phase1/action-queue/stats`, and `/phase1/action-queue/run-next`.

Browser QA status:

-   Opened `ui-next`, navigated to Campaign > `Hàng đợi/Kiểm lỗi`, and verified the account badge showed
    `2 account sẵn sàng chọn`.
-   Verified `#queue-account-options` contained `acc_1` / `acc_2` with display name, role, and status labels.
-   Verified both account fields reference the shared datalist.
-   Filled `acc_2`, clicked `Run next`, and verified no mocked run-next request was sent before confirmation.
-   Clicked `Xác nhận run next` and verified the mocked body was `{ "account_id": "acc_2" }`.
-   No real backend run-next was executed during QA.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, client width `1425`.
    -   Tablet 768x1024: document scroll width `753`, client width `753`.
    -   Mobile 390x844: document scroll width `375`, client width `375`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-queue-account-suggestions-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-account-suggestions-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-account-suggestions-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- QueueWorkbench.test.tsx -t "loads account suggestions"`: failed first for missing
    `/phase1/accounts` loading, then passed after implementation.
-   `npm --prefix ui-next test -- QueueWorkbench.test.tsx`: passed, 10 tests.
-   `npm --prefix ui-next test`: passed, 32 files / 280 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA used route mocks for Queue APIs by design. Real Zalo/Queue execution still requires the operator to use
    the live Queue screen and confirm a run action.
-   Native `datalist` option rendering varies by browser, but both account inputs remain fully labelled and preserve
    manual account entry.

## UI-Next Queue Edit Account Suggestions

Date: 2026-06-25

Summary of changes:

-   Extended the shared Queue account suggestions to the `Edit action account` field.
-   Kept edit mode read-only until the operator explicitly saves; opening the edit form does not call approve, run, or
    patch routes.

Files changed:

-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/QueueWorkbench.test.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/phase1/dashboard`, `/phase1/accounts`, `/phase1/action-queue`, and
    `/phase1/action-queue/stats`.

Browser QA status:

-   Opened `ui-next`, navigated to Campaign > `Hàng đợi/Kiểm lỗi`, opened `Sửa action act_queued`, and verified
    `Edit action account` references `queue-account-options`.
-   Verified the datalist contained `acc_1` / `acc_2` with display name, role, and status labels.
-   Verified opening the edit form sent 0 write requests.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, client width `1425`.
    -   Tablet 768x1024: document scroll width `753`, client width `753`.
    -   Mobile 390x844: document scroll width `375`, client width `375`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-queue-edit-account-suggestions-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-queue-edit-account-suggestions-tablet-768.png`
    -   `docs/frontend-qa/ui-next-queue-edit-account-suggestions-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- QueueWorkbench.test.tsx -t "edits a queued action"`: failed first for missing
    `list="queue-account-options"`, then passed after implementation.
-   `npm --prefix ui-next test -- QueueWorkbench.test.tsx`: passed, 10 tests.
-   `npm --prefix ui-next test`: passed, 32 files / 280 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA did not save an edited action in this slice; the existing edit-save test still covers the PATCH payload
    and confirms no approve/run request is sent.

## UI-Next Invite/Friend Account Suggestions

Date: 2026-06-25

Summary of changes:

-   Added Phase 1 account suggestions to Campaign > `Mời nhóm`.
-   Added the same account suggestions to Campaign > `Kết bạn`.
-   Kept both account fields as free-text inputs, matching recovery workflows that may need an ad hoc account ID.
-   Verified opening the setup screens stays read-only and does not queue batches or run Queue actions.

Files changed:

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupInviteWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/FriendRequestWorkbench.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/phase1/dashboard`, `/phase1/accounts`, `/phase1/group-invites/stats`, and
    `/phase1/friend-requests/stats`.

Browser QA status:

-   Opened `ui-next`, navigated to Campaign > `Mời nhóm`, and verified `Tài khoản mời` references
    `campaign-account-options`.
-   Opened Campaign > `Kết bạn`, and verified `Tài khoản kết bạn` references `campaign-account-options`.
-   Verified the datalist contained `bot_1` / `bot_2` with display name, role, and status labels in both screens.
-   Verified opening these screens sent 0 write requests and did not call batch or run-next routes.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, client width `1425`.
    -   Tablet 768x1024: document scroll width `753`, client width `753`.
    -   Mobile 390x844: document scroll width `375`, client width `375`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-group-invite-account-suggestions-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-invite-account-suggestions-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-invite-account-suggestions-mobile-390.png`
    -   `docs/frontend-qa/ui-next-friend-request-account-suggestions-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-friend-request-account-suggestions-tablet-768.png`
    -   `docs/frontend-qa/ui-next-friend-request-account-suggestions-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- CampaignPage.test.tsx -t "loads account suggestions for group invite and friend request"`:
    failed first for missing account loading/datalist, then passed after implementation.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx`: passed, 20 tests.
-   `npm --prefix ui-next test`: passed, 32 files / 281 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Native `datalist` option rendering varies by browser, but both fields remain labelled and accept manual account IDs.

## UI-Next Tools Method Status Filter

Date: 2026-06-25

Summary of changes:

-   Restored the legacy API method status filter in UI-next Tools.
-   Added client-side filters for `All`, `OK`, `Errors`, and `Needs probe`.
-   Added an empty state when the current method filters have no matches.
-   Kept status filter changes read-only; changing filters does not call probe, save, MCP, or write endpoints.

Files changed:

-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Opened API/Công cụ and exercised `All`, `Errors`, `Needs probe`, and `OK` filters.
-   Empty state was verified in browser with an unmatched method search; mocked tests cover status-filter no-match cases.

Browser QA status:

-   Desktop 1440x900: no console errors, no write requests, no horizontal overflow; empty state rendered.
-   Tablet 768x1024: no console errors, no write requests, no horizontal overflow.
-   Mobile 390x844: no console errors, no write requests, no horizontal overflow.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-tools-method-status-filter-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-method-status-filter-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-method-status-filter-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx -t "filters API methods"`: failed first for
    missing filter buttons, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx -t "empty state"`: failed first for
    missing empty state, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx src/features/tools/toolsApi.test.ts`:
    passed, 43 tests.
-   `npm --prefix ui-next test`: passed, 36 files / 322 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run lint`: passed.
-   `bun run build`: passed.

Known limitations:

-   The filter uses the saved `/method-status` values. It does not probe methods by itself.

## UI-Next Tools Method Status Filter

Date: 2026-06-25

Summary of changes:

-   Restored the legacy API method status filter in UI-next Tools.
-   Added client-side filters for `All`, `OK`, `Errors`, and `Needs probe`.
-   Kept status filter changes read-only; changing filters does not call probe, save, MCP, or write endpoints.

Files changed:

-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Opened API/Công cụ and exercised `All`, `Errors`, `Needs probe`, and `OK` filters.
-   Live server had no error-status method at QA time, so `Errors` rendered an empty method list; mocked tests cover the
    error method state.

Browser QA status:

-   Desktop 1440x900: no console errors, no request failures, no write requests, no horizontal overflow.
-   Tablet 768x1024: no console errors, no request failures, no write requests, no horizontal overflow.
-   Mobile 390x844: no console errors, no request failures, no write requests, no horizontal overflow.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-tools-method-status-filter-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-tools-method-status-filter-tablet-768.png`
    -   `docs/frontend-qa/ui-next-tools-method-status-filter-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx -t "filters API methods"`: failed first for
    missing filter buttons, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx src/features/tools/toolsApi.test.ts`:
    passed, 42 tests.
-   `npm --prefix ui-next test`: passed, 36 files / 321 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run lint`: passed.
-   `bun run build`: passed.

Known limitations:

-   The filter uses the saved `/method-status` values. It does not probe methods by itself.

## UI-Next Server Readiness

Date: 2026-06-25

Summary of changes:

-   Added read-only `/healthz` and `/readyz` visibility to API/Công cụ.
-   Preserved readiness JSON even when `/readyz` returns HTTP 503 so operators can see the failing check.
-   Added compact server check rows for runtime, HTTP status, and individual health/readiness checks.

Files changed:

-   `ui-next/src/features/tools/toolsTypes.ts`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Opened API/Công cụ and verified the `Server health and readiness` status card.
-   Live readiness state: `Ready`, `runtime local`, `HTTP 200`, `dataDirWritable OK`, `auditLogWritable OK`.

Browser QA status:

-   Desktop 1440x900: no console errors, no request failures, no write requests, no horizontal overflow.
-   Tablet 768x1024: no console errors, no request failures, no write requests, no horizontal overflow.
-   Mobile 390x844: no console errors, no request failures, no write requests, no horizontal overflow.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-server-readiness-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-server-readiness-tablet-768.png`
    -   `docs/frontend-qa/ui-next-server-readiness-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts -t "loads server health"`: failed first for
    missing API methods, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx -t "shows server health"`: failed first for
    missing readiness card, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts src/features/tools/ToolsPage.test.tsx`:
    passed, 41 tests.
-   `npm --prefix ui-next test`: passed, 36 files / 320 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run lint`: passed.
-   `bun run build`: passed.

Known limitations:

-   This card is observational only. It does not attempt recovery when a readiness check fails.

## UI-Next PayOS Webhook Registration

Date: 2026-06-25

Summary of changes:

-   Added a guarded PayOS webhook registration control to Tools > PayOS payments.
-   Added `toolsApi.registerPayosWebhook(webhookUrl)` for `POST /payos/webhook/register`.
-   Prefilled the webhook URL input from PayOS config and updated the visible config after a successful register.
-   Kept payment cancel out of this slice.

Files changed:

-   `ui-next/src/features/tools/toolsTypes.ts`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/accounts`, `/openapi.json`, `/method-status`, `/ui/mcp/*`, `/payos/config`,
    `/payos/payments`, and `/payos/webhook/register`.

Browser QA status:

-   Opened API/Cong cu > PayOS payments with a mocked configured webhook URL.
-   Verified opening the screen sent 0 PayOS POST requests.
-   Changed the webhook input and clicked `Register PayOS webhook`; verified exactly 1 `POST /payos/webhook/register`.
-   Verified the config display and status message switched to the newly registered URL.
-   Verified no PayOS payment refresh/cancel POST was sent.
-   Console errors: 0.
-   Viewports checked with no horizontal overflow:
    -   Desktop 1440x900.
    -   Tablet 768x1024.
    -   Mobile 390x844.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-payos-webhook-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-payos-webhook-tablet-768.png`
    -   `docs/frontend-qa/ui-next-payos-webhook-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts -t "registers a PayOS webhook"`:
    failed first because `toolsApi.registerPayosWebhook` was missing, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx -t "registers a PayOS webhook"`:
    failed first because the webhook URL control was missing, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts src/features/tools/ToolsPage.test.tsx`:
    passed, 37 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `npm --prefix ui-next test`: passed, 36 files / 316 tests.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA used mocked PayOS endpoints to avoid changing a real merchant webhook during validation.
-   Payment cancel remains intentionally unexposed until it has a stricter confirmation UX.

## UI-Next PayOS Payment Cancel

Date: 2026-06-25

Summary of changes:

-   Added a guarded PayOS payment cancel flow to Tools > PayOS payments.
-   Added `toolsApi.cancelPayosPayment(identifier, cancellationReason)` for `POST /payos/payments/:identifier/cancel`.
-   Required a cancellation reason and the exact typed phrase `CANCEL PAYOS PAYMENT` before enabling the cancel action.
-   Updated the local payment card from the returned cancel record after success.

Files changed:

-   `ui-next/src/features/tools/toolsTypes.ts`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/accounts`, `/openapi.json`, `/method-status`, `/ui/mcp/*`, `/payos/config`,
    `/payos/payments`, and `/payos/payments/123/cancel`.

Browser QA status:

-   Opened API/Cong cu > PayOS payments with a mocked pending payment.
-   Verified opening the screen sent 0 PayOS POST requests.
-   Clicked `Prepare PayOS cancel 123`; verified cancel stayed disabled before reason and confirmation.
-   Entered a wrong confirmation and verified no cancel POST was sent.
-   Entered `CANCEL PAYOS PAYMENT`; clicked `Cancel PayOS payment 123`; verified exactly 1 cancel POST.
-   Verified status changed from `PENDING` to `CANCELLED`.
-   Verified no PayOS webhook register or refresh POST was sent.
-   Console errors: 0.
-   Viewports checked with no horizontal overflow:
    -   Desktop 1440x900.
    -   Tablet 768x1024.
    -   Mobile 390x844.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-payos-cancel-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-payos-cancel-tablet-768.png`
    -   `docs/frontend-qa/ui-next-payos-cancel-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts -t "cancels one managed PayOS payment"`:
    failed first because `toolsApi.cancelPayosPayment` was missing, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx -t "cancels a PayOS payment"`:
    failed first because the cancel controls were missing, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts src/features/tools/ToolsPage.test.tsx`:
    passed, 39 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `npm --prefix ui-next test`: passed, 36 files / 318 tests.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA used mocked PayOS endpoints to avoid cancelling a real payment during validation.
-   The cancel flow is intentionally manual and per-payment; bulk cancellation is not exposed.

## UI-Next PayOS Payment Refresh

Date: 2026-06-25

Summary of changes:

-   Added a guarded PayOS payment refresh action to the Tools > PayOS payments panel.
-   Added `toolsApi.refreshPayosPayment(identifier)` for `POST /payos/payments/:identifier/refresh`.
-   Merged the refreshed record back into the current payment list without auto-running PayOS mutations on page load.
-   Kept cancel and webhook registration out of this slice.

Files changed:

-   `ui-next/src/features/tools/toolsTypes.ts`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/accounts`, `/openapi.json`, `/method-status`, `/ui/mcp/*`, `/payos/config`,
    `/payos/payments`, and `/payos/payments/123/refresh`.

Browser QA status:

-   Opened API/Cong cu > PayOS payments with a mocked pending payment.
-   Verified opening the screen sent 0 PayOS POST requests.
-   Clicked `Refresh PayOS payment 123`; verified exactly 1 `POST /payos/payments/123/refresh`.
-   Verified status changed from `PENDING` to `PAID`, remaining amount changed to `0 VND`, and no webhook/cancel POST was sent.
-   Console errors: 0.
-   Viewports checked with no horizontal overflow:
    -   Desktop 1440x900.
    -   Tablet 768x1024.
    -   Mobile 390x844.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-payos-refresh-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-payos-refresh-tablet-768.png`
    -   `docs/frontend-qa/ui-next-payos-refresh-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts -t "refreshes one managed PayOS payment"`:
    failed first because `toolsApi.refreshPayosPayment` was missing, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx -t "refreshes a PayOS payment"`:
    failed first because the refresh button was missing, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts src/features/tools/ToolsPage.test.tsx`:
    passed, 35 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `npm --prefix ui-next test`: passed, 36 files / 314 tests.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   This slice refreshes PayOS payment status only. Cancel payment and webhook registration remain intentionally unexposed.
-   Browser QA used mocked PayOS endpoints to avoid mutating real payment data.

## UI-Next Group Members CSV Dataset

Date: 2026-06-25

Summary of changes:

-   Added a Tools API helper for the legacy `/phase1/group-members.csv` export route.
-   Added a CSV group ID filter and explicit `Load CSV export` action to API/Tools > Local datasets.
-   Parsed the CSV export into a local review dataset, including quoted CSV cells such as names containing commas.
-   Kept page open read-only: the CSV route is not fetched until the operator clicks the export action.

Files changed:

-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-group-members-csv-desktop-1440.png`
-   `docs/frontend-qa/ui-next-group-members-csv-tablet-768.png`
-   `docs/frontend-qa/ui-next-group-members-csv-mobile-390.png`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/accounts`, `/openapi.json`, `/method-status`, `/ui/mcp/status`,
    `/ui/mcp/tools?accountId=bot1`, `/ui/mcp/payos/status`, `/ui/mcp/payos/tools`, `/ui/tools/datasets`, and
    `/phase1/group-members.csv?group_id=group_1`.

Browser QA status:

-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered the API/Tools screen without page-level horizontal
    overflow.
-   Verified opening API/Tools made 0 calls to `/phase1/group-members.csv`.
-   Verified clicking `Load CSV export` made exactly 1 GET to `/phase1/group-members.csv?group_id=group_1`.
-   Verified the CSV row was parsed into the local dataset preview and preserved the quoted value `Member, One`.
-   Verified 0 write requests during the flow.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-group-members-csv-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-members-csv-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-members-csv-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts -t "group-member CSV"`: failed first
    because `toolsApi.groupMembersCsv` did not exist, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx -t "server group-member CSV"`: failed
    first because the CSV filter/action was not rendered, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts src/features/tools/ToolsPage.test.tsx`:
    passed, 31 tests.
-   Playwright browser QA: passed, saved 3 screenshots.
-   `npm --prefix ui-next test`: passed, 36 files / 310 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   The imported local review dataset uses the existing Tools table limit of 500 rows to keep the UI responsive. Larger
    exports should still be handled through the backend CSV route or a shared dataset workflow.

## UI-Next PayOS Payments Monitor

Date: 2026-06-25

Summary of changes:

-   Added Tools API helpers for read-only PayOS config and managed payment records.
-   Added a PayOS payments monitor to API/Tools showing configuration readiness and locally tracked payments.
-   Added a refresh action that only reloads `/payos/config` and `/payos/payments`.
-   Deliberately did not add cancel, webhook-register, or payment mutation actions in this slice.

Files changed:

-   `ui-next/src/features/tools/toolsTypes.ts`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/styles.css`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-payos-payments-desktop-1440.png`
-   `docs/frontend-qa/ui-next-payos-payments-tablet-768.png`
-   `docs/frontend-qa/ui-next-payos-payments-mobile-390.png`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/accounts`, `/openapi.json`, `/method-status`, `/ui/mcp/status`,
    `/ui/mcp/tools?accountId=bot1`, `/ui/mcp/payos/status`, `/ui/mcp/payos/tools`, `/ui/tools/datasets`,
    `/payos/config`, and `/payos/payments`.

Browser QA status:

-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered the API/Tools screen without page-level horizontal
    overflow.
-   Verified opening API/Tools loaded PayOS config/payments via GET only.
-   Verified clicking `Refresh PayOS payments` called `/payos/config` and `/payos/payments` again via GET only.
-   Verified there were 0 POST requests to `/payos/*`, including refresh/cancel/webhook-register routes.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-payos-payments-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-payos-payments-tablet-768.png`
    -   `docs/frontend-qa/ui-next-payos-payments-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts -t "PayOS config"`: failed first because
    `toolsApi.payosConfig` did not exist, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx -t "PayOS payment monitor"`: failed
    first because the PayOS monitor was not rendered, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts src/features/tools/ToolsPage.test.tsx`:
    passed, 33 tests.
-   Playwright browser QA: passed, saved 3 screenshots.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `npm --prefix ui-next test`: passed, 36 files / 312 tests.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   This slice is read-only for PayOS payments. Cancel payment, register webhook, and live payment refresh/cancel actions
    still need separate guarded UX before they should be exposed.

## UI-Next Read-Only Method Probe

Date: 2026-06-25

Summary of changes:

-   Added a `Probe read-only methods` bulk action to the API/Tools method catalog.
-   Limited bulk probing to the legacy zero-argument read-only method allowlist so write methods such as `sendMessage`
    are not executed.
-   Saved the refreshed method status catalog back to `/method-status` after probing.
-   Kept the existing single-method runner and guarded write-method flow unchanged.

Files changed:

-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-method-probe-desktop-1440.png`
-   `docs/frontend-qa/ui-next-method-probe-tablet-768.png`
-   `docs/frontend-qa/ui-next-method-probe-mobile-390.png`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/accounts`, `/openapi.json`, `/method-status`, `/ui/mcp/status`,
    `/ui/mcp/tools?accountId=bot1`, `/ui/mcp/payos/status`, `/ui/tools/datasets`, `/api/bot1/getOwnId`,
    `/api/bot1/getAllGroups`, and `/api/bot1/sendMessage`.

Browser QA status:

-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered the API/Tools screen without page-level horizontal
    overflow.
-   Verified opening the page made 0 write-method side effects.
-   Verified clicking `Probe read-only methods` probed `getOwnId` and `getAllGroups`, saved their resulting status map,
    and did not call `sendMessage`.
-   Verified the saved status kept `sendMessage` at `unknown`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-method-probe-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-method-probe-tablet-768.png`
    -   `docs/frontend-qa/ui-next-method-probe-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts -t "saves method status"`: failed first
    because `toolsApi.saveMethodStatus` did not exist, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx -t "bulk probes read-only"`: failed first
    because the bulk probe action was not rendered, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts src/features/tools/ToolsPage.test.tsx`:
    passed, 29 tests.
-   Playwright browser QA: passed, saved 3 screenshots.
-   `npm --prefix ui-next test`: passed, 36 files / 308 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Bulk probing intentionally excludes methods that need arguments, even if they are read-only, until each method has a
    reviewed safe sample payload.

## UI-Next PayOS MCP Tools

Date: 2026-06-25

Summary of changes:

-   Added PayOS MCP status, tools, connect, and disconnect API helpers to the UI-next Tools module.
-   Added a global PayOS MCP control card to `API/Công cụ` beside the account-scoped Zalo MCP controls.
-   Kept PayOS side-effect safe: opening the page only reads PayOS status/tools; connect and disconnect happen only after
    explicit operator clicks.
-   Kept Zalo MCP and PayOS MCP actions isolated so PayOS clicks do not call account-scoped Zalo MCP endpoints.

Files changed:

-   `ui-next/src/features/tools/toolsTypes.ts`
-   `ui-next/src/features/tools/toolsApi.ts`
-   `ui-next/src/features/tools/toolsApi.test.ts`
-   `ui-next/src/features/tools/ToolsPage.tsx`
-   `ui-next/src/features/tools/ToolsPage.test.tsx`
-   `ui-next/src/features/accounts/AccountsPage.test.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`
-   `docs/frontend-qa/ui-next-payos-mcp-desktop-1440.png`
-   `docs/frontend-qa/ui-next-payos-mcp-tablet-768.png`
-   `docs/frontend-qa/ui-next-payos-mcp-mobile-390.png`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/accounts`, `/openapi.json`, `/method-status`, `/ui/mcp/status`,
    `/ui/mcp/tools?accountId=bot1`, `/ui/mcp/payos/status`, `/ui/mcp/payos/tools`,
    `/ui/mcp/payos/connect`, and `/ui/mcp/payos/disconnect`.

Browser QA status:

-   Playwright MCP was unavailable with `Transport closed`; Chrome DevTools Protocol fallback was used.
-   Desktop 1440x900, tablet 768x1024, and mobile 390x844 rendered `API/Công cụ` without console errors or page-level
    horizontal overflow.
-   Verified initial PayOS page load made 0 POST/DELETE side effects and only read PayOS status.
-   Verified clicking `Connect PayOS MCP` showed `payos_create_payment_link`.
-   Verified clicking `Disconnect PayOS MCP` returned the PayOS card to the disconnected state.
-   Verified exactly 2 PayOS side effects after the explicit connect/disconnect clicks.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-payos-mcp-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-payos-mcp-tablet-768.png`
    -   `docs/frontend-qa/ui-next-payos-mcp-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts -t "PayOS MCP"`: failed first because
    `toolsApi.payosMcpStatus` did not exist, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/ToolsPage.test.tsx -t "PayOS MCP"`: failed first because
    `PayOS MCP` was not rendered, then passed after implementation.
-   `npm --prefix ui-next test -- --run src/features/tools/toolsApi.test.ts src/features/tools/ToolsPage.test.tsx`:
    passed, 27 tests.
-   `node .codex-run/qa-ui-next-payos-mcp.mjs`: passed, saved 3 screenshots.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `npm --prefix ui-next test`: initially exposed an unrelated full-suite timeout in
    `AccountsPage.test.tsx`; after increasing only that test timeout, passed, 36 files / 306 tests.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA route-mocked PayOS MCP responses and did not connect to a real PayOS MCP server.
-   PayOS tools are listed and connectable from Tools, but this slice does not add a PayOS tool invocation form.

## UI-Next CRM Webhook And Test Notifications

Date: 2026-06-25

Summary of changes:

-   Extended Campaign > `CRM/Thông báo` with the remaining legacy CRM operations:
    `Lưu / đồng bộ vào chiến dịch` for `/phase1/webhooks/zalo-event` and `Gửi thông báo thử` for
    `/phase1/notifications/test`.
-   Webhook save now prefills `Event ID đồng bộ`, `Account ID đồng bộ`, and `Thread ID thông báo thử` from the saved
    event response.
-   Added typed campaign API wrappers and explicit UI tests to verify the screen remains read-only until an operator
    clicks a write action.

Files changed:

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/CrmNotificationsWorkbench.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Opened Campaign > `CRM/Thông báo`, saved webhook JSON, verified saved notification row, verified event/account/thread
    prefill, then sent a test notification.

Browser QA status:

-   Playwright MCP was unavailable with `Transport closed`; Chrome headless/CDP fallback was used.
-   Browser QA mocked only the write endpoints to avoid side effects:
    `/phase1/webhooks/zalo-event`, `/phase1/notifications/test`, and `/phase1/zalo-crm/sync-conversation`.
-   Verified initial write count was 0 after opening the workbench.
-   Verified exactly 2 explicit writes after the two clicks: webhook save and test notification.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, client width `1425`.
    -   Tablet 768x1024: document scroll width `753`, client width `753`.
    -   Mobile 390x844: document scroll width `390`, client width `390`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-crm-webhook-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-crm-webhook-tablet-768.png`
    -   `docs/frontend-qa/ui-next-crm-webhook-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- campaignApi.test.ts -t "saves Zalo webhook events and creates explicit test notifications"`:
    failed first for missing API methods, then passed after implementation.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx -t "saves webhook events and sends test notifications"`:
    failed first for missing webhook controls, then passed after implementation.
-   `npm --prefix ui-next test -- AccountsPage.test.tsx -t "manages proxies without applying one until the operator clicks"`:
    passed when rerun alone after an earlier concurrent full-test/build timeout.
-   `npm --prefix ui-next test`: passed, 36 files / 304 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA mocked the CRM write calls to avoid mutating local campaign data or external CRM state. Live external
    ZaloCRM sync still depends on the server environment variables documented by `/phase1/zalo-crm/config`.

## UI-Next CRM Stage Handoffs

Date: 2026-06-25

Summary of changes:

-   Added UI-next API types and wrapper for `PATCH /phase1/customers/:customerId/stage`.
-   Added stage update controls to Campaign > `Khách SĐT`.
-   Added stage update controls to Campaign > `Nhóm` scanned-member review.
-   Added row actions that prefill UID/SĐT and current stage before an operator explicitly clicks `Lưu giai đoạn`.

Files changed:

-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/PhoneLeadsWorkbench.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/PhoneLeadsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/workbenchUtils.ts`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server during QA: port `3324`, PID `20468`.
-   Checked Campaign > `Khách SĐT` stage prefill for UID `3317745067671906609`.
-   Checked Campaign > `Nhóm` scanned member stage prefill for group `2698441238118406729`, UID
    `6739510659866761148`.

Browser QA status:

-   Verified phone lead row `Stage` prefills `UID/SĐT cần cập nhật giai đoạn` and `Giai đoạn mới`.
-   Verified scanned group member row `Stage` prefills `UID/SĐT cần cập nhật giai đoạn` and `Giai đoạn mới`.
-   Verified prefill clicks sent 0 write requests because `Lưu giai đoạn` was not clicked in live QA.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, client width `1425`.
    -   Tablet 768x1024: document scroll width `753`, client width `753`.
    -   Mobile 390x844: document scroll width `375`, client width `375`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-crm-stage-handoff-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-crm-stage-handoff-tablet-768.png`
    -   `docs/frontend-qa/ui-next-crm-stage-handoff-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- PhoneLeadsWorkbench.test.tsx -t "prefills and submits a customer stage update from a phone lead row"`:
    failed first for missing row stage action, then passed after implementation.
-   `npm --prefix ui-next test -- GroupsWorkbench.test.tsx -t "prefills and submits a customer stage update from a scanned group member row"`:
    failed first for missing member stage action, then passed after implementation.
-   `npm --prefix ui-next test`: passed, 36 files / 300 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA intentionally did not click `Lưu giai đoạn` to avoid mutating live CRM data. Submit/PATCH behavior is
    covered by component tests with mocked backend responses.

## UI-Next CRM Notifications And Sync

Date: 2026-06-25

Summary of changes:

-   Added Campaign goal `CRM/Thông báo`.
-   Added CRM config and notification loading through UI-next API wrappers.
-   Added notification table with per-row `Đồng bộ` action that only prefills Event ID and Account ID.
-   Added explicit `Đồng bộ ZaloCRM` submit action for `/phase1/zalo-crm/sync-conversation`.

Files changed:

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/GoalCards.tsx`
-   `ui-next/src/features/campaigns/campaignApi.test.ts`
-   `ui-next/src/features/campaigns/campaignApi.ts`
-   `ui-next/src/features/campaigns/campaignTypes.ts`
-   `ui-next/src/features/campaigns/workbenches/CrmNotificationsWorkbench.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server during QA: port `3324`, PID `20468`.
-   Checked Campaign > `CRM/Thông báo`.
-   Live notification used in browser QA: `noti_1779852013211_15ee3r`, event
    `evt_1779852013204_bzhcwp`, account `618357667163361711`.

Browser QA status:

-   Playwright MCP transport closed during QA, so browser verification used Chrome headless via DevTools Protocol.
-   Verified `CRM/Thông báo` loads config summary, sync form, and notification table.
-   Verified row `Đồng bộ` prefills Event ID and Account ID.
-   Verified prefill created 0 write requests.
-   Verified explicit submit created exactly one `/phase1/zalo-crm/sync-conversation` POST, mocked in-browser to avoid
    mutating live CRM state.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, client width `1425`.
    -   Tablet 768x1024: document scroll width `753`, client width `753`.
    -   Mobile 390x844: document scroll width `390`, client width `390`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-crm-notifications-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-crm-notifications-tablet-768.png`
    -   `docs/frontend-qa/ui-next-crm-notifications-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- campaignApi.test.ts -t "loads CRM config and notifications and syncs a conversation event explicitly"`:
    failed first for missing API methods, then passed after implementation.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx -t "opens CRM notifications, prefills sync from a notification, and syncs only on explicit submit"`:
    failed first for missing `CRM/Thông báo` goal, then passed after implementation.
-   `npm --prefix ui-next test`: passed, 36 files / 302 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA mocked the sync POST to avoid external CRM side effects. Backend route coverage remains in API and
    component tests; live external CRM sync still depends on environment configuration.

## UI-Next Phone And Group CSV Exports

Date: 2026-06-25

Summary of changes:

-   Added a shared client-side CSV serializer for already-loaded workbench rows.
-   Added `Tải CSV khách SĐT` in Campaign > `Khách SĐT`.
-   Added `Tải CSV nhóm ứng viên` in Campaign > `Nhóm`.
-   Export links use `data:text/csv` downloads and do not fetch CSV routes or mutate Phase 1 data.

Files changed:

-   `ui-next/src/features/campaigns/workbenches/PhoneLeadsWorkbench.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/PhoneLeadsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/workbenchUtils.ts`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server during QA: port `3324`, PID `20468`.
-   Checked Campaign > `Khách SĐT` export link.
-   Checked Campaign > `Nhóm` export link.

Browser QA status:

-   Verified `Tải CSV khách SĐT` has `download="phase1-phone-leads.csv"` and a `data:text/csv` href.
-   Verified `Tải CSV nhóm ứng viên` has `download="phase1-group-candidates.csv"` and a `data:text/csv` href.
-   Verified opening both workbenches sent 0 write requests.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, client width `1425`.
    -   Tablet 768x1024: document scroll width `753`, client width `753`.
    -   Mobile 390x844: document scroll width `375`, client width `375`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-csv-export-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-csv-export-tablet-768.png`
    -   `docs/frontend-qa/ui-next-csv-export-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- PhoneLeadsWorkbench.test.tsx -t "offers a CSV export link for loaded phone leads without fetching CSV"`:
    failed first for missing `Tải CSV khách SĐT`, then passed after implementation.
-   `npm --prefix ui-next test -- GroupsWorkbench.test.tsx -t "offers a CSV export link for loaded group candidates without fetching CSV"`:
    failed first for missing `Tải CSV nhóm ứng viên`, then passed after implementation.
-   `npm --prefix ui-next test`: passed, 36 files / 298 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   These exports use the rows currently loaded in UI-next. The scanned group-member CSV still uses the existing
    `/phase1/group-members.csv` server export route.

## UI-Next Group Member UID Handoffs

Date: 2026-06-25

Summary of changes:

-   Added Campaign > `Nhóm` scanned-member row shortcuts for `Nhắn UID`, `Kết bạn UID`, and `Mời nhóm`.
-   `Nhắn UID` opens `Nhắn tin` and prefills the quick batch UID list.
-   `Kết bạn UID` opens `Kết bạn` and prefills the friend request UID list.
-   `Mời nhóm` opens `Mời nhóm` and prefills the group invite UID list.
-   Handoff clicks stay read-only and do not create message, friend, invite, or action queue writes.

Files changed:

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/FriendRequestWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupInviteWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server during QA: port `3324`, PID `20468`.
-   Live data used Campaign > `Nhóm`, scanned group ID `2698441238118406729`, member UID
    `6739510659866761148`.
-   Checked scanned member row `Nhắn UID` -> `Quick batch UID list`.
-   Checked scanned member row `Kết bạn UID` -> `UID kết bạn`.
-   Checked scanned member row `Mời nhóm` -> `UID cần mời`.

Browser QA status:

-   Verified all three UID handoffs prefilled `6739510659866761148`.
-   Verified the handoff clicks produced no write requests to message batch/campaign, friend batch, group invite batch,
    action queue, or related action endpoints.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: no horizontal page overflow.
    -   Tablet 768x1024: no horizontal page overflow.
    -   Mobile 390x844: document scroll width `375`, client width `375`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-member-uid-handoffs-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-member-uid-handoffs-tablet-768.png`
    -   `docs/frontend-qa/ui-next-member-uid-handoffs-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- CampaignPage.test.tsx -t "opens message quick batch setup from a scanned member UID without queueing"`:
    failed first for missing `Nhắn UID` action, then passed after implementation.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx -t "opens friend request setup from a scanned member UID without queueing"`:
    failed first for missing `Kết bạn UID` action, then passed after implementation.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx -t "opens group invite setup from a scanned member UID without queueing"`:
    failed first for missing `Mời nhóm UID` action, then passed after implementation.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx`: passed, 27 tests.
-   `npm --prefix ui-next test`: passed, 35 files / 296 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   These shortcuts only prepare the setup forms. Operators still need to review and manually run dry-run, create queue,
    or send actions.

## UI-Next Group Candidate Invite/Message Handoffs

Date: 2026-06-25

Summary of changes:

-   Added Campaign > `Nhóm` row shortcuts for `Nguồn mời` and `Nhắn tin`.
-   `Nguồn mời` opens Campaign > `Mời nhóm` and prefills `Source group đã quét`.
-   `Nhắn tin` opens Campaign > `Nhắn tin` and prefills `Quick batch group ID`.
-   Both shortcuts are read-only handoffs; they do not create queue items or send batch requests.

Files changed:

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupInviteWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server during QA: port `3324`, PID `20468`.
-   Live data used `GET /phase1/group-candidates`, first group ID `2698441238118406729`.
-   Checked Campaign > `Nhóm` -> row `Nguồn mời` -> `Mời nhóm`.
-   Checked Campaign > `Nhóm` -> row `Nhắn tin` -> `Nhắn tin`.

Browser QA status:

-   Verified `Source group đã quét` prefilled `2698441238118406729`.
-   Verified `Quick batch group ID` prefilled `2698441238118406729`.
-   Verified no request matched `/phase1/group-invites/batch`, `/phase1/messages/batch`, or `/phase1/message-campaigns`.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: no horizontal overflow.
    -   Tablet 768x1024: no horizontal overflow.
    -   Mobile 390x844: no horizontal overflow.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-group-to-invite-handoff-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-to-invite-handoff-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-to-invite-handoff-mobile-390.png`
    -   `docs/frontend-qa/ui-next-group-to-message-handoff-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-to-message-handoff-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-to-message-handoff-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- CampaignPage.test.tsx -t "opens group invite setup from a scanned group candidate without queueing"`:
    failed first for missing shortcut button, then passed after implementation.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx -t "opens message quick batch setup from a scanned group candidate without queueing"`:
    failed first for missing shortcut button, then passed after implementation.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx`: passed, 24 tests.
-   `npm --prefix ui-next test`: passed, 35 files / 291 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   The shortcuts only prefill the setup forms. Operators still need to review and manually run dry-run/queue actions.

## UI-Next Group Row Score/Scan Handoffs

Date: 2026-06-25

Summary of changes:

-   Added Campaign > `Nhóm` row shortcuts for `Chấm điểm` and `Quét thành viên`.
-   `Chấm điểm` prefills `Nhóm cần chấm điểm` from the selected row.
-   `Quét thành viên` prefills `Nhóm cần quét` from the selected row and keeps `Nhóm đã quét` aligned when a group ID exists.
-   Both shortcuts stay read-only; operators still choose whether to submit score updates or queue scan actions.

Files changed:

-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server during QA: port `3324`, PID `20468`.
-   Live data used Campaign > `Nhóm`, first group ID `2698441238118406729`.
-   Checked row `Chấm điểm` -> `Nhóm cần chấm điểm`.
-   Checked row `Quét thành viên` -> `Nhóm cần quét`.

Browser QA status:

-   Verified `Nhóm cần chấm điểm` prefilled `2698441238118406729`.
-   Verified `Nhóm cần quét` prefilled `2698441238118406729`.
-   Verified the handoff clicks produced no write requests to `/phase1/group-candidates/*`, `/phase1/action-queue/*`, or related scan/score endpoints.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: no horizontal page overflow; row actions remain inside the table scroller.
    -   Tablet 768x1024: no horizontal page overflow.
    -   Mobile 390x844: no horizontal page overflow; prefilled fields are visible and readable.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-group-row-score-scan-handoff-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-row-score-scan-handoff-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-row-score-scan-handoff-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- GroupsWorkbench.test.tsx -t "prefills group scoring from a candidate row without queueing actions"`:
    failed first for missing shortcut button, then passed after implementation.
-   `npm --prefix ui-next test -- GroupsWorkbench.test.tsx -t "prefills member scanning from a candidate row without queueing actions"`:
    failed first for missing shortcut button, then passed after implementation.
-   `npm --prefix ui-next test -- GroupsWorkbench.test.tsx`: passed, 2 files / 8 tests.
-   `npm --prefix ui-next test`: passed, 35 files / 293 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   `Quét thành viên` only prepares the scan form in UI-next. It does not auto-run the immediate scan behavior from the old inline UI.

## UI-Next Friend Request Group Suggestions

Date: 2026-06-25

Summary of changes:

-   Added scanned-group suggestions to Campaign > `Kết bạn`.
-   `Nhóm đã quét` now uses `friend-request-group-options` loaded from `/phase1/group-candidates`.
-   Option values use `group_id` when available and fall back to the group link, with labels showing name, ID/link,
    status, and source.
-   Added a visible group suggestion badge under the group field.
-   Opening the screen remains read-only; it loads stats/accounts/groups and does not create friend-request actions.

Files changed:

-   `ui-next/src/features/campaigns/workbenches/FriendRequestWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/FriendRequestWorkbench.test.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA used live read-only `GET` data for `/phase1/dashboard`, `/phase1/accounts`,
    `/phase1/friend-requests/stats`, and `/phase1/group-candidates`.
-   Opened Campaign > `Kết bạn` and waited for scanned-group suggestions in the setup form.

Browser QA status:

-   Verified `Nhóm đã quét` references `friend-request-group-options`.
-   Verified the live datalist contained 388 scanned groups with name, ID/link, status, and source labels when present.
-   Verified the group suggestion badge showed `388 nhóm đã quét gợi ý`.
-   Network phase1 calls during QA were GET-only; no `/phase1/friend-requests/batch` POST was sent.
-   Console warnings/errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, client width `1425`; no clipped form controls.
    -   Tablet 768x1024: document scroll width `753`, client width `753`; no clipped form controls.
    -   Mobile 390x844: document scroll width `375`, client width `375`; no clipped form controls.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-friend-request-group-suggestions-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-friend-request-group-suggestions-tablet-768.png`
    -   `docs/frontend-qa/ui-next-friend-request-group-suggestions-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- FriendRequestWorkbench.test.tsx`: failed first for missing scanned-group loading,
    badge, and datalist, then passed after implementation.
-   `npm --prefix ui-next test -- FriendRequestWorkbench.test.tsx`: passed, 1 test.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx`: passed, 21 tests.
-   `npm --prefix ui-next test`: passed, 35 files / 288 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Browser QA used live read-only GET responses and avoided all write/batch buttons.
-   Native `datalist` option rendering varies by browser, but the field remains labelled and accepts manual group IDs.

## UI-Next Group To Friend Handoff

Date: 2026-06-25

Summary of changes:

-   Restored the legacy shortcut from Campaign > `Nhóm` scanned candidates into Campaign > `Kết bạn`.
-   Added a per-row `Kết bạn` action for group candidates that have a `group_id`.
-   Clicking the action opens the `Kết bạn` workbench and pre-fills `Nhóm đã quét` with the selected `group_id`.
-   Manual entry still works: opening the `Kết bạn` goal directly clears the handoff prefill.
-   The handoff is read-only; it does not create friend-request batches or run queue actions.

Files changed:

-   `ui-next/src/features/campaigns/CampaignPage.tsx`
-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/FriendRequestWorkbench.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA used live read-only `GET` data for `/phase1/dashboard`, `/phase1/invite-source-groups`,
    `/phase1/invite-target-groups`, `/phase1/group-candidates`, `/phase1/group-candidates/progress`,
    `/phase1/accounts`, and `/phase1/friend-requests/stats`.
-   Opened Campaign > `Nhóm`, clicked `Kết bạn từ nhóm 2698441238118406729`, and verified Campaign > `Kết bạn`
    opened with `Nhóm đã quét` prefilled.

Browser QA status:

-   Verified `Nhóm đã quét` value was `2698441238118406729`.
-   Verified the prefilled field still references `friend-request-group-options`.
-   Network phase1 calls during QA were GET-only; no `/phase1/friend-requests/batch` POST was sent.
-   Console warnings/errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, client width `1425`; no clipped form controls.
    -   Tablet 768x1024: document scroll width `753`, client width `753`; no clipped form controls.
    -   Mobile 390x844: document scroll width `375`, client width `375`; no clipped form controls.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-group-to-friend-handoff-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-group-to-friend-handoff-tablet-768.png`
    -   `docs/frontend-qa/ui-next-group-to-friend-handoff-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- CampaignPage.test.tsx -t "opens friend request setup from a scanned group candidate without queueing"`:
    failed first because the group candidate table had no friend-request handoff action, then passed after implementation.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx`: passed, 22 tests.
-   `npm --prefix ui-next test`: passed, 35 files / 289 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   This slice restores the `Kết bạn` group handoff only; `Nguồn mời` and `Nhắn tin` group handoffs remain follow-up
    legacy shortcuts.
-   Browser QA used live read-only GET responses and avoided all write/batch buttons.

## UI-Next Post Account Suggestions

Date: 2026-06-25

Summary of changes:

-   Added Phase 1 account suggestions to Campaign > `Đăng bài`.
-   `Tài khoản đăng` now uses the shared `campaign-account-options` datalist.
-   Added a visible account availability badge inside the post queue composer.
-   Verified opening the screen stays read-only and does not create `post_group` actions.

Files changed:

-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/phase1/dashboard`, `/phase1/accounts`, and `/phase1/invite-source-groups`.
-   Opened Campaign > `Đăng bài` and waited for the post queue account suggestions.

Browser QA status:

-   Verified `Tài khoản đăng` references `campaign-account-options`.
-   Verified the datalist contained `bot_1` / `bot_2` with display name, role, and status labels.
-   Verified 0 write requests during screen open.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, viewport width `1440`.
    -   Tablet 768x1024: document scroll width `753`, viewport width `768`.
    -   Mobile 390x844: document scroll width `375`, viewport width `390`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-post-account-suggestions-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-post-account-suggestions-tablet-768.png`
    -   `docs/frontend-qa/ui-next-post-account-suggestions-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- PostWorkbench.test.tsx -t "loads account suggestions for the post queue account without queueing"`:
    failed first for missing account loading/datalist, then passed after implementation.
-   `npm --prefix ui-next test -- PostWorkbench.test.tsx`: passed, 19 tests.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx`: passed, 21 tests.
-   `npm --prefix ui-next test`: passed, 32 files / 284 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Native `datalist` option rendering varies by browser, but the field remains labelled and accepts manual account IDs.

## UI-Next Message Account Suggestions

Date: 2026-06-25

Summary of changes:

-   Added Phase 1 account suggestions to Campaign > `Nhắn tin`.
-   `Quick batch account` and `Campaign run account` now use the shared account datalist.
-   Added a visible account availability badge near `Account IDs`.
-   Kept `Account IDs` as a free-text textarea for multi-account entry because native datalist does not apply to
    textareas.
-   Verified opening the screen and refreshing campaign stats stays read-only and does not create, approve, or run
    send_message actions.

Files changed:

-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/MessageWorkbench.test.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/phase1/dashboard`, `/phase1/accounts`, and
    `/phase1/message-campaigns/msg_june`.
-   Opened Campaign > `Nhắn tin`, waited for account suggestions, entered `msg_june`, and refreshed message campaign
    stats to reveal `Campaign run account`.

Browser QA status:

-   Verified `Quick batch account` and `Campaign run account` both reference `campaign-account-options`.
-   Verified the datalist contained `bot_1` / `bot_2` with display name, role, and status labels.
-   Verified 0 write requests during open and stats refresh.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, viewport width `1440`.
    -   Tablet 768x1024: document scroll width `753`, viewport width `768`.
    -   Mobile 390x844: document scroll width `375`, viewport width `390`; the account stats table remains wider
        inside its intended `TableWrap` horizontal scroller.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-message-account-suggestions-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-message-account-suggestions-tablet-768.png`
    -   `docs/frontend-qa/ui-next-message-account-suggestions-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- MessageWorkbench.test.tsx -t "loads account suggestions for quick batch and campaign run controls without sending"`:
    failed first for missing account loading/datalist, then passed after implementation.
-   `npm --prefix ui-next test -- MessageWorkbench.test.tsx`: passed, 9 tests.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx`: passed, 21 tests.
-   `npm --prefix ui-next test`: passed, 32 files / 283 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Native `datalist` option rendering varies by browser, but the fields remain labelled and accept manual account IDs.
-   Multi-account textarea suggestions are not implemented yet; this slice covers the single-account message controls.

## UI-Next Phone/Group Account Suggestions

Date: 2026-06-25

Summary of changes:

-   Added Phase 1 account suggestions to Campaign > `Khách SĐT`.
-   Added the same account suggestions to Campaign > `Nhóm`.
-   Kept both account fields as free-text inputs so operators can still use an ad hoc account ID when needed.
-   Verified opening the setup screens stays read-only and does not start phone resolving, group inspection, scanning,
    gender enrichment, or queue execution.

Files changed:

-   `ui-next/src/features/campaigns/CampaignPage.test.tsx`
-   `ui-next/src/features/campaigns/workbenches/PhoneLeadsWorkbench.tsx`
-   `ui-next/src/features/campaigns/workbenches/GroupsWorkbench.tsx`
-   `docs/FRONTEND_FINAL_REPORT.md`

Routes and states checked:

-   `GET http://localhost:3324/ui-next`: 200.
-   Active server after QA: port `3324`, PID `20468`.
-   Browser QA route-mocked `/phase1/dashboard`, `/phase1/accounts`, `/phase1/phone-leads`,
    `/phase1/group-candidates`, and `/phase1/group-candidates/progress`.

Browser QA status:

-   Opened Campaign > `Khách SĐT` and verified `Tài khoản dò Zalo` references `campaign-account-options`.
-   Opened Campaign > `Nhóm` and verified `Tài khoản kiểm tra` references `campaign-account-options`.
-   Verified the datalist contained `bot_1` / `bot_2` with display name, role, and status labels in both screens.
-   Verified opening these screens sent 0 write requests.
-   Console errors: 0.
-   Viewport overflow checks:
    -   Desktop 1440x900: document scroll width `1425`, client width `1425`.
    -   Tablet 768x1024: document scroll width `753`, client width `753`.
    -   Mobile 390x844: document scroll width `375`, client width `375`.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-phone-leads-account-suggestions-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-phone-leads-account-suggestions-tablet-768.png`
    -   `docs/frontend-qa/ui-next-phone-leads-account-suggestions-mobile-390.png`
    -   `docs/frontend-qa/ui-next-groups-account-suggestions-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-groups-account-suggestions-tablet-768.png`
    -   `docs/frontend-qa/ui-next-groups-account-suggestions-mobile-390.png`

Commands run and results:

-   `npm --prefix ui-next test -- CampaignPage.test.tsx -t "loads account suggestions for phone lead and group setup"`:
    failed first for missing account loading/datalist, then passed after implementation.
-   `npm --prefix ui-next test -- CampaignPage.test.tsx`: passed, 21 tests.
-   `npm --prefix ui-next test`: passed, 32 files / 282 tests.
-   `npm --prefix ui-next run build`: passed; existing Vite chunk-size warning remains.
-   `bun run build`: passed.
-   `bun run lint`: passed.

Known limitations:

-   Native `datalist` option rendering varies by browser, but both fields remain labelled and accept manual account IDs.

## Web App Production Readiness Reassessment

Date: 2026-06-28

Summary:

-   Reassessed the currently running main web app on `http://localhost:3324/ui` and UI Next on
    `http://localhost:3324/ui-next`.
-   No frontend source changes were made in this assessment.
-   Conclusion: not ready to tag as a production release yet because the release gate `bun run production:check` fails
    under Bun on `node:sqlite`, legacy `/ui` still loads Tailwind from CDN at runtime, and UI Next still ships as one
    large JS chunk with a Vite production warning.

Routes checked:

-   `GET http://localhost:3324/ui`: 200.
-   `GET http://localhost:3324/ui-next`: 200.
-   `GET http://localhost:3324/accounts`: 200.
-   `GET http://localhost:3324/healthz`: 200.
-   `GET http://localhost:3324/readyz`: 200.

Browser QA:

-   Playwright opened `/ui` and `/ui-next` at 390x844, 768x1024, and 1440x900.
-   Console errors: 0 on both routes across all checked viewports.
-   Page errors: 0 on both routes across all checked viewports.
-   Document-level horizontal overflow: none detected on both routes across all checked viewports.
-   Legacy `/ui` emitted the Tailwind CDN production warning at every checked viewport.
-   UI Next displayed wide campaign/source tables inside the page without document-level overflow; they still need
    workflow-level review for production polish and mobile ergonomics.

Commands run and results:

-   `bun run lint`: passed.
-   `npm --prefix ui-next run typecheck`: passed.
-   `npm --prefix ui-next run test`: passed, 36 files / 339 tests.
-   `bun run build`: passed.
-   `npm --prefix ui-next run build`: passed, with Vite warning for a minified chunk over 500 kB
    (`dist/assets/index-AHmi4O8M.js`, 597.18 kB / gzip 155.22 kB).
-   `bun run production:check`: failed because Bun could not load `node:sqlite` while importing production
    observability / Supabase readiness checks.
-   `bun run scripts/check-production-runtime-config.ts`: passed.
-   `bun run scripts/check-staging-integrations.ts`: skipped as expected because `RUN_STAGING_INTEGRATION=1` was not set.

Known limitations before production:

-   The production check script must pass in the configured release runtime, or the check scripts need a Node-based runner
    for modules that use `node:sqlite`.
-   Legacy `/ui` should stop using `cdn.tailwindcss.com` before being treated as production UI.
-   UI Next should add route-level code splitting or an explicit chunk-size budget decision.
-   The current local storage model remains single-process oriented; this is acceptable for local-only use but is not a
    production multi-worker architecture.
