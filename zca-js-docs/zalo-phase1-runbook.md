# Zalo Phase 1 Runbook

## Scope

Phase 1 keeps `zca-js` as the Zalo adapter/executor and leaves manual inbox work to ZaloCRM.

- Use `zca-js` for account/session, phone resolve, group inspect, group member scan, action queue, listener/webhook ingestion, and guarded Zalo actions.
- Use ZaloCRM for the operator inbox where sales/CSKH replies manually.
- Do not build full auto-reply AI in phase 1. Store conversation events, template ids, stage history, and source data for later AI suggest/RAG.

## Run

```bash
cd /Users/jin/zca-js/server
DATA_DIR=/Users/jin/zca-js/server/data bun run start:bun
```

Open:

- Server status: `http://localhost:3324/`
- Phase 1 dashboard: `http://localhost:3324/phase1/dashboard`
- Swagger for existing proxy APIs: `http://localhost:3324/docs`

Optional ZaloCRM sync:

```bash
ZALOCRM_BASE_URL=http://localhost:3000
ZALOCRM_SYNC_PATH=/api/zca-js/conversations/sync
ZALOCRM_SYNC_TIMEOUT_MS=10000
ZALOCRM_SYNC_SECRET=change-me
ZALOCRM_ORG_ID=org_...
ZALOCRM_API_KEY=...
```

If `ZALOCRM_BASE_URL` is not set, `/phase1/zalo-crm/sync-conversation` returns `424` to make the missing CRM sync explicit. For local smoke tests only, set `ZALOCRM_SYNC_ALLOW_MOCK=true` to return the unsent payload in mock mode.
The current default sync path is a placeholder adapter contract:

```json
{
  "event_id": "evt_...",
  "account_id": "A_INBOX_01",
  "thread_id": "21724129124969830",
  "thread_type": "user",
  "direction": "inbound",
  "message_text": "Khach vua inbox",
  "attachments": [],
  "campaign_id": "C001",
  "source_id": "src_...",
  "zalo_crm_thread_url": "https://...",
  "created_at": "2026-05-20T00:00:00.000Z"
}
```

Keep this adapter thin until ZaloCRM exposes a final production schema.

## Core Routes

Account/profile:

- `GET /phase1/accounts`
- `PATCH /phase1/accounts/:accountId/role`
- `PATCH /phase1/accounts/:accountId/status`
- `POST /phase1/profile-sets`
- `POST /phase1/accounts/:accountId/apply-profile-set`

Phone resolve:

- `POST /phase1/phone-leads/import`
- `POST /phase1/phone-leads/resolve`
- `GET /phase1/phone-leads`
- `GET /phase1/phone-leads/:phone`

Group inspect/scan:

- `POST /phase1/group-candidates/import`
- `POST /phase1/group-candidates/inspect`
- `POST /phase1/group-candidates/:groupId/score`
- `POST /phase1/group-candidates/:groupId/scan-members`
- `GET /phase1/group-candidates`

Action queue:

- `POST /phase1/action-queue`
- `POST /phase1/action-queue/:actionId/approve`
- `POST /phase1/action-queue/run-next`
- `GET /phase1/action-queue`
- `GET /phase1/action-queue/stats`

Conversation/ZaloCRM/notification:

- `POST /phase1/webhooks/zalo-event`
- `POST /phase1/zalo-crm/sync-conversation`
- `POST /phase1/notifications/test`
- `GET /phase1/notifications`
- `PATCH /phase1/customers/:customerId/stage`

Dashboard:

- `GET /phase1/dashboard`

Listener/webhook ingestion accepts common flat and nested payload shapes, including `data.*`, `data.data.*`, `content.*`, `message.*`, `payload.*`, and `metadata.*`. It maps common aliases for `thread_id`, `sender_id`, `campaign_id`, `source_id`, `template_id`, and `script_id`; unknown fields are retained in `raw`.

## Queue Rule

