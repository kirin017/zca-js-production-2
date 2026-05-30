# Tổng Thể Công Trình - Community Commerce OS

Ngày soạn: 2026-05-16  
Phiên bản: v0.1  
Trạng thái: master document tổng hợp từ các docs chiến lược, PRD MVP và khảo sát GitHub `Tan-Long`.

## 1. Tóm Tắt Điều Hành

Công trình này hướng tới xây dựng một hệ thống vận hành kinh doanh tự động hóa/bán tự động hóa cho mô hình bán hàng cộng đồng, bắt đầu từ doanh nghiệp/startup nội bộ của người dùng, ưu tiên use case **Bếp Yêu Thương / healthy community commerce**.

Tầm nhìn ngắn hạn:

- Bán được sản phẩm healthy qua website, Zalo, group, event, leader/KOC/affiliate.
- Gom dữ liệu khách hàng, đơn hàng, thanh toán, chiến dịch, tương tác Zalo vào một hệ thống đo được.
- Tự động hóa việc lặp lại nhưng giữ người duyệt ở các điểm rủi ro: claim sức khỏe, hoàn tiền, ưu đãi lớn, khiếu nại, bot tự trả lời.
- Chứng minh funnel: quà/game offline -> data -> group Zalo -> mua lần đầu -> challenge -> membership -> referral/leader.

Tầm nhìn dài hạn:

- Đóng gói thành giải pháp cho SME khác: SaaS, hybrid SaaS + setup service, hoặc done-with-you/done-for-you automation agency.
- Mở rộng từ healthy/F&B wellness sang các ngành có cộng đồng khách hàng, bán hàng lặp lại và cần CSKH/marketing automation.

Định vị công trình:

> **Community Commerce OS** - hệ điều hành bán hàng cộng đồng cho SME, kết hợp website commerce, Zalo CRM, PayOS payment, AI sales assistant, campaign attribution và dashboard vận hành.

## 2. Hiện Trạng Đã Có

### 2.1. Business context

Đã xác định use case đầu tiên:

- Bếp Yêu Thương / healthy line.
- Sản phẩm: detox, ginger shot, sữa hạt, smoothie, yến mạch ủ, đồ ăn healthy.
- Kênh chính: Zalo cá nhân/group, website, offline activation, leader văn phòng, KOC nhỏ, affiliate/referral, Facebook/TikTok/Instagram/Threads.
- Chiến lược: không bán theo kiểu ép sale; tạo game, quà, cộng đồng, challenge, membership và referral.

### 2.2. Technical assets

| Asset | Vai trò | Trạng thái sử dụng |
|---|---|---|
| `Data-chatbot` | Website bán hàng, storefront, catalog, customer, order, admin, quiz, AI handoff | Nên làm nền commerce/customer/order |
| `Zalo-CDTET` | ZaloCRM nhiều tài khoản, inbox, contact, conversation, message, order, AI bridge, growth tools | Nên làm nền Zalo operation |
| `zca-js` | Unofficial Zalo API, REST proxy, MCP, bot, PayOS TS | Nên làm adapter/tooling layer |
| `payos-mcp` | PayOS Python SDK/MCP, payment link, QR, webhook, local state | Cần quyết định có dùng làm payment service chuẩn không |
| `suja-clone` | Research/clone Suja Organic | Dùng tham chiếu UI/content/brand |
| `innocent-clone` | Research/clone Innocent Drinks | Dùng tham chiếu UI/content/brand |

Cập nhật quan trọng từ người dùng:

- Website đã nối PayOS thật ở một branch riêng.
- Branch này chưa PR và chưa merge.
- Vì vậy giai đoạn tiếp theo không phải “nghĩ cách nối PayOS từ đầu”, mà là **review, chuẩn hóa, PR và merge PayOS flow vào dòng code chính**.

## 3. Nguyên Tắc Thiết Kế

