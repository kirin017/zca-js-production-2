# Technical Docs - Leader/KOC Attribution & Commission Tracking

## 1. Mục tiêu

Tài liệu này mô tả thiết kế kỹ thuật để theo dõi đơn hàng, khách hàng và hoa hồng cho Leader/KOC/Affiliate trong hệ thống Community Commerce OS.

Mục tiêu MVP:

- Mỗi Leader/KOC có mã giới thiệu, link và QR riêng.
- Khách vào website, form, quiz hoặc Zalo qua mã đó được gắn attribution.
- Khi khách đặt hàng và PayOS xác nhận thanh toán thành công, hệ thống tạo bản ghi hoa hồng.
- Admin có thể duyệt, hủy, điều chỉnh và chi trả hoa hồng.
- Leader/KOC xem được dashboard gồm traffic, khách, đơn, doanh thu và hoa hồng.

Không xử lý trong MVP:

- Multi-level network commission phức tạp.
- Tự động chuyển khoản hoa hồng.
- SaaS multi-tenant hoàn chỉnh.
- Tự động resolve tranh chấp attribution phức tạp.
- Tối ưu thuật toán attribution bằng AI.

## 2. Vai trò các repo

### `suja-clone`

Vai trò đề xuất: storefront và checkout source-of-truth ban đầu.

Nên xử lý tại đây:

- Landing/product/category/cart/checkout.
- Bắt query params `ref`, `campaign`, `source`, `utm_*`.
- Lưu attribution vào cookie/localStorage.
- Gửi attribution vào checkout API.
- Tạo order draft/pending trước khi gọi PayOS.
- Nhận PayOS webhook.
- Cập nhật payment/order status.
- Tạo commission ledger khi payment chuyển `PAID`.

### `ybai-clone`

Vai trò: website tham khảo UI/UX và chức năng quản lý affiliate/leader.

Không coi `ybai-clone` là backend hoặc dependency kỹ thuật bắt buộc. Chỉ dùng làm reference cho các màn:

- Link chia sẻ.
- Dashboard doanh thu, đơn hàng, khách hàng, hoa hồng.
- Khách hàng của Leader/KOC.
- Đơn hàng có cột hoa hồng.
- Ví hoa hồng, rút tiền, đổi quà.
- Mạng lưới đại sứ/leader.

Khi build portal thật, có thể tái thiết kế theo domain Bếp Yêu Thương, không cần clone nguyên UI YBAI.

### Zalo MCP/Zalo bot/Zalo CRM

Vai trò giai đoạn sau:

- Gắn attribution từ Zalo group/chat/form.
- Tạo đơn từ chat.
- Gửi follow-up sau mua.
- Đồng bộ trạng thái khách, đơn, khiếu nại và chăm sóc.

## 3. Kiến trúc tổng quan

```mermaid
flowchart LR
  Leader[Leader/KOC] --> ReferralAsset[Referral link / QR / code]
  ReferralAsset --> Storefront[suja-clone storefront]
  Storefront --> Attribution[Attribution capture]
  Attribution --> Cart[Cart / quiz / form / checkout]
  Cart --> OrderDraft[Order draft]
  OrderDraft --> PayOS[PayOS checkout]
  PayOS --> PayOSWebhook[PayOS webhook]
  PayOSWebhook --> Payment[Payment record]
  Payment --> Order[Order status]
  Order --> Commission[Commission ledger]
  Commission --> Admin[Admin approval]
  Commission --> LeaderPortal[Leader/KOC portal]
  Order --> CRM[Zalo CRM / CSKH]
```

Luồng chuẩn:

1. Admin tạo Leader/KOC và campaign.
2. Hệ thống cấp `referral_code` và link/QR.
3. Khách truy cập website qua link hoặc QR.
4. Website lưu attribution trong cookie/localStorage.
5. Khi checkout, server tạo order draft cùng attribution đã resolve.
6. Server tạo PayOS payment link và lưu mapping `order_id` - `payos_order_code`.
7. PayOS gửi webhook.
8. Webhook verify signature, cập nhật payment/order.
9. Nếu order đủ điều kiện, hệ thống tạo commission ledger.
10. Admin duyệt hoa hồng và tạo payout batch.

## 4. Attribution flow

