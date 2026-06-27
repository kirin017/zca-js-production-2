# UI Next Zalo Message Box Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `/ui-next` -> `Tin nhắn` into a Zalo-like multi-account chat box with automatic listeners for all online accounts and immediate real send from the composer.

**Architecture:** Keep the existing backend message routes as the source of truth. Split the large `MessagesPage.tsx` into focused React units: model helpers, listener hook, conversation list, thread pane, chat bubbles, composer, and tools drawer. The main page orchestrates data loading and passes exact `accountId + threadType + threadId` from the active conversation into every send or thread-state action.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Testing Library, existing `messagesApi`, existing `/api/:accountId/listen` EventSource route, Hono backend, `lucide-react`, existing shared `Button`, `Badge`, and `Panel` components.

---

## Scope Check

This plan implements one subsystem: the `/ui-next` `Tin nhắn` chat box redesign. It does not change campaign messaging, Phase 1 queues, QR login, account management, or backend message persistence. Backend edits are limited to a route-shape tolerance fix when a frontend test proves an existing response lacks data required by the spec.

## File Structure

- Create `ui-next/src/features/messages/messageBoxModel.ts`
  - Pure helpers for labels, previews, timestamps, thread keys, message matching, conversation ordering, and listener event classification.
- Create `ui-next/src/features/messages/messageBoxModel.test.ts`
  - Fast tests for pure helper behavior.
- Create `ui-next/src/features/messages/ChatBubble.tsx`
  - Bubble rendering for inbound/outbound messages and attachments.
- Create `ui-next/src/features/messages/ChatBubble.test.tsx`
  - Bubble alignment, attachment rendering, and hidden-message rendering.
- Create `ui-next/src/features/messages/ChatComposer.tsx`
  - Zalo-like composer with textarea, attachment picker, Enter-to-send, Shift+Enter newline, IME guard, and send-error preservation.
- Create `ui-next/src/features/messages/ChatComposer.test.tsx`
  - Keyboard and send behavior tests.
- Create `ui-next/src/features/messages/useMessageListeners.ts`
  - Hook that opens one EventSource per active account, tracks status, debounces message refresh callbacks, and closes streams.
- Create `ui-next/src/features/messages/useMessageListeners.test.tsx`
  - EventSource lifecycle and refresh callback tests.
- Create `ui-next/src/features/messages/ConversationList.tsx`
  - Left rail with account filters, search, listener status, conversation rows, empty/loading/error states.
- Create `ui-next/src/features/messages/ConversationList.test.tsx`
  - Conversation row rendering, filter callbacks, empty state, active state.
- Create `ui-next/src/features/messages/ChatToolsDrawer.tsx`
  - Secondary actions for handled/unhandled, AI suggestion, CRM save, recent sync, note/tag, and status messages.
- Create `ui-next/src/features/messages/ChatToolsDrawer.test.tsx`
  - Tools drawer action tests.
- Create `ui-next/src/features/messages/ChatThreadPane.tsx`
  - Right pane header, bubble timeline, mobile back, tools trigger, and composer.
- Create `ui-next/src/features/messages/ChatThreadPane.test.tsx`
  - Thread layout, mobile back callback, send target passthrough.
- Modify `ui-next/src/features/messages/MessagesPage.tsx`
  - Replace the current dashboard composition with the chat-box orchestrator.
- Modify `ui-next/src/features/messages/MessagesPage.test.tsx`
  - Update page tests for default all-conversation load, listener startup for all online accounts, thread selection, send, AI, and tools drawer.
- Modify `ui-next/src/styles.css`
  - Replace dashboard-heavy message layout styles with scoped chat-box, bubble, composer, drawer, and responsive styles.
- Modify `docs/FRONTEND_AUDIT.md`
  - Add an addendum for this major redesign before implementation.
- Modify `docs/FRONTEND_FINAL_REPORT.md`
  - Record implementation, commands, browser QA, and live-send limitation after implementation.

## Task 1: Frontend Audit Addendum

**Files:**

- Modify: `docs/FRONTEND_AUDIT.md`

- [ ] **Step 1: Add the audit addendum at the top of the file**

Insert this section immediately after the intro paragraph:

```markdown
## UI Next Zalo Message Box Addendum

Date: 2026-06-27

Requested scope: redesign `/ui-next` -> `Tin nhắn` into a Zalo-like message box for direct conversation handling.

Current state:

-   The backend already supports stored conversation summaries, thread loading, realtime listener SSE, text/file send,
    AI reply suggestion, CRM save, handled state, drafts, sync, and raw diagnostics.
-   The current `MessagesPage.tsx` presents these capabilities as a three-column operations dashboard with cards,
    timeline event blocks, and a separate draft panel.
-   That layout is useful for diagnostics, but it does not feel like Zalo's message box because the composer is not
    integrated with the thread, bubbles are not left/right chat bubbles, and operational controls dominate the main
    screen.

Implementation direction:

-   Replace the primary screen with a two-pane chat app: conversation list and active chat thread.
-   Open listener SSE connections for every active account when `Tin nhắn` is mounted.
-   Send from the sticky composer immediately through the selected conversation's exact account/thread identity.
-   Move AI, CRM, handled state, sync, note/tag, and diagnostics into a secondary tools drawer.
-   Preserve all advanced operations but keep the default visual surface focused on reading and replying.
```

- [ ] **Step 2: Verify the section exists**

Run:

```powershell
rg -n "UI Next Zalo Message Box Addendum" docs/FRONTEND_AUDIT.md
```

Expected: one matching heading near the top of the file.

- [ ] **Step 3: Commit**

```powershell
git add docs/FRONTEND_AUDIT.md
git commit -m "docs: audit zalo message box redesign"
```

## Task 2: Message Box Model Helpers

**Files:**

- Create: `ui-next/src/features/messages/messageBoxModel.ts`
- Create: `ui-next/src/features/messages/messageBoxModel.test.ts`

- [ ] **Step 1: Write the failing model tests**

Create `ui-next/src/features/messages/messageBoxModel.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
    buildThreadKey,
    classifyListenerEvent,
    conversationInitials,
    conversationMatchesMessage,
    conversationPreview,
    conversationTitle,
    formatConversationTime,
    sortMessageBoxConversations,
} from "./messageBoxModel";
import type { MessageConversationSummary, SyncedMessage } from "./messageTypes";

const inbound: SyncedMessage = {
    message_id: "m1",
    account_id: "bot1",
    thread_id: "u1",
    thread_type: "user",
    direction: "inbound",
    sender_name: "Lan Anh",
    message_text: "Em cần tư vấn thêm",
    sent_at: "2026-06-27T09:30:00.000Z",
    synced_at: "2026-06-27T09:30:01.000Z",
    updated_at: "2026-06-27T09:30:01.000Z",
};

const baseConversation: MessageConversationSummary = {
    account_id: "bot1",
    thread_id: "u1",
    thread_type: "user",
    thread_key: "bot1:user:u1",
    handled: false,
    message_count: 2,
    inbound_count: 2,
    outbound_count: 0,
    unhandled_count: 2,
    latest_message: inbound,
    latest_message_at: "2026-06-27T09:30:00.000Z",
    thread_label: "Lan Anh",
};

describe("messageBoxModel", () => {
    it("builds stable conversation display values", () => {
        expect(buildThreadKey("bot1", "user", "u1")).toBe("bot1:user:u1");
        expect(conversationTitle(baseConversation)).toBe("Lan Anh");
        expect(conversationInitials(baseConversation)).toBe("LA");
        expect(conversationPreview(baseConversation)).toBe("Em cần tư vấn thêm");
        expect(formatConversationTime(baseConversation.latest_message_at)).toContain("27/06/2026");
    });

    it("falls back to attachment preview and thread id when text labels are missing", () => {
        const conversation: MessageConversationSummary = {
            ...baseConversation,
            thread_label: undefined,
            latest_message: {
                ...inbound,
                message_text: undefined,
                attachments: [{ title: "bao-gia.pdf" }],
            },
        };

        expect(conversationTitle(conversation)).toBe("Lan Anh");
        expect(conversationPreview(conversation)).toBe("Đã gửi tệp đính kèm");
    });

    it("matches stored messages to conversations by account thread type and thread id", () => {
        expect(conversationMatchesMessage(baseConversation, inbound)).toBe(true);
        expect(conversationMatchesMessage(baseConversation, { ...inbound, account_id: "bot2" })).toBe(false);
        expect(conversationMatchesMessage(baseConversation, { ...inbound, thread_id: "u2" })).toBe(false);
    });

    it("sorts pinned conversations before newest conversations", () => {
        const oldPinned: MessageConversationSummary = {
            ...baseConversation,
            thread_key: "bot1:user:pinned",
            thread_id: "pinned",
            pinned: true,
            latest_message_at: "2026-06-26T09:30:00.000Z",
        };
        const newNormal: MessageConversationSummary = {
            ...baseConversation,
            thread_key: "bot1:user:new",
            thread_id: "new",
            latest_message_at: "2026-06-27T10:30:00.000Z",
        };

        expect(sortMessageBoxConversations([newNormal, oldPinned]).map((item) => item.thread_id)).toEqual([
            "pinned",
            "new",
        ]);
    });

    it("classifies listener payloads that should refresh the inbox", () => {
        expect(classifyListenerEvent("message", { threadId: "u1" })).toEqual({
            shouldRefresh: true,
            threadId: "u1",
            threadType: undefined,
        });
        expect(classifyListenerEvent("old_messages", [{ grid: "g1", type: 1 }])).toEqual({
            shouldRefresh: true,
            threadId: "g1",
            threadType: "group",
        });
        expect(classifyListenerEvent("typing", { threadId: "u1" })).toEqual({ shouldRefresh: false });
    });
});
```

- [ ] **Step 2: Run the model tests and verify they fail**

Run from `ui-next/`:

```powershell
npm run test -- messageBoxModel.test.ts
```

Expected: fail because `messageBoxModel.ts` does not exist.

- [ ] **Step 3: Implement the model helpers**

Create `ui-next/src/features/messages/messageBoxModel.ts`:

```ts
import type { MessageConversationSummary, MessageThreadType, SyncedMessage } from "./messageTypes";

export type ListenerRefreshHint = {
    shouldRefresh: boolean;
    threadId?: string;
    threadType?: MessageThreadType;
};

type RecordValue = Record<string, unknown>;

export function buildThreadKey(accountId: string, threadType: MessageThreadType, threadId: string) {
    return `${accountId}:${threadType}:${threadId}`;
}

function isRecord(value: unknown): value is RecordValue {
    return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function stringValue(value: unknown): string | undefined {
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function firstString(record: RecordValue, keys: string[]): string | undefined {
    for (const key of keys) {
        const value = stringValue(record[key]);
        if (value) return value;
    }
    return undefined;
}

function detectThreadType(value: unknown): MessageThreadType | undefined {
    if (value === 1 || String(value).toLowerCase() === "group") return "group";
    if (value === 0 || String(value).toLowerCase() === "user") return "user";
    return undefined;
}

export function conversationTitle(conversation: MessageConversationSummary) {
    return conversation.thread_label || conversation.latest_message?.sender_name || conversation.thread_id;
}

export function conversationInitials(conversation: MessageConversationSummary) {
    const words = conversationTitle(conversation)
        .split(/\s+/)
        .map((part) => part.trim())
        .filter(Boolean);
    const initials = words.slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
    return initials || "#";
}

export function conversationPreview(conversation: MessageConversationSummary) {
    const text = conversation.latest_message?.message_text?.trim();
    if (text) return text;
    if (conversation.latest_message?.attachments?.length) return "Đã gửi tệp đính kèm";
    return "Chưa có nội dung văn bản";
}

export function messageTimeMs(message?: SyncedMessage) {
    if (!message) return 0;
    if (typeof message.timestamp === "number" && Number.isFinite(message.timestamp)) return message.timestamp;

    const value = message.sent_at ?? message.synced_at ?? message.updated_at;
    const parsed = value ? Date.parse(value) : Number.NaN;
    return Number.isFinite(parsed) ? parsed : 0;
}

export function conversationTimeMs(conversation: MessageConversationSummary) {
    const value = conversation.latest_message_at ?? conversation.latest_message?.sent_at ?? conversation.latest_message?.synced_at;
    const parsed = value ? Date.parse(value) : Number.NaN;
    if (Number.isFinite(parsed)) return parsed;
    return messageTimeMs(conversation.latest_message);
}

export function formatConversationTime(value?: string) {
    if (!value) return "Chưa có thời gian";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(date);
}

export function conversationMatchesMessage(
    conversation: Pick<MessageConversationSummary, "account_id" | "thread_id" | "thread_type">,
    message: Pick<SyncedMessage, "account_id" | "thread_id" | "thread_type">,
) {
    return (
        conversation.account_id === message.account_id &&
        conversation.thread_id === message.thread_id &&
        conversation.thread_type === message.thread_type
    );
}

export function sortMessageBoxConversations(conversations: MessageConversationSummary[]) {
    return [...conversations].sort((left, right) => {
        if (Boolean(left.pinned) !== Boolean(right.pinned)) return left.pinned ? -1 : 1;
        return conversationTimeMs(right) - conversationTimeMs(left);
    });
}

function firstListenerRecord(payload: unknown): RecordValue | undefined {
    if (isRecord(payload)) return payload;
    if (Array.isArray(payload)) {
        for (const item of payload) {
            if (isRecord(item)) return item;
        }
    }
    return undefined;
}

export function classifyListenerEvent(eventName: string, payload: unknown): ListenerRefreshHint {
    if (eventName !== "message" && eventName !== "old_messages") return { shouldRefresh: false };

    const record = firstListenerRecord(payload);
    if (!record) return { shouldRefresh: true };

    const threadId = firstString(record, [
        "threadId",
        "thread_id",
        "groupId",
        "group_id",
        "grid",
        "gridId",
        "idTo",
        "uidTo",
        "uidFrom",
        "senderId",
    ]);
    const threadType = detectThreadType(record.type ?? record.threadType ?? record.thread_type);

    return { shouldRefresh: true, threadId, threadType };
}
```

- [ ] **Step 4: Run the model tests and verify they pass**

Run from `ui-next/`:

```powershell
npm run test -- messageBoxModel.test.ts
```

Expected: pass.

- [ ] **Step 5: Commit**

```powershell
git add ui-next/src/features/messages/messageBoxModel.ts ui-next/src/features/messages/messageBoxModel.test.ts
git commit -m "feat: add message box model helpers"
```

## Task 3: Chat Bubble Component

**Files:**

- Create: `ui-next/src/features/messages/ChatBubble.tsx`
- Create: `ui-next/src/features/messages/ChatBubble.test.tsx`

- [ ] **Step 1: Write the failing bubble tests**

Create `ui-next/src/features/messages/ChatBubble.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChatBubble } from "./ChatBubble";
import type { SyncedMessage } from "./messageTypes";

const baseMessage: SyncedMessage = {
    message_id: "m1",
    account_id: "bot1",
    thread_id: "u1",
    thread_type: "user",
    direction: "inbound",
    sender_name: "Lan Anh",
    message_text: "Em cần tư vấn thêm",
    sent_at: "2026-06-27T09:30:00.000Z",
    synced_at: "2026-06-27T09:30:01.000Z",
    updated_at: "2026-06-27T09:30:01.000Z",
};

describe("ChatBubble", () => {
    it("renders inbound and outbound bubbles with accessible labels", () => {
        const { rerender } = render(<ChatBubble message={baseMessage} />);
        expect(screen.getByLabelText(/Tin đến từ Lan Anh/i)).toHaveClass("chat-bubble-inbound");
        expect(screen.getByText("Em cần tư vấn thêm")).toBeInTheDocument();

        rerender(<ChatBubble message={{ ...baseMessage, direction: "outbound", sender_name: undefined }} />);
        expect(screen.getByLabelText(/Tin đã gửi/i)).toHaveClass("chat-bubble-outbound");
    });

    it("renders image and file attachments inside the bubble", () => {
        render(
            <ChatBubble
                message={{
                    ...baseMessage,
                    message_text: "",
                    attachments: [
                        { title: "anh.png", href: "/messages/media/anh.png", thumb: "/messages/media/anh.png", type: "image/png" },
                        { title: "bao-gia.pdf", href: "/messages/media/bao-gia.pdf", type: "application/pdf" },
                    ],
                }}
            />,
        );

        expect(screen.getByRole("img", { name: "anh.png" })).toBeInTheDocument();
        expect(screen.getByText("bao-gia.pdf")).toBeInTheDocument();
    });

    it("marks hidden messages without hiding their audit text", () => {
        render(<ChatBubble message={{ ...baseMessage, hidden: true }} />);
        expect(screen.getByText("Đã ẩn")).toBeInTheDocument();
        expect(screen.getByText("Em cần tư vấn thêm")).toBeInTheDocument();
    });
});
```

- [ ] **Step 2: Run the bubble tests and verify they fail**

Run from `ui-next/`:

```powershell
npm run test -- ChatBubble.test.tsx
```

Expected: fail because `ChatBubble.tsx` does not exist.

- [ ] **Step 3: Implement `ChatBubble`**

Create `ui-next/src/features/messages/ChatBubble.tsx`:

```tsx
import { Badge } from "../../shared/ui";
import { formatConversationTime } from "./messageBoxModel";
import type { SyncedMessage } from "./messageTypes";

type AttachmentView = {
    key: string;
    title: string;
    href?: string;
    preview?: string;
    kind: "image" | "video" | "file";
    meta?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function stringValue(value: unknown): string | undefined {
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function safeUrl(value: unknown) {
    const url = stringValue(value);
    if (!url) return undefined;
    return /^(https?:\/\/|\/)/i.test(url) ? url : undefined;
}

function titleFromUrl(url?: string) {
    if (!url) return undefined;
    const path = url.split("?")[0]?.split("#")[0] ?? "";
    const segment = path.split("/").filter(Boolean).pop();
    if (!segment) return undefined;
    try {
        return decodeURIComponent(segment);
    } catch {
        return segment;
    }
}

function fileSize(value: unknown) {
    const size = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(size) || size <= 0) return undefined;
    if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    if (size >= 1024) return `${Math.round(size / 1024)} KB`;
    return `${Math.round(size)} B`;
}

function attachmentKind(type: string, title: string, href?: string): AttachmentView["kind"] {
    const text = `${type} ${title} ${href ?? ""}`.toLowerCase();
    if (type.startsWith("image/") || /\.(png|jpe?g|gif|webp|bmp|svg)(\?|#|$)/i.test(text)) return "image";
    if (type.startsWith("video/") || /\.(mp4|mov|webm|m4v)(\?|#|$)/i.test(text)) return "video";
    return "file";
}

function parseAttachments(message: SyncedMessage): AttachmentView[] {
    const attachments = Array.isArray(message.attachments) ? message.attachments : [];
    return attachments.flatMap((item, index) => {
        if (!isRecord(item)) return [];
        const params = isRecord(item.params) ? item.params : {};
        const href = safeUrl(item.href) ?? safeUrl(item.url) ?? safeUrl(item.fileUrl) ?? safeUrl(params.url);
        const preview = safeUrl(item.thumb) ?? safeUrl(item.thumbUrl) ?? safeUrl(params.thumb) ?? href;
        const title =
            stringValue(item.title) ??
            stringValue(item.fileName) ??
            stringValue(item.name) ??
            stringValue(params.fileName) ??
            titleFromUrl(href) ??
            `Attachment ${index + 1}`;
        const type = (stringValue(item.type) ?? stringValue(params.mimeType) ?? "").toLowerCase();
        const meta = [type || undefined, fileSize(item.size ?? params.fileSize)].filter(Boolean).join(" · ");

        return [
            {
                key: `${message.message_id}-${index}-${title}`,
                title,
                href,
                preview,
                kind: attachmentKind(type, title, href),
                meta: meta || undefined,
            },
        ];
    });
}

function senderName(message: SyncedMessage) {
    if (message.direction === "outbound") return "Tin đã gửi";
    return `Tin đến từ ${message.sender_name || "khách"}`;
}

export function ChatBubble({ message }: { message: SyncedMessage }) {
    const text = message.message_text?.trim();
    const attachments = parseAttachments(message);
    const outbound = message.direction === "outbound";
    const time = formatConversationTime(message.sent_at ?? message.synced_at);

    return (
        <article
            className={[
                "chat-bubble",
                outbound ? "chat-bubble-outbound" : "chat-bubble-inbound",
                message.hidden ? "chat-bubble-hidden" : "",
            ].filter(Boolean).join(" ")}
            aria-label={senderName(message)}
        >
            {!outbound && message.sender_name ? <span className="chat-bubble-sender">{message.sender_name}</span> : null}
            {text ? <p>{text}</p> : attachments.length ? null : <p>Không có nội dung văn bản</p>}
            {attachments.length ? (
                <div className="chat-bubble-attachments" aria-label={`Đính kèm ${message.message_id}`}>
                    {attachments.map((attachment) => {
                        if (attachment.kind === "image" && attachment.preview) {
                            return (
                                <a key={attachment.key} className="chat-image-attachment" href={attachment.href ?? attachment.preview} target="_blank" rel="noreferrer">
                                    <img src={attachment.preview} alt={attachment.title} />
                                </a>
                            );
                        }
                        if (attachment.kind === "video" && attachment.href) {
                            return (
                                <video key={attachment.key} className="chat-video-attachment" src={attachment.href} controls preload="metadata" aria-label={attachment.title} />
                            );
                        }
                        return (
                            <a key={attachment.key} className="chat-file-attachment" href={attachment.href} target="_blank" rel="noreferrer" aria-disabled={!attachment.href}>
                                <span className="chat-file-mark">FILE</span>
                                <span className="chat-file-main">
                                    <strong>{attachment.title}</strong>
                                    {attachment.meta ? <span>{attachment.meta}</span> : null}
                                </span>
                            </a>
                        );
                    })}
                </div>
            ) : null}
            <footer className="chat-bubble-meta">
                <time dateTime={message.sent_at ?? message.synced_at}>{time}</time>
                {message.hidden ? <Badge tone="neutral">Đã ẩn</Badge> : null}
            </footer>
        </article>
    );
}
```

