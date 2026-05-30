# Technical Docs - AI Chatbot & Omnichannel Agent System

## 1. Mục tiêu

Thiết kế lớp AI chatbot/agent cho toàn bộ Community Commerce OS, phủ các nền tảng:

- Zalo cá nhân, Zalo group, Zalo OA/shop.
- Facebook fanpage, Messenger, group, account cá nhân vận hành, comment.
- TikTok comment/inbox/live/shop.
- Website chat, landing page, checkout, PayOS.
- Shopee/TikTok Shop/Zalo Shop và các marketplace.
- Nội bộ: sales, CSKH, marketing, vận hành, kho, sản xuất, leader/KOC.

AI không chỉ là chatbot trả lời khách. AI cần là một lớp điều phối hội thoại và công việc:

- Sale: tư vấn, phân loại nhu cầu, gợi ý sản phẩm, chốt đơn trong giới hạn.
- Marketing: gom insight, tạo content angle, phân tích comment/trend, đề xuất chiến dịch.
- CSKH: hỏi cảm nhận, xử lý câu hỏi thường gặp, phát hiện khiếu nại, tạo ticket.
- Community: chăm sóc nhóm, kích hoạt thảo luận, nhắc check-in, tổng hợp group signal.
- Operations: tạo task, nhắc việc, báo cáo đơn/kho/sản xuất/giao hàng.
- Leader/KOC: cấp content kit, nhắc follow-up, tổng hợp đơn/referral, hỗ trợ payout.

Nguyên tắc cốt lõi: AI được phép tự động hóa các việc lặp lại, rủi ro thấp; các quyết định nhạy cảm phải có người thật duyệt.

### Liên kết với các module khác

AI Chatbot là lớp điều phối nằm trên các kênh, không thay thế từng channel doc:

- Zalo/Facebook/TikTok/website/shop là adapter nhận-gửi message và event.
- [Customer Funnel & Lifecycle Automation](./technical-customer-funnel-lifecycle-automation.md) là nguồn quyết định stage, segment, trigger chăm sóc.
- [Zalo zca-js Community Growth](./technical-zalo-zca-js-community-growth.md) là adapter Zalo cụ thể cho group/cá nhân/OA.
- [People, Kanban & Zalo Operating Model](./people-kanban-zalo-operating-model.md) là nơi AI tạo task/ticket/handoff.
- [AI Media Factory](./technical-ai-media-factory-content-flows.md) cung cấp content/brief/script để chatbot dùng trong marketing và community.

Thứ tự logic là: channel event -> AI classify -> funnel/CRM context -> reply/action/handoff.

## 2. Vị trí trong hệ thống

```mermaid
flowchart TB
  subgraph Channels["Kênh hội thoại"]
    Zalo[Zalo cá nhân / group / OA]
    FB[Facebook Messenger / comment / group]
    TikTok[TikTok comment / inbox / live]
    Web[Website chat / checkout]
    Shop[Marketplace chat]
    Internal[Zalo/Slack nội bộ]
  end

  subgraph AgentLayer["AI Chatbot & Agent Layer"]
    Router[Conversation Router]
    Identity[Identity Resolver]
    Memory[Customer Memory]
    Intent[Intent Classifier]
    RAG[Knowledge Retrieval]
    Policy[Policy & Risk Guard]
    Planner[Action Planner]
    Tool[Tool Executor]
    Handoff[Human Handoff]
  end

  subgraph Core["Community Commerce OS"]
    CRM[CRM / Lifecycle]
    Product[Product / SKU / FAQ]
    Order[Order / PayOS / Shop]
    Funnel[Funnel / Segments]
    Task[Task / Kanban]
    Ticket[CSKH Ticket]
    Campaign[Campaign / Content]
    Leader[Leader / KOC]
    Inventory[Kho / sản xuất]
    Analytics[Dashboard]
  end

  Channels --> Router
  Router --> Identity
  Identity --> Memory
  Memory --> Intent
  Intent --> RAG
  RAG --> Policy
  Policy --> Planner
  Planner --> Tool
  Policy --> Handoff
  Tool --> CRM
  Tool --> Product
  Tool --> Order
  Tool --> Funnel
  Tool --> Task
  Tool --> Ticket
  Tool --> Campaign
  Tool --> Leader
  Tool --> Inventory
  Tool --> Analytics
  Handoff --> Task
  Handoff --> Ticket
```

