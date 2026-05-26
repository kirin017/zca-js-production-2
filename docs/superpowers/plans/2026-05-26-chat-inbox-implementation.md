# Chat Inbox Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the `Chat` tab into a unified multi-account Zalo operations inbox that receives, saves, manages, replies to, and AI-assists conversations.

**Architecture:** Reuse the existing message store and listener route, then add a conversation-level projection on top of `StoredSyncedMessage`. Backend changes live in `server/src/store.ts`, `server/src/routes/messages.ts`, and a focused AI suggestion helper in `server/src/chat.ts`; frontend changes replace the current Chat AI panel in `server/src/ui.ts` and remove the primary `Tin nhắn` tab after equivalent inbox behavior exists in Chat.

**Tech Stack:** TypeScript, Hono, Node `--experimental-strip-types`, existing JSON file store, ZCA-JS API, SSE listeners, inline dashboard HTML/CSS/JS in `server/src/ui.ts`.

---

## File Structure

- Modify `server/src/store.ts`
  - Add `StoredMessageThreadState`, `StoredMessageConversationSummary`, and helpers for listing conversations, reading/updating thread state, and deriving handled/unhandled status from messages.
- Modify `server/src/routes/messages.ts`
  - Add `/messages/inbox/conversations`, `/messages/:accountId/thread/:threadType/:threadId`, send, patch, and AI suggestion endpoints.
- Modify `server/src/chat.ts`
  - Add a focused `suggestConversationReply()` helper that returns text and does not send messages.
- Modify `server/src/ui.ts`
  - Replace current Chat AI panel with the inbox layout.
  - Remove the primary `Tin nhắn` tab once message list/sync/composer functions are represented in Chat.
  - Keep the raw listener panel as an advanced-only surface and remove it from the primary navigation.
- Modify `docs/FRONTEND_FINAL_REPORT.md`
  - Record final changed files, commands, browser QA, limitations.
- Create `scripts/check-chat-inbox-store.ts`
  - Lightweight store-level verification for conversation summary and handled state behavior.
- Create `scripts/check-chat-inbox-routes.ts`
  - Lightweight route-level verification for inbox conversations and thread patch/list behavior.

## Task 1: Store Thread State And Conversation Summaries

**Files:**
- Modify: `server/src/store.ts`
- Create: `scripts/check-chat-inbox-store.ts`

- [ ] **Step 1: Add store types**

In `server/src/store.ts`, below `StoredMessageStats`, add:

```ts
export type StoredMessageThreadState = {
    account_id: string;
    thread_id: string;
    thread_type: StoredMessageThreadType;
    handled: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
    handled_at?: string;
    handled_by?: string;
    updated_at: string;
};

export type StoredMessageConversationSummary = {
    account_id: string;
    thread_id: string;
    thread_type: StoredMessageThreadType;
    thread_key: string;
    handled: boolean;
    pinned?: boolean;
    tags?: string[];
    note?: string;
    message_count: number;
    inbound_count: number;
    outbound_count: number;
    unhandled_count: number;
    latest_message?: StoredSyncedMessage;
    latest_message_at?: string;
    latest_inbound_at?: string;
    latest_outbound_at?: string;
    thread_label?: string;
};

export type StoredMessageConversationFilters = {
    accountId?: string;
    threadType?: StoredMessageThreadType;
    status?: "unhandled" | "handled" | "all";
    q?: string;
    pinned?: boolean;
    limit?: number;
    offset?: number;
};
```

- [ ] **Step 2: Add store collection**

In the internal store data type in `server/src/store.ts`, add:

```ts
messageThreadStates: StoredMessageThreadState[];
```

In the default store object, add:

```ts
messageThreadStates: [],
```

In the loaded data normalization, add:

```ts
messageThreadStates: Array.isArray(data.messageThreadStates) ? data.messageThreadStates : [],
```

- [ ] **Step 3: Add helper functions**

In `server/src/store.ts`, after `getMessageStats`, add:

```ts
function threadKey(accountId: string, threadType: StoredMessageThreadType, threadId: string): string {
    return `${accountId}:${threadType}:${threadId}`;
}

function getThreadState(
    data: StoreData,
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
): StoredMessageThreadState | undefined {
    return data.messageThreadStates.find(
        (item) => item.account_id === accountId && item.thread_type === threadType && item.thread_id === threadId,
    );
}

function getMessageTime(message: StoredSyncedMessage): string | undefined {
    return message.sent_at ?? (message.timestamp ? new Date(message.timestamp).toISOString() : undefined) ?? message.synced_at;
}

function conversationMatchesQuery(summary: StoredMessageConversationSummary, q?: string): boolean {
    const query = q?.trim().toLowerCase();
    if (!query) return true;
    const latest = summary.latest_message;
    const haystack = [
        summary.account_id,
        summary.thread_id,
        summary.thread_type,
        summary.thread_label,
        latest?.sender_name,
        latest?.sender_id,
        latest?.message_text,
        summary.tags?.join(" "),
        summary.note,
    ].filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(query);
}

export function getMessageThreadState(
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
): StoredMessageThreadState | undefined {
    return getThreadState(get(), accountId, threadType, threadId);
}

export function updateMessageThreadState(
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
    patch: Partial<Pick<StoredMessageThreadState, "handled" | "pinned" | "tags" | "note" | "handled_by">>,
): StoredMessageThreadState {
    const d = get();
    const now = new Date().toISOString();
    const existing = getThreadState(d, accountId, threadType, threadId);
    const next: StoredMessageThreadState = {
        account_id: accountId,
        thread_id: threadId,
        thread_type: threadType,
        handled: patch.handled ?? existing?.handled ?? false,
        pinned: patch.pinned ?? existing?.pinned,
        tags: patch.tags ?? existing?.tags,
        note: patch.note ?? existing?.note,
        handled_by: patch.handled_by ?? existing?.handled_by,
        handled_at: patch.handled === true ? now : patch.handled === false ? undefined : existing?.handled_at,
        updated_at: now,
    };
    d.messageThreadStates = upsertBy(
        d.messageThreadStates,
        next,
        (item) => item.account_id === accountId && item.thread_type === threadType && item.thread_id === threadId,
    );
    flush();
    return next;
}

export function loadMessageConversations(filters: StoredMessageConversationFilters = {}): StoredMessageListResult & {
    items: StoredMessageConversationSummary[];
} {
    const limit = normalizeMessageLimit(filters.limit);
    const offset = Math.max(0, Math.floor(filters.offset ?? 0));
    const grouped = new Map<string, StoredSyncedMessage[]>();

    for (const message of get().messages) {
        if (message.hidden) continue;
        if (filters.accountId && message.account_id !== filters.accountId) continue;
        if (filters.threadType && message.thread_type !== filters.threadType) continue;
        const key = threadKey(message.account_id, message.thread_type, message.thread_id);
        const list = grouped.get(key) ?? [];
        list.push(message);
        grouped.set(key, list);
    }

    const summaries = Array.from(grouped.values()).map((messages) => {
        const sorted = messages.slice().sort((left, right) => getMessageSortValue(right) - getMessageSortValue(left));
        const latest = sorted[0];
        const state = getThreadState(get(), latest.account_id, latest.thread_type, latest.thread_id);
        const inbound = sorted.filter((item) => item.direction === "inbound");
        const outbound = sorted.filter((item) => item.direction === "outbound");
        const latestInbound = inbound.slice().sort((left, right) => getMessageSortValue(right) - getMessageSortValue(left))[0];
        const latestOutbound = outbound.slice().sort((left, right) => getMessageSortValue(right) - getMessageSortValue(left))[0];
        const handled = !!state?.handled && (!state.handled_at || !latestInbound?.sent_at || latestInbound.sent_at <= state.handled_at);
        return {
            account_id: latest.account_id,
            thread_id: latest.thread_id,
            thread_type: latest.thread_type,
            thread_key: threadKey(latest.account_id, latest.thread_type, latest.thread_id),
            handled,
            pinned: state?.pinned,
            tags: state?.tags,
            note: state?.note,
            message_count: sorted.length,
            inbound_count: inbound.length,
            outbound_count: outbound.length,
            unhandled_count: handled ? 0 : inbound.length,
            latest_message: latest,
            latest_message_at: getMessageTime(latest),
            latest_inbound_at: latestInbound ? getMessageTime(latestInbound) : undefined,
            latest_outbound_at: latestOutbound ? getMessageTime(latestOutbound) : undefined,
            thread_label: latest.sender_name,
        } satisfies StoredMessageConversationSummary;
    }).filter((summary) => {
        if (filters.status === "handled" && !summary.handled) return false;
        if (filters.status === "unhandled" && summary.handled) return false;
        if (filters.pinned !== undefined && !!summary.pinned !== filters.pinned) return false;
        return conversationMatchesQuery(summary, filters.q);
    }).sort((left, right) => {
        if (!!left.pinned !== !!right.pinned) return left.pinned ? -1 : 1;
        return String(right.latest_message_at ?? "").localeCompare(String(left.latest_message_at ?? ""));
    });

    return {
        items: summaries.slice(offset, offset + limit),
        total: summaries.length,
    };
}
```

- [ ] **Step 4: Write store verification script**

Create `scripts/check-chat-inbox-store.ts`:

```ts
import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const dir = join(tmpdir(), `zca-chat-inbox-store-${Date.now()}`);
process.env.DATA_DIR = dir;

const store = await import("../server/src/store.ts");

const accountId = "bot1";
const threadId = "thread-a";

store.saveSyncedMessages([
    {
        message_id: "m1",
        account_id: accountId,
        thread_id: threadId,
        thread_type: "user",
        direction: "inbound",
        sender_id: "u1",
        sender_name: "Khach A",
        message_text: "Xin chao",
        sent_at: "2026-05-26T01:00:00.000Z",
        synced_at: "2026-05-26T01:00:00.000Z",
        updated_at: "2026-05-26T01:00:00.000Z",
    },
]);

let result = store.loadMessageConversations({ status: "unhandled" });
assert.equal(result.total, 1);
assert.equal(result.items[0].account_id, accountId);
assert.equal(result.items[0].thread_id, threadId);
assert.equal(result.items[0].handled, false);
assert.equal(result.items[0].unhandled_count, 1);

store.updateMessageThreadState(accountId, "user", threadId, { handled: true });
result = store.loadMessageConversations({ status: "handled" });
assert.equal(result.total, 1);
assert.equal(result.items[0].handled, true);

store.saveSyncedMessages([
    {
        message_id: "m2",
        account_id: accountId,
        thread_id: threadId,
        thread_type: "user",
        direction: "inbound",
        sender_id: "u1",
        sender_name: "Khach A",
        message_text: "Tin moi",
        sent_at: "2026-05-26T02:00:00.000Z",
        synced_at: "2026-05-26T02:00:00.000Z",
        updated_at: "2026-05-26T02:00:00.000Z",
    },
]);

result = store.loadMessageConversations({ status: "unhandled" });
assert.equal(result.total, 1);
assert.equal(result.items[0].handled, false);

rmSync(dir, { recursive: true, force: true });
console.log("chat inbox store checks passed");
```

- [ ] **Step 5: Run store verification**

Run:

```bash
node --experimental-strip-types scripts/check-chat-inbox-store.ts
```

Expected:

```text
chat inbox store checks passed
```

- [ ] **Step 6: Commit store changes**

Run:

```bash
git add server/src/store.ts scripts/check-chat-inbox-store.ts
git commit -m "feat: add chat inbox conversation store"
```

