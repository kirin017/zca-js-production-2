# Technical Docs - Customer Funnel & Lifecycle Automation

## 1. Mục tiêu

Thiết kế phần funnel chuyển đổi khách hàng cho Community Commerce OS, từ lúc khách lần đầu biết đến thương hiệu cho tới mua thử, mua lại, tham gia challenge, trở thành member, giới thiệu bạn bè hoặc thành leader/KOC.

Tài liệu này bổ sung phần còn thiếu giữa các hệ:

- Marketing/content tạo nhận biết.
- Zalo/Facebook/TikTok kéo lead.
- Website/shop/PayOS tạo đơn.
- CRM lưu khách hàng.
- CSKH chăm sóc sau mua.
- Membership/referral/leader tăng vòng đời khách hàng.

Funnel không chỉ là sơ đồ marketing. Funnel phải là một hệ vận hành có data, trạng thái, automation, task cho người thật và dashboard đo chuyển đổi.

### Liên kết với các module khác

Customer Funnel là xương sống lifecycle. Các module khác phải ghi event về funnel thay vì chạy riêng:

- [AI Chatbot & Omnichannel Agent System](./technical-ai-chatbot-agent-omnichannel.md) dùng stage/segment để quyết định nhắn gì và khi nào handoff.
- [Zalo zca-js Community Growth](./technical-zalo-zca-js-community-growth.md), [Facebook Distribution](./technical-facebook-distribution-viral-growth.md), [TikTok Video Remake](./technical-tiktok-video-remake-distribution-system.md) là nguồn tạo lead/event.
- [Leader/KOC Attribution & Commission](./technical-leader-koc-attribution-commission.md) nhận khách advocate/leader candidate từ funnel.
- [Omnichannel Marketplace](./technical-omnichannel-marketplace-expansion.md) trả order/review/chat event về funnel.

## 2. Funnel tổng thể

```mermaid
flowchart LR
  A[Awareness<br/>Biết đến] --> B[Lead Capture<br/>Để lại tín hiệu]
  B --> C[Qualification<br/>Phân loại nhu cầu]
  C --> D[Activation<br/>Vào group / nhận quà / tư vấn]
  D --> E[First Purchase<br/>Mua lần đầu]
  E --> F[Post-purchase Care<br/>CSKH sau mua]
  F --> G[Repeat Purchase<br/>Mua lại]
  G --> H[Challenge / Membership<br/>Gói định kỳ]
  H --> I[Referral / Leader<br/>Giới thiệu / kéo nhóm]
  I --> B
```

Mỗi bước cần có:

- Trạng thái khách hàng.
- Điều kiện vào bước.
- Hành động automation.
- Task cho người phụ trách.
- KPI chuyển đổi.
- Rule rủi ro/handoff.

## 3. Lifecycle stage của khách hàng

| Stage | Ý nghĩa | Điều kiện vào stage | Mục tiêu tiếp theo |
| --- | --- | --- | --- |
| `anonymous` | Chưa có thông tin định danh | View content, quét được tương tác nhưng chưa có phone/Zalo | Thu lead |
| `lead` | Có phone/Zalo/form/comment/inbox | Để lại thông tin hoặc có tương tác rõ | Phân loại nhu cầu |
| `qualified_lead` | Lead có pain point/sản phẩm quan tâm | Có nhu cầu, khu vực, khả năng mua | Kích hoạt tư vấn/group |
| `activated` | Đã vào group/nhận quà/tham gia game | Scan QR, vào Zalo group, nhận hộp quà | Mua lần đầu |
| `first_buyer` | Đã mua đơn đầu | Có order paid/COD confirmed | CSKH và xin feedback |
| `repeat_buyer` | Mua lại | Có từ 2 đơn trở lên | Gói challenge/membership |
| `member` | Có gói định kỳ/quyền lợi | Mua membership/challenge/subscription | Tăng LTV |
| `advocate` | Khách hài lòng, có feedback/referral | Review, giới thiệu bạn, UGC | Referral/leader |
| `leader_candidate` | Có khả năng kéo nhóm | Rủ bạn, có network, có vai trò | Kích hoạt leader |
| `leader` | Được cấp mã/link và tracking | Admin duyệt, có ref code | Tạo đơn/hoa hồng |
| `dormant` | Im lặng lâu | Không mua/tương tác theo ngưỡng | Winback |
| `at_risk` | Có dấu hiệu rủi ro | Khiếu nại, feedback xấu, giao lỗi | CSKH ưu tiên |

