# AGENTS.md

You are working on this repository as a senior product-minded coding agent.

## Agent skills

### Issue tracker

Issues and PRDs are tracked in GitHub Issues for `Tan-Long/zca-js`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default Matt Pocock skills triage labels. See `docs/agents/triage-labels.md`.

### Domain docs

Multi-context layout: `CONTEXT-MAP.md` at the repo root points to per-context domain docs. See `docs/agents/domain.md`.

## Commands

```bash
bun run build           # Full build (ESM then CJS). Must run lint-free before committing.
bun run build:esm       # tsc only -> dist/
bun run build:cjs       # Rollup only -> dist/cjs/ (requires ESM build first)
bun run lint            # ESLint check
bun run lint:fix        # ESLint auto-fix
bun run prettier        # Format all files
```

There is no automated test suite. Integration tests in `test/feat.ts` and `test/test.ts` require real Zalo
credentials; do not run them.

## App Startup Defaults

When the user says "khởi động app", "start app", "mở app", or asks to check the UI without specifying a sub-app,
default to the **main operations console**, not the standalone QR console.

Main app:

- Source: `server/src/index.ts`
- URL: `http://localhost:3324/ui`
- Start command from `server/`: `node --experimental-strip-types src/index.ts`
- Existing package command from `server/`: `npm run start`
- Expected startup log: `ZCA-JS server running at http://localhost:3324` and `UI: http://localhost:3324/ui`

Fast startup checklist:

1. First check whether port `3324` is already listening and whether `GET http://localhost:3324/ui` returns `200`.
2. If the main app is already running, do not restart it. Report the URL and active process/port.
3. If it is not running, start only the main server from `server/`, then poll `/`, `/ui`, and `/accounts`.
4. Open or verify `http://localhost:3324/ui` in the browser. Do not open QR login routes just to verify startup.
5. Do not wait for QR scan or trigger QR login unless the user explicitly asks to log in or refresh a QR session.

Important distinction:

- `server/src/ui.ts` is the main multi-account operations console at `/ui`.
- `ui/` is a standalone compact QR AI console served by `ui/server.ts`; use it only when the user explicitly asks for
  the standalone QR console or names the `ui/` folder.
- If the wording is ambiguous but the user says "app chính", "CRM", "dashboard", "console", or just "app", use the
  main app at `http://localhost:3324/ui`.
- Avoid starting `ui/server.ts` on port `3000` during ordinary app startup; it can trigger QR flows and slow down
  verification.

## Build Order

`bun run build` runs `build:clean -> build:esm -> build:cjs`. The CJS build reads from `dist/`, so ESM must
complete first. Do not run `build:cjs` alone.

## Zalo Growth Master Workbook

The source-group and target-group operating workbook is generated, not hand-maintained.

Primary output:

- Workbook: `outputs/zalo-growth-master-2026-06-07/zalo-growth-master.xlsx`
- CSV bundle: `outputs/zalo-growth-master-2026-06-07/*.csv`
- Generator: `scripts/build-zalo-growth-master.py`

Data meaning:

- Source groups to scan come from `outputs/zalo-source-groups-classified-2026-05-28.xlsx` and
  `outputs/scan-xlsx-groups-2026-06-05/*`.
- Target groups created by the user come from the Google Sheet export snapshot at
  `outputs/zalo-growth-master-2026-06-07/target-groups-google-sheet.xlsx`.
- The primary target list is the `Long lập` tab. Other target tabs are reference/template data unless the user
  explicitly says to switch the primary target source.

Automatic refresh rule for agents:

1. After any task that scans Zalo source groups, imports group members, updates scan results, sends invite messages,
   retries failed invite messages, or changes invite target/source mappings, regenerate the master workbook before
   reporting completion.
2. Run this from the repo root:

   ```bash
   python scripts/build-zalo-growth-master.py
   ```

3. Verify the command succeeds and check `outputs/zalo-growth-master-2026-06-07/summary.json` for refreshed counts.
4. In the final response, include the workbook path and the updated summary counts when relevant.

Operational rules:

- Do not edit `zalo-growth-master.xlsx` directly. Update the source data or generator, then rebuild.
- Treat the workbook as an export/report, not the source of truth.
- CDTET groups are internal/private groups. Do not include them in master outputs, invite mappings, or source queues.
- If the Google Sheet target list changed, refresh `target-groups-google-sheet.xlsx` from the Google Sheet before
  running the generator. If Google Drive access is unavailable, say that the target snapshot may be stale.
- Do not auto-send invites from `Invite_Queue`; it is a review queue. Sending still requires the explicit user request
  or an existing approved campaign workflow.
- If `invite_queue_pending_review` is `0`, do not force mappings. Explain that scanned members did not match current
  mapped source groups, or update the mapping/source data first when the user asks.
