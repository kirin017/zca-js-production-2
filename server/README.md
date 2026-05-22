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
- `PAYOS_CLIENT_ID`
- `PAYOS_API_KEY`
- `PAYOS_CHECKSUM_KEY`
- `PAYOS_PARTNER_CODE`
- `PAYOS_BASE_URL`
  - Mac dinh: `https://api-merchant.payos.vn`
- `PAYOS_PUBLIC_BASE_URL`
  - Neu set, server tu suy ra webhook/return/cancel URL cho payOS:
    - `{PAYOS_PUBLIC_BASE_URL}/payos/webhook`
    - `{PAYOS_PUBLIC_BASE_URL}/payos/return`
    - `{PAYOS_PUBLIC_BASE_URL}/payos/cancel`
- `PAYOS_RETURN_URL`
- `PAYOS_CANCEL_URL`
- `PAYOS_DEFAULT_TTL_MINUTES`
  - Mac dinh: `15`
- `PAYOS_QR_IMAGE_SIZE`
  - Mac dinh: `720`
- `RESEARCH_BOT_ENABLED`
  - Mac dinh: `true` neu da cau hinh Google Sheet/service account
- `RESEARCH_SHEET_ID`
  - ID cua Google Sheet dung lam research inbox
- `RESEARCH_SHEET_NAME`
  - Mac dinh: `Research Inbox`
- `GOOGLE_SERVICE_ACCOUNT_PATH` hoac `GOOGLE_SERVICE_ACCOUNT_JSON`
  - Service account co quyen edit Google Sheet
- `RESEARCH_COMMAND_PREFIXES`
  - Mac dinh: `/luu,/lưu,/save,/research`
- `RESEARCH_REPLY_ON_AUTO`
  - Mac dinh: `false`; auto-capture link nhung khong spam reply vao nhom
- `RESEARCH_REPLY_ON_COMMAND`
  - Mac dinh: `false`; bot luu im lang, khong nhan tin xac nhan vao Zalo

## Hanh vi

- Bot lang nghe tin nhan moi qua `api.listener`.
- Neu cau hinh research inbox, bot se luu cac URL trong tin nhan vao Google Sheet theo cot:
  `Created At`, `Account ID`, `Thread Type`, `Thread ID`, `Sender`, `Title`, `URL`, `Type`, `Department`, `Tags`, `Status`, `Priority`, `Summary`, `Source Text`.
- Co the luu thu cong bang `/luu <link va ghi chu>` hoac `/research <link va ghi chu>`. Tin nhan co link cung duoc auto-capture khi `RESEARCH_BOT_ENABLED=true`. Mac dinh bot chi luu vao Sheet va khong nhan tin xac nhan vao Zalo.
- Moi thread phai gui `start` de bat AI.
- Gui `stop` de tat AI va xoa memory cua thread do.
- Neu thread chua bat AI, bot se nhac cach dung mot lan.
- Do Zalo Web khong cho sua mot tin nhan da gui, "streaming" duoc mo phong bang nhieu tin nhan ngan gui lien tiep.
- Neu payOS duoc cau hinh, bot co them 2 cach lam viec voi thanh toan:
  - AI co the tu goi tool `create_payment_link` / `get_payment` de tao QR va kiem tra trang thai.
  - Ban co the nhan lenh truc tiep trong chat:
    - `/pay 50000 Tien coc`
    - `/paystatus 1746881234567`
- Khi payOS goi webhook ve `POST /payos/webhook`, server se cap nhat trang thai va gui thong bao vao dung thread Zalo neu don hang da map voi bot.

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

## payOS routes

- `GET /payos/config`
- `GET /payos/payments`
- `POST /payos/payments/:identifier/refresh`
- `POST /payos/payments/:identifier/cancel`
- `POST /payos/webhook/register`
- `POST /payos/webhook`

## MCP layout

- `mcp/dist/index.js`
  - Zalo MCP, ket noi theo tung account Zalo
- `mcp/src/payos.ts`
  - PayOS MCP rieng, dung chung toan server
  - server tu bootstrap bang `node --experimental-strip-types`
