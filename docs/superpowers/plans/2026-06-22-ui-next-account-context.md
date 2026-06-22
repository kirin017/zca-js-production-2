# UI Next Account Context Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add real account loading, selection, status, and legacy fallback links to the `/ui-next` shared shell.

**Architecture:** Introduce a small `accounts` feature service and context provider. The shell consumes the provider to
render the account rail and status strip; the app keeps route state local and passes selected account context through
layout only for this increment.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Testing Library, existing `apiRequest` helper, existing Hono
`/accounts` route.

---

## File Structure

- Create `ui-next/src/features/accounts/accountTypes.ts`: account summary contract.
- Create `ui-next/src/features/accounts/accountsApi.ts`: account API service.
- Create `ui-next/src/features/accounts/accountsApi.test.ts`: API service tests.
- Create `ui-next/src/features/accounts/AccountContext.tsx`: provider and hook.
- Create `ui-next/src/features/accounts/AccountContext.test.tsx`: provider behavior tests.
- Modify `ui-next/src/app/App.tsx`: wrap shell in provider and add fallback link copy.
- Modify `ui-next/src/app/shell/AppShell.tsx`: render real account rail and status strip.
- Modify `ui-next/src/styles.css`: account rail list, selected states, loading/error/empty states, fallback link styles.
- Modify `docs/FRONTEND_AUDIT.md`: add current account context audit section.
- Modify `docs/FRONTEND_FINAL_REPORT.md`: add QA results after implementation.

## Task 1: Account API Service

**Files:**

- Create: `ui-next/src/features/accounts/accountTypes.ts`
- Create: `ui-next/src/features/accounts/accountsApi.ts`
- Create: `ui-next/src/features/accounts/accountsApi.test.ts`

- [ ] **Step 1: Write failing tests**

Create `ui-next/src/features/accounts/accountsApi.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { accountsApi } from "./accountsApi";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("accountsApi", () => {
    it("loads account summaries from /accounts", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: [{ accountId: "acc1", displayName: "Account One", active: true }],
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(accountsApi.list()).resolves.toEqual([
            { accountId: "acc1", displayName: "Account One", active: true },
        ]);
        expect(fetchMock).toHaveBeenCalledWith("/accounts", expect.objectContaining({ method: "GET" }));
    });
});
```

- [ ] **Step 2: Run test and confirm failure**

Run:

```powershell
npm --prefix ui-next run test -- src/features/accounts/accountsApi.test.ts
```

Expected: fail because `accountsApi` does not exist.

- [ ] **Step 3: Implement account types and service**

Create `ui-next/src/features/accounts/accountTypes.ts`:

```ts
export type AccountSummary = {
    accountId: string;
    displayName?: string;
    ownId?: string;
    ip?: string;
    proxyUrl?: string;
    loginAt?: string;
    active?: boolean;
    hasStoredCredentials?: boolean;
    storedLoginAt?: string;
};
```

Create `ui-next/src/features/accounts/accountsApi.ts`:

```ts
import { apiRequest } from "../../shared/api/client";
import type { AccountSummary } from "./accountTypes";

export const accountsApi = {
    list: () => apiRequest<AccountSummary[]>("/accounts"),
};
```

- [ ] **Step 4: Verify and commit**

Run:

```powershell
npm --prefix ui-next run test -- src/features/accounts/accountsApi.test.ts
```

Expected: pass.

Commit:

```powershell
git add ui-next/src/features/accounts
git commit -m "feat: add ui-next accounts api"
```

## Task 2: Account Context Provider

**Files:**

- Create: `ui-next/src/features/accounts/AccountContext.tsx`
- Create: `ui-next/src/features/accounts/AccountContext.test.tsx`

- [ ] **Step 1: Write failing provider tests**

Create `ui-next/src/features/accounts/AccountContext.test.tsx`:

```tsx
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountProvider, useAccountContext } from "./AccountContext";

function Probe() {
    const { accounts, selectedAccount, status, error, selectAccount, refreshAccounts } = useAccountContext();
    return (
        <div>
            <div data-testid="status">{status}</div>
            <div data-testid="error">{error || ""}</div>
            <div data-testid="selected">{selectedAccount?.accountId || ""}</div>
            {accounts.map((account) => (
                <button key={account.accountId} type="button" onClick={() => selectAccount(account.accountId)}>
                    {account.accountId}
                </button>
            ))}
            <button type="button" onClick={refreshAccounts}>Refresh</button>
        </div>
    );
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("AccountProvider", () => {
    it("selects the first account after loading", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(
                async () =>
                    new Response(
                        JSON.stringify({
                            ok: true,
                            data: [
                                { accountId: "offline", active: false },
                                { accountId: "active", active: true },
                            ],
                        }),
                    ),
            ),
        );

        render(<AccountProvider><Probe /></AccountProvider>);

        await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("success"));
        expect(screen.getByTestId("selected")).toHaveTextContent("active");
    });

    it("changes selected account on selection", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(
                async () =>
                    new Response(
                        JSON.stringify({
                            ok: true,
                            data: [
                                { accountId: "acc1", active: true },
                                { accountId: "acc2", active: true },
                            ],
                        }),
                    ),
            ),
        );

        const user = userEvent.setup();
        render(<AccountProvider><Probe /></AccountProvider>);

        await user.click(await screen.findByRole("button", { name: "acc2" }));
        expect(screen.getByTestId("selected")).toHaveTextContent("acc2");
    });
});
```

- [ ] **Step 2: Run test and confirm failure**

Run:

```powershell
npm --prefix ui-next run test -- src/features/accounts/AccountContext.test.tsx
```

Expected: fail because `AccountContext` does not exist.

- [ ] **Step 3: Implement provider**

Create `ui-next/src/features/accounts/AccountContext.tsx` with:

- `AccountLoadStatus = "idle" | "loading" | "success" | "error"`
- `AccountProvider`
- `useAccountContext`
- active accounts sorted before offline accounts
- first account selected by default
- selected account preserved across refresh when still present

- [ ] **Step 4: Verify and commit**

Run:

```powershell
npm --prefix ui-next run test -- src/features/accounts/AccountContext.test.tsx
```

Expected: pass.

Commit:

```powershell
git add ui-next/src/features/accounts
git commit -m "feat: add ui-next account context"
```

## Task 3: Shell Integration

**Files:**

- Modify: `ui-next/src/app/App.tsx`
- Modify: `ui-next/src/app/shell/AppShell.tsx`
- Modify: `ui-next/src/styles.css`
- Modify: `ui-next/src/features/campaigns/CampaignPage.test.tsx`

- [ ] **Step 1: Write shell behavior tests**

Update `ui-next/src/features/campaigns/CampaignPage.test.tsx` or add an app shell test so rendering `App` with mocked
`/accounts` shows account buttons and fallback links for unmigrated modules.

- [ ] **Step 2: Confirm test failure**

Run:

```powershell
npm --prefix ui-next run test -- src/app/App.test.tsx
```

Expected: fail until shell integration exists.

- [ ] **Step 3: Implement shell**

- Wrap `AppShell` with `AccountProvider`.
- Consume `useAccountContext()` inside `AppShell`.
- Render account list, selected account, empty state, error state, and refresh button.
- Update status strip message based on account context.
- Add fallback link in placeholder module: `/ui`.

- [ ] **Step 4: Verify and commit**

Run:

```powershell
npm --prefix ui-next run test
npm --prefix ui-next run build
```

Expected: pass.

Commit:

```powershell
git add ui-next
git commit -m "feat: wire account context into ui-next shell"
```

## Task 4: Docs And Verification

**Files:**

- Modify: `docs/FRONTEND_AUDIT.md`
- Modify: `docs/FRONTEND_FINAL_REPORT.md`
- Add screenshots under `docs/frontend-qa/`

- [ ] **Step 1: Update docs**

Add a dated section for account context to both frontend docs.

- [ ] **Step 2: Run full checks**

Run:

```powershell
npm --prefix ui-next run test
npm --prefix ui-next run typecheck
npm --prefix ui-next run build
node --experimental-strip-types scripts/check-ui-next-route.ts
node --experimental-strip-types --check server/src/app.ts
bun run lint
bun run build:esm
bun run build
```

- [ ] **Step 3: Browser QA**

Start/reuse `http://localhost:3324/ui-next` and capture:

- `docs/frontend-qa/ui-next-account-context-desktop-1440.png`
- `docs/frontend-qa/ui-next-account-context-tablet-768.png`
- `docs/frontend-qa/ui-next-account-context-mobile-390.png`

- [ ] **Step 4: Commit docs**

```powershell
git add docs/FRONTEND_AUDIT.md docs/FRONTEND_FINAL_REPORT.md docs/frontend-qa
git commit -m "docs: record ui-next account context qa"
```
