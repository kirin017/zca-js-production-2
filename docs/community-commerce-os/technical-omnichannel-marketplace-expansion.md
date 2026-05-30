# Technical Docs - Omnichannel Marketplace & Shop Expansion

## 1. Mục tiêu

Thiết kế lớp mở rộng bán hàng đa kênh cho Community Commerce OS, bao gồm website/PayOS hiện có, Zalo OA/Zalo Shop, Shopee, TikTok Shop và các kênh bán hàng khác trong tương lai.

Mục tiêu thực tế:

- Một nơi quản lý sản phẩm, SKU, giá, tồn kho, nội dung listing và chính sách bán.
- Đồng bộ hoặc bán đồng bộ sản phẩm lên nhiều kênh.
- Gom đơn hàng từ nhiều kênh về một Order Management System.
- Tránh bán quá tồn, lệch giá, lệch trạng thái đơn, thất thoát phí/hoa hồng.
- Gắn đơn hàng với CRM, Zalo/Facebook/TikTok campaign, Leader/KOC/affiliate và CSKH sau mua.
- Đo được doanh thu, lợi nhuận, chi phí sàn, phí vận chuyển, voucher, affiliate và hoàn/hủy theo từng kênh.

Phạm vi kênh:

- Website riêng + PayOS.
- Zalo OA/Zalo Shop/Zalo Mini App.
- Shopee.
- TikTok Shop.
- Marketplace tương lai: Lazada, Tiki, GrabFood/ShopeeFood/BeFood, POS/offline, B2B/corporate order.

## 2. Nguyên tắc thiết kế

### 2.1. Website/CRM là lõi, sàn là kênh bán

Không nên để Shopee/TikTok Shop/Zalo Shop trở thành source of truth riêng biệt. Mỗi sàn chỉ nên là một kênh bán có adapter.

Source of truth đề xuất:

- Product master.
- SKU master.
- Cost/BOM.
- Inventory/reservation.
- Customer/CRM.
- Campaign/attribution.
- Order hub.
- Commission ledger.
- Finance reconciliation.

```mermaid
flowchart LR
  Product[Product / SKU Master] --> Listing[Channel Listing Manager]
  Inventory[Central Inventory] --> Listing
  Listing --> Website[Website + PayOS]
  Listing --> Zalo[Zalo OA / Zalo Shop / Mini App]
  Listing --> Shopee[Shopee Shop]
  Listing --> TikTok[TikTok Shop]
  Listing --> Other[Future Marketplaces]

  Website --> Orders[Order Hub]
  Zalo --> Orders
  Shopee --> Orders
  TikTok --> Orders
  Other --> Orders

  Orders --> Reserve[Inventory Reservation]
  Orders --> Fulfillment[Fulfillment / Production]
  Orders --> Finance[Fees / Settlement / P&L]
  Orders --> CRM[CRM / CSKH / Retention]
  Orders --> Commission[Leader / KOC Commission]
```

### 2.2. Mở rộng theo adapter, không viết logic riêng cho từng sàn

Mỗi kênh có rule riêng, nhưng luồng lõi nên giống nhau:

```text
Product master -> Channel listing -> Order import -> Inventory reservation
-> Fulfillment -> Payment/settlement -> CRM -> Report
```

Adapter của mỗi kênh chỉ xử lý:

- Auth/API/CSV/manual import.
- Mapping category/attribute.
- Mapping order status.
- Mapping fee/settlement.
- Mapping customer identity theo dữ liệu được phép lấy.
- Mapping chat/review nếu có quyền truy cập.

### 2.3. Healthy/F&B phải có channel eligibility

Sản phẩm healthy/F&B có hạn dùng, điều kiện bảo quản và rủi ro claim sức khỏe. Không phải SKU nào cũng bán được trên mọi sàn.

Ví dụ:

| SKU | Website | Zalo | Shopee | TikTok Shop | Ghi chú |
| --- | --- | --- | --- | --- | --- |
| Nước ép detox tươi | Có | Có | Cẩn trọng | Cẩn trọng | Cần lạnh, hạn ngắn, phù hợp nội thành |
| Ginger shot | Có | Có | Có nếu đóng gói/hạn dùng ổn | Có nếu đạt chính sách | Cần nhãn, hạn dùng, thành phần rõ |
| Sữa hạt tươi | Có | Có | Cẩn trọng | Cẩn trọng | Rủi ro vận chuyển xa |
| Yến mạch ủ | Có | Có | Có thể | Có thể | Tùy hạn dùng/bảo quản |
| Granola/đồ khô | Có | Có | Rất phù hợp | Rất phù hợp | Nên ưu tiên lên sàn |
| Combo challenge nội thành | Có | Có | Không ưu tiên | Không ưu tiên | Phù hợp CRM/Zalo/website hơn |

## 3. Vai trò từng kênh

### 3.1. Website riêng + PayOS

Vai trò:

- Kênh kiểm soát cao nhất.
- Nơi chạy campaign, landing page, quiz, bundle, membership, challenge.
- Tính attribution Leader/KOC rõ nhất.
- Dễ tối ưu conversion, upsell, CRM, remarketing.
- PayOS xử lý thanh toán trực tiếp.

Nên ưu tiên:

- Combo challenge.
- Membership/subscription.
- Bundle riêng.
- Order nội thành.
- Campaign có dữ liệu khách hàng đầy đủ.

### 3.2. Zalo OA / Zalo Shop / Zalo Mini App

Vai trò:

- Kênh chăm sóc và chuyển đổi gần khách hàng Việt.
- Phù hợp với khách đã tương tác Zalo, group, OA, broadcast, chatbot.
- Phù hợp nhắc mua lại, trạng thái đơn, voucher, chăm sóc sau mua.

Theo nguồn chính thức, Zalo OA OpenAPI hỗ trợ doanh nghiệp tích hợp OA với hệ thống nội bộ/third-party, quản lý nhiều OA, nhắn tin UID, tạo/xuất bản nội dung, quản lý OA, quản lý thông tin người dùng và webhook. Với phần shop/order cụ thể, cần kiểm tra quyền API thực tế theo OA/tài khoản/đối tác; MVP nên chuẩn bị cả đường manual/CSV/third-party POS nếu API shop chưa đủ.

Luồng đề xuất:

```mermaid
flowchart TD
  A[Zalo OA / Shop / Mini App] --> B[Customer chat / product inquiry]
  B --> C[Zalo CRM]
  C --> D{Checkout path}
  D -- Website checkout --> E[Website + PayOS]
  D -- Zalo order/manual --> F[Order Hub]
  D -- Mini App checkout --> G[Mini App / Payment adapter]
  E --> F
  G --> F
  F --> H[CSKH / ZNS / OA follow-up]
```

Nên dùng cho:

- Product catalog nhẹ.
- Chat tư vấn.
- Voucher/membership.
- Nhắc mua lại.
- Theo dõi đơn.
- Chuyển khách vào challenge/community.

### 3.3. Shopee

Vai trò:

- Kênh marketplace để lấy demand có sẵn.
- Tăng trust với khách thích mua qua sàn.
- Phù hợp sản phẩm đóng gói, hạn dùng rõ, vận chuyển được.
- Có thể chạy voucher, flash sale, shop ads, livestream, affiliate của sàn.

Theo hướng tích hợp chuẩn, Shopee Open Platform thường dùng cho seller operations như product/item, orders, logistics, returns/refunds, shop info, promotions/finance tùy quyền. Marketplace data và competitor intelligence không nên dựa vào API chính thức seller.

Nên ưu tiên SKU:

- Đồ khô.
- Combo đóng gói.
- Ginger shot nếu logistics phù hợp.
- Sản phẩm có hạn dùng đủ dài.
- Sample kit không cần lạnh.

Không nên ưu tiên ngay:

- Nước ép tươi giao trong ngày.
- Sữa hạt hạn rất ngắn.
- Combo cần tư vấn/challenge phức tạp.

### 3.4. TikTok Shop

Vai trò:

- Kênh social commerce gắn trực tiếp với video, live, creator/KOC.
- Phù hợp sản phẩm dễ demo, dễ review, dễ tạo impulse purchase.
- Có affiliate/creator ecosystem, livestream, shop product card.

