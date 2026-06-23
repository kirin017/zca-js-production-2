# UI Next Message Draft Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a safe server-persisted draft-and-preview panel to `/ui-next` `Tin nhắn` without enabling real sending.

**Architecture:** Store one current draft per `accountId:threadType:threadId` in the existing server store and expose
small `/messages/drafts/...` routes that do not require an active Zalo session. The React messages feature gets a pure
validator, a draft API wrapper, and a focused `DraftComposerPanel`; `MessagesPage` only coordinates selected
conversation state and draft load/save/delete actions.

**Tech Stack:** Hono, Zod, existing JSON store helpers, React 19, TypeScript, Vite, Vitest, Testing Library, existing
`apiRequest`, Playwright/browser QA, Bun build commands.

---

## Scope Check

This is one subsystem: current-message draft preparation inside the existing `/ui-next` `Tin nhắn` module. It does not
include real sending, send queues, bulk imports, template management, AI suggestions, or listener changes.

## Required Repo Instructions

Before implementing frontend changes, read these files in this order because `AGENTS.md` requires them for frontend
work:

1. `.codex/skills/frontend-audit.md`
2. `.codex/skills/design-system-builder.md`
3. `.codex/skills/responsive-ui.md`

After implementation and browser QA, read and apply:

1. `.codex/skills/visual-qa-playwright.md`
2. `.codex/skills/production-frontend.md`

Update `docs/FRONTEND_FINAL_REPORT.md` before completion. For this change, also add a short addendum to
`docs/FRONTEND_AUDIT.md` before coding because the user-facing `Tin nhắn` workflow changes.

## File Structure

- Modify `server/src/store.ts`: add `StoredMessageDraft`, normalize `messageDrafts`, and export get/save/delete helpers.
- Modify `server/src/routes/messages.ts`: add draft schemas and `GET`/`PUT`/`DELETE` routes under `/messages/drafts`.
- Create `scripts/check-ui-next-message-drafts-routes.ts`: backend route/store smoke test for draft persistence.
- Create `ui-next/src/features/messages/messageDraftTypes.ts`: draft, warning, template, and request types.
- Create `ui-next/src/features/messages/draftValidation.ts`: pure non-blocking warning generator.
- Create `ui-next/src/features/messages/draftValidation.test.ts`: validator tests.
- Create `ui-next/src/features/messages/messageDraftsApi.ts`: draft API wrapper.
- Create `ui-next/src/features/messages/messageDraftsApi.test.ts`: API wrapper tests.
- Create `ui-next/src/features/messages/DraftComposerPanel.tsx`: stepper, mock template select, editor, preview,
  checklist, save, delete, and empty/loading/error states.
- Create `ui-next/src/features/messages/DraftComposerPanel.test.tsx`: component behavior tests.
- Modify `ui-next/src/features/messages/MessagesPage.tsx`: replace local session-only draft textarea with server draft
  orchestration and `DraftComposerPanel`.
- Modify `ui-next/src/features/messages/MessagesPage.test.tsx`: update existing draft tests and add server draft tests.
- Modify `ui-next/src/styles.css`: scoped draft panel styles and responsive behavior.
- Modify `docs/FRONTEND_AUDIT.md`: add current audit addendum before frontend coding.
- Modify `docs/FRONTEND_FINAL_REPORT.md`: record implementation, commands, browser QA, and limitations after coding.

## Task 1: Backend Draft Store And Routes

**Files:**

- Modify: `server/src/store.ts`
- Modify: `server/src/routes/messages.ts`
- Create: `scripts/check-ui-next-message-drafts-routes.ts`

- [ ] **Step 1: Write the failing backend route check**

Create `scripts/check-ui-next-message-drafts-routes.ts`:

```ts
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-ui-next-message-drafts-"));
process.env.DATA_DIR = dataDir;

type ApiBody<T = unknown> = {
    ok?: boolean;
    error?: unknown;
    data?: T;
};

async function json<T>(response: Response): Promise<ApiBody<T>> {
    return (await response.json()) as ApiBody<T>;
}

try {
    const messagesRouter = (await import("../server/src/routes/messages.ts")).default;

    let response = await messagesRouter.request("/drafts/bot1/user/u1");
    assert.equal(response.status, 200);
    let body = await json<null>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data, null);

    response = await messagesRouter.request("/drafts/bot1/bad/u1", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "hello" }),
    });
    assert.equal(response.status, 400);

    response = await messagesRouter.request("/drafts/bot1/user/u1", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            content: "Xin chao {{ten_khach}}",
            templateId: "new-customer",
            warnings: [
                {
                    code: "placeholder",
                    severity: "warning",
                    message: "Còn placeholder chưa điền.",
                },
            ],
        }),
    });
    assert.equal(response.status, 200);
    body = await json<{
        accountId?: string;
        threadType?: string;
        threadId?: string;
        content?: string;
        templateId?: string;
        warnings?: unknown[];
        updatedAt?: string;
    }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.accountId, "bot1");
    assert.equal(body.data?.threadType, "user");
    assert.equal(body.data?.threadId, "u1");
    assert.equal(body.data?.content, "Xin chao {{ten_khach}}");
    assert.equal(body.data?.templateId, "new-customer");
    assert.equal(body.data?.warnings?.length, 1);
    assert.equal(typeof body.data?.updatedAt, "string");

    response = await messagesRouter.request("/drafts/bot1/user/u1");
    assert.equal(response.status, 200);
    body = await json<{ content?: string }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.content, "Xin chao {{ten_khach}}");

    response = await messagesRouter.request("/drafts/bot1/user/u1", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "Da sua lai", warnings: [] }),
    });
    assert.equal(response.status, 200);
    body = await json<{ content?: string; templateId?: string }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.content, "Da sua lai");
    assert.equal(body.data?.templateId, undefined);

    response = await messagesRouter.request("/drafts/bot1/group/u1");
    assert.equal(response.status, 200);
    body = await json<null>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data, null);

    response = await messagesRouter.request("/drafts/bot1/user/u1", { method: "DELETE" });
    assert.equal(response.status, 200);
    body = await json<{ deleted?: boolean }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.deleted, true);

    response = await messagesRouter.request("/drafts/bot1/user/u1");
    assert.equal(response.status, 200);
    body = await json<null>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data, null);

    console.log("ui-next message draft route checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
```

- [ ] **Step 2: Run the check and verify it fails**

Run:

```powershell
node --experimental-strip-types scripts/check-ui-next-message-drafts-routes.ts
```

Expected: fail on the first `GET /drafts/bot1/user/u1` assertion because the route does not exist yet.

- [ ] **Step 3: Add draft types and store helpers**

In `server/src/store.ts`, add these exported types near the existing message types:

```ts
export type StoredMessageDraftWarningCode = "placeholder" | "mojibake" | "generic_salutation" | "length";

export type StoredMessageDraftWarning = {
    code: StoredMessageDraftWarningCode;
    severity: "warning";
    message: string;
};

export type StoredMessageDraft = {
    accountId: string;
    threadType: StoredMessageThreadType;
    threadId: string;
    content: string;
    templateId?: string;
    warnings: StoredMessageDraftWarning[];
    updatedAt: string;
};
```

Add `messageDrafts` to `StoreData`:

```ts
type StoreData = {
    sessions: StoredSession[];
    proxies: StoredProxy[];
    accountSnapshots: StoredAccountSnapshot[];
    payments: StoredPayment[];
    botLogs: StoredBotLog[];
    botThreadMemories: StoredBotThreadMemory[];
    botUserMemories: StoredBotUserMemory[];
    messages: StoredSyncedMessage[];
    messageSyncRuns: StoredMessageSyncRun[];
    messageThreadStates: StoredMessageThreadState[];
    messageDrafts: StoredMessageDraft[];
    zaloAccounts: StoredZaloAccount[];
    profileSets: StoredProfileSet[];
    leadSources: StoredLeadSource[];
    phoneLeads: StoredPhoneLead[];
    groupCandidates: StoredGroupCandidate[];
    groupMembers: StoredGroupMember[];
    actionQueue: StoredActionQueueItem[];
    conversationEvents: StoredConversationEvent[];
    customerStageHistory: StoredCustomerStageHistory[];
    notifications: StoredNotification[];
    agentJobs: StoredAgentJob[];
    inviteTargetGroups: StoredInviteTargetGroup[];
    inviteSourceGroups: StoredInviteSourceGroup[];
    inviteCandidates: StoredInviteCandidate[];
    inviteEvents: StoredInviteEvent[];
};
```

Add `messageDrafts: []` in `emptyStoreData()` and normalize it in `normalizeStoreData()`:

```ts
messageDrafts: Array.isArray(data.messageDrafts) ? data.messageDrafts.filter(isStoredMessageDraft) : [],
```

Add these helpers near other store normalization helpers:

```ts
function isStoredMessageDraftWarning(value: unknown): value is StoredMessageDraftWarning {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const warning = value as Partial<StoredMessageDraftWarning>;
    return (
        (warning.code === "placeholder"
            || warning.code === "mojibake"
            || warning.code === "generic_salutation"
            || warning.code === "length")
        && warning.severity === "warning"
        && typeof warning.message === "string"
    );
}

function isStoredMessageDraft(value: unknown): value is StoredMessageDraft {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const draft = value as Partial<StoredMessageDraft>;
    return (
        typeof draft.accountId === "string"
        && (draft.threadType === "user" || draft.threadType === "group")
        && typeof draft.threadId === "string"
        && typeof draft.content === "string"
        && Array.isArray(draft.warnings)
        && draft.warnings.every(isStoredMessageDraftWarning)
        && typeof draft.updatedAt === "string"
    );
}
```

Add these exports near `getMessageThreadState` and `updateMessageThreadState`:

```ts
function messageDraftKey(accountId: string, threadType: StoredMessageThreadType, threadId: string): string {
    return `${accountId}:${threadType}:${threadId}`;
}

export function getMessageDraft(
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
): StoredMessageDraft | undefined {
    const key = messageDraftKey(accountId, threadType, threadId);
    return get().messageDrafts.find(
        (draft) => messageDraftKey(draft.accountId, draft.threadType, draft.threadId) === key,
    );
}

export function saveMessageDraft(
    draft: Omit<StoredMessageDraft, "updatedAt"> & { updatedAt?: string },
): StoredMessageDraft {
    const d = get();
    const saved: StoredMessageDraft = {
        accountId: draft.accountId,
        threadType: draft.threadType,
        threadId: draft.threadId,
        content: draft.content,
        templateId: draft.templateId,
        warnings: draft.warnings,
        updatedAt: draft.updatedAt ?? new Date().toISOString(),
    };
    d.messageDrafts = upsertBy(
        d.messageDrafts,
        saved,
        (item) => messageDraftKey(item.accountId, item.threadType, item.threadId)
            === messageDraftKey(saved.accountId, saved.threadType, saved.threadId),
    );
    flush();
    return saved;
}

export function deleteMessageDraft(
    accountId: string,
    threadType: StoredMessageThreadType,
    threadId: string,
): boolean {
    const d = get();
    const key = messageDraftKey(accountId, threadType, threadId);
    const before = d.messageDrafts.length;
    d.messageDrafts = d.messageDrafts.filter(
        (item) => messageDraftKey(item.accountId, item.threadType, item.threadId) !== key,
    );
    if (d.messageDrafts.length === before) return false;
    flush();
    return true;
}
```

- [ ] **Step 4: Add draft routes**

In `server/src/routes/messages.ts`, extend the store import:

```ts
    deleteMessageDraft,
    getMessageDraft,
    saveMessageDraft,
    type StoredMessageDraftWarning,
```

Add schemas near `ThreadStateSchema`:

```ts
const DraftWarningSchema = z.object({
    code: z.enum(["placeholder", "mojibake", "generic_salutation", "length"]),
    severity: z.literal("warning"),
    message: z.string().trim().min(1).max(240),
});

const MessageDraftBodySchema = z.object({
    content: z.string().max(5000),
    templateId: z.string().trim().min(1).max(120).optional(),
    warnings: z.array(DraftWarningSchema).max(20).default([]),
});
```

Add these routes after `/sync/recent/queue` and before `app.use("/:accountId", sessionMiddleware)`:

```ts
app.get("/drafts/:accountId/:threadType/:threadId", (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid threadType" }, 400);

    const draft = getMessageDraft(accountId, threadType, c.req.param("threadId"));
    return c.json({ ok: true, data: draft ?? null });
});

app.put("/drafts/:accountId/:threadType/:threadId", async (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid threadType" }, 400);

    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON body" }, 400); }

    const parsed = MessageDraftBodySchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const draft = saveMessageDraft({
        accountId,
        threadType,
        threadId: c.req.param("threadId"),
        content: parsed.data.content,
        templateId: parsed.data.templateId,
        warnings: parsed.data.warnings as StoredMessageDraftWarning[],
    });
    return c.json({ ok: true, data: draft });
});

app.delete("/drafts/:accountId/:threadType/:threadId", (c) => {
    const accountId = c.req.param("accountId");
    const threadType = parseThreadTypeParam(c.req.param("threadType"));
    if (!threadType) return c.json({ ok: false, error: "Invalid threadType" }, 400);

    const deleted = deleteMessageDraft(accountId, threadType, c.req.param("threadId"));
    return c.json({ ok: true, data: { deleted } });
});
```

- [ ] **Step 5: Verify backend draft routes**

Run:

```powershell
node --experimental-strip-types scripts/check-ui-next-message-drafts-routes.ts
node --experimental-strip-types --check server/src/routes/messages.ts
node --experimental-strip-types --check server/src/store.ts
```

Expected:

- `ui-next message draft route checks passed`
- Both syntax checks exit `0`

- [ ] **Step 6: Commit backend draft routes**

Commit only the backend route/store/check files:

```powershell
git add server/src/store.ts server/src/routes/messages.ts scripts/check-ui-next-message-drafts-routes.ts
git commit -m "feat: add message draft routes"
```

## Task 2: Draft Types And Validation

**Files:**

- Create: `ui-next/src/features/messages/messageDraftTypes.ts`
- Create: `ui-next/src/features/messages/draftValidation.ts`
- Create: `ui-next/src/features/messages/draftValidation.test.ts`

- [ ] **Step 1: Write failing validator tests**

Create `ui-next/src/features/messages/draftValidation.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { validateDraftContent } from "./draftValidation";

describe("validateDraftContent", () => {
    it("warns about unresolved placeholders", () => {
        expect(validateDraftContent("Xin chao {{ten_khach}}")).toContainEqual({
            code: "placeholder",
            severity: "warning",
            message: "Còn placeholder chưa điền.",
        });
    });

    it("warns about mojibake artifacts", () => {
        expect(validateDraftContent("Xin chÃ o khÃ¡ch")).toContainEqual({
            code: "mojibake",
            severity: "warning",
            message: "Nội dung có dấu hiệu lỗi mã hóa ký tự.",
        });
    });

    it("warns about generic salutation", () => {
        expect(validateDraftContent("Em chao anh/chị, minh trao doi tiep nhe.")).toContainEqual({
            code: "generic_salutation",
            severity: "warning",
            message: "Xưng hô còn chung chung; nên cá nhân hóa trước khi gửi thật.",
        });
    });

    it("warns about long content", () => {
        expect(validateDraftContent("a".repeat(801))).toContainEqual({
            code: "length",
            severity: "warning",
            message: "Nội dung dài hơn 800 ký tự; nên rút gọn để dễ đọc.",
        });
    });

    it("returns no warnings for concise personalized content", () => {
        expect(validateDraftContent("Em chao anh Long, em gui lai thong tin minh vua trao doi.")).toEqual([]);
    });
});
```

- [ ] **Step 2: Run test and confirm failure**

Run:

```powershell
npm --prefix ui-next run test -- src/features/messages/draftValidation.test.ts
```

Expected: fail because `draftValidation` does not exist.

- [ ] **Step 3: Add draft types**

Create `ui-next/src/features/messages/messageDraftTypes.ts`:

```ts
import type { MessageThreadType } from "./messageTypes";

export type MessageDraftWarningCode = "placeholder" | "mojibake" | "generic_salutation" | "length";

export type MessageDraftWarning = {
    code: MessageDraftWarningCode;
    severity: "warning";
    message: string;
};

export type MessageDraft = {
    accountId: string;
    threadType: MessageThreadType;
    threadId: string;
    content: string;
    templateId?: string;
    warnings: MessageDraftWarning[];
    updatedAt: string;
};

export type SaveMessageDraftBody = {
    content: string;
    templateId?: string;
    warnings: MessageDraftWarning[];
};

export type MessageDraftParams = {
    accountId: string;
    threadType: MessageThreadType;
    threadId: string;
};

export type MessageDraftTemplate = {
    id: string;
    name: string;
    content: string;
};

export const MOCK_MESSAGE_DRAFT_TEMPLATES: MessageDraftTemplate[] = [
    {
        id: "new-customer",
        name: "Chào hỏi khách mới",
        content: [
            "Em chào {{ten_khach}}, em thấy mình đang quan tâm sản phẩm bên em.",
            "Em có thể hỗ trợ thêm thông tin nào trước ạ?",
        ].join(" "),
    },
    {
        id: "consult-follow-up",
        name: "Follow-up sau tư vấn",
        content: [
            "Em chào anh/chị, em gửi lại thông tin mình vừa trao đổi.",
            "Nếu tiện, mình cho em biết nhu cầu chính để em tư vấn sát hơn ạ.",
        ].join(" "),
    },
    {
        id: "schedule-reminder",
        name: "Nhắc lịch trao đổi",
        content: [
            "Em nhắc lại lịch trao đổi của mình hôm nay.",
            "Khi nào tiện, anh Long phản hồi giúp em để em chuẩn bị nội dung phù hợp ạ.",
        ].join(" "),
    },
    {
        id: "thank-next-step",
        name: "Cảm ơn và hẹn bước tiếp theo",
        content: [
            "Em cảm ơn anh Long đã trao đổi.",
            "Bước tiếp theo em sẽ gửi phương án ngắn gọn để mình dễ quyết định hơn ạ.",
        ].join(" "),
    },
];
```

- [ ] **Step 4: Implement validation**

Create `ui-next/src/features/messages/draftValidation.ts`:

```ts
import type { MessageDraftWarning } from "./messageDraftTypes";

export function validateDraftContent(content: string): MessageDraftWarning[] {
    const warnings: MessageDraftWarning[] = [];

    if (/\{\{[^}]+}}/.test(content)) {
        warnings.push({
            code: "placeholder",
            severity: "warning",
            message: "Còn placeholder chưa điền.",
        });
    }

    if (/[ÃÂ�]/.test(content)) {
        warnings.push({
            code: "mojibake",
            severity: "warning",
            message: "Nội dung có dấu hiệu lỗi mã hóa ký tự.",
        });
    }

    if (content.toLowerCase().includes("anh/chị")) {
        warnings.push({
            code: "generic_salutation",
            severity: "warning",
            message: "Xưng hô còn chung chung; nên cá nhân hóa trước khi gửi thật.",
        });
    }

    if (content.length > 800) {
        warnings.push({
            code: "length",
            severity: "warning",
            message: "Nội dung dài hơn 800 ký tự; nên rút gọn để dễ đọc.",
        });
    }

    return warnings;
}
```

