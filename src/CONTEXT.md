# Core Zalo SDK Context

## Purpose

`src/` is the public `zca-js` SDK. It simulates Zalo Web browser behavior for personal accounts:
login, session context, encrypted/signed HTTP requests, API method wrappers, upload helpers, domain models,
and realtime WebSocket listener events.

This context is package code. It should stay reusable outside the local server/UI product.

## Owned Paths

- `src/zalo.ts` - public `Zalo` entrypoint, QR login, cookie login, credential parsing.
- `src/context.ts` - session state, Zalo service map, runtime options, upload callbacks.
- `src/utils.ts` - request helper, signing, AES encoding/decoding, response resolution, API factory, listener data decoding.
- `src/apis/*.ts` - individual API method factories.
- `src/apis/listen.ts` - WebSocket listener and event decoding.
- `src/models/*.ts` - public models and event wrappers.
- `src/Errors/*.ts` - SDK error types.
- `src/index.ts` - public exports.
- `src/apis.ts` - generated API facade; do not edit by hand.

## Domain Vocabulary

- **Credentials**: `{ cookie, imei, userAgent, language? }` used to authenticate an existing Zalo Web session.
- **Cookie jar**: `tough-cookie` jar built from browser cookie exports.
- **IMEI**: Zalo client identifier. QR login generates one if the caller does not provide it.
- **ContextBase**: Partially initialized SDK context before login is proven valid.
- **ContextSession**: Fully authenticated context with `secretKey`, `uid`, service map, settings, and cookie jar.
- **service map / zpwServiceMap**: Zalo endpoint groups returned by login; API methods select base URLs from it.
- **API facade**: The `API` class that exposes all generated API methods plus `listener`, `custom`, and `help`.
- **API method factory**: A `src/apis/<method>.ts` factory created with `apiFactory<T>()`.
- **ThreadType**: SDK enum where `User = 0` and `Group = 1`.
- **threadId**: User ID for DM or group ID for group conversations.
- **Listener**: WebSocket client that emits `message`, `reaction`, `undo`, `typing`, friend/group events, seen/delivered events, old messages/reactions, and upload completion.
- **selfListen**: Option controlling whether listener events from the logged-in account are emitted.
- **AttachmentSource**: Either a local file path or an in-memory buffer object with filename and metadata.
- **imageMetadataGetter**: Caller-provided function required for image/gif metadata after `sharp` was removed from the SDK.
- **ZaloApiError**: SDK-level error. Use it instead of generic `Error` for API failures.

## Key Flows

### Cookie Login

`Zalo.login(credentials)` creates a context, validates credentials, builds a cookie jar, calls login endpoints,
stores `secretKey`, `uid`, server settings, extra versions, and returns an `API` facade.

### QR Login

`Zalo.loginQR(options, callback)` generates a Zalo QR code, streams callback events, captures cookies, emits
`GotLoginInfo`, then reuses the cookie login path. QR callback events are part of the public API.

### API Method Execution

Generated `API` methods call factories from `src/apis/*.ts`. Factories receive:

- `api`: the facade, including `zpwServiceMap`.
- `ctx`: authenticated `ContextSession`.
- `utils`: scoped `makeURL`, `encodeAES`, `request`, `resolve`, and `logger` helpers.

Most methods build a Zalo URL from the service map, POST URL-encoded or multipart payloads, then call
`utils.resolve` / `resolveResponse`.

### Realtime Listener

`API.listener` opens a WebSocket using the authenticated cookie and user agent. It rotates/retries according to
server-provided socket settings, handles cipher keys and pings, decodes encrypted payloads, and wraps raw Zalo
payloads into model classes such as `UserMessage`, `GroupMessage`, `Reaction`, and `Undo`.

## Invariants

- Do not hand-edit `src/apis.ts`; run `bun run build` so `scripts/buildAPI.js` regenerates it.
- New API methods belong in `src/apis/<methodName>.ts` and should follow the local `apiFactory` pattern.
- Export public response/payload types from `src/index.ts`.
- Throw `ZaloApiError` or a specific SDK error type from `src/Errors/`.
- Preserve SDK independence. Do not import from `server/`, `ui/`, `mcp/`, or `scripts/` inside `src/`.
- Keep Node and Bun behavior in mind. `request()` has special proxy handling for Bun native fetch vs custom fetch/agent.
- Only require `imageMetadataGetter` for file types that need image/gif dimensions.
- Treat `ThreadType.User`/`ThreadType.Group` values as public wire-facing values.
- The SDK has no persistence layer. Credentials, sessions, logs, queues, and stores belong outside this context.

## Extension Rules

- Add a new Zalo method by creating a factory file, exporting types, and rebuilding.
- If a method uploads files, reuse `AttachmentSource`, `getImageMetaData`, `getGifMetaData`, `getMd5LargeFileObject`,
  and existing upload callback conventions.
- If a method decodes encrypted responses, use `resolveResponse` and the context secret key path rather than
  duplicating crypto logic.
- If listener event shapes change, update both raw model types and wrapper classes in `src/models/`.