TikTok Shop Open API/Partner Center thường xoay quanh shop authorization, products, orders, logistics, finance/settlements tùy scope. TikTok Content Posting API cũng có luồng đăng nội dung chính thức, nhưng TikTok Shop commerce API là một lớp riêng trong Partner Center.

Nên ưu tiên:

- Sản phẩm có visual tốt.
- Sản phẩm có routine/review rõ.
- Bundle giá dễ mua.
- SKU phù hợp affiliate/livestream.

Không nên để TikTok Shop là nơi test sản phẩm chưa ổn về nhãn, chính sách, tồn kho hoặc giao hàng. Sàn có thể phạt hoặc giảm hiển thị khi hủy/ship trễ/vi phạm.

### 3.5. Các kênh tương lai

| Kênh | Vai trò | Khi nào mở |
| --- | --- | --- |
| Lazada | Marketplace bổ sung | Khi Shopee SKU/ops ổn |
| Tiki | Trust/channel premium | Khi có SKU đóng gói rõ |
| GrabFood/ShopeeFood/BeFood | F&B giao nhanh nội thành | Khi có bếp/sản xuất ổn định |
| POS/offline | Mini party, event, cửa hàng | Khi có activation nhiều |
| B2B/corporate | Văn phòng, trường học, gym | Khi có leader/corporate pipeline |

## 4. Kiến trúc Order & Marketplace Hub

```mermaid
flowchart TD
  subgraph Core[Community Commerce Core]
    P[Product Master]
    S[SKU / Variant / BOM]
    I[Inventory & Batch]
    C[CRM]
    Campaign[Campaign / Attribution]
    OMS[Order Hub / OMS]
    Finance[Finance / Settlement]
    CSKH[CSKH / Ticket]
  end

  subgraph Channels[Sales Channels]
    Web[Website + PayOS]
    Zalo[Zalo OA / Shop / Mini App]
    Shopee[Shopee]
    TT[TikTok Shop]
    Future[Future Marketplaces]
  end

  P --> S
  S --> I
  S --> Listing[Listing Manager]
  Listing --> Web
  Listing --> Zalo
  Listing --> Shopee
  Listing --> TT
  Listing --> Future

  Web --> OMS
  Zalo --> OMS
  Shopee --> OMS
  TT --> OMS
  Future --> OMS

  OMS --> I
  OMS --> C
  OMS --> Campaign
  OMS --> Finance
  OMS --> CSKH
```

## 5. Data model

```mermaid
erDiagram
  PRODUCT ||--o{ SKU : has
  SKU ||--o{ CHANNEL_LISTING : listed_as
  CHANNEL ||--o{ CHANNEL_ACCOUNT : owns
  CHANNEL_ACCOUNT ||--o{ CHANNEL_LISTING : publishes
  CHANNEL_LISTING ||--o{ CHANNEL_INVENTORY : stocks
  CHANNEL ||--o{ CHANNEL_ORDER : receives
  CHANNEL_ORDER ||--o{ CHANNEL_ORDER_ITEM : contains
  SKU ||--o{ CHANNEL_ORDER_ITEM : sold_as
  CHANNEL_ORDER ||--o{ OMS_ORDER : normalized_to
  OMS_ORDER ||--o{ OMS_ORDER_ITEM : contains
  OMS_ORDER ||--o{ PAYMENT_OR_SETTLEMENT : paid_by
  OMS_ORDER ||--o{ FULFILLMENT_TASK : fulfilled_by
  OMS_ORDER ||--o{ COMMISSION_LEDGER : may_create
  CRM_CONTACT ||--o{ OMS_ORDER : places

  PRODUCT {
    string id
    string name
    string category
    string brand
    string claim_policy
  }

  SKU {
    string id
    string product_id
    string sku_code
    string variant
    number cost
    number shelf_life_days
    string storage_requirement
  }

  CHANNEL_LISTING {
    string id
    string channel_account_id
    string sku_id
    string external_listing_id
    string title
    string status
    number price
  }

  CHANNEL_ORDER {
    string id
    string channel
    string external_order_id
    string status
    number gross_amount
    string imported_at
  }
```

