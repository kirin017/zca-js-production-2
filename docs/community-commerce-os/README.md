# Community Commerce OS Docs

Bộ tài liệu này được tách thành 4 nhóm để dễ đọc và tránh lẫn giữa vision, PRD, technical design và tool kit.

## 1. Bản Tổng Thể / Vision

Các tài liệu này dùng để hiểu bức tranh lớn, mục tiêu kinh doanh và định hướng hệ thống:

- [Tổng quan mô hình kinh doanh tự động hóa](./mo-hinh-kinh-doanh-tu-dong-hoa.md)
- [Báo cáo Vision - Community Commerce OS hướng tới 500 triệu/tháng](./bao-cao-vision-500tr-thang.md)
- [Tổng thể công trình - Community Commerce OS](./tong-the-cong-trinh-community-commerce-os.md)
- [Tầm nhìn đa kênh, độ phủ thương hiệu và hệ thống vận hành](./vision-da-kenh-do-phu-thuong-hieu-he-thong-van-hanh.md)
- [Knowledge Transfer Pack](./knowledge-transfer-pack.md)
- [Docs Architecture Map - Module Dependency & Reading Order](./docs-architecture-map.md)

## 2. Product / MVP / Operating Model

Các tài liệu này dùng để biến vision thành phạm vi triển khai thực tế:

- [PRD MVP - Bếp Yêu Thương / Healthy Community Commerce](./prd-mvp-bep-yeu-thuong-community-commerce.md)
- [Implementation Plan - Phases, Tasks & Delivery Roadmap](./implementation-plan-phases-tasks.md)
- [People, Kanban & Zalo Operating Model](./people-kanban-zalo-operating-model.md)
- [GitHub Research - Tan-Long](./github-research-tan-long.md)

## 3. Technical Docs

Các tài liệu này là thiết kế kỹ thuật theo module. Chúng có quan hệ phụ thuộc với nhau, không nên đọc như các phần rời rạc:

- [Technical Docs - AI Chatbot & Omnichannel Agent System](./technical-ai-chatbot-agent-omnichannel.md)
- [Technical Docs - Customer Funnel & Lifecycle Automation](./technical-customer-funnel-lifecycle-automation.md)
- [Technical Docs - Zalo zca-js Community Growth & Care System](./technical-zalo-zca-js-community-growth.md)
- [Technical Docs - Facebook Distribution & Viral Growth System](./technical-facebook-distribution-viral-growth.md)
- [Technical Docs - TikTok Video Remake & Distribution System](./technical-tiktok-video-remake-distribution-system.md)
- [Technical Docs - AI Media Factory & Content Flow System](./technical-ai-media-factory-content-flows.md)
- [Technical Docs - Leader/KOC Attribution & Commission Tracking](./technical-leader-koc-attribution-commission.md)
- [Technical Docs - Omnichannel Marketplace & Shop Expansion](./technical-omnichannel-marketplace-expansion.md)

## 4. Tool Kits

Các tài liệu hoặc script có thể chạy trực tiếp:

- [Leader Import Kit](./leader-import-kit/README.md)

## Thứ Tự Đọc Đề Xuất

### Nếu cần hiểu tổng thể để trình bày với sếp

1. Đọc [Báo cáo Vision - 500 triệu/tháng](./bao-cao-vision-500tr-thang.md).
2. Đọc [Tổng thể công trình](./tong-the-cong-trinh-community-commerce-os.md).
3. Đọc [Tầm nhìn đa kênh](./vision-da-kenh-do-phu-thuong-hieu-he-thong-van-hanh.md).
4. Đọc [Docs Architecture Map](./docs-architecture-map.md).

### Nếu cần triển khai MVP

1. Đọc [PRD MVP](./prd-mvp-bep-yeu-thuong-community-commerce.md).
2. Đọc [Implementation Plan](./implementation-plan-phases-tasks.md).
3. Đọc [People, Kanban & Zalo Operating Model](./people-kanban-zalo-operating-model.md).
4. Đọc [Customer Funnel & Lifecycle Automation](./technical-customer-funnel-lifecycle-automation.md).
5. Đọc [AI Chatbot & Omnichannel Agent System](./technical-ai-chatbot-agent-omnichannel.md).
6. Đọc [Zalo zca-js Community Growth & Care System](./technical-zalo-zca-js-community-growth.md).

### Nếu cần triển khai growth đa kênh

1. Đọc [Tầm nhìn đa kênh](./vision-da-kenh-do-phu-thuong-hieu-he-thong-van-hanh.md).
2. Đọc [AI Media Factory](./technical-ai-media-factory-content-flows.md).
3. Đọc [Facebook Distribution](./technical-facebook-distribution-viral-growth.md).
4. Đọc [TikTok Video Remake](./technical-tiktok-video-remake-distribution-system.md).
5. Đọc [Zalo Growth](./technical-zalo-zca-js-community-growth.md).
6. Đọc [Omnichannel Marketplace](./technical-omnichannel-marketplace-expansion.md).

### Nếu cần triển khai leader/KOC và hoa hồng

1. Đọc [Leader/KOC Attribution & Commission](./technical-leader-koc-attribution-commission.md).
2. Đọc [Leader Import Kit](./leader-import-kit/README.md).
3. Đọc [Customer Funnel & Lifecycle Automation](./technical-customer-funnel-lifecycle-automation.md).
4. Đọc [AI Chatbot & Omnichannel Agent System](./technical-ai-chatbot-agent-omnichannel.md).

## Quan Hệ Logic Giữa Các Module

Thứ tự viết tài liệu không phải thứ tự kiến trúc. Ví dụ: Zalo được nghiên cứu trước vì đã có `zca-js`, nhưng trong kiến trúc tổng thể Zalo chỉ là một **channel adapter**. AI chatbot/agent là lớp điều phối nằm phía trên Zalo, Facebook, TikTok, website và shop.

```mermaid
flowchart TB
  Vision[Vision / Tổng thể] --> PRD[PRD MVP]
  PRD --> Plan[Implementation Plan]
  Plan --> Ops[People / Kanban / Ops Core]
  Ops --> Funnel[Customer Funnel]
  Funnel --> AI[AI Chatbot / Agent Layer]
  AI --> Zalo[Zalo Adapter]
  AI --> FB[Facebook Adapter]
  AI --> TikTok[TikTok Adapter]
  AI --> Web[Website / PayOS / Shop]
  Funnel --> Leader[Leader / KOC / Commission]
  Funnel --> Media[AI Media Factory]
  Media --> FB
  Media --> TikTok
  Media --> Zalo
  Web --> Marketplaces[Omnichannel Marketplace]
  Leader --> Marketplaces
```

## Quy Ước Cập Nhật Docs

- Bản tổng thể chỉ mô tả vision, phạm vi, roadmap và module.
- Technical docs phải mô tả rõ input/output, data model, flow, guardrails và integration point.
- Nếu thêm một kênh mới như Zalo/Facebook/TikTok, phải nối lại với AI Chatbot, Funnel, CRM và Task.
- Nếu thêm một AI agent mới, phải ghi rõ agent đó dùng kênh nào, gọi tool nào, có quyền gì và khi nào handoff người thật.
- Nếu thêm automation mới, phải có risk level, audit log và giới hạn tần suất.