- [ ] **Step 4: Run the bubble tests and verify they pass**

Run from `ui-next/`:

```powershell
npm run test -- ChatBubble.test.tsx
```

Expected: pass.

- [ ] **Step 5: Commit**

```powershell
git add ui-next/src/features/messages/ChatBubble.tsx ui-next/src/features/messages/ChatBubble.test.tsx
git commit -m "feat: render zalo style chat bubbles"
```

## Task 4: Chat Composer

**Files:**

- Create: `ui-next/src/features/messages/ChatComposer.tsx`
- Create: `ui-next/src/features/messages/ChatComposer.test.tsx`

- [ ] **Step 1: Write the failing composer tests**

Create `ui-next/src/features/messages/ChatComposer.test.tsx`:

```tsx
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatComposer } from "./ChatComposer";

describe("ChatComposer", () => {
    it("sends with Enter and clears content after success", async () => {
        const onSend = vi.fn(async () => undefined);
        render(<ChatComposer targetLabel="Lan Anh qua Bot 1" onSend={onSend} />);
        const input = screen.getByRole("textbox", { name: "Nhập tin nhắn" });

        await userEvent.type(input, "Xin chào");
        fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

        await waitFor(() => expect(onSend).toHaveBeenCalledWith("Xin chào", []));
        expect(input).toHaveValue("");
    });

    it("keeps a newline for Shift Enter", async () => {
        const onSend = vi.fn();
        render(<ChatComposer targetLabel="Lan Anh qua Bot 1" onSend={onSend} />);
        const input = screen.getByRole("textbox", { name: "Nhập tin nhắn" });

        await userEvent.type(input, "Dòng 1");
        fireEvent.keyDown(input, { key: "Enter", code: "Enter", shiftKey: true });

        expect(onSend).not.toHaveBeenCalled();
    });

    it("does not send while IME composition is active", async () => {
        const onSend = vi.fn();
        render(<ChatComposer targetLabel="Lan Anh qua Bot 1" onSend={onSend} />);
        const input = screen.getByRole("textbox", { name: "Nhập tin nhắn" });

        await userEvent.type(input, "xin");
        fireEvent.compositionStart(input);
        fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
        fireEvent.compositionEnd(input);

        expect(onSend).not.toHaveBeenCalled();
        expect(input).toHaveValue("xin");
    });

    it("keeps content and attachments when send fails", async () => {
        const onSend = vi.fn(async () => {
            throw new Error("Zalo send failed");
        });
        render(<ChatComposer targetLabel="Lan Anh qua Bot 1" onSend={onSend} />);
        const input = screen.getByRole("textbox", { name: "Nhập tin nhắn" });
        const file = new File(["pdf"], "bao-gia.pdf", { type: "application/pdf" });

        await userEvent.type(input, "Gửi báo giá");
        await userEvent.upload(screen.getByLabelText("Đính kèm file"), file);
        await userEvent.click(screen.getByRole("button", { name: "Gửi" }));

        expect(await screen.findByText("Zalo send failed")).toBeInTheDocument();
        expect(input).toHaveValue("Gửi báo giá");
        expect(screen.getByText("bao-gia.pdf")).toBeInTheDocument();
    });

    it("fills text from AI suggestion without sending", async () => {
        const onSend = vi.fn();
        render(<ChatComposer targetLabel="Lan Anh qua Bot 1" suggestedText="Em gửi thông tin ngay ạ." onSend={onSend} />);

        expect(screen.getByRole("textbox", { name: "Nhập tin nhắn" })).toHaveValue("Em gửi thông tin ngay ạ.");
        expect(onSend).not.toHaveBeenCalled();
    });
});
```

- [ ] **Step 2: Run the composer tests and verify they fail**

Run from `ui-next/`:

```powershell
npm run test -- ChatComposer.test.tsx
```

Expected: fail because `ChatComposer.tsx` does not exist.

- [ ] **Step 3: Implement `ChatComposer`**

Create `ui-next/src/features/messages/ChatComposer.tsx`:

```tsx
import { Paperclip, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../../shared/ui";

type ChatComposerProps = {
    targetLabel: string;
    suggestedText?: string;
    disabled?: boolean;
    onSend: (text: string, attachments: File[]) => Promise<void> | void;
};

function formatFileSize(size: number) {
    if (!Number.isFinite(size) || size <= 0) return "0 B";
    if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    if (size >= 1024) return `${Math.round(size / 1024)} KB`;
    return `${Math.round(size)} B`;
}

export function ChatComposer({ targetLabel, suggestedText, disabled = false, onSend }: ChatComposerProps) {
    const [text, setText] = useState("");
    const [attachments, setAttachments] = useState<File[]>([]);
    const [error, setError] = useState<string | undefined>();
    const [sending, setSending] = useState(false);
    const composingRef = useRef(false);
    const fileRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (suggestedText !== undefined) {
            setText(suggestedText);
            setError(undefined);
        }
    }, [suggestedText]);

    const trimmed = text.trim();
    const canSend = !disabled && !sending && Boolean(trimmed || attachments.length);

    async function sendNow() {
        if (!canSend) return;
        setSending(true);
        setError(undefined);
        try {
            await onSend(trimmed, attachments);
            setText("");
            setAttachments([]);
            if (fileRef.current) fileRef.current.value = "";
        } catch (sendError) {
            setError(sendError instanceof Error ? sendError.message : String(sendError));
        } finally {
            setSending(false);
        }
    }

    return (
        <form
            className="chat-composer"
            aria-label={`Gửi tin nhắn đến ${targetLabel}`}
            onSubmit={(event) => {
                event.preventDefault();
                void sendNow();
            }}
        >
            <div className="chat-composer-target">{targetLabel}</div>
            {attachments.length ? (
                <ul className="chat-composer-attachments" aria-label="File chuẩn bị gửi">
                    {attachments.map((file, index) => (
                        <li key={`${file.name}-${file.size}-${file.lastModified}`}>
                            <span>
                                <strong>{file.name}</strong>
                                <small>{formatFileSize(file.size)}</small>
                            </span>
                            <button
                                type="button"
                                aria-label={`Xóa file ${file.name}`}
                                disabled={sending}
                                onClick={() => setAttachments((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                            >
                                <X size={14} aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}
            {error ? <div className="validation-danger">{error}</div> : null}
            <div className="chat-composer-row">
                <label className={disabled || sending ? "chat-attach-button is-disabled" : "chat-attach-button"}>
                    <Paperclip size={18} aria-hidden="true" />
                    <span>Đính kèm</span>
                    <input
                        ref={fileRef}
                        type="file"
                        multiple
                        disabled={disabled || sending}
                        aria-label="Đính kèm file"
                        onChange={(event) => {
                            setAttachments(Array.from(event.currentTarget.files ?? []));
                            setError(undefined);
                        }}
                    />
                </label>
                <textarea
                    rows={1}
                    value={text}
                    aria-label="Nhập tin nhắn"
                    disabled={disabled || sending}
                    onCompositionStart={() => {
                        composingRef.current = true;
                    }}
                    onCompositionEnd={() => {
                        composingRef.current = false;
                    }}
                    onChange={(event) => {
                        setText(event.target.value);
                        setError(undefined);
                    }}
                    onKeyDown={(event) => {
                        if (event.key !== "Enter") return;
                        if (event.shiftKey || composingRef.current) return;
                        event.preventDefault();
                        void sendNow();
                    }}
                />
                <Button type="submit" variant="primary" icon={<Send size={16} aria-hidden="true" />} disabled={!canSend}>
                    {sending ? "Đang gửi" : "Gửi"}
                </Button>
            </div>
        </form>
    );
}
```

- [ ] **Step 4: Run the composer tests and verify they pass**

Run from `ui-next/`:

```powershell
npm run test -- ChatComposer.test.tsx
```

Expected: pass.

- [ ] **Step 5: Commit**

```powershell
git add ui-next/src/features/messages/ChatComposer.tsx ui-next/src/features/messages/ChatComposer.test.tsx
git commit -m "feat: add immediate send chat composer"
```

## Task 5: Multi-Account Listener Hook

**Files:**

- Create: `ui-next/src/features/messages/useMessageListeners.ts`
- Create: `ui-next/src/features/messages/useMessageListeners.test.tsx`

- [ ] **Step 1: Write the failing listener hook tests**

Create `ui-next/src/features/messages/useMessageListeners.test.tsx`:

```tsx
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useMessageListeners } from "./useMessageListeners";

class MockEventSource {
    static instances: MockEventSource[] = [];
    url: string;
    listeners = new Map<string, Array<(event: MessageEvent) => void>>();
    close = vi.fn();

    constructor(url: string) {
        this.url = url;
        MockEventSource.instances.push(this);
    }

    addEventListener(type: string, callback: (event: MessageEvent) => void) {
        const current = this.listeners.get(type) ?? [];
        current.push(callback);
        this.listeners.set(type, current);
    }

    emit(type: string, data: unknown) {
        for (const callback of this.listeners.get(type) ?? []) {
            callback({ data: JSON.stringify(data) } as MessageEvent);
        }
    }
}

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    MockEventSource.instances = [];
});

describe("useMessageListeners", () => {
    it("opens one EventSource per active account and closes removed streams", () => {
        vi.stubGlobal("EventSource", MockEventSource);
        const onRefresh = vi.fn();
        const { rerender, unmount } = renderHook(
            ({ accountIds }) => useMessageListeners({ accountIds, onRefresh }),
            { initialProps: { accountIds: ["bot1", "bot2"] } },
        );

        expect(MockEventSource.instances.map((source) => source.url)).toEqual([
            "/api/bot1/listen",
            "/api/bot2/listen",
        ]);

        rerender({ accountIds: ["bot2"] });
        expect(MockEventSource.instances[0].close).toHaveBeenCalledOnce();

        unmount();
        expect(MockEventSource.instances[1].close).toHaveBeenCalledOnce();
    });

    it("debounces message refresh callbacks", () => {
        vi.useFakeTimers();
        vi.stubGlobal("EventSource", MockEventSource);
        const onRefresh = vi.fn();
        renderHook(() => useMessageListeners({ accountIds: ["bot1"], onRefresh, debounceMs: 200 }));

        act(() => {
            MockEventSource.instances[0].emit("message", { threadId: "u1", type: 0 });
            MockEventSource.instances[0].emit("message", { threadId: "u1", type: 0 });
            vi.advanceTimersByTime(199);
        });
        expect(onRefresh).not.toHaveBeenCalled();

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(onRefresh).toHaveBeenCalledTimes(1);
        expect(onRefresh).toHaveBeenCalledWith({
            accountId: "bot1",
            eventName: "message",
            threadId: "u1",
            threadType: "user",
        });
    });

    it("tracks listener status transitions", () => {
        vi.stubGlobal("EventSource", MockEventSource);
        const { result } = renderHook(() => useMessageListeners({ accountIds: ["bot1"], onRefresh: vi.fn() }));

        expect(result.current.statuses.bot1).toBe("connecting");
        act(() => MockEventSource.instances[0].emit("ready", { message: "ok" }));
        expect(result.current.statuses.bot1).toBe("connected");
        act(() => MockEventSource.instances[0].emit("error", { error: "lost" }));
        expect(result.current.statuses.bot1).toBe("error");
    });
});
```

