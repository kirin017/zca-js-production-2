# Zalo Invite Approval Workflow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a controlled Phase 1 workflow that maps scanned source-group members into BYT-owned target Zalo groups, generates soft invite messages with target links, requires operator approval, and sends only approved candidates through the existing rate-limited `send_message` queue.

**Architecture:** Add an invite-workflow layer in front of the existing Phase 1 group scan and message campaign systems. Persist imported source groups, imported target groups, invite candidates, and invite events in the JSON store. Keep actual sending inside the current `send_message` action queue so account limits, rendering, logs, and run controls remain centralized.

**Tech Stack:** Hono routes in `server/src/routes/zalo-phase1.ts`, JSON store in `server/src/store.ts`, pure TypeScript helper module in `server/src/phase1-invite-workflow.ts`, inline main console UI in `server/src/ui.ts`, server-backed MCP tools in `mcp/src/index.ts`, non-credentialed verification script, Bun lint/build, browser QA for `/ui`.

---

## File Structure

- Create `server/src/phase1-invite-workflow.ts`: pure cluster normalization, target classification, source-target matching, message rendering, candidate generation, dedupe, and stop-rule helpers.
- Modify `server/src/store.ts`: add invite workflow types and load/save functions for target groups, source groups, candidates, and events.
- Modify `server/src/routes/zalo-phase1.ts`: add `/phase1/invite-*` endpoints and connect approved candidates to existing `send_message` queue actions.
- Modify `server/src/ui.ts`: add a new `Kéo nhóm` Phase 1 subtab with import, generate, review, approve, skip, edit, enqueue, and reporting controls.
- Modify `mcp/src/index.ts`: add server-backed tools for import, generate, list, approve, skip, and enqueue invite candidates.
- Create `scripts/check-zalo-invite-workflow.ts`: non-credentialed checks for helper behavior, route presence, store exports, UI IDs, and MCP tool names.
- Update `docs/FRONTEND_FINAL_REPORT.md`: record responsive/browser validation and known limitations after UI implementation.

## Data Contracts

### Store Types

Add these exported types near existing Phase 1 types in `server/src/store.ts`:

```ts
export type Phase1InviteCluster =
    | "GR SĂN SALE"
    | "GR KIẾM TIỀN"
    | "GR ĂN LÀNH - SỐNG KHỎE"
    | "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP";

export type Phase1InviteCandidateStatus =
    | "pending"
    | "approved"
    | "skipped"
    | "queued"
    | "sent"
    | "failed"
    | "paused";

export type Phase1InviteEventType =
    | "generated"
    | "approved"
    | "skipped"
    | "message_edited"
    | "queued"
    | "sent"
    | "failed"
    | "paused"
    | "manual_note";

export type StoredInviteTargetGroup = {
    target_group_id: string;
    target_group_name: string;
    target_link: string;
    canonical_cluster: Phase1InviteCluster;
    owner_account?: string;
    is_permission_ready: boolean;
    is_setting_ready: boolean;
    is_description_ready: boolean;
    is_link_enabled: boolean;
    is_avatar_ready: boolean;
    is_content_ready: boolean;
    is_pull_content_ready: boolean;
    traffic_status: "ready" | "not_ready" | "paused";
    raw?: unknown;
    created_at: string;
    updated_at: string;
};

export type StoredInviteSourceGroup = {
    source_group_id: string;
    source_group_name?: string;
    source_link?: string;
    source_account?: string;
    classification?: string;
    priority?: string;
    canonical_cluster: Phase1InviteCluster;
    recommended_target_group?: string;
    matched_target_group_id?: string;
    conversion_score?: number;
    member_count?: number;
    access_status?: string;
    matched_keywords: string[];
    status: "active" | "needs_review" | "paused" | "rejected";
    pause_reason?: string;
    raw?: unknown;
    created_at: string;
    updated_at: string;
};

export type StoredInviteCandidate = {
    candidate_id: string;
    recipient_id: string;
    recipient_display_name?: string;
    source_group_id: string;
    source_group_name?: string;
    target_group_id: string;
    target_group_name: string;
    target_link: string;
    sending_account_id?: string;
    campaign_id: string;
    template_key: Phase1InviteCluster;
    message_text: string;
    approval_status: Phase1InviteCandidateStatus;
    risk_flags: string[];
    reason?: string;
    action_id?: string;
    created_at: string;
    updated_at: string;
    approved_at?: string;
    skipped_at?: string;
    queued_at?: string;
    sent_at?: string;
    failed_at?: string;
};

export type StoredInviteEvent = {
    event_id: string;
    candidate_id: string;
    event_type: Phase1InviteEventType;
    operator?: string;
    event_payload?: Record<string, unknown>;
    created_at: string;
};
```