1. Dữ liệu thống nhất trước, AI sau.
2. Website giữ nguồn sự thật cho product, customer, order, membership.
3. ZaloCRM giữ nguồn sự thật cho Zalo account, conversation, message, follow-up.
4. Payment service/PayOS webhook là nguồn xác nhận trạng thái thanh toán.
5. AI mặc định ở chế độ gợi ý; chỉ auto với FAQ rủi ro thấp.
6. Mọi claim sức khỏe, hoàn tiền, ưu đãi lớn, khiếu nại phải có người duyệt.
7. Mỗi chiến dịch phải đo được attribution: campaign, leader, source, order, payment, repeat.
8. Làm nội bộ chạy được trước, đóng gói bán ra sau.

## 4. Kiến Trúc Tổng Thể

### 4.1. Logical architecture

```mermaid
flowchart TB
  subgraph Channels["Kênh tiếp xúc khách hàng"]
    Website["Website / Storefront"]
    ZaloGroup["Zalo cá nhân & group"]
    Offline["Offline activation / QR / event"]
    Social["Facebook / TikTok / IG / Threads"]
    KOC["Leader / KOC / Affiliate"]
  end

  subgraph Commerce["Commerce Core - Data-chatbot"]
    Catalog["Product & SKU Catalog"]
    Customer["Customer / CRM Core"]
    Order["Order & Order Items"]
    Membership["Challenge / Membership"]
    Quiz["Quiz / Recommendation"]
    Admin["Admin Dashboard"]
  end

  subgraph Payment["Payment Layer"]
    PayOS["PayOS Service / MCP"]
    Webhook["Payment Webhook"]
    Reconcile["Payment Reconciliation"]
  end

  subgraph ZaloOps["Zalo Operation - Zalo-CDTET"]
    ZaloAccounts["Multi Zalo Accounts"]
    Inbox["Inbox / Conversations"]
    Messages["Messages"]
    Followup["Follow-up Tasks"]
    ZaloOrderView["Zalo Order View"]
    PublicAPI["Public API / Webhook"]
  end

  subgraph Adapter["Adapter & Automation - zca-js"]
    ZaloAPI["Zalo API Adapter"]
    ZaloMCP["Zalo MCP Tools"]
    Bot["Zalo Bot Runtime"]
    PayosTS["PayOS TS Tools"]
  end

  subgraph AI["AI & Automation Layer"]
    KB["Approved Knowledge Base"]
    Advisor["AI Sales Assistant"]
    Classifier["Intent / Sentiment / Stage Classifier"]
    N8N["n8n / Workflow Automation"]
    Approval["Approval Center"]
  end

  subgraph Analytics["Analytics & Reporting"]
    Funnel["Campaign Funnel Dashboard"]
    Finance["Revenue / Profit Dashboard"]
    Ops["SLA / Task / CSKH Dashboard"]
  end

  Website --> Catalog
  Website --> Customer
  Website --> Order
  Offline --> Website
  Offline --> ZaloGroup
  Social --> Website
  Social --> ZaloGroup
  KOC --> Website
  KOC --> ZaloGroup
  ZaloGroup --> Inbox

  Order --> PayOS
  PayOS --> Webhook
  Webhook --> Order
  Webhook --> Reconcile

  Customer <--> PublicAPI
  Order <--> PublicAPI
  PublicAPI <--> Inbox
  PublicAPI <--> Followup
  Inbox --> ZaloAPI
  Messages --> Bot
  Bot --> ZaloMCP
  Bot --> Advisor

  KB --> Advisor
  Advisor --> Approval
  Classifier --> Followup
  N8N --> Followup
  N8N --> Customer
  N8N --> Order
  N8N --> Inbox

  Customer --> Funnel
  Order --> Funnel
  Order --> Finance
  Webhook --> Finance
  Reconcile --> Finance
  Inbox --> Ops
  Followup --> Ops
```

### 4.2. Source of truth

