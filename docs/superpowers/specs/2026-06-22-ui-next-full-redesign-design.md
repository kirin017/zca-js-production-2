# UI Next Full Redesign Design

Date: 2026-06-22

## Summary

Build a new React + Vite + TypeScript operations console at `/ui-next`, running beside the existing `/ui` console.
The redesign targets full parity with the current main console, but it will ship module by module instead of as a
single risky replacement. The existing `/ui` remains available as the stable fallback until `/ui-next` completes parity
and passes browser QA.

The primary product priority is the daily growth/CRM operator workflow, especially `Chiến dịch`, `Kéo nhóm`, `Đăng bài`,
and `Hàng đợi/Kiểm lỗi`. Admin and developer/debug capabilities remain visible in the product, but they receive lower
visual priority than operator-critical queue, quota, error, and campaign states.

## Approved Decisions

- Primary audience for the redesign: growth/CRM operators.
- Highest-pain areas: `Chiến dịch`, `Kéo nhóm/Đăng bài`, and `Hàng đợi`.
- Campaign entry model: choose the work goal first.
- Campaign first-screen goals, in order: `Nguồn nhóm`, `Kéo thành viên`, `Đăng bài`, `Nhắn tin`, `Hàng đợi/Kiểm lỗi`.
- `Nguồn nhóm` is a first-class campaign goal, not only a sub-step of invite/member-pull workflows.
- Goal detail layout: split workbench, with setup on the left and preview/validation/approval on the right.
- Admin/debug surfaces such as API tester, Listener, MCP, Data, History, and proxy controls stay available in the app.
- Technical direction: new frontend app, not another large edit to `server/src/ui.ts`.
- Release route: `/ui-next`, with `/ui` preserved.
- Stack: React + Vite + TypeScript.
- Rollout strategy: full parity by module, with `Chiến dịch` first.

## Goals

- Reduce cognitive load for daily campaign operators without removing advanced functionality.
- Replace the current long campaign subtab model with goal-first workflows.
- Keep outbound Zalo actions guarded by preview, validation, approval, queue, quota, and duplicate-recipient checks.
- Make frontend code maintainable by moving new UI work out of the 12k+ line inline `server/src/ui.ts`.
- Preserve existing server routes and business behavior unless a module-specific implementation plan explicitly changes
  an endpoint.
- Allow `/ui-next` to be developed, QAed, and compared with `/ui` safely.

## Non-Goals

- Do not remove or rewrite `/ui` during the first implementation phases.
- Do not bypass current Phase 1 queue guardrails or make outbound execution easier than it is today.
- Do not run credentialed Zalo integration tests unless explicitly requested.
- Do not make the app a marketing-style dashboard. This remains a dense operations console.
- Do not rewrite backend storage, session handling, or Zalo SDK behavior as part of the UI redesign.

## Information Architecture

`/ui-next` uses a stable application shell:

- Account rail: selected account, health state, account search/filter, active/offline accounts, compact proxy controls.
- Top navigation: `Tài khoản`, `AI`, `Tin nhắn`, `Chiến dịch`, `Sự kiện`, plus a lighter `API/Công cụ` area for
  developer/admin utilities.
- Global status strip: selected account context, queue warnings, quota signals, active background jobs, and API/runtime
  errors.
- Module content area: route-owned screens with their own loading, empty, error, and validation states.

`Chiến dịch` becomes goal-first. The first screen shows five goal cards:

1. `Nguồn nhóm`: manage source group inventory, status, priority, tags, source account, and target mapping.
2. `Kéo thành viên`: import/select target and source groups, generate/review candidates, validate salutations, audit
   duplicates, approve, and queue invite messages.
3. `Đăng bài`: load workbook plans, select planned group and schedule row, render placeholders, preview, and queue or
   send through guarded paths.
4. `Nhắn tin`: choose audience, message template, account capacity, dry-run, approval, and campaign queue.
5. `Hàng đợi/Kiểm lỗi`: inspect queue status, approvals, running actions, failures, skipped/blocked actions, quota, and
   audit detail.

Each goal opens a split workbench:

- Left setup panel: inputs, selectors, account/source/target/template/workbook controls.
- Right validation panel: preview, dry-run result, duplicate audit, unresolved placeholder report, unsafe link checks,
  approval table, and actionable queue controls.
- Bottom summary strip: queue counts, effective KPI, last run, failure count, and audit/log links.

## Technical Architecture

