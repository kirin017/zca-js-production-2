# UI Next Account Operations Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the `/ui-next` `Tài khoản` fallback route with a safe Account Operations Hub that can inspect, filter, select, export, remove, and explicitly start QR relogin flows for accounts.

**Architecture:** Keep `AccountProvider` as the shared account-selection source, then add focused account-hub helpers, API wrappers, and page components under `ui-next/src/features/accounts`. Reuse existing backend routes (`GET /accounts`, `DELETE /accounts/:id`, and `GET /accounts/:id/login/qr`) without changing Zalo login internals; QR/relogin starts only from an explicit page action.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Testing Library, existing `apiRequest`, Hono account routes, existing `/ui-next` shell primitives, Playwright/browser QA, Bun build commands.

---

## Scope Check

This plan covers one subsystem: the `/ui-next` `Tài khoản` module. It does not migrate `AI`, `Sự kiện`, or `API/Công cụ`, and it does not remove the legacy `/ui` account workflow.

## Required Repo Instructions

Before implementing frontend changes, read these files in this order because `AGENTS.md` requires them for frontend work:

1. `.codex/skills/frontend-audit.md`
2. `.codex/skills/design-system-builder.md`
3. `.codex/skills/responsive-ui.md`

After implementation and browser QA, read and apply:

1. `.codex/skills/visual-qa-playwright.md`
2. `.codex/skills/production-frontend.md`

Update `docs/FRONTEND_AUDIT.md` before coding because this changes a primary `/ui-next` route. Update
`docs/FRONTEND_FINAL_REPORT.md` before completion.

## Worktree And Dirty Main

The main checkout currently contains unrelated dirty changes. Execute this plan in an isolated worktree created with
`superpowers:using-git-worktrees`.

Suggested branch:

```bash
git worktree add .worktrees/ui-next-account-operations-hub -b feature/ui-next-account-operations-hub
```

Run all task commands from the worktree root unless a step says otherwise.

## File Structure

- Create `ui-next/src/features/accounts/accountHubModel.ts`: pure helpers for labels, summary counts, filters, search,
  and JSON export payloads.
- Create `ui-next/src/features/accounts/accountHubModel.test.ts`: unit tests for helper behavior.
- Create `ui-next/src/features/accounts/accountOperationsApi.ts`: typed wrappers for safe account operations.
- Create `ui-next/src/features/accounts/accountOperationsApi.test.ts`: API wrapper tests for delete and QR URL building.
- Create `ui-next/src/features/accounts/AccountQrPanel.tsx`: explicit-start QR/relogin panel using `EventSource`.
- Create `ui-next/src/features/accounts/AccountQrPanel.test.tsx`: QR panel tests with a mocked `EventSource`.
- Create `ui-next/src/features/accounts/AccountsPage.tsx`: account hub route with summary, list, detail, and action panel.
- Create `ui-next/src/features/accounts/AccountsPage.test.tsx`: page behavior tests.
- Modify `ui-next/src/app/App.tsx`: render `AccountsPage` for the `accounts` route.
- Modify `ui-next/src/app/App.test.tsx`: assert `Tài khoản` renders the hub instead of the fallback.
- Modify `ui-next/src/styles.css`: scoped account hub layout and responsive rules.
- Modify `docs/FRONTEND_AUDIT.md`: add Account Operations Hub audit addendum.
- Modify `docs/FRONTEND_FINAL_REPORT.md`: record final implementation, commands, browser QA, screenshots, and limitations.

## Task 1: Account Hub Model Helpers

**Files:**

- Create: `ui-next/src/features/accounts/accountHubModel.ts`
- Create: `ui-next/src/features/accounts/accountHubModel.test.ts`

- [ ] **Step 1: Write failing model tests**

Create `ui-next/src/features/accounts/accountHubModel.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
    accountDisplayName,
    buildAccountExportPayload,
    filterAccounts,
    getAccountSummary,
    type AccountFilter,
} from "./accountHubModel";
import type { AccountSummary } from "./accountTypes";

const accounts: AccountSummary[] = [
    {
        accountId: "bot-active",
        displayName: "Bot Active",
        ownId: "111",
        ip: "10.0.0.1",
        proxyUrl: "http://proxy.local:8080",
        active: true,
        hasStoredCredentials: true,
        storedLoginAt: "2026-06-23T01:00:00.000Z",
    },
    {
        accountId: "bot-offline",
        displayName: "Bot Offline",
        ownId: "222",
        active: false,
        hasStoredCredentials: true,
        storedLoginAt: "2026-06-22T01:00:00.000Z",
    },
    {
        accountId: "bot-runtime",
        ownId: "333",
        active: true,
        hasStoredCredentials: false,
    },
];

describe("accountHubModel", () => {
    it("builds summary counts", () => {
        expect(getAccountSummary(accounts)).toEqual({
            total: 3,
            active: 2,
            offline: 1,
            storedCredentials: 2,
            proxied: 1,
        });
    });

    it.each([
        ["all", ["bot-active", "bot-offline", "bot-runtime"]],
        ["active", ["bot-active", "bot-runtime"]],
        ["offline", ["bot-offline"]],
        ["stored", ["bot-active", "bot-offline"]],
        ["proxied", ["bot-active"]],
    ] satisfies Array<[AccountFilter, string[]]>)("filters %s accounts", (filter, expectedIds) => {
        expect(filterAccounts(accounts, { filter, query: "" }).map((account) => account.accountId)).toEqual(expectedIds);
    });

    it("searches display name, account id, uid, ip, and proxy", () => {
        expect(filterAccounts(accounts, { filter: "all", query: "proxy.local" }).map((account) => account.accountId)).toEqual([
            "bot-active",
        ]);
        expect(filterAccounts(accounts, { filter: "all", query: "222" }).map((account) => account.accountId)).toEqual([
            "bot-offline",
        ]);
        expect(filterAccounts(accounts, { filter: "all", query: "runtime" }).map((account) => account.accountId)).toEqual([
            "bot-runtime",
        ]);
    });

    it("falls back to account id for display names", () => {
        expect(accountDisplayName(accounts[2])).toBe("bot-runtime");
    });

    it("builds a compact export payload", () => {
        expect(buildAccountExportPayload(accounts[0])).toEqual({
            accountId: "bot-active",
            displayName: "Bot Active",
            ownId: "111",
            ip: "10.0.0.1",
            proxyUrl: "http://proxy.local:8080",
            active: true,
            hasStoredCredentials: true,
            loginAt: undefined,
            storedLoginAt: "2026-06-23T01:00:00.000Z",
        });
    });
});
```

