# Tầm Nhìn Đa Kênh, Độ Phủ Thương Hiệu Và Hệ Thống Vận Hành

## 1. Mục tiêu

Tài liệu này mô tả bức tranh lớn của Community Commerce OS khi mở rộng từ một mô hình bán hàng nội bộ thành một hệ thống vận hành đa kênh có độ phủ thương hiệu, nội dung, cộng đồng, bán hàng, chăm sóc khách hàng và đo lường doanh thu/lợi nhuận.

Mục tiêu không phải chỉ là "có mặt ở nhiều kênh", mà là xây một hệ thống trong đó:

- Mỗi kênh có vai trò rõ ràng.
- Mỗi nội dung/campaign có tracking.
- Mỗi khách hàng có thể được nhận diện và chăm sóc qua nhiều điểm chạm.
- Mỗi đơn hàng được gom về một order/finance core.
- Mỗi leader/KOC/đối tác có thể được đo đóng góp.
- Mỗi kênh vệ tinh hỗ trợ brand chính thay vì làm loãng thương hiệu.

Định nghĩa ngắn:

> Độ phủ thương hiệu là khả năng xuất hiện đúng nơi, đúng ngữ cảnh, đúng thông điệp, đủ lặp lại để khách nhớ, tin, thử, mua lại và giới thiệu.

## 2. Tư duy cốt lõi

### 2.1. Đa kênh không phải đăng cùng một bài khắp nơi

Đa kênh đúng nghĩa là:

- Facebook tạo social proof, cộng đồng, bài viết dài, group, comment lead.
- TikTok tạo video discovery, trend, creator/KOC, live commerce.
- Zalo tạo quan hệ gần, chat, group, chăm sóc, nhắc mua lại.
- Website/PayOS tạo checkout kiểm soát được và attribution rõ.
- Shopee/TikTok Shop/Zalo Shop tạo điểm mua tiện và trust marketplace.
- Leader/KOC tạo phân phối qua niềm tin cá nhân.
- Offline/event tạo trải nghiệm thử thật và kéo dữ liệu đầu vào.

### 2.2. Độ phủ phải có tầng

Không phải mọi tài sản đều đại diện trực tiếp cho brand chính. Cần chia tầng:

| Tầng | Vai trò | Ví dụ |
| --- | --- | --- |
| Brand core | Niềm tin chính thức | Bếp Yêu Thương, website, fanpage chính, TikTok chính |
| Product line | Định vị sản phẩm | Ginger shot, detox, sữa hạt, smoothie |
| Niche satellites | Bám từng pain point/ngách | Healthy Office, Bữa Sáng Lành, Giảm Thèm Ngọt |
| Campaign/project | Kéo hành động ngắn hạn | Detox 7 ngày, Hộp Quà Bí Mật, Mua Chung Văn Phòng |
| Partner/leader | Phân phối qua người/cộng đồng | KOC, leader văn phòng, spa/gym/cafe |
| Customer/UGC | Social proof thật | Feedback, check-in, video khách hàng |

### 2.3. Hệ thống vận hành là "control tower"

Các kênh bên ngoài có thể rất nhiều, nhưng bên trong phải có một control tower:

- Product/SKU master.
- Content library.
- Campaign manager.
- Channel/asset registry.
- CRM.
- Order hub.
- Inventory.
- Finance/reconciliation.
- CSKH/ticket.
- Dashboard.
- Approval/risk center.

Nếu không có control tower, hệ thống sẽ rơi vào trạng thái:

- Nhiều page/account nhưng không biết page nào tạo đơn.
- Nhiều video viral nhưng không biết video nào có lợi nhuận.
- Nhiều leader nhưng không biết ai thật sự kéo khách.
- Nhiều sàn bán nhưng không biết lời/lỗ sau phí.
- Nhiều khách nhưng chăm sóc trùng, bỏ sót hoặc mất data.

## 3. Bản đồ hệ sinh thái đa kênh