All mutating outbound actions must go through `action_queue`:

- `send_message`
- `send_friend_request`
- `invite_group`
- `post_group`
- `update_profile`

Read/scan actions can be queued and run without approval:

- `resolve_phone`
- `inspect_group`
- `scan_group_member`

Outbound actions require:

1. account status `active`
2. explicit approval through `POST /phase1/action-queue/:actionId/approve`
3. daily account limit not exceeded
4. no duplicate content sent to the same target
5. same-content broadcast guardrail not exceeded

`POST /phase1/action-queue` always creates actions as `queued`; client-supplied `status` is ignored. `run=true` helpers execute queued read actions sequentially so per-account guardrails observe each action before the next one runs.

Execution uses a lightweight claim step before calling Zalo APIs:

- A runnable item is re-read from the store and changed to `running` with `started_at`, `claimed_by`, and `attempt_count`.
- Duplicate/same-content checks include `approved`, `running`, and `success`, so two workers cannot intentionally send the same approved content to the same target in the same window.
- Stale `running` actions are marked `failed` before quota checks. Default timeout is 15 minutes and can be changed with `ZALO_PHASE1_ACTION_RUNNING_TIMEOUT_MS`.
- Daily quota counts successful actions and non-stale running actions only.

## Stage Key

`PATCH /phase1/customers/:customerId/stage` accepts either normalized phone or Zalo UID.

- Phone updates matching `phone_leads`.
- Zalo UID updates matching `group_members`.
- Every call writes `customer_stage_history` even if only history can be updated.
- Pass `strict=true` in the query string or JSON body to return `404` when the customer does not match `phone_leads` or `group_members`.

For a future CRM source of truth, prefer a canonical `contact_id/customer_id` that maps phone, Zalo UID, and Zalo thread IDs together.

## MCP Tools

The MCP tools call the server routes above and do not bypass `action_queue`.

- `phase1_import_phone_leads`
- `phase1_resolve_phone_leads`
- `phase1_import_group_links`
- `phase1_inspect_group_links`
- `phase1_scan_group_members`
- `phase1_enqueue_action`
- `phase1_run_next_action`
- `phase1_get_dashboard`
- `phase1_update_customer_stage`
- `phase1_send_test_notification`

Set `ZCA_PHASE1_BASE_URL` if the server is not on `http://localhost:3324`.

The `phase1_*` MCP tools are server-backed and can run without Zalo credentials. Direct Zalo MCP tools still require `ZALO_COOKIE`, `ZALO_IMEI`, and `ZALO_USER_AGENT`; without credentials they remain listed but return an explicit credential error when called.

## Manual Smoke Test

Import phone leads:

```bash
curl -s http://localhost:3324/phase1/phone-leads/import \
  -H 'Content-Type: application/json' \
  -d '{"phones":["0901234567","84901234567"],"source_id":"manual_test"}'
```

Import group links:

```bash
curl -s http://localhost:3324/phase1/group-candidates/import \
  -H 'Content-Type: application/json' \
  -d '{"links":["https://zalo.me/g/example"],"keywords":["healthy","office"]}'
```

Create a queued outbound action:

```bash
curl -s http://localhost:3324/phase1/action-queue \
  -H 'Content-Type: application/json' \
  -d '{"type":"send_message","account_id":"A_TEST","target_type":"user","target_id":"USER_ID","payload":{"message":"Hello"}}'
```

Update stage:

```bash
curl -s -X PATCH http://localhost:3324/phase1/customers/84901234567/stage \
  -H 'Content-Type: application/json' \
  -d '{"stage":"engaged","reason":"customer replied","operator":"SALE_A"}'
```

Check dashboard:

```bash
curl -s http://localhost:3324/phase1/dashboard
```

## Verification

Before committing:

```bash
bun run lint
bun run build
```

Do not run integration tests in `test/feat.ts` or `test/test.ts` unless real Zalo credentials are explicitly provided.