```mermaid
sequenceDiagram
  participant L as Leader/KOC
  participant C as Customer
  participant W as Website
  participant API as Commerce API
  participant DB as Database
  participant P as PayOS

  L->>C: Gửi link / QR có ref
  C->>W: Mở /products/ginger-shot?ref=LONG01&campaign=OFFICE01
  W->>W: Lưu attribution cookie 30 ngày
  C->>W: Add to cart / checkout
  W->>API: POST create-payment-link + customer + attribution
  API->>DB: Create customer/order/payment pending
  API->>P: Create PayOS payment link
  API->>DB: Save payos_order_code/payment_link_id
  API-->>W: checkoutUrl
  C->>P: Thanh toán
  P->>API: Webhook PAID
  API->>DB: Update payment/order
  API->>DB: Create commission ledger pending
```

## 5. URL và tracking convention

Link đề xuất:

```text
https://bepyeuthuong.vn/?ref=LONG01
https://bepyeuthuong.vn/products/ginger-shot?ref=LONG01
https://bepyeuthuong.vn/quiz?ref=LONG01&campaign=OFFICE_ACTIVATION_001
https://bepyeuthuong.vn/challenge-7-ngay?ref=LONG01&source=zalo_group
```

Query params chuẩn:

| Param | Ý nghĩa | Ví dụ |
| --- | --- | --- |
| `ref` | Mã Leader/KOC chính | `LONG01` |
| `campaign` | Mã campaign/event | `OFFICE_ACTIVATION_001` |
| `source` | Nguồn traffic | `zalo_group`, `qr`, `facebook`, `tiktok` |
| `medium` | Medium marketing | `offline`, `social`, `chat`, `livestream` |
| `utm_source` | Chuẩn UTM | `zalo` |
| `utm_medium` | Chuẩn UTM | `group` |
| `utm_campaign` | Chuẩn UTM | `detox_challenge_may` |
| `coupon` | Voucher nếu có | `LONG01-10` |

Cookie/localStorage:

| Key | TTL | Nội dung |
| --- | --- | --- |
| `ccos_attribution` | 30 ngày | normalized attribution |
| `ccos_first_touch` | 90 ngày | first-touch immutable nếu chưa hết hạn |
| `ccos_last_touch` | 30 ngày | last-touch mới nhất |

MVP rule: dùng **first-touch 30 ngày** để tính hoa hồng, trừ khi admin override.

## 6. Data model

```mermaid
erDiagram
  LEADER ||--o{ REFERRAL_LINK : owns
  CAMPAIGN ||--o{ REFERRAL_LINK : scopes
  CUSTOMER ||--o{ ORDER : places
  LEADER ||--o{ CUSTOMER_ATTRIBUTION : receives
  CUSTOMER ||--o{ CUSTOMER_ATTRIBUTION : has
  REFERRAL_LINK ||--o{ CUSTOMER_ATTRIBUTION : creates
  ORDER ||--o{ ORDER_ITEM : contains
  ORDER ||--o{ PAYMENT : paid_by
  ORDER ||--o{ COMMISSION_LEDGER : generates
  LEADER ||--o{ COMMISSION_LEDGER : earns
  COMMISSION_LEDGER }o--|| PAYOUT : paid_in
```

### `leaders`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | Primary key |
| `code` | text unique | `LONG01`, dùng trên link |
| `display_name` | text | Tên Leader/KOC |
| `phone` | text nullable | Chuẩn hóa phone |
| `email` | text nullable | |
| `zalo_id` | text nullable | Giai đoạn sau |
| `type` | enum | `leader`, `koc`, `affiliate`, `staff` |
| `status` | enum | `draft`, `active`, `paused`, `banned` |
| `default_commission_rate` | decimal | Ví dụ `0.10` |
| `bank_info_status` | enum | `missing`, `submitted`, `verified` |
| `created_at` | timestamp | |

### `campaigns`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `code` | text unique | `OFFICE_ACTIVATION_001` |
| `name` | text | |
| `type` | enum | `offline_activation`, `challenge`, `zalo_group`, `livestream`, `koc_post` |
| `start_at` | timestamp | |
| `end_at` | timestamp nullable | |
| `status` | enum | `draft`, `active`, `ended` |

### `referral_links`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `leader_id` | uuid | |
| `campaign_id` | uuid nullable | |
| `code` | text unique | Có thể trùng leader code hoặc link-specific |
| `target_url` | text | URL gốc |
| `short_url` | text nullable | Link rút gọn |
| `qr_asset_url` | text nullable | QR tạo sẵn |
| `status` | enum | `active`, `paused` |
| `created_at` | timestamp | |

