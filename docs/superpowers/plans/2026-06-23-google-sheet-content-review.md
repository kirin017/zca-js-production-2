# Google Sheet Content Review Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Google Sheet-first content review workflow that rewrites reference group posts into one reviewable draft per scheduled row, writes sheet updates, and saves approved rows into an internal content library without posting to Zalo.

**Architecture:** Add a small `server/src/content-review/` domain module for sheet row parsing, generation orchestration, and sheet write-back. Persist approved final content in the existing JSON store, expose non-destructive Hono routes under `/content-review`, and verify with non-credentialed check scripts using fake generators and temp `DATA_DIR` stores.

**Tech Stack:** TypeScript, Hono, zod, existing `callLlmChat`, existing atomic JSON store, Node `--experimental-strip-types`, Google Apps Script webhook for optional Sheet write-back.

---

## File Structure

- Create `server/src/content-review/types.ts`: shared row, update, result, generator, and sheet adapter types.
- Create `server/src/content-review/sheet-model.ts`: required header checks, checkbox parsing, row normalization, generation/final-save eligibility.
- Create `server/src/content-review/rewrite-service.ts`: rewrite prompt construction, LLM generator adapter, generate/final-save orchestration.
- Create `server/src/content-review/sheet-adapter.ts`: CSV/TSV fixture reader and Apps Script webhook writer for row updates.
- Create `server/src/routes/content-review.ts`: Hono routes for generate, finalize, library listing, and optional write-back.
- Modify `server/src/store.ts`: add `StoredContentReviewItem` persistence and helper functions.
- Modify `server/src/app.ts`: mount `/content-review`.
- Create `scripts/check-content-review-model.ts`: pure parsing and validation checks.
- Create `scripts/check-content-review-store.ts`: temp-store save/load checks.
- Create `scripts/check-content-review-service.ts`: fake generator and fake saver checks.
- Create `scripts/check-content-review-sheet-adapter.ts`: CSV parser and mocked webhook writer checks.
- Create `scripts/check-content-review-routes.ts`: route-level smoke checks with injected fake dependencies.
- Create `docs/zalo-group-workflows/google-sheet-content-review.md`: operator guide, Sheet columns, webhook contract, and safety rules.

## Execution Setup

- [ ] **Step 1: Confirm workspace and branch state**

Run:

```bash
git status --short
git branch --show-current
```

Expected:

```text
The current branch is visible.
Existing unrelated changes may be present.
Do not reset, stash, or modify unrelated files.
```

- [ ] **Step 2: If isolated execution is requested, create the worktree first**

Use `superpowers:using-git-worktrees` before implementation if the user wants isolation. Use the existing checkout only if the user explicitly wants inline execution in this working tree.

---

### Task 1: Sheet Row Model

**Files:**
- Create: `server/src/content-review/types.ts`
- Create: `server/src/content-review/sheet-model.ts`
- Test: `scripts/check-content-review-model.ts`

- [ ] **Step 1: Write the failing model check**

Create `scripts/check-content-review-model.ts`:

```ts
import assert from "node:assert/strict";
import {
    CONTENT_REVIEW_HEADERS,
    assertContentReviewHeaders,
    getFinalSaveSkipReason,
    getGenerationSkipReason,
    normalizeContentReviewRows,
} from "../server/src/content-review/sheet-model.ts";

const headerCheck = assertContentReviewHeaders(Array.from(CONTENT_REVIEW_HEADERS));
assert.equal(headerCheck.ok, true);
assert.deepEqual(headerCheck.missing, []);

const missingHeaderCheck = assertContentReviewHeaders(["post_date", "source_post_text"]);
assert.equal(missingHeaderCheck.ok, false);
assert.equal(missingHeaderCheck.missing.includes("target_group_name"), true);
assert.equal(missingHeaderCheck.missing.includes("generated_content"), true);

const rows = normalizeContentReviewRows([
    {
        rowNumber: 2,
        values: {
            post_date: "2026-06-24",
            post_time: "09:30",
            target_group_name: "Nhom an lanh",
            target_group_link: "https://zalo.me/g/example",
            target_audience_note: "Me bim quan tam suc khoe",
            source_post_text: "Nguon bai viet rat dai ".repeat(8),
            rewrite_instruction: "Giong than thien, co CTA binh luan.",
            generated_content: "",
            generated: "",
            mkt_ok: "FALSE",
            final_saved: "",
            review_note: "",
            final_content_id: "",
        },
    },
    {
        rowNumber: 3,
        values: {
            post_date: "",
            post_time: "",
            target_group_name: "Nhom ban hang",
            source_post_text: "ngan",
            generated: "TRUE",
            generated_content: "",
            mkt_ok: "",
            final_saved: "",
        },
    },
    {
        rowNumber: 4,
        values: {
            post_date: "2026-06-24",
            post_time: "20:00",
            target_group_name: "Nhom da duyet",
            source_post_text: "Nguon bai viet rat dai ".repeat(8),
            generated_content: "Ban da duoc MKT sua va duyet.",
            generated: "checked",
            mkt_ok: true,
            final_saved: false,
        },
    },
]);

assert.equal(rows[0]?.rowNumber, 2);
assert.equal(rows[0]?.generated, false);
assert.equal(rows[0]?.mktOk, false);
assert.equal(rows[0]?.sourcePostText.length > 80, true);
assert.equal(getGenerationSkipReason(rows[0]), undefined);

assert.equal(rows[1]?.generated, true);
assert.equal(getGenerationSkipReason(rows[1]), "Generated is checked but generated_content is empty.");
assert.equal(getFinalSaveSkipReason(rows[1]), "MKT approval is not checked.");

assert.equal(rows[2]?.mktOk, true);
assert.equal(getGenerationSkipReason(rows[2]), "MKT already approved; generation skipped to avoid overwriting approved content.");
assert.equal(getFinalSaveSkipReason(rows[2]), undefined);

console.log("content review model checks passed");
```

- [ ] **Step 2: Run the model check to verify it fails**

Run:

```bash
node --experimental-strip-types scripts/check-content-review-model.ts
```

