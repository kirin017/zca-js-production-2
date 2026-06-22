# UI Next Messages Inbox Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first `/ui-next` `Tin nhắn` module as a three-column operations inbox for reviewing stored conversations, marking handled state, editing simple metadata, and keeping local reply drafts without sending real messages.

**Architecture:** Add a focused `ui-next/src/features/messages` module that mirrors existing `accounts` and `campaigns` feature boundaries. The frontend uses existing backend message endpoints through a typed API wrapper, reads selected account state from `AccountContext`, and renders a self-contained `MessagesPage` from `App.tsx` when the active route is `messages`.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Testing Library, existing `apiRequest`, existing Hono message routes.

---

## File Structure

- Create `ui-next/src/features/messages/messageTypes.ts`
  - Owns frontend types for stored messages, conversation summaries, thread state, query filters, and sync queue response.
- Create `ui-next/src/features/messages/messagesApi.ts`
  - Owns typed calls to `/messages/*`.
- Create `ui-next/src/features/messages/messagesApi.test.ts`
  - Verifies query strings and request bodies.
- Create `ui-next/src/features/messages/MessagesPage.tsx`
  - Owns the MVP three-column inbox, filter state, selected conversation, thread loading, patch actions, manual sync, and session-local drafts.
- Create `ui-next/src/features/messages/MessagesPage.test.tsx`
  - Verifies user workflows around scope, selection, patch, draft, sync, empty, and error states.
- Modify `ui-next/src/app/App.tsx`
  - Renders `MessagesPage` for `activeRoute === "messages"`.
- Modify `ui-next/src/styles.css`
  - Adds message module layout and responsive behavior.
- Modify `docs/FRONTEND_AUDIT.md`
  - Adds required frontend audit addendum before coding.
- Modify `docs/FRONTEND_FINAL_REPORT.md`
  - Records final validation after implementation and browser QA.

## Task 1: Messages API Types And Service

**Files:**
- Create: `ui-next/src/features/messages/messageTypes.ts`
- Create: `ui-next/src/features/messages/messagesApi.ts`
- Create: `ui-next/src/features/messages/messagesApi.test.ts`

- [ ] **Step 1: Write the failing API tests**

Create `ui-next/src/features/messages/messagesApi.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { messagesApi } from "./messagesApi";

afterEach(() => {
    vi.restoreAllMocks();
});

function mockJson(data: unknown, status = 200) {
    return new Response(JSON.stringify({ ok: status < 400, data }), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}

describe("messagesApi", () => {
    it("builds conversation query strings from filters", async () => {
        const fetchMock = vi.fn(async () => mockJson({ items: [], total: 0, limit: 50, offset: 0 }));
        vi.stubGlobal("fetch", fetchMock);

        await messagesApi.conversations({
            accountId: "bot1",
            status: "unhandled",
            threadType: "group",
            pinned: true,
            q: "khach",
            limit: 25,
            offset: 50,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/inbox/conversations?accountId=bot1&status=unhandled&threadType=group&pinned=true&q=khach&limit=25&offset=50",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("loads a thread with encoded identifiers", async () => {
        const fetchMock = vi.fn(async () => mockJson({ items: [], total: 0, limit: 100, offset: 0 }));
        vi.stubGlobal("fetch", fetchMock);

        await messagesApi.thread("bot/1", "user", "thread 1");

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/bot%2F1/thread/user/thread%201",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("patches thread state", async () => {
        const fetchMock = vi.fn(async () => mockJson({ handled: true }));
        vi.stubGlobal("fetch", fetchMock);

        await messagesApi.updateThread("bot1", "group", "g1", {
            handled: true,
            note: "Da xu ly",
            tags: ["vip"],
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/bot1/thread/group/g1",
            expect.objectContaining({
                method: "PATCH",
                body: JSON.stringify({ handled: true, note: "Da xu ly", tags: ["vip"] }),
            }),
        );
    });

    it("enqueues recent sync with background mode", async () => {
        const fetchMock = vi.fn(async () => mockJson({ accepted: true, queue: { pendingCount: 1 } }, 202));
        vi.stubGlobal("fetch", fetchMock);

        await messagesApi.enqueueRecentSync("bot1");

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/bot1/sync/recent",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ background: true, maxBatches: 5 }),
            }),
        );
    });
});
```

- [ ] **Step 2: Run the failing tests**

Run:

```bash
npm --prefix ui-next run test -- src/features/messages/messagesApi.test.ts
```

Expected: fail because `./messagesApi` does not exist.

- [ ] **Step 3: Add message types**

Create `ui-next/src/features/messages/messageTypes.ts`:

```ts
export type MessageThreadType = "user" | "group";
export type MessageDirection = "inbound" | "outbound";
export type ConversationStatusFilter = "all" | "handled" | "unhandled";

export type StoredMessage = {
    message_id: string;
    account_id: string;
    thread_id: string;
    thread_type: MessageThreadType;
    direction: MessageDirection;
    sender_id?: string;
    sender_name?: string;
    sender_avatar?: string;
    message_text?: string;
    message_type?: string;
    timestamp?: number;
    sent_at?: string;
    synced_at?: string;
    updated_at?: string;
    attachments?: unknown[];
    hidden?: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
};

export type MessageThreadState = {
    account_id: string;
    thread_id: string;
    thread_type: MessageThreadType;
    handled: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
    handled_at?: string;
    handled_by?: string;
    updated_at: string;
};

export type ConversationSummary = {
    account_id: string;
    thread_id: string;
    thread_type: MessageThreadType;
    thread_key: string;
    handled: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
    message_count: number;
    inbound_count: number;
    outbound_count: number;
    unhandled_count: number;
    latest_message?: StoredMessage;
    latest_message_at?: string;
    latest_inbound_at?: string;
    latest_outbound_at?: string;
    thread_label?: string;
    thread_avatar?: string;
};

export type ConversationFilters = {
    accountId?: string;
    status?: ConversationStatusFilter;
    threadType?: MessageThreadType;
    pinned?: boolean;
    q?: string;
    limit?: number;
    offset?: number;
};

export type ConversationListResult = {
    items: ConversationSummary[];
    total: number;
    limit: number;
    offset: number;
};

export type ThreadResult = {
    items: StoredMessage[];
    total: number;
    limit: number;
    offset: number;
    state?: MessageThreadState;
};

export type SyncQueueSnapshot = {
    maxConcurrent?: number;
    pendingCount?: number;
    runningCount?: number;
    queuedCount?: number;
    jobs?: unknown[];
};

export type EnqueueRecentSyncResult = {
    accepted: boolean;
    run?: unknown;
    queue?: SyncQueueSnapshot;
};
```

- [ ] **Step 4: Add API wrapper**

Create `ui-next/src/features/messages/messagesApi.ts`:

```ts
import { apiRequest } from "../../shared/api/client";
import type {
    ConversationFilters,
    ConversationListResult,
    EnqueueRecentSyncResult,
    MessageThreadState,
    MessageThreadType,
    SyncQueueSnapshot,
    ThreadResult,
} from "./messageTypes";

function appendQuery(path: string, filters: ConversationFilters = {}) {
    const params = new URLSearchParams();
    if (filters.accountId) params.set("accountId", filters.accountId);
    if (filters.status && filters.status !== "all") params.set("status", filters.status);
    if (filters.threadType) params.set("threadType", filters.threadType);
    if (filters.pinned !== undefined) params.set("pinned", String(filters.pinned));
    if (filters.q?.trim()) params.set("q", filters.q.trim());
    if (filters.limit !== undefined) params.set("limit", String(filters.limit));
    if (filters.offset !== undefined) params.set("offset", String(filters.offset));
    return params.size ? `${path}?${params.toString()}` : path;
}

function threadPath(accountId: string, threadType: MessageThreadType, threadId: string) {
    return `/messages/${encodeURIComponent(accountId)}/thread/${threadType}/${encodeURIComponent(threadId)}`;
}

export const messagesApi = {
    conversations: (filters: ConversationFilters = {}) =>
        apiRequest<ConversationListResult>(appendQuery("/messages/inbox/conversations", filters)),

    thread: (accountId: string, threadType: MessageThreadType, threadId: string) =>
        apiRequest<ThreadResult>(threadPath(accountId, threadType, threadId)),

    updateThread: (
        accountId: string,
        threadType: MessageThreadType,
        threadId: string,
        body: Partial<Pick<MessageThreadState, "handled" | "pinned" | "tags" | "note">>,
    ) => apiRequest<MessageThreadState>(threadPath(accountId, threadType, threadId), { method: "PATCH", body }),

    enqueueRecentSync: (accountId: string) =>
        apiRequest<EnqueueRecentSyncResult>(`/messages/${encodeURIComponent(accountId)}/sync/recent`, {
            method: "POST",
            body: { background: true, maxBatches: 5 },
        }),

    syncQueue: (accountId?: string) =>
        apiRequest<SyncQueueSnapshot>(
            accountId
                ? `/messages/sync/recent/queue?accountId=${encodeURIComponent(accountId)}`
                : "/messages/sync/recent/queue",
        ),
};
```

- [ ] **Step 5: Run API tests**

Run:

```bash
npm --prefix ui-next run test -- src/features/messages/messagesApi.test.ts
```

Expected: pass all `messagesApi` tests.

- [ ] **Step 6: Commit API task**

```bash
git add ui-next/src/features/messages/messageTypes.ts ui-next/src/features/messages/messagesApi.ts ui-next/src/features/messages/messagesApi.test.ts
git commit -m "feat: add ui-next messages api"
```

## Task 2: Messages Page Behavior

