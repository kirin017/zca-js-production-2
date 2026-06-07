# Supabase Setup

This folder contains the database schema needed for the Vercel + Supabase deployment path.

Current status:

- `migrations/202606060001_initial_zca_production.sql` creates the first production tables.
- `migrations/202606070002_harden_rls_helpers_and_indexes.sql` hardens RLS helpers and adds FK indexes.
- payOS and OpenRouter are intentionally optional and are not required for this setup pass.
- The app still needs a separate long-running worker/container for QR login, Zalo listener, bot execution, and stateful Zalo API mutations.
- Supabase project `zca-js` was created in organization `kirin017's Org` (`ucyysfijfeyrzovvgtjo`).
- Project ref: `pmveigqwlzcelonlzsgg`.
- Region: `ap-southeast-1`.
- Supabase URL: `https://pmveigqwlzcelonlzsgg.supabase.co`.
- Remote migrations applied: `initial_zca_production`, `harden_rls_helpers_and_indexes`.
- Supabase Security Advisor reports no lints after the hardening migration.

Required project values:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL` for migrations and direct SQL tooling

Apply the migration with Supabase CLI after linking the project:

```bash
supabase link --project-ref <project-ref>
supabase db push
```
