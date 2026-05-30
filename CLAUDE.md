# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Agent skills

### Issue tracker

Issues and PRDs are tracked in GitHub Issues for `Tan-Long/zca-js`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default Matt Pocock skills triage labels. See `docs/agents/triage-labels.md`.

### Domain docs

Multi-context layout: `CONTEXT-MAP.md` at the repo root points to per-context domain docs. See `docs/agents/domain.md`.

## Commands

```bash
bun run build          # Full build (ESM + CJS)
bun run build:esm      # TypeScript → ESM (tsc)
bun run build:cjs      # ESM → CJS (Rollup)
bun run lint           # ESLint check
bun run lint:fix       # ESLint auto-fix
bun run prettier       # Format code
```

**Running tests**: There is no automated test suite. Manual integration tests live in `test/feat.ts` and `test/test.ts` — run with `bun run test/feat.ts`. These require real Zalo credentials and are used for interactive API testing.

## Architecture

ZCA-JS is an unofficial Zalo Web API library that simulates browser interaction. It ships as both ESM (`dist/`) and CJS (`dist/cjs/`).

### Entry points and session flow

1. **`src/zalo.ts`** — `Zalo` class. Call `loginQR()` or `login(cookie, imei)` to authenticate. Both return an `API` instance.
2. **`src/context.ts`** — `ContextBase`/`ContextSession` hold all session state: IMEI, cookies, encryption keys, server settings, and WebSocket URL mappings. Created by `createContext()` inside the login flow.
3. **`src/apis.ts`** — `API` class. Aggregates every Zalo operation (~150 methods) as a flat facade. The constructor receives the resolved context.

### API method pattern

Each method in `src/apis/` exports a factory function `(serviceURL, ctx, resolve) => async (params) => result`. The `API` class in `src/apis.ts` wires them all together. When adding a new API:
- Create `src/apis/<methodName>.ts` following the factory signature.
- Import and bind it in `src/apis.ts`.
- Export its types from `src/index.ts`.

### Real-time events

`src/apis/listen.ts` — `Listener` class. Opens a WebSocket, decodes binary frames (pako decompression + custom encoding), and emits typed events: `message`, `reaction`, `typing`, `friend_request`, `group_join`, `undo`, etc. The `API` class exposes `listener` as a property.

### Encryption / request signing

`src/utils.ts` centralizes all crypto: AES parameter encryption, MD5 request signing, URL building with versioned endpoints, and cookie/header injection. Requests go through `appContext.request`, which is a `tough-cookie`-aware fetch wrapper set up during login.

### Models

`src/models/` contains ~24 TypeScript interfaces for domain entities (`Message`, `UserMessage`, `GroupMessage`, `FriendEvent`, `GroupEvent`, `Reaction`, `Reminder`, etc.). These are the shapes returned by the listener and API responses.

### Error types

`src/Errors/` defines `ZaloApiError` and login-specific errors (`ZaloApiLoginQRAborted`, `ZaloApiLoginQRDeclined`). Throw these from API methods instead of generic errors.

## Code style

- 4-space indentation, 120-char line width, semicolons (enforced by `.prettierrc` + ESLint).
- TypeScript strict mode; target ES2017, NodeNext module resolution.
- Husky + lint-staged run lint/format on pre-commit.
