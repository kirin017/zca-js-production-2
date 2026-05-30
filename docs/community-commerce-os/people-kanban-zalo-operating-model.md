# People, Kanban & Zalo Operating Model

Ngày cập nhật: 2026-05-16

## 1. Mục tiêu

Tài liệu này tổng hợp hai hướng cần bổ sung cho Community Commerce OS:

1. **People operating layer**: hệ vận hành con người gồm vai trò, trách nhiệm, nhịp làm việc, KPI, handoff và quyền duyệt.
2. **Self-hosted task/kanban operating core**: bỏ hướng Google Sheets/Lark/Notion/Airtable làm nguồn vận hành chính; dùng một hệ kanban/task self-hosted như `RARgames/4gaBoards`, nối với Zalo bot từ `Tan-Long/zca-js` để gom thông tin, tạo task, nhận báo cáo và gửi yêu cầu.

Mục tiêu không chỉ là có phần mềm quản lý task. Mục tiêu là biến Community Commerce OS thành một hệ điều hành kinh doanh thật: mọi việc có owner, trạng thái, deadline, dữ liệu nguồn, rủi ro, báo cáo và điểm duyệt rõ ràng.

## 2. Kết luận chính

Bộ tài liệu hiện tại đã mạnh ở các phần:

- Commerce/order/payment/customer.
- Zalo/community/growth.
- Campaign/leader/referral attribution.
- AI sales assistant, content, automation và guardrail.
- Dashboard doanh thu, funnel, profit, channel health.

Nhưng còn thiếu lớp vận hành con người ở mức đủ sâu:

- Ai làm việc gì hằng ngày.
- Ai chịu số.
- Ai duyệt.
- Khi lỗi thì ai xử lý.
- Khi scale thì cần thêm người nào trước.
- Bot/AI được làm gì, khi nào phải chuyển người thật.
- Task từ Zalo/order/payment/campaign đi về đâu để không bị trôi.

Vì vậy, cần bổ sung một **Operations Core** ở giữa con người, bot, commerce và analytics.

## 3. Kiến trúc đề xuất

```mermaid
flowchart TB
  subgraph People["People Operating Layer"]
    Founder["Founder / Growth Lead"]
    Production["Production / Kitchen / Warehouse"]
    Sales["Sales / CSKH"]
    Finance["Finance / Reconcile"]
    Marketing["Marketing / Campaign"]
    TechOps["Tech / Ops"]
    LeaderOps["Leader / KOC Manager"]
  end

  subgraph Channels["Input Channels"]
    Zalo["Zalo cá nhân / group"]
    Website["Website / Checkout"]
    Payment["PayOS / Payment Webhook"]
    Campaign["Campaign / QR / Referral"]
    Manual["Manual request"]
  end

  subgraph Bot["Zalo Adapter - zca-js"]
    ZaloListener["Message / Event Listener"]
    ZaloSender["Send Message"]
    ZaloMCP["MCP / Tool Layer"]
  end

  subgraph Bridge["Ops Bridge Service"]
    Intake["Intent & Event Intake"]
    TaskAPI["Task Integration API"]
    Approval["Approval & Guardrail"]
    Report["Report Builder"]
    Audit["Audit Log"]
  end

  subgraph Kanban["Operations Core - 4gaBoards"]
    Boards["Projects / Boards"]
    Lists["Lists / Workflow States"]
    Cards["Cards"]
    Tasks["Checklist Tasks"]
  end

  subgraph Core["Commerce / CRM / Analytics"]
    Customer["Customer / CRM"]
    Order["Order"]
    FinanceData["Revenue / Cost / Profit"]
    Dashboard["Founder / Ops Dashboard"]
  end

  Zalo --> ZaloListener
  ZaloListener --> Intake
  Website --> Intake
  Payment --> Intake
  Campaign --> Intake
  Manual --> Intake

  Intake --> Approval
  Approval --> TaskAPI
  TaskAPI --> Kanban
  Kanban --> Report
  Report --> ZaloSender
  Report --> Dashboard

  Core --> Intake
  Kanban --> People
  People --> Kanban
  Audit --> Dashboard
```

Nguyên tắc:

- `4gaBoards` là nguồn vận hành task/kanban.
- `zca-js` là adapter Zalo, không giữ source-of-truth task.
- `Ops Bridge Service` là lớp trung gian; bot không ghi thẳng vào database của 4gaBoards.
- Commerce/order/payment vẫn có source-of-truth riêng.
- Mọi hành động rủi ro phải có approval, audit log và owner rõ.

## 4. Operations Core bằng 4gaBoards

Chọn mặc định: `RARgames/4gaBoards`.

Lý do phù hợp:

- Self-host được bằng Docker Compose.
- Có PostgreSQL.
- Realtime kanban.
- Có project, board, list, card, task.
- Có Markdown editor, import/export, backup/restore.
- Phù hợp làm task operating core cho đội nhỏ trước khi scale.

Nguồn tham khảo:

- `https://github.com/RARgames/4gaBoards`
- `https://docs.4gaboards.com/docs/intro/`

Các board chuẩn nên tạo:

| Board | Mục đích | Lists đề xuất |
| --- | --- | --- |
| Production | Sản xuất, kho, batch, QC, giao hàng | Plan, Shopping, Prep, Producing, QC, Packed, Delivered, Issue |
| Sales / CSKH | Lead, tư vấn, follow-up, khiếu nại | New Lead, Need Reply, Waiting Payment, Paid Follow-up, Complaint, Won, Lost |
| Finance | Đối soát, hoàn tiền, chi phí, hoa hồng | Need Reconcile, Pending Payment, Paid, Refund Review, Commission Review, Expense Review |
| Tech / Ops | Automation, bot, dashboard, lỗi hệ thống | Intake, Triage, Building, Testing, Deployed, Incident |
| Campaign | Game, activation, content, leader, report | Idea, Brief, Asset, Launch, Monitoring, Report, Learnings |

Metadata chuẩn cho mỗi card:

```yaml
source: zalo | website | payment | campaign | leader | manual
customer_id:
zalo_thread_id:
zalo_message_id:
order_id:
campaign_id:
leader_id:
owner_role:
owner_user:
risk_level: low | medium | high
approval_required: true | false
due_at:
status_sync:
```

Nếu 4gaBoards API chưa đủ cho tạo/sửa card từ service ngoài, hướng triển khai là fork 4gaBoards và thêm integration endpoint tối thiểu. Không nên để bot hoặc automation ghi trực tiếp vào PostgreSQL vì sẽ khó kiểm soát permission, schema change và audit.

## 5. Ops Bridge Service

Ops Bridge Service là lớp nối giữa Zalo bot, 4gaBoards, commerce/order/payment/CRM và dashboard.

API tối thiểu:

| Endpoint | Mục đích |
| --- | --- |
| `POST /zalo/events` | Nhận message/group event từ `zca-js` |
| `POST /tasks` | Tạo card/task trong 4gaBoards |
| `GET /tasks/:id` | Lấy trạng thái task để báo lại Zalo |
| `POST /tasks/:id/comment` | Ghi cập nhật hoặc note từ Zalo vào task |
| `POST /approvals/:id/approve` | Duyệt hành động rủi ro |
| `POST /approvals/:id/reject` | Từ chối hành động rủi ro |
| `GET /reports/daily` | Tạo báo cáo ngày theo role hoặc founder |
| `GET /reports/board/:board_id` | Tóm tắt board |

Chức năng bắt buộc:

- Normalize event từ Zalo, website, payment, campaign.
- Classify intent: sales, CSKH, production, finance, tech, campaign.
- Map intent thành board/list/card.
- Dedupe task theo customer/thread/order/campaign.
- Enforce required fields trước khi tạo task.
- Tự hỏi lại qua Zalo nếu thiếu field quan trọng.
- Ghi audit log cho mọi event, task, approval, report.
- Không execute hành động high-risk nếu chưa được duyệt.

## 6. Zalo bot flows

### 6.1. Tạo task từ tin nhắn

Ví dụ người vận hành nhắn trong Zalo:

- "Tạo task follow-up chị Linh đơn detox 7 ngày, mai 9h nhắn lại."
- "Báo lỗi batch ginger shot hôm nay bị thiếu 10 chai."
- "Nhắc finance đối soát PayOS đơn BYT-1029."
- "Tạo việc sản xuất 50 combo cho campaign văn phòng thứ sáu."

Flow:

```mermaid
sequenceDiagram
  participant User as Người dùng Zalo
  participant Bot as zca-js Bot
  participant Bridge as Ops Bridge
  participant Board as 4gaBoards

  User->>Bot: Gửi yêu cầu
  Bot->>Bridge: POST /zalo/events
  Bridge->>Bridge: Classify intent + extract fields
  alt Thiếu field bắt buộc
    Bridge->>Bot: Hỏi lại field còn thiếu
    Bot->>User: Hỏi bổ sung
  else Đủ field
    Bridge->>Board: Create card/task
    Board->>Bridge: Card created
    Bridge->>Bot: Summary + link
    Bot->>User: Báo đã tạo task
  end
```

### 6.2. Báo cáo ngày

Báo cáo founder nên gồm:

- Doanh thu trong ngày.
- Đơn mới, đơn paid, payment pending.
- Task trễ theo board.
- Complaint/high-risk case.
- Production risk: thiếu hàng, batch lỗi, giao trễ.
- Sales risk: lead chưa trả lời, khách chờ thanh toán, khách sentiment xấu.
- Finance risk: chưa đối soát, refund/commission cần duyệt.

Báo cáo theo role:

- Production: batch hôm nay, batch ngày mai, tồn kho rủi ro, QC issue.
- Sales/CSKH: inbox chưa trả lời, follow-up hôm nay, complaint, payment pending.
- Finance: khoản cần đối soát, refund review, commission review, chi phí bất thường.
- Tech/Ops: bot lỗi, webhook lỗi, automation failed, incident open.
- Marketing: campaign đang chạy, content cần duyệt, report cần chốt, hook thắng/thua.

### 6.3. Approval flow

Các case luôn cần người duyệt:

- Hoàn tiền.
- Đền bù lớn.
- Duyệt hoa hồng lớn.
- Đổi giá bán.
- Ưu đãi lớn.
- Claim sức khỏe nhạy cảm.
- Gửi tin hàng loạt.
- Invite/add group hàng loạt.
- Công bố nội dung ảnh hưởng thương hiệu.

Bot chỉ được:

- Tạo approval card.
- Gửi tóm tắt rủi ro.
- Gửi nút/lệnh approve/reject nếu đã xác thực người duyệt.
- Ghi lại audit log.

Bot không được tự thực thi high-risk action.

## 7. People Operating Layer

### 7.1. Role map

| Role | Trách nhiệm chính | Board chính | Chỉ số chịu trách nhiệm |
| --- | --- | --- | --- |
| Founder / Growth Lead | Chiến lược, offer, ưu tiên, duyệt rủi ro cao | Founder report, Campaign, Finance | Revenue, profit, CAC, LTV, risk |
| Production Lead | Sản xuất, batch, QC, đóng gói, giao hàng | Production | Output/day, lỗi QC, hao hụt, giao đúng hẹn |
| Sales / CSKH Lead | Tư vấn, chốt đơn, follow-up, khiếu nại | Sales / CSKH | Response SLA, conversion, complaint resolution |
| Finance / Ops | Đối soát, chi phí, refund, commission, P&L | Finance | Reconcile SLA, gross/net margin, cashflow |
| Marketing / Campaign | Campaign, content, leader activation, report | Campaign | Lead, QR scan, group join, first order |
| Tech / Ops | Bot, bridge, dashboard, automation, incident | Tech / Ops | Uptime, failed jobs, data quality |
| Leader / KOC Manager | Tuyển, kích hoạt, đo hiệu quả leader/KOC | Campaign, Sales / CSKH | Active leaders, revenue/leader, commission accuracy |

### 7.2. RACI tối thiểu

| Việc | Responsible | Accountable | Consulted | Informed |
| --- | --- | --- | --- | --- |
| Tạo campaign | Marketing | Founder | Production, Sales, Finance | Team |
| Chốt offer/giá | Founder | Founder | Finance, Sales | Marketing |
| Chuẩn bị batch | Production | Production Lead | Marketing, Sales | Founder |
| Chốt đơn | Sales | Sales Lead | Founder nếu high-value | Production, Finance |
| Follow-up sau mua | CSKH | Sales / CSKH Lead | Production nếu lỗi sản phẩm | Founder |
| Đối soát payment | Finance | Finance / Ops | Tech nếu webhook lỗi | Founder |
| Hoàn tiền | Finance | Founder | Sales, CSKH | Customer owner |
| Duyệt hoa hồng | Finance | Founder | Leader Manager | Leader/KOC |
| Bot auto-reply low-risk | Tech / Ops | Sales / CSKH Lead | Founder khi đổi policy | Team |
| Bot/action high-risk | Human approver | Founder | Tech, Sales, Finance | Audit log |

## 8. Nhịp vận hành

| Nhịp | Việc cần làm | Output |
| --- | --- | --- |
| Đầu ngày | Bot gửi daily report theo role | Danh sách việc ưu tiên |
| Trong ngày | Zalo/website/payment tạo task tự động | Task có owner và deadline |
| Cuối ngày | Review task trễ, complaint, payment pending | Daily close report |
| Hằng tuần | Review funnel, production, finance, leader, incident | Quyết định scale/dừng/sửa |
| Hằng tháng | Review P&L, staffing, capacity, playbook | Kế hoạch tháng sau |
| Theo campaign | Brief, launch, monitor, close, report, archive learning | Campaign learning card |

Nguyên tắc: nếu không nằm trên board, coi như chưa được giao việc chính thức.

## 9. Capacity planning

Các ngưỡng cần theo dõi:

| Tín hiệu | Ý nghĩa | Hành động |
| --- | --- | --- |
| Sales task trễ > 20%/ngày | Thiếu sales/CSKH hoặc lead chất lượng thấp | Tăng người trực, giảm campaign, tối ưu script |
| Complaint chưa xử lý > 24h | Rủi ro niềm tin/thương hiệu | Founder review, ưu tiên CSKH |
| Batch issue lặp lại > 2 lần/tuần | Sản xuất/QC chưa ổn | Check BOM, SOP, QC gate |
| Payment pending nhiều | Checkout/follow-up/đối soát có vấn đề | Finance + Sales xử lý |
| Finance reconcile trễ > 1 ngày | Báo cáo profit không đáng tin | Tăng automation hoặc người phụ trách |
| Tech incident mở > 24h | Automation không ổn định | Freeze automation rủi ro cao |
| Founder approval backlog cao | Founder là bottleneck | Delegate approval rule theo ngưỡng tiền/rủi ro |

## 10. KPI và incentive

Không nên chỉ thưởng theo doanh thu vì sẽ làm sales đẩy sai khách, marketing kéo lead kém, production bị ép quá tải.

KPI nên chia theo chất lượng:

| Role | KPI chính | KPI kiểm soát |
| --- | --- | --- |
| Sales | Conversion, AOV, first order | Refund, complaint, wrong claim |
| CSKH | Follow-up completion, repeat rate | Response SLA, CSAT, complaint reopen |
| Production | Output, on-time batch | QC issue, hao hụt, tồn quá hạn |
| Finance | Reconcile SLA, margin accuracy | Payment mismatch, missed refund/commission |
| Marketing | Lead, campaign conversion | Cost/data, cost/first order, poor-fit lead |
| Tech/Ops | Automation uptime, task automation rate | Failed job, duplicate task, data mismatch |
| Leader/KOC | Revenue, active referrals | Refund, complaint, claim violation |

## 11. Test plan

### 11.1. Self-host test

- 4gaBoards chạy được bằng Docker Compose.
- Tạo được project, board, list, card, checklist task.
- Backup/restore chạy được.
- Có user admin/member.

### 11.2. Integration test

- `zca-js` gửi event mẫu sang Ops Bridge.
- Ops Bridge tạo card trong board đúng.
- Card có đủ metadata.
- Bot trả lại link/tóm tắt task vào Zalo thread.
- Bot lấy được trạng thái task và báo lại.

### 11.3. End-to-end scenarios

1. Zalo message tạo sales follow-up card.
2. Payment success tạo finance reconcile card và gửi report về Zalo.
3. Complaint tạo high-risk approval card.
4. Production request tạo card trên Production board.
5. Daily report gom task trễ và gửi về founder thread.

### 11.4. Guardrail scenarios

- Missing field: bot hỏi lại thay vì tạo task mơ hồ.
- Duplicate event: không tạo task trùng.
- High-risk action: chỉ tạo approval, không execute.
- Unauthorized approver: reject approve/reject command.
- Bot/API lỗi: ghi incident card trên Tech / Ops board.

## 12. Backlog triển khai đề xuất

### P0 - Chốt nền vận hành

- Chọn 4gaBoards làm Operations Core.
- Self-host 4gaBoards.
- Tạo board/list chuẩn.
- Chốt metadata card chuẩn.
- Chốt role và approval matrix.

### P1 - Ops Bridge MVP

- Tạo service nhận event từ Zalo.
- Tạo card/task qua API hoặc integration endpoint của 4gaBoards.
- Dedupe task.
- Audit log cơ bản.
- Bot báo lại link task.

### P2 - Zalo bot workflow

- Intent classification cho sales, production, finance, tech, campaign.
- Bot hỏi lại field thiếu.
- Daily report theo founder và role.
- Comment/update task từ Zalo.

### P3 - Approval & guardrail

- Approval card.
- Approve/reject command.
- Role-based approver.
- Guardrail cho refund, commission, health claim, mass messaging.

### P4 - Reporting & scale

- Board summary.
- Founder daily/weekly report.
- SLA overdue report.
- Production/finance/sales risk report.
- Dashboard nối task, order, payment, campaign.

## 13. Assumptions

- Giai đoạn đầu không dùng Google Sheets/Lark/Notion/Airtable làm source-of-truth vận hành.
- 4gaBoards là kanban/task core mặc định, nhưng có thể thay bằng tool self-hosted khác nếu API/permission không đủ.
- `zca-js` giữ vai trò Zalo adapter/bot/runtime.
- Bot không tự thực thi hành động rủi ro cao.
- Commerce/order/payment/customer vẫn là domain riêng, không nhét hết vào kanban.
- Kanban là nơi điều phối công việc, không thay thế kế toán, CRM hoặc order management.