```mermaid
flowchart TB
  subgraph Brand["Brand Core"]
    MainBrand["Bếp Yêu Thương / Healthy Brand"]
    Website["Website + PayOS"]
    MainSocial["Fanpage/TikTok chính"]
    ZaloOA["Zalo OA / Zalo Group chính"]
  end

  subgraph Discovery["Discovery & Viral"]
    Facebook["Facebook Pages / Groups"]
    TikTok["TikTok Channels / Reels"]
    IG["Instagram / Threads"]
    SEO["SEO / Blog / Search"]
    ViralVideo["Viral Video Remake Engine"]
  end

  subgraph Community["Community & Relationship"]
    ZaloGroups["Zalo Groups"]
    FBGroups["Facebook Groups"]
    Membership["Challenge / Membership"]
    Events["Offline Activation / Mini Party"]
  end

  subgraph Commerce["Commerce Channels"]
    WebCheckout["Website Checkout"]
    ZaloShop["Zalo Shop / Mini App"]
    Shopee["Shopee"]
    TikTokShop["TikTok Shop"]
    B2B["B2B / Office / Corporate"]
  end

  subgraph People["Human Distribution"]
    Leader["Leader văn phòng"]
    KOC["KOC / Creator"]
    Partner["Đối tác spa/gym/cafe"]
    CustomerUGC["Khách hàng / UGC"]
  end

  subgraph Core["Operating Core"]
    CRM["CRM"]
    OrderHub["Order Hub"]
    Inventory["Inventory / Batch"]
    Finance["Finance / Profit"]
    ContentOps["Content & Campaign Ops"]
    CSKH["CSKH / Ticket"]
    Dashboard["Dashboard"]
  end

  MainBrand --> Website
  MainBrand --> MainSocial
  MainBrand --> ZaloOA

  Discovery --> Community
  Discovery --> Commerce
  People --> Discovery
  People --> Community
  People --> Commerce

  Website --> WebCheckout
  ZaloOA --> ZaloShop
  TikTok --> TikTokShop
  Facebook --> WebCheckout
  Events --> ZaloGroups
  Events --> WebCheckout

  WebCheckout --> OrderHub
  ZaloShop --> OrderHub
  Shopee --> OrderHub
  TikTokShop --> OrderHub
  B2B --> OrderHub

  Community --> CRM
  Discovery --> ContentOps
  CRM --> CSKH
  OrderHub --> CRM
  OrderHub --> Inventory
  OrderHub --> Finance
  ContentOps --> Dashboard
  CRM --> Dashboard
  Finance --> Dashboard
```

## 4. Độ phủ thương hiệu theo tầng

### 4.1. Brand coverage ladder

```mermaid
flowchart TD
  A[Khách thấy một nội dung] --> B[Nhận ra chủ đề/ngách]
  B --> C[Nhớ tên brand hoặc kênh]
  C --> D[Tin vì thấy lặp lại ở nhiều điểm chạm]
  D --> E[Thử sản phẩm / vào group / hỏi giá]
  E --> F[Mua lần đầu]
  F --> G[Được chăm sóc sau mua]
  G --> H[Mua lại / tham gia challenge]
  H --> I[Giới thiệu bạn bè / thành leader]
```

### 4.2. Coverage matrix

| Tầng phủ | Tài sản | Nội dung chính | KPI |
| --- | --- | --- | --- |
| Nhận biết | TikTok/Facebook vệ tinh, video trend, group public | Hook, pain point, trend, routine | Reach, view, engagement |
| Ghi nhớ | Page chính, TikTok chính, brand story | Câu chuyện, quy trình, feedback, founder | Follower, profile visit, search brand |
| Tin tưởng | Website, review, UGC, partner, leader | Social proof, feedback, behind the scenes | Click, save, comment intent |
| Chuyển đổi | Landing, PayOS, Shopee, TikTok Shop, Zalo Shop | Offer, combo, voucher, checkout | Lead, paid order, conversion |
| Giữ chân | Zalo group, membership, CSKH, CRM | Follow-up, check-in, nhắc mua lại | Repeat, LTV, retention |
| Lan truyền | UGC, referral, leader, KOC | Review, challenge, mua chung | Referral, leader activation |

### 4.3. Vai trò brand chính và vệ tinh

```mermaid
flowchart LR
  BrandCore["Brand chính: Bếp Yêu Thương"] --> Trust["Trust / Official / Conversion"]
  BrandCore --> CSR["Câu chuyện tử tế / cộng đồng"]
  BrandCore --> Product["Sản phẩm chính thức"]

  Satellite["Kênh vệ tinh"] --> Niche["Ngách cụ thể"]
  Satellite --> HookTest["Test hook / trend"]
  Satellite --> Audience["Nuôi audience"]

  Project["Kênh dự án"] --> Campaign["Campaign ngắn hạn"]
  Project --> Challenge["Challenge / mua chung"]

  Partner["Đối tác / Leader / KOC"] --> Distribution["Phân phối qua niềm tin"]
  Customer["Khách hàng / UGC"] --> Proof["Bằng chứng xã hội"]

  Niche --> BrandCore
  HookTest --> BrandCore
  Campaign --> BrandCore
  Distribution --> BrandCore
  Proof --> BrandCore
```

