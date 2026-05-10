# Zalo AI Bot

`server/src/zalo-bot.ts` la entrypoint de chay mot Zalo bot nghe tin nhan, bat/tat theo tung cuoc tro chuyen bang lenh text, goi AI model, va co the su dung MCP tools.

## Cach chay

Tu thu muc `server/`:

```bash
npm run bot
```

Hoac:

```bash
node --experimental-strip-types src/zalo-bot.ts
```

## Bien moi truong

Bat buoc:

- `ZALO_COOKIE` hoac `ZALO_COOKIE_PATH`
- `ZALO_IMEI`
- `ZALO_USER_AGENT`
- `AI_MODEL`

Tuy chon:

- `AI_BASE_URL`
  - Mac dinh: `https://api.openai.com/v1`
- `AI_API_KEY`
- `AI_HEADERS_JSON`
  - JSON object de them headers cho AI provider tuong thich OpenAI Chat Completions
- `AI_SYSTEM_PROMPT`
- `BOT_START_COMMAND`
  - Mac dinh: `start`
- `BOT_STOP_COMMAND`
  - Mac dinh: `stop`
- `BOT_STREAM_MAX_CHARS`
  - Mac dinh: `320`
- `BOT_STREAM_DELAY_MS`
  - Mac dinh: `500`
- `BOT_MCP_ENABLED`
  - Mac dinh: `true`
- `BOT_MCP_COMMAND`
  - Mac dinh: `node`
- `BOT_MCP_ARGS_JSON`
  - Mac dinh: `["../mcp/dist/index.js"]` duoc resolve san trong script
- `BOT_MCP_ENV_JSON`
  - JSON object merge vao env cua MCP server
- `BOT_MCP_INCLUDE_MUTATIONS`
  - Mac dinh: `false`
  - Khi `false`, script se loc bo nhieu tool co kha nang ghi/xoa/gui

## Hanh vi

- Bot lang nghe tin nhan moi qua `api.listener`.
- Moi thread phai gui `start` de bat AI.
- Gui `stop` de tat AI va xoa memory cua thread do.
- Neu thread chua bat AI, bot se nhac cach dung mot lan.
- Do Zalo Web khong cho sua mot tin nhan da gui, "streaming" duoc mo phong bang nhieu tin nhan ngan gui lien tiep.

## Luu y

- Script nay dung OpenAI-compatible `POST /chat/completions`.
- De dung bundled MCP server, can build root package va `mcp/` truoc:

```bash
cd ..
bun run build
cd mcp
bun install
bun run build
cd ../server
```