Expected:

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module
```

- [ ] **Step 3: Create shared content review types**

Create `server/src/content-review/types.ts`:

```ts
export const CONTENT_REVIEW_HEADERS = [
    "post_date",
    "post_time",
    "target_group_name",
    "target_group_link",
    "target_audience_note",
    "source_post_text",
    "rewrite_instruction",
    "generated_content",
    "generated",
    "mkt_ok",
    "final_saved",
    "review_note",
    "final_content_id",
] as const;

export type ContentReviewHeader = typeof CONTENT_REVIEW_HEADERS[number];

export type ContentReviewRawRow = {
    rowNumber: number;
    values: Record<string, unknown>;
};

export type ContentReviewRow = {
    rowNumber: number;
    postDate: string;
    postTime: string;
    targetGroupName: string;
    targetGroupLink?: string;
    targetAudienceNote?: string;
    sourcePostText: string;
    rewriteInstruction?: string;
    generatedContent: string;
    generated: boolean;
    mktOk: boolean;
    finalSaved: boolean;
    reviewNote?: string;
    finalContentId?: string;
};

export type ContentReviewCellValue = string | boolean;

export type ContentReviewCellUpdate = {
    rowNumber: number;
    header: ContentReviewHeader;
    value: ContentReviewCellValue;
};

export type ContentReviewRowStatus = "generated" | "saved" | "skipped" | "error";

export type ContentReviewRowResult = {
    rowNumber: number;
    status: ContentReviewRowStatus;
    reason?: string;
    contentId?: string;
    updates: ContentReviewCellUpdate[];
};

export type ContentReviewBatchResult = {
    rows: ContentReviewRowResult[];
    counts: {
        generated: number;
        saved: number;
        skipped: number;
        errors: number;
    };
    updates: ContentReviewCellUpdate[];
};

export type ContentReviewGenerator = (row: ContentReviewRow) => Promise<string>;

export type ContentReviewSaveInput = {
    post_date: string;
    post_time: string;
    target_group_name: string;
    target_group_link?: string;
    target_audience_note?: string;
    generated_content: string;
    source_post_excerpt: string;
    source_sheet_row_number: number;
    review_note?: string;
};
```

- [ ] **Step 4: Implement row normalization and eligibility**

Create `server/src/content-review/sheet-model.ts`:

```ts
import {
    CONTENT_REVIEW_HEADERS,
    type ContentReviewHeader,
    type ContentReviewRawRow,
    type ContentReviewRow,
} from "./types.ts";

export { CONTENT_REVIEW_HEADERS };

const TRUE_VALUES = new Set(["1", "true", "yes", "y", "checked", "x", "on"]);

function normalizeHeader(value: string): string {
    return value.trim().toLowerCase();
}

function cleanText(value: unknown): string {
    if (value === null || value === undefined) return "";
    return String(value).replace(/\r\n/g, "\n").trim();
}

function optionalText(value: unknown): string | undefined {
    const text = cleanText(value);
    return text ? text : undefined;
}

export function parseSheetCheckbox(value: unknown): boolean {
    if (typeof value === "boolean") return value;
    if (typeof value === "number") return value === 1;
    const text = cleanText(value).toLowerCase();
    return TRUE_VALUES.has(text);
}

function getValue(values: Record<string, unknown>, header: ContentReviewHeader): unknown {
    if (Object.prototype.hasOwnProperty.call(values, header)) return values[header];
    const wanted = normalizeHeader(header);
    const matchedKey = Object.keys(values).find((key) => normalizeHeader(key) === wanted);
    return matchedKey ? values[matchedKey] : undefined;
}

export function assertContentReviewHeaders(headers: string[]): {
    ok: boolean;
    missing: ContentReviewHeader[];
} {
    const present = new Set(headers.map(normalizeHeader));
    const missing = CONTENT_REVIEW_HEADERS.filter((header) => !present.has(header));
    return { ok: missing.length === 0, missing };
}

export function normalizeContentReviewRow(input: ContentReviewRawRow): ContentReviewRow {
    return {
        rowNumber: input.rowNumber,
        postDate: cleanText(getValue(input.values, "post_date")),
        postTime: cleanText(getValue(input.values, "post_time")),
        targetGroupName: cleanText(getValue(input.values, "target_group_name")),
        targetGroupLink: optionalText(getValue(input.values, "target_group_link")),
        targetAudienceNote: optionalText(getValue(input.values, "target_audience_note")),
        sourcePostText: cleanText(getValue(input.values, "source_post_text")),
        rewriteInstruction: optionalText(getValue(input.values, "rewrite_instruction")),
        generatedContent: cleanText(getValue(input.values, "generated_content")),
        generated: parseSheetCheckbox(getValue(input.values, "generated")),
        mktOk: parseSheetCheckbox(getValue(input.values, "mkt_ok")),
        finalSaved: parseSheetCheckbox(getValue(input.values, "final_saved")),
        reviewNote: optionalText(getValue(input.values, "review_note")),
        finalContentId: optionalText(getValue(input.values, "final_content_id")),
    };
}

export function normalizeContentReviewRows(inputs: ContentReviewRawRow[]): ContentReviewRow[] {
    return inputs.map(normalizeContentReviewRow);
}

export function getGenerationSkipReason(row: ContentReviewRow): string | undefined {
    if (row.finalSaved) return "Final content is already saved.";
    if (row.mktOk) return "MKT already approved; generation skipped to avoid overwriting approved content.";
    if (row.generated && row.generatedContent) return "Already generated.";
    if (row.generated && !row.generatedContent) return "Generated is checked but generated_content is empty.";
    if (row.generatedContent) return "generated_content already has text; clear it before regenerating.";
    if (!row.sourcePostText) return "Missing source_post_text.";
    if (row.sourcePostText.length < 80) return "source_post_text is shorter than 80 characters.";
    if (!row.targetGroupName) return "Missing target_group_name.";
    return undefined;
}