## 3. Các vai trò AI cần có

Không nên có một bot tổng quát làm tất cả. Nên chia thành các agent/role có quyền hạn rõ.

| Agent | Việc chính | Quyền tự động | Khi phải chuyển người |
| --- | --- | --- | --- |
| Sales Assistant | Hỏi nhu cầu, gợi ý sản phẩm, tạo link đơn | FAQ, gợi ý combo, nhắc thanh toán | Giá đặc biệt, claim sức khỏe, khách khó |
| CSKH Assistant | Hỏi cảm nhận, hướng dẫn dùng, tạo ticket | Tin D+1/D+3/D+7, phân loại feedback | Khiếu nại, hoàn tiền, chất lượng, sức khỏe |
| Community Assistant | Nhắc check-in, gom câu hỏi, tạo poll/game | Bài nhóm đã duyệt, tổng hợp signal | Tranh cãi, spam, câu hỏi nhạy cảm |
| Marketing Assistant | Phân tích comment/trend, gợi ý content | Draft brief, hook, caption, report | Big idea, claim, brand campaign |
| Ops Assistant | Tạo task, nhắc việc, báo cáo vận hành | Task từ event, daily report | Incident, sai đơn, thiếu hàng |
| Inventory Assistant | Cảnh báo tồn, gợi ý sản xuất | Báo tồn thấp, dự báo sơ bộ | Kế hoạch sản xuất lớn, đổi công thức |
| Leader/KOC Assistant | Hỗ trợ mã/ref, content kit, báo cáo đơn | Cấp hướng dẫn, nhắc follow-up | Duyệt leader, payout, tranh chấp |
| Finance Assistant | Tổng hợp doanh thu, công nợ, payout | Report, đối soát sơ bộ | Hoàn tiền, chi tiền, điều chỉnh ledger |

## 4. Omnichannel conversation flow

```mermaid
sequenceDiagram
  participant U as Khách/Leader/Nhân sự
  participant Ch as Channel Adapter
  participant AI as AI Router
  participant KB as Knowledge Base
  participant Core as Commerce OS
  participant H as Người phụ trách

  U->>Ch: gửi tin/comment/inbox
  Ch->>AI: normalized message event
  AI->>Core: resolve identity + lịch sử
  AI->>AI: phân loại intent + risk
  AI->>KB: lấy thông tin sản phẩm/chính sách/SOP
  AI->>AI: tạo câu trả lời hoặc kế hoạch hành động
  alt Rủi ro thấp
    AI->>Ch: trả lời / nhắc / hỏi thêm
    AI->>Core: ghi event + update tag
  else Rủi ro cao hoặc thiếu dữ liệu
    AI->>Core: tạo task/ticket
    Core->>H: giao người xử lý
    H->>Ch: phản hồi khách
  end
```

## 5. Nền tảng và adapter

### 5.1. Zalo

Vai trò:

- Kênh chăm sóc cộng đồng và chuyển đổi chính.
- Group cho challenge, mua chung, feedback, member.
- Zalo cá nhân/OA để follow-up, nhắc đơn, CSKH.

AI làm được:

- Gợi ý/trả lời FAQ sản phẩm.
- Nhắc check-in challenge.
- Tổng hợp câu hỏi trong group.
- Gắn tag khách theo pain point.
- Tạo task cho sales/CSKH.
- Nhắc khách thanh toán/nhận hàng/mua lại trong giới hạn.

Rủi ro:

- Spam nếu nhắn hàng loạt.
- Account bị hạn chế nếu automation quá mạnh.
- Bot trả lời sai trong nhóm đông người.

