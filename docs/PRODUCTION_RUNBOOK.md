# Production Runbook

Date: 2026-06-06

This runbook covers the current internal-production deployment path for the main operations console at `/ui`.

For the target Vercel + Supabase path, see `docs/VERCEL_SUPABASE_DEPLOYMENT.md`. That path is separate from the
Docker/internal runtime because QR login, Zalo listener, bot execution, and Zalo API mutations still need a
long-running worker/container.

## Current Production Boundary

- Run behind VPN, localhost-only port binding, or a private reverse proxy.
- Do not expose this service directly to the public Internet until dashboard/API authentication and encrypted credential
  storage are implemented.
- The server still runs with `node --experimental-strip-types src/index.ts`. This is acceptable for the current internal
  deployment path, but a future pass should compile the server to JavaScript before runtime.

## Required Files

- `server/.env.production` copied from `server/.env.production.example`.
- Persistent data volume mounted at `DATA_DIR`.
- Root package built with `bun run build` before starting the server.

## Local Production Start

```bash
bun run build
cd server
npm run start:prod
```

Expected startup log:

```text
ZCA-JS server running at http://localhost:3324
UI:      http://localhost:3324/ui
Swagger: http://localhost:3324/docs
```

## Docker Compose Start

```bash
copy server\.env.production.example server\.env.production
docker compose -f docker-compose.production.yml up --build -d
```

The compose file maps the app to `127.0.0.1:3324:3324` by default so it is not public unless a reverse proxy exposes it.
It reads `${ZCA_ENV_FILE}` when set, otherwise falls back to `server/.env.production.example` so `docker compose config`
can still validate before a real secret file exists.

## Health Checks

- Liveness: `GET /healthz`
- Readiness: `GET /readyz`

`/readyz` checks:

- `DATA_DIR` is writable.
- Main JSON stores are parseable if they exist.
- Audit log path is accessible if it exists.

## Staging Smoke Test

Skipped mode:

```bash
bun run scripts/check-staging-integrations.ts
```

Enabled mode:

```bash
$env:RUN_STAGING_INTEGRATION = "1"
$env:STAGING_BASE_URL = "http://127.0.0.1:3324"
bun run scripts/check-staging-integrations.ts
```

The staging script checks `/healthz`, `/readyz`, `/accounts`, `/phase1/dashboard`, and `/payos/config`.

## Data Backup

Back up the full `DATA_DIR` while the service is stopped or immediately after a snapshot:

```bash
docker compose -f docker-compose.production.yml stop zca-js
docker run --rm -v zca-js_zca_server_data:/data -v ${PWD}:/backup alpine tar czf /backup/zca-data-backup.tgz -C /data .
docker compose -f docker-compose.production.yml start zca-js
```

Local operational state is stored in SQLite under `DATA_DIR`:

- `store.sqlite` stores account/session snapshots, Phase 1 queues, group/member data, notifications, LLM config/usage
  documents, method status, tool datasets, and audit events.
- `messages.sqlite` stores synchronized message history and sync runs.

Legacy JSON files such as `store.json`, `method-status.json`, `llm-usage.json`, and `audit.log` are treated as one-time
migration sources when present. Runtime writes should go to SQLite, not those legacy files.

## Audit Log

Mutation requests are appended to the `audit_events` table in `store.sqlite`. The audit event stores metadata only:

- request id
- method
- path
- status
- duration
- account id when detectable
- timestamp

Request bodies are intentionally not logged because they may contain cookies, API keys, message content, or customer
data.

## Reverse Proxy Notes

Terminate HTTPS in Caddy/Nginx/Cloudflare Tunnel and proxy to `127.0.0.1:3324`.

Minimum reverse-proxy requirements:

- HTTPS only.
- Basic auth, VPN, or identity-aware proxy until native app auth is implemented.
- Request body limit appropriate for QR/image/upload flows.
- Preserve `X-Request-Id` when present.

## Rollback

1. Stop the new container/process.
2. Restore the previous image or git revision.
3. Restore `DATA_DIR` from backup if the new version modified data unexpectedly.
4. Start the previous version.
5. Verify `/readyz`, `/accounts`, and `/ui`.

## Remaining Hardening

- Native admin authentication and role-based access.
- Encryption at rest for Zalo cookies, IMEI, proxy URLs, and LLM keys.
- Optional Postgres/Supabase production datastore once local-only operation is no longer enough.
- Compiled server runtime without `--experimental-strip-types`.
- Public documentation routes disabled or auth-gated in production.

## Vercel And Supabase Status

Added on 2026-06-06:

- `api/index.js` adapts the bundled Hono app to a Vercel Function.
- `server/src/app.ts` contains the route definitions without starting a local server.
- `server/src/index.ts` remains the local/Docker process entrypoint.
- `bun run vercel:build-server` transpiles `server/src/app.ts` to ignored artifact `server/build/app.js`.
- `vercel.json` sets `ZCA_RUNTIME_MODE=serverless` and disables session restore.
- `supabase/migrations/202606060001_initial_zca_production.sql` contains the initial Postgres/RLS schema.
- `supabase/migrations/202606070002_harden_rls_helpers_and_indexes.sql` moves RLS helper functions into a private
  schema, removes public RPC exposure, splits broad policies by action, and adds FK indexes.
- payOS and OpenRouter keys are optional and not required for this setup pass.
- Vercel is linked locally to project `huy-nguyens-projects-c152ed35/zca-js`
  (`prj_jtYNbGt6G9JxQRo3UGtPyrFQYltO`).
- A private deployment repository is available at `https://github.com/kirin017/zca-js-production-2`; commit `8bb07a8`
  is pushed to `main`.
- Vercel Git connection still needs repository authorization for `kirin017/zca-js-production-2` in the Vercel GitHub
  integration.
- Supabase project `zca-js` is created in `ap-southeast-1` with ref `pmveigqwlzcelonlzsgg`.
- Remote migrations `initial_zca_production` and `harden_rls_helpers_and_indexes` are applied.
- Vercel production env has `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `ENCRYPTION_KEY`, and `WORKER_SHARED_SECRET`.
- `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` still need to be copied from the Supabase dashboard before enabling
  worker/database write paths.
- The public alias `https://zca-js.vercel.app` points to verified direct prebuilt deployment
  `dpl_F7yyrP7mAeTkcmhoRhrmVbPQaxma`. `/healthz`, `/readyz`, `/`, and `/ui` returned `200`; runtime logs showed no
  error or warning entries after verification.

The Vercel runtime intentionally blocks stateful QR/listener/bot/mutation routes until a separate ZCA worker is deployed
or those routes are rewritten to call a worker API/queue.