## 5. Bản đồ kênh và vai trò

| Kênh | Vai trò chính | Dữ liệu cần thu | Hành động tiếp theo |
| --- | --- | --- | --- |
| Website + PayOS | Checkout, landing, attribution | Session, cart, order, payment, ref | Upsell, CSKH, membership |
| Zalo cá nhân/group/OA | Quan hệ gần, chăm sóc, bán lại | UID, phone, group, chat, stage | Follow-up, challenge, referral |
| Facebook page/group/account | Social proof, community, comment lead | Post, comment, reaction, group, page | Reply, inbox, kéo Zalo/website |
| TikTok channels | Discovery, viral, KOC, live | Video, view, comment, creator, product | Comment lead, shop order, Zalo |
| Shopee | Marketplace demand, trust | SKU, order, fee, voucher, review | Insert QR, review, repeat |
| TikTok Shop | Social commerce, creator | Product card, creator, live, order | Affiliate, live, repeat |
| Zalo Shop/Mini App | Chat-commerce, retained customer | Product inquiry, order, voucher | ZNS/OA follow-up |
| Offline/event | Trải nghiệm thử, trust địa phương | QR, lead, feedback, order | Group onboarding, mua chung |
| Leader/KOC/partner | Phân phối qua người | Ref, content, order, commission | Report, payout, scale |

## 6. Customer journey đa kênh

```mermaid
sequenceDiagram
  participant C as Customer
  participant TT as TikTok/Facebook
  participant Z as Zalo Group/OA
  participant W as Website/PayOS
  participant M as Marketplace
  participant CRM as CRM
  participant Ops as CSKH/Retention
  participant L as Leader/KOC

  C->>TT: Xem video/bài viết/ngách
  TT->>C: Hook + CTA
  C->>Z: Vào group / nhắn hỏi / nhận voucher
  Z->>CRM: Tạo lead + source + intent
  C->>W: Mở landing/ref link
  W->>CRM: Gắn campaign/ref/content
  C->>W: Thanh toán PayOS
  W->>CRM: Order paid
  CRM->>Ops: Tạo follow-up sau mua
  Ops->>C: Hỏi cảm nhận / hướng dẫn dùng
  C->>M: Có thể mua lại qua Shopee/TikTok Shop/Zalo Shop
  M->>CRM: Import order nếu map được
  C->>L: Giới thiệu / tham gia mua chung
  L->>CRM: Referral/leader attribution
```

## 7. Hệ thống vận hành tổng thể

### 7.1. Operating system layer

```mermaid
flowchart TB
  subgraph Strategy["Strategy Layer"]
    BrandStrategy["Brand Strategy"]
    ProductStrategy["Product / SKU Strategy"]
    ChannelStrategy["Channel Strategy"]
    CampaignPlan["Campaign Calendar"]
  end

  subgraph Production["Production Layer"]
    Research["Market / Trend Research"]
    ContentFactory["Content Factory"]
    VideoFactory["Video Remake Factory"]
    ListingFactory["Marketplace Listing Factory"]
  end

  subgraph Distribution["Distribution Layer"]
    SocialQueue["Social Distribution Queue"]
    ZaloQueue["Zalo Care Queue"]
    MarketplaceQueue["Marketplace Listing/Promo Queue"]
    LeaderQueue["Leader/KOC Brief Queue"]
  end

  subgraph CommerceOps["Commerce Ops"]
    ProductMaster["Product/SKU Master"]
    Inventory["Inventory/Batch"]
    OrderHub["Order Hub"]
    Fulfillment["Fulfillment"]
    Payment["Payment/Settlement"]
  end

  subgraph CustomerOps["Customer Ops"]
    CRM["CRM"]
    CSKH["CSKH Ticket"]
    Membership["Membership/Challenge"]
    Referral["Referral/Leader"]
  end

  subgraph Control["Control Tower"]
    Dashboard["Dashboard"]
    Approval["Approval Center"]
    Risk["Risk/Policy/Health"]
    Finance["Profit & Cashflow"]
  end

  Strategy --> Production
  Production --> Distribution
  Distribution --> CommerceOps
  Distribution --> CustomerOps
  CommerceOps --> Control
  CustomerOps --> Control
  Control --> Strategy
```