Guardrails:

- Rate limit theo tài khoản/group.
- Chỉ tự gửi tin template đã duyệt cho low-risk.
- Tin bán hàng nhiều bước phải qua queue.
- Group lớn cần moderation mode: AI gợi ý trước, người duyệt khi nhạy cảm.

### 5.2. Facebook

Vai trò:

- Comment/inbox từ page chính, page vệ tinh.
- Group cộng đồng.
- Account cá nhân dùng vận hành cộng đồng.
- Viral post/video và comment lead.

AI làm được:

- Phân loại comment: hỏi giá, hỏi ship, xin menu, phản hồi, chê/khiếu nại.
- Tạo reply suggestion.
- Tự trả lời keyword đơn giản.
- Đưa lead intent vào CRM.
- Tạo content brief từ comment thắng.
- Scan group signal và đề xuất chủ đề.

Rủi ro:

- Reply quá giống nhau gây giảm trust.
- Inbox/comment automation sai chính sách.
- Quét nhóm/tương tác quá mạnh.

Guardrails:

- Tách official API, non-official tool adapter và human console.
- Không để AI tự chạy hành động high-risk như inbox hàng loạt hoặc kết bạn hàng loạt.
- Có audit log: ai/agent nào tạo reply, gửi lúc nào, trên page/group nào.

### 5.3. TikTok

Vai trò:

- Comment/inbox từ video.
- Livestream questions.
- TikTok Shop chat.
- Kênh chính/vệ tinh/leader/KOC.

AI làm được:

- Gom comment intent theo video.
- Tạo reply ngắn theo tone kênh.
- Tóm tắt câu hỏi livestream.
- Gợi ý video follow-up dựa trên comment.
- Chuyển khách có intent sang website/Zalo/shop.

Rủi ro:

- Comment bot lộ máy móc.
- Trả lời claim sức khỏe quá đà.
- Nhầm giữa nội dung giải trí và tư vấn bán hàng.

Guardrails:

- Reply comment nên ngắn, tự nhiên, có variation.
- Các câu hỏi giá/đặt hàng chuyển sang link/DM/Zalo.
- Case sức khỏe hoặc phản hồi xấu phải chuyển người.

### 5.4. Website / PayOS / Landing

Vai trò:

- Tư vấn trước checkout.
- Gợi ý combo.
- Giảm bỏ giỏ hàng.
- Hỗ trợ thanh toán PayOS.
- Thu lead nếu khách chưa mua.

AI làm được:

- Hỏi nhu cầu và đề xuất combo theo SKU/FAQ.
- Trả lời chính sách giao hàng, bảo quản, thanh toán.
- Hỗ trợ khách đang vướng checkout.
- Tạo payment recovery task nếu PayOS link chưa paid.
- Gắn UTM/ref/campaign vào CRM.

Rủi ro:

- Gợi ý sai giá/tồn kho.
- Hứa giao hàng sai.
- Lộ thông tin đơn hàng nếu không xác thực.

Guardrails:

- Giá/tồn kho/chính sách phải lấy từ hệ thống, không để AI tự bịa.
- Tra cứu đơn cần xác minh phone/order id.
- Nếu payment lỗi hoặc hoàn tiền: tạo task cho người thật.

### 5.5. Marketplace chat

Vai trò:

- Shopee, TikTok Shop, Zalo Shop, các sàn mở rộng.
- Hỏi giá, tồn, giao hàng, voucher, khiếu nại.

AI làm được:

- FAQ sản phẩm.
- Hướng dẫn chọn combo.
- Trả lời theo policy của sàn.
- Gắn tag câu hỏi phổ biến.
- Tổng hợp review và complaint.

Rủi ro:

- Sàn có rule riêng về chat, claim và điều hướng ngoài sàn.
- Tin nhắn sai chính sách có thể ảnh hưởng shop.

Guardrails:

- Mỗi marketplace cần policy profile riêng.
- Không dùng cùng một kịch bản kéo khách ra ngoài nếu sàn cấm.
- Review xấu/ticket phải đưa vào CSKH.

## 6. Intent taxonomy

### 6.1. Khách hàng

| Intent | Ví dụ | Xử lý |
| --- | --- | --- |
| `ask_price` | "Bao nhiêu vậy?" | Gửi menu/giá hiện tại |
| `ask_product` | "Ginger shot dùng sao?" | FAQ sản phẩm |
| `ask_shipping` | "Quận 7 ship không?" | Chính sách giao hàng |
| `ask_payment` | "Thanh toán sao?" | PayOS/COD/bank transfer |
| `ask_health` | "Đau dạ dày uống được không?" | Handoff |
| `buy_intent` | "Cho mình 1 combo" | Tạo đơn/link |
| `payment_issue` | "Không thanh toán được" | Hỗ trợ + task |
| `feedback_good` | "Ngon, dễ uống" | Xin feedback/UGC |
| `feedback_bad` | "Bị chua/quá ngọt" | Ticket CSKH |
| `complaint` | "Giao thiếu/sai/hỏng" | Ticket ưu tiên |
| `reorder` | "Mình đặt lại như cũ" | Tạo đơn mua lại |
| `referral_interest` | "Mua chung được không?" | Referral/leader flow |

### 6.2. Nội bộ

| Intent | Ví dụ | Xử lý |
| --- | --- | --- |
| `create_task` | "Tạo task gọi lại khách A" | Tạo task |
| `order_lookup` | "Đơn chị Lan sao rồi?" | Tra cứu order |
| `campaign_report` | "Báo cáo campaign hôm nay" | Summary |
| `inventory_check` | "Còn bao nhiêu ginger shot?" | Tra tồn |
| `content_idea` | "Tạo 10 hook cho văn phòng" | Draft content |
| `leader_status` | "Leader LONG01 có mấy đơn?" | Báo cáo leader |
| `incident_report` | "Bot lỗi gửi nhầm" | Tạo incident |

## 7. Knowledge base

AI chỉ được trả lời tốt nếu knowledge base được chuẩn hóa.

### Nguồn tri thức

| Nhóm | Nội dung |
| --- | --- |
| Product KB | SKU, thành phần, cách dùng, bảo quản, giá, combo |
| Policy KB | Giao hàng, đổi trả, hoàn tiền, voucher, membership |
| Health claim KB | Câu được nói, câu phải tránh, case phải handoff |
| Sales script | Script theo persona/stage/offer |
| CSKH script | Follow-up, xử lý phản hồi, xin feedback |
| Community script | Bài group, check-in, minigame, challenge |
| Leader/KOC KB | Chính sách ref, hoa hồng, content kit, payout |
| Ops SOP | Đơn hàng, kho, sản xuất, giao hàng, incident |

### Retrieval flow

```mermaid
flowchart LR
  A[User message] --> B[Intent + entity extraction]
  B --> C[Retrieve KB by domain]
  C --> D[Policy/risk filter]
  D --> E{Đủ thông tin?}
  E -->|Có| F[Generate grounded answer]
  E -->|Không| G[Ask clarifying question / handoff]
  F --> H[Log citation/source KB]
```

## 8. Tool actions

AI agent không chỉ trả lời, mà còn gọi tool. Nhưng tool phải chia quyền rõ.

| Tool | Mức rủi ro | Quyền đề xuất |
| --- | --- | --- |
| `search_product_kb` | Thấp | AI tự gọi |
| `get_customer_profile` | Trung bình | AI gọi nếu có quyền channel |
| `create_lead` | Thấp | AI tự gọi |
| `update_customer_tags` | Thấp | AI tự gọi, có audit |
| `create_task` | Thấp | AI tự gọi |
| `create_ticket` | Thấp | AI tự gọi |
| `generate_payment_link` | Trung bình | AI gợi ý hoặc tự tạo nếu cart rõ |
| `send_message` | Trung bình | Chỉ template/low-risk tự gửi |
| `apply_discount` | Cao | Người duyệt |
| `refund_order` | Cao | Người duyệt |
| `approve_leader` | Cao | Người duyệt |
| `send_bulk_message` | Cao | Queue + duyệt + quota |
| `change_inventory_plan` | Cao | Người duyệt |