## Task 2: Inbox Message Routes And AI Suggestion Helper

**Files:**
- Modify: `server/src/routes/messages.ts`
- Modify: `server/src/chat.ts`
- Create: `scripts/check-chat-inbox-routes.ts`

- [ ] **Step 1: Add route imports**

In `server/src/routes/messages.ts`, extend the store imports:

```ts
getMessageThreadState,
loadMessageConversations,
updateMessageThreadState,
type StoredMessageConversationFilters,
```

Also import `normalizeStoredMessage`:

```ts
import { normalizeStoredMessage, normalizeStoredMessages } from "../messages.ts";
```

- [ ] **Step 2: Add route schemas**

Below `UpdateMessageSchema`, add:

```ts
const ThreadStateSchema = z.object({
    handled: z.boolean().optional(),
    pinned: z.boolean().optional(),
    tags: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
    note: z.string().max(500).optional(),
    handledBy: z.string().trim().max(80).optional(),
});

const SendTextSchema = z.object({
    text: z.string().trim().min(1).max(5000),
});

const AiSuggestSchema = z.object({
    instruction: z.string().trim().max(1000).optional(),
});

function parseThreadTypeParam(value: string): StoredMessageThreadType | null {
    return value === "user" || value === "group" ? value : null;
}
```

- [ ] **Step 3: Add conversation list route before `/:accountId` route**

Place this before `app.use("/:accountId", sessionMiddleware)` if it does not require a session, or before `app.get("/:accountId", ...)` if middleware order is already fixed:

```ts
app.get("/inbox/conversations", (c) => {
    const threadType = c.req.query("threadType");
    const status = c.req.query("status");
    const pinned = parseBoolean(c.req.query("pinned"));
    const filters: StoredMessageConversationFilters = {
        accountId: c.req.query("accountId"),
        threadType: threadType === "user" || threadType === "group" ? threadType : undefined,
        status: status === "handled" || status === "unhandled" || status === "all" ? status : undefined,
        q: c.req.query("q"),
        pinned,
        limit: Number(c.req.query("limit") ?? 80),
        offset: Number(c.req.query("offset") ?? 0),
    };
    const result = loadMessageConversations(filters);
    return c.json({ ok: true, data: { ...result, limit: filters.limit ?? 80, offset: filters.offset ?? 0 } });
});
```

- [ ] **Step 4: Add thread list and state routes**

Before `app.patch("/:accountId/:messageId", ...)`, add:

```ts
app.get("/:accountId/thread/:threadType/:threadId", (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid thread type" }, 400);
    const threadId = c.req.param("threadId");
    const limit = Number(c.req.query("limit") ?? 100);
    const offset = Number(c.req.query("offset") ?? 0);
    const result = loadMessages({
        accountId,
        threadId,
        threadType,
        includeHidden: parseBoolean(c.req.query("includeHidden")),
        limit,
        offset,
    });
    return c.json({
        ok: true,
        data: {
            ...result,
            state: getMessageThreadState(accountId, threadType, threadId),
            limit,
            offset,
        },
    });
});

app.patch("/:accountId/thread/:threadType/:threadId", async (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid thread type" }, 400);
    const threadId = c.req.param("threadId");
    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON body" }, 400); }
    const parsed = ThreadStateSchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);
    const state = updateMessageThreadState(accountId, threadType, threadId, {
        handled: parsed.data.handled,
        pinned: parsed.data.pinned,
        tags: parsed.data.tags,
        note: parsed.data.note,
        handled_by: parsed.data.handledBy,
    });
    return c.json({ ok: true, data: state });
});
```

- [ ] **Step 5: Add send text route**

Before `app.patch("/:accountId/:messageId", ...)`, add:

```ts
app.post("/:accountId/thread/:threadType/:threadId/send", async (c) => {
    const accountId = c.req.param("accountId");
    const api = c.get("api");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid thread type" }, 400);
    const threadId = c.req.param("threadId");
    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON body" }, 400); }
    const parsed = SendTextSchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    try {
        const threadTypeCode = threadType === "group" ? 1 : 0;
        const response = await api.sendMessage({ msg: parsed.data.text }, threadId, threadTypeCode);
        const session = getSession(accountId);
        const normalized = normalizeStoredMessage(accountId, session?.ownId, {
            data: {
                uidFrom: "0",
                idTo: threadId,
                msg: parsed.data.text,
                ts: Date.now(),
                msgType: "webchat",
                content: parsed.data.text,
                ...(response && typeof response === "object" ? response : {}),
            },
            threadId,
            type: threadType,
            isSelf: true,
        }, threadType);
        const saved = normalized ? saveSyncedMessages([normalized]).items[0] : undefined;
        return c.json({ ok: true, data: { response, message: saved } });
    } catch (err) {
        return c.json({ ok: false, error: err instanceof Error ? err.message : String(err) }, 500);
    }
});
```

- [ ] **Step 6: Add AI suggestion helper and route**

In `server/src/chat.ts`, import the message types:

```ts
import type { StoredMessageThreadType, StoredSyncedMessage } from "./store.ts";
```

Below `AgentLoopContext`, add:

```ts
export interface ConversationReplySuggestionInput {
    accountId: string;
    threadType: StoredMessageThreadType;
    threadId: string;
    messages: StoredSyncedMessage[];
    instruction?: string;
}
```

Above `agentLoop`, add:

```ts
export async function suggestConversationReply(input: ConversationReplySuggestionInput): Promise<string> {
    const recent = input.messages
        .slice()
        .sort((left, right) => String(left.sent_at ?? left.synced_at).localeCompare(String(right.sent_at ?? right.synced_at)))
        .slice(-20)
        .map((message) => {
            const speaker = message.direction === "outbound" ? "Nhan vien" : (message.sender_name || message.sender_id || "Khach");
            return `${speaker}: ${message.message_text || `[${message.content_kind || message.message_type || "non-text"}]`}`;
        })
        .join("\n");

    const { message } = await callOllama([
        {
            role: "system",
            content:
                "Bạn là trợ lý CSKH Zalo. Viết một câu trả lời tiếng Việt ngắn gọn, lịch sự, rõ ý. "
                + "Không tự nhận đã gửi tin. Không thêm markdown. Chỉ trả về nội dung tin nhắn đề xuất.",
        },
        {
            role: "user",
            content:
                `Account: ${input.accountId}\nThread: ${input.threadType}/${input.threadId}\n`
                + (input.instruction ? `Yêu cầu thêm: ${input.instruction}\n` : "")
                + `Hội thoại gần đây:\n${recent || "(chưa có tin nhắn)"}`,
        },
    ], []);

    return (message.content || "").trim();
}
```

In `server/src/routes/messages.ts`, add the import:

```ts
import { suggestConversationReply } from "../chat.ts";
```

Then add the route before `app.patch("/:accountId/:messageId", ...)`:

```ts
app.post("/:accountId/thread/:threadType/:threadId/ai-suggest", async (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid thread type" }, 400);
    const threadId = c.req.param("threadId");
    let body: unknown;
    try { body = await c.req.json(); } catch { body = {}; }
    const parsed = AiSuggestSchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);
    const messages = loadMessages({ accountId, threadId, threadType, includeHidden: false, limit: 30 }).items;
    try {
        const text = await suggestConversationReply({ accountId, threadType, threadId, messages, instruction: parsed.data.instruction });
        return c.json({ ok: true, data: { text } });
    } catch (err) {
        return c.json({ ok: false, error: err instanceof Error ? err.message : String(err) }, 500);
    }
});
```

- [ ] **Step 7: Write route verification script**

Create `scripts/check-chat-inbox-routes.ts`:

```ts
import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const dir = join(tmpdir(), `zca-chat-inbox-routes-${Date.now()}`);
process.env.DATA_DIR = dir;

const store = await import("../server/src/store.ts");
const messagesRouter = (await import("../server/src/routes/messages.ts")).default;

store.saveSyncedMessages([
    {
        message_id: "r1",
        account_id: "bot1",
        thread_id: "u1",
        thread_type: "user",
        direction: "inbound",
        sender_id: "u1",
        sender_name: "Khach Route",
        message_text: "Can tu van",
        sent_at: "2026-05-26T01:00:00.000Z",
        synced_at: "2026-05-26T01:00:00.000Z",
        updated_at: "2026-05-26T01:00:00.000Z",
    },
]);

let res = await messagesRouter.request("/inbox/conversations?status=unhandled");
let json = await res.json();
assert.equal(res.status, 200);
assert.equal(json.ok, true);
assert.equal(json.data.total, 1);

res = await messagesRouter.request("/bot1/thread/user/u1", { method: "GET" });
json = await res.json();
assert.equal(json.ok, true);
assert.equal(json.data.items.length, 1);

res = await messagesRouter.request("/bot1/thread/user/u1", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ handled: true, note: "Da xu ly" }),
});
json = await res.json();
assert.equal(json.ok, true);
assert.equal(json.data.handled, true);
assert.equal(json.data.note, "Da xu ly");

res = await messagesRouter.request("/inbox/conversations?status=handled");
json = await res.json();
assert.equal(json.ok, true);
assert.equal(json.data.total, 1);

rmSync(dir, { recursive: true, force: true });
console.log("chat inbox route checks passed");
```

- [ ] **Step 8: Run route verification**

Run:

```bash
node --experimental-strip-types scripts/check-chat-inbox-routes.ts
```

Expected:

```text
chat inbox route checks passed
```

- [ ] **Step 9: Commit route and AI helper changes**

Run:

```bash
git add server/src/routes/messages.ts server/src/chat.ts scripts/check-chat-inbox-routes.ts
git commit -m "feat: add chat inbox message routes"
```

## Task 3: Replace Chat UI With Inbox Layout

**Files:**
- Modify: `server/src/ui.ts`

- [ ] **Step 1: Replace Chat panel markup**

Replace the existing `panel-chat` HTML block in `server/src/ui.ts` with:

```html
<div id="panel-chat" class="hidden flex-1 flex-col overflow-hidden">
  <div class="chat-inbox-shell">
    <aside class="chat-filter-rail">
      <div class="chat-rail-head">
        <div>
          <div class="chat-rail-title">Inbox</div>
          <div id="chatInboxMeta" class="chat-rail-subtitle">Đang tải hội thoại...</div>
        </div>
        <button onclick="refreshChatInbox()" class="utility-action text-xs px-3 py-1.5">Làm mới</button>
      </div>
      <select id="chatInboxAccountFilter" onchange="setChatInboxFilter('accountId', this.value)" class="chat-field">
        <option value="">Tất cả tài khoản</option>
      </select>
      <div class="chat-segments" role="tablist" aria-label="Trạng thái xử lý">
        <button id="chatInboxStatus-unhandled" onclick="setChatInboxFilter('status', 'unhandled')" class="active">Chưa xử lý</button>
        <button id="chatInboxStatus-handled" onclick="setChatInboxFilter('status', 'handled')">Đã xử lý</button>
        <button id="chatInboxStatus-all" onclick="setChatInboxFilter('status', 'all')">Tất cả</button>
      </div>
      <div class="chat-segments" role="tablist" aria-label="Loại hội thoại">
        <button id="chatInboxType-all" onclick="setChatInboxFilter('threadType', '')" class="active">Tất cả</button>
        <button id="chatInboxType-user" onclick="setChatInboxFilter('threadType', 'user')">DM</button>
        <button id="chatInboxType-group" onclick="setChatInboxFilter('threadType', 'group')">Nhóm</button>
      </div>
      <input id="chatInboxSearch" oninput="debouncedRefreshChatInbox()" class="chat-field" placeholder="Tìm hội thoại, nội dung, ID..." />
      <div id="chatListenerAccounts" class="chat-listener-list"></div>
    </aside>

    <section class="chat-conversation-list">
      <div class="chat-list-head">
        <div class="chat-list-title">Hội thoại</div>
        <button onclick="syncRecentForSelectedChatAccount()" class="utility-action text-xs px-3 py-1.5">Đồng bộ gần đây</button>
      </div>
      <div id="chatConversationList" class="chat-conversation-items"></div>
    </section>

    <section id="chatConversationWorkspace" class="chat-workspace">
      <div class="chat-empty-workspace">
        <div class="text-lg font-semibold text-white">Chọn một hội thoại</div>
        <div class="text-sm text-gray-500 mt-2">Tin nhắn realtime và dữ liệu đã lưu sẽ hiển thị tại đây.</div>
      </div>
    </section>
  </div>
</div>
```