### `customer_attributions`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `customer_id` | uuid nullable | Có thể null nếu mới là anonymous |
| `anonymous_id` | text | Cookie/session id |
| `leader_id` | uuid nullable | Sau khi resolve `ref` |
| `referral_link_id` | uuid nullable | |
| `campaign_id` | uuid nullable | |
| `source` | text nullable | |
| `medium` | text nullable | |
| `utm_source` | text nullable | |
| `utm_medium` | text nullable | |
| `utm_campaign` | text nullable | |
| `touch_type` | enum | `first`, `last`, `manual` |
| `landing_path` | text | |
| `raw_query` | json | Audit |
| `created_at` | timestamp | |
| `expires_at` | timestamp | |

### `orders`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `order_code` | text unique | Mã nội bộ |
| `customer_id` | uuid | |
| `leader_id` | uuid nullable | Attribution đã chốt cho order |
| `campaign_id` | uuid nullable | |
| `referral_link_id` | uuid nullable | |
| `source_channel` | text | `website`, `zalo`, `offline_form` |
| `status` | enum | `draft`, `pending_payment`, `paid`, `fulfilled`, `cancelled`, `refunded` |
| `subtotal_amount` | integer | VND |
| `discount_amount` | integer | VND |
| `shipping_amount` | integer | VND |
| `total_amount` | integer | VND |
| `currency` | text | `VND` |
| `created_at` | timestamp | |
| `paid_at` | timestamp nullable | |

### `payments`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `order_id` | uuid | |
| `provider` | text | `payos` |
| `provider_order_code` | text unique | PayOS `orderCode` |
| `payment_link_id` | text nullable | |
| `checkout_url` | text nullable | |
| `amount` | integer | VND |
| `status` | enum | `pending`, `paid`, `cancelled`, `expired`, `failed`, `refunded` |
| `raw_create_response` | json | |
| `raw_webhook_payload` | json nullable | |
| `created_at` | timestamp | |
| `paid_at` | timestamp nullable | |

### `commission_rules`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `name` | text | |
| `scope` | enum | `global`, `campaign`, `leader`, `product` |
| `scope_id` | uuid nullable | |
| `rate` | decimal nullable | Ví dụ `0.10` |
| `fixed_amount` | integer nullable | VND |
| `apply_to` | enum | `subtotal`, `gross_profit`, `total` |
| `first_order_only` | boolean | |
| `active` | boolean | |

MVP nên dùng `apply_to = subtotal` để dễ đối soát. Khi có cost/BOM ổn hơn mới chuyển sang gross profit.

### `commission_ledger`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `leader_id` | uuid | |
| `order_id` | uuid | Unique theo `order_id + leader_id + commission_type` |
| `customer_id` | uuid | |
| `campaign_id` | uuid nullable | |
| `commission_rule_id` | uuid nullable | |
| `commission_type` | enum | `sale`, `lead`, `bonus`, `manual_adjustment`, `reversal` |
| `base_amount` | integer | VND |
| `rate` | decimal nullable | |
| `amount` | integer | VND |
| `status` | enum | `pending`, `approved`, `payable`, `paid`, `cancelled`, `reversed` |
| `reason` | text | |
| `created_at` | timestamp | |
| `approved_at` | timestamp nullable | |
| `paid_at` | timestamp nullable | |

### `payouts`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `leader_id` | uuid | |
| `amount` | integer | VND |
| `status` | enum | `draft`, `approved`, `paid`, `failed`, `cancelled` |
| `bank_snapshot` | json | Thông tin nhận tiền tại thời điểm payout |
| `created_at` | timestamp | |
| `paid_at` | timestamp nullable | |

## 7. Commission lifecycle

```mermaid
stateDiagram-v2
  [*] --> pending: order paid
  pending --> approved: admin approves
  pending --> cancelled: order cancelled/refunded/rule violation
  approved --> payable: payout window reached
  payable --> paid: payout completed
  approved --> reversed: refund after approval
  paid --> reversed: clawback/manual reversal
  cancelled --> [*]
  paid --> [*]
  reversed --> [*]
```

MVP lifecycle:

1. PayOS `PAID` tạo ledger `pending`.
2. Admin kiểm tra đơn, khách, refund window.
3. Admin chuyển `approved`.
4. Cuối tuần/tháng tạo payout batch.
5. Sau khi chuyển khoản thật, admin chuyển `paid`.

## 8. Attribution rules

### Rule mặc định MVP

- `first_touch` trong 30 ngày được hưởng hoa hồng.
- Nếu khách đã có attribution hợp lệ, link mới chỉ ghi vào `last_touch`, chưa đổi owner đơn.
- Nếu khách nhập coupon/ref code ở checkout, hệ thống lưu lại để admin có thể override.
- Hoa hồng chỉ phát sinh khi payment status là `PAID`.
- Đơn `cancelled`, `refunded`, `chargeback` làm commission `cancelled` hoặc `reversed`.
- Leader tự mua bằng thông tin của chính mình không tự động tính hoa hồng, cần admin duyệt.

