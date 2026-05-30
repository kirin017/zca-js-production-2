# GitHub Research - Tan-Long

Ngày nghiên cứu: 2026-05-16  
Phạm vi: khảo sát các repo GitHub của `Tan-Long` liên quan Zalo MCP, bot Zalo, PayOS MCP và website bán hàng.  
Trạng thái: chưa sửa code, chưa chạy build/test local; chỉ đọc repo, README, package, schema và một số module lõi.

Cập nhật từ người dùng: website đã nối PayOS thật ở một branch riêng, nhưng branch đó chưa tạo PR và chưa merge. Các nhận định bên dưới về checkout placeholder áp dụng cho branch/ref đã khảo sát, không phủ nhận phần việc đã làm ở branch riêng.

## 1. Kết Luận Nhanh

Bạn đã có nhiều mảnh ghép quan trọng cho hệ thống Community Commerce OS:

- `Tan-Long/Zalo-CDTET`: CRM Zalo nhiều tài khoản, backend/frontend, chat real-time, contact, order, webhook, AI bridge, growth tools.
- `Tan-Long/zca-js`: lớp Zalo adapter/API unofficial, có REST server, MCP server, Zalo bot, PayOS integration bằng TypeScript.
- `Tan-Long/payos-mcp`: PayOS Python SDK/MCP riêng, có payment link, QR, webhook, state local.
- `Tan-Long/Data-chatbot`: website bán hàng wellness commerce, có storefront Next.js, backend FastAPI, catalog, customer, order, admin, quiz recommendation, AI handoff.
- `Tan-Long/suja-clone` và `Tan-Long/innocent-clone`: repo nghiên cứu/clone brand healthy, hữu ích làm tham chiếu UI/content/brand, không nên xem là core product.

Vấn đề hiện tại không phải là thiếu code. Vấn đề là các repo đang đi theo nhiều hướng riêng:

- Website bán hàng trên branch/ref đã khảo sát chưa thể hiện PayOS thật; theo người dùng, phần PayOS thật đã có ở branch riêng nhưng chưa PR/merge.
- Zalo CRM có order/contact nhưng chưa có campaign/leader/community attribution đúng với MVP Bếp Yêu Thương.
- PayOS đang có ít nhất hai implementation: Python MCP riêng và TypeScript PayOS trong `zca-js`.
- Zalo automation mạnh nhưng rủi ro cao vì dùng unofficial personal-account API, cần guardrail/rate limit rõ.
- Chưa có một data contract chung cho customer, order, campaign, leader, payment, Zalo thread.

Khuyến nghị: lấy `Data-chatbot` làm storefront/order/customer foundation, lấy `Zalo-CDTET` làm CRM/inbox/Zalo operation, chọn một PayOS service canonical, còn `zca-js` đóng vai trò adapter/bot layer.

## 2. Repo Inventory Liên Quan

| Repo | Vai trò hiện tại | Độ liên quan MVP | Ghi chú |
|---|---|---:|---|
| `Tan-Long/Data-chatbot` | Website bán hàng wellness commerce + admin + API | Rất cao | Nên là nền storefront/commerce |
| `Tan-Long/Zalo-CDTET` | ZaloCRM nhiều tài khoản, contact, chat, order, AI bridge | Rất cao | Nên là nền Zalo CRM/inbox |
| `Tan-Long/zca-js` | Unofficial Zalo API, REST proxy, MCP, bot, PayOS TS | Rất cao | Nên là adapter/tooling layer |
| `Tan-Long/payos-mcp` | PayOS SDK/MCP Python | Cao | Nên quyết định có dùng làm payment service chuẩn không |
| `Tan-Long/suja-clone` | Clone/reference Suja Organic | Trung bình | Hữu ích cho UI/content, không phải core |
| `Tan-Long/innocent-clone` | Clone/reference Innocent Drinks | Trung bình | Hữu ích cho brand inspiration |
| `Tan-Long/tpcg_web` | Dashboard đầu tư static HTML | Thấp | Không liên quan trực tiếp community commerce |

## 3. Phân Tích Từng Mảnh Ghép

### 3.1. `Data-chatbot` - Website Bán Hàng Wellness Commerce

Repo: https://github.com/Tan-Long/Data-chatbot

Theo README và docs, repo này đã được nâng cấp thành commerce foundation:

- `apps/web`: Next.js storefront và admin shell.
- `apps/api`: FastAPI cho catalog, order, customer, quiz và AI handoff.
- Có public pages: home, category, product detail, membership, quiz, blog, cart, checkout.
- Có admin `/admin`.
- Backend có DB persistence, seed data, JWT auth, CRUD cho categories/products/customers/orders.
- AI advisor ở mức embedded MVP: quiz recommendation + handoff payload.

Stack:

- Frontend: Next.js 15, React 19, TypeScript.
- Backend: FastAPI, SQLAlchemy, PostgreSQL/SQLite, JWT.

Data model hiện có:

- `Category`
- `Product`
- `Article`
- `Customer`
- `CustomerTag`
- `Order`
- `OrderItem`
- `MembershipEnrollment`
- `QuizSubmission`
- `ChatSession`
- `AdminUser`

Điểm mạnh:

- Gần nhất với nhu cầu website bán hàng thật.
- Có product, customer, order, membership, quiz, handoff.
- Có admin CRUD và dashboard.
- Có docs tự đánh giá: build web pass, API tests pass `5/5`.
- Phù hợp làm nền cho Bếp Yêu Thương/healthy line.

Khoảng trống:

- Checkout online trên branch/ref đã khảo sát trả về placeholder `https://payments.local/checkout/{order_code}`. Theo cập nhật từ người dùng, PayOS thật đã được nối ở một branch riêng nhưng chưa PR/merge.
- Chưa thấy field campaign/leader/referral/source attribution đủ sâu cho mô hình QR -> group -> mua -> challenge.
- Chưa thấy integration ZaloCRM/Zalo bot.
- Chưa có payment webhook thật cập nhật order status.
- Chưa production-ready ở các phần đã được chính docs ghi rõ: Alembic migrations, refresh token, role-based auth chi tiết, payment gateway thật, shipping integration, upload media, cart state thật, frontend checkout nối API thật.

Đánh giá: đây nên là repo nền cho **customer-facing commerce**.

### 3.2. `Zalo-CDTET` - ZaloCRM / Zalo Operation Hub

Repo: https://github.com/Tan-Long/Zalo-CDTET

README mô tả đây là hệ thống quản lý nhiều tài khoản Zalo cá nhân trên một giao diện web:

- Đăng nhập QR, tự reconnect, lưu session.
- Chat real-time: text, ảnh, file, sticker, nhóm.
- CRM pipeline: mới -> đã liên hệ -> quan tâm -> chuyển đổi -> mất.
- Lịch hẹn, dashboard, báo cáo Excel.
- Phân quyền owner/admin/member.
- Public REST API và webhook.
- Chống block Zalo: giới hạn 200 tin/ngày, phát hiện gửi quá nhanh.
- Notification: tin chưa trả lời, lịch hẹn, Zalo mất kết nối.

Stack:

- Backend: Node.js 20, Fastify 5, Prisma 7, PostgreSQL, Socket.IO, BullMQ/Redis.
- Frontend: Vue 3, Vuetify, Pinia, Chart.js.
- Zalo: `zca-js`.
- Deploy: Docker Compose.

Schema hiện có các nhóm quan trọng:

- Organization, Team, User.
- ZaloAccount, ZaloAccountAccess.
- Contact, Conversation, Message.
- Appointment.
- ActivityLog, DailyMessageStat, AppSetting.
- Order.
- GroupScanTask.
- FriendRequest.
- CampaignMessage.
- ProductCatalog.
- QuickTemplate.
- AiBridgeConfig.

Các module backend đã register:

- Auth, user, team, org.
- Zalo routes, sync, socket, health check.
- Chat, contacts, appointments.
- Dashboard, reports.
- Public API, webhook settings.
- Orders.
- Growth routes.
- Auto reply, labels, engagement.
- Catalog, quick messages.
- AI bridge campaign routes.
- Group scan worker, friend request worker.

Điểm mạnh:

- Đây là mảnh mạnh nhất cho Zalo CRM, multi-account, chat, growth và AI bridge.
- Đã có public API cho contacts/conversations/appointments/message send.
- Đã có GoClaw bridge: incoming message -> AI -> typing -> send reply -> update label/pipeline/reminder/catalog.
- Có dữ liệu Zalo account/conversation/message đủ tốt để làm inbox và sales assistant.
- Có nền organization/multi-user/multi-account, hữu ích nếu sau này bán cho doanh nghiệp khác.

Khoảng trống:

- `Order` trong ZaloCRM còn đơn giản: `contactId`, `totalAmount`, `status`, `notes`; chưa có order items, campaign, leader, PayOS payment id, shipping, voucher.
- Chưa thấy schema riêng cho `Campaign`, `Leader`, `Referral`, `Challenge`, `Membership`.
- AI bridge đang có khả năng tự reply và update pipeline; với sản phẩm healthy, cần policy guardrail trước khi bật tự động rộng.
- Repo dựa vào unofficial Zalo personal API nên cần kiểm soát rủi ro lock account, rate limit, nội dung gửi, consent.

Đánh giá: đây nên là repo nền cho **Zalo CRM/inbox/operation**, không nên ép nó thành website bán hàng.

### 3.3. `zca-js` - Zalo Adapter, REST Proxy, MCP, Bot

Repo: https://github.com/Tan-Long/zca-js

Đây là fork/implementation của unofficial Zalo Web API. README cảnh báo rõ: dùng API này có thể khiến tài khoản bị khóa/banned; dùng tự chịu rủi ro.

Các phần quan trọng:

- Thư viện `zca-js` core.
- `server/`: Hono REST API wrapper cho Zalo methods.
- `mcp/`: MCP server cho Zalo tools.
- `server/src/zalo-bot.ts`: bot lắng nghe tin nhắn, bật/tắt theo thread bằng `start`/`stop`, gọi AI model, dùng MCP tools.
- `server/src/bot.ts`: bot runtime nâng cao hơn, có memory, logs, PayOS QR attachment, relevant friends/groups.
- `server/src/payos.ts`: PayOS TypeScript integration.
- `mcp/src/payos.ts`: PayOS MCP tools dùng chung service TS.

Zalo MCP có tool coverage rộng:

- Account.
- Friends.
- Groups.
- Messages.
- Catalog.
- Auto reply.
- Quick messages.
- Labels.
- Notes/reminders.
- Poll/board.

PayOS trong `zca-js` có:

- Tạo payment link.
- Lưu managed payments.
- Refresh/cancel payment.
- Register webhook.
- Map payment với `account_id`, `thread_id`, `thread_type`, `customer_id`, `customer_name`.
- Webhook có thể cập nhật và gửi thông báo về đúng thread Zalo.

Điểm mạnh:

- Đây là adapter quyền lực nhất cho automation.
- Có bot AI + MCP + PayOS trong cùng ngữ cảnh Zalo thread.
- Dễ dùng để prototype agent làm việc trực tiếp qua Zalo.

Khoảng trống/rủi ro:

- Dựa trên API không chính thức.
- MCP có nhiều tool mutating, cần mặc định khóa tool ghi/xóa/gửi khi dùng với AI.
- Cần logging/audit chặt: bot đã gửi gì, do ai/agent nào kích hoạt, với input nào.
- Cần chuẩn hóa cách handoff với ZaloCRM và website order.

Đánh giá: đây nên là **adapter/tooling layer**, không nên là source of truth nghiệp vụ.

### 3.4. `payos-mcp` - PayOS Python SDK/MCP

Repo: https://github.com/Tan-Long/payos-mcp

Repo này là PayOS Python SDK có thêm MCP server/payment manager.

Các năng lực chính:

- Tạo PayOS payment link với TTL.
- Lưu QR/checkout metadata vào local state.
- Expose MCP tools qua HTTP `/mcp`.
- Nhận PayOS webhook tại `/webhooks/payos`.
- Sync local payment records với trạng thái PayOS.
- Render QR PNG ở `/qr-image?data=...`.

MCP tools:

- `create_payment_link`
- `get_payment`
- `cancel_payment`
- `list_managed_payments`
- `refresh_payment`
- `prune_expired_payments`
- `resolve_checkout_url`
- `register_webhook_url`
- `get_service_config`

Điểm mạnh:

- Payment manager tương đối rõ, tách biệt, dễ deploy như một service riêng.
- Có webhook-backed state, phù hợp làm nguồn tin cậy cho payment lifecycle.
- Python SDK có type/Pydantic, async/sync clients, examples.

Khoảng trống:

- State hiện là `.payos_mcp_state.json`, chưa phải database production.
- Chưa thấy integration với `Data-chatbot` orders.
- Trùng chức năng với PayOS TypeScript trong `zca-js`.

Đánh giá: tốt để làm **payment MCP/service prototype**, nhưng cần chọn đây hay PayOS TS trong `zca-js` là implementation chuẩn để tránh phân mảnh.

