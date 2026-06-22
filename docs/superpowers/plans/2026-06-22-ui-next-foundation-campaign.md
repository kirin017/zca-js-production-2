# UI Next Foundation And Campaign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first releasable `/ui-next` increment: React/Vite/TypeScript foundation, Hono static serving, shared API/UI primitives, and a goal-first Campaign workbench.

**Architecture:** Add a separate `ui-next/` SPA while preserving legacy `/ui`. The new UI calls existing Hono routes through a typed fetch client and mounts at `/ui-next`; `Chiến dịch` is the first migrated module with goal cards and split workbenches.

**Tech Stack:** React 19.2.7, React DOM 19.2.7, Vite 8.0.16, TypeScript 6.0.3, Vitest 4.1.9, Testing Library, Hono `serveStatic`, existing Phase 1 APIs.

---

## Scope Check

The approved spec covers full parity for several independent modules. This implementation plan covers the first
working sub-project only:

- `/ui-next` foundation and static serving.
- Shared API client and reusable UI primitives.
- Campaign module shell with five approved goals.
- First-pass Campaign workbenches wired to existing APIs.
- Browser and command verification for this increment.

Separate plans should migrate `Tin nhắn`, `Tài khoản`, `Sự kiện`, and `AI/API/Công cụ` after this foundation is stable.

## File Structure

Create or modify these files:

- Create `ui-next/package.json`: independent frontend package scripts and dependencies.
- Create `ui-next/index.html`: Vite HTML entry.
- Create `ui-next/vite.config.ts`: Vite base path `/ui-next/`, dev proxy, Vitest config.
- Create `ui-next/tsconfig.json`: strict frontend TypeScript config.
- Create `ui-next/tsconfig.node.json`: TypeScript config for Vite config.
- Create `ui-next/src/main.tsx`: React entrypoint.
- Create `ui-next/src/styles.css`: design tokens, shell layout, responsive rules.
- Create `ui-next/src/vite-env.d.ts`: Vite type references.
- Create `ui-next/src/test/setup.ts`: test environment setup.
- Create `ui-next/src/app/App.tsx`: app composition.
- Create `ui-next/src/app/routes.ts`: nav route definitions.
- Create `ui-next/src/app/shell/AppShell.tsx`: account rail + top nav + content shell.
- Create `ui-next/src/shared/api/client.ts`: fetch wrapper and `ApiError`.
- Create `ui-next/src/shared/api/client.test.ts`: API client tests.
- Create `ui-next/src/shared/ui/Button.tsx`: button primitive.
- Create `ui-next/src/shared/ui/Badge.tsx`: status badge primitive.
- Create `ui-next/src/shared/ui/StatusStrip.tsx`: global status strip primitive.
- Create `ui-next/src/shared/ui/Panel.tsx`: card/panel primitive.
- Create `ui-next/src/shared/ui/Table.tsx`: table wrapper primitive.
- Create `ui-next/src/shared/ui/index.ts`: UI primitive exports.
- Create `ui-next/src/features/campaigns/campaignTypes.ts`: campaign data contracts.
- Create `ui-next/src/features/campaigns/campaignApi.ts`: Phase 1 API service.
- Create `ui-next/src/features/campaigns/campaignApi.test.ts`: campaign API tests.
- Create `ui-next/src/features/campaigns/CampaignPage.tsx`: goal-first campaign module.
- Create `ui-next/src/features/campaigns/CampaignPage.test.tsx`: goal card behavior tests.
- Create `ui-next/src/features/campaigns/GoalCards.tsx`: approved goal-card grid.
- Create `ui-next/src/features/campaigns/workbenches/SourceGroupsWorkbench.tsx`: source group workbench.
- Create `ui-next/src/features/campaigns/workbenches/InviteWorkbench.tsx`: member-pull workbench.
- Create `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`: workbook posting workbench.
- Create `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`: direct-message workbench.
- Create `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`: queue/error workbench.
- Create `ui-next/src/features/campaigns/workbenches/workbenchUtils.ts`: shared filtering and validation helpers.
- Create `ui-next/src/features/campaigns/workbenches/workbenchUtils.test.ts`: helper tests.
- Modify `server/src/app.ts`: serve built Vite assets at `/ui-next`.
- Create `scripts/check-ui-next-route.ts`: route smoke check for `/ui-next`.
- Modify `.gitignore`: ignore `ui-next/dist`, `ui-next/node_modules`, and coverage output.
- Modify `eslint.config.js`: include TSX and browser globals for `ui-next`.
- Modify `docs/FRONTEND_AUDIT.md`: add current redesign audit section.
- Modify `docs/FRONTEND_FINAL_REPORT.md`: add implementation/QA results section after implementation.

## Task 1: Scaffold `ui-next`

**Files:**

- Create: `ui-next/package.json`
- Create: `ui-next/index.html`
- Create: `ui-next/vite.config.ts`
- Create: `ui-next/tsconfig.json`
- Create: `ui-next/tsconfig.node.json`
- Create: `ui-next/src/main.tsx`
- Create: `ui-next/src/app/App.tsx`
- Create: `ui-next/src/vite-env.d.ts`
- Create: `ui-next/src/test/setup.ts`
- Create: `ui-next/src/styles.css`
- Modify: `.gitignore`
- Modify: `eslint.config.js`

- [ ] **Step 1: Create the frontend package**

Create `ui-next/package.json`:

```json
{
    "name": "zca-js-ui-next",
    "version": "0.1.0",
    "private": true,
    "type": "module",
    "scripts": {
        "dev": "vite --host 127.0.0.1 --port 5174",
        "build": "tsc -b && vite build",
        "preview": "vite preview --host 127.0.0.1 --port 4174",
        "test": "vitest run",
        "test:watch": "vitest",
        "typecheck": "tsc -b"
    },
    "dependencies": {
        "lucide-react": "^1.21.0",
        "react": "^19.2.7",
        "react-dom": "^19.2.7"
    },
    "devDependencies": {
        "@testing-library/jest-dom": "^6.9.1",
        "@testing-library/react": "^16.3.2",
        "@types/react": "^19.2.17",
        "@types/react-dom": "^19.2.3",
        "@vitejs/plugin-react": "^6.0.2",
        "jsdom": "^29.1.1",
        "typescript": "^6.0.3",
        "vite": "^8.0.16",
        "vitest": "^4.1.9"
    }
}
```

- [ ] **Step 2: Add Vite and TypeScript config**