- [ ] **Step 2: Run model tests to verify failure**

Run:

```bash
npm --prefix ui-next run test -- src/features/accounts/accountHubModel.test.ts
```

Expected: fail because `accountHubModel` does not exist.

- [ ] **Step 3: Implement model helpers**

Create `ui-next/src/features/accounts/accountHubModel.ts`:

```ts
import type { AccountSummary } from "./accountTypes";

export type AccountFilter = "all" | "active" | "offline" | "stored" | "proxied";

export type AccountSummaryCounts = {
    total: number;
    active: number;
    offline: number;
    storedCredentials: number;
    proxied: number;
};

export type AccountFilterState = {
    filter: AccountFilter;
    query: string;
};

export function accountDisplayName(account?: Pick<AccountSummary, "displayName" | "accountId">): string {
    return account?.displayName || account?.accountId || "Chưa chọn";
}

export function accountStatusLabel(account: Pick<AccountSummary, "active">): string {
    return account.active ? "Đang hoạt động" : "Offline";
}

export function getAccountSummary(accounts: AccountSummary[]): AccountSummaryCounts {
    return {
        total: accounts.length,
        active: accounts.filter((account) => account.active).length,
        offline: accounts.filter((account) => !account.active).length,
        storedCredentials: accounts.filter((account) => account.hasStoredCredentials).length,
        proxied: accounts.filter((account) => Boolean(account.proxyUrl)).length,
    };
}

function matchesFilter(account: AccountSummary, filter: AccountFilter): boolean {
    if (filter === "active") return account.active === true;
    if (filter === "offline") return account.active !== true;
    if (filter === "stored") return account.hasStoredCredentials === true;
    if (filter === "proxied") return Boolean(account.proxyUrl);
    return true;
}

function matchesQuery(account: AccountSummary, query: string): boolean {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return true;

    return [
        account.accountId,
        account.displayName,
        account.ownId,
        account.ip,
        account.proxyUrl,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalized);
}

export function filterAccounts(accounts: AccountSummary[], state: AccountFilterState): AccountSummary[] {
    return accounts.filter((account) => matchesFilter(account, state.filter) && matchesQuery(account, state.query));
}

export function buildAccountExportPayload(account: AccountSummary) {
    return {
        accountId: account.accountId,
        displayName: account.displayName,
        ownId: account.ownId,
        ip: account.ip,
        proxyUrl: account.proxyUrl,
        active: account.active,
        hasStoredCredentials: account.hasStoredCredentials,
        loginAt: account.loginAt,
        storedLoginAt: account.storedLoginAt,
    };
}
```

- [ ] **Step 4: Run model tests to verify pass**

Run:

```bash
npm --prefix ui-next run test -- src/features/accounts/accountHubModel.test.ts
```

Expected: pass.

- [ ] **Step 5: Commit Task 1**

```bash
git add ui-next/src/features/accounts/accountHubModel.ts ui-next/src/features/accounts/accountHubModel.test.ts
git commit -m "feat: add account hub model helpers"
```

## Task 2: Account Operations API Wrapper

**Files:**

- Create: `ui-next/src/features/accounts/accountOperationsApi.ts`
- Create: `ui-next/src/features/accounts/accountOperationsApi.test.ts`

- [ ] **Step 1: Write failing API wrapper tests**

Create `ui-next/src/features/accounts/accountOperationsApi.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { accountOperationsApi, buildAccountQrLoginUrl } from "./accountOperationsApi";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("accountOperationsApi", () => {
    it("deletes accounts through the existing account route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { accountId: "bot/1" },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(accountOperationsApi.remove("bot/1")).resolves.toEqual({ accountId: "bot/1" });
        expect(fetchMock).toHaveBeenCalledWith("/accounts/bot%2F1", expect.objectContaining({ method: "DELETE" }));
    });

    it("builds a QR relogin URL without starting the stream", () => {
        expect(buildAccountQrLoginUrl("bot/1")).toBe("/accounts/bot%2F1/login/qr");
        expect(buildAccountQrLoginUrl("bot/1", "http://proxy.local:8080")).toBe(
            "/accounts/bot%2F1/login/qr?proxyUrl=http%3A%2F%2Fproxy.local%3A8080",
        );
    });
});
```

- [ ] **Step 2: Run API wrapper tests to verify failure**

Run:

```bash
npm --prefix ui-next run test -- src/features/accounts/accountOperationsApi.test.ts
```

Expected: fail because `accountOperationsApi` does not exist.

- [ ] **Step 3: Implement API wrapper**

Create `ui-next/src/features/accounts/accountOperationsApi.ts`:

```ts
import { apiRequest } from "../../shared/api/client";

export type RemoveAccountResponse = {
    accountId: string;
};

export function buildAccountQrLoginUrl(accountId: string, proxyUrl?: string): string {
    const params = new URLSearchParams();
    if (proxyUrl) params.set("proxyUrl", proxyUrl);
    const query = params.toString();
    return `/accounts/${encodeURIComponent(accountId)}/login/qr${query ? `?${query}` : ""}`;
}

export const accountOperationsApi = {
    remove: (accountId: string) =>
        apiRequest<RemoveAccountResponse>(`/accounts/${encodeURIComponent(accountId)}`, {
            method: "DELETE",
        }),
};
```

- [ ] **Step 4: Run API wrapper tests to verify pass**

Run:

```bash
npm --prefix ui-next run test -- src/features/accounts/accountOperationsApi.test.ts
```

Expected: pass.

- [ ] **Step 5: Commit Task 2**

```bash
git add ui-next/src/features/accounts/accountOperationsApi.ts ui-next/src/features/accounts/accountOperationsApi.test.ts
git commit -m "feat: add account operations api"
```

## Task 3: Explicit-Start QR Panel

**Files:**

- Create: `ui-next/src/features/accounts/AccountQrPanel.tsx`
- Create: `ui-next/src/features/accounts/AccountQrPanel.test.tsx`

- [ ] **Step 1: Write failing QR panel tests**

Create `ui-next/src/features/accounts/AccountQrPanel.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountQrPanel } from "./AccountQrPanel";

class MockEventSource {
    static instances: MockEventSource[] = [];
    url: string;
    listeners = new Map<string, Array<(event: MessageEvent) => void>>();
    close = vi.fn();

    constructor(url: string) {
        this.url = url;
        MockEventSource.instances.push(this);
    }

    addEventListener(event: string, callback: (event: MessageEvent) => void) {
        const current = this.listeners.get(event) ?? [];
        current.push(callback);
        this.listeners.set(event, current);
    }

    emit(event: string, data: unknown) {
        for (const callback of this.listeners.get(event) ?? []) {
            callback({ data: JSON.stringify(data) } as MessageEvent);
        }
    }
}

afterEach(() => {
    MockEventSource.instances = [];
    vi.unstubAllGlobals();
});

describe("AccountQrPanel", () => {
    it("does not start QR relogin until the operator confirms", async () => {
        vi.stubGlobal("EventSource", MockEventSource);
        const user = userEvent.setup();

        render(<AccountQrPanel accountId="bot1" proxyUrl="http://proxy.local:8080" onDone={vi.fn()} />);

        expect(MockEventSource.instances).toHaveLength(0);

        await user.click(screen.getByRole("button", { name: "Chuẩn bị QR relogin" }));
        expect(MockEventSource.instances).toHaveLength(0);
        expect(screen.getByText(/QR relogin chỉ bắt đầu sau xác nhận/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Bắt đầu QR relogin" }));
        expect(MockEventSource.instances).toHaveLength(1);
        expect(MockEventSource.instances[0].url).toBe(
            "/accounts/bot1/login/qr?proxyUrl=http%3A%2F%2Fproxy.local%3A8080",
        );
    });

    it("renders QR and done events", async () => {
        vi.stubGlobal("EventSource", MockEventSource);
        const onDone = vi.fn();
        const user = userEvent.setup();

        render(<AccountQrPanel accountId="bot1" onDone={onDone} />);

        await user.click(screen.getByRole("button", { name: "Chuẩn bị QR relogin" }));
        await user.click(screen.getByRole("button", { name: "Bắt đầu QR relogin" }));

        MockEventSource.instances[0].emit("qr", { image: "data:image/png;base64,abc" });
        expect(screen.getByRole("img", { name: /QR relogin/i })).toHaveAttribute("src", "data:image/png;base64,abc");

        MockEventSource.instances[0].emit("done", { accountId: "bot1" });
        expect(await screen.findByText("Đăng nhập lại thành công cho bot1.")).toBeInTheDocument();
        expect(onDone).toHaveBeenCalledOnce();
    });
});
```

- [ ] **Step 2: Run QR panel tests to verify failure**

Run:

```bash
npm --prefix ui-next run test -- src/features/accounts/AccountQrPanel.test.tsx
```

Expected: fail because `AccountQrPanel` does not exist.

- [ ] **Step 3: Implement QR panel**

Create `ui-next/src/features/accounts/AccountQrPanel.tsx`:

```tsx
import { useEffect, useRef, useState } from "react";
import { Button, Panel } from "../../shared/ui";
import { buildAccountQrLoginUrl } from "./accountOperationsApi";

type QrPanelState = "idle" | "confirming" | "streaming" | "success" | "error";

type AccountQrPanelProps = {
    accountId: string;
    proxyUrl?: string;
    onDone: () => void;
};

function parseEventData(event: MessageEvent): Record<string, unknown> {
    try {
        const parsed = JSON.parse(String(event.data));
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
    } catch {
        return {};
    }
}

export function AccountQrPanel({ accountId, proxyUrl, onDone }: AccountQrPanelProps) {
    const [state, setState] = useState<QrPanelState>("idle");
    const [message, setMessage] = useState("QR relogin chưa bắt đầu.");
    const [qrImage, setQrImage] = useState<string | undefined>();
    const sourceRef = useRef<EventSource | undefined>();

    useEffect(() => {
        return () => {
            sourceRef.current?.close();
        };
    }, []);

    function startStream() {
        sourceRef.current?.close();
        setState("streaming");
        setMessage("Đang chờ QR từ Zalo...");
        setQrImage(undefined);

        const source = new EventSource(buildAccountQrLoginUrl(accountId, proxyUrl));
        sourceRef.current = source;

        source.addEventListener("qr", (event) => {
            const data = parseEventData(event);
            setQrImage(typeof data.image === "string" ? data.image : undefined);
            setMessage("Quét QR bằng đúng tài khoản cần relogin.");
        });
        source.addEventListener("scanned", () => setMessage("QR đã được quét. Chờ xác nhận trên thiết bị."));
        source.addEventListener("expired", () => {
            setState("error");
            setMessage("QR đã hết hạn. Bấm chuẩn bị để tạo lại.");
            source.close();
        });
        source.addEventListener("declined", () => {
            setState("error");
            setMessage("QR đã bị từ chối trên thiết bị.");
            source.close();
        });
        source.addEventListener("qr_error", (event) => {
            const data = parseEventData(event);
            setState("error");
            setMessage(typeof data.error === "string" ? data.error : "QR relogin thất bại.");
            source.close();
        });
        source.addEventListener("done", () => {
            setState("success");
            setMessage(`Đăng nhập lại thành công cho ${accountId}.`);
            source.close();
            onDone();
        });
    }

    return (
        <Panel title="QR relogin" description="Không tự khởi động QR khi mở tab.">
            <div className="form-stack account-qr-panel">
                <div className={state === "error" ? "validation-danger" : "account-state"}>{message}</div>
                {state === "confirming" ? (
                    <div className="validation-danger">QR relogin chỉ bắt đầu sau xác nhận cho {accountId}.</div>
                ) : null}
                {qrImage ? <img className="account-qr-image" src={qrImage} alt={`QR relogin ${accountId}`} /> : null}
                <div className="button-row">
                    <Button type="button" onClick={() => setState("confirming")}>
                        Chuẩn bị QR relogin
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        disabled={state !== "confirming"}
                        onClick={startStream}
                    >
                        Bắt đầu QR relogin
                    </Button>
                </div>
            </div>
        </Panel>
    );
}
```

- [ ] **Step 4: Run QR panel tests to verify pass**

Run:

```bash
npm --prefix ui-next run test -- src/features/accounts/AccountQrPanel.test.tsx
```

Expected: pass.

- [ ] **Step 5: Commit Task 3**

```bash
git add ui-next/src/features/accounts/AccountQrPanel.tsx ui-next/src/features/accounts/AccountQrPanel.test.tsx
git commit -m "feat: add account qr relogin panel"
```

## Task 4: Accounts Page And Route Wiring

**Files:**

- Create: `ui-next/src/features/accounts/AccountsPage.tsx`
- Create: `ui-next/src/features/accounts/AccountsPage.test.tsx`
- Modify: `ui-next/src/app/App.tsx`
- Modify: `ui-next/src/app/App.test.tsx`

- [ ] **Step 1: Write failing AccountsPage tests**

Create `ui-next/src/features/accounts/AccountsPage.test.tsx`:

```tsx
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountProvider } from "./AccountContext";
import { AccountsPage } from "./AccountsPage";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

const accounts = [
    {
        accountId: "bot1",
        displayName: "Bot One",
        ownId: "111",
        ip: "10.0.0.1",
        proxyUrl: "http://proxy.local:8080",
        active: true,
        hasStoredCredentials: true,
        storedLoginAt: "2026-06-23T01:00:00.000Z",
    },
    {
        accountId: "bot2",
        displayName: "Bot Two",
        ownId: "222",
        active: false,
        hasStoredCredentials: true,
        storedLoginAt: "2026-06-22T01:00:00.000Z",
    },
];

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

function renderPage(fetchMock = vi.fn(async () => ok(accounts))) {
    vi.stubGlobal("fetch", fetchMock);
    render(
        <AccountProvider>
            <AccountsPage />
        </AccountProvider>,
    );
    return fetchMock;
}

describe("AccountsPage", () => {
    it("renders summary, filters, and selected account detail", async () => {
        const user = userEvent.setup();
        renderPage();

        expect(await screen.findByRole("heading", { name: "Tài khoản" })).toBeInTheDocument();
        expect(screen.getByText("2 tổng")).toBeInTheDocument();
        expect(screen.getByText("1 online")).toBeInTheDocument();
        expect(screen.getByText("1 offline")).toBeInTheDocument();
        expect(screen.getByText("2 lưu đăng nhập")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Bot One" })).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Offline/i }));
        expect(screen.queryByRole("button", { name: /Bot One/i })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Bot Two/i })).toBeInTheDocument();
    });

    it("searches accounts and updates selection", async () => {
        const user = userEvent.setup();
        renderPage();

        await screen.findByRole("heading", { name: "Bot One" });
        await user.type(screen.getByLabelText("Tìm tài khoản"), "222");
        await user.click(screen.getByRole("button", { name: /Bot Two/i }));

        expect(screen.getByRole("heading", { name: "Bot Two" })).toBeInTheDocument();
        expect(screen.getAllByText("Offline").length).toBeGreaterThan(0);
    });

    it("requires confirmation before removing an account", async () => {
        const user = userEvent.setup();
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input) === "/accounts/bot1" && init?.method === "DELETE") {
                return ok({ accountId: "bot1" });
            }
            return ok(accounts);
        });
        renderPage(fetchMock);

        await screen.findByRole("heading", { name: "Bot One" });
        await user.click(screen.getByRole("button", { name: "Xóa tài khoản" }));
        expect(fetchMock).not.toHaveBeenCalledWith("/accounts/bot1", expect.objectContaining({ method: "DELETE" }));

        await user.click(screen.getByRole("button", { name: "Xác nhận xóa bot1" }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith("/accounts/bot1", expect.objectContaining({ method: "DELETE" })),
        );
        expect(await screen.findByText("Đã xóa tài khoản bot1.")).toBeInTheDocument();
    });
});
```