- [ ] **Step 2: Run the listener hook tests and verify they fail**

Run from `ui-next/`:

```powershell
npm run test -- useMessageListeners.test.tsx
```

Expected: fail because `useMessageListeners.ts` does not exist.

- [ ] **Step 3: Implement the listener hook**

Create `ui-next/src/features/messages/useMessageListeners.ts`:

```ts
import { useEffect, useRef, useState } from "react";
import { classifyListenerEvent } from "./messageBoxModel";
import type { MessageThreadType } from "./messageTypes";

export type ListenerStatus = "connecting" | "connected" | "error" | "closed";

type RefreshPayload = {
    accountId: string;
    eventName: string;
    threadId?: string;
    threadType?: MessageThreadType;
};

type UseMessageListenersParams = {
    accountIds: string[];
    debounceMs?: number;
    onRefresh: (payload: RefreshPayload) => void;
};

type ListenerRecord = {
    source: EventSource;
    latest?: RefreshPayload;
    timer?: number;
};

export function useMessageListeners({ accountIds, debounceMs = 350, onRefresh }: UseMessageListenersParams) {
    const [statuses, setStatuses] = useState<Record<string, ListenerStatus>>({});
    const recordsRef = useRef(new Map<string, ListenerRecord>());
    const onRefreshRef = useRef(onRefresh);
    onRefreshRef.current = onRefresh;

    useEffect(() => {
        const wanted = new Set(accountIds);

        for (const [accountId, record] of recordsRef.current) {
            if (!wanted.has(accountId)) {
                if (record.timer) window.clearTimeout(record.timer);
                record.source.close();
                recordsRef.current.delete(accountId);
                setStatuses((current) => ({ ...current, [accountId]: "closed" }));
            }
        }

        for (const accountId of accountIds) {
            if (recordsRef.current.has(accountId)) continue;

            const source = new EventSource(`/api/${encodeURIComponent(accountId)}/listen`);
            const record: ListenerRecord = { source };
            recordsRef.current.set(accountId, record);
            setStatuses((current) => ({ ...current, [accountId]: "connecting" }));

            const scheduleRefresh = (eventName: string, event: MessageEvent) => {
                let payload: unknown;
                try {
                    payload = JSON.parse(event.data) as unknown;
                } catch {
                    payload = event.data;
                }
                const hint = classifyListenerEvent(eventName, payload);
                if (!hint.shouldRefresh) return;

                record.latest = {
                    accountId,
                    eventName,
                    threadId: hint.threadId,
                    threadType: hint.threadType,
                };
                if (record.timer) window.clearTimeout(record.timer);
                record.timer = window.setTimeout(() => {
                    if (record.latest) onRefreshRef.current(record.latest);
                    record.timer = undefined;
                }, debounceMs);
            };

            source.addEventListener("ready", () => setStatuses((current) => ({ ...current, [accountId]: "connected" })));
            source.addEventListener("connected", () => setStatuses((current) => ({ ...current, [accountId]: "connected" })));
            source.addEventListener("error", () => setStatuses((current) => ({ ...current, [accountId]: "error" })));
            source.addEventListener("message", (event) => scheduleRefresh("message", event as MessageEvent));
            source.addEventListener("old_messages", (event) => scheduleRefresh("old_messages", event as MessageEvent));
        }

        return () => {
            for (const record of recordsRef.current.values()) {
                if (record.timer) window.clearTimeout(record.timer);
                record.source.close();
            }
            recordsRef.current.clear();
        };
    }, [accountIds.join("|"), debounceMs]);

    return { statuses };
}
```

- [ ] **Step 4: Run the listener hook tests and verify they pass**

Run from `ui-next/`:

```powershell
npm run test -- useMessageListeners.test.tsx
```

Expected: pass.

- [ ] **Step 5: Commit**

```powershell
git add ui-next/src/features/messages/useMessageListeners.ts ui-next/src/features/messages/useMessageListeners.test.tsx
git commit -m "feat: add multi account message listeners"
```

## Task 6: Conversation List

**Files:**

- Create: `ui-next/src/features/messages/ConversationList.tsx`
- Create: `ui-next/src/features/messages/ConversationList.test.tsx`

- [ ] **Step 1: Write the failing conversation list tests**

Create `ui-next/src/features/messages/ConversationList.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ConversationList } from "./ConversationList";
import type { MessageConversationSummary } from "./messageTypes";

const conversations: MessageConversationSummary[] = [
    {
        account_id: "bot1",
        thread_id: "u1",
        thread_type: "user",
        thread_key: "bot1:user:u1",
        handled: false,
        message_count: 2,
        inbound_count: 2,
        outbound_count: 0,
        unhandled_count: 2,
        thread_label: "Lan Anh",
        latest_message_at: "2026-06-27T09:30:00.000Z",
        latest_message: {
            message_id: "m1",
            account_id: "bot1",
            thread_id: "u1",
            thread_type: "user",
            direction: "inbound",
            sender_name: "Lan Anh",
            message_text: "Em cần tư vấn thêm",
            synced_at: "2026-06-27T09:30:01.000Z",
            updated_at: "2026-06-27T09:30:01.000Z",
        },
    },
];

describe("ConversationList", () => {
    it("renders conversations with listener status and active state", () => {
        render(
            <ConversationList
                conversations={conversations}
                activeKey="bot1:user:u1"
                status="success"
                total={1}
                listenerStatuses={{ bot1: "connected" }}
                searchText=""
                onSearchTextChange={vi.fn()}
                onSelect={vi.fn()}
                onReload={vi.fn()}
            />,
        );

        expect(screen.getByRole("button", { name: /Lan Anh/i })).toHaveClass("active");
        expect(screen.getByText("bot1")).toBeInTheDocument();
        expect(screen.getByText("connected")).toBeInTheDocument();
        expect(screen.getByText("Em cần tư vấn thêm")).toBeInTheDocument();
        expect(screen.getByText("Chưa xử lý")).toBeInTheDocument();
    });

    it("calls search and select callbacks", async () => {
        const onSearchTextChange = vi.fn();
        const onSelect = vi.fn();
        render(
            <ConversationList
                conversations={conversations}
                activeKey={undefined}
                status="success"
                total={1}
                listenerStatuses={{ bot1: "connected" }}
                searchText=""
                onSearchTextChange={onSearchTextChange}
                onSelect={onSelect}
                onReload={vi.fn()}
            />,
        );

        await userEvent.type(screen.getByRole("searchbox", { name: "Tìm hội thoại" }), "Lan");
        await userEvent.click(screen.getByRole("button", { name: /Lan Anh/i }));

        expect(onSearchTextChange).toHaveBeenCalledWith("L");
        expect(onSelect).toHaveBeenCalledWith(conversations[0]);
    });

    it("renders an empty state with reload action", async () => {
        const onReload = vi.fn();
        render(
            <ConversationList
                conversations={[]}
                activeKey={undefined}
                status="success"
                total={0}
                listenerStatuses={{}}
                searchText=""
                onSearchTextChange={vi.fn()}
                onSelect={vi.fn()}
                onReload={onReload}
            />,
        );

        expect(screen.getByText("Chưa có hội thoại đã lưu.")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Tải lại" }));
        expect(onReload).toHaveBeenCalledOnce();
    });
});
```

- [ ] **Step 2: Run the list tests and verify they fail**

Run from `ui-next/`:

```powershell
npm run test -- ConversationList.test.tsx
```

Expected: fail because `ConversationList.tsx` does not exist.

- [ ] **Step 3: Implement `ConversationList`**

Create `ui-next/src/features/messages/ConversationList.tsx`:

```tsx
import { RefreshCcw, Search } from "lucide-react";
import { Badge, Button } from "../../shared/ui";
import {
    conversationInitials,
    conversationPreview,
    conversationTitle,
    formatConversationTime,
    sortMessageBoxConversations,
} from "./messageBoxModel";
import type { ListenerStatus } from "./useMessageListeners";
import type { MessageConversationSummary } from "./messageTypes";

type LoadStatus = "idle" | "loading" | "success" | "error";

type ConversationListProps = {
    conversations: MessageConversationSummary[];
    activeKey?: string;
    status: LoadStatus;
    error?: string;
    total: number;
    listenerStatuses: Record<string, ListenerStatus>;
    searchText: string;
    onSearchTextChange: (value: string) => void;
    onSelect: (conversation: MessageConversationSummary) => void;
    onReload: () => void;
};

function statusTone(status?: ListenerStatus) {
    if (status === "connected") return "success";
    if (status === "error") return "danger";
    if (status === "connecting") return "info";
    return "neutral";
}

export function ConversationList({
    conversations,
    activeKey,
    status,
    error,
    total,
    listenerStatuses,
    searchText,
    onSearchTextChange,
    onSelect,
    onReload,
}: ConversationListProps) {
    const sorted = sortMessageBoxConversations(conversations);

    return (
        <aside className="zalo-conversation-list" aria-label="Danh sách hội thoại">
            <header className="zalo-list-header">
                <div>
                    <span className="eyebrow">Tin nhắn</span>
                    <h1>Hộp thoại</h1>
                    <p>{total} hội thoại</p>
                </div>
                <Button type="button" variant="ghost" icon={<RefreshCcw size={16} aria-hidden="true" />} onClick={onReload}>
                    Tải lại
                </Button>
            </header>
            <label className="zalo-search">
                <Search size={16} aria-hidden="true" />
                <span>Tìm hội thoại</span>
                <input
                    type="search"
                    value={searchText}
                    aria-label="Tìm hội thoại"
                    onChange={(event) => onSearchTextChange(event.target.value)}
                />
            </label>
            <div className="zalo-list-status" aria-label="Trạng thái realtime">
                {Object.entries(listenerStatuses).length ? (
                    Object.entries(listenerStatuses).map(([accountId, listenerStatus]) => (
                        <Badge key={accountId} tone={statusTone(listenerStatus)}>
                            {accountId} {listenerStatus}
                        </Badge>
                    ))
                ) : (
                    <Badge tone="neutral">Không có realtime</Badge>
                )}
            </div>
            {status === "loading" ? <div className="account-state">Đang tải hội thoại...</div> : null}
            {status === "error" ? <div className="validation-danger">Không tải được hội thoại: {error ?? "lỗi không xác định"}</div> : null}
            {status === "success" && sorted.length === 0 ? <div className="account-state">Chưa có hội thoại đã lưu.</div> : null}
            <div className="zalo-conversation-rows" role="list" aria-label="Hội thoại">
                {sorted.map((conversation) => {
                    const title = conversationTitle(conversation);
                    const active = activeKey === conversation.thread_key;
                    return (
                        <button
                            key={conversation.thread_key}
                            type="button"
                            className={active ? "zalo-conversation-row active" : "zalo-conversation-row"}
                            onClick={() => onSelect(conversation)}
                            aria-label={`${title} ${conversation.account_id}`}
                        >
                            <span className="zalo-avatar">{conversationInitials(conversation)}</span>
                            <span className="zalo-row-main">
                                <strong>{title}</strong>
                                <span>{conversationPreview(conversation)}</span>
                                <small>
                                    {conversation.account_id} · {conversation.thread_type === "group" ? "Nhóm" : "Cá nhân"} ·{" "}
                                    {formatConversationTime(conversation.latest_message_at ?? conversation.latest_message?.sent_at)}
                                </small>
                            </span>
                            <span className="zalo-row-badges">
                                <Badge tone={conversation.handled ? "success" : "warning"}>
                                    {conversation.handled ? "Đã xử lý" : "Chưa xử lý"}
                                </Badge>
                                {conversation.pinned ? <Badge tone="info">Ghim</Badge> : null}
                            </span>
                        </button>
                    );
                })}
            </div>
        </aside>
    );
}
```