export function getFinalSaveSkipReason(row: ContentReviewRow): string | undefined {
    if (row.finalSaved) return "Final content is already saved.";
    if (!row.mktOk) return "MKT approval is not checked.";
    if (!row.generatedContent) return "generated_content is empty.";
    if (!row.postDate) return "Missing post_date.";
    if (!row.postTime) return "Missing post_time.";
    return undefined;
}
```

- [ ] **Step 5: Run the model check**

Run:

```bash
node --experimental-strip-types scripts/check-content-review-model.ts
```

Expected:

```text
content review model checks passed
```

- [ ] **Step 6: Commit Task 1**

Run:

```bash
git add server/src/content-review/types.ts server/src/content-review/sheet-model.ts scripts/check-content-review-model.ts
git commit -m "feat: add content review sheet model"
```

---

### Task 2: Store-Backed Content Library

**Files:**
- Modify: `server/src/store.ts`
- Test: `scripts/check-content-review-store.ts`

- [ ] **Step 1: Write the failing store check**

Create `scripts/check-content-review-store.ts`:

```ts
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-content-review-store-"));
process.env.DATA_DIR = dataDir;

try {
    const {
        getContentReviewItem,
        loadContentReviewItems,
        saveContentReviewItem,
    } = await import("../server/src/store.ts");

    assert.deepEqual(loadContentReviewItems(), []);

    const saved = saveContentReviewItem({
        post_date: "2026-06-24",
        post_time: "09:30",
        target_group_name: "Nhom an lanh",
        target_group_link: "https://zalo.me/g/example",
        target_audience_note: "Me bim quan tam suc khoe",
        generated_content: "Bai viet da duoc MKT duyet.",
        source_post_excerpt: "Nguon bai viet rat dai ".repeat(4),
        source_sheet_row_number: 2,
        review_note: "Da duyet.",
    });

    assert.match(saved.content_id, /^content_review_/);
    assert.equal(saved.target_group_name, "Nhom an lanh");
    assert.equal(saved.source_sheet_row_number, 2);
    assert.equal(typeof saved.saved_at, "string");
    assert.equal(loadContentReviewItems().length, 1);
    assert.equal(getContentReviewItem(saved.content_id)?.generated_content, "Bai viet da duoc MKT duyet.");

    const updated = saveContentReviewItem({
        content_id: saved.content_id,
        post_date: saved.post_date,
        post_time: saved.post_time,
        target_group_name: saved.target_group_name,
        target_group_link: saved.target_group_link,
        target_audience_note: saved.target_audience_note,
        generated_content: "Ban cap nhat.",
        source_post_excerpt: saved.source_post_excerpt,
        source_sheet_row_number: saved.source_sheet_row_number,
        review_note: saved.review_note,
        saved_at: saved.saved_at,
    });

    assert.equal(updated.content_id, saved.content_id);
    assert.equal(loadContentReviewItems().length, 1);
    assert.equal(getContentReviewItem(saved.content_id)?.generated_content, "Ban cap nhat.");

    console.log("content review store checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
```

- [ ] **Step 2: Run the store check to verify it fails**

Run:

```bash
node --experimental-strip-types scripts/check-content-review-store.ts
```

Expected:

```text
TypeError: saveContentReviewItem is not a function
```

- [ ] **Step 3: Add the stored content review item type**

In `server/src/store.ts`, insert this type before `type StoreData = {`:

```ts
export type StoredContentReviewItem = {
    content_id: string;
    post_date: string;
    post_time: string;
    target_group_name: string;
    target_group_link?: string;
    target_audience_note?: string;
    generated_content: string;
    source_post_excerpt: string;
    source_sheet_row_number: number;
    review_note?: string;
    saved_at: string;
    updated_at: string;
};

export type SaveContentReviewItemInput = Omit<StoredContentReviewItem, "content_id" | "saved_at" | "updated_at"> & {
    content_id?: string;
    saved_at?: string;
    updated_at?: string;
};
```

- [ ] **Step 4: Add the store collection**

In `type StoreData = {`, add:

```ts
    contentReviewItems: StoredContentReviewItem[];
```

In `emptyStoreData()`, add:

```ts
        contentReviewItems: [],
```

In `normalizeStoreData(raw)`, add:

```ts
        contentReviewItems: Array.isArray(data.contentReviewItems)
            ? data.contentReviewItems.filter(isStoredContentReviewItem)
            : [],
```

- [ ] **Step 5: Add the item validator**

Insert this function after `isStoredMessageDraft(value: unknown)`:

```ts
function isStoredContentReviewItem(value: unknown): value is StoredContentReviewItem {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const item = value as Partial<StoredContentReviewItem>;
    return (
        typeof item.content_id === "string"
        && typeof item.post_date === "string"
        && typeof item.post_time === "string"
        && typeof item.target_group_name === "string"
        && typeof item.generated_content === "string"
        && typeof item.source_post_excerpt === "string"
        && typeof item.source_sheet_row_number === "number"
        && typeof item.saved_at === "string"
        && typeof item.updated_at === "string"
    );
}
```

- [ ] **Step 6: Add library helper functions**

Insert these functions after `export function makePhase1Id(prefix: string): string {` and its closing brace:

```ts
function cleanOptionalText(value: string | undefined): string | undefined {
    const text = value?.trim();
    return text ? text : undefined;
}

export function loadContentReviewItems(): StoredContentReviewItem[] {
    return get().contentReviewItems;
}

export function getContentReviewItem(contentId: string): StoredContentReviewItem | undefined {
    return get().contentReviewItems.find((item) => item.content_id === contentId);
}

export function saveContentReviewItem(input: SaveContentReviewItemInput): StoredContentReviewItem {
    const d = get();
    const now = new Date().toISOString();
    const item: StoredContentReviewItem = {
        content_id: input.content_id?.trim() || phase1Id("content_review"),
        post_date: input.post_date.trim(),
        post_time: input.post_time.trim(),
        target_group_name: input.target_group_name.trim(),
        target_group_link: cleanOptionalText(input.target_group_link),
        target_audience_note: cleanOptionalText(input.target_audience_note),
        generated_content: input.generated_content.trim(),
        source_post_excerpt: input.source_post_excerpt.trim(),
        source_sheet_row_number: input.source_sheet_row_number,
        review_note: cleanOptionalText(input.review_note),
        saved_at: input.saved_at ?? now,
        updated_at: now,
    };

    d.contentReviewItems = upsertBy(
        d.contentReviewItems,
        item,
        (existing) => existing.content_id === item.content_id,
    );
    flush();
    return item;
}
```

- [ ] **Step 7: Run the store check**

Run:

```bash
node --experimental-strip-types scripts/check-content-review-store.ts
```

Expected:

```text
content review store checks passed
```

- [ ] **Step 8: Commit Task 2**

Run:

```bash
git add server/src/store.ts scripts/check-content-review-store.ts
git commit -m "feat: add content review library store"
```

---

### Task 3: Rewrite Service

**Files:**
- Create: `server/src/content-review/rewrite-service.ts`
- Test: `scripts/check-content-review-service.ts`

- [ ] **Step 1: Write the failing service check**

Create `scripts/check-content-review-service.ts`:

```ts
import assert from "node:assert/strict";
import {
    buildRewriteMessages,
    generateContentReviewRows,
    normalizeGeneratedContent,
    saveApprovedContentReviewRows,
} from "../server/src/content-review/rewrite-service.ts";

const eligibleRow = {
    rowNumber: 2,
    values: {
        post_date: "2026-06-24",
        post_time: "09:30",
        target_group_name: "Nhom an lanh",
        target_group_link: "https://zalo.me/g/example",
        target_audience_note: "Me bim quan tam suc khoe",
        source_post_text: "Nguon bai viet rat dai ".repeat(8),
        rewrite_instruction: "Them CTA binh luan.",
        generated_content: "",
        generated: "",
        mkt_ok: "",
        final_saved: "",
    },
};

const messages = buildRewriteMessages({
    rowNumber: 2,
    postDate: "2026-06-24",
    postTime: "09:30",
    targetGroupName: "Nhom an lanh",
    targetGroupLink: "https://zalo.me/g/example",
    targetAudienceNote: "Me bim quan tam suc khoe",
    sourcePostText: "Nguon bai viet rat dai ".repeat(8),
    rewriteInstruction: "Them CTA binh luan.",
    generatedContent: "",
    generated: false,
    mktOk: false,
    finalSaved: false,
});

assert.equal(messages[0]?.role, "system");
assert.equal(messages[1]?.content.includes("Nhom an lanh"), true);
assert.equal(messages[1]?.content.includes("Do not copy distinctive wording"), true);
assert.equal(normalizeGeneratedContent("\" Bai viet moi. \"\n"), "Bai viet moi.");

const generated = await generateContentReviewRows({
    rows: [
        eligibleRow,
        {
            rowNumber: 3,
            values: {
                target_group_name: "",
                source_post_text: "",
                generated: "",
                mkt_ok: "",
                final_saved: "",
            },
        },
    ],
    now: "2026-06-23T10:00:00.000Z",
    generator: async (row) => `Ban viet moi cho ${row.targetGroupName}.`,
});

assert.equal(generated.counts.generated, 1);
assert.equal(generated.counts.skipped, 1);
assert.equal(generated.updates.some((update) => update.header === "generated_content"), true);
assert.equal(generated.updates.some((update) => update.header === "generated" && update.value === true), true);

const saved = await saveApprovedContentReviewRows({
    rows: [
        {
            rowNumber: 4,
            values: {
                post_date: "2026-06-24",
                post_time: "20:00",
                target_group_name: "Nhom da duyet",
                target_group_link: "https://zalo.me/g/approved",
                target_audience_note: "Nguoi ban hang",
                source_post_text: "Nguon bai viet rat dai ".repeat(8),
                generated_content: "Ban da duoc MKT sua va duyet.",
                generated: true,
                mkt_ok: true,
                final_saved: false,
                review_note: "OK",
            },
        },
        eligibleRow,
    ],
    now: "2026-06-23T10:05:00.000Z",
    saveItem: (input) => ({
        content_id: "content_review_test",
        post_date: input.post_date,
        post_time: input.post_time,
        target_group_name: input.target_group_name,
        target_group_link: input.target_group_link,
        target_audience_note: input.target_audience_note,
        generated_content: input.generated_content,
        source_post_excerpt: input.source_post_excerpt,
        source_sheet_row_number: input.source_sheet_row_number,
        review_note: input.review_note,
        saved_at: "2026-06-23T10:05:00.000Z",
        updated_at: "2026-06-23T10:05:00.000Z",
    }),
});

assert.equal(saved.counts.saved, 1);
assert.equal(saved.counts.skipped, 1);
assert.equal(saved.updates.some((update) => update.header === "final_saved" && update.value === true), true);
assert.equal(saved.updates.some((update) => update.header === "final_content_id" && update.value === "content_review_test"), true);

console.log("content review service checks passed");
```

- [ ] **Step 2: Run the service check to verify it fails**

Run:

```bash
node --experimental-strip-types scripts/check-content-review-service.ts
```

Expected:

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module
```

- [ ] **Step 3: Implement rewrite service**

Create `server/src/content-review/rewrite-service.ts`:

```ts
import { callLlmChat, type LlmChatMessage } from "../llm.ts";
import type { SaveContentReviewItemInput, StoredContentReviewItem } from "../store.ts";
import {
    type ContentReviewBatchResult,
    type ContentReviewCellUpdate,
    type ContentReviewGenerator,
    type ContentReviewHeader,
    type ContentReviewRawRow,
    type ContentReviewRow,
    type ContentReviewRowResult,
} from "./types.ts";
import {
    getFinalSaveSkipReason,
    getGenerationSkipReason,
    normalizeContentReviewRows,
} from "./sheet-model.ts";

type SaveItem = (input: SaveContentReviewItemInput) => StoredContentReviewItem;

function cell(row: ContentReviewRow, header: ContentReviewHeader, value: string | boolean): ContentReviewCellUpdate {
    return { rowNumber: row.rowNumber, header, value };
}

function countRows(rows: ContentReviewRowResult[]): ContentReviewBatchResult["counts"] {
    return {
        generated: rows.filter((row) => row.status === "generated").length,
        saved: rows.filter((row) => row.status === "saved").length,
        skipped: rows.filter((row) => row.status === "skipped").length,
        errors: rows.filter((row) => row.status === "error").length,
    };
}

function batch(rows: ContentReviewRowResult[]): ContentReviewBatchResult {
    return {
        rows,
        counts: countRows(rows),
        updates: rows.flatMap((row) => row.updates),
    };
}

function sourceExcerpt(value: string): string {
    return value.replace(/\s+/g, " ").trim().slice(0, 500);
}

export function normalizeGeneratedContent(value: string): string {
    return value
        .trim()
        .replace(/^["']+/, "")
        .replace(/["']+$/, "")
        .trim();
}

export function buildRewriteMessages(row: ContentReviewRow): LlmChatMessage[] {
    const context = [
        `Target group: ${row.targetGroupName}`,
        row.targetGroupLink ? `Target group link: ${row.targetGroupLink}` : undefined,
        row.targetAudienceNote ? `Audience note: ${row.targetAudienceNote}` : undefined,
        row.rewriteInstruction ? `Operator instruction: ${row.rewriteInstruction}` : undefined,
        `Scheduled date: ${row.postDate || "not set"}`,
        `Scheduled time: ${row.postTime || "not set"}`,
    ].filter(Boolean).join("\n");

    return [
        {
            role: "system",
            content: [
                "You write Vietnamese Zalo group marketing posts for review by a marketing team.",
                "Preserve the useful idea from the source post, but create a new original post.",
                "Do not copy distinctive wording, sentence order, personal claims, or formatting from the source.",
                "Return exactly one finished draft. Do not include explanations or alternatives.",
            ].join(" "),
        },
        {
            role: "user",
            content: [
                context,
                "",
                "Source post to rewrite:",
                row.sourcePostText,
            ].join("\n"),
        },
    ];
}

export function createLlmContentReviewGenerator(): ContentReviewGenerator {
    return async (row) => {
        const result = await callLlmChat({
            messages: buildRewriteMessages(row),
            source: "content_review",
            temperature: 0.4,
        });
        return normalizeGeneratedContent(result.message.content);
    };
}

export async function generateContentReviewRows(input: {
    rows: ContentReviewRawRow[];
    generator: ContentReviewGenerator;
    now?: string;
}): Promise<ContentReviewBatchResult> {
    const now = input.now ?? new Date().toISOString();
    const rows = normalizeContentReviewRows(input.rows);
    const results: ContentReviewRowResult[] = [];

    for (const row of rows) {
        const skipReason = getGenerationSkipReason(row);
        if (skipReason) {
            const updates = skipReason === "Already generated."
                ? []
                : [cell(row, "review_note", skipReason)];
            results.push({ rowNumber: row.rowNumber, status: "skipped", reason: skipReason, updates });
            continue;
        }

        try {
            const generated = normalizeGeneratedContent(await input.generator(row));
            if (!generated) throw new Error("Generator returned empty content.");
            results.push({
                rowNumber: row.rowNumber,
                status: "generated",
                updates: [
                    cell(row, "generated_content", generated),
                    cell(row, "generated", true),
                    cell(row, "review_note", `Generated at ${now}.`),
                ],
            });
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            results.push({
                rowNumber: row.rowNumber,
                status: "error",
                reason,
                updates: [cell(row, "review_note", `Generation error: ${reason}`)],
            });
        }
    }

    return batch(results);
}

export async function saveApprovedContentReviewRows(input: {
    rows: ContentReviewRawRow[];
    saveItem: SaveItem;
    now?: string;
}): Promise<ContentReviewBatchResult> {
    const now = input.now ?? new Date().toISOString();
    const rows = normalizeContentReviewRows(input.rows);
    const results: ContentReviewRowResult[] = [];

    for (const row of rows) {
        const skipReason = getFinalSaveSkipReason(row);
        if (skipReason) {
            const updates = skipReason === "MKT approval is not checked." || skipReason === "Final content is already saved."
                ? []
                : [cell(row, "review_note", skipReason)];
            results.push({ rowNumber: row.rowNumber, status: "skipped", reason: skipReason, updates });
            continue;
        }

        try {
            const saved = input.saveItem({
                post_date: row.postDate,
                post_time: row.postTime,
                target_group_name: row.targetGroupName,
                target_group_link: row.targetGroupLink,
                target_audience_note: row.targetAudienceNote,
                generated_content: row.generatedContent,
                source_post_excerpt: sourceExcerpt(row.sourcePostText),
                source_sheet_row_number: row.rowNumber,
                review_note: row.reviewNote,
            });
            results.push({
                rowNumber: row.rowNumber,
                status: "saved",
                contentId: saved.content_id,
                updates: [
                    cell(row, "final_content_id", saved.content_id),
                    cell(row, "final_saved", true),
                    cell(row, "review_note", `Saved to content library at ${now}.`),
                ],
            });
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            results.push({
                rowNumber: row.rowNumber,
                status: "error",
                reason,
                updates: [cell(row, "review_note", `Content library save error: ${reason}`)],
            });
        }
    }

    return batch(results);
}
```

- [ ] **Step 4: Run the service check**

Run:

```bash
node --experimental-strip-types scripts/check-content-review-service.ts
```

Expected:

```text
content review service checks passed
```

- [ ] **Step 5: Commit Task 3**

Run:

```bash
git add server/src/content-review/rewrite-service.ts scripts/check-content-review-service.ts
git commit -m "feat: add content review rewrite service"
```

---

### Task 4: Sheet Adapter

**Files:**
- Create: `server/src/content-review/sheet-adapter.ts`
- Test: `scripts/check-content-review-sheet-adapter.ts`

- [ ] **Step 1: Write the failing adapter check**

Create `scripts/check-content-review-sheet-adapter.ts`:

```ts
import assert from "node:assert/strict";
import {
    parseDelimitedContentReviewRows,
    writeContentReviewUpdatesWithWebhook,
} from "../server/src/content-review/sheet-adapter.ts";

const csv = [
    "post_date,post_time,target_group_name,source_post_text,generated_content,generated,mkt_ok,final_saved",
    "2026-06-24,09:30,Nhom an lanh,\"Nguon co dau phay, va xuong dong\",,FALSE,FALSE,FALSE",
].join("\n");

const rows = parseDelimitedContentReviewRows(csv);
assert.equal(rows.length, 1);
assert.equal(rows[0]?.rowNumber, 2);
assert.equal(rows[0]?.values.target_group_name, "Nhom an lanh");
assert.equal(rows[0]?.values.source_post_text, "Nguon co dau phay, va xuong dong");

let capturedBody = "";
const response = await writeContentReviewUpdatesWithWebhook({
    webhookUrl: "https://script.google.com/macros/s/example/exec",
    spreadsheetId: "sheet-123",
    sheetName: "Content Review",
    updates: [
        { rowNumber: 2, header: "generated_content", value: "Ban moi" },
        { rowNumber: 2, header: "generated", value: true },
    ],
    fetchImpl: async (_url, init) => {
        capturedBody = String(init?.body ?? "");
        return new Response(JSON.stringify({ ok: true, updated: 2 }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    },
});

assert.equal(response.ok, true);
assert.equal(JSON.parse(capturedBody).updates.length, 2);
assert.equal(JSON.parse(capturedBody).sheetName, "Content Review");

console.log("content review sheet adapter checks passed");
```

- [ ] **Step 2: Run the adapter check to verify it fails**

Run:

```bash
node --experimental-strip-types scripts/check-content-review-sheet-adapter.ts
```

Expected:

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module
```

- [ ] **Step 3: Implement the sheet adapter**

Create `server/src/content-review/sheet-adapter.ts`:

```ts
import type { ContentReviewCellUpdate, ContentReviewRawRow } from "./types.ts";

export type ContentReviewWebhookWriteInput = {
    webhookUrl: string;
    spreadsheetId?: string;
    sheetName?: string;
    updates: ContentReviewCellUpdate[];
    fetchImpl?: typeof fetch;
};

export type ContentReviewWebhookWriteResult = {
    ok: boolean;
    status: number;
    body: unknown;
};

function parseDelimitedMatrix(text: string, delimiter: string): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = "";
    let quoted = false;

    for (let index = 0; index < text.length; index += 1) {
        const char = text[index];
        const next = text[index + 1];

        if (char === "\"" && quoted && next === "\"") {
            cell += "\"";
            index += 1;
            continue;
        }

        if (char === "\"") {
            quoted = !quoted;
            continue;
        }

        if (char === delimiter && !quoted) {
            row.push(cell);
            cell = "";
            continue;
        }

        if ((char === "\n" || char === "\r") && !quoted) {
            if (char === "\r" && next === "\n") index += 1;
            row.push(cell);
            if (row.some((value) => value.trim())) rows.push(row);
            row = [];
            cell = "";
            continue;
        }

        cell += char;
    }

    row.push(cell);
    if (row.some((value) => value.trim())) rows.push(row);
    return rows;
}

export function parseDelimitedContentReviewRows(text: string, delimiter: "," | "\t" = ","): ContentReviewRawRow[] {
    const matrix = parseDelimitedMatrix(text, delimiter);
    const headers = matrix[0]?.map((header) => header.trim()) ?? [];
    return matrix.slice(1).map((values, index) => {
        const record: Record<string, unknown> = {};
        headers.forEach((header, headerIndex) => {
            if (header) record[header] = values[headerIndex]?.trim() ?? "";
        });
        return {
            rowNumber: index + 2,
            values: record,
        };
    });
}

export async function writeContentReviewUpdatesWithWebhook(
    input: ContentReviewWebhookWriteInput,
): Promise<ContentReviewWebhookWriteResult> {
    if (!input.webhookUrl.trim()) throw new Error("CONTENT_REVIEW_SHEET_WEBHOOK_URL is required for write-back.");
    const fetcher = input.fetchImpl ?? fetch;
    const response = await fetcher(input.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            spreadsheetId: input.spreadsheetId,
            sheetName: input.sheetName,
            updates: input.updates,
        }),
    });

    const text = await response.text();
    let body: unknown = text;
    try {
        body = text ? JSON.parse(text) : {};
    } catch {
        body = text;
    }

    if (!response.ok) {
        throw new Error(`Sheet webhook ${response.status}: ${typeof body === "string" ? body : JSON.stringify(body)}`);
    }

    return {
        ok: true,
        status: response.status,
        body,
    };
}
```

- [ ] **Step 4: Run the adapter check**

Run:

```bash
node --experimental-strip-types scripts/check-content-review-sheet-adapter.ts
```

Expected:

```text
content review sheet adapter checks passed
```

- [ ] **Step 5: Commit Task 4**

Run:

```bash
git add server/src/content-review/sheet-adapter.ts scripts/check-content-review-sheet-adapter.ts
git commit -m "feat: add content review sheet adapter"
```

---

### Task 5: Content Review API Routes

**Files:**
- Create: `server/src/routes/content-review.ts`
- Modify: `server/src/app.ts`
- Test: `scripts/check-content-review-routes.ts`

- [ ] **Step 1: Write the failing route check**

Create `scripts/check-content-review-routes.ts`:

```ts
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dataDir = mkdtempSync(join(tmpdir(), "zca-content-review-routes-"));
process.env.DATA_DIR = dataDir;

async function json<T>(response: Response): Promise<{ ok?: boolean; data?: T; error?: unknown }> {
    return (await response.json()) as { ok?: boolean; data?: T; error?: unknown };
}

try {
    const { createContentReviewRouter } = await import("../server/src/routes/content-review.ts");
    const router = createContentReviewRouter({
        generator: async (row) => `Ban viet moi cho ${row.targetGroupName}.`,
        writeUpdates: async () => ({ ok: true, status: 200, body: { updated: 2 } }),
        saveItem: (input) => ({
            content_id: "content_review_route_test",
            post_date: input.post_date,
            post_time: input.post_time,
            target_group_name: input.target_group_name,
            target_group_link: input.target_group_link,
            target_audience_note: input.target_audience_note,
            generated_content: input.generated_content,
            source_post_excerpt: input.source_post_excerpt,
            source_sheet_row_number: input.source_sheet_row_number,
            review_note: input.review_note,
            saved_at: "2026-06-23T10:00:00.000Z",
            updated_at: "2026-06-23T10:00:00.000Z",
        }),
    });

    let response = await router.request("/rows/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            rows: [
                {
                    rowNumber: 2,
                    values: {
                        post_date: "2026-06-24",
                        post_time: "09:30",
                        target_group_name: "Nhom an lanh",
                        source_post_text: "Nguon bai viet rat dai ".repeat(8),
                        generated: false,
                        mkt_ok: false,
                        final_saved: false,
                    },
                },
            ],
            now: "2026-06-23T10:00:00.000Z",
            writeBack: true,
            sheet: {
                webhookUrl: "https://script.google.com/macros/s/example/exec",
                spreadsheetId: "sheet-123",
                sheetName: "Content Review",
            },
        }),
    });
    assert.equal(response.status, 200);
    let body = await json<{ counts?: { generated?: number }; sheetWrite?: { ok?: boolean } }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.counts?.generated, 1);
    assert.equal(body.data?.sheetWrite?.ok, true);

    response = await router.request("/rows/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            rows: [
                {
                    rowNumber: 4,
                    values: {
                        post_date: "2026-06-24",
                        post_time: "20:00",
                        target_group_name: "Nhom da duyet",
                        source_post_text: "Nguon bai viet rat dai ".repeat(8),
                        generated_content: "Ban da duoc MKT sua va duyet.",
                        generated: true,
                        mkt_ok: true,
                        final_saved: false,
                    },
                },
            ],
        }),
    });
    assert.equal(response.status, 200);
    body = await json<{ counts?: { saved?: number }; updates?: unknown[] }>(response);
    assert.equal(body.ok, true);
    assert.equal(body.data?.counts?.saved, 1);

    response = await router.request("/library");
    assert.equal(response.status, 200);

    console.log("content review route checks passed");
} finally {
    rmSync(dataDir, { recursive: true, force: true });
}
```

- [ ] **Step 2: Run the route check to verify it fails**

Run:

```bash
node --experimental-strip-types scripts/check-content-review-routes.ts
```

Expected:

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module
```

