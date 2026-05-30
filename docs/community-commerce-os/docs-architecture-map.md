# Docs Architecture Map - Module Dependency & Reading Order

## 1. Mục tiêu

Tài liệu này soát lại quan hệ giữa các docs trong Community Commerce OS để tránh cảm giác các phần được viết rời rạc theo thời điểm brainstorm.

Điểm cần thống nhất:

- Các bản tổng thể/vision nói về **mục tiêu và bức tranh lớn**.
- Product/MVP docs nói về **phạm vi triển khai trước mắt**.
- Technical docs nói về **module kỹ thuật có input/output rõ**.
- Tool kits là **script/template có thể chạy hoặc dùng trực tiếp**.

## 2. Phân nhóm docs

### Tổng thể / Vision

| Docs | Vai trò |
| --- | --- |
| `mo-hinh-kinh-doanh-tu-dong-hoa.md` | Bản tổng quan ban đầu về hệ thống tự động/bán tự động |
| `knowledge-transfer-pack.md` | Gói chuyển giao tri thức từ brainstorm trước |
| `bao-cao-vision-500tr-thang.md` | Bản trình bày business vision và mục tiêu doanh thu |
| `tong-the-cong-trinh-community-commerce-os.md` | Bản tổng thể công trình, module, architecture, flow |
| `vision-da-kenh-do-phu-thuong-hieu-he-thong-van-hanh.md` | Tầm nhìn độ phủ đa kênh và control tower vận hành |

### Product / MVP / Operating Model

| Docs | Vai trò |
| --- | --- |
| `prd-mvp-bep-yeu-thuong-community-commerce.md` | Phạm vi MVP thực dụng cho Bếp Yêu Thương/healthy line |
| `implementation-plan-phases-tasks.md` | Master plan chia phase, task, dependency và acceptance criteria |
| `people-kanban-zalo-operating-model.md` | Lớp con người, task, kanban, Zalo bot và ops bridge |
| `github-research-tan-long.md` | Bối cảnh repo hiện có và hướng reuse |

### Technical Docs

| Docs | Vai trò |
| --- | --- |
| `technical-customer-funnel-lifecycle-automation.md` | Funnel, lifecycle, CSKH, retention, membership, referral |
| `technical-ai-chatbot-agent-omnichannel.md` | Lớp AI chatbot/agent đa nền tảng |
| `technical-zalo-zca-js-community-growth.md` | Adapter/kênh Zalo, group growth và chăm sóc cộng đồng |
| `technical-facebook-distribution-viral-growth.md` | Facebook asset network, viral distribution, group/page/account |
| `technical-tiktok-video-remake-distribution-system.md` | Video TikTok, remake, kênh chính/vệ tinh/KOC |
| `technical-ai-media-factory-content-flows.md` | Nhà máy nội dung cho post, ảnh, video, group |
| `technical-leader-koc-attribution-commission.md` | Attribution, ref link, đơn hàng, commission |
| `technical-omnichannel-marketplace-expansion.md` | Zalo Shop, Shopee, TikTok Shop, marketplace expansion |

### Tool Kits

| Docs | Vai trò |
| --- | --- |
| `leader-import-kit/README.md` | Import danh sách leader/candidate từ HTML/CSV |

## 3. Kiến trúc logic đã khớp

```mermaid
flowchart TB
  subgraph Strategy["Strategy / Vision"]
    V1[Business automation overview]
    V2[500tr/month vision]
    V3[Community Commerce OS tổng thể]
    V4[Đa kênh / độ phủ thương hiệu]
  end

  subgraph Product["Product / Ops"]
    PRD[PRD MVP]
    Plan[Implementation Plan]
    People[People / Kanban / Ops Bridge]
  end

  subgraph Core["Core Operating System"]
    Funnel[Customer Funnel / Lifecycle]
    CRM[CRM / Customer profile]
    Task[Task / Ticket / Kanban]
    Order[Order / Payment / PayOS]
    Leader[Leader / KOC / Commission]
  end

  subgraph AI["AI Layer"]
    Chatbot[AI Chatbot / Agent]
    Media[AI Media Factory]
  end

  subgraph Channels["Channel Adapters"]
    Zalo[Zalo zca-js]
    FB[Facebook]
    TikTok[TikTok]
    Web[Website / PayOS]
    Shop[Marketplace Shops]
  end

  Strategy --> Product
  PRD --> Plan
  Plan --> People
  Product --> Core
  Funnel --> CRM
  Funnel --> Task
  Funnel --> Order
  Funnel --> Leader
  Chatbot --> Funnel
  Chatbot --> Task
  Chatbot --> Order
  Chatbot --> Leader
  Media --> Chatbot
  Media --> Channels
  Zalo --> Chatbot
  FB --> Chatbot
  TikTok --> Chatbot
  Web --> Chatbot
  Shop --> Chatbot
  Web --> Order
  Shop --> Order
```