## 4. Kiến trúc Funnel OS

```mermaid
flowchart TB
  subgraph Sources["Nguồn lead"]
    Content[Content / ads / viral]
    Zalo[Zalo group / OA / bot]
    FB[Facebook page / group / account]
    TikTok[TikTok / Reels / Shorts]
    Offline[Offline activation / QR]
    Leader[Leader / KOC / referral]
    Shop[Website / Shopee / TikTok Shop]
  end

  subgraph Core["Funnel Core"]
    Identity[Identity resolver]
    CRM[Customer profile]
    Event[Customer event stream]
    Segment[Segmentation]
    Rule[Automation rules]
    Task[Sales / CSKH tasks]
    Offer[Offer engine]
  end

  subgraph Actions["Hành động"]
    Message[Zalo/Facebook/SMS/email message]
    Sales[Sales follow-up]
    Care[CSKH follow-up]
    Retention[Retention flow]
    Referral[Referral/leader flow]
  end

  subgraph Measurement["Đo lường"]
    Funnel[Funnel dashboard]
    Cohort[Cohort / retention]
    LTV[LTV / CAC / profit]
  end

  Content --> Identity
  Zalo --> Identity
  FB --> Identity
  TikTok --> Identity
  Offline --> Identity
  Leader --> Identity
  Shop --> Identity
  Identity --> CRM
  CRM --> Event
  Event --> Segment
  Segment --> Rule
  Rule --> Task
  Rule --> Offer
  Task --> Sales
  Task --> Care
  Offer --> Message
  Offer --> Retention
  Offer --> Referral
  Event --> Funnel
  Event --> Cohort
  Event --> LTV
```

## 5. Event tracking bắt buộc

Funnel chỉ đo được nếu mọi hành vi quan trọng được ghi thành event.

| Event | Khi nào ghi | Dùng để làm gì |
| --- | --- | --- |
| `content_viewed` | Xem/click nội dung nếu có tracking | Awareness |
| `qr_scanned` | Scan QR tại event/hộp quà | Attribution offline |
| `form_submitted` | Điền form | Lead capture |
| `zalo_joined` | Vào group/OA | Activation |
| `commented` | Comment keyword/intent | Lead intent |
| `inbox_started` | Nhắn tin | Sales intent |
| `product_viewed` | Xem sản phẩm | Retargeting |
| `cart_started` | Bắt đầu checkout | Sales follow-up |
| `payment_started` | Tạo PayOS link | Conversion |
| `order_paid` | Thanh toán thành công | First purchase/repeat |
| `order_delivered` | Giao hàng xong | CSKH |
| `feedback_collected` | Có feedback | Social proof/CSKH |
| `complaint_created` | Có khiếu nại | At-risk |
| `challenge_joined` | Tham gia challenge | Retention |
| `membership_started` | Mua gói/member | LTV |
| `referral_shared` | Chia sẻ link/mã | Advocate |
| `leader_promoted` | Duyệt thành leader | Leader flow |

## 6. Flow từ lead đến mua lần đầu

```mermaid
sequenceDiagram
  participant U as Khách
  participant C as Content/Event
  participant CRM as CRM
  participant Bot as Bot/Automation
  participant S as Sales
  participant O as Order/PayOS

  U->>C: scan QR / comment / inbox / form
  C->>CRM: tạo lead + source + campaign
  CRM->>Bot: gửi tin nhắn chào / menu / hỏi nhu cầu
  Bot->>CRM: gắn pain point + sản phẩm quan tâm
  CRM->>S: tạo task nếu lead nóng
  S->>U: tư vấn / mời group / gửi offer
  U->>O: đặt hàng / thanh toán
  O->>CRM: order_paid + first_buyer
```

### Rule phân loại lead

| Tín hiệu | Lead score |
| --- | --- |
| Chỉ like/view | +1 |
| Comment keyword | +5 |
| Inbox hỏi giá | +10 |
| Điền form có phone | +15 |
| Vào group Zalo | +10 |
| Hỏi giao hàng/giá/combo | +15 |
| Được leader giới thiệu | +10 |
| Đã nhận quà/đã thử | +15 |
| Bỏ checkout/PayOS chưa trả | +20 |