- [ ] **Step 4: Run the list tests and verify they pass**

Run from `ui-next/`:

```powershell
npm run test -- ConversationList.test.tsx
```

Expected: pass.

- [ ] **Step 5: Commit**

```powershell
git add ui-next/src/features/messages/ConversationList.tsx ui-next/src/features/messages/ConversationList.test.tsx
git commit -m "feat: add zalo conversation list"
```

## Task 7: Chat Tools Drawer

**Files:**

- Create: `ui-next/src/features/messages/ChatToolsDrawer.tsx`
- Create: `ui-next/src/features/messages/ChatToolsDrawer.test.tsx`

- [ ] **Step 1: Write the failing tools drawer tests**

Create `ui-next/src/features/messages/ChatToolsDrawer.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatToolsDrawer } from "./ChatToolsDrawer";

describe("ChatToolsDrawer", () => {
    it("does not render when closed", () => {
        render(
            <ChatToolsDrawer
                open={false}
                title="Lan Anh"
                handled={false}
                onClose={vi.fn()}
                onSetHandled={vi.fn()}
                onSuggestAi={vi.fn()}
                onSaveCrm={vi.fn()}
                onSyncRecent={vi.fn()}
            />,
        );
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("runs secondary actions from the drawer", async () => {
        const onSetHandled = vi.fn();
        const onSuggestAi = vi.fn();
        const onSaveCrm = vi.fn();
        const onSyncRecent = vi.fn();
        const onClose = vi.fn();
        render(
            <ChatToolsDrawer
                open
                title="Lan Anh"
                handled={false}
                onClose={onClose}
                onSetHandled={onSetHandled}
                onSuggestAi={onSuggestAi}
                onSaveCrm={onSaveCrm}
                onSyncRecent={onSyncRecent}
            />,
        );

        await userEvent.click(screen.getByRole("button", { name: "Đánh dấu đã xử lý" }));
        await userEvent.click(screen.getByRole("button", { name: "Gợi ý AI" }));
        await userEvent.click(screen.getByRole("button", { name: "Lưu CRM" }));
        await userEvent.click(screen.getByRole("button", { name: "Đồng bộ gần đây" }));
        await userEvent.click(screen.getByRole("button", { name: "Đóng công cụ" }));

        expect(onSetHandled).toHaveBeenCalledWith(true);
        expect(onSuggestAi).toHaveBeenCalledOnce();
        expect(onSaveCrm).toHaveBeenCalledOnce();
        expect(onSyncRecent).toHaveBeenCalledOnce();
        expect(onClose).toHaveBeenCalledOnce();
    });
});
```

- [ ] **Step 2: Run the drawer tests and verify they fail**

Run from `ui-next/`:

```powershell
npm run test -- ChatToolsDrawer.test.tsx
```

Expected: fail because `ChatToolsDrawer.tsx` does not exist.

- [ ] **Step 3: Implement `ChatToolsDrawer`**

Create `ui-next/src/features/messages/ChatToolsDrawer.tsx`:

```tsx
import { Bot, CheckCircle2, RefreshCcw, Save, X } from "lucide-react";
import { Button } from "../../shared/ui";

type ChatToolsDrawerProps = {
    open: boolean;
    title: string;
    handled: boolean;
    busy?: boolean;
    message?: string;
    onClose: () => void;
    onSetHandled: (handled: boolean) => void;
    onSuggestAi: () => void;
    onSaveCrm: () => void;
    onSyncRecent: () => void;
};

export function ChatToolsDrawer({
    open,
    title,
    handled,
    busy = false,
    message,
    onClose,
    onSetHandled,
    onSuggestAi,
    onSaveCrm,
    onSyncRecent,
}: ChatToolsDrawerProps) {
    if (!open) return null;

    return (
        <aside className="chat-tools-drawer" role="dialog" aria-modal="true" aria-label={`Công cụ hội thoại ${title}`}>
            <header>
                <div>
                    <span className="eyebrow">Công cụ</span>
                    <h2>{title}</h2>
                </div>
                <Button type="button" variant="ghost" icon={<X size={16} aria-hidden="true" />} onClick={onClose}>
                    Đóng công cụ
                </Button>
            </header>
            <div className="chat-tools-section">
                <h3>Trạng thái</h3>
                <Button
                    type="button"
                    variant={handled ? "secondary" : "primary"}
                    icon={<CheckCircle2 size={16} aria-hidden="true" />}
                    disabled={busy}
                    onClick={() => onSetHandled(!handled)}
                >
                    {handled ? "Chuyển về chưa xử lý" : "Đánh dấu đã xử lý"}
                </Button>
            </div>
            <div className="chat-tools-section">
                <h3>Trả lời</h3>
                <Button type="button" icon={<Bot size={16} aria-hidden="true" />} disabled={busy} onClick={onSuggestAi}>
                    Gợi ý AI
                </Button>
            </div>
            <div className="chat-tools-section">
                <h3>Dữ liệu</h3>
                <Button type="button" icon={<Save size={16} aria-hidden="true" />} disabled={busy} onClick={onSaveCrm}>
                    Lưu CRM
                </Button>
                <Button type="button" icon={<RefreshCcw size={16} aria-hidden="true" />} disabled={busy} onClick={onSyncRecent}>
                    Đồng bộ gần đây
                </Button>
            </div>
            {message ? <div className="account-state">{message}</div> : null}
        </aside>
    );
}
```

- [ ] **Step 4: Run the drawer tests and verify they pass**

Run from `ui-next/`:

```powershell
npm run test -- ChatToolsDrawer.test.tsx
```

Expected: pass.

- [ ] **Step 5: Commit**

```powershell
git add ui-next/src/features/messages/ChatToolsDrawer.tsx ui-next/src/features/messages/ChatToolsDrawer.test.tsx
git commit -m "feat: add chat tools drawer"
```

## Task 8: Chat Thread Pane

**Files:**

- Create: `ui-next/src/features/messages/ChatThreadPane.tsx`
- Create: `ui-next/src/features/messages/ChatThreadPane.test.tsx`

- [ ] **Step 1: Write the failing thread pane tests**

Create `ui-next/src/features/messages/ChatThreadPane.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatThreadPane } from "./ChatThreadPane";
import type { MessageConversationSummary, MessageThreadResponse } from "./messageTypes";

const conversation: MessageConversationSummary = {
    account_id: "bot1",
    thread_id: "u1",
    thread_type: "user",
    thread_key: "bot1:user:u1",
    handled: false,
    message_count: 1,
    inbound_count: 1,
    outbound_count: 0,
    unhandled_count: 1,
    thread_label: "Lan Anh",
};

const thread: MessageThreadResponse = {
    items: [
        {
            message_id: "m1",
            account_id: "bot1",
            thread_id: "u1",
            thread_type: "user",
            direction: "inbound",
            sender_name: "Lan Anh",
            message_text: "Cần tư vấn",
            synced_at: "2026-06-27T09:30:01.000Z",
            updated_at: "2026-06-27T09:30:01.000Z",
        },
    ],
    total: 1,
    limit: 50,
    offset: 0,
};

describe("ChatThreadPane", () => {
    it("renders empty state without a conversation", () => {
        render(<ChatThreadPane conversation={undefined} thread={undefined} status="idle" onBack={vi.fn()} onOpenTools={vi.fn()} onSend={vi.fn()} />);
        expect(screen.getByText("Chọn một hội thoại để bắt đầu.")).toBeInTheDocument();
    });

    it("renders selected thread and forwards composer sends", async () => {
        const onSend = vi.fn(async () => undefined);
        render(<ChatThreadPane conversation={conversation} thread={thread} status="success" onBack={vi.fn()} onOpenTools={vi.fn()} onSend={onSend} />);

        expect(screen.getByRole("heading", { name: "Lan Anh" })).toBeInTheDocument();
        expect(screen.getByText("Cần tư vấn")).toBeInTheDocument();
        await userEvent.type(screen.getByRole("textbox", { name: "Nhập tin nhắn" }), "Dạ em hỗ trợ");
        await userEvent.click(screen.getByRole("button", { name: "Gửi" }));

        expect(onSend).toHaveBeenCalledWith("Dạ em hỗ trợ", []);
    });

    it("calls back and tools actions", async () => {
        const onBack = vi.fn();
        const onOpenTools = vi.fn();
        render(<ChatThreadPane conversation={conversation} thread={thread} status="success" onBack={onBack} onOpenTools={onOpenTools} onSend={vi.fn()} />);

        await userEvent.click(screen.getByRole("button", { name: "Quay lại danh sách" }));
        await userEvent.click(screen.getByRole("button", { name: "Mở công cụ hội thoại" }));

        expect(onBack).toHaveBeenCalledOnce();
        expect(onOpenTools).toHaveBeenCalledOnce();
    });
});
```

- [ ] **Step 2: Run the thread pane tests and verify they fail**

Run from `ui-next/`:

```powershell
npm run test -- ChatThreadPane.test.tsx
```

Expected: fail because `ChatThreadPane.tsx` does not exist.

- [ ] **Step 3: Implement `ChatThreadPane`**