- Before any direct-message group-pull run, build a global recipient blacklist from every existing `send_message`
  action in `actionQueue`, across all accounts and all statuses (`queued`, `approved`, `running`, `success`,
  `skipped`, `failed`, `blocked`). Exclude those `target_id` values from the next pool even if the earlier send was
  skipped or failed. Do not reassign a UID from one sender account to another to hit KPI. If the API returns
  `duplicate_outreach_recipient`, skip that UID and continue with a fresh UID from the same sender account's own
  source pool. After each run, audit that `duplicate_success_uid_count` is `0` and `pending_duplicate_actions` is `0`.
- For KPI direct-message outreach, always run a preflight before sending: confirm active accounts, compute remaining
  daily `send_message` capacity per account, and cap the effective KPI at the configured daily limit instead of
  forcing extra sends. Select high-potential source groups only from groups owned or successfully scanned by the same
  sender account (`source_account` or successful `scan_group_member` history). Prioritize mapped BYT targets, high
  priority, low-risk trade/F&B/reseller/business groups, and sources with enough non-duplicated members. Enrich gender
  for selected source groups when needed, require a known `male`/`female` salutation, reject names or messages with
  mojibake, reject generic `anh/chị`, and validate target links before creating any action. After sending, report
  requested KPI versus effective KPI, successes/skips/failures by account, source groups used, duplicate-recipient
  audit, message Unicode/salutation audit, log path, workbook path, and refreshed summary counts.

## Generated API File

`src/apis.ts` is auto-generated by `scripts/buildAPI.js`, which scans `src/apis/*.ts` and runs as `prebuild`
before every build. Do not edit `src/apis.ts` by hand.

To add an API method:

1. Create `src/apis/<methodName>.ts` with a factory shaped like `(serviceURL, ctx, resolve) => async (params) => result`.
2. Follow the local `apiFactory` convention from `src/utils.ts`.
3. Export public types from `src/index.ts`.
4. Run `bun run build` so `prebuild` regenerates `src/apis.ts`.

Files ignored by the generator: `listen.ts`, `login.ts`, `loginQR.ts`, `custom.ts`, `help.ts`. These are wired
manually in the generated facade.

## Code Style

- Use 4-space indentation, 120-character width, and semicolons.
- Use `import type` for type-only imports; ESLint enforces `@typescript-eslint/consistent-type-imports`.
- Pre-commit hooks run `lint-staged`, which runs ESLint on staged `*.js` and `*.ts` files.
- Prefer small, safe, incremental changes.
- Preserve existing business logic unless the user explicitly asks to change it.
- Keep changes production-oriented, not cosmetic-only.

## Architecture

- `src/zalo.ts`: entrypoint. `Zalo.loginQR()` and `Zalo.login(cookie, imei)` return `API`.
- `src/context.ts`: session state, IMEI, cookies, keys, and server URLs.
- `src/apis.ts`: auto-generated facade class aggregating API methods.
- `src/utils.ts`: crypto helpers, `apiFactory`, request signing, and URL building.
- `src/models/`: domain interfaces such as `Message`, `UserMessage`, and `GroupMessage`.
- `src/Errors/`: `ZaloApiError` and login-specific errors. Throw these instead of generic `Error`.

## Frontend Skill System

When a user requests frontend redesign, frontend polish, UI improvement, visual QA, responsive fixes,
accessibility fixes, or production frontend readiness, read and apply the relevant skills in `.codex/skills`
before changing frontend files.

Required skill order for frontend work:

1. Read `.codex/skills/frontend-audit.md`.
2. Read `.codex/skills/design-system-builder.md`.
3. Read `.codex/skills/responsive-ui.md`.
4. Implement the frontend changes.
5. Read and apply `.codex/skills/visual-qa-playwright.md`.
6. Read and apply `.codex/skills/production-frontend.md`.
7. Create or update `docs/FRONTEND_FINAL_REPORT.md`.

For major frontend changes, create or update `docs/FRONTEND_AUDIT.md` before coding. Major frontend changes include
redesigns, multi-page UI changes, navigation/layout changes, design system changes, and changes that affect primary
user workflows.

For small frontend fixes, still inspect the existing UI structure before changing code and record the final validation
in `docs/FRONTEND_FINAL_REPORT.md`.

After frontend changes, run Playwright visual QA when Playwright or an equivalent browser automation tool is available.
If it is unavailable, record the reason in `docs/FRONTEND_FINAL_REPORT.md` and perform the best manual/static checks
possible.

Before completing frontend work, run lint, typecheck, and build when matching scripts exist. In this repository:

- Lint: `bun run lint`
- Typecheck: `bun run build:esm`
- Build: `bun run build`

Do not run credentialed integration tests unless the user explicitly provides credentials and asks for them.

## Completion

Before reporting completion, summarize changed files, validation commands, Playwright/browser coverage, and any known
limitations. For frontend work, this summary must also be captured in `docs/FRONTEND_FINAL_REPORT.md`.