**Files:**
- Create: `ui-next/src/features/messages/MessagesPage.tsx`
- Create: `ui-next/src/features/messages/MessagesPage.test.tsx`

- [ ] **Step 1: Write the failing page tests**

Create `ui-next/src/features/messages/MessagesPage.test.tsx`:

```tsx
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountProvider } from "../accounts/AccountContext";
import { MessagesPage } from "./MessagesPage";

afterEach(() => {
    vi.restoreAllMocks();
});

function json(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }), {
        headers: { "Content-Type": "application/json" },
    });
}

function renderWithAccounts() {
    return render(
        <AccountProvider>
            <MessagesPage />
        </AccountProvider>,
    );
}

function installFetch() {
    const calls: string[] = [];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        calls.push(url);
        if (url === "/accounts") {
            return json([
                { accountId: "bot1", displayName: "Bot One", active: true },
                { accountId: "bot2", displayName: "Bot Two", active: true },
            ]);
        }
        if (url.startsWith("/messages/inbox/conversations")) {
            return json({
                items: [
                    {
                        account_id: "bot1",
                        thread_id: "u1",
                        thread_type: "user",
                        thread_key: "bot1:user:u1",
                        handled: false,
                        message_count: 2,
                        inbound_count: 1,
                        outbound_count: 1,
                        unhandled_count: 1,
                        thread_label: "Khach A",
                        latest_message: {
                            message_id: "m2",
                            account_id: "bot1",
                            thread_id: "u1",
                            thread_type: "user",
                            direction: "inbound",
                            sender_name: "Khach A",
                            message_text: "Can tu van them",
                            sent_at: "2026-06-22T09:00:00.000Z",
                        },
                        latest_message_at: "2026-06-22T09:00:00.000Z",
                    },
                ],
                total: 1,
                limit: 50,
                offset: 0,
            });
        }
        if (url === "/messages/bot1/thread/user/u1" && init?.method === "PATCH") {
            return json({
                account_id: "bot1",
                thread_id: "u1",
                thread_type: "user",
                handled: true,
                updated_at: "2026-06-22T09:10:00.000Z",
            });
        }
        if (url === "/messages/bot1/thread/user/u1") {
            return json({
                items: [
                    {
                        message_id: "m1",
                        account_id: "bot1",
                        thread_id: "u1",
                        thread_type: "user",
                        direction: "inbound",
                        sender_name: "Khach A",
                        message_text: "Xin chao",
                        sent_at: "2026-06-22T08:59:00.000Z",
                    },
                    {
                        message_id: "m2",
                        account_id: "bot1",
                        thread_id: "u1",
                        thread_type: "user",
                        direction: "inbound",
                        sender_name: "Khach A",
                        message_text: "Can tu van them",
                        sent_at: "2026-06-22T09:00:00.000Z",
                    },
                ],
                total: 2,
                limit: 100,
                offset: 0,
                state: { handled: false },
            });
        }
        if (url === "/messages/bot1/sync/recent") {
            return json({ accepted: true, queue: { pendingCount: 1 } });
        }
        if (url.startsWith("/messages/sync/recent/queue")) {
            return json({ pendingCount: 1, runningCount: 0 });
        }
        return json({});
    });

    vi.stubGlobal("fetch", fetchMock);
    return { fetchMock, calls };
}

describe("MessagesPage", () => {
    it("defaults to the selected account scope and can switch to all accounts", async () => {
        const { calls } = installFetch();
        const user = userEvent.setup();
        renderWithAccounts();

        await waitFor(() =>
            expect(calls).toContain("/messages/inbox/conversations?accountId=bot1&status=unhandled&limit=50&offset=0"),
        );

        await user.click(screen.getByRole("button", { name: "Tất cả tài khoản" }));

        await waitFor(() =>
            expect(calls).toContain("/messages/inbox/conversations?status=unhandled&limit=50&offset=0"),
        );
    });

    it("loads a selected conversation and preserves local draft", async () => {
        installFetch();
        const user = userEvent.setup();
        renderWithAccounts();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));
        expect(await screen.findByText("Xin chao")).toBeInTheDocument();

        await user.type(screen.getByLabelText("Nháp trả lời"), "Tra loi thu");
        expect(screen.getByDisplayValue("Tra loi thu")).toBeInTheDocument();
    });

    it("marks the selected conversation handled and refreshes the list", async () => {
        const { fetchMock } = installFetch();
        const user = userEvent.setup();
        renderWithAccounts();

        await user.click(await screen.findByRole("button", { name: /Khach A/i }));
        await user.click(screen.getByRole("button", { name: "Đánh dấu đã xử lý" }));

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/bot1/thread/user/u1",
            expect.objectContaining({ method: "PATCH", body: JSON.stringify({ handled: true }) }),
        );
    });

    it("enqueues manual sync for the selected account", async () => {
        const { fetchMock } = installFetch();
        const user = userEvent.setup();
        renderWithAccounts();

        await user.click(await screen.findByRole("button", { name: "Đồng bộ gần đây" }));

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/bot1/sync/recent",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ background: true, maxBatches: 5 }),
            }),
        );
        expect(await screen.findByText(/Đã đưa vào hàng đợi/i)).toBeInTheDocument();
    });
});
```