### 3.5. `suja-clone` và `innocent-clone` - Brand/UI Research

Repos:

- https://github.com/Tan-Long/suja-clone
- https://github.com/Tan-Long/innocent-clone

Hai repo này là website clone/research dựa trên AI Website Cloner Template.

`suja-clone` có thêm tài liệu `SUJA_IMPLEMENTATION_STATUS.md`:

- Clone public routes của `sujaorganic.com`.
- Next 16 catch-all mirror app.
- Khoảng 645 mirrored routes, gần 1994 local asset files, khoảng 1.0GB asset.
- Cart, checkout, account/login, Shop Pay bị loại trừ có chủ ý.
- Dùng để nghiên cứu route, content, UI, behavior, visual references.

Vai trò nên dùng:

- Tham khảo layout healthy brand.
- Tham khảo cách trình bày product, category, blog, trust, subscription.
- Không nên dùng làm code nền cho hệ thống bán hàng thật vì bản chất là mirror/clone, không phải domain app.

## 4. Kiến Trúc Tích Hợp Đề Xuất

### 4.1. Vai trò từng hệ

```text
Website / Storefront
  Data-chatbot
  - product catalog
  - product detail / quiz / membership / checkout
  - customer + order source of truth ban đầu

Payment
  PayOS canonical service
  - tạo QR/payment link
  - webhook cập nhật payment
  - map payment với order/customer/source

Zalo CRM / Inbox / Sales Ops
  Zalo-CDTET
  - multi-account Zalo
  - contact/conversation/message
  - follow-up
  - sales pipeline
  - campaign messaging

Zalo Adapter / Bot / MCP
  zca-js
  - unofficial Zalo API
  - MCP tools
  - bot runtime
  - low-level Zalo actions

AI / Automation Layer
  n8n / GoClaw / custom agent
  - gợi ý reply
  - tóm tắt lead/ticket
  - phân loại intent
  - tạo task
```

### 4.2. Data contract tối thiểu cần thống nhất

Để các repo nói chuyện được với nhau, cần thống nhất các ID và field sau:

- `customer_id`: ID khách hàng canonical.
- `phone`: khóa ghép dữ liệu quan trọng nhất ở Việt Nam.
- `zalo_uid`: ID Zalo nếu có.
- `zalo_thread_id`: hội thoại DM/group.
- `campaign_id`: event/game/QR/group/challenge.
- `leader_id`: leader/KOC/referral owner.
- `order_id` / `order_code`: mã đơn canonical.
- `payment_id` / `payment_link_id` / `payos_order_code`: map PayOS.
- `source_channel`: website, Zalo group, direct chat, event, KOC, leader.
- `customer_stage`: new, sampled, joined_group, first_buyer, challenge, member, repeat_buyer, leader_candidate.

## 5. Gaps So Với PRD MVP Bếp Yêu Thương

So với PRD MVP đã viết, code hiện tại còn thiếu các phần sau:

### Campaign/community attribution

Chưa có schema đầy đủ cho:

- Campaign/event.
- QR source.
- Office/community.
- Leader/referral.
- Game/activation.
- Challenge.
- Membership journey.

### Payment-order integration

Chưa có flow chuẩn:

1. Website tạo order draft/pending.
2. PayOS tạo payment link.
3. User thanh toán.
4. Webhook xác nhận.
5. Order đổi sang paid/confirmed.
6. Zalo CRM/CSKH nhận notification.

### Product/claim guardrail

Chưa thấy cơ chế kỹ thuật để phân biệt:

- Claim được phép nói.
- Claim phải tránh.
- Câu hỏi sức khỏe cần handoff.
- Bot chỉ dùng approved knowledge base.

### Shared reporting

Hiện mỗi repo có dashboard riêng hoặc foundation riêng. MVP cần báo cáo chung:

- Data/event.
- QR scan.
- Group join.
- First order.
- Paid order.
- Challenge conversion.
- Repeat purchase.
- Revenue/profit/event.

### Production readiness

Các phần cần làm trước khi scale:

- Migration chính thức.
- Secret management.
- Payment webhook signature verification end-to-end.
- Audit log cho bot/agent actions.
- Backup/restore DB.
- Error monitoring.
- Rate limit theo account/thread/campaign.

## 6. Quyết Định Kỹ Thuật Cần Chốt

### 6.1. Chọn PayOS implementation canonical

Có hai hướng:

- Dùng `payos-mcp` Python làm payment service riêng.
- Dùng PayOS TypeScript trong `zca-js` để tiện map Zalo thread và bot.

Khuyến nghị: nếu trọng tâm là website commerce, chọn **PayOS service độc lập** rồi expose API/MCP cho cả website và Zalo. Nếu trọng tâm là chốt đơn trong chat Zalo trước, có thể tạm dùng PayOS TS trong `zca-js`, nhưng về sau vẫn nên tách payment khỏi bot.

### 6.2. Chọn source of truth cho order/customer

Khuyến nghị:

- `Data-chatbot` giữ `Customer`, `Product`, `Order`, `OrderItem`, `Membership`.
- `Zalo-CDTET` giữ `ZaloAccount`, `Conversation`, `Message`, `Zalo contact enrichment`, `follow-up task`.
- Hai bên sync qua API/event, không duplicate toàn bộ domain.

### 6.3. Chọn nơi chạy AI sales assistant

Giai đoạn đầu:

- AI gợi ý reply trong ZaloCRM, người duyệt gửi.
- Bot tự động chỉ trả lời FAQ low-risk.
- Với health/sensitive question: tạo handoff/ticket.

Không nên bật mode AI tự reply toàn bộ ngay, dù code đã có khả năng.

## 7. Roadmap Tích Hợp Đề Xuất

### Phase 0 - Audit runnable state

Mục tiêu: biết repo nào chạy được, test nào pass, env nào thiếu.

Việc cần làm:

- Clone local các repo trọng tâm: `Data-chatbot`, `Zalo-CDTET`, `payos-mcp`, `zca-js`.
- Chạy build/test theo README.
- Lập `.env.example` thật cho từng repo.
- Ghi lại port, service dependency, DB, Redis, Docker.

Output:

- `docs/integration-readiness.md`
- `docs/dev-environment.md`

### Phase 1 - Review và merge website checkout PayOS

Mục tiêu: đưa phần PayOS thật đã làm ở branch riêng vào dòng code chính một cách kiểm soát.

Việc cần làm:

- Xác định branch đã nối PayOS thật.
- Review flow checkout -> PayOS -> webhook -> order status.
- Tạo PR, chạy build/test, rà env/secrets.
- Merge sau khi xác nhận không phá checkout hiện có.
- Thêm field payment vào order: `payment_provider`, `payment_status`, `payment_link_id`, `payment_checkout_url`, `paid_at`.
- Đảm bảo webhook endpoint nhận PayOS và verify signature.
- Sau webhook, cập nhật order status.

Output:

- Website có checkout online thật.
- Admin nhìn được order pending/paid.

### Phase 2 - Campaign/leader attribution

Mục tiêu: đo được quà/game/QR/leader tạo ra bao nhiêu đơn và doanh thu.

Việc cần làm:

- Thêm model `Campaign`, `Leader`, `ReferralCode` vào commerce side.
- Thêm query params: `?campaign=...&leader=...&source=...`.
- Form/quiz/checkout lưu attribution.
- Dashboard event conversion.

Output:

- Đo được data/event, order/event, revenue/event.

### Phase 3 - Sync website order/customer sang ZaloCRM

Mục tiêu: sale/CSKH follow-up trong Zalo từ data website.

Việc cần làm:

- Dùng public API `Zalo-CDTET` để tạo/update contact từ website.
- Map phone -> contact.
- Nếu có Zalo UID/thread thì gắn vào contact.
- Tạo follow-up task sau order/quiz/payment.

Output:

- ZaloCRM trở thành inbox + follow-up hub.

### Phase 4 - AI sales assistant có kiểm soát

Mục tiêu: giảm tải CSKH nhưng không rủi ro claim sức khỏe.

Việc cần làm:

- Chuẩn hóa knowledge base sản phẩm.
- Thêm `allowed_claims` và `avoid_claims` vào product.
- AI reply suggestion trong ZaloCRM.
- Auto reply chỉ với FAQ low-risk.
- Handoff nếu câu hỏi sức khỏe/khó chịu/khiếu nại.

Output:

- Bot/sale assistant dùng được mà vẫn kiểm soát rủi ro.

### Phase 5 - Unified dashboard

Mục tiêu: founder nhìn được toàn bộ funnel.

Dashboard cần có:

- Campaign -> data -> group -> order -> paid -> repeat.
- Revenue/profit theo campaign/leader/product.
- Payment pending/paid/cancelled.
- Zalo response SLA.
- Follow-up task overdue.