- [ ] **Step 3: Implement the route module**

Create `server/src/routes/content-review.ts`:

```ts
import { Hono, type Context } from "hono";
import { z } from "zod";
import type { SaveContentReviewItemInput, StoredContentReviewItem } from "../store.ts";
import { loadContentReviewItems, saveContentReviewItem } from "../store.ts";
import type { ContentReviewGenerator } from "../content-review/types.ts";
import {
    createLlmContentReviewGenerator,
    generateContentReviewRows,
    saveApprovedContentReviewRows,
} from "../content-review/rewrite-service.ts";
import {
    type ContentReviewWebhookWriteInput,
    writeContentReviewUpdatesWithWebhook,
} from "../content-review/sheet-adapter.ts";

const RawRowSchema = z.object({
    rowNumber: z.coerce.number().int().min(2),
    values: z.record(z.unknown()),
});

const SheetWriteSchema = z.object({
    webhookUrl: z.string().trim().url(),
    spreadsheetId: z.string().trim().min(1).optional(),
    sheetName: z.string().trim().min(1).optional(),
});

const RowsBodySchema = z.object({
    rows: z.array(RawRowSchema).min(1).max(500),
    now: z.string().trim().min(1).optional(),
    writeBack: z.boolean().default(false),
    sheet: SheetWriteSchema.optional(),
});

type ContentReviewRouteDeps = {
    generator: ContentReviewGenerator;
    saveItem: (input: SaveContentReviewItemInput) => StoredContentReviewItem;
    writeUpdates: (input: ContentReviewWebhookWriteInput) => Promise<{ ok: boolean; status: number; body: unknown }>;
};

async function readRowsBody(c: Context) {
    let body: unknown;
    try {
        body = await c.req.json();
    } catch {
        return { ok: false as const, response: c.json({ ok: false, error: "Invalid JSON body" }, 400) };
    }

    const parsed = RowsBodySchema.safeParse(body);
    if (!parsed.success) {
        return { ok: false as const, response: c.json({ ok: false, error: parsed.error.flatten() }, 400) };
    }

    return { ok: true as const, data: parsed.data };
}

export function createContentReviewRouter(deps: Partial<ContentReviewRouteDeps> = {}) {
    const app = new Hono();
    const generator = deps.generator ?? createLlmContentReviewGenerator();
    const saveItem = deps.saveItem ?? saveContentReviewItem;
    const writeUpdates = deps.writeUpdates ?? writeContentReviewUpdatesWithWebhook;

    app.post("/rows/generate", async (c) => {
        const body = await readRowsBody(c);
        if (!body.ok) return body.response;

        const result = await generateContentReviewRows({
            rows: body.data.rows,
            now: body.data.now,
            generator,
        });

        let sheetWrite: unknown;
        if (body.data.writeBack) {
            if (!body.data.sheet) return c.json({ ok: false, error: "sheet is required when writeBack is true" }, 400);
            sheetWrite = await writeUpdates({
                webhookUrl: body.data.sheet.webhookUrl,
                spreadsheetId: body.data.sheet.spreadsheetId,
                sheetName: body.data.sheet.sheetName,
                updates: result.updates,
            });
        }

        return c.json({
            ok: true,
            data: {
                rows: result.rows,
                counts: result.counts,
                updates: result.updates,
                sheetWrite,
            },
        });
    });

    app.post("/rows/finalize", async (c) => {
        const body = await readRowsBody(c);
        if (!body.ok) return body.response;

        const result = await saveApprovedContentReviewRows({
            rows: body.data.rows,
            now: body.data.now,
            saveItem,
        });

        let sheetWrite: unknown;
        if (body.data.writeBack) {
            if (!body.data.sheet) return c.json({ ok: false, error: "sheet is required when writeBack is true" }, 400);
            sheetWrite = await writeUpdates({
                webhookUrl: body.data.sheet.webhookUrl,
                spreadsheetId: body.data.sheet.spreadsheetId,
                sheetName: body.data.sheet.sheetName,
                updates: result.updates,
            });
        }

        return c.json({
            ok: true,
            data: {
                rows: result.rows,
                counts: result.counts,
                updates: result.updates,
                sheetWrite,
            },
        });
    });

    app.get("/library", (c) => {
        return c.json({ ok: true, data: loadContentReviewItems() });
    });

    return app;
}

export default createContentReviewRouter();
```