## 4. Chỉnh lại cách hiểu Zalo và Chatbot

Zalo được nghiên cứu trước vì đã có `zca-js`, Zalo MCP và bot Zalo. Nhưng trong kiến trúc đúng:

- **Zalo không phải toàn bộ chatbot system**.
- Zalo là một kênh/adapter để nhận và gửi message, quét nhóm, chăm sóc group, kéo thành viên, tạo task.
- **AI Chatbot & Agent Layer** nằm phía trên, dùng Zalo, Facebook, TikTok, website và shop như các adapter.
- **Customer Funnel** quyết định khách đang ở stage nào và AI nên chăm sóc ra sao.
- **Ops/Kanban** nhận task/ticket khi AI không nên tự xử lý.

```mermaid
flowchart LR
  A[Zalo message / group event] --> B[Zalo Adapter - zca-js]
  B --> C[AI Chatbot Router]
  C --> D[Customer Funnel / CRM]
  C --> E[Knowledge Base]
  C --> F{Risk thấp?}
  F -->|Có| G[Reply / reminder / tag]
  F -->|Không| H[Task / Ticket / Human handoff]
```

## 5. Cross-module contract

### AI Chatbot phải nối với

| Module | Contract |
| --- | --- |
| Funnel | Đọc lifecycle stage, tạo event, cập nhật segment |
| Zalo/Facebook/TikTok/Web/Shop | Nhận/gửi message qua adapter, không giữ source of truth |
| Product/SKU KB | Trả lời đúng sản phẩm, giá, cách dùng, chính sách |
| Task/Kanban | Tạo task khi cần sales/CSKH/ops xử lý |
| Ticket | Tạo ticket khi có khiếu nại/rủi ro |
| Order/PayOS | Tạo/tra cứu đơn trong giới hạn quyền |
| Leader/KOC | Gắn ref, báo cáo leader, tạo task leader review |

### Funnel phải nối với

| Module | Contract |
| --- | --- |
| AI Chatbot | Cho biết nên nhắn gì, khi nào, rủi ro gì |
| Content/Media | Feed insight và nhận lead từ content |
| Channels | Nhận event từ Zalo/Facebook/TikTok/Web/Shop |
| Order | Đổi stage khi có paid/delivered/reorder |
| CSKH/Ticket | Đổi stage `at_risk`, `happy_feedback`, `dormant` |
| Leader | Promote advocate thành leader candidate |

### Channel docs phải nối với

| Channel | Contract |
| --- | --- |
| Zalo | Adapter chính cho group, OA/cá nhân, chăm sóc và community |
| Facebook | Adapter cho page/group/account/comment/inbox |
| TikTok | Adapter cho video/comment/inbox/live/shop |
| Marketplace | Adapter cho order/chat/review/voucher trên sàn |

## 6. Những điểm đã khớp

- Funnel đã có stage đầy đủ: lead, activated, first buyer, repeat, member, advocate, leader.
- AI Chatbot đã có role theo sale, CSKH, marketing, community, ops, leader/KOC.
- Zalo docs đã coi `zca-js` là adapter, không phải source of truth.
- Leader docs đã nối candidate/import sheet với referral/order/commission.
- AI Media Factory đã nối content với funnel và kênh phân phối.
- Marketplace docs đã nối đơn hàng sàn với attribution, leader và shop expansion.

## 7. Những điểm còn cần làm khi chuyển sang code

- Chưa có database thật cho CRM/lifecycle/conversation/event.
- Chưa có unified inbox thật.
- Chưa có permission system cho AI tool actions.
- Chưa có approved knowledge base versioning.
- Chưa có dashboard funnel thật.
- Chưa có channel adapters production-ready cho tất cả nền tảng.
- Cần dùng [Implementation Plan](./implementation-plan-phases-tasks.md) làm master backlog khi chuyển sang code.

## 8. Thứ tự triển khai technical hợp lý

```mermaid
flowchart LR
  A[Data model: customer/event/task] --> B[Funnel lifecycle]
  B --> C[Unified inbox tối giản]
  C --> D[AI reply suggestion]
  D --> E[Zalo adapter production]
  E --> F[CSKH automation D+1/D+3/D+7]
  F --> G[Leader/ref attribution]
  G --> H[Facebook/TikTok adapters]
  H --> I[AI Media Factory]
  I --> J[Marketplace expansion]
```

Ưu tiên không phải kênh nào viết trước trong docs, mà là module nào cần làm trước để dữ liệu không rời rạc.
