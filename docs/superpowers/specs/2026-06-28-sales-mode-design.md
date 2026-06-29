# Sales Mode Design

Date: 2026-06-28

## Goal

Make `ui-next` usable as the default console for Sales/Marketing operators. The default navigation should show work
they understand: customer messages, campaign work, and account readiness. Technical tooling must remain available but
move behind a clearly marked advanced area.

## Scope

- Default surface: `ui-next`.
- Keep legacy `/ui` available as an operations console.
- Do not change sending, queue execution, account login, proxy, AI provider, or data persistence behavior.
- Rename or regroup confusing terms in the shell and campaign dashboard.

## Proposed UX

The top navigation has two groups:

- `Sales`: `Chiến dịch`, `Tin nhắn`, `Tài khoản`
- `Nâng cao`: `Thiết lập AI`, `Theo dõi hệ thống`, `Công cụ kỹ thuật`

The app brand becomes `Zalo Sales Console` with helper text `Bảng làm việc Sales/Marketing`. The account rail uses
plain terms such as `Mã Zalo` instead of `UID`. The proxy shortcut becomes `Cài đặt tài khoản`.

Campaign dashboard copy changes from internal terms to operator terms:

- `Tổng quan Phase 1` -> `Tổng quan Sales`
- `risk` -> `cần chú ý`
- `active` -> `sẵn sàng`
- `inspected` -> `đã kiểm tra`
- `Action queue` -> `Hàng chờ gửi`
- `queued` -> `chờ duyệt`
- `approved` -> `đã duyệt`
- `Agent jobs` -> `Tác vụ tự động`
- `Inbox & SLA` -> `Tin nhắn & nhắc việc`
- `Funnel stage` -> `Giai đoạn khách`

## Validation

- Unit tests update for the new navigation and copy.
- Browser QA checks `/ui-next` at 390x844, 768x1024, and 1440x900.
- Run `npm --prefix ui-next test`, `npm --prefix ui-next run build`, `bun run build`, and `bun run lint`.

## Out Of Scope For This Slice

- Rewriting every workbench form label.
- Changing legacy `/ui`.
- Adding new sales analytics or campaign automation behavior.