Create `ui-next/vite.config.ts`:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    base: "/ui-next/",
    plugins: [react()],
    server: {
        proxy: {
            "/accounts": "http://localhost:3324",
            "/messages": "http://localhost:3324",
            "/phase1": "http://localhost:3324",
            "/payos": "http://localhost:3324",
            "/api": "http://localhost:3324",
            "/ui/chat": "http://localhost:3324",
            "/ui/llm": "http://localhost:3324",
            "/ui/mcp": "http://localhost:3324",
            "/method-status": "http://localhost:3324"
        }
    },
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: "./src/test/setup.ts"
    }
});
```

Create `ui-next/tsconfig.json`:

```json
{
    "compilerOptions": {
        "target": "ES2022",
        "useDefineForClassFields": true,
        "lib": ["DOM", "DOM.Iterable", "ES2022"],
        "allowJs": false,
        "skipLibCheck": true,
        "esModuleInterop": true,
        "allowSyntheticDefaultImports": true,
        "strict": true,
        "forceConsistentCasingInFileNames": true,
        "module": "ESNext",
        "moduleResolution": "Bundler",
        "resolveJsonModule": true,
        "isolatedModules": true,
        "noEmit": true,
        "jsx": "react-jsx",
        "types": ["vitest/globals"]
    },
    "include": ["src"],
    "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create `ui-next/tsconfig.node.json`:

```json
{
    "compilerOptions": {
        "composite": true,
        "skipLibCheck": true,
        "module": "ESNext",
        "moduleResolution": "Bundler",
        "allowSyntheticDefaultImports": true,
        "strict": true
    },
    "include": ["vite.config.ts"]
}
```

- [ ] **Step 3: Add the minimal React entry**

Create `ui-next/index.html`:

```html
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ZCA UI Next</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `ui-next/src/main.tsx`:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import "./styles.css";

const root = document.getElementById("root");

if (!root) {
    throw new Error("Missing #root element");
}

createRoot(root).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
```

Create `ui-next/src/app/App.tsx`:

```tsx
export function App() {
    return (
        <main className="app-shell-placeholder">
            <section>
                <p className="eyebrow">UI Next</p>
                <h1>ZCA Operations Console</h1>
                <p>React shell is ready. Campaign workbench will mount here.</p>
            </section>
        </main>
    );
}
```

Create `ui-next/src/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />
```

Create `ui-next/src/test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

Create `ui-next/src/styles.css`:

```css
:root {
    color-scheme: dark;
    --bg: #070b12;
    --surface: #111827;
    --surface-2: #162033;
    --border: #253247;
    --text: #f8fafc;
    --muted: #94a3b8;
    --primary: #38bdf8;
    --accent: #2dd4bf;
    --warning: #f59e0b;
    --danger: #fb7185;
    font-family: Inter, "Segoe UI", system-ui, sans-serif;
}

* {
    box-sizing: border-box;
}

body {
    margin: 0;
    min-width: 320px;
    min-height: 100vh;
    background: var(--bg);
    color: var(--text);
}

button,
input,
select,
textarea {
    font: inherit;
}

.app-shell-placeholder {
    display: grid;
    min-height: 100vh;
    place-items: center;
    padding: 24px;
}

.app-shell-placeholder section {
    width: min(720px, 100%);
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
    padding: 24px;
}

.eyebrow {
    margin: 0 0 8px;
    color: var(--accent);
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
}
```

- [ ] **Step 4: Install frontend dependencies**

Run:

```powershell
npm --prefix ui-next install
```

Expected: `ui-next/package-lock.json` is created and npm exits with code `0`.

- [ ] **Step 5: Update lint and ignore configuration**

Append these entries to `.gitignore` if they are not present:

```gitignore
ui-next/node_modules/
ui-next/dist/
ui-next/coverage/
```

Modify `eslint.config.js` so the first file block includes TSX/JSX and `ui-next` gets browser globals:

```ts
{
    files: ["**/*.{js,ts,jsx,tsx}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: { globals: globals.node },
},
{
    files: ["ui-next/**/*.{ts,tsx}"],
    languageOptions: { globals: { ...globals.browser, ...globals.es2022 } },
},
```

Keep the existing TypeScript ESLint config and global ignores. Add `ui-next/dist/**` and `ui-next/coverage/**` to
`globalIgnores`.

- [ ] **Step 6: Verify the scaffold**

Run:

```powershell
npm --prefix ui-next run typecheck
npm --prefix ui-next run build
```

Expected: both commands pass and `ui-next/dist/index.html` exists.

- [ ] **Step 7: Commit**

Run:

```powershell
git add .gitignore eslint.config.js ui-next
git commit -m "feat: scaffold ui-next app"
```

## Task 2: Shared API Client

**Files:**

- Create: `ui-next/src/shared/api/client.ts`
- Create: `ui-next/src/shared/api/client.test.ts`

- [ ] **Step 1: Write API client tests**

Create `ui-next/src/shared/api/client.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "./client";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("apiRequest", () => {
    it("returns data for ok responses", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ ok: true, data: { count: 3 } }))));

        await expect(apiRequest<{ count: number }>("/phase1/dashboard")).resolves.toEqual({ count: 3 });
    });

    it("throws ApiError for API error responses", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => new Response(JSON.stringify({ ok: false, error: "accountId required" }), { status: 400 })),
        );

        await expect(apiRequest("/ui/mcp/tools")).rejects.toMatchObject({
            name: "ApiError",
            message: "accountId required",
            status: 400,
        });
    });

    it("throws ApiError for invalid JSON", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => new Response("not-json", { status: 502 })));

        await expect(apiRequest("/broken")).rejects.toBeInstanceOf(ApiError);
    });
});
```

- [ ] **Step 2: Run tests and confirm failure**

Run:

```powershell
npm --prefix ui-next run test -- src/shared/api/client.test.ts
```

Expected: FAIL because `./client` does not exist.

- [ ] **Step 3: Implement the client**

Create `ui-next/src/shared/api/client.ts`:

```ts
export type ApiEnvelope<T> = { ok: true; data: T } | { ok: false; error: string; data?: unknown };

export type ApiRequestOptions = {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    signal?: AbortSignal;
    headers?: Record<string, string>;
};

export class ApiError extends Error {
    status: number;
    data: unknown;

    constructor(message: string, status: number, data?: unknown) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = {
        Accept: "application/json",
        ...options.headers,
    };

    let body: BodyInit | undefined;
    if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(options.body);
    }

    const response = await fetch(path, {
        method: options.method ?? (body ? "POST" : "GET"),
        headers,
        body,
        signal: options.signal,
    });

    let json: ApiEnvelope<T>;
    try {
        json = (await response.json()) as ApiEnvelope<T>;
    } catch {
        throw new ApiError(`Invalid JSON response from ${path}`, response.status);
    }

    if (!response.ok || !json.ok) {
        const error = json.ok ? response.statusText || "Request failed" : json.error;
        throw new ApiError(error, response.status, json.ok ? undefined : json.data);
    }

    return json.data;
}
```

- [ ] **Step 4: Verify tests pass**

Run:

```powershell
npm --prefix ui-next run test -- src/shared/api/client.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```powershell
git add ui-next/src/shared/api
git commit -m "feat: add ui-next api client"
```

## Task 3: Hono `/ui-next` Static Serving

**Files:**

- Modify: `server/src/app.ts`
- Create: `scripts/check-ui-next-route.ts`

- [ ] **Step 1: Write the route smoke check**

Create `scripts/check-ui-next-route.ts`:

```ts
import app from "../server/src/app.ts";

async function expectStatus(path: string, status: number) {
    const response = await app.fetch(new Request(`http://localhost${path}`));
    if (response.status !== status) {
        throw new Error(`${path} returned ${response.status}, expected ${status}`);
    }
    return response;
}

const root = await expectStatus("/ui-next", 200);
const rootText = await root.text();
if (!rootText.includes("<title>ZCA UI Next</title>")) {
    throw new Error("/ui-next did not return the Vite index.html");
}

const nested = await expectStatus("/ui-next/campaigns", 200);
const nestedText = await nested.text();
if (!nestedText.includes("<title>ZCA UI Next</title>")) {
    throw new Error("/ui-next/campaigns did not return the SPA fallback");
}

console.log("ui-next route smoke passed");
```

- [ ] **Step 2: Run the route check and confirm failure**

Build the frontend first so `ui-next/dist/index.html` exists:

```powershell
npm --prefix ui-next run build
node --experimental-strip-types scripts/check-ui-next-route.ts
```

Expected: FAIL because `/ui-next` is not mounted yet.

- [ ] **Step 3: Add Hono static serving**

Modify the imports in `server/src/app.ts`:

```ts
import { serveStatic } from "@hono/node-server/serve-static";
```

Add this route block before the existing `app.get("/openapi.json", (c) => c.json(openApiSpec));` line:

```ts
const uiNextIndex = serveStatic({ root: "ui-next/dist", path: "index.html" });
const uiNextAssets = serveStatic({
    root: "ui-next/dist",
    rewriteRequestPath: (path) => path.replace(/^\/ui-next\/?/, "") || "index.html",
});

app.use("/ui-next/assets/*", uiNextAssets);
app.get("/ui-next", uiNextIndex);
app.get("/ui-next/*", async (c, next) => {
    if (c.req.path.startsWith("/ui-next/assets/")) {
        await next();
        return;
    }
    return uiNextIndex(c, next);
});
```

Also update the root JSON response so it advertises the new route:

```ts
uiNext: "/ui-next",
```

- [ ] **Step 4: Verify the route check passes**

Run:

```powershell
npm --prefix ui-next run build
node --experimental-strip-types scripts/check-ui-next-route.ts
node --experimental-strip-types --check server/src/app.ts
```

Expected: route smoke prints `ui-next route smoke passed`; syntax check passes.

- [ ] **Step 5: Commit**

Run:

```powershell
git add server/src/app.ts scripts/check-ui-next-route.ts
git commit -m "feat: serve ui-next from hono"
```

## Task 4: Shared UI Primitives And Shell

**Files:**

- Create: `ui-next/src/app/routes.ts`
- Create: `ui-next/src/app/shell/AppShell.tsx`
- Modify: `ui-next/src/app/App.tsx`
- Create: `ui-next/src/shared/ui/Button.tsx`
- Create: `ui-next/src/shared/ui/Badge.tsx`
- Create: `ui-next/src/shared/ui/Panel.tsx`
- Create: `ui-next/src/shared/ui/StatusStrip.tsx`
- Create: `ui-next/src/shared/ui/Table.tsx`
- Create: `ui-next/src/shared/ui/index.ts`
- Modify: `ui-next/src/styles.css`

- [ ] **Step 1: Add route definitions**

Create `ui-next/src/app/routes.ts`:

```ts
export type AppRouteId = "accounts" | "ai" | "messages" | "campaigns" | "events" | "tools";

export type AppRoute = {
    id: AppRouteId;
    label: string;
    description: string;
};

export const APP_ROUTES: AppRoute[] = [
    { id: "accounts", label: "Tài khoản", description: "Health, QR relogin, proxy, bot, exports" },
    { id: "ai", label: "AI", description: "Provider config, chat, tool calls" },
    { id: "messages", label: "Tin nhắn", description: "Inbox, sync, SLA, reply suggestions" },
    { id: "campaigns", label: "Chiến dịch", description: "Nguồn nhóm, kéo thành viên, đăng bài, hàng đợi" },
    { id: "events", label: "Sự kiện", description: "Listener, filters, raw payloads" },
    { id: "tools", label: "API/Công cụ", description: "API tester, MCP, history, datasets" },
];
```

- [ ] **Step 2: Add UI primitives**

Create `ui-next/src/shared/ui/Button.tsx`:

```tsx
import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    icon?: ReactNode;
};

export function Button({ variant = "secondary", icon, children, className = "", ...props }: ButtonProps) {
    return (
        <button className={`ui-button ui-button-${variant} ${className}`.trim()} {...props}>
            {icon ? <span className="ui-button-icon">{icon}</span> : null}
            <span>{children}</span>
        </button>
    );
}
```

Create `ui-next/src/shared/ui/Badge.tsx`:

```tsx
import type { ReactNode } from "react";

type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
    return <span className={`ui-badge ui-badge-${tone}`}>{children}</span>;
}
```

Create `ui-next/src/shared/ui/Panel.tsx`:

```tsx
import type { ReactNode } from "react";

export function Panel({ title, description, actions, children }: {
    title?: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="ui-panel">
            {(title || description || actions) ? (
                <header className="ui-panel-header">
                    <div>
                        {title ? <h2>{title}</h2> : null}
                        {description ? <p>{description}</p> : null}
                    </div>
                    {actions ? <div className="ui-panel-actions">{actions}</div> : null}
                </header>
            ) : null}
            <div className="ui-panel-body">{children}</div>
        </section>
    );
}
```

Create `ui-next/src/shared/ui/StatusStrip.tsx`:

```tsx
import { AlertCircle, CheckCircle2 } from "lucide-react";

type StatusStripProps = {
    tone?: "idle" | "success" | "warning" | "danger";
    message: string;
};

export function StatusStrip({ tone = "idle", message }: StatusStripProps) {
    const Icon = tone === "success" ? CheckCircle2 : AlertCircle;
    return (
        <div className={`status-strip status-strip-${tone}`} role="status">
            <Icon size={16} aria-hidden="true" />
            <span>{message}</span>
        </div>
    );
}
```

Create `ui-next/src/shared/ui/Table.tsx`:

```tsx
import type { ReactNode } from "react";

export function TableWrap({ children }: { children: ReactNode }) {
    return <div className="table-wrap">{children}</div>;
}
```

Create `ui-next/src/shared/ui/index.ts`:

```ts
export { Badge } from "./Badge";
export { Button } from "./Button";
export { Panel } from "./Panel";
export { StatusStrip } from "./StatusStrip";
export { TableWrap } from "./Table";
```

- [ ] **Step 3: Add the shell**

Create `ui-next/src/app/shell/AppShell.tsx`:

```tsx
import type { ReactNode } from "react";
import { Activity, Settings } from "lucide-react";
import { APP_ROUTES, type AppRouteId } from "../routes";
import { StatusStrip } from "../../shared/ui";

type AppShellProps = {
    activeRoute: AppRouteId;
    onRouteChange: (route: AppRouteId) => void;
    children: ReactNode;
};

export function AppShell({ activeRoute, onRouteChange, children }: AppShellProps) {
    return (
        <div className="app-shell">
            <aside className="account-rail" aria-label="Tài khoản">
                <div className="brand-block">
                    <div className="brand-mark">Z</div>
                    <div>
                        <strong>Bảng điều khiển ZCA</strong>
                        <span>UI Next</span>
                    </div>
                </div>
                <div className="account-rail-card">
                    <span className="rail-label">Tài khoản đang chọn</span>
                    <strong>Chưa chọn</strong>
                    <span className="rail-muted">Đăng nhập hoặc chọn tài khoản để chạy thao tác.</span>
                </div>
                <button className="rail-action" type="button">
                    <Settings size={16} aria-hidden="true" />
                    Proxy & thiết lập
                </button>
            </aside>
            <div className="app-main">
                <header className="topbar">
                    <nav className="topnav" aria-label="Điều hướng chính">
                        {APP_ROUTES.map((route) => (
                            <button
                                key={route.id}
                                type="button"
                                className={route.id === activeRoute ? "topnav-item active" : "topnav-item"}
                                onClick={() => onRouteChange(route.id)}
                                title={route.description}
                            >
                                {route.label}
                            </button>
                        ))}
                    </nav>
                    <div className="runtime-pill">
                        <Activity size={16} aria-hidden="true" />
                        Online
                    </div>
                </header>
                <StatusStrip tone="idle" message="UI Next đang chạy song song với /ui cũ." />
                <main className="module-area">{children}</main>
            </div>
        </div>
    );
}
```

Modify `ui-next/src/app/App.tsx`:

```tsx
import { useState } from "react";
import { AppShell } from "./shell/AppShell";
import type { AppRouteId } from "./routes";

export function App() {
    const [activeRoute, setActiveRoute] = useState<AppRouteId>("campaigns");

    return (
        <AppShell activeRoute={activeRoute} onRouteChange={setActiveRoute}>
            <section className="placeholder-module">
                <p className="eyebrow">{activeRoute}</p>
                <h1>Module đang được chuẩn bị</h1>
                <p>Chiến dịch sẽ được thay bằng goal-first workbench trong các task tiếp theo.</p>
            </section>
        </AppShell>
    );
}
```

- [ ] **Step 4: Replace scaffold CSS with shell CSS**

Append these rules to `ui-next/src/styles.css` and remove `.app-shell-placeholder` rules:

```css
.app-shell {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    min-height: 100vh;
}

.account-rail {
    display: flex;
    flex-direction: column;
    gap: 16px;
    border-right: 1px solid var(--border);
    background: #0b1019;
    padding: 16px;
}

.brand-block {
    display: flex;
    align-items: center;
    gap: 12px;
}

.brand-mark {
    display: grid;
    width: 38px;
    height: 38px;
    place-items: center;
    border-radius: 8px;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    color: white;
    font-weight: 800;
}

.brand-block span,
.rail-muted,
.rail-label {
    display: block;
    color: var(--muted);
    font-size: 12px;
}

.account-rail-card,
.placeholder-module,
.ui-panel {
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
}

.account-rail-card,
.placeholder-module {
    padding: 16px;
}

.rail-action,
.topnav-item,
.ui-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 38px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
    color: var(--text);
    cursor: pointer;
}

.rail-action:hover,
.topnav-item:hover,
.ui-button:hover {
    border-color: var(--primary);
}

.app-main {
    display: flex;
    min-width: 0;
    flex-direction: column;
}

.topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    border-bottom: 1px solid var(--border);
    padding: 12px 16px;
}

.topnav {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.topnav-item {
    padding: 0 14px;
}

.topnav-item.active {
    border-color: var(--primary);
    background: rgba(56, 189, 248, 0.16);
}

.runtime-pill,
.status-strip,
.ui-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 1px solid var(--border);
    border-radius: 999px;
    padding: 7px 12px;
}

.status-strip {
    margin: 12px 16px 0;
    border-radius: 8px;
}

.module-area {
    min-height: 0;
    flex: 1;
    overflow: auto;
    padding: 16px;
}

.ui-panel-header {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    border-bottom: 1px solid var(--border);
    padding: 14px 16px;
}

.ui-panel-header h2 {
    margin: 0;
    font-size: 16px;
}

.ui-panel-header p {
    margin: 4px 0 0;
    color: var(--muted);
    font-size: 13px;
}

.ui-panel-body {
    padding: 16px;
}

.table-wrap {
    overflow-x: auto;
}

.ui-button-primary {
    border-color: var(--primary);
    background: var(--primary);
    color: #04111d;
    font-weight: 700;
}

.ui-button-danger {
    border-color: rgba(251, 113, 133, 0.5);
    color: var(--danger);
}

.ui-button-ghost {
    background: transparent;
}

.ui-badge-success {
    border-color: rgba(45, 212, 191, 0.5);
    color: var(--accent);
}

.ui-badge-warning {
    border-color: rgba(245, 158, 11, 0.5);
    color: var(--warning);
}

.ui-badge-danger {
    border-color: rgba(251, 113, 133, 0.5);
    color: var(--danger);
}

@media (max-width: 860px) {
    .app-shell {
        grid-template-columns: 1fr;
    }

    .account-rail {
        border-right: 0;
        border-bottom: 1px solid var(--border);
    }

    .topbar {
        align-items: stretch;
        flex-direction: column;
    }
}
```

- [ ] **Step 5: Verify shell**

Run:

```powershell
npm --prefix ui-next run typecheck
npm --prefix ui-next run build
```

Expected: both commands pass.

- [ ] **Step 6: Commit**

Run:

```powershell
git add ui-next/src
git commit -m "feat: add ui-next app shell"
```

## Task 5: Campaign API Service

**Files:**

- Create: `ui-next/src/features/campaigns/campaignTypes.ts`
- Create: `ui-next/src/features/campaigns/campaignApi.ts`
- Create: `ui-next/src/features/campaigns/campaignApi.test.ts`

- [ ] **Step 1: Write campaign API tests**

Create `ui-next/src/features/campaigns/campaignApi.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { campaignApi } from "./campaignApi";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("campaignApi", () => {
    it("loads dashboard data", async () => {
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, data: { accounts: [] } })));
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.dashboard()).resolves.toEqual({ accounts: [] });
        expect(fetchMock).toHaveBeenCalledWith("/phase1/dashboard", expect.objectContaining({ method: "GET" }));
    });

    it("creates a source group through existing route", async () => {
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({
            ok: true,
            data: { group: { source_group_id: "src1" }, groups: [] }
        })));
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.createSourceGroup({ source_group_id: "src1", source_group_link: "https://zalo.me/g/abc" });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-source-groups",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ source_group_id: "src1", source_group_link: "https://zalo.me/g/abc" }),
            }),
        );
    });
});
```

- [ ] **Step 2: Run tests and confirm failure**

Run:

```powershell
npm --prefix ui-next run test -- src/features/campaigns/campaignApi.test.ts
```

Expected: FAIL because `campaignApi` does not exist.

- [ ] **Step 3: Add campaign types**

Create `ui-next/src/features/campaigns/campaignTypes.ts`:

```ts
export type CampaignGoalId = "source-groups" | "invites" | "post" | "messages" | "queue";

export type Phase1Dashboard = {
    accounts?: unknown[];
    action_queue?: unknown[];
    queue?: unknown[];
    notifications?: unknown[];
    [key: string]: unknown;
};

export type InviteSourceGroup = {
    source_group_id: string;
    source_group_link?: string;
    source_group_name?: string;
    canonical_cluster?: string;
    priority?: string;
    status?: "active" | "needs_review" | "paused" | "rejected";
    matched_target_group_id?: string;
    source_account?: string;
    owner_account?: string;
    member_count?: number;
    conversion_score?: number;
    matched_keywords?: string[];
};

export type InviteTargetGroup = {
    target_group_id: string;
    target_group_name?: string;
    target_link?: string;
    canonical_cluster?: string;
    is_link_enabled?: boolean;
};

export type InviteCandidate = {
    candidate_id: string;
    source_group_id?: string;
    target_group_id?: string;
    recipient_uid?: string;
    recipient_name?: string;
    recipient_gender?: string;
    sending_account_id?: string;
    approval_status?: string;
    message_text?: string;
    risk_flags?: string[];
};

export type ActionQueueItem = {
    action_id: string;
    type: string;
    status: "queued" | "approved" | "running" | "success" | "failed" | "blocked" | "skipped";
    account_id?: string;
    campaign_id?: string;
    target_id?: string;
    error?: string;
    result?: unknown;
};
```

- [ ] **Step 4: Implement campaign API**

Create `ui-next/src/features/campaigns/campaignApi.ts`:

```ts
import { apiRequest } from "../../shared/api/client";
import type {
    ActionQueueItem,
    InviteCandidate,
    InviteSourceGroup,
    InviteTargetGroup,
    Phase1Dashboard,
} from "./campaignTypes";

export const campaignApi = {
    dashboard: () => apiRequest<Phase1Dashboard>("/phase1/dashboard"),

    sourceGroups: () => apiRequest<InviteSourceGroup[]>("/phase1/invite-source-groups"),

    targetGroups: () => apiRequest<InviteTargetGroup[]>("/phase1/invite-target-groups"),

    createSourceGroup: (body: Partial<InviteSourceGroup>) =>
        apiRequest<{ group: InviteSourceGroup; groups: InviteSourceGroup[] }>("/phase1/invite-source-groups", {
            method: "POST",
            body,
        }),

    updateSourceGroup: (sourceGroupId: string, body: Partial<InviteSourceGroup>) =>
        apiRequest<{ group: InviteSourceGroup; groups: InviteSourceGroup[] }>(
            `/phase1/invite-source-groups/${encodeURIComponent(sourceGroupId)}`,
            { method: "PATCH", body },
        ),

    deleteSourceGroup: (sourceGroupId: string) =>
        apiRequest<{ deleted: true; source_group_id: string; groups: InviteSourceGroup[] }>(
            `/phase1/invite-source-groups/${encodeURIComponent(sourceGroupId)}`,
            { method: "DELETE" },
        ),

    inviteCandidates: (query: URLSearchParams = new URLSearchParams()) =>
        apiRequest<InviteCandidate[]>(`/phase1/invite-candidates${query.size ? `?${query.toString()}` : ""}`),

    generateInviteCandidates: (body: Record<string, unknown>) =>
        apiRequest<Record<string, unknown>>("/phase1/invite-candidates/generate", { method: "POST", body }),

    approveInviteCandidate: (candidateId: string, body: Record<string, unknown>) =>
        apiRequest<Record<string, unknown>>(`/phase1/invite-candidates/${encodeURIComponent(candidateId)}/approve`, {
            method: "POST",
            body,
        }),

    skipInviteCandidate: (candidateId: string, reason: string) =>
        apiRequest<Record<string, unknown>>(`/phase1/invite-candidates/${encodeURIComponent(candidateId)}/skip`, {
            method: "POST",
            body: { reason },
        }),

    enqueueApprovedInvites: (body: Record<string, unknown>) =>
        apiRequest<Record<string, unknown>>("/phase1/invite-candidates/enqueue-approved", { method: "POST", body }),

    actionQueue: () => apiRequest<ActionQueueItem[]>("/phase1/action-queue"),

    runNextAction: (accountId: string) =>
        apiRequest<Record<string, unknown>>("/phase1/action-queue/run-next", { method: "POST", body: { account_id: accountId } }),

    templateWorkbookPlan: (body: Record<string, unknown>) =>
        apiRequest<Record<string, unknown>>("/phase1/template-workbook/plan", { method: "POST", body }),
};
```

- [ ] **Step 5: Verify tests pass**

Run:

```powershell
npm --prefix ui-next run test -- src/features/campaigns/campaignApi.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit**

Run:

```powershell
git add ui-next/src/features/campaigns
git commit -m "feat: add campaign api client"
```

## Task 6: Campaign Goal Cards

**Files:**

- Create: `ui-next/src/features/campaigns/GoalCards.tsx`
- Create: `ui-next/src/features/campaigns/CampaignPage.tsx`
- Create: `ui-next/src/features/campaigns/CampaignPage.test.tsx`
- Modify: `ui-next/src/app/App.tsx`
- Modify: `ui-next/src/styles.css`

- [ ] **Step 1: Write goal card tests**

Create `ui-next/src/features/campaigns/CampaignPage.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CampaignPage } from "./CampaignPage";

describe("CampaignPage", () => {
    it("renders the approved campaign goals in order", () => {
        render(<CampaignPage />);
        const cards = screen.getAllByRole("button", { name: /Nguồn nhóm|Kéo thành viên|Đăng bài|Nhắn tin|Hàng đợi/i });

        expect(cards.map((card) => card.textContent)).toEqual([
            expect.stringContaining("Nguồn nhóm"),
            expect.stringContaining("Kéo thành viên"),
            expect.stringContaining("Đăng bài"),
            expect.stringContaining("Nhắn tin"),
            expect.stringContaining("Hàng đợi"),
        ]);
    });

    it("opens the selected goal workbench", async () => {
        const user = userEvent.setup();
        render(<CampaignPage />);

        await user.click(screen.getByRole("button", { name: /Kéo thành viên/i }));

        expect(screen.getByRole("heading", { name: "Kéo thành viên" })).toBeInTheDocument();
        expect(screen.getByText(/Setup panel/i)).toBeInTheDocument();
    });
});
```

Install `@testing-library/user-event`:

```powershell
npm --prefix ui-next install --save-dev @testing-library/user-event
```

- [ ] **Step 2: Run tests and confirm failure**

Run:

```powershell
npm --prefix ui-next run test -- src/features/campaigns/CampaignPage.test.tsx
```

Expected: FAIL because `CampaignPage` does not exist.

- [ ] **Step 3: Implement goal cards**

Create `ui-next/src/features/campaigns/GoalCards.tsx`:

```tsx
import { Database, MessageSquareText, Newspaper, Send, ShieldAlert } from "lucide-react";
import type { CampaignGoalId } from "./campaignTypes";

export const CAMPAIGN_GOALS: Array<{
    id: CampaignGoalId;
    label: string;
    description: string;
    accent: string;
    Icon: typeof Database;
}> = [
    {
        id: "source-groups",
        label: "Nguồn nhóm",
        description: "Kho nhóm nguồn, trạng thái, tag quan trọng và mapping nhóm đích.",
        accent: "info",
        Icon: Database,
    },
    {
        id: "invites",
        label: "Kéo thành viên",
        description: "Ứng viên, lời mời, salutation, duplicate audit và queue mời.",
        accent: "success",
        Icon: Send,
    },
    {
        id: "post",
        label: "Đăng bài",
        description: "Workbook, lịch đăng, preview placeholder và queue post nhóm.",
        accent: "purple",
        Icon: Newspaper,
    },
    {
        id: "messages",
        label: "Nhắn tin",
        description: "Audience, template, dry-run, duyệt và chạy campaign tin nhắn.",
        accent: "neutral",
        Icon: MessageSquareText,
    },
    {
        id: "queue",
        label: "Hàng đợi/Kiểm lỗi",
        description: "Queue, quota, failed, blocked, skipped và audit thao tác.",
        accent: "warning",
        Icon: ShieldAlert,
    },
];

export function GoalCards({ activeGoal, onSelect }: {
    activeGoal: CampaignGoalId;
    onSelect: (goal: CampaignGoalId) => void;
}) {
    return (
        <div className="goal-grid" aria-label="Mục tiêu chiến dịch">
            {CAMPAIGN_GOALS.map(({ id, label, description, Icon, accent }) => (
                <button
                    key={id}
                    type="button"
                    className={id === activeGoal ? `goal-card goal-card-${accent} active` : `goal-card goal-card-${accent}`}
                    onClick={() => onSelect(id)}
                >
                    <span className="goal-icon"><Icon size={18} aria-hidden="true" /></span>
                    <strong>{label}</strong>
                    <span>{description}</span>
                </button>
            ))}
        </div>
    );
}
```

Create `ui-next/src/features/campaigns/CampaignPage.tsx`:

```tsx
import { useState } from "react";
import { Panel } from "../../shared/ui";
import type { CampaignGoalId } from "./campaignTypes";
import { GoalCards } from "./GoalCards";

const GOAL_TITLES: Record<CampaignGoalId, string> = {
    "source-groups": "Nguồn nhóm",
    invites: "Kéo thành viên",
    post: "Đăng bài",
    messages: "Nhắn tin",
    queue: "Hàng đợi/Kiểm lỗi",
};

export function CampaignPage() {
    const [activeGoal, setActiveGoal] = useState<CampaignGoalId>("source-groups");

    return (
        <div className="campaign-page">
            <header className="campaign-hero">
                <p className="eyebrow">Vận hành tăng trưởng</p>
                <h1>Chiến dịch</h1>
                <p>Chọn mục tiêu trước, sau đó làm việc trong setup và preview/validation rõ ràng.</p>
            </header>
            <GoalCards activeGoal={activeGoal} onSelect={setActiveGoal} />
            <section className="workbench-grid">
                <Panel title={GOAL_TITLES[activeGoal]} description="Setup panel">
                    <p>Chọn tài khoản, nguồn, target, quota, workbook hoặc template tùy mục tiêu.</p>
                </Panel>
                <Panel title="Preview & validation" description="Kiểm lỗi trước khi duyệt hoặc xếp hàng">
                    <p>Dry-run, duplicate audit, unresolved placeholders, unsafe links và bảng duyệt hiển thị tại đây.</p>
                </Panel>
            </section>
        </div>
    );
}
```

Modify `ui-next/src/app/App.tsx` to render `CampaignPage` for `campaigns`:

```tsx
import { useState } from "react";
import { AppShell } from "./shell/AppShell";
import type { AppRouteId } from "./routes";
import { CampaignPage } from "../features/campaigns/CampaignPage";

export function App() {
    const [activeRoute, setActiveRoute] = useState<AppRouteId>("campaigns");

    return (
        <AppShell activeRoute={activeRoute} onRouteChange={setActiveRoute}>
            {activeRoute === "campaigns" ? (
                <CampaignPage />
            ) : (
                <section className="placeholder-module">
                    <p className="eyebrow">{activeRoute}</p>
                    <h1>Module đang được chuẩn bị</h1>
                    <p>Module này sẽ được migrate trong plan riêng sau khi Campaign ổn định.</p>
                </section>
            )}
        </AppShell>
    );
}
```

- [ ] **Step 4: Add campaign styles**

Append to `ui-next/src/styles.css`:

```css
.campaign-page {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.campaign-hero h1 {
    margin: 0;
    font-size: 28px;
}

.campaign-hero p:last-child {
    max-width: 760px;
    color: var(--muted);
}

.goal-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 12px;
}

.goal-card {
    display: flex;
    min-height: 132px;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
    color: var(--text);
    padding: 14px;
    text-align: left;
    cursor: pointer;
}

.goal-card span:last-child {
    color: var(--muted);
    font-size: 13px;
    line-height: 1.4;
}

.goal-card.active {
    border-color: var(--primary);
    box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.25);
}

.goal-icon {
    display: grid;
    width: 34px;
    height: 34px;
    place-items: center;
    border: 1px solid var(--border);
    border-radius: 8px;
}

.workbench-grid {
    display: grid;
    grid-template-columns: minmax(320px, 0.85fr) minmax(0, 1.15fr);
    gap: 16px;
}

@media (max-width: 1180px) {
    .goal-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 760px) {
    .goal-grid,
    .workbench-grid {
        grid-template-columns: 1fr;
    }
}
```

- [ ] **Step 5: Verify**

Run:

```powershell
npm --prefix ui-next run test -- src/features/campaigns/CampaignPage.test.tsx
npm --prefix ui-next run build
```

Expected: tests and build pass.

- [ ] **Step 6: Commit**

Run:

```powershell
git add ui-next
git commit -m "feat: add campaign goal cards"
```

## Task 7: Campaign Workbench Utilities

**Files:**

- Create: `ui-next/src/features/campaigns/workbenches/workbenchUtils.ts`
- Create: `ui-next/src/features/campaigns/workbenches/workbenchUtils.test.ts`

- [ ] **Step 1: Write utility tests**

Create `ui-next/src/features/campaigns/workbenches/workbenchUtils.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { filterQueueItems, filterSourceGroups, hasUnsafeZaloLink, unresolvedTemplateTokens } from "./workbenchUtils";

describe("workbenchUtils", () => {
    it("filters source groups by search and status", () => {
        const result = filterSourceGroups(
            [
                { source_group_id: "1", source_group_name: "Healthy Moms", status: "active" },
                { source_group_id: "2", source_group_name: "Spam Group", status: "rejected" },
            ],
            { search: "healthy", status: "active" },
        );

        expect(result).toHaveLength(1);
        expect(result[0].source_group_id).toBe("1");
    });

    it("detects unresolved double-curly placeholders", () => {
        expect(unresolvedTemplateTokens("Xin chào {{name}}, CTA {{CTA/chuyển đổi}}")).toEqual(["name", "CTA/chuyển đổi"]);
    });

    it("detects unsafe Zalo links", () => {
        expect(hasUnsafeZaloLink("javascript:alert(1)")).toBe(true);
        expect(hasUnsafeZaloLink("https://zalo.me/g/example")).toBe(false);
    });

    it("filters queue items by status and account", () => {
        const result = filterQueueItems(
            [
                { action_id: "a1", status: "failed", type: "send_message", account_id: "acc1" },
                { action_id: "a2", status: "queued", type: "post_group", account_id: "acc2" },
            ],
            { status: "failed", accountId: "acc1" },
        );

        expect(result.map((item) => item.action_id)).toEqual(["a1"]);
    });
});
```

- [ ] **Step 2: Run tests and confirm failure**

Run:

```powershell
npm --prefix ui-next run test -- src/features/campaigns/workbenches/workbenchUtils.test.ts
```

Expected: FAIL because `workbenchUtils` does not exist.

- [ ] **Step 3: Implement utility helpers**

Create `ui-next/src/features/campaigns/workbenches/workbenchUtils.ts`:

```ts
import type { ActionQueueItem, InviteSourceGroup } from "../campaignTypes";

export function filterSourceGroups(
    groups: InviteSourceGroup[],
    filters: { search?: string; status?: string; priority?: string },
) {
    const search = filters.search?.trim().toLowerCase();
    return groups.filter((group) => {
        if (filters.status && group.status !== filters.status) return false;
        if (filters.priority && group.priority !== filters.priority) return false;
        if (!search) return true;
        return [
            group.source_group_id,
            group.source_group_name,
            group.source_group_link,
            group.canonical_cluster,
            group.source_account,
            group.owner_account,
        ].some((value) => String(value ?? "").toLowerCase().includes(search));
    });
}

export function unresolvedTemplateTokens(message: string): string[] {
    const matches = message.matchAll(/\{\{\s*([^}]+?)\s*\}\}/g);
    return Array.from(new Set(Array.from(matches, (match) => match[1].trim()).filter(Boolean)));
}

export function hasUnsafeZaloLink(value: string): boolean {
    const trimmed = value.trim();
    if (!trimmed) return false;
    try {
        const url = new URL(trimmed);
        return url.protocol !== "https:" || !["zalo.me", "www.zalo.me"].includes(url.hostname);
    } catch {
        return true;
    }
}

export function filterQueueItems(
    items: ActionQueueItem[],
    filters: { status?: string; accountId?: string; campaignId?: string; type?: string },
) {
    const campaign = filters.campaignId?.trim().toLowerCase();
    return items.filter((item) => {
        if (filters.status && item.status !== filters.status) return false;
        if (filters.accountId && item.account_id !== filters.accountId) return false;
        if (filters.type && item.type !== filters.type) return false;
        if (campaign && !String(item.campaign_id ?? "").toLowerCase().includes(campaign)) return false;
        return true;
    });
}
```

- [ ] **Step 4: Verify**

Run:

```powershell
npm --prefix ui-next run test -- src/features/campaigns/workbenches/workbenchUtils.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```powershell
git add ui-next/src/features/campaigns/workbenches
git commit -m "feat: add campaign workbench helpers"
```

## Task 8: Source Groups Workbench

**Files:**

- Create: `ui-next/src/features/campaigns/workbenches/SourceGroupsWorkbench.tsx`
- Modify: `ui-next/src/features/campaigns/CampaignPage.tsx`
- Modify: `ui-next/src/styles.css`

- [ ] **Step 1: Implement the source group workbench component**

Create `ui-next/src/features/campaigns/workbenches/SourceGroupsWorkbench.tsx`:

```tsx
import { useEffect, useState } from "react";
import { Plus, RefreshCcw } from "lucide-react";
import { Button, Panel, TableWrap } from "../../../shared/ui";
import { ApiError } from "../../../shared/api/client";
import { campaignApi } from "../campaignApi";
import type { InviteSourceGroup } from "../campaignTypes";
import { filterSourceGroups } from "./workbenchUtils";

export function SourceGroupsWorkbench() {
    const [groups, setGroups] = useState<InviteSourceGroup[]>([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [link, setLink] = useState("");
    const [name, setName] = useState("");
    const [message, setMessage] = useState("Chưa tải nhóm nguồn.");

    async function loadGroups() {
        try {
            setMessage("Đang tải nhóm nguồn...");
            const data = await campaignApi.sourceGroups();
            setGroups(data);
            setMessage(`Đã tải ${data.length} nhóm nguồn.`);
        } catch (error) {
            setMessage(error instanceof ApiError ? error.message : String(error));
        }
    }

    useEffect(() => {
        void loadGroups();
    }, []);

    async function createGroup() {
        if (!link.trim()) {
            setMessage("Nhập link nhóm nguồn trước khi lưu.");
            return;
        }
        const result = await campaignApi.createSourceGroup({
            source_group_link: link.trim(),
            source_group_name: name.trim() || undefined,
            status: "active",
        });
        setGroups(result.groups);
        setLink("");
        setName("");
        setMessage(`Đã lưu nhóm nguồn ${result.group.source_group_id}.`);
    }

    const filtered = filterSourceGroups(groups, { search, status });

    return (
        <section className="workbench-grid">
            <Panel title="Nguồn nhóm" description="Thêm, lọc và kiểm tra kho nhóm nguồn trước khi kéo thành viên.">
                <div className="form-stack">
                    <label>
                        Link nhóm
                        <input value={link} onChange={(event) => setLink(event.target.value)} placeholder="https://zalo.me/g/healthy-demo" />
                    </label>
                    <label>
                        Tên gợi nhớ
                        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Healthy moms" />
                    </label>
                    <div className="button-row">
                        <Button variant="primary" icon={<Plus size={16} />} onClick={createGroup}>Lưu nhóm nguồn</Button>
                        <Button icon={<RefreshCcw size={16} />} onClick={loadGroups}>Làm mới</Button>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                <div className="filter-row">
                    <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm nhóm, cluster, account" />
                    <select value={status} onChange={(event) => setStatus(event.target.value)}>
                        <option value="">Tất cả trạng thái</option>
                        <option value="active">active</option>
                        <option value="needs_review">needs_review</option>
                        <option value="paused">paused</option>
                        <option value="rejected">rejected</option>
                    </select>
                </div>
                <TableWrap>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Nguồn</th>
                                <th>Trạng thái</th>
                                <th>Ưu tiên</th>
                                <th>Mapping</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((group) => (
                                <tr key={group.source_group_id}>
                                    <td>
                                        <strong>{group.source_group_name || group.source_group_id}</strong>
                                        <span>{group.source_group_link || group.source_group_id}</span>
                                    </td>
                                    <td>{group.status || "active"}</td>
                                    <td>{group.priority || "normal"}</td>
                                    <td>{group.matched_target_group_id || "Chưa map"}</td>
                                </tr>
                            ))}
                            {!filtered.length ? (
                                <tr>
                                    <td colSpan={4}>Không có nhóm nguồn phù hợp bộ lọc.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
            </Panel>
        </section>
    );
}
```

- [ ] **Step 2: Mount the workbench**

Modify `ui-next/src/features/campaigns/CampaignPage.tsx` so `source-groups` renders the component:

```tsx
import { SourceGroupsWorkbench } from "./workbenches/SourceGroupsWorkbench";
```

Replace the generic workbench section with:

```tsx
{activeGoal === "source-groups" ? (
    <SourceGroupsWorkbench />
) : (
    <section className="workbench-grid">
        <Panel title={GOAL_TITLES[activeGoal]} description="Setup panel">
            <p>Chọn tài khoản, nguồn, target, quota, workbook hoặc template tùy mục tiêu.</p>
        </Panel>
        <Panel title="Preview & validation" description="Kiểm lỗi trước khi duyệt hoặc xếp hàng">
            <p>Dry-run, duplicate audit, unresolved placeholders, unsafe links và bảng duyệt hiển thị tại đây.</p>
        </Panel>
    </section>
)}
```

- [ ] **Step 3: Add form and table styles**

Append to `ui-next/src/styles.css`:

```css
.form-stack,
.filter-row,
.button-row {
    display: flex;
    gap: 12px;
}

.form-stack {
    flex-direction: column;
}

.filter-row {
    margin-bottom: 12px;
}

label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: var(--muted);
    font-size: 13px;
}

input,
select,
textarea {
    width: 100%;
    min-height: 38px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: #0b1019;
    color: var(--text);
    padding: 8px 10px;
}

.data-table {
    width: 100%;
    border-collapse: collapse;
    min-width: 680px;
}

.data-table th,
.data-table td {
    border-bottom: 1px solid var(--border);
    padding: 10px;
    text-align: left;
    vertical-align: top;
}

.data-table td span {
    display: block;
    margin-top: 4px;
    color: var(--muted);
    font-size: 12px;
}

@media (max-width: 720px) {
    .filter-row,
    .button-row {
        flex-direction: column;
    }
}
```

- [ ] **Step 4: Verify**

Run:

```powershell
npm --prefix ui-next run build
```

Expected: build passes.

- [ ] **Step 5: Commit**

Run:

```powershell
git add ui-next
git commit -m "feat: add source groups workbench"
```

## Task 9: Invite, Post, Message, And Queue First-Pass Workbenches

**Files:**

- Create: `ui-next/src/features/campaigns/workbenches/InviteWorkbench.tsx`
- Create: `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
- Create: `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`
- Create: `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`
- Modify: `ui-next/src/features/campaigns/CampaignPage.tsx`

- [ ] **Step 1: Add invite workbench**

Create `ui-next/src/features/campaigns/workbenches/InviteWorkbench.tsx`:

```tsx
import { useEffect, useState } from "react";
import { Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { InviteCandidate } from "../campaignTypes";

export function InviteWorkbench() {
    const [campaignId, setCampaignId] = useState("");
    const [candidates, setCandidates] = useState<InviteCandidate[]>([]);
    const [message, setMessage] = useState("Tạo hoặc tải ứng viên trước khi duyệt.");

    async function loadCandidates() {
        const data = await campaignApi.inviteCandidates();
        setCandidates(data);
        setMessage(`Đã tải ${data.length} ứng viên.`);
    }

    useEffect(() => {
        void loadCandidates();
    }, []);

    async function generateCandidates() {
        if (!campaignId.trim()) {
            setMessage("Nhập campaign id trước khi tạo ứng viên.");
            return;
        }
        const result = await campaignApi.generateInviteCandidates({ campaign_id: campaignId.trim(), dry_run: true });
        setMessage(`Dry-run hoàn tất: ${JSON.stringify(result)}`);
    }

    const riskyCount = candidates.filter((candidate) => candidate.risk_flags?.length).length;

    return (
        <section className="workbench-grid">
            <Panel title="Kéo thành viên" description="Generate ứng viên bằng dry-run trước, sau đó duyệt và enqueue.">
                <div className="form-stack">
                    <label>
                        Campaign ID
                        <input value={campaignId} onChange={(event) => setCampaignId(event.target.value)} placeholder="invite_pull_june" />
                    </label>
                    <div className="button-row">
                        <Button variant="primary" onClick={generateCandidates}>Xem thử ứng viên</Button>
                        <Button onClick={loadCandidates}>Tải ứng viên</Button>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={`${message} Risk flags: ${riskyCount}.`}>
                <TableWrap>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Ứng viên</th>
                                <th>Target</th>
                                <th>Trạng thái</th>
                                <th>Risk</th>
                            </tr>
                        </thead>
                        <tbody>
                            {candidates.slice(0, 50).map((candidate) => (
                                <tr key={candidate.candidate_id}>
                                    <td>{candidate.recipient_name || candidate.recipient_uid || candidate.candidate_id}</td>
                                    <td>{candidate.target_group_id || "Chưa có target"}</td>
                                    <td>{candidate.approval_status || "pending"}</td>
                                    <td>{candidate.risk_flags?.join(", ") || "OK"}</td>
                                </tr>
                            ))}
                            {!candidates.length ? <tr><td colSpan={4}>Chưa có ứng viên.</td></tr> : null}
                        </tbody>
                    </table>
                </TableWrap>
            </Panel>
        </section>
    );
}
```

- [ ] **Step 2: Add post workbench**

Create `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`:

```tsx
import { useState } from "react";
import { Button, Panel } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import { unresolvedTemplateTokens } from "./workbenchUtils";

export function PostWorkbench() {
    const [sheetUrl, setSheetUrl] = useState("");
    const [message, setMessage] = useState("Load workbook trước khi queue bài đăng.");
    const [draft, setDraft] = useState("[DEAL HÔM NAY] {{tên sản phẩm}} - giá {{giá deal}}");

    const unresolved = unresolvedTemplateTokens(draft);

    async function loadWorkbook() {
        if (!sheetUrl.trim()) {
            setMessage("Nhập Google Sheet URL hoặc public CSV URL.");
            return;
        }
        const result = await campaignApi.templateWorkbookPlan({ url: sheetUrl.trim() });
        setMessage(`Workbook loaded: ${JSON.stringify(result).slice(0, 240)}`);
    }

    return (
        <section className="workbench-grid">
            <Panel title="Đăng bài" description="Workbook -> schedule row -> rendered preview -> queue post.">
                <div className="form-stack">
                    <label>
                        Workbook URL
                        <input value={sheetUrl} onChange={(event) => setSheetUrl(event.target.value)} placeholder="https://docs.google.com/spreadsheets/d/demo-sheet-id/edit" />
                    </label>
                    <label>
                        Draft preview
                        <textarea value={draft} onChange={(event) => setDraft(event.target.value)} rows={6} />
                    </label>
                    <Button variant="primary" onClick={loadWorkbook}>Load workbook</Button>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                {unresolved.length ? (
                    <div className="validation-danger">Unresolved placeholders: {unresolved.join(", ")}</div>
                ) : (
                    <div className="validation-success">Không còn placeholder dạng double-curly.</div>
                )}
            </Panel>
        </section>
    );
}
```

- [ ] **Step 3: Add message workbench**

Create `ui-next/src/features/campaigns/workbenches/MessageWorkbench.tsx`:

```tsx
import { useState } from "react";
import { Button, Panel } from "../../../shared/ui";
import { unresolvedTemplateTokens } from "./workbenchUtils";

export function MessageWorkbench() {
    const [template, setTemplate] = useState("Chào {{first_name}}, mình gửi bạn thông tin nhóm phù hợp.");
    const unresolved = unresolvedTemplateTokens(template);

    return (
        <section className="workbench-grid">
            <Panel title="Nhắn tin" description="Audience, template, dry-run và approval campaign.">
                <div className="form-stack">
                    <label>
                        Template
                        <textarea value={template} onChange={(event) => setTemplate(event.target.value)} rows={7} />
                    </label>
                    <Button variant="primary" disabled={unresolved.length > 0}>Dry-run campaign</Button>
                </div>
            </Panel>
            <Panel title="Preview & validation" description="Dry-run bị khóa nếu template còn placeholder chưa render.">
                {unresolved.length ? (
                    <div className="validation-danger">Unresolved placeholders: {unresolved.join(", ")}</div>
                ) : (
                    <div className="validation-success">Template đã sẵn sàng dry-run.</div>
                )}
            </Panel>
        </section>
    );
}
```

- [ ] **Step 4: Add queue workbench**

Create `ui-next/src/features/campaigns/workbenches/QueueWorkbench.tsx`:

```tsx
import { useEffect, useState } from "react";
import { Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { ActionQueueItem } from "../campaignTypes";
import { filterQueueItems } from "./workbenchUtils";

export function QueueWorkbench() {
    const [items, setItems] = useState<ActionQueueItem[]>([]);
    const [status, setStatus] = useState("");
    const [accountId, setAccountId] = useState("");
    const [message, setMessage] = useState("Tải hàng đợi để kiểm lỗi và chạy từng account.");

    async function loadQueue() {
        const data = await campaignApi.actionQueue();
        setItems(data);
        setMessage(`Đã tải ${data.length} action.`);
    }

    useEffect(() => {
        void loadQueue();
    }, []);

    async function runNext() {
        if (!accountId.trim()) {
            setMessage("Nhập account id trước khi chạy action tiếp theo.");
            return;
        }
        const result = await campaignApi.runNextAction(accountId.trim());
        setMessage(`Run-next result: ${JSON.stringify(result).slice(0, 240)}`);
        await loadQueue();
    }

    const filtered = filterQueueItems(items, { status, accountId });

    return (
        <section className="workbench-grid">
            <Panel title="Hàng đợi/Kiểm lỗi" description="Broad execution chỉ nằm ở màn này và cần account rõ ràng.">
                <div className="form-stack">
                    <label>
                        Account ID để run-next
                        <input value={accountId} onChange={(event) => setAccountId(event.target.value)} placeholder="638758290572055343" />
                    </label>
                    <label>
                        Lọc trạng thái
                        <select value={status} onChange={(event) => setStatus(event.target.value)}>
                            <option value="">Tất cả</option>
                            <option value="queued">queued</option>
                            <option value="approved">approved</option>
                            <option value="running">running</option>
                            <option value="failed">failed</option>
                            <option value="blocked">blocked</option>
                            <option value="skipped">skipped</option>
                        </select>
                    </label>
                    <div className="button-row">
                        <Button onClick={loadQueue}>Làm mới</Button>
                        <Button variant="primary" onClick={runNext}>Run next</Button>
                    </div>
                </div>
            </Panel>
            <Panel title="Preview & validation" description={message}>
                <TableWrap>
                    <table className="data-table">
                        <thead><tr><th>Action</th><th>Type</th><th>Status</th><th>Account</th></tr></thead>
                        <tbody>
                            {filtered.slice(0, 100).map((item) => (
                                <tr key={item.action_id}>
                                    <td>{item.action_id}</td>
                                    <td>{item.type}</td>
                                    <td>{item.status}</td>
                                    <td>{item.account_id || "Chưa có"}</td>
                                </tr>
                            ))}
                            {!filtered.length ? <tr><td colSpan={4}>Không có action phù hợp.</td></tr> : null}
                        </tbody>
                    </table>
                </TableWrap>
            </Panel>
        </section>
    );
}
```

- [ ] **Step 5: Mount goal-specific workbenches**

Modify `ui-next/src/features/campaigns/CampaignPage.tsx` imports:

```tsx
import { InviteWorkbench } from "./workbenches/InviteWorkbench";
import { MessageWorkbench } from "./workbenches/MessageWorkbench";
import { PostWorkbench } from "./workbenches/PostWorkbench";
import { QueueWorkbench } from "./workbenches/QueueWorkbench";
import { SourceGroupsWorkbench } from "./workbenches/SourceGroupsWorkbench";
```

Add this helper above `CampaignPage`:

```tsx
function renderWorkbench(goal: CampaignGoalId) {
    if (goal === "source-groups") return <SourceGroupsWorkbench />;
    if (goal === "invites") return <InviteWorkbench />;
    if (goal === "post") return <PostWorkbench />;
    if (goal === "messages") return <MessageWorkbench />;
    return <QueueWorkbench />;
}
```

Replace the conditional workbench section with:

```tsx
{renderWorkbench(activeGoal)}
```

- [ ] **Step 6: Add validation styles**

Append to `ui-next/src/styles.css`:

```css
.validation-danger,
.validation-success {
    border: 1px solid;
    border-radius: 8px;
    padding: 12px;
}

.validation-danger {
    border-color: rgba(251, 113, 133, 0.5);
    background: rgba(251, 113, 133, 0.08);
    color: var(--danger);
}

.validation-success {
    border-color: rgba(45, 212, 191, 0.5);
    background: rgba(45, 212, 191, 0.08);
    color: var(--accent);
}
```

- [ ] **Step 7: Verify**

Run:

```powershell
npm --prefix ui-next run test
npm --prefix ui-next run build
```

Expected: tests and build pass.

- [ ] **Step 8: Commit**

Run:

```powershell
git add ui-next
git commit -m "feat: add campaign workbenches"
```

## Task 10: Frontend Audit

**Files:**

- Modify: `docs/FRONTEND_AUDIT.md`

- [ ] **Step 1: Add audit section**

Add this section near the top of `docs/FRONTEND_AUDIT.md`:

```md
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
```

- [ ] **Step 2: Commit**

Run:

```powershell
git add docs/FRONTEND_AUDIT.md
git commit -m "docs: audit ui-next campaign redesign"
```

## Task 11: Verification Pass

**Files:**

- Read: `docs/superpowers/specs/2026-06-22-ui-next-full-redesign-design.md`
- Read: `docs/superpowers/plans/2026-06-22-ui-next-foundation-campaign.md`

- [ ] **Step 1: Run frontend checks**

Run:

```powershell
npm --prefix ui-next run test
npm --prefix ui-next run typecheck
npm --prefix ui-next run build
```

Expected: all commands pass.

- [ ] **Step 2: Run server route checks**

Run:

```powershell
node --experimental-strip-types scripts/check-ui-next-route.ts
node --experimental-strip-types --check server/src/app.ts
```

Expected: route smoke and syntax check pass.

- [ ] **Step 3: Run repository checks**

Run:

```powershell
bun run lint
bun run build:esm
bun run build
```

Expected: all pass. If an environment-level dependency such as Bun is unavailable, record the exact error in
`docs/FRONTEND_FINAL_REPORT.md`.

- [ ] **Step 4: Browser QA**

Start or reuse the main server:

```powershell
Set-Location server
npm run start
```

Open `http://localhost:3324/ui-next` and check these viewports:

- Desktop: `1440x900`
- Tablet: `768x1024`
- Mobile: `390x844`

Verify:

- Campaign goal cards render in the approved order.
- Selecting each goal changes the workbench.
- Source group table does not cause page-level horizontal overflow.
- Buttons, inputs, selects, textareas, and nav items are keyboard reachable.
- Browser console has no new errors.

Save screenshots under `docs/frontend-qa/` with names:

- `ui-next-campaign-desktop-1440.png`
- `ui-next-campaign-tablet-768.png`
- `ui-next-campaign-mobile-390.png`

- [ ] **Step 5: Final status**

Run:

```powershell
git status --short
```

Expected: only intentional implementation changes remain, or the working tree is clean after commits.

## Task 12: Frontend Final Report

**Files:**

- Modify: `docs/FRONTEND_FINAL_REPORT.md`

- [ ] **Step 1: Add final report section**

Add this section near the top of `docs/FRONTEND_FINAL_REPORT.md` after implementation QA is complete:

```md
Date: 2026-06-22

## UI Next Foundation And Campaign Redesign

## Request Summary

Create a new React/Vite `/ui-next` operations console beside the existing `/ui`, prioritizing daily growth/CRM
operators and redesigning Campaign around goal-first workbenches.

## Implementation Summary

- Added `ui-next/` as a React + Vite + TypeScript app with build, typecheck, and Vitest scripts.
- Added shared API client and UI primitives for the new app.
- Served built `/ui-next` assets from the Hono server while preserving `/ui`.
- Added a goal-first Campaign module with `Nguồn nhóm`, `Kéo thành viên`, `Đăng bài`, `Nhắn tin`, and
  `Hàng đợi/Kiểm lỗi`.
- Added first-pass split workbenches wired to existing Phase 1 APIs and validation helpers.

## Files Changed

- `ui-next/`
- `server/src/app.ts`
- `scripts/check-ui-next-route.ts`
- `.gitignore`
- `eslint.config.js`
- `docs/FRONTEND_AUDIT.md`
- `docs/FRONTEND_FINAL_REPORT.md`

## Commands Run And Results

- `npm --prefix ui-next install`: passed.
- `npm --prefix ui-next run test`: passed.
- `npm --prefix ui-next run typecheck`: passed.
- `npm --prefix ui-next run build`: passed.
- `node --experimental-strip-types scripts/check-ui-next-route.ts`: passed.
- `node --experimental-strip-types --check server/src/app.ts`: passed.
- `bun run lint`: passed after Task 11 verification.
- `bun run build:esm`: passed after Task 11 verification.
- `bun run build`: passed after Task 11 verification.

## Browser QA Status

- Check `http://localhost:3324/ui-next` at desktop 1440x900, tablet 768x1024, and mobile 390x844.
- Confirm no page-level horizontal overflow.
- Confirm no new browser console errors.
- Save screenshots under `docs/frontend-qa/`.

## Known Limitations

- `/ui-next` is not full parity yet. This increment covers the foundation and Campaign first pass.
- `Tin nhắn`, `Tài khoản`, `Sự kiện`, and `AI/API/Công cụ` still need follow-up migration plans.
- Credentialed Zalo actions were not exercised unless explicitly requested.
```

If any command in the final report does not pass, replace the matching `passed after Task 11 verification` sentence
with the exact command output summary and the reason it failed.

- [ ] **Step 2: Commit**

Run:

```powershell
git add docs/FRONTEND_FINAL_REPORT.md docs/frontend-qa
git commit -m "docs: record ui-next campaign frontend report"
```