```mermaid
flowchart LR
  subgraph CommerceTruth["Commerce source of truth"]
    Product["Product / SKU"]
    Customer["Customer"]
    Order["Order"]
    OrderItem["Order Item"]
    Membership["Membership / Challenge"]
    Campaign["Campaign / Attribution"]
    Leader["Leader / Referral"]
  end

  subgraph PaymentTruth["Payment source of truth"]
    Payment["Payment Link / Transaction"]
    PaymentStatus["Payment Status"]
    WebhookEvent["Webhook Event"]
  end

  subgraph ZaloTruth["Zalo operation source of truth"]
    ZaloAccount["Zalo Account"]
    Conversation["Conversation"]
    Message["Message"]
    FollowTask["Follow-up Task"]
    ZaloContact["Zalo Contact Enrichment"]
  end

  Customer <-->|phone / customer_id| ZaloContact
  Order <-->|order_code| Payment
  Campaign <-->|campaign_id| Customer
  Leader <-->|leader_id| Customer
  Conversation <-->|zalo_thread_id| FollowTask
  Order <-->|customer_id / phone| Conversation
  PaymentStatus --> Order
```

## 5. Repo Mapping

### 5.1. `Data-chatbot`

Vai trò đề xuất: **customer-facing commerce core**.

Nên giữ:

- Product catalog.
- Category/product detail/blog/quiz/membership/checkout.
- Customer.
- Order + order items.
- Membership/challenge enrollment.
- Admin CRUD.
- Payment status sau khi merge PayOS branch.

Cần bổ sung:

- `Campaign`.
- `Leader`.
- `ReferralCode`.
- Attribution fields trên customer/order/quiz.
- Payment fields nếu branch PayOS chưa chuẩn hóa đủ.
- Webhook/reconciliation production-ready.

### 5.2. `Zalo-CDTET`

Vai trò đề xuất: **Zalo CRM / inbox / follow-up hub**.

Nên giữ:

- Multi-account Zalo login/session.
- Conversations/messages.
- Contact enrichment.
- Pipeline/follow-up.
- AI bridge dạng suggestion-first.
- Growth tools nếu dùng có kiểm soát.

Cần bổ sung hoặc map từ commerce core:

- `campaign_id`.
- `leader_id`.
- `order_code`.
- `payment_status`.
- `customer_stage`.
- Follow-up task sinh từ order/payment/challenge.

### 5.3. `zca-js`

Vai trò đề xuất: **adapter/tooling layer**, không phải source of truth.

Nên dùng cho:

- Zalo low-level API.
- Zalo MCP tools.
- Bot runtime.
- Tool execution có kiểm soát.

Cần kiểm soát:

- Mutating tools mặc định tắt khi AI chưa được duyệt.
- Rate limit theo account/thread/campaign.
- Audit log mọi tin nhắn do bot/agent gửi.
- Không để bot tự tư vấn sức khỏe sâu.

### 5.4. `payos-mcp` và PayOS branch trong website

Vai trò đề xuất: **payment service**.

Quyết định cần chốt:

- Dùng PayOS Python MCP làm service chuẩn.
- Hay dùng PayOS TypeScript đã nằm trong `zca-js`/website branch.

Khuyến nghị: về dài hạn, payment nên tách khỏi bot. Bot/Zalo chỉ gọi payment service, không tự giữ nguồn sự thật thanh toán.

## 6. Domain Model Tổng Thể

```mermaid
erDiagram
  CUSTOMER ||--o{ ORDER : places
  CUSTOMER ||--o{ QUIZ_SUBMISSION : submits
  CUSTOMER ||--o{ CHAT_SESSION : has
  CUSTOMER ||--o{ FOLLOW_UP_TASK : needs
  CUSTOMER }o--o{ CAMPAIGN : acquired_by
  CUSTOMER }o--o{ LEADER : referred_by

  PRODUCT ||--o{ ORDER_ITEM : sold_as
  CATEGORY ||--o{ PRODUCT : contains
  ORDER ||--o{ ORDER_ITEM : includes
  ORDER ||--o{ PAYMENT : paid_by
  ORDER }o--|| CAMPAIGN : attributed_to
  ORDER }o--|| LEADER : attributed_to

  CAMPAIGN ||--o{ QR_LINK : owns
  CAMPAIGN ||--o{ FOLLOW_UP_TASK : creates
  LEADER ||--o{ REFERRAL_CODE : owns
  REFERRAL_CODE ||--o{ CUSTOMER : brings

  ZALO_ACCOUNT ||--o{ CONVERSATION : handles
  CONVERSATION ||--o{ MESSAGE : contains
  CONVERSATION }o--|| CUSTOMER : maps_to
  CONVERSATION ||--o{ FOLLOW_UP_TASK : creates

  KNOWLEDGE_BASE ||--o{ AI_REPLY_SUGGESTION : grounds
  AI_REPLY_SUGGESTION }o--|| CONVERSATION : suggested_for
```