- [ ] **Step 2: Update App test for account route**

Modify `ui-next/src/app/App.test.tsx` by adding this test inside the existing `describe("App account shell", ...)`:

```tsx
it("opens the account operations hub instead of the fallback", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ok(accounts)));

    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Tài khoản" }));

    expect(await screen.findByRole("heading", { name: "Tài khoản" })).toBeInTheDocument();
    expect(screen.getByText("Account Operations Hub")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Mở trong UI cũ/i })).not.toBeInTheDocument();
});
```

- [ ] **Step 3: Run page tests to verify failure**

Run:

```bash
npm --prefix ui-next run test -- src/features/accounts/AccountsPage.test.tsx src/app/App.test.tsx
```

Expected: fail because `AccountsPage` is not implemented and `App.tsx` still renders the fallback for `accounts`.

- [ ] **Step 4: Implement AccountsPage and route wiring**

Create `ui-next/src/features/accounts/AccountsPage.tsx`:

```tsx
import { Download, RefreshCcw, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Panel } from "../../shared/ui";
import { useAccountContext } from "./AccountContext";
import { AccountQrPanel } from "./AccountQrPanel";
import { accountOperationsApi } from "./accountOperationsApi";
import {
    accountDisplayName,
    accountStatusLabel,
    buildAccountExportPayload,
    filterAccounts,
    getAccountSummary,
    type AccountFilter,
} from "./accountHubModel";
import type { AccountSummary } from "./accountTypes";

type ActionStatus = "idle" | "loading" | "success" | "error";

const filters: Array<{ id: AccountFilter; label: string }> = [
    { id: "all", label: "Tất cả" },
    { id: "active", label: "Online" },
    { id: "offline", label: "Offline" },
    { id: "stored", label: "Có lưu đăng nhập" },
    { id: "proxied", label: "Có proxy" },
];

function formatTime(value?: string) {
    if (!value) return "Chưa có thời gian";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" }).format(date);
}

function accountTone(account: AccountSummary): "success" | "warning" {
    return account.active ? "success" : "warning";
}

export function AccountsPage() {
    const { accounts, selectedAccount, selectedAccountId, status, error, selectAccount, refreshAccounts } =
        useAccountContext();
    const [filter, setFilter] = useState<AccountFilter>("all");
    const [query, setQuery] = useState("");
    const [pendingRemoveId, setPendingRemoveId] = useState<string | undefined>();
    const [actionStatus, setActionStatus] = useState<ActionStatus>("idle");
    const [actionMessage, setActionMessage] = useState<string | undefined>();

    const summary = useMemo(() => getAccountSummary(accounts), [accounts]);
    const visibleAccounts = useMemo(() => filterAccounts(accounts, { filter, query }), [accounts, filter, query]);

    useEffect(() => {
        setPendingRemoveId(undefined);
        setActionStatus("idle");
        setActionMessage(undefined);
    }, [selectedAccountId]);

    async function handleRefresh() {
        setActionStatus("loading");
        setActionMessage(undefined);
        try {
            await refreshAccounts();
            setActionStatus("success");
            setActionMessage("Đã tải lại danh sách tài khoản.");
        } catch (refreshError) {
            setActionStatus("error");
            setActionMessage(refreshError instanceof Error ? refreshError.message : String(refreshError));
        }
    }

    async function handleRemove(accountId: string) {
        setActionStatus("loading");
        setActionMessage(undefined);
        try {
            await accountOperationsApi.remove(accountId);
            await refreshAccounts();
            setPendingRemoveId(undefined);
            setActionStatus("success");
            setActionMessage(`Đã xóa tài khoản ${accountId}.`);
        } catch (removeError) {
            setActionStatus("error");
            setActionMessage(removeError instanceof Error ? removeError.message : String(removeError));
        }
    }

    function handleExport(account: AccountSummary) {
        const payload = JSON.stringify(buildAccountExportPayload(account), null, 2);
        void navigator.clipboard?.writeText(payload);
        setActionStatus("success");
        setActionMessage(`Đã chuẩn bị snapshot JSON cho ${account.accountId}.`);
    }

    return (
        <div className="accounts-page">
            <header className="campaign-hero accounts-hero">
                <p className="eyebrow">Account Operations Hub</p>
                <h1>Tài khoản</h1>
                <p>Kiểm tra trạng thái tài khoản, chọn account vận hành, và chạy thao tác an toàn.</p>
            </header>

            <section className="account-summary-grid" aria-label="Tổng quan tài khoản">
                <div className="account-stat"><strong>{summary.total}</strong><span>tổng</span></div>
                <div className="account-stat"><strong>{summary.active}</strong><span>online</span></div>
                <div className="account-stat"><strong>{summary.offline}</strong><span>offline</span></div>
                <div className="account-stat"><strong>{summary.storedCredentials}</strong><span>lưu đăng nhập</span></div>
            </section>

            <section className="accounts-layout" aria-label="Quản trị tài khoản">
                <section className="accounts-column accounts-list-column">
                    <Panel title="Danh sách tài khoản" description={`${visibleAccounts.length}/${accounts.length} tài khoản trong bộ lọc.`}>
                        <div className="form-stack">
                            {status === "loading" ? <div className="account-state">Đang tải tài khoản...</div> : null}
                            {status === "error" ? (
                                <div className="validation-danger">Không tải được tài khoản: {error ?? "lỗi không xác định"}</div>
                            ) : null}
                            {status === "success" && accounts.length === 0 ? (
                                <div className="account-state">Chưa có tài khoản. Có thể dùng /ui cũ hoặc QR relogin khi có dữ liệu lưu.</div>
                            ) : null}
                            <label>
                                Tìm tài khoản
                                <input
                                    value={query}
                                    placeholder="Tên, account ID, UID, IP, proxy"
                                    onChange={(event) => setQuery(event.target.value)}
                                />
                            </label>
                            <div className="button-row account-filter-row">
                                {filters.map((item) => (
                                    <Button
                                        key={item.id}
                                        type="button"
                                        className={filter === item.id ? "active" : ""}
                                        aria-pressed={filter === item.id}
                                        onClick={() => setFilter(item.id)}
                                    >
                                        {item.label}
                                    </Button>
                                ))}
                            </div>
                            <div role="list" aria-label="Tài khoản">
                                {visibleAccounts.map((account) => (
                                    <button
                                        key={account.accountId}
                                        type="button"
                                        className={account.accountId === selectedAccountId ? "account-button active" : "account-button"}
                                        onClick={() => selectAccount(account.accountId)}
                                    >
                                        <span className="account-button-main">
                                            <strong>{accountDisplayName(account)}</strong>
                                            <span>{account.accountId} · UID {account.ownId ?? "chưa rõ"}</span>
                                            <span>{account.proxyUrl ? "Có proxy" : "Không proxy"}</span>
                                        </span>
                                        <Badge tone={accountTone(account)}>{accountStatusLabel(account)}</Badge>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </Panel>
                </section>

                <section className="accounts-column accounts-detail-column">
                    <Panel
                        title={selectedAccount ? accountDisplayName(selectedAccount) : "Chưa chọn tài khoản"}
                        description={selectedAccount ? selectedAccount.accountId : "Chọn một tài khoản để xem chi tiết."}
                    >
                        {selectedAccount ? (
                            <div className="account-detail-grid">
                                <span>Trạng thái</span><strong>{accountStatusLabel(selectedAccount)}</strong>
                                <span>UID</span><strong>{selectedAccount.ownId ?? "Chưa có UID"}</strong>
                                <span>IP</span><strong>{selectedAccount.ip ?? "Chưa có IP"}</strong>
                                <span>Proxy</span><strong>{selectedAccount.proxyUrl ?? "Không proxy"}</strong>
                                <span>Login</span><strong>{formatTime(selectedAccount.loginAt)}</strong>
                                <span>Lưu đăng nhập</span><strong>{selectedAccount.hasStoredCredentials ? formatTime(selectedAccount.storedLoginAt) : "Không"}</strong>
                            </div>
                        ) : (
                            <div className="account-state">Chưa có tài khoản đang chọn.</div>
                        )}
                    </Panel>

                    <Panel title="Thao tác an toàn" description="Không thao tác credential nếu chưa có click xác nhận.">
                        <div className="form-stack">
                            {actionMessage ? (
                                <div className={actionStatus === "error" ? "validation-danger" : "validation-success"}>{actionMessage}</div>
                            ) : null}
                            <div className="button-row">
                                <Button type="button" icon={<RefreshCcw size={16} aria-hidden="true" />} onClick={() => void handleRefresh()}>
                                    Tải lại
                                </Button>
                                <Button
                                    type="button"
                                    icon={<Download size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount}
                                    onClick={() => selectedAccount && handleExport(selectedAccount)}
                                >
                                    Export JSON
                                </Button>
                                <Button
                                    type="button"
                                    variant="danger"
                                    icon={<Trash2 size={16} aria-hidden="true" />}
                                    disabled={!selectedAccount || actionStatus === "loading"}
                                    onClick={() => selectedAccount && setPendingRemoveId(selectedAccount.accountId)}
                                >
                                    Xóa tài khoản
                                </Button>
                            </div>
                            {pendingRemoveId ? (
                                <div className="validation-danger account-confirm-panel">
                                    <p>Xóa tài khoản sẽ gỡ runtime session, stored credentials, và snapshot nếu backend tìm thấy.</p>
                                    <Button type="button" variant="danger" onClick={() => void handleRemove(pendingRemoveId)}>
                                        Xác nhận xóa {pendingRemoveId}
                                    </Button>
                                </div>
                            ) : null}
                            <a className="legacy-link" href="/ui">Mở workflow tài khoản trong UI cũ</a>
                        </div>
                    </Panel>

                    {selectedAccount ? (
                        <AccountQrPanel
                            accountId={selectedAccount.accountId}
                            proxyUrl={selectedAccount.proxyUrl}
                            onDone={() => void refreshAccounts()}
                        />
                    ) : null}
                </section>
            </section>
        </div>
    );
}
```