### Khi có tranh chấp

MVP không tự xử lý phức tạp. Admin override bằng bảng audit:

- `old_leader_id`
- `new_leader_id`
- `reason`
- `approved_by`
- `created_at`

## 9. API contract đề xuất

### Public/customer side

```text
GET /api/referral/resolve?ref=LONG01
POST /api/attribution/touch
POST /api/payos/create-payment-link
POST /api/payos/webhook
POST /api/payos/finalize
```

`POST /api/attribution/touch`

```json
{
  "anonymousId": "anon_abc",
  "ref": "LONG01",
  "campaign": "OFFICE_ACTIVATION_001",
  "source": "qr",
  "medium": "offline",
  "landingPath": "/products/ginger-shot",
  "rawQuery": {
    "ref": "LONG01",
    "campaign": "OFFICE_ACTIVATION_001"
  }
}
```

`POST /api/payos/create-payment-link` nên nhận thêm:

```json
{
  "email": "customer@example.com",
  "firstName": "A",
  "lastName": "Nguyen",
  "phone": "0900000000",
  "addressLine1": "123 Nguyen Trai",
  "city": "Ho Chi Minh",
  "state": "HCM",
  "zip": "700000",
  "attribution": {
    "anonymousId": "anon_abc",
    "ref": "LONG01",
    "campaign": "OFFICE_ACTIVATION_001",
    "source": "qr",
    "medium": "offline"
  }
}
```

Response:

```json
{
  "orderId": "ord_123",
  "orderCode": 1777777777777,
  "paymentLinkId": "payos_abc",
  "checkoutUrl": "https://pay.payos.vn/...",
  "amount": 390000,
  "currency": "VND",
  "status": "PENDING"
}
```

### Leader portal side

```text
GET /api/leader/me
GET /api/leader/dashboard?from=2026-05-01&to=2026-05-31
GET /api/leader/referral-links
POST /api/leader/referral-links
GET /api/leader/customers
GET /api/leader/orders
GET /api/leader/commissions
GET /api/leader/payouts
```

### Admin side

```text
GET /api/admin/leaders
POST /api/admin/leaders
PATCH /api/admin/leaders/:id
GET /api/admin/commissions
POST /api/admin/commissions/:id/approve
POST /api/admin/commissions/:id/cancel
POST /api/admin/commissions/:id/override
POST /api/admin/payouts
POST /api/admin/payouts/:id/mark-paid
```

## 10. PayOS integration detail

```mermaid
flowchart TD
  Checkout[Checkout submit] --> CreateOrder[Create order pending_payment]
  CreateOrder --> CreatePayment[Create PayOS payment link]
  CreatePayment --> SaveMapping[Save payment mapping]
  SaveMapping --> Redirect[Open PayOS checkout]
  Redirect --> Webhook{Webhook verified?}
  Webhook -->|No| Reject[Reject 400]
  Webhook -->|Yes| Status{PayOS status}
  Status -->|PAID| Paid[Mark payment paid + order paid]
  Paid --> Commission[Create commission pending]
  Status -->|CANCELLED/EXPIRED| Cancel[Mark payment/order not paid]
```

Yêu cầu kỹ thuật:

- `orderCode` PayOS phải map về `payments.provider_order_code`.
- Webhook phải idempotent. Nhận lại cùng webhook không tạo trùng commission.
- `commission_ledger` cần unique constraint để chống tạo trùng.
- Không tin trạng thái từ client callback. Client result page chỉ để hiển thị và clear cart.
- Webhook hoặc server-side verification mới là nguồn xác nhận thanh toán.

## 11. Portal Leader/KOC

Portal thật có thể học từ `ybai-clone`, nhưng nên chỉnh domain theo Bếp Yêu Thương.

Màn MVP cần có:

1. **Tổng quan**
   - Doanh thu.
   - Số đơn paid.
   - Khách mới.
   - Hoa hồng pending/approved/paid.
   - Tỷ lệ chuyển đổi click -> đơn.

2. **Link/QR của tôi**
   - Link mặc định.
   - Link theo campaign.
   - Nút copy link.
   - Tải QR.
   - Lượt click, khách, đơn, doanh thu theo link.

3. **Khách hàng của tôi**
   - Tên rút gọn/masked phone.
   - Trạng thái: lead, first_buyer, repeat_buyer, member.
   - Đơn gần nhất.
   - Tổng doanh thu.