Add these arrays to `StoreData`, `emptyStoreData()`, and `normalizeStoreData()`:

```ts
inviteTargetGroups: StoredInviteTargetGroup[];
inviteSourceGroups: StoredInviteSourceGroup[];
inviteCandidates: StoredInviteCandidate[];
inviteEvents: StoredInviteEvent[];
```

Add store helpers after `saveGroupMembers()`:

```ts
export function loadInviteTargetGroups(): StoredInviteTargetGroup[] {
    return get().inviteTargetGroups;
}

export function saveInviteTargetGroups(groups: StoredInviteTargetGroup[]): StoredInviteTargetGroup[] {
    const d = get();
    for (const group of groups) {
        d.inviteTargetGroups = upsertBy(d.inviteTargetGroups, group, (item) => item.target_group_id === group.target_group_id);
    }
    flush();
    return groups;
}

export function loadInviteSourceGroups(): StoredInviteSourceGroup[] {
    return get().inviteSourceGroups;
}

export function saveInviteSourceGroups(groups: StoredInviteSourceGroup[]): StoredInviteSourceGroup[] {
    const d = get();
    for (const group of groups) {
        d.inviteSourceGroups = upsertBy(d.inviteSourceGroups, group, (item) => item.source_group_id === group.source_group_id);
    }
    flush();
    return groups;
}

export function loadInviteCandidates(): StoredInviteCandidate[] {
    return get().inviteCandidates;
}

export function getInviteCandidate(candidateId: string): StoredInviteCandidate | undefined {
    return get().inviteCandidates.find((item) => item.candidate_id === candidateId);
}

export function saveInviteCandidates(candidates: StoredInviteCandidate[]): StoredInviteCandidate[] {
    const d = get();
    for (const candidate of candidates) {
        d.inviteCandidates = upsertBy(d.inviteCandidates, candidate, (item) => item.candidate_id === candidate.candidate_id);
    }
    flush();
    return candidates;
}

export function saveInviteEvent(event: StoredInviteEvent): StoredInviteEvent {
    const d = get();
    d.inviteEvents = upsertBy(d.inviteEvents, event, (item) => item.event_id === event.event_id);
    flush();
    return event;
}

export function loadInviteEvents(candidateId?: string): StoredInviteEvent[] {
    const events = get().inviteEvents;
    return candidateId ? events.filter((item) => item.candidate_id === candidateId) : events;
}
```

### Endpoint Summary

Add these routes to `server/src/routes/zalo-phase1.ts`:

- `POST /invite-target-groups/import`
- `GET /invite-target-groups`
- `POST /invite-source-groups/import`
- `GET /invite-source-groups`
- `POST /invite-candidates/generate`
- `GET /invite-candidates`
- `POST /invite-candidates/:candidateId/approve`
- `POST /invite-candidates/:candidateId/skip`
- `POST /invite-candidates/:candidateId/message`
- `POST /invite-candidates/enqueue-approved`
- `GET /invite-candidates/stats`
- `GET /invite-events`

All send behavior must remain explicit: generating candidates never sends, approval never sends, and `enqueue-approved` only creates `send_message` action queue items unless the operator passes `run: true`.

## Tasks

- [ ] Read the implementation inputs before editing:
  - `docs/superpowers/specs/2026-06-07-zalo-invite-approval-workflow-design.md`
  - `server/src/store.ts`
  - `server/src/routes/zalo-phase1.ts`
  - `server/src/ui.ts`
  - `mcp/src/index.ts`
  - `.codex/skills/frontend-audit.md`
  - `.codex/skills/design-system-builder.md`
  - `.codex/skills/responsive-ui.md`