- [ ] **Step 2: Add CSS**

Add to the existing `<style>` section:

```css
.chat-inbox-shell { display:grid; grid-template-columns: 280px minmax(300px, 380px) minmax(0, 1fr); min-height:0; height:100%; background:var(--app-bg); }
.chat-filter-rail, .chat-conversation-list, .chat-workspace { min-height:0; overflow:hidden; border-color:var(--border-soft); }
.chat-filter-rail { border-right:1px solid var(--border-soft); padding:14px; display:flex; flex-direction:column; gap:12px; background:rgba(12,17,25,.78); }
.chat-conversation-list { border-right:1px solid var(--border-soft); display:flex; flex-direction:column; background:rgba(10,15,23,.9); }
.chat-workspace { display:flex; flex-direction:column; background:radial-gradient(ellipse at top left, rgba(47,125,246,.055), transparent 34rem), var(--app-bg-soft); }
.chat-rail-head, .chat-list-head, .chat-workspace-head { display:flex; align-items:center; justify-content:space-between; gap:10px; }
.chat-rail-title, .chat-list-title { font-size:14px; font-weight:700; color:var(--text-strong); }
.chat-rail-subtitle { margin-top:2px; font-size:12px; color:var(--text-muted); }
.chat-field { width:100%; border:1px solid var(--border-soft); background:rgba(255,255,255,.045); border-radius:10px; padding:9px 10px; color:var(--text); font-size:13px; }
.chat-segments { display:flex; gap:6px; flex-wrap:wrap; }
.chat-segments button { border:1px solid var(--border-soft); background:rgba(255,255,255,.035); color:var(--text-muted); border-radius:999px; padding:7px 10px; font-size:12px; }
.chat-segments button.active { color:#fff; border-color:rgba(94,161,255,.45); background:rgba(47,125,246,.24); }
.chat-listener-list { display:flex; flex-direction:column; gap:8px; overflow:auto; min-height:0; }
.chat-listener-card { border:1px solid var(--border-soft); background:rgba(255,255,255,.035); border-radius:12px; padding:10px; font-size:12px; color:var(--text-muted); }
.chat-conversation-items { overflow:auto; min-height:0; }
.chat-conversation-row { width:100%; text-align:left; display:block; border-bottom:1px solid var(--border-soft); padding:12px 14px; background:transparent; color:var(--text); }
.chat-conversation-row:hover, .chat-conversation-row.active { background:rgba(47,125,246,.12); }
.chat-row-top { display:flex; align-items:center; gap:8px; min-width:0; }
.chat-row-title { flex:1; min-width:0; font-size:13px; font-weight:700; color:var(--text-strong); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.chat-row-preview { margin-top:6px; color:var(--text-muted); font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.chat-badge { display:inline-flex; align-items:center; border:1px solid var(--border-soft); border-radius:999px; padding:2px 7px; font-size:11px; color:var(--text-muted); }
.chat-message-list { flex:1; overflow:auto; padding:18px; display:flex; flex-direction:column; gap:10px; }
.chat-message-bubble { max-width:min(680px, 78%); border:1px solid var(--border-soft); border-radius:14px; padding:10px 12px; font-size:13px; line-height:1.5; }
.chat-message-bubble.inbound { align-self:flex-start; background:rgba(255,255,255,.045); }
.chat-message-bubble.outbound { align-self:flex-end; background:rgba(47,125,246,.16); border-color:rgba(94,161,255,.35); }
.chat-composer { border-top:1px solid var(--border-soft); padding:12px; display:grid; gap:8px; background:rgba(12,17,25,.88); }
.chat-composer textarea { min-height:84px; resize:vertical; }
.chat-empty-workspace { margin:auto; text-align:center; padding:24px; }
@media (max-width: 1024px) { .chat-inbox-shell { grid-template-columns: 240px minmax(280px, 340px) minmax(0, 1fr); } }
@media (max-width: 820px) { .chat-inbox-shell { grid-template-columns:1fr; } .chat-filter-rail { max-height:220px; border-right:0; border-bottom:1px solid var(--border-soft); } .chat-conversation-list { min-height:280px; border-right:0; border-bottom:1px solid var(--border-soft); } .chat-workspace { min-height:520px; } }
```

- [ ] **Step 3: Commit markup/CSS**

Run:

```bash
git add server/src/ui.ts
git commit -m "feat: add chat inbox layout"
```

## Task 4: Chat Inbox Frontend Logic

**Files:**
- Modify: `server/src/ui.ts`

- [ ] **Step 1: Add state variables**

Near the current chat state variables, add:

```js
let chatInboxFilter = { accountId: '', status: 'unhandled', threadType: '', q: '' };
let chatInboxConversations = [];
let chatInboxSelected = null;
let chatInboxMessages = [];
let chatInboxRefreshTimer = null;
let chatInboxListenerSources = {};
let chatInboxListenerStatus = {};
```

- [ ] **Step 2: Add rendering and fetching helpers**

Add before the existing chat history functions:

```js
function chatThreadKey(item) {
  return item ? [item.account_id, item.thread_type, item.thread_id].join(':') : '';
}

function renderChatInboxAccounts() {
  const filter = document.getElementById('chatInboxAccountFilter');
  if (!filter) return;
  const cur = filter.value;
  filter.innerHTML = '<option value="">Tất cả tài khoản</option>' + accountsCache.map((account) =>
    '<option value="' + escHtml(account.accountId) + '">' + escHtml(getAccountPrimaryLabel(account)) + '</option>'
  ).join('');
  filter.value = accountsCache.some((account) => account.accountId === cur) ? cur : '';
}

function renderChatListenerAccounts() {
  const el = document.getElementById('chatListenerAccounts');
  if (!el) return;
  el.innerHTML = accountsCache.length ? accountsCache.map((account) => {
    const status = chatInboxListenerStatus[account.accountId] || { state: 'idle', message: 'Chưa kết nối' };
    const cls = status.state === 'online' ? 'text-emerald-300' : status.state === 'error' ? 'text-red-300' : 'text-amber-300';
    return '<div class="chat-listener-card">' +
      '<div class="flex items-center justify-between gap-2">' +
        '<span class="font-semibold text-white truncate">' + escHtml(getAccountPrimaryLabel(account)) + '</span>' +
        '<span class="' + cls + '">' + escHtml(status.state) + '</span>' +
      '</div>' +
      '<div class="mt-1 truncate">' + escHtml(status.message || '') + '</div>' +
    '</div>';
  }).join('') : '<div class="chat-listener-card">Chưa có tài khoản.</div>';
}

async function refreshChatInbox() {
  const params = new URLSearchParams();
  if (chatInboxFilter.accountId) params.set('accountId', chatInboxFilter.accountId);
  if (chatInboxFilter.status && chatInboxFilter.status !== 'all') params.set('status', chatInboxFilter.status);
  if (chatInboxFilter.threadType) params.set('threadType', chatInboxFilter.threadType);
  if (chatInboxFilter.q) params.set('q', chatInboxFilter.q);
  params.set('limit', '100');
  const r = await fetch('/messages/inbox/conversations?' + params.toString());
  const d = await r.json();
  chatInboxConversations = d.ok ? (d.data.items || []) : [];
  renderChatConversationList();
  document.getElementById('chatInboxMeta').textContent = d.ok
    ? chatInboxConversations.length + ' hội thoại'
    : 'Lỗi tải hội thoại';
}

function renderChatConversationList() {
  const el = document.getElementById('chatConversationList');
  if (!el) return;
  if (!chatInboxConversations.length) {
    el.innerHTML = '<div class="p-5 text-sm text-gray-500">Chưa có hội thoại phù hợp.</div>';
    return;
  }
  const activeKey = chatThreadKey(chatInboxSelected);
  el.innerHTML = chatInboxConversations.map((item) => {
    const key = chatThreadKey(item);
    const latest = item.latest_message || {};
    const account = getAccountById(item.account_id) || { accountId: item.account_id };
    return '<button class="chat-conversation-row ' + (key === activeKey ? 'active' : '') + '" onclick="selectChatConversation(&quot;' + escHtml(item.account_id) + '&quot;,&quot;' + escHtml(item.thread_type) + '&quot;,&quot;' + escHtml(item.thread_id) + '&quot;)">' +
      '<div class="chat-row-top">' +
        '<span class="chat-row-title">' + escHtml(item.thread_label || latest.sender_name || item.thread_id) + '</span>' +
        '<span class="chat-badge">' + escHtml(getAccountPrimaryLabel(account)) + '</span>' +
      '</div>' +
      '<div class="mt-2 flex items-center gap-2">' +
        '<span class="chat-badge">' + (item.thread_type === 'group' ? 'Nhóm' : 'DM') + '</span>' +
        '<span class="chat-badge">' + (item.handled ? 'Đã xử lý' : ('Chưa xử lý ' + (item.unhandled_count || ''))) + '</span>' +
        '<span class="ml-auto text-xs text-gray-500">' + escHtml(formatDateTime(item.latest_message_at)) + '</span>' +
      '</div>' +
      '<div class="chat-row-preview">' + escHtml(latest.message_text || '[' + (latest.content_kind || latest.message_type || 'non-text') + ']') + '</div>' +
    '</button>';
  }).join('');
}
```

- [ ] **Step 3: Add conversation selection and workspace**

Add:

```js
async function selectChatConversation(accountId, threadType, threadId) {
  chatInboxSelected = { account_id: accountId, thread_type: threadType, thread_id: threadId };
  renderChatConversationList();
  const r = await fetch('/messages/' + encodeURIComponent(accountId) + '/thread/' + encodeURIComponent(threadType) + '/' + encodeURIComponent(threadId) + '?limit=120');
  const d = await r.json();
  chatInboxMessages = d.ok ? (d.data.items || []) : [];
  renderChatWorkspace(d.ok ? d.data.state : null);
}

function renderChatWorkspace(state) {
  const el = document.getElementById('chatConversationWorkspace');
  if (!el || !chatInboxSelected) return;
  const account = getAccountById(chatInboxSelected.account_id) || { accountId: chatInboxSelected.account_id };
  el.innerHTML =
    '<div class="chat-workspace-head px-4 py-3 border-b border-gray-800">' +
      '<div class="min-w-0">' +
        '<div class="font-semibold text-white truncate">' + escHtml(chatInboxSelected.thread_id) + '</div>' +
        '<div class="text-xs text-gray-500">' + escHtml(getAccountPrimaryLabel(account)) + ' · ' + escHtml(chatInboxSelected.thread_type === 'group' ? 'Nhóm' : 'DM') + '</div>' +
      '</div>' +
      '<div class="flex gap-2 flex-wrap justify-end">' +
        '<button onclick="toggleChatConversationHandled()" class="utility-action text-xs px-3 py-1">' + (state?.handled ? 'Đánh dấu chưa xử lý' : 'Đánh dấu đã xử lý') + '</button>' +
        '<button onclick="saveSelectedChatToCrm()" class="utility-action text-xs px-3 py-1">Lưu CRM</button>' +
      '</div>' +
    '</div>' +
    '<div id="chatMessageTimeline" class="chat-message-list">' + renderChatMessageTimeline() + '</div>' +
    '<div class="chat-composer">' +
      '<textarea id="chatInboxComposer" class="chat-field" placeholder="Nhập nội dung trả lời..."></textarea>' +
      '<div class="flex items-center gap-2 flex-wrap">' +
        '<button onclick="suggestChatReply()" id="chatSuggestBtn" class="utility-action text-xs px-3 py-2">Gợi ý trả lời</button>' +
        '<button onclick="sendChatInboxReply()" id="chatInboxSendBtn" class="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-4 py-2 text-sm font-semibold">Gửi</button>' +
        '<span id="chatInboxStatusText" class="text-xs text-gray-500"></span>' +
      '</div>' +
    '</div>';
}

function renderChatMessageTimeline() {
  if (!chatInboxMessages.length) return '<div class="text-sm text-gray-500 m-auto">Chưa có tin nhắn trong hội thoại này.</div>';
  return chatInboxMessages.slice().reverse().map((message) =>
    '<div class="chat-message-bubble ' + (message.direction === 'outbound' ? 'outbound' : 'inbound') + '">' +
      '<div class="text-xs text-gray-500 mb-1">' + escHtml(message.sender_name || message.sender_id || (message.direction === 'outbound' ? 'Bạn' : 'Khách')) + ' · ' + escHtml(formatDateTime(message.sent_at || message.synced_at)) + '</div>' +
      '<div class="whitespace-pre-wrap break-words">' + escHtml(message.message_text || '[' + (message.content_kind || message.message_type || 'non-text') + ']') + '</div>' +
    '</div>'
  ).join('');
}
```

- [ ] **Step 4: Add actions**

Add:

```js
function setChatInboxFilter(key, value) {
  chatInboxFilter[key] = value;
  document.querySelectorAll('[id^="chatInboxStatus-"]').forEach((el) => el.classList.remove('active'));
  document.getElementById('chatInboxStatus-' + (chatInboxFilter.status || 'all'))?.classList.add('active');
  document.querySelectorAll('[id^="chatInboxType-"]').forEach((el) => el.classList.remove('active'));
  document.getElementById('chatInboxType-' + (chatInboxFilter.threadType || 'all'))?.classList.add('active');
  refreshChatInbox();
}

function debouncedRefreshChatInbox() {
  clearTimeout(chatInboxRefreshTimer);
  chatInboxFilter.q = document.getElementById('chatInboxSearch')?.value.trim() || '';
  chatInboxRefreshTimer = setTimeout(refreshChatInbox, 250);
}

async function toggleChatConversationHandled() {
  if (!chatInboxSelected) return;
  const current = chatInboxConversations.find((item) => chatThreadKey(item) === chatThreadKey(chatInboxSelected));
  const handled = !current?.handled;
  await fetch('/messages/' + encodeURIComponent(chatInboxSelected.account_id) + '/thread/' + encodeURIComponent(chatInboxSelected.thread_type) + '/' + encodeURIComponent(chatInboxSelected.thread_id), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ handled }),
  });
  await refreshChatInbox();
  await selectChatConversation(chatInboxSelected.account_id, chatInboxSelected.thread_type, chatInboxSelected.thread_id);
}

async function sendChatInboxReply() {
  if (!chatInboxSelected) return;
  const input = document.getElementById('chatInboxComposer');
  const status = document.getElementById('chatInboxStatusText');
  const text = input.value.trim();
  if (!text) return;
  status.textContent = 'Đang gửi...';
  const r = await fetch('/messages/' + encodeURIComponent(chatInboxSelected.account_id) + '/thread/' + encodeURIComponent(chatInboxSelected.thread_type) + '/' + encodeURIComponent(chatInboxSelected.thread_id) + '/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  const d = await r.json();
  if (!d.ok) { status.textContent = 'Gửi lỗi: ' + (d.error || 'Không rõ'); return; }
  input.value = '';
  status.textContent = 'Đã gửi.';
  await refreshChatInbox();
  await selectChatConversation(chatInboxSelected.account_id, chatInboxSelected.thread_type, chatInboxSelected.thread_id);
}

async function suggestChatReply() {
  if (!chatInboxSelected) return;
  const btn = document.getElementById('chatSuggestBtn');
  const status = document.getElementById('chatInboxStatusText');
  btn.disabled = true;
  status.textContent = 'AI đang gợi ý...';
  try {
    const r = await fetch('/messages/' + encodeURIComponent(chatInboxSelected.account_id) + '/thread/' + encodeURIComponent(chatInboxSelected.thread_type) + '/' + encodeURIComponent(chatInboxSelected.thread_id) + '/ai-suggest', { method: 'POST' });
    const d = await r.json();
    if (!d.ok) throw new Error(d.error || 'Không gợi ý được');
    document.getElementById('chatInboxComposer').value = d.data.text || '';
    status.textContent = 'Đã điền gợi ý.';
  } catch (e) {
    status.textContent = 'AI lỗi: ' + e.message;
  } finally {
    btn.disabled = false;
  }
}
```

