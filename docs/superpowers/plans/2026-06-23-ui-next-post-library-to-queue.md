# UI Next Post Library To Queue Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let an operator load a saved content-review item into the post-group queue composer without approving or running any Zalo action.

**Architecture:** Keep the feature inside `PostWorkbench` because it connects two panels already owned by that component: the saved content schedule and the queue composer. Add one action per saved library row that copies `generated_content` into the queue message and defaults the campaign field to `content_id` only when the operator has not entered a campaign.

**Tech Stack:** React, TypeScript, Vitest, Testing Library, existing `campaignApi`, existing `Button` and table styles.

---

### Task 1: Saved Content Apply Action

**Files:**
- Modify: `ui-next/src/features/campaigns/workbenches/PostWorkbench.test.tsx`
- Modify: `ui-next/src/features/campaigns/workbenches/PostWorkbench.tsx`
- Modify: `ui-next/src/styles.css`
- Modify: `docs/FRONTEND_AUDIT.md`
- Modify: `docs/FRONTEND_FINAL_REPORT.md`

- [ ] **Step 1: Write the failing test**

Add a test named `applies saved content to the group post queue composer` to `PostWorkbench.test.tsx`.

```tsx
it("applies saved content to the group post queue composer", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url === "/phase1/invite-source-groups") {
            return ok([
                {
                    source_group_id: "src_1",
                    source_group_name: "Nhom An Lanh",
                    source_account: "bot_1",
                },
            ]);
        }
        if (url === "/content-review/library") {
            return ok([
                {
                    content_id: "content_review_1",
                    post_date: "2026-06-24",
                    post_time: "09:30",
                    target_group_name: "Nhom An Lanh",
                    generated_content: "Noi dung da duyet cho MKT.",
                    saved_at: "2026-06-23T07:00:00.000Z",
                },
            ]);
        }
        return ok({ rows: [], counts: { generated: 0, saved: 0, skipped: 0, errors: 0 }, updates: [] });
    });
    vi.stubGlobal("fetch", fetchMock);

    const user = userEvent.setup();
    render(<PostWorkbench />);

    await user.click(screen.getByRole("button", { name: /Load library/i }));
    await user.click(await screen.findByRole("button", { name: "Dùng nội dung content_review_1" }));

    expect(screen.getByLabelText("Nội dung đăng nhóm")).toHaveValue("Noi dung da duyet cho MKT.");
    expect(screen.getByLabelText("Campaign đăng bài")).toHaveValue("content_review_1");
    expect(screen.getByText(/Đã đưa content_review_1 vào nội dung đăng nhóm/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
npm --prefix ui-next run test -- PostWorkbench.test.tsx -t "applies saved content"
```

Expected: FAIL because there is no `Dùng nội dung content_review_1` button yet.

- [ ] **Step 3: Write minimal implementation**

In `PostWorkbench.tsx`, add:

```tsx
function applyContentToPostQueue(item: ContentReviewLibraryItem) {
    const content = item.generated_content?.trim();
    if (!content) {
        setPostQueueMessage("Nội dung đã lưu đang trống.");
        return;
    }
    setPostMessage(content);
    setPostCampaignId((current) => current.trim() || item.content_id);
    setPostQueueMessage(`Đã đưa ${item.content_id} vào nội dung đăng nhóm.`);
}
```

Add a `Queue` column in the schedule table and render:

```tsx
<Button icon={<ListPlus size={16} />} onClick={() => applyContentToPostQueue(item)} aria-label={`Dùng nội dung ${item.content_id}`}>
    Dùng nội dung
</Button>
```

In `styles.css`, widen the schedule table minimum width enough for the new action column.

- [ ] **Step 4: Run test to verify it passes**

Run:

```bash
npm --prefix ui-next run test -- PostWorkbench.test.tsx -t "applies saved content"
```

Expected: PASS.

- [ ] **Step 5: Verify full UI and production checks**

Run:

```bash
npm --prefix ui-next run test
npm --prefix ui-next run build
bun run lint
bun run build
```

Expected: all commands pass.

- [ ] **Step 6: Browser QA**

Start or reuse the main app at `http://localhost:3324/ui`, open `/ui-next`, mock the relevant routes, load the saved library, click the row action, select a group, and create queued actions. Verify the request uses the saved content and no approve/run route is called at `1440x900`, `768x1024`, and `390x844`.

- [ ] **Step 7: Commit**

Stage only the slice files and screenshots. Preserve unrelated dirty files.

```bash
git commit -m "feat: connect ui-next post library to queue"
```