- [ ] **Step 4: Mount the router in the main app**

In `server/src/app.ts`, add this import with the other route imports:

```ts
import contentReviewRouter from "./routes/content-review.ts";
```

Add this route after `app.route("/messages", messagesRouter);`:

```ts
app.route("/content-review", contentReviewRouter);
```

In the root JSON response, add:

```ts
        contentReview: "/content-review/library",
```

- [ ] **Step 5: Run the route check**

Run:

```bash
node --experimental-strip-types scripts/check-content-review-routes.ts
```

Expected:

```text
content review route checks passed
```

- [ ] **Step 6: Commit Task 5**

Run:

```bash
git add server/src/routes/content-review.ts server/src/app.ts scripts/check-content-review-routes.ts
git commit -m "feat: add content review api routes"
```

---

### Task 6: Operator Guide

**Files:**
- Create: `docs/zalo-group-workflows/google-sheet-content-review.md`

- [ ] **Step 1: Add operator documentation**

Create `docs/zalo-group-workflows/google-sheet-content-review.md`:

```md
# Google Sheet Content Review Workflow

## Purpose

This workflow helps the MKT team prepare Zalo group posts from reference posts found in other groups. The tool creates one rewritten draft per Sheet row, writes the draft back to Google Sheet, and saves approved rows to the internal content library.

It does not post to Zalo, create `post_group` queue actions, send messages, or send invites.

## Required Sheet Columns

Use these headers exactly:

```text
post_date
post_time
target_group_name
target_group_link
target_audience_note
source_post_text
rewrite_instruction
generated_content
generated
mkt_ok
final_saved
review_note
final_content_id
```

## Row Lifecycle

1. Add one row for one planned post in one target group.
2. Paste the reference post into `source_post_text`.
3. Fill `target_group_name`.
4. Fill `post_date` and `post_time` when the planned schedule is known.
5. Run generation for rows where `generated` is unchecked.
6. Review and edit `generated_content` in the Sheet.
7. Check `mkt_ok` only after MKT approves the final content.
8. Run final save for rows where `mkt_ok` is checked and `final_saved` is unchecked.

## Generation Endpoint

POST `/content-review/rows/generate`

```json
{
  "rows": [
    {
      "rowNumber": 2,
      "values": {
        "post_date": "2026-06-24",
        "post_time": "09:30",
        "target_group_name": "Nhom an lanh",
        "target_group_link": "https://zalo.me/g/example",
        "target_audience_note": "Me bim quan tam suc khoe",
        "source_post_text": "Paste source post here",
        "rewrite_instruction": "Giong than thien, co CTA binh luan",
        "generated_content": "",
        "generated": false,
        "mkt_ok": false,
        "final_saved": false
      }
    }
  ]
}
```

## Final Save Endpoint

POST `/content-review/rows/finalize`

Rows are saved only when:

- `mkt_ok` is checked.
- `final_saved` is unchecked.
- `generated_content` has text.
- `post_date` has a value.
- `post_time` has a value.

## Optional Sheet Write-Back

Set `writeBack` to `true` and pass a Sheet webhook:

```json
{
  "writeBack": true,
  "sheet": {
    "webhookUrl": "https://script.google.com/macros/s/AKfycbxExampleContentReviewWebhook/exec",
    "spreadsheetId": "sheet-id",
    "sheetName": "Content Review"
  },
  "rows": []
}
```

The Apps Script webhook receives:

```json
{
  "spreadsheetId": "sheet-id",
  "sheetName": "Content Review",
  "updates": [
    { "rowNumber": 2, "header": "generated_content", "value": "Draft text" },
    { "rowNumber": 2, "header": "generated", "value": true }
  ]
}
```

## Safety Rules

- Do not regenerate rows after MKT approval.
- Do not overwrite `generated_content` when it already has text.
- Do not mark `final_saved` unless the content library save succeeds.
- Keep `source_post_text` as reference material only; generated content must be a new original rewrite.
```