- [ ] **Step 2: Run the failing page tests**

Run:

```bash
npm --prefix ui-next run test -- src/features/messages/MessagesPage.test.tsx
```

Expected: fail because `./MessagesPage` does not exist.

- [ ] **Step 3: Implement `MessagesPage`**

Create `ui-next/src/features/messages/MessagesPage.tsx`:

```tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError } from "../../shared/api/client";
import { useAccountContext } from "../accounts/AccountContext";
import { messagesApi } from "./messagesApi";
import type {
    ConversationListResult,
    ConversationStatusFilter,
    ConversationSummary,
    MessageThreadType,
    StoredMessage,
    ThreadResult,
} from "./messageTypes";

type ScopeMode = "selected" | "all";
type LoadStatus = "idle" | "loading" | "success" | "error";

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function conversationTitle(conversation: ConversationSummary) {
    return conversation.thread_label || conversation.latest_message?.sender_name || conversation.thread_id;
}

function messageText(message: StoredMessage) {
    return message.message_text || message.message_type || "Tin nhắn không có nội dung text";
}

function formatTime(value?: string) {
    if (!value) return "Chưa rõ thời gian";
    return new Date(value).toLocaleString("vi-VN");
}

function draftKey(conversation: ConversationSummary) {
    return `${conversation.account_id}:${conversation.thread_type}:${conversation.thread_id}`;
}

export function MessagesPage() {
    const { selectedAccount, status: accountStatus } = useAccountContext();
    const [scope, setScope] = useState<ScopeMode>("selected");
    const [statusFilter, setStatusFilter] = useState<ConversationStatusFilter>("unhandled");
    const [threadType, setThreadType] = useState<MessageThreadType | "all">("all");
    const [pinnedOnly, setPinnedOnly] = useState(false);
    const [query, setQuery] = useState("");
    const [listStatus, setListStatus] = useState<LoadStatus>("idle");
    const [listError, setListError] = useState<string>();
    const [list, setList] = useState<ConversationListResult>({ items: [], total: 0, limit: 50, offset: 0 });
    const [selected, setSelected] = useState<ConversationSummary>();
    const [threadStatus, setThreadStatus] = useState<LoadStatus>("idle");
    const [threadError, setThreadError] = useState<string>();
    const [thread, setThread] = useState<ThreadResult>();
    const [drafts, setDrafts] = useState<Record<string, string>>({});
    const [syncStatus, setSyncStatus] = useState<string>();

    const accountId = scope === "selected" ? selectedAccount?.accountId : undefined;
    const canLoad = scope === "all" || Boolean(accountId);

    const filters = useMemo(
        () => ({
            accountId,
            status: statusFilter,
            threadType: threadType === "all" ? undefined : threadType,
            pinned: pinnedOnly || undefined,
            q: query.trim() || undefined,
            limit: 50,
            offset: 0,
        }),
        [accountId, pinnedOnly, query, statusFilter, threadType],
    );

    const loadConversations = useCallback(async () => {
        if (!canLoad) return;
        setListStatus("loading");
        setListError(undefined);
        try {
            const data = await messagesApi.conversations(filters);
            if (statusFilter === "unhandled" && data.total === 0) {
                setStatusFilter("all");
                setList(data);
                setListStatus("success");
                return;
            }
            setList(data);
            setListStatus("success");
        } catch (error) {
            setListError(errorMessage(error));
            setListStatus("error");
        }
    }, [canLoad, filters]);

    useEffect(() => {
        void loadConversations();
    }, [loadConversations]);

    const loadThread = useCallback(async (conversation: ConversationSummary) => {
        setSelected(conversation);
        setThreadStatus("loading");
        setThreadError(undefined);
        try {
            const data = await messagesApi.thread(conversation.account_id, conversation.thread_type, conversation.thread_id);
            setThread(data);
            setThreadStatus("success");
        } catch (error) {
            setThread(undefined);
            setThreadError(errorMessage(error));
            setThreadStatus("error");
        }
    }, []);

    async function updateHandled(handled: boolean) {
        if (!selected) return;
        await messagesApi.updateThread(selected.account_id, selected.thread_type, selected.thread_id, { handled });
        setSelected({ ...selected, handled });
        setThread((current) =>
            current
                ? {
                      ...current,
                      state: {
                          account_id: selected.account_id,
                          thread_id: selected.thread_id,
                          thread_type: selected.thread_type,
                          updated_at: new Date().toISOString(),
                          ...current.state,
                          handled,
                      },
                  }
                : current,
        );
        await loadConversations();
    }

    async function enqueueSync() {
        if (!selectedAccount) {
            setSyncStatus("Chọn một tài khoản để đồng bộ.");
            return;
        }
        const result = await messagesApi.enqueueRecentSync(selectedAccount.accountId);
        setSyncStatus(result.accepted ? "Đã đưa vào hàng đợi đồng bộ." : "Tài khoản này đã có job đồng bộ.");
        await messagesApi.syncQueue(selectedAccount.accountId);
    }

    const currentDraftKey = selected ? draftKey(selected) : undefined;
    const currentDraft = currentDraftKey ? drafts[currentDraftKey] ?? "" : "";

    if (accountStatus === "success" && !selectedAccount && scope === "selected") {
        return (
            <section className="messages-page">
                <div className="placeholder-module">
                    <p className="eyebrow">Tin nhắn</p>
                    <h1>Chưa có tài khoản</h1>
                    <p>Dùng UI cũ để đăng nhập hoặc khôi phục QR trước khi mở inbox.</p>
                    <a className="legacy-link" href="/ui">
                        Mở trong UI cũ
                    </a>
                </div>
            </section>
        );
    }

    return (
        <section className="messages-page">
            <header className="campaign-hero">
                <p className="eyebrow">Vận hành hội thoại</p>
                <h1>Tin nhắn</h1>
                <p>Review stored conversations, xử lý trạng thái và chuẩn bị nháp trả lời an toàn.</p>
            </header>
            <div className="messages-grid">
                <aside className="messages-filters" aria-label="Bộ lọc tin nhắn">
                    <div className="message-filter-group">
                        <span className="rail-label">Scope</span>
                        <div className="message-segment">
                            <button
                                className={scope === "selected" ? "active" : ""}
                                type="button"
                                onClick={() => setScope("selected")}
                            >
                                Tài khoản đang chọn
                            </button>
                            <button className={scope === "all" ? "active" : ""} type="button" onClick={() => setScope("all")}>
                                Tất cả tài khoản
                            </button>
                        </div>
                    </div>
                    <label>
                        Tìm kiếm
                        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tên, UID, nội dung" />
                    </label>
                    <label>
                        Trạng thái
                        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as ConversationStatusFilter)}>
                            <option value="unhandled">Chưa xử lý</option>
                            <option value="handled">Đã xử lý</option>
                            <option value="all">Tất cả</option>
                        </select>
                    </label>
                    <label>
                        Loại hội thoại
                        <select value={threadType} onChange={(event) => setThreadType(event.target.value as MessageThreadType | "all")}>
                            <option value="all">Tất cả</option>
                            <option value="user">DM</option>
                            <option value="group">Nhóm</option>
                        </select>
                    </label>
                    <label className="message-checkbox">
                        <input type="checkbox" checked={pinnedOnly} onChange={(event) => setPinnedOnly(event.target.checked)} />
                        Chỉ ghim
                    </label>
                    <button className="ui-button ui-button-primary" type="button" onClick={() => void enqueueSync()}>
                        Đồng bộ gần đây
                    </button>
                    {syncStatus ? <div className="account-state">{syncStatus}</div> : null}
                </aside>
                <div className="conversation-list" aria-label="Danh sách hội thoại">
                    {listStatus === "loading" ? <div className="account-state">Đang tải hội thoại...</div> : null}
                    {listStatus === "error" ? (
                        <div className="account-state account-state-danger">
                            <span>{listError}</span>
                            <button className="rail-action" type="button" onClick={() => void loadConversations()}>
                                Thử lại
                            </button>
                        </div>
                    ) : null}
                    {listStatus === "success" && list.items.length === 0 ? (
                        <div className="account-state">Chưa có hội thoại phù hợp.</div>
                    ) : null}
                    {list.items.map((conversation) => (
                        <button
                            key={conversation.thread_key}
                            type="button"
                            className={
                                selected?.thread_key === conversation.thread_key
                                    ? "conversation-row active"
                                    : "conversation-row"
                            }
                            onClick={() => void loadThread(conversation)}
                        >
                            <span className="conversation-row-title">{conversationTitle(conversation)}</span>
                            <span>{conversation.account_id} · {conversation.thread_type === "user" ? "DM" : "Nhóm"}</span>
                            <span>{conversation.latest_message ? messageText(conversation.latest_message) : "Chưa có preview"}</span>
                            <span>{formatTime(conversation.latest_message_at)}</span>
                        </button>
                    ))}
                </div>
                <article className="conversation-workspace">
                    {!selected ? (
                        <div className="placeholder-module">
                            <p className="eyebrow">Workspace</p>
                            <h2>Chọn một hội thoại</h2>
                            <p>Timeline, trạng thái xử lý và nháp trả lời sẽ hiện ở đây.</p>
                        </div>
                    ) : (
                        <>
                            <header className="conversation-header">
                                <div>
                                    <p className="eyebrow">{selected.thread_type === "user" ? "DM" : "Nhóm"}</p>
                                    <h2>{conversationTitle(selected)}</h2>
                                    <p>{selected.account_id} · {selected.thread_id}</p>
                                </div>
                                <div className="button-row">
                                    <button className="ui-button" type="button" onClick={() => void updateHandled(true)}>
                                        Đánh dấu đã xử lý
                                    </button>
                                    <button className="ui-button ui-button-ghost" type="button" onClick={() => void updateHandled(false)}>
                                        Chưa xử lý
                                    </button>
                                </div>
                            </header>
                            {threadStatus === "loading" ? <div className="account-state">Đang tải tin nhắn...</div> : null}
                            {threadStatus === "error" ? <div className="account-state account-state-danger">{threadError}</div> : null}
                            <div className="message-timeline">
                                {thread?.items.map((message) => (
                                    <div key={message.message_id} className={`message-bubble message-bubble-${message.direction}`}>
                                        <strong>{message.sender_name || message.sender_id || message.direction}</strong>
                                        <p>{messageText(message)}</p>
                                        <span>{formatTime(message.sent_at)}</span>
                                    </div>
                                ))}
                            </div>
                            <label className="message-draft">
                                Nháp trả lời
                                <textarea
                                    value={currentDraft}
                                    onChange={(event) => {
                                        if (!currentDraftKey) return;
                                        setDrafts((current) => ({ ...current, [currentDraftKey]: event.target.value }));
                                    }}
                                    placeholder="Soạn nháp ở đây. MVP này chưa gửi tin thật."
                                />
                            </label>
                        </>
                    )}
                </article>
            </div>
        </section>
    );
}
```