### Entity ưu tiên trong MVP

| Entity | Bắt buộc MVP | Ghi chú |
|---|---:|---|
| Customer | Có | Key: phone, source, stage |
| Product/SKU | Có | Có allowed/avoid claims |
| Order/OrderItem | Có | Gắn campaign/leader/payment |
| Payment | Có | PayOS link/status/webhook |
| Campaign | Có | Đo event/game/QR/challenge |
| Leader/ReferralCode | Có | Đo leader/KOC/affiliate |
| FollowUpTask | Có | Không bỏ sót khách |
| Conversation/Message | Có nếu dùng ZaloCRM | Nằm trong Zalo-CDTET |
| KnowledgeBase | Có | Nền cho AI/sales script |
| Membership/Challenge | Sau MVP hoặc MVP-lite | Có thể bắt đầu bằng stage/tag |

## 7. Các Luồng Chính

### 7.1. Funnel cộng đồng tổng thể

```mermaid
flowchart LR
  A["Quà / game / content / leader"] --> B["Khách scan QR hoặc vào link"]
  B --> C["Tạo customer + attribution"]
  C --> D["Vào group Zalo / nhận tư vấn"]
  D --> E["Mua lần đầu"]
  E --> F["Thanh toán PayOS"]
  F --> G["CSKH sau mua"]
  G --> H["Challenge 5-7 ngày"]
  H --> I["Membership / mua lại"]
  I --> J["Referral / leader candidate"]
  J --> A
```

### 7.2. Offline activation -> website -> Zalo group

```mermaid
sequenceDiagram
  participant Host as Host/Event
  participant Guest as Khách
  participant Form as QR/Form/Website
  participant Commerce as Data-chatbot
  participant Zalo as Zalo Group/ZaloCRM
  participant Sales as Sales/CSKH

  Host->>Guest: Tặng quà / tổ chức game
  Guest->>Form: Scan QR, nhập thông tin
  Form->>Commerce: Tạo customer + campaign_id + leader_id
  Commerce->>Zalo: Sync contact/follow-up task nếu cần
  Host->>Guest: Mời vào group Zalo
  Guest->>Zalo: Vào group / nhắn tin
  Zalo->>Sales: Hiển thị context khách và nguồn
  Sales->>Guest: Tư vấn / mời mua thử / mua chung
```

### 7.3. Checkout PayOS

```mermaid
sequenceDiagram
  participant Customer as Khách
  participant Web as Website Checkout
  participant API as Commerce API
  participant PayOS as PayOS
  participant DB as Commerce DB
  participant Zalo as ZaloCRM/CSKH

  Customer->>Web: Chọn sản phẩm và checkout
  Web->>API: POST checkout, kèm campaign/leader/source
  API->>DB: Tạo order pending_payment
  API->>PayOS: Tạo payment link / QR
  PayOS-->>API: checkout_url, payment_link_id, qr
  API->>DB: Lưu payment metadata
  API-->>Web: Trả checkout_url / QR
  Customer->>PayOS: Thanh toán
  PayOS->>API: Webhook payment success/fail
  API->>PayOS: Verify signature / fetch status nếu cần
  API->>DB: Cập nhật order paid/confirmed/cancelled
  API->>Zalo: Gửi event/follow-up task cho CSKH
```

### 7.4. Zalo AI sales assistant có kiểm soát

```mermaid
flowchart TD
  M["Tin nhắn mới từ Zalo"] --> L["Zalo-CDTET lưu conversation/message"]
  L --> C["Classifier: intent, sentiment, risk"]
  C --> R{Risk level}

  R -->|Low| KB["Tra approved knowledge base"]
  KB --> S["AI tạo reply suggestion"]
  S --> A{Auto allowed?}
  A -->|Có, FAQ rủi ro thấp| Send["Bot gửi trả lời"]
  A -->|Không| Human["Sale/CSKH duyệt rồi gửi"]

  R -->|Medium| Human
  R -->|High: sức khỏe/khiếu nại/hoàn tiền| Ticket["Tạo ticket + handoff người phụ trách"]

  Send --> Log["Audit log"]
  Human --> Log
  Ticket --> Log
```