- [ ] Create `scripts/check-zalo-invite-workflow.ts` first and run it once to confirm it fails on missing implementation.

  The script must use only filesystem/static checks and pure helper imports; it must not call real Zalo APIs. Include these checks:

  ```ts
  import { readFileSync } from "node:fs";
  import {
      classifyInviteCluster,
      normalizeInviteCluster,
      renderInviteMessage,
  } from "../server/src/phase1-invite-workflow.ts";

  function assert(condition: unknown, message: string): void {
      if (!condition) throw new Error(message);
  }

  const routeSource = readFileSync("server/src/routes/zalo-phase1.ts", "utf8");
  const storeSource = readFileSync("server/src/store.ts", "utf8");
  const uiSource = readFileSync("server/src/ui.ts", "utf8");
  const mcpSource = readFileSync("mcp/src/index.ts", "utf8");

  assert(normalizeInviteCluster("GR THƯƠNG HIỆU") === "GR ĂN LÀNH - SỐNG KHỎE", "brand cluster must normalize to healthy cluster");
  assert(classifyInviteCluster("LIÊN MINH CHỦ SHOP & NGƯỜI TIÊU DÙNG") === "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP", "shop target must classify to partner cluster");
  assert(renderInviteMessage({
      cluster: "GR KIẾM TIỀN",
      targetGroupName: "KIẾM THÊM 10TR/1 THÁNG VỚI AFF",
      targetLink: "https://zalo.me/g/test",
  }).includes("em"), "message must use em");
  assert(renderInviteMessage({
      cluster: "GR SĂN SALE",
      targetGroupName: "NGHIỆN SALE",
      targetLink: "https://zalo.me/g/sale",
  }).includes("https://zalo.me/g/sale"), "message must include target link");

  [
      "loadInviteTargetGroups",
      "loadInviteSourceGroups",
      "loadInviteCandidates",
      "saveInviteEvent",
  ].forEach((name) => assert(storeSource.includes(name), `store export missing ${name}`));

  [
      "/invite-target-groups/import",
      "/invite-source-groups/import",
      "/invite-candidates/generate",
      "/invite-candidates/enqueue-approved",
  ].forEach((path) => assert(routeSource.includes(path), `route missing ${path}`));

  [
      "phase1-sub-invites",
      "phase1-view-invites",
      "phase1InviteCandidatesTbody",
      "generatePhase1InviteCandidates",
      "enqueueApprovedPhase1InviteCandidates",
  ].forEach((id) => assert(uiSource.includes(id), `UI missing ${id}`));

  [
      "phase1_import_invite_target_groups",
      "phase1_generate_invite_candidates",
      "phase1_enqueue_approved_invite_candidates",
  ].forEach((toolName) => assert(mcpSource.includes(toolName), `MCP tool missing ${toolName}`));

  console.log("zalo invite workflow static checks passed");
  ```

  Run:

  ```bash
  node --experimental-strip-types scripts/check-zalo-invite-workflow.ts
  ```

- [ ] Add invite workflow store support in `server/src/store.ts`.

  Import no new packages. Keep the style consistent with existing Phase 1 store helpers: 4-space indentation, semicolons, `upsertBy`, and `flush()`. Candidate dedupe stays in the helper module; store helpers only load and save records.