Gợi ý phân nhóm:

- `cold_lead`: dưới 10 điểm.
- `warm_lead`: 10-29 điểm.
- `hot_lead`: 30 điểm trở lên hoặc có intent mua rõ.
- `sales_ready`: hỏi giá, giao hàng, combo, payment, hoặc bỏ checkout.

## 7. Flow CSKH sau mua

```mermaid
flowchart LR
  A[Order paid] --> B[Chuẩn bị/giao hàng]
  B --> C[Delivered]
  C --> D[Follow-up D+1<br/>hỏi nhận hàng/cảm nhận]
  D --> E{Phản hồi}
  E -->|Tốt| F[Xin feedback/UGC]
  E -->|Bình thường| G[Hỏi cách dùng / gợi ý routine]
  E -->|Xấu| H[Tạo ticket CSKH]
  F --> I[Mời mua lại / challenge]
  G --> I
  H --> J[Xử lý khiếu nại / bù lỗi]
  J --> K[Win trust]
  I --> L[Repeat / membership]
```

### Timeline chăm sóc

| Thời điểm | Hành động | Mục tiêu |
| --- | --- | --- |
| Ngay sau thanh toán | Xác nhận đơn, thời gian giao, cách bảo quản | Giảm lo lắng |
| D+1 sau giao | Hỏi đã nhận chưa, cảm nhận ban đầu | Phát hiện lỗi sớm |
| D+3 | Gợi ý cách dùng/routine | Tăng trải nghiệm |
| D+5 hoặc D+7 | Mời reorder/challenge nếu phù hợp | Tăng mua lại |
| D+14 | Xin feedback hoặc gợi ý membership | Social proof/LTV |
| D+21 đến D+30 | Winback nếu chưa mua lại | Giảm rơi rụng |

### Ticket CSKH

| Loại ticket | SLA đề xuất | Ai xử lý |
| --- | --- | --- |
| Giao hàng chậm | 2-4 giờ | CSKH/vận hành |
| Sai/missing sản phẩm | 2 giờ | CSKH/kho |
| Vị không hợp | 24 giờ | CSKH/sản phẩm |
| Nghi ngờ chất lượng | 1 giờ | CSKH/admin |
| Câu hỏi sức khỏe | Không để bot tự xử lý | Người có chuyên môn/admin |
| Hoàn tiền/đổi trả | Admin duyệt | CSKH/admin |

## 8. Flow mua lại và retention

```mermaid
flowchart TB
  A[First buyer] --> B{Sản phẩm đã mua}
  B -->|Detox/ginger shot| C[Nhắc routine 3-7 ngày]
  B -->|Sữa hạt/yến mạch| D[Nhắc bữa sáng tuần]
  B -->|Combo văn phòng| E[Mua chung lần 2]
  C --> F[Offer challenge]
  D --> G[Offer subscription/membership]
  E --> H[Invite office leader]
  F --> I[Repeat order]
  G --> I
  H --> I
  I --> J[Member / referral]
```

### Retention trigger

| Trigger | Automation | Task người thật |
| --- | --- | --- |
| Khách mua lần đầu | Gửi hướng dẫn dùng | CSKH follow-up D+1 |
| Khách không phản hồi | Nhắc nhẹ sau 24-48h | Sales gọi nếu đơn lớn |
| Khách feedback tốt | Xin review/UGC | Mời referral |
| Khách feedback xấu | Tạo ticket | CSKH xử lý |
| Khách mua 2 lần | Gợi ý membership | Sales tư vấn gói |
| Khách kéo bạn vào group | Gắn leader signal | Admin đánh giá leader |
| Khách im lặng 30 ngày | Winback offer | Không spam nếu không opt-in |

## 9. Flow membership

Membership nên là tầng giữ doanh thu lặp lại, không chỉ là thẻ giảm giá.

```mermaid
flowchart LR
  A[Repeat buyer] --> B[Đề xuất membership]
  B --> C{Loại membership}
  C -->|Gói tuần| D[Healthy routine 7 ngày]
  C -->|Gói tháng| E[Bữa sáng / detox / snack định kỳ]
  C -->|Credit| F[Nạp trước dùng dần]
  C -->|Community| G[Group challenge + quyền lợi]
  D --> H[Member dashboard]
  E --> H
  F --> H
  G --> H
  H --> I[Renew / upgrade / referral]
```