### 7.2. Data flywheel

```mermaid
flowchart LR
  A[Market signal] --> B[Insight]
  B --> C[Content / Offer / Product angle]
  C --> D[Distribution]
  D --> E[Engagement]
  E --> F[Lead / Order]
  F --> G[CSKH / Feedback]
  G --> H[Repeat / Referral]
  H --> I[Performance data]
  I --> B
```

Ý nghĩa:

- Comment, chat, review, đơn hàng, hủy đơn, feedback đều là dữ liệu nghiên cứu.
- Dữ liệu này quay lại content, sản phẩm, offer và script sales.
- Hệ thống càng chạy lâu càng hiểu khách, nếu dữ liệu được gom đúng.

## 8. Campaign operating model

### 8.1. Một campaign chuẩn phải có gì

```mermaid
flowchart TD
  A[Campaign Brief] --> B[Product / SKU]
  A --> C[Target Segment]
  A --> D[Offer]
  A --> E[Content Lanes]
  A --> F[Channels]
  A --> G[Leader/KOC]
  A --> H[Tracking]
  A --> I[Inventory Plan]
  A --> J[CSKH Flow]
  A --> K[Dashboard]
```

Checklist:

- Mục tiêu: awareness, lead, order, repeat, membership, leader.
- Sản phẩm/SKU.
- Ngách khách hàng.
- Offer.
- Kênh phân phối.
- Content batch.
- Tracking code.
- Leader/KOC/ref code.
- Tồn kho/fulfillment.
- CSKH sau mua.
- KPI và báo cáo.

### 8.2. Campaign flow

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> StrategyReview
  StrategyReview --> ContentProduction
  ContentProduction --> ClaimRightsReview
  ClaimRightsReview --> Scheduled
  Scheduled --> Live
  Live --> Monitoring
  Monitoring --> Optimizing
  Optimizing --> Closed
  Closed --> Reported
  Reported --> LearningArchived
```

### 8.3. Campaign dashboard

| Nhóm chỉ số | Cần đo |
| --- | --- |
| Coverage | Reach, view, follower, group join, brand search |
| Engagement | Comment, reaction, share, save, DM, Zalo chat |
| Lead | Form, inbox intent, QR scan, phone, Zalo opt-in |
| Sales | Order, paid order, AOV, revenue |
| Retention | Repeat, challenge join, membership, referral |
| Finance | COGS, voucher, platform fee, commission, gross profit |
| Ops | Fulfillment SLA, complaint, refund, stockout |

## 9. Content operating model

### 9.1. Content tuyến ngang

```mermaid
flowchart LR
  Research["Trend / competitor / customer pain"] --> Idea["Idea bank"]
  Idea --> Script["Script / Caption / Hook"]
  Script --> Review["Brand / claim / rights review"]
  Review --> Asset["Video / Image / Post asset"]
  Asset --> Queue["Distribution queue"]
  Queue --> Report["Performance report"]
  Report --> Research
```

### 9.2. Content tuyến dọc theo ngách

| Ngách | Pain point | Kênh nên dùng | Content lane |
| --- | --- | --- | --- |
| Văn phòng | Uể oải, ăn vội, stress | TikTok vệ tinh, Facebook group, Zalo group | Routine, mua chung, challenge |
| Mẹ bỉm | Bận, cần bữa sáng nhanh | Facebook, TikTok, Zalo OA | Bữa sáng, sữa hạt, feedback |
| Gym/yoga | Routine trước/sau tập | TikTok, KOC, partner gym | Demo, review, combo |
| Làm đẹp | Da, thèm ngọt, nhẹ bụng | TikTok, Facebook vệ tinh | Trend remake, testimonial |
| Cộng đồng địa phương | Giao nhanh, tin người gần | Facebook group, Zalo, offline | Local proof, combo khu vực |

### 9.3. Content risk gate

```mermaid
flowchart TD
  A[Content draft] --> B{Có claim sức khỏe?}
  B -- Có --> C[Claim review]
  B -- Không --> D{Có dùng source/reup?}
  C --> E{Approved?}
  E -- Không --> X[Rewrite / Block]
  E -- Có --> D
  D -- Có --> F[Rights review]
  D -- Không --> G[Schedule]
  F --> H{Có quyền dùng?}
  H -- Không --> I[Research-only / remake bằng asset mới]
  H -- Có --> G