- [ ] **Step 2: Commit Task 6**

Run:

```bash
git add docs/zalo-group-workflows/google-sheet-content-review.md
git commit -m "docs: add content review workflow guide"
```

---

### Task 7: Full Verification

**Files:**
- Verify all files from Tasks 1-6.

- [ ] **Step 1: Run all content review checks**

Run:

```bash
node --experimental-strip-types scripts/check-content-review-model.ts
node --experimental-strip-types scripts/check-content-review-store.ts
node --experimental-strip-types scripts/check-content-review-service.ts
node --experimental-strip-types scripts/check-content-review-sheet-adapter.ts
node --experimental-strip-types scripts/check-content-review-routes.ts
```

Expected:

```text
content review model checks passed
content review store checks passed
content review service checks passed
content review sheet adapter checks passed
content review route checks passed
```

- [ ] **Step 2: Run lint**

Run:

```bash
bun run lint
```

Expected:

```text
No ESLint errors.
```

- [ ] **Step 3: Run build**

Run:

```bash
bun run build
```

Expected:

```text
ESM build completes before CJS build.
Rollup completes.
```

- [ ] **Step 4: Smoke the mounted endpoint**

If the main server is not running, start it from `server/`:

```bash
npm run start
```

Then verify:

```bash
curl http://localhost:3324/content-review/library
```