### 7.5. Campaign reporting loop

```mermaid
flowchart LR
  Plan["Tạo campaign"] --> Run["Chạy event/content/group"]
  Run --> Collect["Thu data + order + payment + feedback"]
  Collect --> Analyze["Dashboard phân tích"]
  Analyze --> Learn["Lessons learned"]
  Learn --> Improve["Sửa offer/script/product/content"]
  Improve --> Plan

  Analyze --> Decision{Scale?}
  Decision -->|Có| Scale["Nhân rộng leader/văn phòng"]
  Decision -->|Không| Stop["Dừng hoặc thử angle khác"]
```

## 8. Data Contract Tối Thiểu

### 8.1. Customer

```text
customer_id
full_name
phone
zalo_uid
zalo_thread_id
source_channel
source_detail
campaign_id
leader_id
pain_point
customer_stage
tags
last_contact_at
next_follow_up_at
```

### 8.2. Order

```text
order_id
order_code
customer_id
campaign_id
leader_id
source_channel
items
subtotal
discount
shipping_fee
total
order_status
payment_status
payment_provider
payment_link_id
payment_checkout_url
paid_at
fulfillment_status
```

### 8.3. Campaign

```text
campaign_id
campaign_name
campaign_type
location
office_or_community
leader_id
start_date
end_date
qr_scans
data_collected
group_joins
first_orders
paid_orders
challenge_orders
membership_orders
gift_cost
operation_cost
revenue
gross_profit
net_profit
lessons_learned
```

### 8.4. Leader / Referral

```text
leader_id
leader_name
phone
community
leader_type
referral_code
status
data_generated
orders_generated
paid_orders
revenue_generated
reward_type
reward_amount
```

### 8.5. AI knowledge base

```text
kb_id
topic
content_type
content
product_sku
allowed_claims
avoid_claims
risk_level
approved_by
version
last_updated_at
```

## 9. Module Tổng Thể

### 9.1. Commerce module

Mục tiêu:

- Website bán hàng, catalog, checkout, admin.
- Gắn attribution vào customer/order.
- Là nơi tạo order và nhận trạng thái thanh toán.

MVP cần:

- Product/SKU.
- Customer.
- Order/OrderItem.
- PayOS payment status.
- Campaign/leader attribution.
- Admin dashboard.

### 9.2. Zalo CRM module

Mục tiêu:

- Gom inbox nhiều tài khoản Zalo.
- Quản lý hội thoại, contact, follow-up.
- Hỗ trợ sales/CSKH.

MVP cần:

- Sync customer từ commerce qua phone/source.
- Hiển thị order/payment status gần nhất.
- Tạo follow-up task.
- Reply suggestion.

### 9.3. Payment module

Mục tiêu:

- Tạo link/QR thanh toán.
- Xác nhận webhook.
- Cập nhật order.
- Reconcile payment mismatch.

MVP cần:

- Checkout PayOS thật đã có branch riêng, cần review/merge.
- Webhook verify signature.
- Payment status dashboard.
- Mapping order_code/payment_link_id.

### 9.4. Campaign/leader module

Mục tiêu:

- Đo hiệu quả event, QR, group, leader.
- Biết chiến dịch nào tạo data, đơn, lợi nhuận.

MVP cần:

- Campaign table.
- Referral code/link.
- QR/link riêng theo campaign/leader.
- Funnel dashboard.

### 9.5. AI/automation module

Mục tiêu:

- Giảm việc lặp lại.
- Gợi ý reply, follow-up, content, phân loại khách.

MVP cần:

- Approved knowledge base.
- Reply suggestion.
- Handoff rule.
- Follow-up automation.
- Không auto tư vấn sức khỏe sâu.

## 10. Dashboard Cần Có

### 10.1. Founder dashboard