Modify `ui-next/src/app/App.tsx`:

```tsx
import { useState } from "react";
import { AccountProvider } from "../features/accounts/AccountContext";
import { AccountsPage } from "../features/accounts/AccountsPage";
import { CampaignPage } from "../features/campaigns/CampaignPage";
import { MessagesPage } from "../features/messages/MessagesPage";
import type { AppRouteId } from "./routes";
import { AppShell } from "./shell/AppShell";

function renderRoute(activeRoute: AppRouteId) {
    if (activeRoute === "accounts") {
        return <AccountsPage />;
    }

    if (activeRoute === "campaigns") {
        return <CampaignPage />;
    }

    if (activeRoute === "messages") {
        return <MessagesPage />;
    }

    return (
        <section className="placeholder-module">
            <p className="eyebrow">{activeRoute}</p>
            <h1>Module đang được chuẩn bị</h1>
            <p>Module này sẽ được migrate trong plan riêng sau khi Campaign ổn định.</p>
            <a className="legacy-link" href="/ui">
                Mở trong UI cũ
            </a>
        </section>
    );
}

export function App() {
    const [activeRoute, setActiveRoute] = useState<AppRouteId>("campaigns");

    return (
        <AccountProvider>
            <AppShell activeRoute={activeRoute} onRouteChange={setActiveRoute}>{renderRoute(activeRoute)}</AppShell>
        </AccountProvider>
    );
}
```

