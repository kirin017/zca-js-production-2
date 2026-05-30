# Implementation Plan - Phases, Tasks & Delivery Roadmap

## 1. Mục tiêu

Tài liệu này biến toàn bộ vision/technical docs của Community Commerce OS thành kế hoạch triển khai theo phase và task cụ thể.

Plan này ưu tiên triển khai cho Bếp Yêu Thương/healthy line trước, sau đó mới đóng gói thành sản phẩm/dịch vụ cho doanh nghiệp khác.

Nguyên tắc:

- Làm dữ liệu và quy trình trước, automation sau.
- Làm một core funnel chạy được trước, không chạy rời rạc từng kênh.
- AI trước tiên là copilot/gợi ý, sau đó mới tự động hóa low-risk.
- Zalo/Facebook/TikTok/shop là channel adapter, không phải source of truth.
- Mỗi phase phải có output rõ, test được và đo được.

## 2. Tổng quan phase

```mermaid
gantt
  title Community Commerce OS Implementation Roadmap
  dateFormat  YYYY-MM-DD
  axisFormat  %d/%m

  section Phase 0
  Docs alignment and project setup    :p0, 2026-05-17, 3d

  section Phase 1
  Core data model and ops foundation  :p1, 2026-05-20, 7d

  section Phase 2
  Funnel CRM task CSKH MVP            :p2, 2026-05-27, 10d

  section Phase 3
  AI chatbot copilot and Zalo adapter :p3, 2026-06-06, 10d

  section Phase 4
  Leader KOC attribution activation   :p4, 2026-06-16, 10d

  section Phase 5
  Content media factory and growth    :p5, 2026-06-26, 14d

  section Phase 6
  Marketplace omnichannel expansion   :p6, 2026-07-10, 14d

  section Phase 7
  Packaging for external businesses   :p7, 2026-07-24, 21d
```

## 3. Delivery architecture theo phase

```mermaid
flowchart LR
  P0[Phase 0<br/>Docs + scope] --> P1[Phase 1<br/>Core data + ops]
  P1 --> P2[Phase 2<br/>Funnel + CRM + CSKH]
  P2 --> P3[Phase 3<br/>AI copilot + Zalo]
  P3 --> P4[Phase 4<br/>Leader/KOC]
  P4 --> P5[Phase 5<br/>Content + growth]
  P5 --> P6[Phase 6<br/>Marketplace]
  P6 --> P7[Phase 7<br/>Productize]
```

## 4. Workstreams

| Workstream | Mục tiêu |
| --- | --- |
| `DATA` | Data model, event, import/export, dashboard |
| `OPS` | Task, kanban, role, SLA, SOP |
| `FUNNEL` | Lifecycle, segmentation, conversion, retention |
| `AI` | Chatbot, agent, RAG, guardrails, tool permission |
| `ZALO` | zca-js adapter, group, friend, care queue |
| `LEADER` | Leader candidate, referral, commission, payout |
| `CONTENT` | AI Media Factory, post/image/video/group content |
| `CHANNEL` | Facebook, TikTok, website, shop, marketplace |
| `QA` | Test, audit, risk control, monitoring |

## 5. Phase 0 - Docs alignment & project setup

### Mục tiêu

Chốt phạm vi làm trước, gom toàn bộ docs thành một hệ có thứ tự đọc, xác định source of truth và backlog ban đầu.

### Task

| ID | Task | Output | Owner | Dependency |
| --- | --- | --- | --- | --- |
| P0-01 | Chốt use case đầu tiên là Bếp Yêu Thương/healthy line | Scope note | Founder/Ops | None |
| P0-02 | Review toàn bộ docs vision/technical | Docs architecture map | Product/Ops | P0-01 |
| P0-03 | Chốt MVP không làm app lớn ngay | MVP boundary | Product | P0-01 |
| P0-04 | Tạo backlog theo workstream | Backlog table | Product/Ops | P0-02 |
| P0-05 | Chốt công cụ triển khai nội bộ ban đầu | Tool decision | Tech/Ops | P0-03 |
| P0-06 | Chốt naming convention: campaign, source, ref, SKU | Naming rules | Data/Ops | P0-04 |