### 5.1. `channels`

| Field | Ý nghĩa |
| --- | --- |
| `channel_id` | `website`, `zalo_shop`, `shopee`, `tiktok_shop`, `lazada`, `offline` |
| `channel_type` | owned, social_shop, marketplace, food_delivery, offline, b2b |
| `integration_mode` | api, csv, manual, third_party_connector, non_official |
| `risk_level` | low, medium, high |
| `status` | planned, active, paused, disabled |

### 5.2. `channel_accounts`

| Field | Ý nghĩa |
| --- | --- |
| `channel_account_id` | ID nội bộ |
| `channel_id` | Kênh |
| `shop_name` | Tên shop/OA |
| `external_shop_id` | ID shop nếu có |
| `auth_status` | connected, expired, pending, manual |
| `owner_team` | Team phụ trách |
| `settlement_cycle` | daily, weekly, biweekly, monthly |
| `health_status` | healthy, warning, restricted, disabled |

### 5.3. `channel_listings`

| Field | Ý nghĩa |
| --- | --- |
| `listing_id` | ID nội bộ |
| `channel_account_id` | Shop/kênh |
| `sku_id` | SKU master |
| `external_listing_id` | ID sản phẩm trên sàn |
| `title` | Tên listing theo sàn |
| `description` | Mô tả theo sàn |
| `category_path` | Category mapping |
| `price` | Giá bán |
| `sale_price` | Giá khuyến mãi |
| `stock_policy` | shared, reserved, manual |
| `listing_status` | draft, pending_review, active, rejected, paused |
| `claim_review_status` | pending, approved, blocked |

### 5.4. `channel_orders`

| Field | Ý nghĩa |
| --- | --- |
| `channel_order_id` | ID nội bộ |
| `channel_id` | Kênh |
| `external_order_id` | ID đơn trên sàn |
| `external_status` | Trạng thái gốc |
| `normalized_status` | Trạng thái chuẩn |
| `buyer_channel_id` | ID khách trên kênh nếu có |
| `gross_amount` | Tổng tiền trước phí |
| `discount_amount` | Voucher/discount |
| `shipping_fee` | Phí ship khách trả |
| `channel_fee_estimate` | Phí sàn dự kiến |
| `affiliate_fee_estimate` | Phí affiliate nếu có |
| `imported_at` | Thời gian import |
| `oms_order_id` | Order chuẩn hóa |

### 5.5. `settlements`

| Field | Ý nghĩa |
| --- | --- |
| `settlement_id` | ID nội bộ |
| `channel_id` | Kênh |
| `external_settlement_id` | ID đối soát |
| `period_start`, `period_end` | Kỳ đối soát |
| `gross_revenue` | Doanh thu gộp |
| `platform_fee` | Phí sàn |
| `payment_fee` | Phí thanh toán |
| `shipping_subsidy` | Trợ giá ship |
| `voucher_cost` | Voucher do shop chịu |
| `affiliate_fee` | Affiliate/creator commission |
| `refund_amount` | Hoàn/hủy |
| `net_payout` | Tiền thực nhận |
| `reconciliation_status` | pending, matched, mismatch, closed |

## 6. Catalog và listing workflow

### 6.1. Product master

Một sản phẩm chuẩn cần có:

- Tên sản phẩm.
- SKU/variant.
- Thành phần.
- Khối lượng/dung tích.
- Hạn dùng.
- Điều kiện bảo quản.
- Giá cost.
- Giá bán đề xuất.
- Giá tối thiểu sau voucher.
- Hình ảnh/video.
- Claim được phép nói.
- Claim phải tránh.
- Channel eligibility.

### 6.2. Listing flow

```mermaid
sequenceDiagram
  participant PM as Product Master
  participant Review as Content/Claim Review
  participant LM as Listing Manager
  participant Channel as Channel Adapter
  participant Shop as Marketplace/Shop

  PM->>Review: Chuẩn hóa thông tin SKU + ảnh + claim
  Review->>LM: Duyệt listing base
  LM->>LM: Map category/attribute theo kênh
  LM->>Channel: Create/update listing job
  Channel->>Shop: API/CSV/manual publish
  Shop-->>Channel: Listing status
  Channel-->>LM: active/rejected/pending
```