Create `ui-next/src/features/messages/ChatThreadPane.tsx`:

```tsx
import { ArrowLeft, MoreHorizontal } from "lucide-react";
import { Badge, Button } from "../../shared/ui";
import { ChatBubble } from "./ChatBubble";
import { ChatComposer } from "./ChatComposer";
import { conversationTitle } from "./messageBoxModel";
import type { MessageConversationSummary, MessageThreadResponse } from "./messageTypes";

type LoadStatus = "idle" | "loading" | "success" | "error";

type ChatThreadPaneProps = {
    conversation?: MessageConversationSummary;
    thread?: MessageThreadResponse;
    status: LoadStatus;
    error?: string;
    suggestedText?: string;
    onBack: () => void;
    onOpenTools: () => void;
    onSend: (text: string, attachments: File[]) => Promise<void> | void;
};

export function ChatThreadPane({
    conversation,
    thread,
    status,
    error,
    suggestedText,
    onBack,
    onOpenTools,
    onSend,
}: ChatThreadPaneProps) {
    if (!conversation) {
        return (
            <section className="zalo-thread-pane is-empty" aria-label="Hội thoại">
                <div className="account-state">Chọn một hội thoại để bắt đầu.</div>
            </section>
        );
    }

    const title = conversationTitle(conversation);

    return (
        <section className="zalo-thread-pane" aria-label={`Hội thoại ${title}`}>
            <header className="zalo-thread-header">
                <Button type="button" variant="ghost" icon={<ArrowLeft size={16} aria-hidden="true" />} onClick={onBack}>
                    Quay lại danh sách
                </Button>
                <div>
                    <h1>{title}</h1>
                    <p>
                        {conversation.account_id} · {conversation.thread_type === "group" ? "Nhóm" : "Cá nhân"}
                    </p>
                </div>
                <Badge tone={conversation.handled ? "success" : "warning"}>{conversation.handled ? "Đã xử lý" : "Chưa xử lý"}</Badge>
                <Button type="button" variant="ghost" icon={<MoreHorizontal size={16} aria-hidden="true" />} onClick={onOpenTools}>
                    Mở công cụ hội thoại
                </Button>
            </header>
            <div className="zalo-thread-timeline" aria-label="Dòng tin nhắn">
                {status === "loading" ? <div className="account-state">Đang tải tin nhắn...</div> : null}
                {status === "error" ? <div className="validation-danger">Không tải được tin nhắn: {error ?? "lỗi không xác định"}</div> : null}
                {status === "success" && !thread?.items.length ? <div className="account-state">Hội thoại này chưa có tin nhắn đã lưu.</div> : null}
                {thread?.items.map((message) => <ChatBubble key={message.message_id} message={message} />)}
            </div>
            <ChatComposer targetLabel={`${title} qua ${conversation.account_id}`} suggestedText={suggestedText} onSend={onSend} />
        </section>
    );
}
```

- [ ] **Step 4: Run the thread pane tests and verify they pass**

Run from `ui-next/`:

```powershell
npm run test -- ChatThreadPane.test.tsx
```

Expected: pass.

- [ ] **Step 5: Commit**

```powershell
git add ui-next/src/features/messages/ChatThreadPane.tsx ui-next/src/features/messages/ChatThreadPane.test.tsx
git commit -m "feat: add zalo chat thread pane"
```

## Task 9: Messages Page Orchestration

**Files:**

- Modify: `ui-next/src/features/messages/MessagesPage.tsx`
- Modify: `ui-next/src/features/messages/MessagesPage.test.tsx`

- [ ] **Step 1: Add page tests for the new behavior**

In `ui-next/src/features/messages/MessagesPage.test.tsx`, keep existing API mocks and replace dashboard-specific assertions with these tests:

```tsx
it("loads all conversations by default and opens listeners for every active account", async () => {
    vi.stubGlobal("EventSource", MockEventSource);
    const fetchMock = createFetchMock();
    vi.stubGlobal("fetch", fetchMock);

    renderMessagesPage();

    await screen.findByRole("heading", { name: "Hộp thoại" });
    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/inbox/conversations?status=all&limit=50&offset=0",
            expect.objectContaining({ method: "GET" }),
        ),
    );
    expect(MockEventSource.instances.map((source) => source.url)).toEqual([
        "/api/bot1/listen",
        "/api/bot2/listen",
    ]);
});

it("selects a conversation, loads the thread, and sends through the selected target immediately", async () => {
    vi.stubGlobal("EventSource", MockEventSource);
    const sentMessage = {
        ...latestMessage,
        message_id: "sent1",
        direction: "outbound",
        message_text: "Dạ em hỗ trợ ngay",
        sent_at: "2026-06-27T09:31:00.000Z",
    };
    const fetchMock = createFetchMock({
        "/messages/bot1/thread/user/u1/send": () =>
            ok({
                response: { msgId: "zalo-sent1" },
                message: sentMessage,
            }),
    });
    vi.stubGlobal("fetch", fetchMock);

    renderMessagesPage();

    await userEvent.click(await screen.findByRole("button", { name: /Khach A/i }));
    expect(await screen.findByText("Xin chao")).toBeInTheDocument();

    await userEvent.type(screen.getByRole("textbox", { name: "Nhập tin nhắn" }), "Dạ em hỗ trợ ngay");
    await userEvent.click(screen.getByRole("button", { name: "Gửi" }));

    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/bot1/thread/user/u1/send",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ text: "Dạ em hỗ trợ ngay" }),
            }),
        ),
    );
    expect(await screen.findByText("Dạ em hỗ trợ ngay")).toBeInTheDocument();
});

it("refreshes the selected thread after a realtime message event", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("EventSource", MockEventSource);
    const fetchMock = createFetchMock();
    vi.stubGlobal("fetch", fetchMock);

    renderMessagesPage();
    await userEvent.click(await screen.findByRole("button", { name: /Khach A/i }));
    fetchMock.mockClear();

    act(() => {
        MockEventSource.instances[0].emit("message", { threadId: "u1", type: 0 });
        vi.advanceTimersByTime(350);
    });

    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/inbox/conversations?status=all&limit=50&offset=0",
            expect.objectContaining({ method: "GET" }),
        ),
    );
    expect(fetchMock).toHaveBeenCalledWith("/messages/bot1/thread/user/u1", expect.objectContaining({ method: "GET" }));
    vi.useRealTimers();
});

it("uses the tools drawer for AI suggestions without sending", async () => {
    vi.stubGlobal("EventSource", MockEventSource);
    const fetchMock = createFetchMock({
        "/messages/bot1/thread/user/u1/ai-suggest": () => ok({ text: "Em gửi thông tin ngay ạ." }),
    });
    vi.stubGlobal("fetch", fetchMock);

    renderMessagesPage();
    await userEvent.click(await screen.findByRole("button", { name: /Khach A/i }));
    await userEvent.click(screen.getByRole("button", { name: "Mở công cụ hội thoại" }));
    await userEvent.click(screen.getByRole("button", { name: "Gợi ý AI" }));

    expect(await screen.findByRole("textbox", { name: "Nhập tin nhắn" })).toHaveValue("Em gửi thông tin ngay ạ.");
    expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining("/send"), expect.anything());
});
```

Add this `MockEventSource` helper near the existing test helpers:

```tsx
class MockEventSource {
    static instances: MockEventSource[] = [];
    url: string;
    listeners = new Map<string, Array<(event: MessageEvent) => void>>();
    close = vi.fn();

    constructor(url: string) {
        this.url = url;
        MockEventSource.instances.push(this);
    }

    addEventListener(type: string, callback: (event: MessageEvent) => void) {
        const current = this.listeners.get(type) ?? [];
        current.push(callback);
        this.listeners.set(type, current);
    }

    emit(type: string, data: unknown) {
        for (const callback of this.listeners.get(type) ?? []) {
            callback({ data: JSON.stringify(data) } as MessageEvent);
        }
    }
}
```

Reset it in `afterEach`:

```tsx
MockEventSource.instances = [];
vi.useRealTimers();
```

- [ ] **Step 2: Run the page tests and verify they fail**

Run from `ui-next/`:

```powershell
npm run test -- MessagesPage.test.tsx
```

Expected: fail because the page still uses the old dashboard layout, default `status=unhandled`, and no multi-account listener hook.

- [ ] **Step 3: Rewrite page orchestration**

Modify `ui-next/src/features/messages/MessagesPage.tsx` so the exported `MessagesPage`:

```tsx
export function MessagesPage() {
    const { accounts, status: accountStatus, error: accountError } = useAccountContext();
    const activeAccountIds = accounts.filter((account) => account.active === true).map((account) => account.accountId);
    const [searchText, setSearchText] = useState("");
    const [conversations, setConversations] = useState<MessageConversationSummary[]>([]);
    const [conversationTotal, setConversationTotal] = useState(0);
    const [conversationStatus, setConversationStatus] = useState<LoadStatus>("idle");
    const [conversationError, setConversationError] = useState<string | undefined>();
    const [activeConversation, setActiveConversation] = useState<MessageConversationSummary | undefined>();
    const [threadResponse, setThreadResponse] = useState<MessageThreadResponse | undefined>();
    const [threadStatus, setThreadStatus] = useState<LoadStatus>("idle");
    const [threadError, setThreadError] = useState<string | undefined>();
    const [toolsOpen, setToolsOpen] = useState(false);
    const [toolsMessage, setToolsMessage] = useState<string | undefined>();
    const [suggestedText, setSuggestedText] = useState<string | undefined>();
    const activeConversationRef = useRef<MessageConversationSummary | undefined>(undefined);
    const activeKey = activeConversation?.thread_key;

    useEffect(() => {
        activeConversationRef.current = activeConversation;
    }, [activeConversation]);

    const loadConversations = useCallback(async () => {
        setConversationStatus("loading");
        setConversationError(undefined);
        try {
            const response = await getMessageConversations({
                status: "all",
                q: searchText.trim() || undefined,
                limit: DEFAULT_LIMIT,
                offset: DEFAULT_OFFSET,
            });
            setConversations(response.items);
            setConversationTotal(response.total);
            setConversationStatus("success");
        } catch (error) {
            setConversations([]);
            setConversationTotal(0);
            setConversationStatus("error");
            setConversationError(errorMessage(error));
        }
    }, [searchText]);

    const loadThread = useCallback(async (conversation: MessageConversationSummary) => {
        setActiveConversation(conversation);
        setSuggestedText(undefined);
        setThreadResponse(undefined);
        setThreadStatus("loading");
        setThreadError(undefined);
        try {
            const response = await getMessageThread({
                accountId: conversation.account_id,
                threadType: conversation.thread_type,
                threadId: conversation.thread_id,
            });
            setThreadResponse(response);
            setThreadStatus("success");
        } catch (error) {
            setThreadStatus("error");
            setThreadError(errorMessage(error));
        }
    }, []);

    const { statuses: listenerStatuses } = useMessageListeners({
        accountIds: activeAccountIds,
        onRefresh: ({ accountId, threadId, threadType }) => {
            void loadConversations();
            if (
                activeConversation &&
                activeConversation.account_id === accountId &&
                activeConversation.thread_id === threadId &&
                (!threadType || activeConversation.thread_type === threadType)
            ) {
                void loadThread(activeConversation);
            }
        },
    });

    useEffect(() => {
        if (accountStatus === "success") void loadConversations();
    }, [accountStatus, loadConversations]);

    async function handleSend(text: string, attachments: File[]) {
        if (!activeConversation) return;
        const target = activeConversation;
        const targetKey = target.thread_key;
        const sent = await sendThreadMessage({
            accountId: target.account_id,
            threadType: target.thread_type,
            threadId: target.thread_id,
            text,
            attachments,
        });
        if (activeConversationRef.current?.thread_key !== targetKey) return;
        if (sent.message) {
            setThreadResponse((current) =>
                current
                    ? { ...current, items: [...current.items, sent.message], total: current.total + 1 }
                    : { items: [sent.message], total: 1, limit: DEFAULT_LIMIT, offset: DEFAULT_OFFSET },
            );
        }
        await loadConversations();
    }

    async function handleSetHandled(handled: boolean) {
        if (!activeConversation) return;
        const state = await updateMessageThreadState({
            accountId: activeConversation.account_id,
            threadType: activeConversation.thread_type,
            threadId: activeConversation.thread_id,
            handled,
        });
        setActiveConversation((current) => (current ? { ...current, handled: state.handled } : current));
        setToolsMessage(handled ? "Đã đánh dấu hội thoại đã xử lý." : "Đã chuyển hội thoại về chưa xử lý.");
        await loadConversations();
    }

    async function handleSuggestAi() {
        if (!activeConversation) return;
        const response = await suggestMessageReply({
            accountId: activeConversation.account_id,
            threadType: activeConversation.thread_type,
            threadId: activeConversation.thread_id,
            instruction: DEFAULT_AI_REPLY_INSTRUCTION,
        });
        setSuggestedText(response.text);
        setToolsOpen(false);
    }

    async function handleSaveCrm() {
        if (!activeConversation) return;
        const latest = threadResponse?.items.at(-1) ?? activeConversation.latest_message;
        if (!latest) {
            setToolsMessage("Chưa có tin nhắn để lưu CRM.");
            return;
        }
        const saved = await saveConversationEvent({
            accountId: latest.account_id,
            threadId: latest.thread_id,
            threadType: latest.thread_type,
            senderId: latest.sender_id,
            senderName: latest.sender_name,
            messageText: latest.message_text,
            messageType: latest.message_type,
            messageId: latest.message_id,
            sentAt: latest.sent_at,
            raw: latest.raw,
        });
        await syncConversationToCrm({ eventId: saved.event.event_id, accountId: saved.event.account_id });
        setToolsMessage("Đã lưu hội thoại vào CRM.");
    }

    async function handleSyncRecent() {
        if (!activeConversation) return;
        await enqueueRecentMessagesSync({ accountId: activeConversation.account_id, maxBatches: 5 });
        setToolsMessage("Đã đưa tài khoản vào hàng đợi đồng bộ gần đây.");
    }

    if (accountStatus === "error") {
        return <div className="validation-danger">Không tải được tài khoản: {accountError ?? "lỗi không xác định"}</div>;
    }

    return (
        <div className="zalo-message-page">
            <ConversationList
                conversations={conversations}
                activeKey={activeKey}
                status={conversationStatus}
                error={conversationError}
                total={conversationTotal}
                listenerStatuses={listenerStatuses}
                searchText={searchText}
                onSearchTextChange={setSearchText}
                onSelect={(conversation) => void loadThread(conversation)}
                onReload={() => void loadConversations()}
            />
            <ChatThreadPane
                conversation={activeConversation}
                thread={threadResponse}
                status={threadStatus}
                error={threadError}
                suggestedText={suggestedText}
                onBack={() => setActiveConversation(undefined)}
                onOpenTools={() => setToolsOpen(true)}
                onSend={handleSend}
            />
            <ChatToolsDrawer
                open={toolsOpen}
                title={activeConversation ? conversationTitle(activeConversation) : "Chưa chọn hội thoại"}
                handled={activeConversation?.handled ?? false}
                message={toolsMessage}
                onClose={() => setToolsOpen(false)}
                onSetHandled={(handled) => void handleSetHandled(handled)}
                onSuggestAi={() => void handleSuggestAi()}
                onSaveCrm={() => void handleSaveCrm()}
                onSyncRecent={() => void handleSyncRecent()}
            />
        </div>
    );
}
```

Keep these imports:

```tsx
import { useCallback, useEffect, useRef, useState } from "react";
import { useAccountContext } from "../accounts/AccountContext";
import { ApiError } from "../../shared/api/client";
import { ChatThreadPane } from "./ChatThreadPane";
import { ChatToolsDrawer } from "./ChatToolsDrawer";
import { ConversationList } from "./ConversationList";
import { conversationTitle } from "./messageBoxModel";
import { useMessageListeners } from "./useMessageListeners";
import {
    enqueueRecentMessagesSync,
    getMessageConversations,
    getMessageThread,
    saveConversationEvent,
    sendThreadMessage,
    suggestMessageReply,
    syncConversationToCrm,
    updateMessageThreadState,
} from "./messagesApi";
import type { MessageConversationSummary, MessageThreadResponse } from "./messageTypes";
```

Keep these constants and helper:

```tsx
const DEFAULT_LIMIT = 50;
const DEFAULT_OFFSET = 0;
const DEFAULT_AI_REPLY_INSTRUCTION = "Trả lời ngắn, lịch sự, không chốt đơn.";
type LoadStatus = "idle" | "loading" | "success" | "error";

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}
```

- [ ] **Step 4: Run the page tests and verify they pass**

Run from `ui-next/`:

```powershell
npm run test -- MessagesPage.test.tsx
```

Expected: pass.

- [ ] **Step 5: Commit**

```powershell
git add ui-next/src/features/messages/MessagesPage.tsx ui-next/src/features/messages/MessagesPage.test.tsx
git commit -m "feat: orchestrate zalo message box"
```

## Task 10: Chat Box Styles And Responsive Layout

**Files:**

- Modify: `ui-next/src/styles.css`

- [ ] **Step 1: Add scoped styles after the existing message styles**

Append these styles near the existing `.messages-layout` section. Keep existing styles until browser QA confirms no old selector is still required by tests.

```css
.zalo-message-page {
    display: grid;
    min-height: calc(100vh - 132px);
    min-width: 0;
    grid-template-columns: minmax(300px, 360px) minmax(0, 1fr);
    overflow: hidden;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: rgba(2, 6, 23, 0.72);
}

.zalo-conversation-list {
    display: grid;
    min-width: 0;
    grid-template-rows: auto auto auto 1fr;
    border-right: 1px solid var(--border);
    background: rgba(15, 23, 42, 0.92);
}

.zalo-list-header,
.zalo-thread-header {
    display: flex;
    min-width: 0;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    border-bottom: 1px solid var(--border);
    padding: 12px 14px;
}

.zalo-list-header h1,
.zalo-thread-header h1 {
    margin: 0;
    font-size: 20px;
    line-height: 1.2;
}

.zalo-list-header p,
.zalo-thread-header p {
    margin: 2px 0 0;
    color: var(--muted);
    font-size: 12px;
}

.zalo-search {
    display: grid;
    min-width: 0;
    grid-template-columns: auto 1fr;
    align-items: center;
    gap: 8px;
    margin: 12px;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: rgba(2, 6, 23, 0.82);
    padding: 8px 12px;
}

.zalo-search span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
}

.zalo-search input {
    border: 0;
    background: transparent;
    padding: 0;
}

.zalo-list-status {
    display: flex;
    min-width: 0;
    flex-wrap: wrap;
    gap: 6px;
    padding: 0 12px 10px;
}

.zalo-conversation-rows {
    display: grid;
    min-height: 0;
    min-width: 0;
    align-content: start;
    overflow-y: auto;
}

.zalo-conversation-row {
    display: grid;
    width: 100%;
    min-width: 0;
    grid-template-columns: 42px minmax(0, 1fr) auto;
    align-items: center;
    gap: 10px;
    border: 0;
    border-bottom: 1px solid rgba(148, 163, 184, 0.14);
    background: transparent;
    color: var(--text);
    padding: 10px 12px;
    text-align: left;
    cursor: pointer;
}

.zalo-conversation-row:hover,
.zalo-conversation-row.active {
    background: rgba(14, 165, 233, 0.14);
}

.zalo-avatar {
    display: grid;
    width: 42px;
    height: 42px;
    place-items: center;
    border-radius: 50%;
    background: linear-gradient(135deg, #0ea5e9, #14b8a6);
    color: #ffffff;
    font-weight: 800;
}

.zalo-row-main {
    display: grid;
    min-width: 0;
    gap: 2px;
}

.zalo-row-main strong,
.zalo-row-main span,
.zalo-row-main small {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.zalo-row-main span,
.zalo-row-main small {
    color: var(--muted);
    font-size: 12px;
}

.zalo-row-badges {
    display: grid;
    justify-items: end;
    gap: 4px;
}

.zalo-thread-pane {
    display: grid;
    min-height: 0;
    min-width: 0;
    grid-template-rows: auto minmax(0, 1fr) auto;
    background: rgba(3, 7, 18, 0.9);
}

.zalo-thread-pane.is-empty {
    place-items: center;
}

.zalo-thread-timeline {
    display: flex;
    min-height: 0;
    min-width: 0;
    flex-direction: column;
    gap: 10px;
    overflow-y: auto;
    padding: 18px;
}

.chat-bubble {
    display: grid;
    max-width: min(680px, 72%);
    min-width: 0;
    gap: 6px;
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-radius: 16px;
    padding: 10px 12px;
    overflow-wrap: anywhere;
}

.chat-bubble-inbound {
    align-self: flex-start;
    border-bottom-left-radius: 5px;
    background: rgba(30, 41, 59, 0.94);
}

.chat-bubble-outbound {
    align-self: flex-end;
    border-bottom-right-radius: 5px;
    background: rgba(14, 165, 233, 0.9);
    color: #ffffff;
}

.chat-bubble-hidden {
    opacity: 0.72;
}

.chat-bubble p {
    margin: 0;
    line-height: 1.5;
    white-space: pre-wrap;
}

.chat-bubble-sender,
.chat-bubble-meta {
    color: var(--muted);
    font-size: 12px;
}

.chat-bubble-outbound .chat-bubble-meta {
    color: rgba(255, 255, 255, 0.78);
}

.chat-bubble-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
}

.chat-bubble-attachments {
    display: grid;
    min-width: 0;
    gap: 8px;
}

.chat-image-attachment,
.chat-file-attachment {
    min-width: 0;
    border-radius: 10px;
    color: inherit;
    text-decoration: none;
    overflow: hidden;
}

.chat-image-attachment img {
    display: block;
    max-width: 280px;
    max-height: 260px;
    object-fit: contain;
}

.chat-video-attachment {
    width: min(100%, 320px);
    max-height: 260px;
    border-radius: 10px;
}

.chat-file-attachment {
    display: flex;
    align-items: center;
    gap: 10px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    padding: 10px;
}

.chat-file-mark {
    flex: 0 0 auto;
    border: 1px solid currentColor;
    border-radius: 6px;
    padding: 3px 6px;
    font-size: 10px;
    font-weight: 800;
}

.chat-file-main {
    display: grid;
    min-width: 0;
    gap: 2px;
}

.chat-file-main strong,
.chat-file-main span {
    min-width: 0;
    overflow-wrap: anywhere;
}

.chat-composer {
    display: grid;
    min-width: 0;
    gap: 8px;
    border-top: 1px solid var(--border);
    background: rgba(15, 23, 42, 0.96);
    padding: 10px 12px;
}

.chat-composer-target {
    color: var(--muted);
    font-size: 12px;
}

.chat-composer-row {
    display: grid;
    min-width: 0;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: end;
    gap: 8px;
}

.chat-composer textarea {
    min-height: 40px;
    max-height: 140px;
    resize: vertical;
    border-radius: 18px;
}

.chat-attach-button {
    position: relative;
    display: inline-grid;
    min-width: 42px;
    min-height: 40px;
    place-items: center;
    border: 1px solid var(--border);
    border-radius: 50%;
    cursor: pointer;
}

.chat-attach-button span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
}

.chat-attach-button input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
}

.chat-attach-button.is-disabled {
    cursor: not-allowed;
    opacity: 0.5;
}

.chat-composer-attachments {
    display: flex;
    min-width: 0;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
}

.chat-composer-attachments li {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 8px;
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 6px 8px;
}

.chat-composer-attachments span {
    display: grid;
    min-width: 0;
}

.chat-composer-attachments strong,
.chat-composer-attachments small {
    overflow-wrap: anywhere;
}

.chat-tools-drawer {
    position: fixed;
    z-index: 50;
    top: 0;
    right: 0;
    display: grid;
    width: min(420px, 100vw);
    height: 100vh;
    grid-template-rows: auto 1fr;
    gap: 12px;
    border-left: 1px solid var(--border);
    background: rgba(15, 23, 42, 0.98);
    box-shadow: -20px 0 40px rgba(0, 0, 0, 0.38);
    padding: 16px;
}

.chat-tools-drawer header,
.chat-tools-section {
    display: grid;
    min-width: 0;
    gap: 10px;
}

.chat-tools-drawer header {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
}

.chat-tools-section h3 {
    margin: 0;
    font-size: 14px;
}

@media (max-width: 900px) {
    .zalo-message-page {
        grid-template-columns: minmax(260px, 320px) minmax(0, 1fr);
    }

    .chat-bubble {
        max-width: 82%;
    }
}

@media (max-width: 640px) {
    .zalo-message-page {
        min-height: calc(100vh - 260px);
        grid-template-columns: minmax(0, 1fr);
    }

    .zalo-message-page:has(.zalo-thread-pane:not(.is-empty)) .zalo-conversation-list {
        display: none;
    }

    .zalo-thread-header {
        gap: 8px;
    }

    .zalo-thread-header h1 {
        font-size: 17px;
    }

    .chat-bubble {
        max-width: 92%;
    }

    .chat-composer-row {
        grid-template-columns: auto minmax(0, 1fr);
    }

    .chat-composer-row .ui-button {
        grid-column: 1 / -1;
        width: 100%;
    }

    .chat-tools-drawer {
        width: 100vw;
    }
}
```