- [ ] **Step 5: Verify validator**

Run:

```powershell
npm --prefix ui-next run test -- src/features/messages/draftValidation.test.ts
```

Expected: 5 tests pass.

- [ ] **Step 6: Commit validator**

```powershell
git add ui-next/src/features/messages/messageDraftTypes.ts
git add ui-next/src/features/messages/draftValidation.ts
git add ui-next/src/features/messages/draftValidation.test.ts
git commit -m "feat: add message draft validation"
```

## Task 3: Draft API Wrapper

**Files:**

- Create: `ui-next/src/features/messages/messageDraftsApi.ts`
- Create: `ui-next/src/features/messages/messageDraftsApi.test.ts`

- [ ] **Step 1: Write failing API tests**

Create `ui-next/src/features/messages/messageDraftsApi.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { deleteMessageDraft, getMessageDraft, saveMessageDraft } from "./messageDraftsApi";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("messageDraftsApi", () => {
    it("gets a draft with encoded path segments", async () => {
        const draft = {
            accountId: "acc/1",
            threadType: "user",
            threadId: "thread 1/2",
            content: "hello",
            warnings: [],
            updatedAt: "2026-06-23T00:00:00.000Z",
        };
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, data: draft })));
        vi.stubGlobal("fetch", fetchMock);

        await expect(getMessageDraft({ accountId: "acc/1", threadType: "user", threadId: "thread 1/2" }))
            .resolves.toEqual(draft);

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/drafts/acc%2F1/user/thread%201%2F2",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("saves a draft body", async () => {
        const saved = {
            accountId: "acc1",
            threadType: "group",
            threadId: "g1",
            content: "Xin chao",
            warnings: [],
            updatedAt: "2026-06-23T00:00:00.000Z",
        };
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, data: saved })));
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            saveMessageDraft(
                { accountId: "acc1", threadType: "group", threadId: "g1" },
                { content: "Xin chao", warnings: [] },
            ),
        ).resolves.toEqual(saved);

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/drafts/acc1/group/g1",
            expect.objectContaining({
                method: "PUT",
                body: JSON.stringify({ content: "Xin chao", warnings: [] }),
            }),
        );
    });

    it("deletes a draft", async () => {
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, data: { deleted: true } })));
        vi.stubGlobal("fetch", fetchMock);

        await expect(deleteMessageDraft({ accountId: "acc1", threadType: "user", threadId: "u1" }))
            .resolves.toEqual({ deleted: true });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/drafts/acc1/user/u1",
            expect.objectContaining({ method: "DELETE" }),
        );
    });
});
```

- [ ] **Step 2: Run test and confirm failure**

Run:

```powershell
npm --prefix ui-next run test -- src/features/messages/messageDraftsApi.test.ts
```

Expected: fail because `messageDraftsApi` does not exist.

- [ ] **Step 3: Implement draft API wrapper**

Create `ui-next/src/features/messages/messageDraftsApi.ts`:

```ts
import { apiRequest } from "../../shared/api/client";
import type { MessageDraft, MessageDraftParams, SaveMessageDraftBody } from "./messageDraftTypes";

function buildMessageDraftPath(params: MessageDraftParams): string {
    return [
        "/messages",
        "drafts",
        encodeURIComponent(params.accountId),
        encodeURIComponent(params.threadType),
        encodeURIComponent(params.threadId),
    ].join("/");
}

export function getMessageDraft(params: MessageDraftParams): Promise<MessageDraft | null> {
    return apiRequest<MessageDraft | null>(buildMessageDraftPath(params));
}

export function saveMessageDraft(params: MessageDraftParams, body: SaveMessageDraftBody): Promise<MessageDraft> {
    return apiRequest<MessageDraft>(buildMessageDraftPath(params), {
        method: "PUT",
        body,
    });
}

export function deleteMessageDraft(params: MessageDraftParams): Promise<{ deleted: boolean }> {
    return apiRequest<{ deleted: boolean }>(buildMessageDraftPath(params), {
        method: "DELETE",
    });
}
```

- [ ] **Step 4: Verify API wrapper**

Run:

```powershell
npm --prefix ui-next run test -- src/features/messages/messageDraftsApi.test.ts
```

Expected: 3 tests pass.

- [ ] **Step 5: Commit API wrapper**

```powershell
git add ui-next/src/features/messages/messageDraftsApi.ts ui-next/src/features/messages/messageDraftsApi.test.ts
git commit -m "feat: add message draft api client"
```

## Task 4: Draft Composer Panel

**Files:**

- Create: `ui-next/src/features/messages/DraftComposerPanel.tsx`
- Create: `ui-next/src/features/messages/DraftComposerPanel.test.tsx`

- [ ] **Step 1: Write failing component tests**

Create `ui-next/src/features/messages/DraftComposerPanel.test.tsx`:

```tsx
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DraftComposerPanel } from "./DraftComposerPanel";

const conversation = {
    accountId: "bot1",
    threadType: "user" as const,
    threadId: "u1",
    title: "Khach A",
};

describe("DraftComposerPanel", () => {
    it("shows an empty state without a selected conversation", () => {
        render(
            <DraftComposerPanel
                conversation={undefined}
                draft={null}
                loadStatus="idle"
                actionStatus="idle"
                onSave={vi.fn()}
                onDelete={vi.fn()}
            />,
        );

        expect(screen.getByText("Chọn hội thoại để tạo draft.")).toBeInTheDocument();
    });

    it("fills the editor from a mock template and shows preview warnings", async () => {
        const user = userEvent.setup();
        render(
            <DraftComposerPanel
                conversation={conversation}
                draft={null}
                loadStatus="success"
                actionStatus="idle"
                onSave={vi.fn()}
                onDelete={vi.fn()}
            />,
        );

        await user.selectOptions(screen.getByLabelText("Chọn mẫu"), "new-customer");

        expect(screen.getByLabelText("Nội dung draft")).toHaveValue(expect.stringContaining("{{ten_khach}}"));
        expect(screen.getByText("Còn placeholder chưa điền.")).toBeInTheDocument();
        expect(screen.getByText(/Bản xem trước/i)).toBeInTheDocument();
    });

    it("saves drafts even when warnings exist", async () => {
        const user = userEvent.setup();
        const onSave = vi.fn(async () => undefined);
        render(
            <DraftComposerPanel
                conversation={conversation}
                draft={null}
                loadStatus="success"
                actionStatus="idle"
                onSave={onSave}
                onDelete={vi.fn()}
            />,
        );

        await user.clear(screen.getByLabelText("Nội dung draft"));
        await user.type(screen.getByLabelText("Nội dung draft"), "Xin chao {{ten_khach}}");
        await user.click(screen.getByRole("button", { name: "Lưu draft" }));

        await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
        expect(onSave).toHaveBeenCalledWith({
            content: "Xin chao {{ten_khach}}",
            templateId: undefined,
            warnings: [
                {
                    code: "placeholder",
                    severity: "warning",
                    message: "Còn placeholder chưa điền.",
                },
            ],
        });
    });

    it("loads an existing draft and deletes it", async () => {
        const user = userEvent.setup();
        const onDelete = vi.fn(async () => undefined);
        render(
            <DraftComposerPanel
                conversation={conversation}
                draft={{
                    accountId: "bot1",
                    threadType: "user",
                    threadId: "u1",
                    content: "Draft da luu",
                    warnings: [],
                    updatedAt: "2026-06-23T03:00:00.000Z",
                }}
                loadStatus="success"
                actionStatus="idle"
                onSave={vi.fn()}
                onDelete={onDelete}
            />,
        );

        expect(screen.getByLabelText("Nội dung draft")).toHaveValue("Draft da luu");

        await user.click(screen.getByRole("button", { name: "Xóa draft" }));

        await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
    });
});
```

- [ ] **Step 2: Run test and confirm failure**

Run:

```powershell
npm --prefix ui-next run test -- src/features/messages/DraftComposerPanel.test.tsx
```

Expected: fail because `DraftComposerPanel` does not exist.

- [ ] **Step 3: Implement `DraftComposerPanel`**

Create `ui-next/src/features/messages/DraftComposerPanel.tsx`:

```tsx
import { useEffect, useMemo, useState } from "react";
import { Button, Panel } from "../../shared/ui";
import { validateDraftContent } from "./draftValidation";
import {
    MOCK_MESSAGE_DRAFT_TEMPLATES,
    type MessageDraft,
    type MessageDraftTemplate,
    type SaveMessageDraftBody,
} from "./messageDraftTypes";
import type { MessageThreadType } from "./messageTypes";

type DraftLoadStatus = "idle" | "loading" | "success" | "error";
type DraftActionStatus = "idle" | "loading" | "success" | "error";

type DraftConversation = {
    accountId: string;
    threadType: MessageThreadType;
    threadId: string;
    title: string;
};

type DraftComposerPanelProps = {
    conversation?: DraftConversation;
    draft: MessageDraft | null;
    loadStatus: DraftLoadStatus;
    actionStatus: DraftActionStatus;
    actionMessage?: string;
    error?: string;
    onSave: (body: SaveMessageDraftBody) => Promise<void> | void;
    onDelete: () => Promise<void> | void;
};

function formatDraftTime(value?: string) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" }).format(date);
}

function templateById(templateId: string): MessageDraftTemplate | undefined {
    return MOCK_MESSAGE_DRAFT_TEMPLATES.find((template) => template.id === templateId);
}

export function DraftComposerPanel({
    conversation,
    draft,
    loadStatus,
    actionStatus,
    actionMessage,
    error,
    onSave,
    onDelete,
}: DraftComposerPanelProps) {
    const [selectedTemplateId, setSelectedTemplateId] = useState("");
    const [content, setContent] = useState("");

    useEffect(() => {
        setSelectedTemplateId(draft?.templateId ?? "");
        setContent(draft?.content ?? "");
    }, [conversation?.accountId, conversation?.threadType, conversation?.threadId, draft]);

    const warnings = useMemo(() => validateDraftContent(content), [content]);
    const isBusy = loadStatus === "loading" || actionStatus === "loading";

    if (!conversation) {
        return (
            <Panel title="Draft hiện tại" description="Draft không lẫn với timeline tin nhắn thật.">
                <div className="account-state">Chọn hội thoại để tạo draft.</div>
            </Panel>
        );
    }

    function handleTemplateChange(templateId: string) {
        setSelectedTemplateId(templateId);
        const template = templateById(templateId);
        if (template) setContent(template.content);
    }

    return (
        <Panel title="Draft hiện tại" description={`${conversation.title} · ${conversation.threadType}`}>
            <div className="form-stack message-draft-panel">
                <ol className="message-draft-steps" aria-label="Các bước tạo draft">
                    <li>Chọn mẫu</li>
                    <li>Sửa nội dung</li>
                    <li>Kiểm tra preview</li>
                    <li>Lưu draft</li>
                </ol>

                {loadStatus === "loading" ? <div className="account-state">Đang tải draft...</div> : null}
                {loadStatus === "error" ? (
                    <div className="validation-danger">Không tải được draft: {error ?? "lỗi không xác định"}</div>
                ) : null}
                {draft?.updatedAt ? (
                    <div className="account-state">Đã lưu draft lúc {formatDraftTime(draft.updatedAt)}.</div>
                ) : (
                    <div className="account-state">Chưa có draft đã lưu cho hội thoại này.</div>
                )}

                <label>
                    Chọn mẫu
                    <select
                        value={selectedTemplateId}
                        disabled={isBusy}
                        onChange={(event) => handleTemplateChange(event.target.value)}
                    >
                        <option value="">Tự nhập nội dung</option>
                        {MOCK_MESSAGE_DRAFT_TEMPLATES.map((template) => (
                            <option key={template.id} value={template.id}>
                                {template.name}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Nội dung draft
                    <textarea
                        rows={7}
                        value={content}
                        disabled={isBusy}
                        placeholder="Nhập nội dung để preview và lưu draft. Chưa gửi thật ở bước này."
                        onChange={(event) => setContent(event.target.value)}
                    />
                </label>

                <div className="message-draft-preview" aria-label="Bản xem trước draft">
                    <strong>Bản xem trước</strong>
                    <p>{content.trim() || "Chưa có nội dung để preview."}</p>
                </div>

                <div className="message-draft-checklist" aria-label="Checklist cảnh báo">
                    <strong>Checklist</strong>
                    {warnings.length ? (
                        <ul>
                            {warnings.map((warning) => (
                                <li key={warning.code}>{warning.message}</li>
                            ))}
                        </ul>
                    ) : (
                        <p>Chưa phát hiện cảnh báo trong draft.</p>
                    )}
                </div>

                {actionMessage ? (
                    <div className={actionStatus === "error" ? "validation-danger" : "validation-success"}>
                        {actionMessage}
                    </div>
                ) : null}

                <div className="button-row">
                    <Button
                        type="button"
                        variant="primary"
                        disabled={isBusy}
                        onClick={() =>
                            void onSave({
                                content,
                                templateId: selectedTemplateId || undefined,
                                warnings,
                            })
                        }
                    >
                        Lưu draft
                    </Button>
                    <Button type="button" variant="danger" disabled={isBusy || !draft} onClick={() => void onDelete()}>
                        Xóa draft
                    </Button>
                </div>
            </div>
        </Panel>
    );
}
```