### Acceptance criteria

- Có README docs chia nhóm rõ.
- Có architecture map.
- Có implementation plan.
- Có danh sách task phase 1-3.
- Không còn nhầm Zalo bot với AI chatbot tổng thể.

## 6. Phase 1 - Core data model & ops foundation

### Mục tiêu

Tạo nền dữ liệu tối thiểu để mọi kênh, chatbot, funnel, đơn hàng, leader không chạy rời rạc.

### Task

| ID | Workstream | Task | Output | Dependency |
| --- | --- | --- | --- | --- |
| P1-01 | DATA | Thiết kế schema tối thiểu cho `customers` | Data model | P0 |
| P1-02 | DATA | Thiết kế `customer_events` | Event model | P1-01 |
| P1-03 | DATA | Thiết kế `conversation_threads/messages` | Conversation model | P1-01 |
| P1-04 | DATA | Thiết kế `orders`, `order_items`, `payments` map với PayOS | Order model | P1-01 |
| P1-05 | DATA | Thiết kế `products`, `sku`, `combo`, `policy_kb` | Product KB model | P1-01 |
| P1-06 | OPS | Thiết kế `tasks`, `tickets`, SLA, owner | Task/ticket model | P1-01 |
| P1-07 | OPS | Tạo board vận hành: Sales, CSKH, Ops, Content, Tech | Kanban board | P1-06 |
| P1-08 | DATA | Import/chuẩn hóa danh sách khách hàng hiện có 3.000 SĐT | Clean customer CSV | P1-01 |
| P1-09 | DATA | Import danh sách 150 leader/candidate khi có file thật | Leader candidate output | P1-01 |
| P1-10 | QA | Tạo data dictionary | Data dictionary doc | P1-01..P1-06 |

### Acceptance criteria

- Mỗi khách có `customer_id`, phone chuẩn hóa, source nếu có.
- Mỗi event có `event_type`, `customer_id`, `channel`, `campaign_id`.
- Task/ticket có owner, due date, status.
- Product/FAQ/policy có nơi lưu được duyệt.
- Có thể import khách/leader mà không làm mất dữ liệu gốc.

## 7. Phase 2 - Funnel, CRM, task, CSKH MVP

### Mục tiêu

Chạy được funnel tối thiểu: lead -> activated -> first buyer -> CSKH -> repeat/member/referral.

### Task

| ID | Workstream | Task | Output | Dependency |
| --- | --- | --- | --- | --- |
| P2-01 | FUNNEL | Implement lifecycle stage rules | Stage transition rules | P1 |
| P2-02 | FUNNEL | Implement lead score rules | Lead scoring | P2-01 |
| P2-03 | FUNNEL | Tạo segment: cold/warm/hot/sales-ready | Segment rules | P2-02 |
| P2-04 | OPS | Tạo task automation từ event: new lead, payment pending, care D+1 | Task rules | P2-01 |
| P2-05 | OPS | Tạo ticket flow cho complaint/health question/refund | Ticket flow | P2-04 |
| P2-06 | DATA | Tạo dashboard funnel cơ bản | Funnel dashboard | P2-01 |
| P2-07 | CSKH | Viết template D+1/D+3/D+7 | CSKH scripts | P1-05 |
| P2-08 | CSKH | Viết SOP handoff: bot -> sales/CSKH/admin | Handoff SOP | P2-05 |
| P2-09 | SALES | Viết sales script theo stage | Sales scripts | P2-03 |
| P2-10 | QA | Test 20 customer journeys giả lập | Test report | P2-01..P2-09 |

### Acceptance criteria

- Một lead mới được gắn stage và source.
- Lead nóng tạo task sales.
- Đơn paid chuyển khách thành `first_buyer`.
- Sau giao hàng có task/tin CSKH D+1.
- Complaint tạo ticket và dừng upsell.
- Dashboard xem được số lead, first buyer, repeat, ticket.

## 8. Phase 3 - AI chatbot copilot & Zalo adapter

### Mục tiêu

Đưa AI vào chăm sóc và vận hành nhưng bắt đầu bằng copilot/gợi ý, sau đó mới tự gửi các tin rủi ro thấp. Zalo là kênh ưu tiên vì đang có Zalo MCP/bot/zca-js.