- [ ] **Step 5: Run page tests to verify pass**

Run:

```bash
npm --prefix ui-next run test -- src/features/accounts/AccountsPage.test.tsx src/app/App.test.tsx
```

Expected: pass.

- [ ] **Step 6: Commit Task 4**

```bash
git add ui-next/src/features/accounts/AccountsPage.tsx ui-next/src/features/accounts/AccountsPage.test.tsx ui-next/src/app/App.tsx ui-next/src/app/App.test.tsx
git commit -m "feat: add ui-next account operations page"
```

## Task 5: Responsive Styles And Frontend Audit

**Files:**

- Modify: `ui-next/src/styles.css`
- Modify: `docs/FRONTEND_AUDIT.md`

- [ ] **Step 1: Add frontend audit addendum**

Add this section near the top of `docs/FRONTEND_AUDIT.md`, after the intro:

```md
## UI Next Account Operations Hub Addendum

Date: 2026-06-23

Requested scope: migrate `/ui-next` `Tài khoản` from fallback route into a safe account operations hub.

Current state:

- `/ui-next` has shared account context in the shell, but the `Tài khoản` top-nav route still falls back to legacy `/ui`.
- Operators can see selected account state globally but cannot inspect, filter, or run account actions inside `/ui-next`.
- QR/relogin and remove-account workflows need explicit safety states before they can move out of legacy UI.

Implementation direction:

- Add a focused React account hub that consumes `AccountProvider`.
- Keep QR/relogin explicit-start only; never start credential flows on render.
- Add confirmation before remove-account actions.
- Preserve `/ui` fallback for any account operation not migrated with tests and browser QA.
```

- [ ] **Step 2: Add scoped CSS**

Add these styles near the existing message styles in `ui-next/src/styles.css`:

```css
.accounts-page {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 16px;
}

.accounts-hero {
    min-width: 0;
}

.account-summary-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
}

.account-stat {
    min-width: 0;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
    padding: 14px;
}

.account-stat strong,
.account-stat span {
    display: block;
    overflow-wrap: anywhere;
}

.account-stat strong {
    font-size: 24px;
}

.account-stat span {
    color: var(--muted);
    font-size: 12px;
}

.accounts-layout {
    display: grid;
    grid-template-columns: minmax(280px, 0.85fr) minmax(0, 1.15fr);
    align-items: start;
    gap: 16px;
}

.accounts-column,
.accounts-column > .ui-panel,
.accounts-column .ui-panel-header > div,
.accounts-column .ui-panel-body,
.accounts-column .form-stack {
    min-width: 0;
}

.account-filter-row {
    flex-wrap: wrap;
}

.account-detail-grid {
    display: grid;
    grid-template-columns: minmax(120px, 0.4fr) minmax(0, 1fr);
    gap: 10px 12px;
}

.account-detail-grid span,
.account-detail-grid strong,
.account-confirm-panel p {
    min-width: 0;
    margin: 0;
    overflow-wrap: anywhere;
}

.account-detail-grid span {
    color: var(--muted);
}

.account-confirm-panel,
.account-qr-panel {
    min-width: 0;
}

.account-qr-image {
    width: min(240px, 100%);
    border: 1px solid var(--border);
    border-radius: 8px;
    background: white;
    padding: 8px;
}
```

Add to the existing `@media (max-width: 760px)` block:

```css
    .account-summary-grid,
    .accounts-layout,
    .account-detail-grid {
        grid-template-columns: 1fr;
    }

    .account-filter-row .ui-button {
        width: 100%;
    }
```

- [ ] **Step 3: Run focused tests**

Run:

```bash
npm --prefix ui-next run test -- src/features/accounts src/app/App.test.tsx
npm --prefix ui-next run typecheck
```

Expected: pass.

- [ ] **Step 4: Commit Task 5**

```bash
git add ui-next/src/styles.css docs/FRONTEND_AUDIT.md
git commit -m "style: polish ui-next account operations hub"
```

## Task 6: Full Verification, Browser QA, And Final Report

**Files:**

- Modify: `docs/FRONTEND_FINAL_REPORT.md`
- Create: `docs/frontend-qa/ui-next-account-operations-desktop-1440.png`
- Create: `docs/frontend-qa/ui-next-account-operations-tablet-768.png`
- Create: `docs/frontend-qa/ui-next-account-operations-mobile-390.png`

- [ ] **Step 1: Run full verification**

Run:

```bash
npm --prefix ui-next run test
npm --prefix ui-next run typecheck
npm --prefix ui-next run build
bun run lint
bun run build
node --experimental-strip-types scripts/check-ui-next-route.ts
```

Expected:

- `ui-next` tests pass.
- `ui-next` typecheck passes.
- `ui-next` build passes.
- lint passes.
- root build passes in the clean worktree.
- `/ui-next` route smoke passes.

If `bun run build` modifies `src/apis.ts` with line-ending-only churn, inspect `git diff -- src/apis.ts` and restore it if the diff has no content changes.

- [ ] **Step 2: Start worktree server for browser QA**

Use a port that does not collide with the main app, for example `3339`:

```powershell
$env:PORT = "3339"
$env:ZCA_DISABLE_SESSION_RESTORE = "1"
Start-Process -FilePath "node" -ArgumentList @("--experimental-strip-types", "src/index.ts") -WorkingDirectory "server" -WindowStyle Hidden
```