### Quyền lợi nên track

- Số lần mua.
- Tổng chi tiêu.
- Credit còn lại.
- Gói đang dùng.
- Ngày bắt đầu/kết thúc.
- Quyền lợi đã dùng.
- Ưu đãi sắp hết hạn.
- Referral sinh ra từ member.

## 10. Flow referral và leader

```mermaid
flowchart TB
  A[Khách hài lòng] --> B[Invite referral]
  B --> C[Chia sẻ mã/link]
  C --> D[Bạn mới vào funnel]
  D --> E[Order gắn ref]
  E --> F[Tính reward]
  F --> G{Có tín hiệu leader?}
  G -->|Không| H[Advocate/referral customer]
  G -->|Có| I[Leader candidate]
  I --> J[Activation sheet / gift / group]
  J --> K[Promote leader]
```

Referral thường dành cho khách hài lòng. Leader dành cho người có khả năng kéo nhóm, tạo mua chung, tổ chức event hoặc ảnh hưởng trong cộng đồng/văn phòng.

## 11. Offer engine

Offer không nên bắn đại trà. Mỗi offer nên theo stage.

| Stage | Offer phù hợp |
| --- | --- |
| Lead lạnh | Quà nhỏ, checklist, menu, group invite |
| Lead ấm | Combo thử, freeship, hộp quà bí mật |
| Lead nóng | Link thanh toán, ưu đãi deadline ngắn |
| First buyer | Hướng dẫn dùng, quà feedback |
| Repeat buyer | Challenge, subscription, membership |
| Member | Credit, quyền lợi định kỳ, ưu đãi riêng |
| Advocate | Referral reward, UGC reward |
| Leader candidate | Set quà leader, mã riêng, quyền lợi nhóm |
| Dormant | Winback nhẹ, hỏi lý do, không spam |

## 12. Data model đề xuất

### `customers`

| Field | Ý nghĩa |
| --- | --- |
| `id` | Mã khách |
| `name` | Tên |
| `phone` | SĐT chuẩn hóa |
| `zalo_id` | Zalo nếu có |
| `facebook_id` | Facebook nếu có |
| `email` | Email nếu có |
| `lifecycle_stage` | Stage hiện tại |
| `lead_score` | Điểm lead |
| `primary_source` | Nguồn đầu tiên |
| `last_source` | Nguồn gần nhất |
| `owner_id` | Sales/CSKH phụ trách |
| `tags` | Pain point, persona, sản phẩm quan tâm |

### `customer_events`

| Field | Ý nghĩa |
| --- | --- |
| `id` | Mã event |
| `customer_id` | Khách liên quan |
| `event_type` | Loại event |
| `campaign_id` | Campaign |
| `channel` | Zalo/Facebook/TikTok/web/offline/shop |
| `leader_code` | Nếu có |
| `metadata` | Dữ liệu chi tiết |
| `occurred_at` | Thời điểm |

### `funnel_tasks`

| Field | Ý nghĩa |
| --- | --- |
| `id` | Mã task |
| `customer_id` | Khách cần xử lý |
| `task_type` | `sales_call`, `zalo_followup`, `care_check`, `complaint`, `winback`, `leader_review` |
| `priority` | `low`, `medium`, `high`, `urgent` |
| `due_at` | Deadline |
| `owner_id` | Người phụ trách |
| `status` | `open`, `doing`, `done`, `skipped` |
| `result` | Kết quả |

### `customer_segments`

| Segment | Rule ví dụ |
| --- | --- |
| `office_warm_leads` | Persona văn phòng + lead score >= 10 |
| `checkout_abandoned` | Có payment_started nhưng chưa order_paid |
| `first_buyers_need_care` | Có order_delivered trong 1 ngày |
| `happy_feedback` | Feedback tốt, chưa xin UGC |
| `repeat_ready` | Đã mua 1 lần, đến chu kỳ mua lại |
| `membership_ready` | Mua >= 2 đơn hoặc tham gia challenge |
| `leader_candidates` | Có referral/group/event signal |
| `at_risk_customers` | Có complaint hoặc feedback xấu |
| `dormant_customers` | Không mua/tương tác 30-60 ngày |

## 13. Automation rule mẫu