### Task

| ID | Workstream | Task | Output | Dependency |
| --- | --- | --- | --- | --- |
| P3-01 | AI | Chuẩn hóa Product/Policy/Health KB bản duyệt | Approved KB v1 | P1-05 |
| P3-02 | AI | Implement intent taxonomy | Intent classifier spec | P2 |
| P3-03 | AI | Implement AI reply suggestion | Reply suggestion | P3-01, P3-02 |
| P3-04 | AI | Implement risk classifier: low/medium/high/critical | Risk guard | P3-02 |
| P3-05 | AI | Implement handoff context summary | Handoff summary | P3-03 |
| P3-06 | ZALO | Kết nối Zalo message/event vào unified conversation model | Zalo conversation adapter | P1-03 |
| P3-07 | ZALO | Implement care queue: D+1/D+3/D+7 qua Zalo | Zalo care queue | P2-07, P3-06 |
| P3-08 | ZALO | Implement group signal collection: question, intent, complaint, leader signal | Group signal event | P3-06 |
| P3-09 | AI | Cho phép AI tự trả lời FAQ low-risk bằng template/KB | Low-risk auto reply | P3-01..P3-04 |
| P3-10 | QA | Audit 100 hội thoại/reply đầu tiên | AI QA report | P3-03..P3-09 |

### Acceptance criteria

- AI trả lời dựa trên KB, không tự bịa giá/claim.
- Health question/khiếu nại/hoàn tiền chuyển người thật.
- Zalo message được ghi thành conversation/event.
- AI có thể gợi ý reply cho sales/CSKH.
- Tin D+1/D+3/D+7 có rate limit và audit log.

## 9. Phase 4 - Leader/KOC attribution & activation

### Mục tiêu

Nhập, chia, kích hoạt leader/candidate; cấp ref/link; đo đơn và hoa hồng.

### Task

| ID | Workstream | Task | Output | Dependency |
| --- | --- | --- | --- | --- |
| P4-01 | LEADER | Chạy Leader Import Kit với danh sách leader thật | Normalized leader candidates | P1-09 |
| P4-02 | LEADER | Review/chia nhóm leader theo score/set | Leader activation list | P4-01 |
| P4-03 | LEADER | Tạo lifecycle leader candidate -> active leader | Leader lifecycle | P4-02 |
| P4-04 | LEADER | Cấp `leader_code`, referral link, QR | Referral assets | P4-03 |
| P4-05 | ORDER | Gắn `ref`, `campaign`, `source` vào website/checkout/PayOS | Attribution capture | P1-04 |
| P4-06 | LEADER | Tạo commission ledger pending/approved/paid | Commission ledger | P4-05 |
| P4-07 | AI | AI assistant hỗ trợ leader: content kit, link, report | Leader AI support | P3 |
| P4-08 | OPS | Tạo task activation: gọi, gửi quà, mời group, xin feedback | Activation tasks | P4-02 |
| P4-09 | QA | Test 10 đơn qua ref/leader | Attribution test report | P4-05, P4-06 |

### Acceptance criteria

- Leader candidate có stage và owner.
- Leader active có code/link riêng.
- Đơn qua ref được gắn đúng leader/campaign.
- Commission chỉ phát sinh khi order paid.
- Leader có thể nhận report đơn cơ bản.

## 10. Phase 5 - Content/media factory & growth

### Mục tiêu

Tạo dây chuyền content cho bài viết, ảnh, video ngắn, group content; feed insight từ funnel/CSKH/leader sang content.

### Task