Expected:

```json
{"ok":true,"data":[]}
```

If `data` contains saved content from local use, the endpoint is still valid as long as `ok` is `true` and `data` is an array.

- [ ] **Step 5: Final commit check**

Run:

```bash
git status --short
git log --oneline -6
```

Expected:

```text
Only intentional files from this plan are changed or committed.
Recent commits show the content review feature tasks.
```

## Self-Review

- Spec coverage:
  - Required headers are defined in `types.ts` and enforced by `sheet-model.ts`.
  - Generation eligibility covers missing source text, short source text, missing target group, already generated rows, approved rows, and saved rows.
  - Final-save eligibility covers MKT approval, missing schedule fields, empty generated content, and already saved rows.
  - `rewrite-service.ts` builds a prompt that requires one original Vietnamese rewrite and forbids close copying.
  - `sheet-adapter.ts` supports non-credentialed CSV/TSV fixture reads and optional Apps Script write-back.
  - `store.ts` persists final approved content only after the save function succeeds.
  - Routes expose generation, final-save, and content library listing without posting to Zalo or creating queue actions.
  - Operator documentation states safety rules and webhook payload shape.
- Placeholder scan:
  - No vague marker text remains in implementation steps.
  - Each code-changing task includes concrete code blocks, commands, and expected output.
- Type consistency:
  - Sheet headers use `ContentReviewHeader` from `types.ts`.
  - Raw row payloads use `{ rowNumber, values }` in model, service, adapter, and route checks.
  - Final library save input uses `SaveContentReviewItemInput` from `store.ts`.
  - Route dependency injection names are `generator`, `saveItem`, and `writeUpdates` across route code and route checks.