- [ ] **Step 4: Run page tests**

Run:

```bash
npm --prefix ui-next run test -- src/features/messages/MessagesPage.test.tsx
```

Expected: tests pass after adjusting any mock URL assertions that differ because `URLSearchParams` encodes values.

- [ ] **Step 5: Commit page behavior**

```bash
git add ui-next/src/features/messages/MessagesPage.tsx ui-next/src/features/messages/MessagesPage.test.tsx
git commit -m "feat: add ui-next messages inbox page"
```

## Task 3: App Integration And Responsive Styles

**Files:**
- Modify: `ui-next/src/app/App.tsx`
- Modify: `ui-next/src/app/App.test.tsx`
- Modify: `ui-next/src/styles.css`

- [ ] **Step 1: Write the failing App integration test**

Update `ui-next/src/app/App.test.tsx` by adding this test inside `describe("App account shell", () => { ... })`:

```tsx
it("opens the messages module instead of the legacy placeholder", async () => {
    vi.stubGlobal(
        "fetch",
        vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/accounts") {
                return new Response(JSON.stringify({ ok: true, data: [{ accountId: "bot1", displayName: "Bot One", active: true }] }));
            }
            if (url.startsWith("/messages/inbox/conversations")) {
                return new Response(JSON.stringify({ ok: true, data: { items: [], total: 0, limit: 50, offset: 0 } }));
            }
            return new Response(JSON.stringify({ ok: true, data: [] }));
        }),
    );

    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Tin nhắn" }));

    expect(await screen.findByRole("heading", { name: "Tin nhắn" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Mở trong UI cũ/i })).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run App test to verify it fails**

Run:

```bash
npm --prefix ui-next run test -- src/app/App.test.tsx
```

Expected: fail because `App.tsx` still renders the placeholder for `messages`.

- [ ] **Step 3: Render `MessagesPage` from `App.tsx`**

Modify `ui-next/src/app/App.tsx`:

```tsx
import { useState } from "react";
import { AccountProvider } from "../features/accounts/AccountContext";
import { CampaignPage } from "../features/campaigns/CampaignPage";
import { MessagesPage } from "../features/messages/MessagesPage";
import type { AppRouteId } from "./routes";
import { AppShell } from "./shell/AppShell";