## 9. Guardrails bắt buộc

### 9.1. Risk classifier

Mỗi message/action phải được phân loại:

| Risk | Ví dụ | Cách xử lý |
| --- | --- | --- |
| Low | Hỏi giá, hỏi menu, hỏi cách bảo quản | AI trả lời theo KB |
| Medium | Hỏi tư vấn combo, thanh toán, reorder | AI trả lời + ghi CRM |
| High | Khiếu nại, hoàn tiền, sức khỏe, khách giận | Handoff + ticket |
| Critical | An toàn thực phẩm, pháp lý, truyền thông xấu | Escalate admin ngay |

### 9.2. Health claim guard

AI không được:

- Nói sản phẩm chữa bệnh.
- Hứa giảm cân chắc chắn.
- Tư vấn thay thuốc/bác sĩ.
- Tư vấn sâu cho bệnh nền, mang thai, trẻ nhỏ, dị ứng nếu chưa có policy.
- Dùng testimonial cá nhân thành cam kết chung.

AI được:

- Nói cách dùng, bảo quản, thành phần theo KB.
- Gợi ý khách hỏi chuyên gia y tế khi có bệnh lý.
- Chuyển người thật khi câu hỏi vượt phạm vi.

### 9.3. Message frequency guard

| Rule | Đề xuất |
| --- | --- |
| Khung giờ | Không tự gửi sau 21h hoặc trước 8h nếu không khẩn |
| Tần suất | Tối đa 1-2 tin chăm sóc/ngày/khách ở MVP |
| Khiếu nại mở | Dừng upsell/marketing |
| Khách opt-out | Không gửi automation |
| Group lớn | Bài bán hàng cần lịch/quota |

## 10. Memory và personalization

AI cần nhớ đủ để chăm sóc tốt, nhưng không quá tự do.

### Nên nhớ

- Tên, phone/Zalo, kênh.
- Sản phẩm đã mua.
- Pain point.
- Dị ứng/ghi chú nếu khách tự cung cấp.
- Lịch sử feedback/ticket.
- Stage funnel.
- Leader/referral liên quan.
- Lần cuối được chăm sóc.

### Không nên lộ

- Địa chỉ đầy đủ nếu không cần.
- Thông tin khách khác.
- Doanh thu nội bộ.
- Hoa hồng leader khác.
- Ghi chú nhạy cảm nội bộ.

## 11. Human handoff

```mermaid
flowchart LR
  A[AI nhận message] --> B{Risk / confidence}
  B -->|Low + high confidence| C[AI trả lời]
  B -->|Medium| D[AI trả lời + tạo note]
  B -->|High| E[Tạo ticket/task]
  B -->|Low confidence| F[Hỏi thêm hoặc handoff]
  E --> G[Assign owner]
  G --> H[Người xử lý]
  H --> I[Cập nhật kết quả]
  I --> J[AI học pattern qua KB/SOP update]
```

Handoff phải có đủ context:

- Tin nhắn gốc.
- Tóm tắt hội thoại.
- Khách là ai, stage nào.
- Đơn hàng liên quan.
- Bot đã trả lời gì.
- Lý do handoff.
- Đề xuất câu trả lời tiếp theo.

## 12. AI cho sale

### Nhiệm vụ

- Hỏi nhu cầu: mục tiêu, khẩu vị, lịch dùng, khu vực giao.
- Gợi ý combo theo persona.
- Gửi menu/ảnh/sản phẩm.
- Tạo giỏ hàng.
- Tạo payment link PayOS.
- Nhắc thanh toán nếu bỏ dở.
- Gắn nguồn campaign/leader.

### Flow sale

