# Meta-Harness UI/UX Optimization Report

## Gate

Gate: PROCEED - broad UI/UX improvement request with multiple surfaces and measurable success criteria.

Intent: DELIVER - implemented frontend UI/UX optimization.

Agent split: 3 lanes

- Lane A: shell and mobile account navigation.
- Lane B: Account/Chat toolbar hierarchy.
- Lane C: advanced disclosure for Listener, MCP tools, raw JSON, Data, and History surfaces.

## Main Findings

1. The default Account screen has too many peer-level actions. A user sees account/source selectors, status, friend/group sync, full sync, QR relogin, proxy, bot, export format, and export buttons before the main account overview.
2. Mobile layout is functional but not ergonomic. At 390x844, the account/sidebar area and wrapped toolbar dominate the first screen.
3. Action hierarchy is weak. Routine, advanced, export, proxy, bot, and recovery actions compete visually.
4. The app has reduced top-level tabs, but supporting utilities still leak into primary workflows through visible buttons and off-canvas panels.
5. The implementation is safety-sensitive because `server/src/ui.ts` is monolithic and uses stable DOM IDs plus inline handlers.

## Implemented Changes

1. Created one shared action hierarchy:
   - Primary: one dominant action per screen.
   - Secondary: common actions beside it or in a compact row.
   - Advanced: menu/drawer behind `Tác vụ khác` or `Công cụ`.
   - Destructive: visually separated from the main toolbar.

2. Replaced wide toolbars with task bars:
   - Account tab: primary CTA `Đồng bộ tất cả`.
   - Secondary: `Cập nhật bạn bè`, `Cập nhật nhóm`, `Kiểm tra trạng thái`.
   - Advanced menu: `Quét QR lại`, `Đổi proxy`, `Thêm proxy`, `Bật bot`, `Xuất bạn bè`, `Xuất nhóm`.

3. Compressed the account/sidebar on mobile:
   - Convert account list to a compact selected-account strip.
   - Keep proxy and refresh as compact icon controls.
   - Keep app tabs visible immediately after the header.

4. Kept every tab workflow-led:
   - `Tài khoản`: health, sync, export.
   - `Tin nhắn`: sync/filter/message review.
   - `Chiến dịch`: dashboard, leads, groups, queue.
   - `Trợ lý AI`: chat, MCP status, tools drawer.
   - `Sự kiện`: connect, filter, inspect stream.

5. Added progressive disclosure for technical surfaces:
   - Raw JSON, MCP tool schemas, datasets, proxy creation, and history should open only when requested.
   - Keep advanced access but reduce visual competition in default mode.

6. Improved supporting copy:
   - Data and History surfaces are labeled as technical/supporting areas.
   - MCP tools drawer now separates user-facing labels from technical tool names.

7. Stabilized responsive rules:
   - Mobile first screen should show header, selected account, tabs, and first content card.
   - Wide tables and raw JSON must scroll inside their panels, not stretch the page.

## Acceptance Checks

- Desktop 1440x900: passed. Account tab shows selected account, one primary CTA, and advanced actions in `Tác vụ khác`.
- Tablet 768x1024: passed. No page-level horizontal overflow.
- Mobile 390x844: passed. No page-level horizontal overflow; tools drawer fits inside viewport.
- Listener filter disclosure: passed. Mobile disclosure opens and shows 8 event chips.
- Console: 0 errors, 1 existing Tailwind CDN production warning.

## Validation

- `npm run lint`: passed.
- `npm run build:esm`: passed.
- `node --experimental-strip-types --check server/src/ui.ts`: passed.
- `npm run build`: blocked at `prebuild` because `bun` is not installed in PATH.
- Playwright QA: passed at `390x844`, `768x1024`, and `1440x900`.

## Files

- `server/src/ui.ts`
- `eslint.config.js`
- `docs/FRONTEND_AUDIT.md`
- `docs/FRONTEND_FINAL_REPORT.md`
- `plans/ui-ux-optimization-2026-05-27/*`

## Known Limitations

- Real credentialed Zalo login/listener/sync/mutation flows were not executed.
- Existing Tailwind CDN production warning remains.
- Full build requires Bun to be installed or the prebuild path to be made Node-compatible.
