# AGENTS.md

## Commands

```bash
bun run build           # Full build (ESM then CJS). Must run lint-free before committing.
bun run build:esm       # tsc only → dist/
bun run build:cjs       # Rollup only → dist/cjs/  (requires ESM build first)
bun run lint            # ESLint check
bun run lint:fix        # ESLint auto-fix
bun run prettier        # Format all files
```

There is no automated test suite. Integration tests in `test/feat.ts`/`test/test.ts` require real Zalo credentials — do not run them.

## Build order matters

`bun run build` runs `build:clean → build:esm → build:cjs`. The CJS build (`rollup`) reads from `dist/`, so ESM must complete first. Do not run `build:cjs` alone.

## `src/apis.ts` is auto-generated

`scripts/buildAPI.js` scans `src/apis/*.ts` and regenerates `src/apis.ts`. It runs as `prebuild` before every build. **Do not edit `src/apis.ts` by hand.** To add a new API method:

1. Create `src/apis/<methodName>.ts` with a factory: `(serviceURL, ctx, resolve) => async (params) => result`. The convention is `apiFactory` from `../utils.js`.
2. Export its types from `src/index.ts`.
3. Run `bun run build` — `prebuild` regenerates `src/apis.ts` automatically.

Files ignored by the generator: `listen.ts`, `login.ts`, `loginQR.ts`, `custom.ts`, `help.ts`. These are wired manually in the generated file.

## Code style

- 4-space indent, 120-char width, semicolons (`.prettierrc`).
- ESLint enforces `@typescript-eslint/consistent-type-imports: error` — use `import type` for type-only imports.
- Pre-commit hook runs `lint-staged` (ESLint on staged `*.{js,ts}`).

## Architecture quick reference

- `src/zalo.ts` → entry: `Zalo.loginQR()` / `Zalo.login(cookie, imei)` → returns `API`
- `src/context.ts` → session state (IMEI, cookies, keys, server URLs)
- `src/apis.ts` → auto-generated facade class aggregating ~150 API methods
- `src/utils.ts` → crypto helpers, `apiFactory`, request signing, URL building
- `src/models/` → domain interfaces (`Message`, `UserMessage`, `GroupMessage`, etc.)
- `src/Errors/` → `ZaloApiError`, login-specific errors — always throw these, not generic `Error`

## Verification before committing

Run `bun run lint` and `bun run build` to catch issues. No typecheck-only script exists; `build:esm` is the typecheck.