4. **Đơn hàng**
   - Mã đơn.
   - Ngày tạo.
   - Khách.
   - Tổng tiền.
   - Payment status.
   - Commission amount.
   - Commission status.

5. **Ví hoa hồng**
   - Pending.
   - Approved.
   - Payable.
   - Paid.
   - Lịch sử payout.

6. **Tài khoản**
   - Thông tin nhận hoa hồng.
   - Zalo/phone/email.
   - Điều khoản affiliate.

## 12. Privacy và phân quyền

Leader/KOC chỉ nên thấy dữ liệu cần thiết:

- Phone/email khách nên mask, ví dụ `09012****`.
- Không thấy toàn bộ địa chỉ giao hàng nếu không cần.
- Không thấy margin/cost nội bộ.
- Không thấy khách của Leader khác.
- Không tự sửa commission.
- Không tự đổi owner đơn.

Admin cần có audit log cho:

- Tạo/sửa leader.
- Tạo/sửa commission rule.
- Override attribution.
- Approve/cancel commission.
- Mark payout paid.

## 13. Implementation plan

### Phase 1 - Data contract và capture attribution

Trong `suja-clone`:

- Thêm helper đọc `ref/campaign/source/utm`.
- Lưu attribution vào cookie/localStorage.
- Thêm hidden payload vào checkout submit.
- Server resolve `ref` thành `leader_id`.

Deliverable:

- Khách vào link Leader/KOC được gắn nguồn.
- Checkout API nhận được attribution.

### Phase 2 - Order/payment persistence

Trong `suja-clone` hoặc commerce backend tách riêng:

- Thêm database.
- Tạo `orders`, `payments`, `customers`.
- Trước khi gọi PayOS, tạo order pending.
- Sau khi PayOS trả link, lưu payment mapping.

Deliverable:

- Có order thật thay vì chỉ có local cart và PayOS link.

### Phase 3 - Webhook cập nhật order và commission

- Webhook verify chữ ký.
- Cập nhật payment status.
- Cập nhật order status.
- Tạo commission ledger pending.
- Đảm bảo idempotency.

Deliverable:

- Đơn paid tự sinh hoa hồng pending.

### Phase 4 - Admin commission approval

- List commission pending.
- Approve/cancel/override.
- Payout batch thủ công.

Deliverable:

- Admin đối soát và chi trả được.

### Phase 5 - Leader portal

- Build dashboard thật dựa trên API.
- Dùng `ybai-clone` làm reference về layout/chức năng.
- Không phụ thuộc code/data mock của `ybai-clone`.

Deliverable:

- Leader/KOC tự xem link, khách, đơn, hoa hồng.

## 14. Leader activation sheet và flow chia leader

Nguồn hiện có:

- File local: `/Users/jin/full_scope/Trang tính1.html`
- Tên bảng: `BẢNG THEO DÕI LEADER`
- Tình trạng khi kiểm tra: template có 17 cột, 3 dòng mẫu trống, chưa có dữ liệu người thật.

Bảng này nên được xem là **đầu vào cho giai đoạn kích hoạt leader**, trước khi leader chính thức có referral link, QR, đơn hàng và hoa hồng.

### 14.1. Vai trò của bảng trong leader flow

```mermaid
flowchart TD
  A[Trang tinh1.html - Bảng theo dõi Leader] --> B[Import / nhập liệu Leader Candidate]
  B --> C[Chuẩn hóa phone, công ty, vai trò, mức thân thiết]
  C --> D[Chia nhóm set quà / tiềm năng leader]
  D --> E[Tạo activation campaign]
  E --> F[Giao quà / mini event / xin feedback]
  F --> G[Thu data người tham gia]
  G --> H[Mời vào Zalo group / website / challenge]
  H --> I[Tạo Leader chính thức nếu đạt tiêu chí]
  I --> J[Cấp ref code / QR / link]
  J --> K[Đơn hàng + PayOS + commission ledger]
```

Ý nghĩa:

- Bảng này không chỉ là danh sách giao quà.
- Đây là danh sách **leader candidate** để kiểm tra ai có khả năng kéo nhóm, tổ chức event, quay/chụp content, tạo mua chung và trở thành kênh bán.
- Sau activation, một phần candidate sẽ được nâng cấp thành `leader` trong hệ thống tracking/commission.

### 14.2. Mapping cột từ bảng HTML vào data model