```

## 10. Brand coverage dashboard

### 10.1. Brand coverage score

Điểm phủ thương hiệu không chỉ là tổng follower. Nên tính theo nhiều tầng:

```text
Brand Coverage Score =
  weighted_reach
  + weighted_repeat_exposure
  + owned_audience_growth
  + community_depth
  + search/mention signal
  + conversion signal
  - risk_penalty
```

Gợi ý dashboard:

| Module | Câu hỏi cần trả lời |
| --- | --- |
| Asset map | Ta đang có bao nhiêu page/channel/group/account/shop active? |
| Coverage | Khách thấy brand ở đâu nhiều nhất? |
| Niche penetration | Ngách nào đang có độ phủ tốt? |
| Content winners | Hook/format nào thắng? |
| Conversion | Kênh nào tạo đơn/lợi nhuận? |
| Community | Group nào có tương tác và mua lại? |
| Risk | Asset nào bị warning, content nào có rủi ro? |

### 10.2. Channel health dashboard

| Health dimension | Ví dụ chỉ số |
| --- | --- |
| Activity | Số bài/video/livestream/group post |
| Engagement | ER, comment intent, share, save |
| Growth | Follower, group member, OA follower, Zalo friend |
| Conversion | Lead, order, paid order, revenue |
| Profit | Gross profit, net margin, fee rate |
| Risk | Warning, restriction, content reject, complaint |
| Ops | SLA reply, fulfillment, refund, stockout |

## 11. Tổ chức vận hành

### 11.1. Team/role map

```mermaid
flowchart TB
  Founder["Founder / Growth Lead"] --> Strategy["Chiến lược / offer / ưu tiên"]
  Strategy --> ContentLead["Content Lead"]
  Strategy --> ChannelOps["Channel Ops"]
  Strategy --> CommerceOps["Commerce Ops"]
  Strategy --> CSLead["CSKH Lead"]
  Strategy --> FinanceOps["Finance/Ops"]

  ContentLead --> Researcher["Research / Trend"]
  ContentLead --> Writer["Script / Caption"]
  ContentLead --> VideoEditor["Quay / Dựng"]

  ChannelOps --> SocialOperator["Facebook/TikTok Operator"]
  ChannelOps --> ZaloOperator["Zalo Operator"]
  ChannelOps --> MarketplaceOperator["Shopee/TikTok Shop/Zalo Shop"]
  ChannelOps --> LeaderManager["Leader/KOC Manager"]

  CommerceOps --> InventoryOps["Kho / Batch"]
  CommerceOps --> FulfillmentOps["Đóng gói / Giao hàng"]

  CSLead --> SalesCS["Sales / CSKH"]
  CSLead --> TicketOwner["Ticket / Khiếu nại"]

  FinanceOps --> Reconcile["Đối soát / Lãi lỗ"]