### 6.3. Listing content theo kênh

| Kênh | Nội dung ưu tiên |
| --- | --- |
| Website | Story, bundle, upsell, landing dài, membership |
| Zalo Shop/OA | Mô tả ngắn, tư vấn chat, voucher, catalog dễ gửi |
| Shopee | Title SEO, ảnh rõ, thông tin đóng gói, voucher, logistics |
| TikTok Shop | Video/demo, creator brief, live script, product card |
| Food delivery | Menu ngắn, ảnh thật, thời gian chuẩn bị, khu vực giao |

## 7. Inventory và reservation

### 7.1. Vấn đề cần tránh

- Website bán hết nhưng Shopee vẫn còn tồn.
- TikTok live nổ đơn nhưng kho không đủ.
- Sản phẩm hạn ngắn bị đẩy lên sàn vận chuyển xa.
- Batch gần hết hạn không được ưu tiên xuất.
- Voucher/livestream làm giá bán dưới cost.

### 7.2. Central inventory

Tồn kho nên chia:

- `on_hand`: tồn thực tế.
- `reserved`: đã giữ cho đơn.
- `available_to_sell`: có thể bán.
- `channel_allocated`: phân bổ cho từng kênh.
- `safety_stock`: tồn an toàn.
- `batch_expiry`: theo lô/hạn dùng.

```mermaid
flowchart LR
  A[Order imported] --> B{Stock available?}
  B -- Có --> C[Reserve stock]
  C --> D[Create fulfillment task]
  D --> E[Pack / produce / ship]
  B -- Không --> F[Exception queue]
  F --> G[Restock / cancel / substitute / contact customer]
```

### 7.3. Channel stock policy

| Policy | Khi dùng |
| --- | --- |
| Shared stock | Website/Zalo có sync nhanh |
| Reserved per channel | Shopee/TikTok live campaign, flash sale |
| Manual stock | Khi chưa có API ổn định |
| Buffer stock | SKU hạn ngắn hoặc dễ hết |

## 8. Order lifecycle

### 8.1. Normalized order status

| Normalized status | Ý nghĩa |
| --- | --- |
| `pending_payment` | Chờ thanh toán |
| `paid` | Đã thanh toán |
| `confirmed` | Đã xác nhận |
| `reserved` | Đã giữ tồn |
| `ready_to_fulfill` | Sẵn sàng chuẩn bị |
| `packed` | Đã đóng gói |
| `shipped` | Đã giao vận |
| `delivered` | Giao thành công |
| `cancelled` | Hủy |
| `returned` | Trả hàng |
| `refunded` | Hoàn tiền |
| `exception` | Cần xử lý |

### 8.2. Order ingest flow

```mermaid
sequenceDiagram
  participant Channel as Sales Channel
  participant Adapter as Channel Adapter
  participant OMS as Order Hub
  participant Inv as Inventory
  participant Ops as Operations
  participant CRM as CRM

  Channel->>Adapter: New/updated order
  Adapter->>OMS: Normalize status + items + buyer data
  OMS->>Inv: Reserve stock
  Inv-->>OMS: Reserved / insufficient
  OMS->>Ops: Create fulfillment task
  OMS->>CRM: Upsert customer/order timeline
  Ops->>Channel: Update ship/tracking if allowed
```

### 8.3. Kênh tự thanh toán vs PayOS

| Kênh | Payment source |
| --- | --- |
| Website | PayOS |
| Zalo OA chat -> website | PayOS |
| Zalo Shop/Mini App | Tùy setup: PayOS/ZaloPay/manual/COD |
| Shopee | Shopee settlement |
| TikTok Shop | TikTok Shop settlement |
| Offline | Cash/bank transfer/POS/PayOS QR |

Order Hub không nên ép tất cả thanh toán qua PayOS. PayOS là adapter cho owned checkout; marketplace có settlement riêng.

## 9. Finance và reconciliation

Marketplace lời/lỗ phải tính sau phí.

Cần gom:

- Giá bán.
- Voucher shop chịu.
- Voucher sàn chịu.
- Phí sàn.
- Phí thanh toán.
- Phí vận chuyển shop chịu.
- Trợ giá ship.
- Affiliate/creator commission.
- Hoàn/hủy/trả hàng.
- Cost hàng hóa.
- Cost đóng gói.
- Cost vận hành.

```mermaid
flowchart TD
  A[Channel settlement file/API] --> B[Import settlement]
  B --> C[Match with OMS orders]
  C --> D{Matched?}
  D -- Có --> E[Calculate net profit]
  D -- Không --> F[Reconciliation exception]
  E --> G[Channel P&L dashboard]
  F --> H[Finance review]
```

KPI tài chính theo kênh:

- Gross revenue.
- Net payout.
- Gross margin.
- Contribution margin.
- Voucher cost.
- Platform fee rate.
- Shipping subsidy.
- Return/refund rate.
- Profit/order.
- Profit/SKU/channel.

## 10. CRM, customer identity và dữ liệu khách

### 10.1. Marketplace customer data bị giới hạn

Shopee/TikTok Shop thường giới hạn dữ liệu khách theo chính sách nền tảng. Không nên giả định luôn lấy được đầy đủ số điện thoại/email hoặc dùng được ngoài mục đích xử lý đơn.

CRM nên lưu:

- `channel_customer_id`
- `display_name`
- `masked_phone` nếu chỉ có masked.
- `shipping_region`
- `order_history`
- `consent_status`
- `crm_contact_id` nếu khách tự opt-in qua Zalo/website/form.

### 10.2. Handoff từ marketplace sang owned CRM

Không kéo khách ra ngoài bằng cách vi phạm chính sách sàn. Nên dùng:

- Insert card trong gói hàng với QR bảo hành/chăm sóc/challenge.
- Voucher lần sau trên website/Zalo nếu chính sách cho phép.
- Hướng dẫn tham gia group/challenge tự nguyện.
- CSKH sau mua trong phạm vi kênh cho phép.

Flow:

```mermaid
flowchart LR
  A[Marketplace order] --> B[Package insert / QR]
  B --> C[Customer opt-in]
  C --> D[Website / Zalo / Form]
  D --> E[CRM Contact]
  E --> F[Retention / Membership / Referral]
```

## 11. Leader/KOC/Affiliate trên sàn

### 11.1. Vấn đề attribution

Nếu đơn đi qua marketplace, attribution không còn sạch như website.

Các cách gắn:

- TikTok Shop creator/affiliate data nếu có trong export/API.
- Shopee affiliate/campaign/voucher nếu có report.
- Mã voucher riêng cho leader.
- Link sản phẩm riêng theo campaign.
- QR/landing trung gian dẫn về sàn.
- Manual import report từ sàn.

### 11.2. Commission rule

Không nên trả hoa hồng hai lần.

Rule đề xuất:

```text
Nếu đơn đã bị sàn trừ creator/affiliate commission:
  commission_external_paid = true
  không tạo internal commission, hoặc chỉ tạo bonus nếu campaign cho phép

Nếu leader kéo khách bằng voucher/ref riêng nhưng sàn không tự trả:
  tạo internal commission ledger dựa trên net revenue sau phí sàn

Nếu không xác định được attribution:
  đưa vào exception queue để admin duyệt
```

### 11.3. Data cần lưu

| Field | Ý nghĩa |
| --- | --- |
| `channel_affiliate_id` | ID creator/affiliate trên sàn |
| `leader_id` | Leader nội bộ nếu map được |
| `voucher_code` | Mã voucher |
| `campaign_id` | Campaign |
| `external_commission_amount` | Hoa hồng sàn đã trừ |
| `internal_commission_amount` | Hoa hồng nội bộ |
| `commission_basis` | gross, net_after_fees, fixed |
| `approval_status` | pending, approved, rejected |

## 12. Chat, review và CSKH đa kênh

Nguồn CSKH:

- Website chat/form.
- Zalo OA/chatbot.
- Shopee chat/review.
- TikTok Shop chat/review/comment.
- Facebook/TikTok social comment.

Tất cả nên gom về ticket:

```mermaid
flowchart TD
  A[Channel message/review] --> B[Import or manual log]
  B --> C[CSKH ticket]
  C --> D{Topic}
  D -- hỏi sản phẩm --> E[Sales script]
  D -- đơn hàng --> F[Order lookup]
  D -- lỗi sản phẩm --> G[Quality ticket]
  D -- hoàn/hủy --> H[Return/refund flow]
  D -- feedback tốt --> I[UGC consent request]
```

## 13. Promotion engine

### 13.1. Promotion types

- Voucher website.
- PayOS payment promo.
- Zalo OA voucher.
- Shopee voucher.
- TikTok Shop voucher.
- Flash sale.
- Bundle.
- Free shipping.
- Livestream deal.
- Affiliate/creator deal.
- Membership credit.

### 13.2. Profit guard

Không cho chạy promotion nếu giá sau phí thấp hơn ngưỡng.

```text
net_price =
  sale_price
  - shop_voucher
  - platform_fee
  - payment_fee
  - affiliate_fee
  - shipping_subsidy

net_margin = net_price - cogs - packaging_cost - ops_cost

Nếu net_margin < min_margin:
  block hoặc require owner approval
```

## 14. Live commerce

Kênh live:

- TikTok Live.
- Shopee Live.
- Facebook Live.
- Zalo/Zoom/private community live.

Live commerce cần chuẩn bị:

- Product set.
- Stock allocation.
- Voucher/code.
- Script.
- Host/creator.
- Comment keyword.
- FAQ.
- Post-live order reconciliation.

```mermaid
flowchart LR
  A[Live plan] --> B[Reserve stock]
  B --> C[Publish product deals]
  C --> D[Live session]
  D --> E[Orders / comments / leads]
  E --> F[Order Hub]
  E --> G[CRM follow-up]
  F --> H[Post-live P&L]
```

## 15. Integration modes

### 15.1. API-first

Dùng khi:

- Shop đủ điều kiện API.
- API ổn định.
- Có quyền product/order/logistics/finance.
- Cần scale.

### 15.2. CSV/manual-first

Dùng khi:

- Chưa có API.
- API chưa được cấp quyền.
- Kênh mới test.
- Dữ liệu nhỏ.
- Cần vận hành nhanh.

### 15.3. Third-party connector

Dùng khi:

- Muốn đi nhanh hơn tự viết.
- Nền tảng đã có connector Shopee/TikTok Shop/Zalo.
- Chấp nhận phí và giới hạn tùy connector.

### 15.4. Non-official adapter

Dùng cẩn trọng khi:

- Không có API chính thức.
- Chỉ dùng để import/export hoặc thao tác bán tự động.
- Có audit log, quota, human monitoring.
- Không xử lý dữ liệu nhạy cảm ngoài phạm vi cần thiết.

## 16. Roadmap triển khai

### Phase 1 - Chuẩn hóa sản phẩm và channel eligibility

Mục tiêu:

- SKU nào bán ở kênh nào.
- SKU nào cần lạnh/hạn ngắn.
- SKU nào đủ điều kiện sàn.
- Claim nào được dùng.

Deliverables:

- Product master.
- SKU master.
- Channel eligibility matrix.
- Listing content base.

### Phase 2 - Order Hub manual MVP

Mục tiêu:

- Gom đơn website, Zalo, Shopee, TikTok Shop bằng CSV/manual.
- Chuẩn hóa order status.
- Trừ tồn/reserve cơ bản.
- Báo cáo doanh thu theo kênh.

Deliverables:

- `channels`
- `channel_accounts`
- `channel_orders`
- `oms_orders`
- CSV import templates.

### Phase 3 - Inventory và fulfillment

Mục tiêu:

- Có tồn trung tâm.
- Có batch/hạn dùng.
- Có phân bổ tồn theo kênh.
- Có fulfillment task.

Deliverables:

- Inventory ledger.
- Reservation logic.
- Pick/pack checklist.
- Exception queue.

### Phase 4 - Listing và order API adapters

Mục tiêu:

- Kết nối API khi đủ điều kiện.
- Đồng bộ listing/stock/order tự động hơn.

Deliverables:

- Shopee adapter.
- TikTok Shop adapter.
- Zalo OA/Mini App adapter hoặc third-party connector.
- Webhook/polling jobs.

### Phase 5 - Finance reconciliation

Mục tiêu:

- Tính lời thật theo kênh.
- Import settlement.
- Match order.
- Báo cáo phí/voucher/affiliate.

Deliverables:

- Settlement import.
- Fee mapping.
- Channel P&L dashboard.
- Commission reconciliation.

### Phase 6 - Marketplace growth

Mục tiêu:

- Chạy voucher, live, affiliate, creator, bundle.
- Tối ưu sản phẩm/giá/nội dung theo kênh.

Deliverables:

- Promotion engine.
- Live commerce playbook.
- Creator/affiliate report.
- SKU/channel winner report.

## 17. MVP 30 ngày

Tuần 1:

- Chốt 10-20 SKU có khả năng bán đa kênh.
- Tạo channel eligibility matrix.
- Chuẩn hóa ảnh, mô tả, thành phần, hạn dùng, bảo quản.
- Tạo bảng `channels`, `channel_accounts`, `channel_listings`.

Tuần 2:

- Setup hoặc rà soát Zalo OA/Zalo Shop, Shopee, TikTok Shop.
- Đưa 5 SKU phù hợp nhất lên từng kênh bằng manual/CSV.
- Thiết lập tracking: mã SKU, mã campaign, voucher riêng.
- Tạo quy trình nhập đơn thủ công về Order Hub.

Tuần 3:

- Chạy campaign nhỏ: website + Zalo + Shopee + TikTok Shop.
- Import đơn hằng ngày.
- Đối soát tồn và đơn.
- Ghi phí/voucher/ship/hoàn hủy.

Tuần 4:

- Báo cáo SKU/kênh thắng.
- Chọn adapter API ưu tiên.
- Chốt playbook đóng gói/giao hàng cho từng SKU.
- Tạo roadmap automation 60-90 ngày.

## 18. API/tool cần bổ sung

```text
omni_import_channels
omni_import_channel_accounts
omni_create_channel_listing
omni_sync_product_catalog
omni_update_channel_stock
omni_import_channel_orders
omni_normalize_order_status
omni_reserve_inventory
omni_create_fulfillment_task
omni_import_settlements
omni_reconcile_channel_fees
omni_import_channel_reviews
omni_import_channel_chats
omni_create_cskh_ticket
omni_map_channel_customer_to_crm
omni_calculate_channel_profit
omni_calculate_marketplace_commission
omni_channel_health_report
```

## 19. Câu hỏi cần chốt tiếp

- SKU nào đủ hạn dùng/đóng gói để bán Shopee và TikTok Shop?
- Zalo hiện dùng OA nào, đã có Cửa hàng/OA Shop chưa?
- Shopee/TikTok Shop đã mở shop chưa hay đang chuẩn bị giấy tờ?
- Có muốn dùng TikTok Shop Affiliate/Creator ngay không?
- Có đội đóng gói/giao hàng riêng hay dùng logistics của sàn?
- Tồn kho hiện quản lý theo batch/hạn dùng chưa?
- Muốn import đơn bằng CSV trước hay làm API adapter ngay?
- Định nghĩa lợi nhuận tối thiểu theo SKU/kênh là bao nhiêu?
- Chính sách khách từ sàn chuyển sang Zalo/CRM sẽ làm bằng QR trong gói hàng hay voucher bảo hành/challenge?

## 20. Nguồn tham khảo đã kiểm tra

- Zalo OA OpenAPI: https://oa.zaloapp.com/home/function/extension?type=open-api
- Zalo Developers: https://developers.zalo.me
- Shopee Open Platform: https://open.shopee.com
- TikTok Shop Partner Center docs: https://partner.tiktokshop.com
- TikTok for Developers - Content Posting API: https://developers.tiktok.com/doc/content-posting-api-get-started
- TikTok Shop Open Platform Services Agreement: https://sf16-sg.tiktokcdn.com/obj/eden-sg/nupxuldvi/open/tt_files/TikTok_Shop_Open_Platform_Services_Agreement.pdf