- [ ] **Step 4: Verify component**

Run:

```powershell
npm --prefix ui-next run test -- src/features/messages/DraftComposerPanel.test.tsx
```

Expected: 4 tests pass.

- [ ] **Step 5: Commit panel**

```powershell
git add ui-next/src/features/messages/DraftComposerPanel.tsx ui-next/src/features/messages/DraftComposerPanel.test.tsx
git commit -m "feat: add message draft composer panel"
```

## Task 5: Messages Page Integration

**Files:**

- Modify: `ui-next/src/features/messages/MessagesPage.tsx`
- Modify: `ui-next/src/features/messages/MessagesPage.test.tsx`

- [ ] **Step 1: Update failing page tests**

In `ui-next/src/features/messages/MessagesPage.test.tsx`, extend `createFetchMock()` with draft routes:

```ts
if (url === "/messages/drafts/bot1/user/u1") {
    if (init?.method === "PUT") {
        return ok({
            accountId: "bot1",
            threadType: "user",
            threadId: "u1",
            content: JSON.parse(String(init.body)).content,
            templateId: JSON.parse(String(init.body)).templateId,
            warnings: JSON.parse(String(init.body)).warnings,
            updatedAt: "2026-06-23T03:00:00.000Z",
        });
    }
    if (init?.method === "DELETE") {
        return ok({ deleted: true });
    }
    return ok(null);
}
```

Replace the old local draft persistence test with:

```tsx
it("loads a server draft when selecting a conversation", async () => {
    const fetchMock = createFetchMock({
        "/messages/drafts/bot1/user/u1": () =>
            ok({
                accountId: "bot1",
                threadType: "user",
                threadId: "u1",
                content: "Draft da luu tren server",
                warnings: [],
                updatedAt: "2026-06-23T03:00:00.000Z",
            }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderMessagesPage();

    await user.click(await screen.findByRole("button", { name: /Khach A/i }));

    expect(await screen.findByLabelText("Nội dung draft")).toHaveValue("Draft da luu tren server");
    expect(screen.queryByText("Draft da luu tren server", { selector: ".message-event p" })).not.toBeInTheDocument();
});

it("saves a server draft for the selected conversation", async () => {
    const fetchMock = createFetchMock();
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderMessagesPage();

    await user.click(await screen.findByRole("button", { name: /Khach A/i }));
    await user.clear(await screen.findByLabelText("Nội dung draft"));
    await user.type(screen.getByLabelText("Nội dung draft"), "Xin chao {{ten_khach}}");
    await user.click(screen.getByRole("button", { name: "Lưu draft" }));

    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/drafts/bot1/user/u1",
            expect.objectContaining({
                method: "PUT",
                body: JSON.stringify({
                    content: "Xin chao {{ten_khach}}",
                    templateId: undefined,
                    warnings: [
                        {
                            code: "placeholder",
                            severity: "warning",
                            message: "Còn placeholder chưa điền.",
                        },
                    ],
                }),
            }),
        ),
    );
    expect(screen.getByText("Đã lưu draft.")).toBeInTheDocument();
});

it("deletes a server draft for the selected conversation", async () => {
    const fetchMock = createFetchMock({
        "/messages/drafts/bot1/user/u1": (init?: RequestInit) => {
            if (init?.method === "DELETE") return ok({ deleted: true });
            return ok({
                accountId: "bot1",
                threadType: "user",
                threadId: "u1",
                content: "Can xoa",
                warnings: [],
                updatedAt: "2026-06-23T03:00:00.000Z",
            });
        },
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderMessagesPage();

    await user.click(await screen.findByRole("button", { name: /Khach A/i }));
    await user.click(await screen.findByRole("button", { name: "Xóa draft" }));

    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/drafts/bot1/user/u1",
            expect.objectContaining({ method: "DELETE" }),
        ),
    );
    expect(screen.getByText("Đã xóa draft.")).toBeInTheDocument();
});
```

The helper override function currently ignores `init`. Change the override type from
`Record<string, () => Response | Promise<Response>>` to:

```ts
Record<string, (init?: RequestInit) => Response | Promise<Response>>
```

and call it with:

```ts
if (routeOverride) return routeOverride(init);
```

- [ ] **Step 2: Run page tests and confirm failure**

Run:

```powershell
npm --prefix ui-next run test -- src/features/messages/MessagesPage.test.tsx
```

Expected: fail because `MessagesPage` still uses local draft state and does not call draft API routes.

- [ ] **Step 3: Integrate draft API and panel**

In `MessagesPage.tsx`, import draft helpers:

```ts
import { DraftComposerPanel } from "./DraftComposerPanel";
import { deleteMessageDraft, getMessageDraft, saveMessageDraft } from "./messageDraftsApi";
import type { MessageDraft, SaveMessageDraftBody } from "./messageDraftTypes";
```

Remove this local draft state:

```ts
const [drafts, setDrafts] = useState<Record<string, string>>({});
```

Add draft state:

```ts
const [messageDraft, setMessageDraft] = useState<MessageDraft | null>(null);
const [draftStatus, setDraftStatus] = useState<LoadStatus>("idle");
const [draftActionStatus, setDraftActionStatus] = useState<LoadStatus>("idle");
const [draftMessage, setDraftMessage] = useState<string | undefined>();
const [draftError, setDraftError] = useState<string | undefined>();
const draftRequestId = useRef(0);
```

Add a draft loader:

```ts
const loadDraft = useCallback(async (conversation: MessageConversationSummary) => {
    const requestId = draftRequestId.current + 1;
    draftRequestId.current = requestId;
    setMessageDraft(null);
    setDraftStatus("loading");
    setDraftActionStatus("idle");
    setDraftMessage(undefined);
    setDraftError(undefined);

    try {
        const draft = await getMessageDraft({
            accountId: conversation.account_id,
            threadType: conversation.thread_type,
            threadId: conversation.thread_id,
        });
        if (draftRequestId.current !== requestId) return;
        setMessageDraft(draft);
        setDraftStatus("success");
    } catch (error) {
        if (draftRequestId.current !== requestId) return;
        setDraftStatus("error");
        setDraftError(errorMessage(error));
    }
}, []);
```

In `clearWorkspace()`, reset draft state:

```ts
draftRequestId.current += 1;
setMessageDraft(null);
setDraftStatus("idle");
setDraftActionStatus("idle");
setDraftMessage(undefined);
setDraftError(undefined);
```

In `loadThread()`, call `loadDraft(conversation)` after `setActiveConversation(conversation)`:

```ts
void loadDraft(conversation);
```

Add save/delete handlers:

```ts
async function handleSaveDraft(body: SaveMessageDraftBody) {
    if (!activeConversation) return;
    setDraftActionStatus("loading");
    setDraftMessage(undefined);
    setDraftError(undefined);

    try {
        const saved = await saveMessageDraft(
            {
                accountId: activeConversation.account_id,
                threadType: activeConversation.thread_type,
                threadId: activeConversation.thread_id,
            },
            body,
        );
        setMessageDraft(saved);
        setDraftActionStatus("success");
        setDraftStatus("success");
        setDraftMessage("Đã lưu draft.");
    } catch (error) {
        setDraftActionStatus("error");
        setDraftMessage(errorMessage(error));
    }
}

async function handleDeleteDraft() {
    if (!activeConversation) return;
    setDraftActionStatus("loading");
    setDraftMessage(undefined);
    setDraftError(undefined);

    try {
        await deleteMessageDraft({
            accountId: activeConversation.account_id,
            threadType: activeConversation.thread_type,
            threadId: activeConversation.thread_id,
        });
        setMessageDraft(null);
        setDraftActionStatus("success");
        setDraftStatus("success");
        setDraftMessage("Đã xóa draft.");
    } catch (error) {
        setDraftActionStatus("error");
        setDraftMessage(errorMessage(error));
    }
}
```

Remove the old `<label>Nháp trả lời...</label>` block from the workspace timeline column. In the operations column,
render `DraftComposerPanel` above the filter panel:

```tsx
<DraftComposerPanel
    conversation={
        activeConversation
            ? {
                  accountId: activeConversation.account_id,
                  threadType: activeConversation.thread_type,
                  threadId: activeConversation.thread_id,
                  title: conversationTitle(activeConversation),
              }
            : undefined
    }
    draft={messageDraft}
    loadStatus={draftStatus}
    actionStatus={draftActionStatus}
    actionMessage={draftMessage}
    error={draftError}
    onSave={handleSaveDraft}
    onDelete={handleDeleteDraft}
/>
```

- [ ] **Step 4: Verify page integration**

Run:

```powershell
npm --prefix ui-next run test -- src/features/messages/MessagesPage.test.tsx
```

Expected: all `MessagesPage` tests pass.

- [ ] **Step 5: Commit page integration**

```powershell
git add ui-next/src/features/messages/MessagesPage.tsx ui-next/src/features/messages/MessagesPage.test.tsx
git commit -m "feat: persist ui-next message drafts"
```

## Task 6: Styling And Frontend Docs

**Files:**

- Modify: `ui-next/src/styles.css`
- Modify: `docs/FRONTEND_AUDIT.md`
- Modify: `docs/FRONTEND_FINAL_REPORT.md`

- [ ] **Step 1: Read required frontend skills**

Run:

```powershell
Get-Content -Raw .codex/skills/frontend-audit.md
Get-Content -Raw .codex/skills/design-system-builder.md
Get-Content -Raw .codex/skills/responsive-ui.md
```

Expected: files read successfully.

- [ ] **Step 2: Add frontend audit addendum**

Add this dated section near the top of `docs/FRONTEND_AUDIT.md`:

```md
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
```

- [ ] **Step 3: Add scoped draft CSS**

Add to `ui-next/src/styles.css` near the existing messages styles:

```css
.message-draft-panel {
    min-width: 0;
}

.message-draft-steps {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
}

.message-draft-steps li {
    border: 1px solid var(--border);
    border-radius: 8px;
    background: rgba(22, 32, 51, 0.72);
    color: var(--muted);
    padding: 8px 10px;
    font-size: 12px;
    overflow-wrap: anywhere;
}

.message-draft-preview,
.message-draft-checklist {
    min-width: 0;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: rgba(11, 16, 25, 0.86);
    padding: 12px;
}

.message-draft-preview p,
.message-draft-checklist p,
.message-draft-checklist li {
    overflow-wrap: anywhere;
    line-height: 1.5;
}

.message-draft-preview p,
.message-draft-checklist ul,
.message-draft-checklist p {
    margin: 8px 0 0;
}

.message-draft-checklist ul {
    padding-left: 18px;
    color: var(--warning);
}
```

In the existing `@media (max-width: 760px)` block, add:

```css
.message-draft-steps {
    grid-template-columns: 1fr;
}
```

- [ ] **Step 4: Run focused frontend tests**

Run:

```powershell
npm --prefix ui-next run test -- src/features/messages
npm --prefix ui-next run typecheck
```

Expected: all message feature tests pass and typecheck exits `0`.

- [ ] **Step 5: Commit styling and audit docs**

```powershell
git add ui-next/src/styles.css docs/FRONTEND_AUDIT.md
git commit -m "style: polish ui-next message draft panel"
```

## Task 7: Final Verification And Browser QA

**Files:**

- Modify: `docs/FRONTEND_FINAL_REPORT.md`
- Add screenshots under `docs/frontend-qa/`

- [ ] **Step 1: Read final frontend QA skills**

Run:

```powershell
Get-Content -Raw .codex/skills/visual-qa-playwright.md
Get-Content -Raw .codex/skills/production-frontend.md
```

Expected: files read successfully.

- [ ] **Step 2: Run full verification**

Run:

```powershell
node --experimental-strip-types scripts/check-ui-next-message-drafts-routes.ts
npm --prefix ui-next run test
npm --prefix ui-next run typecheck
npm --prefix ui-next run build
node --experimental-strip-types --check server/src/app.ts
node --experimental-strip-types scripts/check-ui-next-route.ts
bun run lint
bun run build
```

Expected:

- Draft route check prints `ui-next message draft route checks passed`.
- UI tests pass.
- Typecheck and builds exit `0`.
- Route check prints `ui-next route smoke passed`.
- Lint exits `0`.

- [ ] **Step 3: Start or reuse the main app**

Run:

```powershell
try {
    $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:3324/ui-next' -TimeoutSec 5
    "ui_next=$($r.StatusCode)"
} catch {
    "ui_next_error=$($_.Exception.Message)"
}
```

Expected:

- If `ui_next=200`, reuse the running app.
- If it is not running, start the main server from `server/` with
  `node --experimental-strip-types src/index.ts`, then verify `/`, `/ui`, `/accounts`, and `/ui-next` return `200`.

- [ ] **Step 4: Browser QA**

Use Playwright or the available browser automation tool against `http://localhost:3324/ui-next`.

Check these viewports:

- Desktop `1440x900`
- Tablet `768x1024`
- Mobile `390x844`

Required checks:

- Open `/ui-next`.
- Click `Tin nhắn`.
- Select a stored conversation when the local data has one.
- Confirm `Draft hiện tại` panel appears.
- Select `Chào hỏi khách mới`.
- Confirm textarea fills with `{{ten_khach}}`.
- Confirm placeholder warning appears.
- Edit content.
- Click `Lưu draft`.
- Reload or reselect the same conversation.
- Confirm the saved draft reloads.
- Click `Xóa draft`.
- Confirm the editor returns to blank/manual draft state.
- Confirm browser console has `0` errors.
- Confirm `document.documentElement.scrollWidth <= window.innerWidth` at each viewport.

Save screenshots:

- `docs/frontend-qa/ui-next-message-draft-desktop-1440.png`
- `docs/frontend-qa/ui-next-message-draft-tablet-768.png`
- `docs/frontend-qa/ui-next-message-draft-mobile-390.png`

If no stored conversations exist in the live data, still capture `/ui-next` `Tin nhắn` empty/no-conversation state and
record that selected-conversation visual behavior was covered by component tests.

- [ ] **Step 5: Update final report**

Add a top dated section to `docs/FRONTEND_FINAL_REPORT.md`:

```md
## UI Next Message Draft Panel

## Request Summary

Add a safe draft-and-preview workflow to `/ui-next` `Tin nhắn`: mock template selection, editable content, warning
checklist, one server-side draft per `accountId:threadType:threadId`, and no real send.

## Implementation Summary

- Added server-side message draft persistence and `/messages/drafts/:accountId/:threadType/:threadId` routes.
- Added frontend draft types, validation, API wrapper, and `DraftComposerPanel`.
- Replaced the local session-only draft textarea in `MessagesPage` with server-backed draft load/save/delete.
- Kept templates mocked and warning-only.
- Did not add real send, queue enqueue, AI suggestion, or template management.

## Files Changed

- `server/src/store.ts`
- `server/src/routes/messages.ts`
- `scripts/check-ui-next-message-drafts-routes.ts`
- `ui-next/src/features/messages/messageDraftTypes.ts`
- `ui-next/src/features/messages/draftValidation.ts`
- `ui-next/src/features/messages/draftValidation.test.ts`
- `ui-next/src/features/messages/messageDraftsApi.ts`
- `ui-next/src/features/messages/messageDraftsApi.test.ts`
- `ui-next/src/features/messages/DraftComposerPanel.tsx`
- `ui-next/src/features/messages/DraftComposerPanel.test.tsx`
- `ui-next/src/features/messages/MessagesPage.tsx`
- `ui-next/src/features/messages/MessagesPage.test.tsx`
- `ui-next/src/styles.css`
- `docs/FRONTEND_AUDIT.md`
- `docs/FRONTEND_FINAL_REPORT.md`
- `docs/frontend-qa/ui-next-message-draft-*.png`

## Commands Run And Results

- `node --experimental-strip-types scripts/check-ui-next-message-drafts-routes.ts`: passed.
- `npm --prefix ui-next run test`: passed.
- `npm --prefix ui-next run typecheck`: passed.
- `npm --prefix ui-next run build`: passed.
- `node --experimental-strip-types --check server/src/app.ts`: passed.
- `node --experimental-strip-types scripts/check-ui-next-route.ts`: passed.
- `bun run lint`: passed.
- `bun run build`: passed.

## Browser QA Status

- Desktop `1440x900`: write the observed pass/fail status, layout result, and overflow result from Step 4.
- Tablet `768x1024`: write the observed pass/fail status, layout result, and overflow result from Step 4.
- Mobile `390x844`: write the observed pass/fail status, layout result, and overflow result from Step 4.
- Console errors: record count.
- Horizontal overflow: write the observed `scrollWidth <= innerWidth` result from Step 4.
- Screenshot evidence:
  - `docs/frontend-qa/ui-next-message-draft-desktop-1440.png`
  - `docs/frontend-qa/ui-next-message-draft-tablet-768.png`
  - `docs/frontend-qa/ui-next-message-draft-mobile-390.png`

## Known Limitations

- Templates are static mock templates.
- Warnings do not block saving.
- Real Zalo send and queue enqueue are not included.
- Draft history/audit is not included.
- Credentialed Zalo send flows are not exercised.
```

Replace the browser QA status bullets with the actual observed outcomes before committing.

- [ ] **Step 6: Commit final docs and QA artifacts**

```powershell
git add docs/FRONTEND_FINAL_REPORT.md docs/frontend-qa
git commit -m "docs: record ui-next message draft qa"
```

## Task 8: Final Branch Review

**Files:**

- No source edits unless verification exposes a defect.

- [ ] **Step 1: Inspect changed files**

Run:

```powershell
git status --short
git log --oneline --decorate -8
```

Expected: only unrelated pre-existing dirty files remain outside this task, or the task branch is clean after commits.

- [ ] **Step 2: Run diff checks**

Run:

```powershell
git diff --check HEAD~6..HEAD
```

Expected: no whitespace errors.

- [ ] **Step 3: Prepare completion summary**

Summarize:

- Changed files.
- Validation commands and results.
- Browser QA coverage.
- Known limitations.
- Whether `/ui-next` draft send remains disabled.