- [ ] Create `server/src/phase1-invite-workflow.ts` with pure helpers.

  Required exports:

  ```ts
  import type {
      Phase1InviteCluster,
      StoredGroupMember,
      StoredInviteCandidate,
      StoredInviteSourceGroup,
      StoredInviteTargetGroup,
  } from "./store.ts";

  export const INVITE_CLUSTERS: Phase1InviteCluster[] = [
      "GR SĂN SALE",
      "GR KIẾM TIỀN",
      "GR ĂN LÀNH - SỐNG KHỎE",
      "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
  ];

  export type InviteMessageInput = {
      cluster: Phase1InviteCluster;
      targetGroupName: string;
      targetLink: string;
  };

  export type InviteCandidateBuildInput = {
      campaignId: string;
      sourceGroups: StoredInviteSourceGroup[];
      targetGroups: StoredInviteTargetGroup[];
      groupMembers: StoredGroupMember[];
      existingCandidates: StoredInviteCandidate[];
      accountIds: string[];
      perSourceLimit: number;
      nowIso: string;
      makeId: (prefix: string) => string;
  };
  ```

  Required behavior:

  - `normalizeInviteCluster("GR THƯƠNG HIỆU")` returns `GR ĂN LÀNH - SỐNG KHỎE`.
  - `classifyInviteCluster(name)` classifies target names by Vietnamese keywords:
    - sale/deal/gom đơn/mua buôn/rẻ/săn sale -> `GR SĂN SALE`;
    - affiliate/kiếm thêm/CTV/bán hàng/khởi nghiệp/thu nhập -> `GR KIẾM TIỀN`;
    - khỏe/healthy/thực đơn/giảm cân/sữa hạt/ăn lành/sống khỏe -> `GR ĂN LÀNH - SỐNG KHỎE`;
    - liên minh/điểm bán/chủ shop/shop/đại lý/đối tác -> `GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP`.
  - `renderInviteMessage(input)` returns the approved `em` template for the cluster and includes `targetGroupName` and `targetLink`.
  - `mapSourceToTarget(source, targets)` first matches `recommended_target_group` by normalized name, then uses same canonical cluster, then returns `needs_review`.
  - `buildInviteCandidates(input)` skips:
    - members whose UID already has a candidate with status `queued`, `sent`, or `approved` for the same target group;
    - source groups with `status` equal to `paused` or `rejected`;
    - target groups with `traffic_status !== "ready"` or disabled link.
  - Account assignment is round-robin through `accountIds`.
  - `risk_flags` includes `target_not_ready`, `missing_target_link`, `mapping_needs_review`, or `duplicate_recent` where applicable.

- [ ] Add request parsing helpers in `server/src/routes/zalo-phase1.ts`.

  Add imports from the new helper and store functions. Keep the route file as the orchestration layer: parse input, call pure helpers, save records, and return JSON.

  Target group import body:

  ```json
  {
    "rows": [
      {
        "Tên nhóm": "MUA LẺ RẺ NHƯ MUA BUÔN",
        "Link nhóm": "https://zalo.me/g/example",
        "Nick cầm trưởng nhóm": "Tân Long",
        "Phân quyền": true,
        "Setting nhóm": true,
        "Mô tả nhóm": true,
        "Bật link nhóm": true,
        "Avatar chuẩn SEO": false,
        "Content nuôi nhóm": false,
        "Content kéo nhóm": false,
        "Trạng thái kéo nhóm": "Chưa hoàn thành việc xây nhóm"
      }
    ]
  }
  ```

  Source group import body:

  ```json
  {
    "rows": [
      {
        "group_id": "123",
        "name": "Nguồn săn sale",
        "link": "https://zalo.me/g/source",
        "classification": "GR SĂN SALE",
        "priority": "ƯU TIÊN CAO",
        "target_cluster": "GR SĂN SALE",
        "recommended_target_group": "MUA LẺ RẺ NHƯ MUA BUÔN",
        "member_count": 500,
        "matched_keywords": "sale,gom đơn"
      }
    ]
  }
  ```

- [ ] Add `POST /phase1/invite-target-groups/import`.

  Behavior:

  - Accepts `rows` from the Google Sheet tab `Long lập` as JSON.
  - Generates `target_group_id` from normalized target name when group ID is not available: `tg_${hash.slice(0, 12)}`.
  - Sets `is_link_enabled` from `Bật link nhóm`.
  - Sets `is_content_ready` from `Content nuôi nhóm`.
  - Sets `is_pull_content_ready` from `Content kéo nhóm`.
  - Sets `traffic_status` to `ready` only when `Link nhóm` is present, `Bật link nhóm` is true, and `Trạng thái kéo nhóm` does not contain `tạm dừng`.
  - Saves with `saveInviteTargetGroups`.

  Response shape:

  ```ts
  {
      imported: number;
      ready: number;
      not_ready: number;
      groups: StoredInviteTargetGroup[];
  }
  ```