Poll these routes:

```powershell
Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3339/ -TimeoutSec 5
Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3339/ui -TimeoutSec 5
Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3339/accounts -TimeoutSec 5
Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3339/ui-next -TimeoutSec 5
```

Expected: all return HTTP 200.

- [ ] **Step 3: Run Playwright visual QA**

Use fixture data or the current non-credentialed account list. Do not trigger QR scan. Open:

```text
http://localhost:3339/ui-next
```

In the browser:

1. Click `Tài khoản`.
2. Confirm `Account Operations Hub` appears.
3. Check list empty or account list state.
4. If fixture accounts exist, select an offline account and open the remove confirmation without confirming a real deletion.
5. Click `Chuẩn bị QR relogin` and confirm no QR stream starts until `Bắt đầu QR relogin`.
6. Capture:
   - `docs/frontend-qa/ui-next-account-operations-desktop-1440.png`
   - `docs/frontend-qa/ui-next-account-operations-tablet-768.png`
   - `docs/frontend-qa/ui-next-account-operations-mobile-390.png`

Verify:

- no console errors
- no horizontal overflow
- no text clipping
- buttons are usable at mobile width
- QR stream is not started on initial render

- [ ] **Step 4: Update final report**

Add a new top section to `docs/FRONTEND_FINAL_REPORT.md`:

```md
Date: 2026-06-23

## UI Next Account Operations Hub

## Request Summary

Migrate `/ui-next` `Tài khoản` from fallback route into a safe account operations hub as the first full-parity track for
the remaining `/ui-next` modules.

## Implementation Summary

- Added account hub model helpers for summary counts, filters, search, display labels, and export payloads.
- Added typed account operation wrappers for remove-account and QR relogin URL construction.
- Added an explicit-start QR relogin panel that never opens an EventSource until the operator confirms.
- Added `AccountsPage` with summary cards, filterable account list, selected account detail, refresh/export/remove
  actions, and legacy fallback.
- Wired the `Tài khoản` top-nav route to the new page instead of the fallback module.

## Files Changed

- `ui-next/src/features/accounts/accountHubModel.ts`
- `ui-next/src/features/accounts/accountHubModel.test.ts`
- `ui-next/src/features/accounts/accountOperationsApi.ts`
- `ui-next/src/features/accounts/accountOperationsApi.test.ts`
- `ui-next/src/features/accounts/AccountQrPanel.tsx`
- `ui-next/src/features/accounts/AccountQrPanel.test.tsx`
- `ui-next/src/features/accounts/AccountsPage.tsx`
- `ui-next/src/features/accounts/AccountsPage.test.tsx`
- `ui-next/src/app/App.tsx`
- `ui-next/src/app/App.test.tsx`
- `ui-next/src/styles.css`
- `docs/FRONTEND_AUDIT.md`
- `docs/FRONTEND_FINAL_REPORT.md`
- `docs/frontend-qa/ui-next-account-operations-desktop-1440.png`
- `docs/frontend-qa/ui-next-account-operations-tablet-768.png`
- `docs/frontend-qa/ui-next-account-operations-mobile-390.png`

## Routes And States Checked

- Worktree server: `http://localhost:3339` with `ZCA_DISABLE_SESSION_RESTORE=1`.
- `GET /`, `GET /ui`, `GET /accounts`, and `GET /ui-next`: 200.
- `/ui-next` -> `Tài khoản` route.
- Account empty/list/detail states.
- Filter/search states.
- Remove confirmation state.
- QR relogin prepared state without automatic stream start.

## Commands Run And Results

- `npm --prefix ui-next run test`: passed.
- `npm --prefix ui-next run typecheck`: passed.
- `npm --prefix ui-next run build`: passed.
- `bun run lint`: passed.
- `bun run build`: passed in the clean worktree.
- `node --experimental-strip-types scripts/check-ui-next-route.ts`: passed.

## Browser QA Status

- Desktop 1440x900: passed.
- Tablet 768x1024: passed.
- Mobile 390x844: passed.
- Console result: 0 errors and 0 warnings.
- Screenshot evidence:
  - `docs/frontend-qa/ui-next-account-operations-desktop-1440.png`
  - `docs/frontend-qa/ui-next-account-operations-tablet-768.png`
  - `docs/frontend-qa/ui-next-account-operations-mobile-390.png`

## Known Limitations

- Credentialed QR scan and real Zalo login completion were not exercised.
- The legacy `/ui` account workflow remains available for account actions not covered by this hub.
- `AI`, `Sự kiện`, and `API/Công cụ` remain separate full-parity tracks.
```

- [ ] **Step 5: Commit Task 6**

```bash
git add docs/FRONTEND_FINAL_REPORT.md docs/frontend-qa/ui-next-account-operations-desktop-1440.png docs/frontend-qa/ui-next-account-operations-tablet-768.png docs/frontend-qa/ui-next-account-operations-mobile-390.png
git commit -m "docs: record ui-next account operations qa"
```

## Task 7: Final Branch Review

**Files:** none expected.

- [ ] **Step 1: Check worktree status**

Run:

```bash
git status --short
```

Expected: clean.

- [ ] **Step 2: Check recent commits**

Run:

```bash
git log --oneline --decorate -8
```

Expected: commits for model helpers, API wrapper, QR panel, page, styling, and QA docs.

- [ ] **Step 3: Check whitespace**

Run:

```bash
$base = git merge-base HEAD main
$range = "${base}..HEAD"
git diff --check $range
```

Expected: no output.

- [ ] **Step 4: Finish branch**

Use `superpowers:finishing-a-development-branch` and present the standard merge/push/keep/discard options after fresh
verification evidence is available.