function renderRoute(activeRoute: AppRouteId) {
    if (activeRoute === "campaigns") return <CampaignPage />;
    if (activeRoute === "messages") return <MessagesPage />;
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
            <AppShell activeRoute={activeRoute} onRouteChange={setActiveRoute}>
                {renderRoute(activeRoute)}
            </AppShell>
        </AccountProvider>
    );
}
```

- [ ] **Step 4: Add message styles**

Append these styles near the campaign styles in `ui-next/src/styles.css`:

```css
.messages-page {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 16px;
}

.messages-grid {
    display: grid;
    grid-template-columns: minmax(220px, 0.7fr) minmax(280px, 0.9fr) minmax(360px, 1.4fr);
    gap: 16px;
    min-width: 0;
}

.messages-filters,
.conversation-list,
.conversation-workspace {
    min-width: 0;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
    padding: 14px;
}

.messages-filters,
.conversation-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.message-filter-group,
.conversation-header,
.message-draft {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.message-segment {
    display: grid;
    grid-template-columns: 1fr;
    gap: 8px;
}

.message-segment button,
.conversation-row {
    border: 1px solid var(--border);
    border-radius: 8px;
    background: #0b1019;
    color: var(--text);
    padding: 10px;
    text-align: left;
    cursor: pointer;
}

.message-segment button.active,
.conversation-row.active {
    border-color: var(--primary);
    background: rgba(56, 189, 248, 0.14);
}

.message-checkbox {
    flex-direction: row;
    align-items: center;
}

.message-checkbox input {
    width: auto;
    min-height: auto;
}

.conversation-row {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.conversation-row span {
    color: var(--muted);
    font-size: 12px;
}

.conversation-row-title {
    color: var(--text) !important;
    font-size: 14px !important;
    font-weight: 700;
}

.conversation-workspace {
    display: flex;
    min-height: 520px;
    flex-direction: column;
    gap: 14px;
}

.conversation-header {
    justify-content: space-between;
    border-bottom: 1px solid var(--border);
    padding-bottom: 12px;
}

.conversation-header h2 {
    margin: 0;
}

.conversation-header p:last-child {
    margin: 4px 0 0;
    color: var(--muted);
    font-size: 13px;
}

.message-timeline {
    display: flex;
    min-height: 180px;
    flex-direction: column;
    gap: 10px;
}

.message-bubble {
    max-width: 82%;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: #0b1019;
    padding: 10px;
}

.message-bubble-outbound {
    align-self: flex-end;
    border-color: rgba(45, 212, 191, 0.5);
}

.message-bubble p {
    margin: 6px 0;
}

.message-bubble span {
    color: var(--muted);
    font-size: 12px;
}

.message-draft textarea {
    min-height: 112px;
    resize: vertical;
}

@media (max-width: 1180px) {
    .messages-grid {
        grid-template-columns: minmax(220px, 0.8fr) minmax(0, 1.2fr);
    }

    .conversation-workspace {
        grid-column: 1 / -1;
    }
}

@media (max-width: 760px) {
    .messages-grid {
        grid-template-columns: 1fr;
    }

    .conversation-workspace {
        min-height: 420px;
    }
}
```

- [ ] **Step 5: Run targeted integration tests**

Run:

```bash
npm --prefix ui-next run test -- src/app/App.test.tsx src/features/messages/MessagesPage.test.tsx
```

Expected: pass.

- [ ] **Step 6: Commit integration and styles**

```bash
git add ui-next/src/app/App.tsx ui-next/src/app/App.test.tsx ui-next/src/styles.css
git commit -m "feat: integrate ui-next messages route"
```

## Task 4: Documentation, Full Verification, Browser QA

**Files:**
- Modify: `docs/FRONTEND_AUDIT.md`
- Modify: `docs/FRONTEND_FINAL_REPORT.md`
- Create: `docs/frontend-qa/ui-next-messages-desktop-1440.png`
- Create: `docs/frontend-qa/ui-next-messages-tablet-768.png`
- Create: `docs/frontend-qa/ui-next-messages-mobile-390.png`

- [ ] **Step 1: Add frontend audit addendum**

Add this section near the top of `docs/FRONTEND_AUDIT.md`:

```md
## UI Next Messages Inbox Addendum

Date: 2026-06-22

Requested scope: migrate the first `Tin nhắn` screen into `/ui-next` as a three-column operations inbox.

Current state:

- `/ui-next` has Campaign and account context foundation.
- `Tin nhắn` is still a placeholder with a fallback link to `/ui`.
- Backend message routes already expose stored conversation summaries, thread detail, thread state patching, and recent
  sync queue endpoints.

Implementation direction:

- Add a focused `features/messages` module in `ui-next`.
- Use existing backend routes without changing credentialed Zalo behavior.
- Default to the selected account from `AccountContext`, with an explicit `Tất cả` scope.
- Support stored conversation review, handled state, note/tag metadata, manual sync enqueue, and local draft composer.
- Do not send real messages, auto-start listeners, add AI suggestion, or batch sync all accounts in this increment.
```

- [ ] **Step 2: Run full automated verification**

Run:

```bash
npm --prefix ui-next run test
npm --prefix ui-next run typecheck
npm --prefix ui-next run build
node --experimental-strip-types scripts/check-ui-next-route.ts
node --experimental-strip-types --check server/src/app.ts
bun run lint
bun run build:esm
bun run build
```

Expected:

- `ui-next` test suite passes.
- `ui-next` typecheck/build passes.
- `/ui-next` route smoke passes.
- Server app syntax check passes.
- Root lint and builds pass.

If `bun run build` regenerates `src/apis.ts` with no content diff, restore `src/apis.ts` before committing.

- [ ] **Step 3: Run browser QA**

Start the main server from repo root if port `3324` is not already serving this checkout:

```bash
node --experimental-strip-types server/src/index.ts
```

Open:

```text
http://localhost:3324/ui-next
```

Check:

- Navigate to `Tin nhắn`.
- Desktop `1440x900`: three-column layout renders without overlap.
- Tablet `768x1024`: filters/list/workspace remain usable.
- Mobile `390x844`: page has no horizontal overflow.
- Console has 0 new errors.
- Empty state renders if no stored conversations exist.
- If stored messages exist, select a conversation and verify timeline/workspace/draft.

Save screenshots:

- `docs/frontend-qa/ui-next-messages-desktop-1440.png`
- `docs/frontend-qa/ui-next-messages-tablet-768.png`
- `docs/frontend-qa/ui-next-messages-mobile-390.png`

- [ ] **Step 4: Update final report**

Add this section near the top of `docs/FRONTEND_FINAL_REPORT.md` and replace command counts with actual output:

```md
## UI Next Messages Inbox

Date: 2026-06-22

## Request Summary

Migrate the first `Tin nhắn` module into `/ui-next` as a stored-message operations inbox with selected-account default,
all-account scope, manual sync enqueue, handled-state actions, and local reply drafts.

## Implementation Summary

- Added `features/messages` types, API wrapper, and tests.
- Added `MessagesPage` with three-column filters, conversation list, and workspace.
- Wired `Tin nhắn` in `App.tsx` so it no longer shows the legacy placeholder.
- Added responsive CSS for desktop, tablet, and mobile.
- Kept real send, AI suggestion, and realtime listener out of this MVP.

## Files Changed

- `ui-next/src/features/messages/messageTypes.ts`
- `ui-next/src/features/messages/messagesApi.ts`
- `ui-next/src/features/messages/messagesApi.test.ts`
- `ui-next/src/features/messages/MessagesPage.tsx`
- `ui-next/src/features/messages/MessagesPage.test.tsx`
- `ui-next/src/app/App.tsx`
- `ui-next/src/app/App.test.tsx`
- `ui-next/src/styles.css`
- `docs/FRONTEND_AUDIT.md`
- `docs/FRONTEND_FINAL_REPORT.md`
- `docs/frontend-qa/ui-next-messages-*.png`

## Routes And States Checked

- `GET http://localhost:3324/`: 200.
- `GET http://localhost:3324/ui`: 200.
- `GET http://localhost:3324/accounts`: 200.
- `GET http://localhost:3324/ui-next`: 200.
- `/ui-next` -> `Tin nhắn`.
- Selected-account scope.
- `Tất cả` scope.
- Empty conversation state or stored conversation state depending on local data.
- Manual sync enqueue state.

## Commands Run And Results

- `npm --prefix ui-next run test`: passed.
- `npm --prefix ui-next run typecheck`: passed.
- `npm --prefix ui-next run build`: passed.
- `node --experimental-strip-types scripts/check-ui-next-route.ts`: passed.
- `node --experimental-strip-types --check server/src/app.ts`: passed.
- `bun run lint`: passed.
- `bun run build:esm`: passed.
- `bun run build`: passed.

## Browser QA Status

- Desktop 1440x900: passed.
- Tablet 768x1024: passed.
- Mobile 390x844: passed.
- Console result: 0 new errors.
- Screenshot evidence:
  - `docs/frontend-qa/ui-next-messages-desktop-1440.png`
  - `docs/frontend-qa/ui-next-messages-tablet-768.png`
  - `docs/frontend-qa/ui-next-messages-mobile-390.png`

## Known Limitations

- Composer stores local drafts only and does not send real Zalo messages.
- AI suggestion is not included in this increment.
- Realtime listener is not started from `/ui-next` yet.
- Manual sync is per selected account; `Tất cả` scope does not enqueue every account.
- Credentialed Zalo send/listener behavior was not exercised.
```

- [ ] **Step 5: Commit docs and QA artifacts**

```bash
git add docs/FRONTEND_AUDIT.md docs/FRONTEND_FINAL_REPORT.md docs/frontend-qa/ui-next-messages-desktop-1440.png docs/frontend-qa/ui-next-messages-tablet-768.png docs/frontend-qa/ui-next-messages-mobile-390.png
git commit -m "docs: record ui-next messages inbox qa"
```

## Final Completion Checklist

- [ ] `git status --short` contains only pre-existing unrelated dirty files or is clean.
- [ ] `npm --prefix ui-next run test` passes.
- [ ] `npm --prefix ui-next run build` passes.
- [ ] `bun run lint` passes.
- [ ] `bun run build` passes.
- [ ] `/ui-next` browser QA has screenshots and no new console errors.
- [ ] `docs/FRONTEND_FINAL_REPORT.md` contains the final validation summary.