Add a new frontend app directory:

```text
ui-next/
  package.json
  vite.config.ts
  index.html
  src/
    app/
      App.tsx
      routes.tsx
      shell/
    features/
      campaigns/
      messages/
      accounts/
      events/
      ai-tools/
    shared/
      api/
      ui/
      state/
      utils/
```

The exact implementation plan may adjust filenames, but the feature boundaries should stay intact.

Runtime model:

- Development: Vite serves `/ui-next` locally and proxies API calls to the Hono server on port `3324`.
- Main server runtime: Hono serves the built Vite assets at `/ui-next` and falls back to the SPA entry for
  `/ui-next/*`.
- Existing `/ui` stays mounted from `server/src/ui.ts`.
- Existing APIs remain the source of truth: `/accounts`, `/messages`, `/phase1`, `/ui/mcp`, `/ui/chat`,
  `/ui/llm`, `/payos`, `/api/:accountId/:method`, and listener SSE routes.

Backend changes should be limited to:

- Static asset serving for `/ui-next`.
- SPA fallback for nested `/ui-next` routes.
- Optional lightweight health/version endpoint for the UI bundle if needed by implementation.

## Shared Frontend Contracts

Create a shared API client that standardizes:

- JSON response shape: `{ ok: true, data }` and `{ ok: false, error }`.
- Typed request helpers for GET, POST, PUT, PATCH, DELETE, and SSE where relevant.
- Request cancellation for stale view loads.
- Loading, empty, error, and retry states.
- Global API error reporting into the status strip.

Feature code should not scatter raw `fetch` calls across components. Each module owns a small service layer, such as:

- `campaignApi`
- `messagesApi`
- `accountsApi`
- `eventsApi`
- `aiToolsApi`

Shared UI should include:

- App shell, top nav, account rail, status strip.
- Buttons, inputs, selects, segmented controls, tabs, badges, cards, tables, drawers, modals, toasts, and validation
  panels.
- Responsive layout primitives for split workbenches, table wrappers, and mobile stacking.

## Campaign Module

The campaign module is the first full module migration.

### Nguồn Nhóm

The source group goal manages the source inventory as a daily operator surface:

- Add/edit source group link, name, cluster, priority, status, tags, source account, owner account, member count,
  conversion score, and target mapping.
- Filter by status, priority, cluster, mapped target, owner/source account, and search text.
- Show readiness signals for scanning and downstream invite/message use.
- Preserve CDTET/internal target protections from existing workflows.

### Kéo Thành Viên

The member-pull goal combines the current invite workflow into a guided workbench:

- Import/select target groups and source groups.
- Generate candidate pool.
- Validate target links, source ownership, salutation/gender, mojibake, generic `anh/chị`, and duplicate outreach.
- Preview message text before approval.
- Approve/skip/edit candidates.
- Queue approved invite messages through existing guarded endpoints.
- Report requested KPI, effective KPI, account allocation, source groups used, and duplicate audit.

### Đăng Bài

The post goal centers the workbook-based posting workflow:

- Load workbook plan from public CSV export or pasted data, matching the current backend parser behavior.
- Select planned group, schedule row, template/message, and app-known executable group.
- Render `{{placeholder}}` values and show unresolved placeholders before queue/send.
- Separate planning links from executable app group IDs.
- Queue or send only through existing safe account/group selection paths.

### Nhắn Tin

The message goal keeps direct-message campaign behavior but removes low-level clutter:

- Choose audience/source, account capacity, campaign ID, template, and per-account limit.
- Run dry-run preview.
- Show rendered samples and validation report.
- Approve campaign and run next per account through queue controls.

### Hàng Đợi/Kiểm Lỗi

The queue/error goal is the only default place for broad execution and recovery:

- Show queue KPIs by status.
- Filter by campaign, account, action type, target, and status.
- Inspect blocked, failed, skipped, stale running, and duplicate-sensitive actions.
- Run next action only with explicit account context.
- Surface audit result, guardrail reason, retry guidance, and log links.

## Other Module Parity

### Tin Nhắn

Maintain the inbox workflow:

- Three-pane layout: filters/sync controls, conversation list, conversation detail.
- Account and all-account filters.
- Handled/unhandled state, pinned/hidden/tags/note, unread badge, SLA signals.
- Recent sync queue state and listener status.
- AI reply suggestion path where currently available.

### Tài Khoản

Maintain account management:

- Active and stored/offline account cards.
- QR relogin with stored IMEI/client reuse.
- Proxy assignment and compact proxy management.
- Account snapshots, friends/groups sync, bot controls, exports, and credential/debug visibility where already exposed.

### Sự Kiện

Maintain listener operations:

- Account selector.
- Connect/disconnect listener SSE.
- Event filters for message, reaction, undo, typing, group/friend events, seen, delivered, and old messages.
- Raw payload viewer.
- Save selected listener event to Phase 1 campaign where supported.

### AI/API/Công Cụ

Maintain advanced utilities:

- AI provider and usage configuration.
- Chat AI with tool call progress and explicit tool failures.
- MCP status, connect/disconnect, tool lists for Zalo and payOS.
- API tester with method search, mock args, response viewer, method status, and history.
- Dataset/data export surfaces and raw JSON/debug tools.

## Error Handling And Guardrails

`/ui-next` must keep the current safety model visible and hard to bypass.

Use three error levels:

- Inline field errors for malformed or missing inputs.
- Validation report panels for dry-run, preview, unresolved placeholder, duplicate audit, unsafe link, and quota issues.
- Global status strip for network, API, runtime, MCP, and background job errors.

Outbound campaign rules:

- Do not send/post from a goal unless the relevant preview or dry-run has completed when the endpoint supports it.
- Show requested KPI and effective KPI separately.
- Block unresolved placeholders, unsafe target links, missing account, missing target, missing source, and invalid
  workbook/group mapping.
- Show duplicate-recipient audit before approve/queue.
- Keep action states explicit: `draft`, `previewed`, `approved`, `queued`, `running`, `success`, `failed`, `blocked`,
  `skipped`.
- Do not hide MCP/Zalo/API failures behind a generic error message.

## Rollout Plan

Roll out in these stages:

1. Create `/ui-next` app shell, routing, design tokens, shared API client, account rail, top nav, and static serving.
2. Implement the campaign module goal-first workbench.
3. Implement `Tin nhắn` parity.
4. Implement `Tài khoản` parity.
5. Implement `Sự kiện` parity.
6. Implement `AI/API/Công cụ` parity.
7. Run final parity review against `/ui`, document remaining gaps, and decide when `/ui-next` can become the default.

During migration, incomplete `/ui-next` surfaces may link back to the equivalent `/ui` legacy screen, but each module
must remove that fallback once its parity checklist passes.

## Verification

For each implementation stage:

- Run `ui-next` typecheck/build.
- Run repository checks when available: `bun run lint`, `bun run build:esm`, and `bun run build`.
- Start or reuse the main Hono server at `http://localhost:3324`.
- Check route smoke coverage for `/ui`, `/ui-next`, `/accounts`, and the module APIs touched by the stage.
- Run browser QA on desktop `1440x900`, tablet `768x1024`, and mobile `390x844`.
- Confirm no page-level horizontal overflow.
- Confirm no new browser console errors.
- Save screenshots under `docs/frontend-qa/`.
- Update `docs/FRONTEND_AUDIT.md` and `docs/FRONTEND_FINAL_REPORT.md`.

Campaign-specific QA must include:

- Preview/dry-run success state.
- Validation failure state.
- Unresolved placeholder blocking.
- Unsafe link blocking.
- Duplicate-recipient audit visible.
- Queue status and failed/blocked/skipped views.
- Effective KPI and quota display.

Credentialed Zalo tests remain out of scope unless explicitly requested.

## Risks

- Full parity is large. Module-by-module rollout limits blast radius but requires disciplined parity checklists.
- Existing `/ui` behavior is embedded in a large inline file. Some behavior may be implicit and only discovered during
  parity QA.
- The Tailwind CDN warning and inline legacy UI remain until `/ui-next` becomes the default and legacy cleanup is
  separately planned.
- Local JSON-backed storage and credentialed Zalo behavior cannot be fully proven by UI-only tests.

## Completion Criteria

The redesign is complete when:

- `/ui-next` covers all approved modules at parity or better.
- `Chiến dịch` uses the approved goal-first workbench model.
- `/ui` remains available until final promotion.
- All module parity checklists are documented as passed.
- Browser QA passes at desktop, tablet, and mobile sizes.
- Lint, typecheck, and build commands pass or any environment blockers are documented.
- `docs/FRONTEND_AUDIT.md`, `docs/FRONTEND_FINAL_REPORT.md`, and `docs/frontend-qa/` contain current evidence.