- [ ] **Step 5: Add listener startup**

Add:

```js
function startChatInboxListeners() {
  for (const account of accountsCache) {
    if (chatInboxListenerSources[account.accountId]) continue;
    chatInboxListenerStatus[account.accountId] = { state: 'connecting', message: 'Đang kết nối listener' };
    renderChatListenerAccounts();
    const es = new EventSource('/api/' + encodeURIComponent(account.accountId) + '/listen');
    chatInboxListenerSources[account.accountId] = es;
    es.addEventListener('ready', (event) => {
      chatInboxListenerStatus[account.accountId] = { state: 'online', message: JSON.parse(event.data).message || 'Online' };
      renderChatListenerAccounts();
    });
    ['message', 'old_messages', 'group_event', 'friend_event'].forEach((name) => {
      es.addEventListener(name, () => {
        chatInboxListenerStatus[account.accountId] = { state: 'online', message: 'Vừa nhận ' + name };
        renderChatListenerAccounts();
        refreshChatInbox();
      });
    });
    es.onerror = () => {
      chatInboxListenerStatus[account.accountId] = { state: 'error', message: 'Listener mất kết nối' };
      renderChatListenerAccounts();
    };
  }
}
```

In `switchTab(name)`, when `name === 'chat'`, call:

```js
renderChatInboxAccounts();
renderChatListenerAccounts();
startChatInboxListeners();
refreshChatInbox();
```

- [ ] **Step 6: Remove primary Messages nav**

Remove the `Tin nhắn` tab button from main navigation. Keep `panel-messages` in the DOM as a hidden legacy support panel for this pass, remove `messages` from `CORE_TABS`, and do not expose a visible button.

- [ ] **Step 7: Commit frontend logic**

Run:

```bash
git add server/src/ui.ts
git commit -m "feat: wire chat inbox frontend"
```

## Task 5: Frontend Final Report And Validation

**Files:**
- Modify: `docs/FRONTEND_FINAL_REPORT.md`

- [ ] **Step 1: Run lint**

Run:

```bash
bun run lint
```

Expected: exit 0.

- [ ] **Step 2: Run typecheck**

Run:

```bash
bun run build:esm
```

Expected: exit 0.

- [ ] **Step 3: Run full build**

Run:

```bash
bun run build
```

Expected: exit 0 and `src/apis.ts` regenerated by `scripts/buildAPI.js`.

- [ ] **Step 4: Start server**

Run:

```bash
cd server
npm run start
```

Expected log:

```text
ZCA-JS server running at http://localhost:3324
  UI:      http://localhost:3324/ui
```

- [ ] **Step 5: Run browser QA**

Use Playwright or Browser plugin against `http://127.0.0.1:3324/ui`:

- viewport 390x844
- viewport 768x1024
- viewport 1440x900

Checks:

- `Chat` tab opens.
- `Tin nhắn` is not visible in primary nav.
- `Chat` shows account/filter rail, conversation list, and workspace.
- No horizontal overflow at required viewports.
- No console errors except the existing Tailwind CDN production warning.
- Empty state works when no account/messages are present.
- Existing stored messages, if present, render as conversations.

- [ ] **Step 6: Update final report**

Append this section to `docs/FRONTEND_FINAL_REPORT.md`:

```md
## Chat Inbox Operations Pass

Date: 2026-05-26

Request summary:

- Redesign `Chat` into a unified multi-account operations inbox.
- Fold message management and realtime listener behavior into Chat.

Implementation summary:

- Added conversation-level message store state and summaries.
- Added inbox conversation, thread, send, handled-state, and AI suggestion routes.
- Replaced Chat AI panel with a multi-account inbox layout.
- Added listener status and automatic listener SSE startup in Chat.
- Removed `Tin nhắn` from primary navigation after inbox replacement.

Files changed:

- `server/src/store.ts`
- `server/src/routes/messages.ts`
- `server/src/chat.ts`
- `server/src/ui.ts`
- `scripts/check-chat-inbox-store.ts`
- `scripts/check-chat-inbox-routes.ts`
- `docs/FRONTEND_FINAL_REPORT.md`

Validation:

- `node --experimental-strip-types scripts/check-chat-inbox-store.ts`: passed.
- `node --experimental-strip-types scripts/check-chat-inbox-routes.ts`: passed.
- `bun run lint`: passed.
- `bun run build:esm`: passed.
- `bun run build`: passed.
- Playwright/browser QA passed at 390x844, 768x1024, 1440x900.

Known limitations:

- Real Zalo credentialed send/listener behavior was not exercised unless credentials were provided.
- AI suggestion depends on the configured Ollama endpoint/API key.
- Existing Tailwind CDN production warning remains out of scope.
```

- [ ] **Step 7: Commit validation docs**

Run:

```bash
git add docs/FRONTEND_FINAL_REPORT.md docs/frontend-qa
git commit -m "docs: record chat inbox validation"
```

## Task 6: Final Review

**Files:**
- Review all changed files.

- [ ] **Step 1: Inspect git status**

Run:

```bash
git status --short
```

Expected: only intentional untracked/user files remain.

- [ ] **Step 2: Inspect final diff**

Run:

```bash
git diff --stat HEAD~6..HEAD
```

Expected: changes include store, route, chat helper, UI, scripts, and frontend report.

- [ ] **Step 3: Run final smoke commands**

Run:

```bash
node --experimental-strip-types scripts/check-chat-inbox-store.ts
node --experimental-strip-types scripts/check-chat-inbox-routes.ts
bun run lint
bun run build
```

Expected: all commands exit 0.

- [ ] **Step 4: Report completion**

Final response must include:

- changed files summary
- validation commands and results
- Playwright/browser viewport coverage
- known limitations
- local URL `http://localhost:3324/ui` if server remains running