| Cột trong bảng | Field đề xuất | Ghi chú |
| --- | --- | --- |
| `STT` | `source_row_no` | Dùng audit/import |
| `Họ và tên` | `display_name` | Map sang `leaders.display_name` nếu active |
| `Chức vụ / Vai trò` | `role_title` | Ví dụ trưởng phòng, admin cộng đồng, chủ shop |
| `Đơn vị / Công ty` | `organization_name` | Dùng để tạo office/community campaign |
| `SĐT` | `phone` | Cần chuẩn hóa phone trước khi sync CRM/Zalo |
| `Địa chỉ giao quà` | `gift_delivery_address` | Dùng cho activation logistics |
| `Nhóm set phù hợp` | `gift_set_type` | `set_5`, `set_10`, `set_20`, `set_30`, `dealer_leader`, `old_customer`, `vvip` |
| `Tính cách` | `personality_type` | `introvert`, `extrovert`, `unknown` |
| `Mức độ thân thiết` | `relationship_tier` | `A`, `B`, `C` |
| `Có tổ chức sự kiện?` | `can_host_event` | Tín hiệu leader rất quan trọng |
| `Có cho quay/chụp hình không?` | `media_consent_status` | Dùng cho UGC/content |
| `Dự kiến ngày giao` | `planned_delivery_date` | Lên lịch giao quà |
| `Khung giờ giao phù hợp` | `delivery_time_window` | sáng/trưa/chiều/tối |
| `Lưu ý tính cách / sở thích riêng` | `personal_notes` | CSKH/host dùng khi chăm sóc |
| `Order riêng nếu có` | `special_order_note` | Có thể chuyển thành order draft |
| `Người phụ trách` | `owner_user` | Ai follow-up |
| `Trạng thái liên hệ` | `contact_status` | `not_contacted`, `contacted`, `confirmed` |

### 14.3. Bảng bổ sung nên có trong hệ thống

```mermaid
erDiagram
  LEADER_ACTIVATION_CANDIDATE ||--o{ LEADER_ACTIVATION_TASK : has
  LEADER_ACTIVATION_CANDIDATE ||--o{ LEADER_GIFT_DELIVERY : receives
  LEADER_ACTIVATION_CANDIDATE }o--|| LEADER : may_promote_to
  LEADER_ACTIVATION_CANDIDATE }o--|| CAMPAIGN : belongs_to
  LEADER ||--o{ REFERRAL_LINK : owns
  LEADER ||--o{ COMMISSION_LEDGER : earns

  LEADER_ACTIVATION_CANDIDATE {
    string id
    string display_name
    string phone
    string organization_name
    string role_title
    string gift_set_type
    string relationship_tier
    boolean can_host_event
    string media_consent_status
    string owner_user
    string lifecycle_stage
  }

  LEADER_GIFT_DELIVERY {
    string id
    string candidate_id
    string address
    string planned_delivery_date
    string time_window
    string status
  }

  LEADER_ACTIVATION_TASK {
    string id
    string candidate_id
    string task_type
    string owner_user
    string due_at
    string status
  }
```

Đề xuất thêm table/collection:

### `leader_activation_candidates`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | Primary key |
| `source_file` | text | `Trang tính1.html` hoặc Google Sheet ID |
| `source_row_no` | integer | Dòng gốc |
| `display_name` | text | |
| `phone` | text | Chuẩn hóa phone |
| `role_title` | text nullable | |
| `organization_name` | text nullable | |
| `gift_delivery_address` | text nullable | |
| `gift_set_type` | enum | `set_5`, `set_10`, `set_20`, `set_30`, `dealer_leader`, `old_customer`, `vvip` |
| `personality_type` | enum | `introvert`, `extrovert`, `unknown` |
| `relationship_tier` | enum | `A`, `B`, `C`, `unknown` |
| `can_host_event` | boolean nullable | |
| `media_consent_status` | enum | `unknown`, `yes`, `no` |
| `planned_delivery_date` | date nullable | |
| `delivery_time_window` | enum | `morning`, `noon`, `afternoon`, `evening`, `unknown` |
| `personal_notes` | text nullable | |
| `special_order_note` | text nullable | |
| `owner_user` | text nullable | |
| `contact_status` | enum | `not_contacted`, `contacted`, `confirmed`, `declined`, `unreachable` |
| `leader_score` | integer | 0-100 |
| `lifecycle_stage` | enum | `candidate`, `gift_planned`, `gift_sent`, `feedback_collected`, `group_activated`, `promoted_to_leader`, `rejected` |
| `promoted_leader_id` | uuid nullable | Link sang `leaders.id` nếu đủ điều kiện |