```mermaid
flowchart TB
  D["Founder Dashboard"] --> F["Funnel"]
  D --> R["Revenue"]
  D --> P["Profit"]
  D --> L["Leader Performance"]
  D --> O["Operations Risk"]

  F --> F1["Data/event"]
  F --> F2["QR scan rate"]
  F --> F3["Group join rate"]
  F --> F4["First purchase rate"]
  F --> F5["Repeat/membership rate"]

  R --> R1["Revenue by campaign"]
  R --> R2["Revenue by product"]
  R --> R3["Revenue by leader"]

  P --> P1["Gross profit/event"]
  P --> P2["Gift cost"]
  P --> P3["Commission"]

  O --> O1["Payment pending"]
  O --> O2["Follow-up overdue"]
  O --> O3["Complaints"]
```

### 10.2. Sales/CSKH dashboard

- Tin nhắn chưa trả lời.
- Khách cần follow-up hôm nay.
- Khách đã mua nhưng chưa feedback.
- Khách có payment pending.
- Khách có sentiment xấu/khiếu nại.
- Script gợi ý theo stage.

### 10.3. Marketing dashboard

- Campaign conversion.
- Hook/content angle hiệu quả.
- Source/channel tốt nhất.
- Leader/KOC hiệu quả.
- Feedback/pain point nổi bật.

## 11. Roadmap Công Trình

### Phase 0 - Chốt kiến trúc và audit branch

Mục tiêu: biết chính xác code nào đã có và chọn hướng tích hợp.

Việc cần làm:

- Xác định branch website đã nối PayOS.
- Review payment flow, webhook, env/secrets.
- Chốt PayOS implementation canonical.
- Chốt source of truth customer/order/payment.
- Viết data contract chính thức.

Output:

- PR PayOS hoặc checklist review.
- `data-contract.md`.
- `payment-flow-payos.md`.

### Phase 1 - Merge PayOS checkout và order status

Mục tiêu: website nhận đơn và thanh toán thật.

Việc cần làm:

- Merge branch PayOS sau review.
- Đảm bảo order pending -> paid/confirmed qua webhook.
- Admin thấy payment status.
- Log webhook event.
- Reconciliation job cơ bản.

KPI:

- 100% order online có payment status.
- Không mất webhook payment.
- Có thể tra order theo `order_code`.

### Phase 2 - Campaign/leader attribution

Mục tiêu: đo được chiến dịch và leader tạo doanh thu.

Việc cần làm:

- Thêm Campaign/Leader/ReferralCode.
- Link QR riêng theo campaign/leader.
- Checkout lưu `campaign_id`, `leader_id`, `source_channel`.
- Dashboard funnel cơ bản.

KPI:

- Mỗi event biết data, paid orders, revenue, gross profit.
- Mỗi leader biết data, paid orders, revenue.

### Phase 3 - ZaloCRM sync và follow-up

Mục tiêu: không bỏ sót khách sau event/order/payment.

Việc cần làm:

- Sync customer/order/payment event sang Zalo-CDTET.
- Map phone -> contact.
- Tạo follow-up task sau order/payment/quiz.
- CSKH thấy context campaign/leader/order trong inbox.

KPI:

- Tỷ lệ khách được follow-up sau mua.
- Thời gian phản hồi trung bình.
- Số follow-up overdue.

### Phase 4 - AI sales assistant có guardrail

Mục tiêu: AI hỗ trợ sales/CSKH nhưng không tạo rủi ro claim sức khỏe.

Việc cần làm:

- Chuẩn hóa KB sản phẩm.
- `allowed_claims` / `avoid_claims`.
- Reply suggestion trong ZaloCRM.
- Handoff rule cho sức khỏe/khiếu nại/hoàn tiền.
- Audit log bot/AI.

KPI:

- Tỷ lệ reply suggestion được dùng.
- Tỷ lệ handoff đúng.
- Không có case bot nói sai claim nghiêm trọng.

### Phase 5 - Challenge/membership/retention

Mục tiêu: tăng mua lại và LTV.

Việc cần làm:

- Challenge 5-7 ngày.
- Membership status.
- Check-in flow.
- Nhắc mua lại.
- Referral sau feedback tốt.

KPI:

- First order -> challenge.
- Challenge -> membership.
- Repeat purchase rate.
- Referral/leader candidate.

### Phase 6 - Đóng gói cho doanh nghiệp khác