| ID | Workstream | Task | Output | Dependency |
| --- | --- | --- | --- | --- |
| P5-01 | CONTENT | Tạo `content_briefs`, `content_assets`, `content_publications` | Content data model | P1 |
| P5-02 | CONTENT | Tạo source pool intake cho clone/reference, Douyin/foreign reference, full reup owned/licensed, source tự làm, UGC, leader/KOC, full AI | Source pool intake | P5-01 |
| P5-03 | QA | Tạo rights/consent workflow cho clone structure, licensed/full reup, translate-adapt-regenerate, UGC, ảnh/video có mặt người, logo, địa điểm | Rights workflow | P5-02 |
| P5-04 | CONTENT | Tạo brief template cho post/image/video/group | Brief templates | P5-01 |
| P5-05 | AI | Kết nối AI Media Factory với approved prompt/KB và asset thật | Generation/edit workflow | P3-01, P5-02 |
| P5-06 | CONTENT | Tạo content calendar 4 tuần cho Zalo/Facebook/TikTok | Calendar | P5-04 |
| P5-07 | CONTENT | Tạo 30 post, 20 ảnh, 20 short video scripts, 20 group posts từ đủ mode: manual, AI assist, full reup owned, human-led remake, licensed recut, translate-adapt-regen, full AI | Asset batch v1 | P5-05 |
| P5-07A | CONTENT | Thiết kế satellite channel matrix cho hàng trăm/ngàn kênh: niche, quota, source mix, dedupe, tracking | Satellite matrix | P5-02 |
| P5-07B | CHANNEL | Thiết kế unbranded/black-page network: cluster, risk tier, routing trung gian, isolation, kill switch | Unbranded network plan | P5-07A |
| P5-08 | CONTENT | Tạo event recap workflow: album, short cutdown, feedback cards, internal report | Event recap workflow | P5-02 |
| P5-09 | CHANNEL | Set tracking UTM/ref/campaign cho content | Tracking rules | P2, P4 |
| P5-10 | CHANNEL | Publish thử trên kênh chính/vệ tinh có kiểm soát | Published content | P5-06 |
| P5-11 | DATA | Dashboard content -> lead/order | Content performance | P5-09 |
| P5-12 | QA | Rights/claim review trước publish | Review log | P5-07 |

### Acceptance criteria

- Mỗi content có campaign/objective/channel/tracking.
- Mỗi source có `source_type`, `rights_status`, `usage_scope`, `production_mode`.
- Clone/reference chỉ dùng cấu trúc nếu không có quyền reup.
- Reup/recut/remix chỉ dùng khi quyền rõ.
- Full reup chỉ dùng với source owned/licensed/consented.
- Douyin/foreign source không rõ quyền đi qua translate-adapt-regenerate, không đăng nguyên asset.
- Kênh vệ tinh có matrix, quota, dedupe và tracking.
- Unbranded/black-page network có `cluster_id`, `risk_tier`, `brand_visibility`, routing trung gian và kill switch.
- Event/offline activation có recap output và internal report.
- Nội dung health claim được duyệt.
- Có report view/comment/lead/order theo content.
- Content thắng được đưa lại vào AI/chatbot/funnel.

## 11. Phase 6 - Marketplace & omnichannel expansion

### Mục tiêu

Mở rộng bán hàng sang Zalo Shop/OA, Shopee, TikTok Shop và đồng bộ order/chat/review về funnel.

### Task

| ID | Workstream | Task | Output | Dependency |
| --- | --- | --- | --- | --- |
| P6-01 | CHANNEL | Chuẩn hóa SKU/listing cho shop/sàn | Marketplace SKU map | P1-05 |
| P6-02 | CHANNEL | Thiết kế policy riêng cho từng sàn | Marketplace policy | P6-01 |
| P6-03 | ORDER | Import/sync order từ sàn về order model | Marketplace orders | P1-04 |
| P6-04 | AI | AI marketplace chat theo policy từng sàn | Shop chat assistant | P3 |
| P6-05 | LEADER | Map voucher/ref leader trên sàn nếu được | Marketplace attribution | P4 |
| P6-06 | CSKH | Sync review/complaint từ sàn về ticket/funnel | Review/ticket sync | P2 |
| P6-07 | DATA | Dashboard omnichannel doanh thu/lãi/kênh | Channel dashboard | P6-03 |
| P6-08 | QA | Test order/ref/review trên từng sàn | QA report | P6-03..P6-06 |

### Acceptance criteria

- SKU thống nhất giữa website và shop/sàn.
- Order sàn về cùng dashboard.
- Chat/review sàn không bị tách khỏi CRM/CSKH.
- Có rule riêng theo chính sách từng nền tảng.