- [ ] Add `POST /phase1/invite-source-groups/import`.

  Behavior:

  - Accepts rows from the classified workbook export as JSON.
  - Uses `group_id` when present; otherwise generates `sg_${hash.slice(0, 12)}` from link/name.
  - Normalizes `classification` or `target_cluster` to the canonical four-cluster model.
  - Calls `mapSourceToTarget` against stored target groups.
  - Sets `status` to `needs_review` when no confident target match exists.
  - Saves with `saveInviteSourceGroups`.

  Response shape:

  ```ts
  {
      imported: number;
      matched: number;
      needs_review: number;
      groups: StoredInviteSourceGroup[];
  }
  ```

- [ ] Add `POST /phase1/invite-candidates/generate`.

  Request body:

  ```json
  {
    "campaign_id": "byt_invite_pilot_2026_06",
    "source_group_ids": ["123"],
    "target_group_ids": ["tg_sale"],
    "account_ids": ["account_a", "account_b"],
    "per_source_limit": 10,
    "dry_run": true
  }
  ```

  Behavior:

  - Requires `campaign_id`.
  - Requires at least one active account id.
  - Reads stored source groups, target groups, scanned group members, and existing candidates.
  - Filters to selected source and target IDs when provided.
  - Builds candidates without sending.
  - On `dry_run: true`, returns the preview and does not save.
  - On `dry_run: false`, saves generated candidates and writes one `generated` event per saved candidate.

- [ ] Add candidate review endpoints.

  Required route behavior:

  - `GET /invite-candidates` supports `status`, `campaign_id`, `source_group_id`, `target_group_id`, `cluster`, and `limit`.
  - `POST /invite-candidates/:candidateId/approve` sets `approval_status: "approved"`, stores `approved_at`, optional `sending_account_id`, and writes an `approved` event.
  - `POST /invite-candidates/:candidateId/skip` sets `approval_status: "skipped"`, stores `skipped_at`, stores `reason`, and writes a `skipped` event.
  - `POST /invite-candidates/:candidateId/message` updates only `message_text`, sets `updated_at`, and writes a `message_edited` event.
  - Candidates with missing `target_link`, `target_not_ready`, or `mapping_needs_review` cannot be approved until the operator edits the target mapping or explicitly passes `override_risk: true`.

- [ ] Add `POST /phase1/invite-candidates/enqueue-approved`.

  Request body:

  ```json
  {
    "campaign_id": "byt_invite_pilot_2026_06",
    "account_id": "optional_single_account_filter",
    "limit": 10,
    "delay_ms": 15000,
    "jitter_ms": 5000,
    "run": false
  }
  ```

  Behavior:

  - Selects approved candidates without `action_id`, sorted by `approved_at`.
  - Enforces conservative per-call limit: default `10`, maximum `30`.
  - Creates `send_message` actions with:

  ```ts
  createAction({
      type: "send_message",
      account_id: candidate.sending_account_id ?? resolvedAccountId,
      target_type: "user",
      target_id: candidate.recipient_id,
      campaign_id: candidate.campaign_id,
      template_id: candidate.template_key,
      payload: {
          message: candidate.message_text,
          source_group_id: candidate.source_group_id,
          target_group_id: candidate.target_group_id,
          target_group_link: candidate.target_link,
          invite_candidate_id: candidate.candidate_id,
          queue_source: "invite_workflow",
          batch_delay_ms: delayMs,
          batch_jitter_ms: jitterMs,
          max_same_content_per_day: 20,
      },
  });
  ```

  - Saves each action as `approved` because the candidate already received human approval.
  - Updates each candidate to `queued` with `action_id` and `queued_at`.
  - Writes a `queued` event.
  - If `run: true`, executes sequentially via `executeActionsSequentialWithDelay`; otherwise returns queued action IDs only.
  - After execution, updates matching candidates to `sent` or `failed` based on the action result and writes `sent` or `failed` events.

