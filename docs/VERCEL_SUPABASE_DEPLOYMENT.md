# Vercel And Supabase Deployment

Date: 2026-06-06

This is the target public-production path. payOS and OpenRouter are optional in this pass and do not block setup.

## Boundary

- Vercel runs the Hono app through `api/index.js` in serverless mode. The Vercel build transpiles
  `server/src/app.ts` to `server/build/app.js` first, then the function imports that JS bundle.
- Supabase stores durable application data and operator auth state.
- A separate long-running ZCA worker/container is still required for QR login, Zalo listener WebSocket, bot execution,
  and stateful Zalo API mutations.

## Files Added

- `api/index.js` - Vercel Function adapter that routes requests into the bundled Hono app.
- `vercel.json` - Vercel build/runtime settings.
- `server/build/app.js` - generated during `bun run vercel:build-server`; ignored by Git.
- `server/.env.vercel.example` - required non-payOS/non-OpenRouter environment variables.
- `supabase/migrations/202606060001_initial_zca_production.sql` - initial database schema and RLS policies.
- `scripts/check-vercel-supabase-config.ts` - static readiness checks for this deployment path.

## Required Vercel Environment Variables

- `ZCA_RUNTIME_MODE=serverless`
- `ZCA_DISABLE_SESSION_RESTORE=1`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `ENCRYPTION_KEY`
- `WORKER_SHARED_SECRET`

Additional variables needed before enabling the worker/database write path:

- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL`
- `APP_BASE_URL`
- `WORKER_BASE_URL`

`OPENROUTER_API_KEY`, `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, and `PAYOS_MCP_SOURCE` remain optional until those features are enabled for production.

## Remote Status

- Vercel CLI is authenticated as `huyhuu0107-2126`.
- The local repo is linked to Vercel project `huy-nguyens-projects-c152ed35/zca-js`
  (`prj_jtYNbGt6G9JxQRo3UGtPyrFQYltO`).
- GitHub auto-connect to `Tan-Long/zca-js` failed due repository access, but local Vercel builds work.
- A private deployment repository was created at `https://github.com/kirin017/zca-js-production-2` to unblock Git-based
  deploy setup without changing the original upstream remote. Commit `a88143a` was pushed to `main`.
- `vercel git connect https://github.com/kirin017/zca-js-production-2.git --scope huy-nguyens-projects-c152ed35 --yes`
  still fails because the authenticated Vercel account does not have access to that private GitHub repository through
  the Vercel GitHub integration. Authorize the Vercel GitHub App for `kirin017/zca-js-production-2`, then rerun the
  same command or connect the repository from the Vercel dashboard.
- Supabase project `zca-js` was created in `kirin017's Org` (`ucyysfijfeyrzovvgtjo`), region `ap-southeast-1`.
- Supabase project ref: `pmveigqwlzcelonlzsgg`.
- Supabase URL: `https://pmveigqwlzcelonlzsgg.supabase.co`.
- Remote migrations applied: `initial_zca_production`, `harden_rls_helpers_and_indexes`.
- Supabase Security Advisor reports no lints after hardening.
- Vercel production env is set for `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `ENCRYPTION_KEY`, and
  `WORKER_SHARED_SECRET`.
- Vercel preview env could not be set because the Vercel project has no connected Git repository.
- `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` were not set because the available Supabase connector does not expose
  those secrets.
- Production alias `https://zca-js.vercel.app` currently points to the first prebuilt deployment. That deployment is
  `READY`, but runtime logs showed `sharp` native-module load errors because it was built locally on Windows.
- The source was fixed by lazy-loading `sharp` only when image metadata is actually needed. Local serverless smoke now
  passes, but subsequent Vercel deployments were left in `BLOCKED` state by Vercel and were not promoted to the
  production alias. The latest deployment status must be resolved in Vercel before considering the public URL live.

## Remote Setup Commands

After the target Supabase project is created or selected:

```bash
supabase link --project-ref <project-ref>
supabase db push
```

Then set Vercel env vars in the Vercel dashboard or CLI and deploy. Do not deploy production until the Supabase env
vars are real:

```bash
vercel env pull
vercel deploy --prod
```

## Current Serverless Guard

In `ZCA_RUNTIME_MODE=serverless`, the app blocks routes that still require process state:

- QR login and relogin.
- Zalo listener SSE.
- Zalo API mutation proxy calls.
- MCP connector lifecycle.
- Chat agent execution.
- Phase 1 and message mutations that still write through the stateful store path.

This is intentional. Those routes should be re-enabled only after they call a worker service or Supabase-backed queue.
