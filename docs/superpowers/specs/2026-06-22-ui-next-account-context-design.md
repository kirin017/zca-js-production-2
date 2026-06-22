# UI Next Account Context Design

Date: 2026-06-22

## Summary

Build the shared account context foundation for `/ui-next` before migrating more modules. The account rail should load
real account data from `/accounts`, let operators choose the active account, and make the selected context visible to
all module screens. Unmigrated modules should show a clear fallback link back to the equivalent legacy `/ui` screen.

## Scope

- Add a typed account API service around `GET /accounts`.
- Add a small React account context provider with loading, error, refresh, account list, and selected account state.
- Replace the hardcoded account rail with active/offline account buttons and a refresh control.
- Update the global status strip to reflect loading, selected account, empty state, or API error.
- Add fallback links for modules that are not migrated yet.
- Keep Campaign workbenches behavior unchanged except that they now sit inside a shell with real account context.

## Non-Goals

- Do not implement login, QR relogin, proxy editing, account deletion, or stored-account management in `/ui-next`.
- Do not migrate `Tin nhắn`, `Tài khoản`, `Sự kiện`, or `AI/API/Công cụ` yet.
- Do not change `/accounts` backend behavior.
- Do not run credentialed Zalo flows.

## Data Contract

`GET /accounts` returns `{ ok: true, data: AccountSummary[] }`.

`AccountSummary` fields used by this increment:

- `accountId`
- `displayName`
- `ownId`
- `ip`
- `proxyUrl`
- `loginAt`
- `active`
- `hasStoredCredentials`

The UI should tolerate missing optional fields.

## UI Behavior

- While loading, the rail shows a compact loading row and the status strip says account context is loading.
- If `/accounts` fails, the rail shows the error and a retry button.
- If there are no accounts, the rail shows an empty state and the status strip tells the operator to use `/ui` for login.
- If accounts exist, the first account is selected by default unless the current selected account still exists after a
  refresh.
- Active accounts appear before offline stored accounts.
- Selecting an account updates the rail selected card and the status strip.
- Unmigrated module placeholders keep the same shell but include a legacy `/ui` fallback link.

## Testing

- Unit-test the account API route wrapper and fetch error behavior.
- Component-test that the account rail renders loading, error, empty, and selected-account states.
- Component-test that clicking an account changes the selected account.
- Keep existing Campaign tests passing.

## Browser QA

Use Playwright against `http://localhost:3324/ui-next` after build/server startup:

- Desktop `1440x900`
- Tablet `768x1024`
- Mobile `390x844`

Verify account rail does not create horizontal overflow, the selected account is visible, fallback links are visible on
unmigrated modules, and browser console has no new errors.