- [ ] Add `GET /phase1/invite-candidates/stats` and `GET /phase1/invite-events`.

  Stats must include:

  - total candidates;
  - counts by `approval_status`;
  - counts by cluster;
  - counts by target group;
  - counts by source group;
  - counts by account;
  - candidates generated today;
  - candidates queued today;
  - candidates sent today;
  - candidates failed today.

- [ ] Extend `server/src/ui.ts` with the `Kéo nhóm` subtab.

  Before frontend edits, follow the AGENTS frontend skill order. For this implementation, add a focused subtab rather than a broad redesign.

  Required DOM additions:

  ```html
  <button id="phase1-sub-invites" onclick="switchPhase1View('invites')" class="phase1-subtab">Kéo nhóm</button>
  <section id="phase1-view-invites" class="campaign-view phase1-view hidden space-y-4"></section>
  ```

  Update `phase1Data`:

  ```js
  inviteTargetGroups: [],
  inviteSourceGroups: [],
  inviteCandidates: [],
  inviteStats: null,
  inviteEvents: [],
  ```

  Update `switchPhase1View` view list:

  ```js
  ['dashboard','accounts','leads','groups','invites','queue','crm']
  ```

  Update `refreshPhase1All()` jobs:

  ```js
  ['inviteTargetGroups', phase1Request('/invite-target-groups')],
  ['inviteSourceGroups', phase1Request('/invite-source-groups')],
  ['inviteCandidates', phase1Request('/invite-candidates?limit=200')],
  ['inviteStats', phase1Request('/invite-candidates/stats')],
  ```

- [ ] Build the `Kéo nhóm` UI surface in `server/src/ui.ts`.

  Required controls:

  - target group JSON textarea `phase1InviteTargetRowsJson`;
  - source group JSON textarea `phase1InviteSourceRowsJson`;
  - campaign input `phase1InviteCampaignId`;
  - account selector `phase1InviteAccountIds`;
  - cluster filter `phase1InviteClusterFilter`;
  - source filter `phase1InviteSourceFilter`;
  - target filter `phase1InviteTargetFilter`;
  - status filter `phase1InviteStatusFilter`;
  - per-source limit input `phase1InvitePerSourceLimit`;
  - generate dry-run button;
  - generate save button;
  - approve selected button;
  - skip selected button;
  - enqueue approved button;
  - table body `phase1InviteCandidatesTbody`;
  - result panel `phase1InviteResult`.

  Candidate rows must show:

  - checkbox;
  - status badge;
  - recipient name and UID;
  - source group;
  - target group and link;
  - message preview;
  - account;
  - risk flags;
  - approve, skip, edit message, JSON actions.

- [ ] Add UI helper functions in `server/src/ui.ts`.

  Required functions:

  ```js
  async function refreshPhase1Invites() {}
  async function importPhase1InviteTargetGroups() {}
  async function importPhase1InviteSourceGroups() {}
  function buildPhase1InviteGenerateBody(dryRun) {}
  async function dryRunPhase1InviteCandidates() {}
  async function generatePhase1InviteCandidates() {}
  async function approvePhase1InviteCandidate(candidateId) {}
  async function skipPhase1InviteCandidate(candidateId) {}
  async function editPhase1InviteCandidateMessage(candidateId) {}
  async function approveSelectedPhase1InviteCandidates() {}
  async function skipSelectedPhase1InviteCandidates() {}
  async function enqueueApprovedPhase1InviteCandidates() {}
  function renderPhase1InviteCandidates() {}
  function renderPhase1InviteStats() {}
  ```

  `enqueueApprovedPhase1InviteCandidates()` must show a confirmation dialog including candidate count, delay, and whether `run` is enabled.

- [ ] Modify `mcp/src/index.ts` to expose server-backed invite workflow tools.

  Add tool schemas:

  - `phase1_import_invite_target_groups`
  - `phase1_import_invite_source_groups`
  - `phase1_generate_invite_candidates`
  - `phase1_list_invite_candidates`
  - `phase1_approve_invite_candidate`
  - `phase1_skip_invite_candidate`
  - `phase1_enqueue_approved_invite_candidates`

  Add handlers that call `phase1Request()` with the matching `/phase1/invite-*` routes. These MCP tools must not call direct Zalo APIs.