### `leader_activation_tasks`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `candidate_id` | uuid | |
| `task_type` | enum | `call`, `zalo_add`, `confirm_address`, `send_gift`, `ask_feedback`, `invite_group`, `create_referral`, `event_followup` |
| `owner_user` | text | Người phụ trách |
| `due_at` | timestamp nullable | |
| `status` | enum | `todo`, `doing`, `done`, `blocked`, `cancelled` |
| `result_note` | text nullable | |

### 14.4. Quy tắc chia leader theo set

Quy tắc này dùng để điền cột `Nhóm set phù hợp` và quyết định mức chăm sóc.

| Nhóm set | Dùng cho ai | Mục tiêu | Hành động tiếp theo |
| --- | --- | --- | --- |
| `SET 5 NGƯỜI` | Quan hệ C, tệp nhỏ, chưa rõ khả năng kéo nhóm | Test phản hồi | Giao quà nhỏ, xin feedback, mời group |
| `SET 10 NGƯỜI` | Quan hệ B/C, có nhóm nhỏ hoặc team nhỏ | Test mua chung nhỏ | Tạo link/voucher thử nếu feedback tốt |
| `SET 20 NGƯỜI` | Quan hệ B, có văn phòng/team/cộng đồng rõ | Kích hoạt event nhỏ | Gợi ý mini party, lấy data người tham gia |
| `SET 30 NGƯỜI` | Quan hệ A/B, có quyền tổ chức tại văn phòng/cộng đồng | Campaign activation | Tạo campaign riêng, QR riêng, tracking riêng |
| `SET ĐẠI LÝ/LEADER` | Có khả năng bán, kéo nhóm, làm host, có network | Tuyển leader chính thức | Cấp ref code, commission rule, dashboard |
| `SET KHÁCH HÀNG CŨ` | Đã mua/đã tin brand | Kích hoạt referral/UGC | Xin feedback, mời review, referral voucher |
| `SET VVIP` | Quan hệ A, có ảnh hưởng lớn, đối tác chiến lược | Partnership | Founder chăm sóc, offer riêng, campaign riêng |

### 14.5. Công thức chấm điểm leader candidate

Gợi ý điểm 100:

| Tiêu chí | Điểm |
| --- | --- |
| Mức độ thân thiết A/B/C | A = 25, B = 15, C = 5 |
| Có thể tổ chức sự kiện | Có = 20 |
| Cho quay/chụp | Có = 15 |
| Vai trò có ảnh hưởng | Leader/admin/HR/chủ shop/trưởng nhóm = 15 |
| Quy mô set phù hợp | 30/VVIP/đại lý = 15, 20 = 10, 10 = 5 |
| Có order riêng hoặc nhu cầu rõ | Có = 10 |

Phân nhóm theo điểm:

| Điểm | Nhóm | Xử lý |
| --- | --- | --- |
| `80-100` | Priority A | Founder/lead trực tiếp chăm sóc, tạo campaign riêng |
| `60-79` | Priority B | Giao quà + mini event + QR/ref riêng |
| `40-59` | Priority C | Giao set nhỏ, đo feedback, nurture |
| `<40` | Nurture | Chưa cấp ref, chỉ giữ liên hệ/chăm sóc nhẹ |

### 14.6. Lifecycle từ candidate thành leader chính thức

```mermaid
stateDiagram-v2
  [*] --> Candidate
  Candidate --> Contacted
  Contacted --> Confirmed
  Confirmed --> GiftPlanned
  GiftPlanned --> GiftSent
  GiftSent --> FeedbackCollected
  FeedbackCollected --> GroupActivated
  GroupActivated --> PromotedToLeader
  FeedbackCollected --> Nurture
  Contacted --> Unreachable
  Confirmed --> Declined
  PromotedToLeader --> ActiveLeader
```

Điều kiện promote sang `leaders`:

- Có số điện thoại chuẩn.
- Đã confirm quan tâm hoặc nhận quà.
- Có feedback/tương tác sau activation.
- Có khả năng kéo ít nhất một nhóm nhỏ hoặc có tín hiệu bán hàng.
- Đồng ý nhận mã/ref/voucher hoặc tham gia campaign.

Khi promote:

```text
leader_activation_candidates.promoted_leader_id = leaders.id
leaders.status = active
leaders.type = leader | koc | affiliate | partner
referral_links.code = generated from leader code
campaign_id = activation campaign tương ứng
```

### 14.7. Flow task cho người phụ trách