```mermaid
flowchart LR
  A[Khách hỏi] --> B[AI hỏi nhu cầu]
  B --> C[Match SKU/combo]
  C --> D[Kiểm tra giá/tồn/chính sách]
  D --> E[Đề xuất combo]
  E --> F{Khách đồng ý?}
  F -->|Có| G[Tạo đơn/link PayOS]
  F -->|Chưa| H[Gửi thêm social proof/FAQ]
  G --> I[Theo dõi payment]
  I --> J[Order paid -> CSKH flow]
```

## 13. AI cho marketing

### Nhiệm vụ

- Tổng hợp comment, inbox, group chat thành insight.
- Phát hiện pain point lặp lại.
- Gợi ý content pillar/hook.
- Tạo brief cho AI Media Factory.
- Đề xuất campaign theo sản phẩm tồn kho/bán chạy.
- Tổng hợp performance theo bài/video/kênh.

### Flow marketing

```mermaid
flowchart LR
  A[Comments / chats / orders / trend] --> B[Insight extraction]
  B --> C[Content angle]
  C --> D[Creative brief]
  D --> E[Post/image/video/group content]
  E --> F[Publish]
  F --> G[Performance]
  G --> B
```

## 14. AI cho CSKH

### Nhiệm vụ

- Tin sau mua D+1/D+3/D+7.
- Hỏi cảm nhận.
- Hướng dẫn dùng/bảo quản.
- Phân loại feedback.
- Tạo ticket khi lỗi.
- Xin review/UGC khi khách hài lòng.
- Gợi ý mua lại/membership khi phù hợp.

### Flow CSKH

```mermaid
flowchart LR
  A[Order delivered] --> B[AI care D+1]
  B --> C{Feedback}
  C -->|Tốt| D[Xin review/UGC]
  C -->|Bình thường| E[Hướng dẫn thêm]
  C -->|Xấu| F[Tạo ticket]
  D --> G[Referral/membership]
  E --> H[Follow-up D+3/D+7]
  F --> I[Người thật xử lý]
```

## 15. AI cho cộng đồng

### Nhiệm vụ

- Lên lịch nội dung nhóm.
- Nhắc check-in challenge.
- Tổng hợp câu hỏi trong group.
- Phát hiện thành viên tích cực.
- Phát hiện khiếu nại/tranh cãi.
- Gợi ý poll/minigame.
- Tạo task follow-up với người có intent.

### Community signal

| Signal | Hành động |
| --- | --- |
| Hay comment/hỏi | Gắn tag warm lead |
| Rủ bạn vào group | Gắn leader signal |
| Check-in đều | Mời membership |
| Feedback tốt | Xin UGC/referral |
| Phàn nàn công khai | Escalate CSKH |
| Hỏi mua chung | Tạo sales task/leader task |

## 16. AI cho vận hành

### Nhiệm vụ

- Nhắc task trễ.
- Tổng hợp đơn cần giao.
- Báo payment pending.
- Báo ticket quá SLA.
- Báo tồn thấp/sản phẩm sắp hết hạn.
- Tạo report cuối ngày.
- Phân tích campaign economics sơ bộ.

### Ops flow

```mermaid
flowchart TB
  A[Order / payment / inventory / ticket events] --> B[Ops Agent]
  B --> C{Loại việc}
  C -->|Đơn hàng| D[Task giao/chuẩn bị]
  C -->|Payment| E[Nhắc thanh toán/đối soát]
  C -->|Kho| F[Cảnh báo tồn/hạn dùng]
  C -->|Ticket| G[Escalate SLA]
  C -->|Report| H[Daily summary]
```

## 17. AI cho leader/KOC

### Nhiệm vụ

- Cung cấp link/ref/code.
- Gửi content kit theo campaign.
- Nhắc leader follow-up nhóm.
- Tổng hợp số lead/đơn/doanh thu/hoa hồng.
- Phát hiện leader cần hỗ trợ.
- Gợi ý leader tiềm năng từ khách hàng.