- [ ] Connect invite workflow stats to the dashboard.

  Add a small dashboard card in `renderPhase1Dashboard()`:

  - pending invite candidates;
  - approved candidates;
  - queued today;
  - sent today;
  - failed today.

  Keep the primary action tile pointing to the new subtab:

  ```js
  <button onclick="switchPhase1View('invites')" class="campaign-action-tile">
  ```

- [ ] Run non-credentialed verification.

  ```bash
  node --experimental-strip-types scripts/check-zalo-invite-workflow.ts
  bun run lint
  bun run build:esm
  bun run build
  ```

  Do not run `test/feat.ts` or `test/test.ts`; they require real Zalo credentials.

- [ ] Start the main app and run browser QA against the main console.

  Follow AGENTS startup defaults:

  ```bash
  node --experimental-strip-types src/index.ts
  ```

  from `server/`, then verify:

  - `http://localhost:3324/`
  - `http://localhost:3324/ui`
  - `http://localhost:3324/accounts`

  Browser QA scope:

  - desktop `1440x900`, `/ui` -> `Chiến dịch` -> `Kéo nhóm`;
  - tablet `768x1024`, `/ui` -> `Chiến dịch` -> `Kéo nhóm`;
  - mobile `390x844`, `/ui` -> `Chiến dịch` -> `Kéo nhóm`;
  - import controls visible;
  - table scrolls horizontally on mobile instead of overflowing page;
  - buttons have at least 44px tap height on mobile;
  - no QR route opens during verification.

- [ ] Read and apply frontend finishing skills, then update `docs/FRONTEND_FINAL_REPORT.md`.

  Required skill files:

  - `.codex/skills/visual-qa-playwright.md`
  - `.codex/skills/production-frontend.md`

  The report entry must include:

  - changed UI files;
  - validation commands;
  - browser viewport coverage;
  - screenshots or screenshot paths if generated;
  - known limitations: Google Sheet direct OAuth sync is not included; import uses pasted/exported JSON rows.

- [ ] Commit the implementation.

  Stage only files changed for this feature. Leave unrelated untracked docs, exports, screenshots, and local data untouched.

  ```bash
  git status --short
  git add server/src/store.ts server/src/phase1-invite-workflow.ts server/src/routes/zalo-phase1.ts server/src/ui.ts mcp/src/index.ts scripts/check-zalo-invite-workflow.ts docs/FRONTEND_FINAL_REPORT.md
  git commit -m "feat: add approved zalo invite workflow"
  ```

## Stop Rules And Product Constraints

- Generating candidates never sends messages.
- Approving candidates never sends messages.
- Sending uses `send_message` with a group link in the message, not direct `invite_group`.
- Default pilot batch is 10 candidates per source group and maximum 30 queued sends per enqueue call.
- No automatic retry loop in the first implementation.
- No promise of income in `GR KIẾM TIỀN` messages.
- No medical claims in `GR ĂN LÀNH - SỐNG KHỎE` messages.
- Use `em`, not `mình`, in all generated invite templates.
- Keep `/ui` as the main app; do not start the standalone `ui/server.ts` QR console.

## Self Review

- Spec coverage: source/target import, four-cluster normalization, mapping, candidate generation, operator review, edit/skip/approve, conservative enqueue, logging, stats, UI, MCP tools, and non-credentialed validation are covered.
- Safety coverage: generation, approval, and sending are separated; all sending goes through existing action queue limits; pilot limits and no-retry assumptions are explicit.
- Type consistency: data contracts use existing Phase 1 naming, `Stored*` store types, and `Phase1*` union types.
- UI consistency: changes stay inside the existing `Chiến dịch` console, use `phase1-*` classes, and add a focused subtab instead of a separate app.
- Placeholder scan: no unresolved implementation markers are intentionally left in this plan.