```yaml
rule_id: first_buyer_d1_care
trigger:
  event_type: order_delivered
  delay: 1_day
conditions:
  lifecycle_stage: first_buyer
actions:
  - create_task:
      task_type: care_check
      owner: customer.owner_id
      priority: medium
  - send_message_template:
      channel: zalo
      template_id: ask_first_experience
guardrails:
  - do_not_send_if_open_complaint
  - do_not_send_after_21h
```

```yaml
rule_id: checkout_abandoned_hot_lead
trigger:
  event_type: payment_started
  delay: 2_hours
conditions:
  not_has_event: order_paid
actions:
  - create_task:
      task_type: sales_followup
      priority: high
  - send_message_template:
      channel: zalo_or_facebook
      template_id: payment_help
guardrails:
  - max_2_messages_per_day
```

```yaml
rule_id: promote_leader_candidate_signal
trigger:
  event_type: referral_order_created
conditions:
  referral_order_count_gte: 3
actions:
  - update_segment: leader_candidates
  - create_task:
      task_type: leader_review
      priority: high
```

## 14. Dashboard funnel

### Funnel conversion

```mermaid
flowchart LR
  A[Reach] -->|view/click| B[Lead]
  B -->|qualified| C[Activated]
  C -->|paid| D[First buyer]
  D -->|care done| E[Repeat buyer]
  E -->|package| F[Member]
  F -->|share| G[Referral/Leader]
```

### Chỉ số cần xem hằng ngày

| Nhóm | KPI |
| --- | --- |
| Lead | Lead mới, lead theo nguồn, cost/lead nếu có ads |
| Activation | Tỷ lệ vào group, tỷ lệ nhận quà, tỷ lệ được phân loại |
| Sales | Lead -> order, hot lead -> order, bỏ checkout |
| CSKH | Follow-up đúng hạn, ticket mở, ticket quá hạn |
| Retention | Mua lại D7/D14/D30, số khách dormant |
| Membership | Conversion sang gói, renew, churn |
| Referral/Leader | Referral orders, leader candidates, active leaders |
| Profit | Doanh thu, AOV, LTV, gross margin theo stage |

## 15. Rủi ro và kiểm soát

| Rủi ro | Hậu quả | Kiểm soát |
| --- | --- | --- |
| Trùng khách nhiều kênh | Sai attribution, spam | Identity resolver theo phone/Zalo |
| Lead không được follow-up | Mất đơn | Task SLA + dashboard trễ |
| Bot chăm sóc quá máy móc | Khách khó chịu | Tần suất gửi + handoff người thật |
| Claim sức khỏe quá đà | Rủi ro pháp lý/uy tín | Allowed/blocked claims |
| CSKH xử lý chậm | Mất trust | Ticket priority + SLA |
| Referral bị lạm dụng | Sai hoa hồng | Rule self-purchase/fraud review |
| Chỉ đo doanh thu, không đo lãi | Scale sai | Profit theo order/campaign |

## 16. MVP đề xuất

Giai đoạn đầu chưa cần làm funnel quá phức tạp. Cần làm được 6 việc:

1. Mỗi khách có lifecycle stage.
2. Mỗi lead/order có source/campaign/leader nếu có.
3. Có task follow-up cho sales và CSKH.
4. Có timeline chăm sóc sau mua D+1, D+3, D+7.
5. Có dashboard chuyển đổi: lead -> group -> mua lần đầu -> mua lại -> member/referral.
6. Có rule phát hiện khách rủ người khác hoặc leader tiềm năng.

## 17. Kết luận

Funnel là phần lõi còn thiếu để nối các module đã có:

- AI Media Factory tạo nội dung.
- Facebook/TikTok/Zalo tạo traffic và lead.
- Website/PayOS tạo đơn.
- CRM lưu khách.
- CSKH giữ trải nghiệm.
- Membership/referral/leader tăng LTV và phân phối.

Luồng đúng:

```mermaid
flowchart LR
  A[Content / campaign] --> B[Lead]
  B --> C[CRM + segmentation]
  C --> D[Sales task]
  D --> E[Order]
  E --> F[CSKH]
  F --> G[Retention]
  G --> H[Membership]
  H --> I[Referral / Leader]
  I --> A
```

Khi module này chạy tốt, hệ thống không chỉ biết đăng bài và bán hàng, mà biết khách đang ở đâu trong hành trình, cần làm gì tiếp, ai phụ trách, và mỗi bước chuyển đổi đang rơi rụng bao nhiêu.