## 12. Phase 7 - Packaging for external businesses

### Mục tiêu

Đóng gói case nội bộ thành template/dịch vụ/sản phẩm cho SME khác.

### Task

| ID | Workstream | Task | Output | Dependency |
| --- | --- | --- | --- | --- |
| P7-01 | PRODUCT | Tổng kết case study nội bộ | Case study | P2-P6 |
| P7-02 | PRODUCT | Tách template ngành healthy/F&B/community commerce | Industry template | P7-01 |
| P7-03 | OPS | Viết onboarding checklist khách hàng mới | Onboarding playbook | P7-02 |
| P7-04 | SALES | Thiết kế gói dịch vụ: setup/DWY/DFY/hybrid | Pricing package | P7-02 |
| P7-05 | TECH | Tách config tenant/client | Multi-client config | P7-02 |
| P7-06 | QA | Checklist data privacy và scope custom | Delivery QA | P7-03 |

### Acceptance criteria

- Có case số liệu: lead, order, revenue, profit, repeat, leader.
- Có playbook setup trong 7-14 ngày cho khách mới.
- Có scope rõ để tránh custom quá sâu.

## 13. Critical path

```mermaid
flowchart TD
  A[Customer/event/task data model] --> B[Funnel lifecycle]
  B --> C[Conversation model]
  C --> D[AI reply suggestion]
  D --> E[Zalo care queue]
  E --> F[CSKH D+1/D+3/D+7]
  F --> G[Leader/ref attribution]
  G --> H[Content tracking]
  H --> I[Omnichannel dashboard]
```

Nếu thiếu data model và funnel, làm Zalo/chatbot/content trước sẽ bị rời rạc.

## 14. Backlog ưu tiên 30 ngày đầu

| Tuần | Ưu tiên | Task chính |
| --- | --- | --- |
| Tuần 1 | Nền dữ liệu | `customers`, `events`, `orders`, `tasks`, `products`, import khách/leader |
| Tuần 2 | Funnel/CSKH | lifecycle, lead scoring, task follow-up, ticket, dashboard funnel |
| Tuần 3 | AI/Zalo | KB, intent, reply suggestion, Zalo conversation, care queue |
| Tuần 4 | Leader/activation | leader import thật, ref link, attribution, commission pending, test event |

## 15. Definition of done

Một task chỉ được coi là done khi có đủ:

- Output đúng như mô tả.
- Có owner hoặc module chịu trách nhiệm.
- Có dữ liệu test hoặc case test.
- Có guardrail nếu task liên quan AI/automation/channel.
- Có dashboard/log hoặc cách kiểm tra.
- Có docs cập nhật nếu thay đổi flow hoặc contract.

## 16. Rủi ro triển khai

| Rủi ro | Dấu hiệu | Cách giảm |
| --- | --- | --- |
| Làm kênh trước core | Zalo/Facebook/TikTok có data riêng | Bắt buộc event/customer/task model trước |
| AI tự động quá sớm | Bot trả lời sai/khách khó chịu | Phase 3 bắt đầu bằng copilot |
| Không có owner task | Lead/ticket bị trôi | Kanban + SLA + assignee |
| Không đo lãi | Bán nhiều nhưng lỗ | Order phải có cost/channel/campaign |
| Leader không track được | Hoa hồng tranh chấp | Ref/link/coupon/order ledger rõ |
| Docs không cập nhật | Code và docs lệch | Definition of done bắt buộc docs nếu đổi contract |

## 17. Tài liệu liên quan

- [Docs Architecture Map](./docs-architecture-map.md)
- [PRD MVP - Bếp Yêu Thương](./prd-mvp-bep-yeu-thuong-community-commerce.md)
- [Customer Funnel & Lifecycle Automation](./technical-customer-funnel-lifecycle-automation.md)
- [AI Chatbot & Omnichannel Agent System](./technical-ai-chatbot-agent-omnichannel.md)
- [Zalo zca-js Community Growth](./technical-zalo-zca-js-community-growth.md)
- [Leader/KOC Attribution & Commission](./technical-leader-koc-attribution-commission.md)
- [AI Media Factory](./technical-ai-media-factory-content-flows.md)