## 8. Backlog Ưu Tiên Gần

### P0

- Chốt repo source of truth cho website/order/customer.
- Chốt PayOS implementation canonical.
- Viết data contract customer/order/payment/campaign/leader.
- Review/PR/merge branch đã nối PayOS vào checkout website.
- Thêm payment webhook và cập nhật order status.

### P1

- Thêm campaign/leader/referral fields.
- Sync customer/order sang ZaloCRM.
- Tạo follow-up tasks từ order/payment/quiz.
- Tạo dashboard conversion cơ bản.

### P2

- AI reply suggestion trong ZaloCRM.
- Approved product knowledge base.
- Claim guardrail.
- Zalo bot low-risk FAQ.
- Report leader/referral.

### P3

- Agent campaign.
- Auto membership/challenge flow.
- Inventory/production planning.
- SaaS/multi-tenant packaging.

## 9. Rủi Ro Kỹ Thuật Và Vận Hành

### Unofficial Zalo API

Rủi ro: lock account, listener bị ngắt, API thay đổi, gửi quá nhiều bị đánh dấu spam.  
Kiểm soát: rate limit, delay tự nhiên, opt-in/consent, log đầy đủ, không phụ thuộc 100% vào auto-send, dùng nhiều account có phân quyền.

### Bot tự reply sai

Rủi ro: nói quá claim sức khỏe, tư vấn sai, làm mất niềm tin.  
Kiểm soát: suggestion-first, approved KB, health handoff, không auto với claim/complaint.

### Payment state phân mảnh

Rủi ro: website báo chưa trả, PayOS báo đã trả, Zalo báo khác.  
Kiểm soát: PayOS webhook là nguồn xác nhận payment, order status cập nhật một chiều từ payment service, có reconciliation job.

### Data duplicate

Rủi ro: cùng số điện thoại thành nhiều customer/contact ở nhiều repo.  
Kiểm soát: phone normalization, canonical customer ID, sync log, merge rule.

### Custom quá sớm

Rủi ro: vừa làm website, vừa làm ZaloCRM, vừa làm bot, vừa làm SaaS khiến scope loãng.  
Kiểm soát: MVP chỉ tập trung payment + attribution + follow-up.

## 10. Tài Liệu Nên Tạo Tiếp

- `docs/integration-architecture.md`: kiến trúc nối Data-chatbot, Zalo-CDTET, PayOS, zca-js.
- `docs/data-contract.md`: field chuẩn customer/order/payment/campaign/leader.
- `docs/payment-flow-payos.md`: checkout -> PayOS -> webhook -> order -> Zalo notification.
- `docs/zalo-automation-policy.md`: bot được làm gì, không được làm gì.
- `docs/mvp-integration-backlog.md`: backlog P0/P1/P2 thành task triển khai.

## 11. Nguồn Đã Đọc

- `Tan-Long/Data-chatbot`: `README.md`, `docs/Da_trien_khai.md`, `docs/He_thong_AI_chatbot_do_uong_healthy.md`, `apps/api/app/models.py`, `apps/api/app/main.py`, `apps/web/package.json`, `apps/api/pyproject.toml`.
- `Tan-Long/Zalo-CDTET`: `README.md`, `ZALOCRM-PLAN.md`, `backend/package.json`, `frontend/package.json`, `backend/prisma/schema.prisma`, `backend/src/app.ts`, `backend/src/modules/api/public-api-routes.ts`, `backend/src/modules/zalo/goclaw-bridge.ts`, `backend/src/modules/orders/order-routes.ts`.
- `Tan-Long/zca-js`: `README.md`, `package.json`, `server/README.md`, `server/package.json`, `server/src/index.ts`, `server/src/zalo-bot.ts`, `server/src/bot.ts`, `server/src/payos.ts`, `mcp/src/index.ts`, `mcp/src/payos.ts`.
- `Tan-Long/payos-mcp`: `README.md`, `pyproject.toml`, `examples/PAYOS_MCP.md`, `src/payos/mcp/server.py`, `src/payos/mcp/service.py`.
- `Tan-Long/suja-clone`: `README.md`, `package.json`, `docs/research/SUJA_IMPLEMENTATION_STATUS.md`.
- `Tan-Long/innocent-clone`: `README.md`, `package.json`.
- `Tan-Long/tpcg_web`: `index.html`.