```

### 11.2. Nhịp vận hành

| Nhịp | Việc cần làm |
| --- | --- |
| Hằng ngày | Kiểm tra đơn, tồn, comment/inbox, lỗi fulfillment, content đang chạy |
| 2-3 ngày/lần | Chọn hook thắng, điều chỉnh content, xử lý campaign underperform |
| Hằng tuần | Báo cáo kênh, SKU, leader, profit, rủi ro |
| Hằng tháng | Chốt playbook, mở/đóng kênh vệ tinh, scale leader/KOC, tối ưu SKU |
| Theo campaign | Brief, launch, monitor, close, report, archive learning |

## 12. Operating principles

1. **Một mã tracking cho mọi điểm chạm quan trọng.** Không tracking thì không scale.
2. **Một product master cho mọi kênh.** Không để mỗi sàn/page tự viết claim riêng.
3. **Một CRM timeline cho khách.** Khách có thể đến từ TikTok, mua Shopee, vào Zalo, nhưng vẫn cần một lịch sử.
4. **Một order hub cho mọi đơn.** Không thể tối ưu lợi nhuận nếu đơn nằm rải rác.
5. **Một content library có quyền và trạng thái duyệt.** Reup/remake phải có rights gate.
6. **Một dashboard nhìn được coverage -> conversion -> profit.** Không chỉ đo view.
7. **Một approval center cho việc rủi ro.** Claim sức khỏe, nội dung bản quyền, hoàn tiền, automation hàng loạt.

## 13. Roadmap mở rộng

### Giai đoạn 1 - Nhìn rõ hệ thống

Mục tiêu:

- Inventory toàn bộ asset: website, Zalo, Facebook, TikTok, shop, group, account, leader.
- Gắn owner, trạng thái, mục tiêu, tracking.
- Có dashboard đơn giản.

Kết quả:

- Biết mình đang có tài sản gì.
- Biết kênh nào đang sống/chết.
- Biết campaign nào đang chạy.

### Giai đoạn 2 - Chuẩn hóa campaign và tracking

Mục tiêu:

- Mọi campaign có brief.
- Mọi link có UTM/ref/content id.
- Mọi đơn có source/campaign nếu có thể.

Kết quả:

- Đo được kênh nào tạo lead/order.
- Bắt đầu tính được hiệu quả leader/KOC.

### Giai đoạn 3 - Đồng bộ commerce và CSKH

Mục tiêu:

- Website/PayOS, Zalo, marketplace gom về order hub.
- CRM biết khách mua gì, từ đâu, cần chăm sóc gì.

Kết quả:

- Không bỏ sót khách.
- Không lệch đơn/tồn.
- Bắt đầu tối ưu repeat.

### Giai đoạn 4 - Scale nội dung và kênh vệ tinh

Mục tiêu:

- Có content factory.
- Có video remake engine.
- Có page/channel/account vệ tinh theo ngách.
- Có rights/claim review.

Kết quả:

- Tăng độ phủ mà không làm vỡ brand.
- Biết hook/ngách nào thắng.

### Giai đoạn 5 - Scale marketplace, leader và đối tác

Mục tiêu:

- Mở rộng Shopee, TikTok Shop, Zalo Shop.
- Kích hoạt leader/KOC/partner.
- Có commission và settlement.

Kết quả:

- Nhiều kênh bán nhưng vẫn đo được lời/lỗ.
- Leader/đối tác trở thành kênh tăng trưởng thật.

### Giai đoạn 6 - Đóng gói thành playbook/SaaS/service

Mục tiêu:

- Biến hệ thống nội bộ thành template triển khai cho SME.
- Chuẩn hóa ngành dọc: healthy/F&B, spa/wellness, cafe, shop online, cộng đồng địa phương.

Kết quả:

- Có case study.
- Có bộ docs/onboarding.
- Có thể bán setup + monthly service + software.

## 14. Bản đồ tài liệu liên quan

```mermaid
flowchart TD
  Vision["Tầm nhìn đa kênh & hệ vận hành"] --> Master["Tổng thể Community Commerce OS"]
  Vision --> Zalo["Zalo zca-js Community Growth"]
  Vision --> Facebook["Facebook Distribution & Viral Growth"]
  Vision --> TikTok["TikTok Video Remake & Distribution"]
  Vision --> Omni["Omnichannel Marketplace Expansion"]
  Vision --> Leader["Leader/KOC Attribution & Commission"]
  Vision --> MVP["PRD MVP Bếp Yêu Thương"]

  Master --> MVP
  Facebook --> Leader
  TikTok --> Leader
  Zalo --> CRM["CRM / CSKH"]
  Omni --> Order["Order Hub / Inventory / Finance"]
  Leader --> Commission["Commission Ledger"]
```

## 15. Kết luận

Tầm nhìn đa kênh của Community Commerce OS là xây một mạng lưới thương hiệu có kiểm soát:

- Brand chính tạo niềm tin.
- Kênh vệ tinh tạo độ phủ theo ngách.
- Nội dung viral tạo discovery.
- Zalo/community tạo quan hệ và mua lại.
- Website/PayOS và marketplace tạo điểm mua.
- Leader/KOC/đối tác tạo phân phối qua con người.
- CRM/order/finance/dashboard giữ toàn bộ hệ thống không bị rời rạc.

Đích đến không phải là nhiều kênh hơn, mà là một bộ máy biết học từ dữ liệu, biết giữ thương hiệu nhất quán, biết đo doanh thu/lợi nhuận và biết scale qua con người, nội dung, cộng đồng và công nghệ.