Mục tiêu: biến hệ thống nội bộ thành sản phẩm/dịch vụ.

Việc cần làm:

- Case study nội bộ.
- Template industry playbook.
- Onboarding checklist.
- Pricing setup + recurring.
- Multi-tenant hardening.

## 12. Backlog Ưu Tiên

### P0 - Nền bắt buộc

- Review branch PayOS thật.
- Merge PayOS checkout.
- Payment webhook verify signature.
- Order payment fields.
- Data contract customer/order/campaign/leader/payment.

### P1 - Đo được funnel

- Campaign model.
- Leader/referral model.
- QR/referral link attribution.
- Funnel dashboard.
- Export campaign report.

### P2 - Zalo operation

- Sync customer/order sang ZaloCRM.
- Follow-up task.
- Inbox context panel.
- Reply suggestion.
- Rate limit/audit log cho bot.

### P3 - AI/automation

- Knowledge base sản phẩm.
- Guardrail claim sức khỏe.
- Handoff rule.
- AI content/insight summary.
- Auto FAQ low-risk.

### P4 - Scale

- Inventory/production planning.
- Loyalty/membership engine.
- Affiliate commission.
- Multi-tenant packaging.

## 13. Rủi Ro Và Kiểm Soát

| Rủi ro | Tác động | Kiểm soát |
|---|---|---|
| Zalo API unofficial | Lock account, mất listener, API đổi | Rate limit, delay, audit, không auto spam, phân quyền account |
| Bot tư vấn sai sức khỏe | Mất niềm tin, rủi ro pháp lý | Approved KB, allowed/avoid claims, handoff, suggestion-first |
| Payment state lệch | Đơn đã trả nhưng hệ thống chưa cập nhật | Webhook là nguồn xác nhận, reconciliation job, log webhook |
| Duplicate customer | Sai báo cáo, chăm sóc trùng | Phone normalization, canonical customer ID, merge rule |
| Attribution sai | Không biết campaign/leader nào hiệu quả | Link/QR riêng, campaign_id bắt buộc, daily audit |
| Scope quá rộng | Chậm ra kết quả | P0/P1 tập trung PayOS + attribution + follow-up |
| Data privacy | Lộ số điện thoại, chat, doanh thu | Phân quyền, secret management, audit access, không đưa data nhạy cảm vào bot tùy tiện |

## 14. Quyết Định Cần Chốt Gần

1. PayOS canonical: dùng branch website hiện có, `payos-mcp` Python, hay PayOS TS trong `zca-js`?
2. Customer/order source of truth chắc chắn là `Data-chatbot` hay cần gom vào repo mới?
3. ZaloCRM sẽ sync một chiều từ commerce hay đồng bộ hai chiều?
4. Công cụ workflow automation là n8n hay code service riêng?
5. Phase đầu ưu tiên website checkout hay Zalo chốt đơn trong chat?
6. Campaign/leader attribution làm trong `Data-chatbot` trước hay làm bảng riêng ngoài?
7. AI assistant dùng GoClaw, ChatGPT API, hay adapter OpenAI-compatible nào?
8. Chính sách bot auto-reply được phép tới mức nào?

## 15. Tài Liệu Liên Quan

- [Tầm nhìn đa kênh, độ phủ thương hiệu và hệ thống vận hành](./vision-da-kenh-do-phu-thuong-hieu-he-thong-van-hanh.md)
- [Knowledge Transfer Pack](./knowledge-transfer-pack.md)
- [PRD MVP - Bếp Yêu Thương / Healthy Community Commerce](./prd-mvp-bep-yeu-thuong-community-commerce.md)
- [GitHub Research - Tan-Long](./github-research-tan-long.md)
- [Tổng quan mô hình kinh doanh tự động hóa](./mo-hinh-kinh-doanh-tu-dong-hoa.md)

## 16. Bản Tóm Tắt Một Câu

Community Commerce OS là hệ thống ghép website bán hàng, PayOS, ZaloCRM, Zalo bot/MCP, AI assistant và campaign attribution thành một bộ máy bán hàng cộng đồng có thể chứng minh doanh thu nội bộ trước, rồi đóng gói triển khai cho SME khác sau.