```mermaid
sequenceDiagram
  participant Sheet as Leader Sheet
  participant Ops as Người phụ trách
  participant CRM as CRM/Leader Flow
  participant Zalo as Zalo
  participant Web as Website/PayOS
  participant Admin as Admin

  Sheet->>CRM: Import candidate + set type + owner
  CRM->>Ops: Tạo task confirm thông tin
  Ops->>Zalo: Kết bạn/nhắn xác nhận nếu phù hợp
  Ops->>CRM: Update contact_status = confirmed
  CRM->>Ops: Tạo task giao quà
  Ops->>CRM: Log feedback + media consent
  CRM->>Admin: Đề xuất promote nếu score đủ
  Admin->>CRM: Duyệt thành Leader
  CRM->>Web: Tạo ref link / QR / voucher
  Web->>CRM: Ghi lead/order theo ref
```

### 14.8. Quy tắc điền bảng thực tế

Trước khi import/chạy activation, mỗi dòng nên đủ tối thiểu:

- `Họ và tên`
- `SĐT`
- `Đơn vị / Công ty` hoặc mô tả cộng đồng
- `Nhóm set phù hợp`
- `Mức độ thân thiết`
- `Người phụ trách`
- `Trạng thái liên hệ`

Không nên giao quà hoặc cấp mã leader nếu thiếu:

- Số điện thoại.
- Người phụ trách.
- Nhóm set.
- Trạng thái confirm.

### 14.9. Output cần tạo cho mỗi leader candidate

Khi một dòng đạt trạng thái `Đã confirm`, hệ thống nên tạo:

- Task giao quà.
- Mã campaign activation.
- QR/form thu data người tham gia nếu có event.
- Kịch bản hỏi feedback.
- Kịch bản mời vào Zalo group.
- Nếu đủ điều kiện: referral code và link riêng.

Ví dụ mã:

```text
campaign = LEADER_GIFT_2026_05
leader_candidate_code = LC0001
leader_code_after_promote = LONG01
ref_link = https://bepyeuthuong.vn/?ref=LONG01&campaign=LEADER_GIFT_2026_05&source=leader_gift
```

## 15. Acceptance criteria MVP

Một đơn hàng được xem là tracking đúng khi:

- Customer vào website bằng `?ref=LONG01`.
- Hệ thống tạo attribution touchpoint.
- Customer checkout và PayOS trả payment link.
- DB có order pending với `leader_id` đúng.
- PayOS webhook `PAID` cập nhật order thành `paid`.
- DB có commission ledger `pending`.
- Admin approve được commission.
- Leader dashboard thấy đơn và hoa hồng đó.

## 16. Rủi ro kỹ thuật

| Rủi ro | Hậu quả | Kiểm soát |
| --- | --- | --- |
| Client callback bị giả | Tạo hoa hồng sai | Chỉ tin webhook/PayOS server verification |
| Webhook gửi lại nhiều lần | Trùng hoa hồng | Idempotency + unique constraint |
| Cookie mất | Không gắn được ref | Cho nhập referral/coupon ở checkout |
| Ref code sai | Mất attribution | Lưu raw query để admin tra cứu |
| Leader tự mua | Lạm dụng hoa hồng | Flag self-purchase, cần admin duyệt |
| Refund sau payout | Lỗ hoa hồng | Reversal/clawback ledger |
| Lộ data khách | Mất uy tín | Mask PII cho Leader portal |
| Bảng leader thiếu dữ liệu | Giao quà sai, không tracking được | Bắt buộc phone, owner, set, contact status trước activation |
| Promote leader quá sớm | Tạo ref/hoa hồng cho người chưa có khả năng bán | Dùng leader_score + admin approval |
| Không log media consent | Dùng feedback/hình ảnh sai quyền | `media_consent_status` bắt buộc trước khi dùng UGC |

## 17. Quyết định đề xuất

Chốt cho MVP:

- `suja-clone` là nơi bắt đầu implement tracking vì đang có storefront và PayOS.
- `ybai-clone` chỉ là reference cho portal Leader/KOC.
- Attribution dùng first-touch 30 ngày.
- Commission tính trên subtotal paid, chưa tính theo gross profit.
- Commission tạo ở trạng thái `pending`, admin duyệt thủ công.
- PayOS webhook là nguồn xác nhận thanh toán.
- Không làm multi-level commission trong MVP.
- Bảng `Trang tính1.html` là input cho `leader_activation_candidates`, không phải bảng commission chính thức.
- Chỉ promote candidate thành `leaders` sau khi có confirm/feedback/tín hiệu kéo nhóm hoặc bán hàng.