### Không tự động

- Duyệt leader chính thức.
- Cam kết payout đặc biệt.
- Điều chỉnh hoa hồng.
- Xử lý tranh chấp đơn/ref.

## 18. Data model đề xuất

### `conversation_threads`

| Field | Ý nghĩa |
| --- | --- |
| `id` | Mã hội thoại |
| `channel` | Zalo/Facebook/TikTok/web/shop/internal |
| `external_thread_id` | ID hội thoại bên ngoài |
| `customer_id` | Khách nếu resolve được |
| `leader_id` | Leader nếu liên quan |
| `assigned_owner_id` | Người phụ trách |
| `status` | `open`, `bot_handling`, `human_needed`, `resolved` |
| `risk_level` | `low`, `medium`, `high`, `critical` |
| `last_intent` | Intent gần nhất |

### `conversation_messages`

| Field | Ý nghĩa |
| --- | --- |
| `id` | Mã message |
| `thread_id` | Thread |
| `sender_type` | `customer`, `agent`, `staff`, `system` |
| `message_text` | Nội dung |
| `attachments` | Ảnh/file/link |
| `intent` | Intent nếu có |
| `sentiment` | Tích cực/trung lập/tiêu cực |
| `created_at` | Thời điểm |

### `ai_actions`

| Field | Ý nghĩa |
| --- | --- |
| `id` | Mã action |
| `thread_id` | Hội thoại |
| `agent_type` | sales/cskh/community/ops/marketing |
| `action_type` | reply/create_task/create_order/update_tag/etc |
| `risk_level` | Mức rủi ro |
| `status` | proposed/approved/executed/blocked/failed |
| `tool_name` | Tool được gọi |
| `input` | Input đã sanitize |
| `output` | Output |
| `approved_by` | Người duyệt nếu cần |

### `ai_knowledge_sources`

| Field | Ý nghĩa |
| --- | --- |
| `id` | Mã nguồn |
| `domain` | product/policy/health/sales/cskh/community/ops |
| `title` | Tên tài liệu |
| `version` | Version |
| `approved_by` | Người duyệt |
| `status` | draft/approved/archived |
| `updated_at` | Lần cập nhật |

## 19. Prompt contract

Mỗi agent nên dùng prompt contract cố định, không prompt tùy hứng.

```yaml
agent_role: sales_assistant
channel: zalo
customer_context:
  lifecycle_stage: qualified_lead
  products_viewed:
    - ginger_shot
  previous_orders: []
business_context:
  campaign_id: HEALTHY_OFFICE_2026_05
  allowed_claims:
    - "huong dan dung theo routine"
    - "goi y combo phu hop voi nhu cau"
  blocked_claims:
    - "chua benh"
    - "giam can chac chan"
task:
  objective: answer_and_qualify
  user_message: "Uong cai nay co giam mo khong?"
constraints:
  - answer_only_from_knowledge_base
  - do_not_make_medical_claim
  - handoff_if_health_condition
output:
  reply_text: string
  intent: string
  risk_level: low|medium|high|critical
  next_action: string
  should_handoff: boolean
```

## 20. Triển khai theo giai đoạn

### Phase 1 - AI copilot

Mục tiêu:

- AI gợi ý câu trả lời, người thật duyệt/gửi.
- AI phân loại intent và sentiment.
- AI tạo task/ticket từ hội thoại.
- AI tóm tắt group/chat/comment.

Nên làm trước vì ít rủi ro và học được dữ liệu thật.

### Phase 2 - Low-risk automation

Mục tiêu:

- AI tự trả lời FAQ đã duyệt.
- AI tự gửi tin D+1/D+3/D+7.
- AI tự nhắc check-in challenge.
- AI tự tạo task follow-up.
- AI tự cập nhật tag/segment.

Điều kiện:

- KB đã duyệt.
- Có audit log.
- Có opt-out/rate limit.
- Có handoff rõ.

### Phase 3 - Sales/CSKH semi-agent