- [ ] **Step 2: Run component tests affected by class names**

Run from `ui-next/`:

```powershell
npm run test -- ChatBubble.test.tsx ChatComposer.test.tsx ConversationList.test.tsx ChatThreadPane.test.tsx ChatToolsDrawer.test.tsx
```

Expected: pass.

- [ ] **Step 3: Commit**

```powershell
git add ui-next/src/styles.css
git commit -m "style: add responsive zalo message box"
```

## Task 11: Frontend Report, Visual QA, And Final Verification

**Files:**

- Modify: `docs/FRONTEND_FINAL_REPORT.md`
- Add screenshots under: `docs/frontend-qa/`

- [ ] **Step 1: Read required post-implementation skills**

Run:

```powershell
Get-Content .codex\skills\visual-qa-playwright.md
Get-Content .codex\skills\production-frontend.md
```

Expected: both files print successfully.

- [ ] **Step 2: Run full UI tests**

Run from `ui-next/`:

```powershell
npm run test
```

Expected: all Vitest files pass.

- [ ] **Step 3: Run UI Next production build**

Run from `ui-next/`:

```powershell
npm run build
```

Expected: build exits 0. Vite chunk-size warning can remain.

- [ ] **Step 4: Run repo lint and builds**

Run from repo root:

```powershell
bun run lint
bun run build:esm
bun run build
```

Expected: each command exits 0.

- [ ] **Step 5: Start or verify the main app**

Run from repo root:

```powershell
$port = Get-NetTCPConnection -LocalPort 3324 -State Listen -ErrorAction SilentlyContinue
if ($port) {
    Invoke-WebRequest -UseBasicParsing http://localhost:3324/ui-next -TimeoutSec 10 | Select-Object StatusCode
} else {
    Start-Process -FilePath node -ArgumentList @("--experimental-strip-types", "src/index.ts") -WorkingDirectory "server" -WindowStyle Hidden
    Start-Sleep -Seconds 3
    Invoke-WebRequest -UseBasicParsing http://localhost:3324/ui-next -TimeoutSec 10 | Select-Object StatusCode
}
```

Expected: status code `200`.

- [ ] **Step 6: Browser QA with mocked data**

Use Playwright or the available browser automation tool against `http://localhost:3324/ui-next`.

Mock these routes in the browser context:

- `GET /accounts` returns two active accounts `bot1` and `bot2`.
- `GET /messages/inbox/conversations?status=all&limit=50&offset=0` returns one DM and one group conversation.
- `GET /messages/bot1/thread/user/u1` returns inbound and outbound messages.
- `POST /messages/bot1/thread/user/u1/send` returns a saved outbound message.
- `POST /messages/bot1/thread/user/u1/ai-suggest` returns `{ text: "Em gửi thông tin ngay ạ." }`.

Check:

- Open `Tin nhắn`.
- Verify one EventSource is constructed for `/api/bot1/listen` and one for `/api/bot2/listen`.
- Select the DM conversation.
- Verify inbound bubble left and outbound bubble right.
- Type a message and click `Gửi`.
- Verify the send request path is `/messages/bot1/thread/user/u1/send`.
- Open tools drawer and click `Gợi ý AI`.
- Verify AI text fills the composer and no send request fires.
- Capture screenshots:
  - `docs/frontend-qa/ui-next-zalo-message-box-desktop-1440.png`
  - `docs/frontend-qa/ui-next-zalo-message-box-tablet-768.png`
  - `docs/frontend-qa/ui-next-zalo-message-box-mobile-390.png`

- [ ] **Step 7: Update final report**

Add this section at the top of `docs/FRONTEND_FINAL_REPORT.md`, filling command outputs and screenshot filenames from the verification run:

```markdown
## UI Next Zalo Message Box

Date: 2026-06-27

## Request Summary

Redesign `/ui-next` -> `Tin nhắn` into a Zalo-like message box with all-online-account realtime listeners and immediate real send from the composer.

## Implementation Summary

-   Split the previous message dashboard into focused chat components.
-   Added a Zalo-like two-pane layout with conversation list, chat bubbles, sticky composer, and tools drawer.
-   Opened listener SSE connections for every active account while the message tab is mounted.
-   Sent text and attachments immediately through the selected conversation's account/thread route.
-   Kept AI suggestion, CRM save, handled state, and sync in secondary tools.

## Files Changed

-   `ui-next/src/features/messages/messageBoxModel.ts`
-   `ui-next/src/features/messages/useMessageListeners.ts`
-   `ui-next/src/features/messages/ConversationList.tsx`
-   `ui-next/src/features/messages/ChatBubble.tsx`
-   `ui-next/src/features/messages/ChatComposer.tsx`
-   `ui-next/src/features/messages/ChatToolsDrawer.tsx`
-   `ui-next/src/features/messages/ChatThreadPane.tsx`
-   `ui-next/src/features/messages/MessagesPage.tsx`
-   `ui-next/src/styles.css`
-   related test files

## Validation Status

-   `npm run test` from `ui-next/`: passed.
-   `npm run build` from `ui-next/`: passed.
-   `bun run lint`: passed.
-   `bun run build:esm`: passed.
-   `bun run build`: passed.

## Browser QA Evidence

-   Route checked: `http://localhost:3324/ui-next`.
-   Desktop, tablet, and mobile viewports checked.
-   Screenshots:
    -   `docs/frontend-qa/ui-next-zalo-message-box-desktop-1440.png`
    -   `docs/frontend-qa/ui-next-zalo-message-box-tablet-768.png`
    -   `docs/frontend-qa/ui-next-zalo-message-box-mobile-390.png`

## Known Limitations

-   Browser QA uses mocked message routes and mocked EventSource. Do not send a live Zalo message during QA unless the user explicitly chooses a real account and thread for that live test.
```

- [ ] **Step 8: Check whitespace**

Run from repo root:

```powershell
git diff --check -- ui-next/src/features/messages ui-next/src/styles.css docs/FRONTEND_AUDIT.md docs/FRONTEND_FINAL_REPORT.md
```

Expected: no whitespace errors. Git may print existing CRLF normalization warnings.

- [ ] **Step 9: Commit**

```powershell
git add docs/FRONTEND_FINAL_REPORT.md docs/frontend-qa/ui-next-zalo-message-box-*.png
git commit -m "docs: report zalo message box qa"
```

## Self-Review Checklist

- Spec coverage:
  - Pure Zalo chat layout: Task 6, Task 8, Task 10.
  - Immediate send: Task 4, Task 8, Task 9.
  - Realtime all online accounts: Task 5, Task 9.
  - Tools drawer for operations: Task 7, Task 9.
  - Responsive desktop/tablet/mobile: Task 10, Task 11.
  - Tests and QA: every task plus Task 11.
- Type consistency:
  - Conversation identity uses `account_id`, `thread_type`, `thread_id`, and `thread_key`.
  - Send API uses `sendThreadMessage({ accountId, threadType, threadId, text, attachments })`.
  - Listener status values are `connecting`, `connected`, `error`, and `closed`.
- Safety:
  - Send target comes only from `activeConversation`.
  - Send is disabled while sending.
  - Failed sends preserve composer text and attachments.
  - AI suggestion fills the composer and never sends.