Mục tiêu:

- AI hỗ trợ tạo đơn/link PayOS khi thông tin đủ.
- AI xử lý payment pending.
- AI phân luồng khiếu nại.
- AI đề xuất reorder/membership/referral.

Điều kiện:

- Order/payment/inventory API ổn.
- Policy giá/giao hàng/tồn kho rõ.
- Người thật duyệt case nhạy cảm.

### Phase 4 - Operations agent

Mục tiêu:

- AI điều phối task nội bộ.
- AI báo cáo daily/weekly.
- AI phát hiện bottleneck.
- AI đề xuất campaign/production based on data.

Điều kiện:

- Event stream và task system ổn.
- Dashboard có dữ liệu sạch.

## 21. KPI

| Nhóm | KPI |
| --- | --- |
| Response | Thời gian phản hồi, tỷ lệ phản hồi đúng SLA |
| Automation | % hội thoại AI xử lý được, % cần handoff |
| Quality | Tỷ lệ câu trả lời được duyệt, lỗi claim, lỗi chính sách |
| Sales | Lead -> order, payment recovery, AOV |
| CSKH | Follow-up đúng hạn, ticket resolution, complaint rate |
| Community | Check-in rate, group engagement, leader signal |
| Ops | Task tạo đúng, task trễ, incident automation |
| Risk | Tin nhắn bị khách phản ứng xấu, spam report, data exposure |

## 22. Rủi ro và kiểm soát

| Rủi ro | Hậu quả | Kiểm soát |
| --- | --- | --- |
| AI trả lời sai | Mất trust, rủi ro pháp lý | RAG từ KB đã duyệt + risk guard |
| Tư vấn sức khỏe sai | Rất nghiêm trọng | Health claim guard + handoff |
| Spam khách | Mất khách, khóa tài khoản | Rate limit + opt-out + campaign queue |
| Sai giá/tồn/chính sách | Khiếu nại, lỗ | Tool lấy dữ liệu realtime |
| Lộ dữ liệu | Mất uy tín | Phân quyền, masking, audit |
| AI tự gọi tool nguy hiểm | Sai đơn/hoàn tiền/payout | Tool permission + approval |
| Bot làm mất giọng thương hiệu | Khách thấy máy móc | Brand voice + template + review |
| Multi-platform rời rạc | Lặp khách, spam | Identity resolver + unified CRM |

## 23. MVP đề xuất

MVP nên làm 7 phần:

1. Unified conversation inbox cho Zalo/Facebook/web trước.
2. Intent classifier: hỏi giá, hỏi sản phẩm, mua hàng, feedback, khiếu nại, health question.
3. Product/policy/health KB đã duyệt.
4. AI reply suggestion cho sales/CSKH.
5. Auto FAQ low-risk và post-purchase D+1/D+3/D+7.
6. Handoff tạo task/ticket vào Ops/Kanban.
7. Dashboard: số hội thoại, intent, handoff, conversion, complaint.

Chưa nên làm ngay:

- AI tự xử lý hoàn tiền.
- AI tự duyệt leader/payout.
- AI tự inbox hàng loạt.
- AI tự tư vấn sức khỏe sâu.
- AI tự điều phối campaign lớn.

## 24. Kết luận

AI chatbot trong hệ này nên được thiết kế như một lớp agent đa nền tảng, có memory, knowledge base, tool permission, guardrails và human handoff.

Luồng đúng:

```mermaid
flowchart LR
  A[Message/comment/event] --> B[AI classify]
  B --> C[Retrieve KB + customer context]
  C --> D{Risk thấp?}
  D -->|Có| E[AI reply/action]
  D -->|Không| F[Human task/ticket]
  E --> G[CRM/event log]
  F --> G
  G --> H[Dashboard + learning]
```

Khi làm đúng, AI sẽ không chỉ "chat với khách", mà trở thành lớp vận hành nối sale, marketing, CSKH, cộng đồng, leader và nội bộ thành một hệ thống có thể scale.
