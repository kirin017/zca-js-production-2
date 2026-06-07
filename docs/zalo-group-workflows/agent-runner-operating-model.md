# Agent Runner Operating Model For Zalo Group Growth

Tài liệu này mô tả cách để các agent như Codex CLI, Claude Code, hoặc LLM worker khác tham gia vận hành hệ thống kéo nhóm
Zalo mà không bỏ qua kiểm soát chất lượng, quyền riêng tư, quota và Run Authorization.

## 1. Nguyên Tắc Chính

Agent được phép làm việc nặng:

- đọc [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md) để giữ output đúng BYT concept;
- mở rộng nguồn nhóm;
- nhập link/candidate;
- dedupe;
- inspect metadata;
- chấm điểm;
- đọc sample chăm sóc đã được duyệt;
- lập mapping nguồn -> nhóm đích;
- viết nội dung;
- tạo action queue;
- xuất báo cáo.

Agent không được tự ý làm trực tiếp:

- gen group/content/sale kit khiến BYT bị lệch thành săn sale, healthy chung chung hoặc tuyển tuyến thuần túy;
- tự động join nhóm lạ hàng loạt;
- scan thành viên nhóm chưa được duyệt;
- add/invite người vào nhóm nếu chưa có Run Authorization;
- nhắn tin hàng loạt từ direct MCP tool;
- bỏ qua opt-out, duplicate check, daily limit hoặc risk status.

Mọi hành động outbound phải đi qua **Phase 1 action queue** của server. Queue không đồng nghĩa với người duyệt từng
action; action có thể được chạy nếu đã `auto_approved_by_policy` hoặc `human_approved`.

```text
Agent research/planning
-> Group Candidate DB
-> scoring + sample
-> BYT brand concept alignment
-> Run Authorization
-> Phase 1 action queue
-> guardrails
-> authorized runner
-> audit log
```

## 2. Tầng Kỹ Thuật Đã Có Trong Repo

Repo hiện đã có các mảnh phù hợp:

| Thành phần | Vai trò |
| --- | --- |
| `server/` | Operations Server, lưu Phase 1 CRM, group candidates, action queue, guardrails |
| `mcp/` | MCP tools cho Claude Code/LLM client |
| `phase1_*` MCP tools | Tool server-backed, đi qua server và action queue |
| direct `group_*` / `message_*` tools | Tool gọi thẳng Zalo SDK, chỉ nên dùng cho operator hoặc tác vụ nhỏ được kiểm soát |
| `src/apis/*` | SDK API thật: group, message, friend, settings |
| Playwright / Kimi WebBridge | Browser adapter cho platform khó có API ổn định như Facebook, TikTok, Google, landing page, web funnel |

Các tool Phase 1 quan trọng:

| Tool | Mục đích | Mức an toàn |
| --- | --- | --- |
| `phase1_import_group_links` | Import/dedupe link nhóm vào `group_candidates` | An toàn |
| `phase1_inspect_group_links` | Queue/execute inspect nhóm bằng `getGroupLinkInfo` | Read-first |
| `phase1_scan_group_members` | Queue scan thành viên nhóm đã inspect/join | Cần duyệt ngữ cảnh |
| `phase1_enqueue_action` | Tạo action queue cho join/invite/message/post | Queue-only |
| `phase1_run_next_action` | Chạy action đã đủ điều kiện | Chỉ runner/operator |
| `phase1_get_dashboard` | Xem trạng thái queue/account/campaign | An toàn |

## 2.1. Hybrid Tool Strategy

Không nên chọn một công cụ duy nhất cho mọi việc. Chạy hệ này theo 2 đường:

```text
Browser adapter
-> discovery / funnel research / evidence
-> Group Candidate DB
-> ZCA Fast Path
-> Phase 1 queue / guardrails / audit
```

### Browser Adapter

Dùng Playwright hoặc Kimi WebBridge khi cần:

- vào Facebook/TikTok/Google để tìm nhóm, bài đăng, comment, QR, link mời;
- kiểm tra landing page, funnel đối thủ, form, CTA, remarketing flow;
- đọc UI web đã đăng nhập khi không có API chính thức hoặc thư viện ổn định;
- chụp screenshot/evidence để người vận hành duyệt;
- test luồng funnel nhỏ, không phải chạy campaign hàng loạt.

Browser adapter phù hợp với discovery vì nhiều platform khó có thư viện sẵn, dễ đổi API, và thường bị chặn nếu gọi HTTP
trực tiếp. Browser thật xử lý được login/session/cookie/captcha thủ công tốt hơn.

Browser adapter không nên dùng để:

- gửi tin hàng loạt;
- add/invite hàng loạt;
- bypass rate limit;
- thao tác Zalo đã có SDK/API;
- chạy campaign không qua queue/log/Run Authorization.

### ZCA Fast Path

Dùng `zca-js`, MCP và Phase 1 HTTP APIs cho Zalo vì nhanh, có schema, có log và có queue.

Codex/Claude được dùng tự động:

- `phase1_import_group_links`;
- `phase1_inspect_group_links`;
- `phase1_get_dashboard`;
- `phase1_create_agent_job`;
- `phase1_list_agent_jobs`;
- `phase1_claim_agent_job`;
- `phase1_complete_agent_job`;
- `phase1_enqueue_action` để tạo queue;
- các direct read tools như `group_get_all`, `group_get_info`, `group_get_link_info` nếu operator đã cấp direct MCP.

Codex/Claude không được tự động dùng cho campaign:

- direct `message_send`;
- direct `group_add_user`;
- direct `group_join_link`;
- direct `friend_send_request`;
- direct `group_invite_user`.

Nếu cần các hành động này, agent phải tạo action queue qua Phase 1, để action nhận Run Authorization rồi Runner Agent chạy.
Với action lặp lại trong boundary đã duyệt, approval có thể là `auto_approved_by_policy`; với action rủi ro cao thì vẫn
cần human approval.

## 3. Vai Trò Agent

### 3.0. Customer Research Agent

Mục tiêu: distill khách hàng mục tiêu trước khi lập nhóm hoặc mở rộng segment.

Input:

- sales/inbox notes;
- competitor/source group samples đã được duyệt;
- public social/web evidence;
- business inventory;
- brand concept alignment;
- owned customer signals;
- operator assumptions.

Output:

- `Target Customer Research Pack`;
- segment priority score;
- pain, buying trigger, objection, trust bar;
- brand fit, allowed promises, avoid claims;
- BYT growth loop: product_trial, membership, referral, open_point, build_team hoặc brand_alliance;
- source reachability;
- recommendation: create group, test campaign, research-only, reject.

Quyền tool:

- Được đọc corpus/docs/evidence đã cấp quyền.
- Được tổng hợp và chấm điểm segment.
- Được đề xuất group implications cho Strategy Agent.
- Không tự tạo nhóm, join source, scan member hoặc invite người.
- Segment/pain/claim mới không được tự auto-approve chỉ vì score cao.

### 3.1. Discovery Agent

Mục tiêu: mở rộng tầm tìm nhóm.

Input:

- keyword universe;
- danh sách đối thủ;
- link/QR từ web, social, offline, KOC;
- nhóm account đang tham gia.

Output:

- `Group Candidate DB`;
- nguồn phát hiện;
- `use_case`;
- `source_fit_reason`;
- source quality prior;
- next action đề xuất.

Quyền tool:

- Được import candidate.
- Được gọi read-only inspect.
- Được dùng browser adapter để tìm nguồn và lưu evidence.
- Không join hoặc scan nếu candidate chưa được duyệt.

### 3.2. Competitor Research Agent

Mục tiêu: hiểu funnel đối thủ.

Output:

- competitor offer map;
- QR/link group endpoint;
- CTA, hook, painpoint;
- sample chăm sóc nhóm nếu có quyền truy cập hợp lệ;
- insight dùng cho brand/group strategy.

Không dùng output này để kéo người ngay. Đây là nguồn nghiên cứu trước.

### 3.3. Scoring Agent

Mục tiêu: chấm candidate theo nhu cầu hiện tại.

Chấm theo:

- match score;
- buying intent;
- pain level;
- business/CTV/affiliate potential;
- group quality;
- spam risk;
- source-context fit;
- care sample quality;
- final priority.

Output:

- `priority_source_groups`;
- `watchlist_groups`;
- `large_wrong-fit_groups`;
- `rejected_groups`.

### 3.4. Group Care Analyst

Mục tiêu: đọc sample chăm sóc nhóm để biết cách họ nuôi cộng đồng.

Chỉ trích xuất pattern:

- cadence đăng bài;
- tone admin;
- loại offer;
- CTA;
- comment handling;
- objection;
- conversion moment;
- nội dung nào tạo phản hồi.

Không lưu tràn lan raw message và không cần gom dữ liệu cá nhân không phục vụ phân tích.

### 3.5. Strategy Agent

Mục tiêu: biến research thành plan.

Output:

- mapping nhóm nguồn -> nhóm đích;
- kiến trúc nhóm;
- tệp khách ưu tiên;
- content pillar;
- CTA;
- sales handoff;
- CTV/referral/điểm bán plan.

### 3.6. Content Agent

Mục tiêu: tạo nội dung chăm nhóm tự động.

Output:

- lịch đăng;
- caption;
- prompt gen ảnh;
- biến thể A/B;
- bài chào thành viên mới;
- bài deal/gom đơn;
- bài education;
- bài CTV/B2B2C.

Content Agent chỉ tạo asset và queue bài. Không tự post thẳng nếu chưa qua lịch và Run Authorization.

### 3.7. Queue Builder Agent

Mục tiêu: chuyển plan thành action queue.

Được tạo queue:

- `join_group`;
- `scan_group_member`;
- `invite_group`;
- `send_message`;
- `post_group`.

Nhưng mặc định trạng thái phải là `queued`. Outbound action chỉ chạy khi được approve.
Approve ở đây nghĩa là có Run Authorization: policy auto-approval hoặc human approval.

### 3.8. Runner Agent

Mục tiêu: chạy action đã được approve.

Quyền:

- Gọi `phase1_run_next_action`.
- Chỉ chạy theo account role, daily limits, status, duplicate guardrail.
- Dừng khi lỗi/risk tăng.

Runner Agent không được tự tạo nội dung mới và chạy ngay trong cùng bước.

### 3.9. Auditor Agent

Mục tiêu: kiểm soát chất lượng.

Theo dõi:

- action success/failed/blocked;
- account risk;
- duplicate content;
- tỷ lệ out nhóm;
- phản hồi xấu;
- opt-out;
- conversion theo nhóm nguồn.

## 4. Tool Boundary Cho Agent

| Nhóm tool | Ai được dùng | Ghi chú |
| --- | --- | --- |
| Browser adapter: Playwright/Kimi WebBridge | Discovery/Competitor/Group Care Analyst | Tìm nguồn, kiểm tra funnel, chụp evidence, đọc sample có quyền |
| `phase1_get_dashboard` | Mọi agent | Read-only |
| `phase1_import_group_links` | Discovery Agent | Import candidate, không mutate Zalo |
| `phase1_inspect_group_links` | Discovery/Scoring Agent | Read-first, có thể run nếu account scan hợp lệ |
| `phase1_scan_group_members` | Scoring/Runner Agent | Chỉ sau Run Authorization/context rõ |
| `phase1_enqueue_action` | Queue Builder Agent | Tạo queue, chưa chạy outbound |
| `phase1_run_next_action` | Runner Agent/operator | Chỉ chạy action đủ điều kiện |
| Direct `group_join_link` | Operator-only | Không cấp cho agent campaign tự động |
| Direct `group_add_user` | Operator-only | Không dùng cho kéo người hàng loạt |
| Direct `message_send` | Operator-only | Campaign phải qua queue |

## 4.1. Browser Adapter Output Contract

Khi agent dùng Playwright/Kimi WebBridge, output không phải là hành động Zalo ngay. Output phải là artifact có thể kiểm:

| Field | Ý nghĩa |
| --- | --- |
| `platform` | Facebook, TikTok, Google, Zalo Web, landing page, other |
| `url` | URL nơi tìm thấy tín hiệu |
| `screenshot_path` | Screenshot/evidence nếu có |
| `extracted_links` | Link nhóm, QR decoded URL, landing URL |
| `source_context` | Vì sao nguồn này liên quan |
| `use_case` | healthy, deal, pain, CTV, B2B2C, community, competitor research |
| `risk_notes` | Login wall, private group, spam signal, terms/risk |
| `recommended_next_action` | import_candidate, inspect, sample, watchlist, reject |

Sau đó agent dùng `phase1_import_group_links` hoặc tạo `Group Candidate DB` để đưa kết quả về hệ chính.

## 5. Cách Chạy Với Claude Code

### 5.1. Chế độ khuyến nghị: Phase 1 server-backed MCP

Chạy server:

```bash
bun run build
cd server
bun run start:bun
```

Build MCP:

```bash
cd mcp
bun install
bun run build
```

Cấu hình MCP cho Claude Code chỉ dùng Phase 1 server-backed mode:

```json
{
  "mcpServers": {
    "zalo-phase1": {
      "command": "node",
      "args": ["/Users/jin/zca-js/mcp/dist/index.js"],
      "env": {
        "ZCA_PHASE1_BASE_URL": "http://localhost:3324"
      }
    }
  }
}
```

Không set `ZALO_COOKIE`, `ZALO_IMEI`, `ZALO_USER_AGENT` cho agent campaign mặc định. Khi thiếu credentials, MCP vẫn có
thể chạy Phase 1 tools, nhưng tránh mở direct destructive Zalo tools cho agent.

### 5.2. Chế độ operator: direct Zalo MCP

Chỉ dùng khi cần thao tác thủ công có kiểm soát.

```json
{
  "mcpServers": {
    "zalo-direct-operator": {
      "command": "node",
      "args": ["/Users/jin/zca-js/mcp/dist/index.js"],
      "env": {
        "ZALO_COOKIE": "<cookie-json-string>",
        "ZALO_IMEI": "<imei>",
        "ZALO_USER_AGENT": "<user-agent>"
      }
    }
  }
}
```

Không nên cấp profile này cho agent chạy campaign tự động.

## 6. Cách Chạy Với Codex CLI

Codex CLI phù hợp để:

- đọc/ghi docs;
- xử lý Excel/CSV;
- chạy script import/export;
- gọi HTTP endpoint nội bộ;
- sinh prompt/content;
- tạo báo cáo.

Pattern vận hành:

```text
Codex CLI job
-> đọc input Excel/CSV/web research
-> ghi outputs/group-candidates.csv
-> gọi server Phase 1 import/inspect nếu cần
-> tạo score/report
-> enqueue action queued
-> không tự approve/run outbound
```

Nếu cần chạy qua HTTP:

```bash
curl -X POST http://localhost:3324/phase1/group-candidates/import \
  -H 'content-type: application/json' \
  -d '{"links":["https://zalo.me/g/example"],"keywords":["healthy","sữa hạt"]}'
```

Inspect read-first:

```bash
curl -X POST http://localhost:3324/phase1/group-candidates/inspect \
  -H 'content-type: application/json' \
  -d '{"account_id":"scan-account-1","limit":20,"run":false}'
```

Tạo action queue:

```bash
curl -X POST http://localhost:3324/phase1/action-queue \
  -H 'content-type: application/json' \
  -d '{
    "type":"invite_group",
    "account_id":"invite-account-1",
    "target_type":"user",
    "target_id":"<zalo_uid>",
    "campaign_id":"byt-zalo-community",
    "payload":{"group_id":"<target_group_id>","reason":"matched source group and opted-in context"}
  }'
```

## 7. Workflow End-To-End

### Bước 1: Target Customer Research

Customer Research Agent distill segment trước:

```text
sales/inbox notes
competitor/source evidence
business inventory
owned customer signals
operator assumptions
-> Target Customer Research Pack
```

Output: segment priority, pain/trigger, trust bar, brand fit, source reachability, recommended group implications.

### Bước 2: Market Discovery

Discovery Agent mở rộng nguồn:

```text
competitor funnel
public social/web footprint
owned account graph
leader/KOC submission
mini event activation
offline QR
public directory seed
```

Với Facebook/TikTok/Google/landing page, Discovery Agent có thể dùng browser adapter để tìm và lưu evidence. Với Zalo
đã có API, ưu tiên ZCA Fast Path để inspect/import nhanh hơn.

Output: candidate list.

Mini event activation is handled as a source with stronger context than a bare QR: the runner can prepare an
`Event Activation Record`, tracked QR/link, post-event care sequence and sale kit attribution, but it cannot message
attendees unless consent/interaction rules are satisfied.

### Bước 3: Candidate Import

Agent import link vào Phase 1:

```text
phase1_import_group_links
```

Output: deduped `group_candidates`.

### Bước 4: Inspect

Agent inspect metadata:

```text
phase1_inspect_group_links(run=false)
operator reviews
phase1_inspect_group_links(run=true) for approved batch
```

Output: tên nhóm, group id nếu có, member count, raw metadata.

### Bước 5: Score

Scoring Agent chấm theo use case:

```text
match + buying + pain + spending + referral + business + group quality - spam risk
```

Output: priority/watchlist/large wrong-fit/rejected.

### Bước 6: Group Care Sample

Nếu đã có quyền hợp lệ, Group Care Analyst đọc sample và rút pattern. Nếu chưa có sample, candidate không được đẩy thẳng
sang kéo người.

### Bước 7: Mapping

Strategy Agent map:

```text
source group
-> target owned group
-> entry offer
-> first content
-> sales/CTV/B2B2C path
```

### Bước 8: Queue

Queue Builder Agent tạo action:

- join nhóm nguồn nếu cần và hợp lệ;
- scan thành viên nếu đã duyệt;
- invite/add theo batch nhỏ, đúng ngữ cảnh;
- post chăm sóc nhóm đích;
- send follow-up nếu có consent/context.

### Bước 9: Run Authorization

Action queue được cấp quyền chạy bằng một trong hai cách:

| Mode | Khi dùng |
| --- | --- |
| `auto_approved_by_policy` | Action lặp lại, dữ liệu đủ, nằm trong blueprint/audience/role roster/limit đã duyệt |
| `human_approved` | Action rủi ro: owner/role nhạy cảm, segment mới, invite volume lớn, claim nhạy cảm, delete/remove/block không rõ |

Với human approval, operator duyệt action queue:

```text
POST /phase1/action-queue/:actionId/approve
```

### Bước 9: Run

Runner Agent chạy action đã duyệt:

```text
phase1_run_next_action
```

Server tự kiểm:

- account status;
- daily limit;
- duplicate content;
- stale running recovery;
- active account requirement;
- Run Authorization requirement for outbound actions.

### Bước 10: Audit + Feedback Loop

Auditor Agent xuất báo cáo:

- nhóm nguồn nào tạo member tốt;
- nhóm nào out cao;
- nhóm nào sai tệp;
- nội dung nào có phản hồi;
- account nào có risk;
- batch tiếp theo nên tăng/giảm/dừng.

## 8. Guardrails Bắt Buộc

Không triển khai agent kéo nhóm nếu thiếu các điều kiện sau:

- Có `Group Candidate DB`.
- Có use case rõ.
- Có scoring.
- Có Run Authorization trước outbound.
- Có daily limits theo account.
- Có opt-out list.
- Có log action/result.
- Có cơ chế dừng khi lỗi/risk tăng.
- Có content nuôi nhóm trước khi kéo người vào.

## 9. Agent Jobs

`agent_jobs` là lớp persisted job trong Phase 1 để Codex/Claude chạy việc theo job thay vì prompt rời.

| Job type | Agent | Output |
| --- | --- | --- |
| `discover_sources` | Discovery Agent | group candidates |
| `inspect_candidates` | Discovery Agent | metadata |
| `score_candidates` | Scoring Agent | priority lists |
| `analyze_care_sample` | Group Care Analyst | care pattern |
| `build_mapping` | Strategy Agent | source -> target plan |
| `generate_content` | Content Agent | posts/images/prompts |
| `build_queue` | Queue Builder Agent | queued actions |
| `run_approved_queue` | Runner Agent | execution results |
| `audit_campaign` | Auditor Agent | report + next actions |

Lifecycle chuẩn:

```text
queued
-> claim
-> running
-> complete / fail / block / cancel / requeue
```

HTTP endpoints:

| Endpoint | Mục đích |
| --- | --- |
| `GET /phase1/agent-jobs` | List jobs theo status/type/campaign/assigned agent |
| `POST /phase1/agent-jobs` | Tạo job mới |
| `POST /phase1/agent-jobs/claim` | Agent claim job kế tiếp hoặc một job cụ thể |
| `GET /phase1/agent-jobs/:jobId` | Xem job |
| `POST /phase1/agent-jobs/:jobId/complete` | Mark success, lưu output/action IDs |
| `POST /phase1/agent-jobs/:jobId/fail` | Mark failed |
| `POST /phase1/agent-jobs/:jobId/block` | Mark blocked |
| `POST /phase1/agent-jobs/:jobId/cancel` | Cancel job |
| `POST /phase1/agent-jobs/:jobId/requeue` | Đưa job về queued |

MCP tools:

| Tool | Mục đích |
| --- | --- |
| `phase1_create_agent_job` | Tạo agent job |
| `phase1_list_agent_jobs` | List jobs |
| `phase1_claim_agent_job` | Claim job |
| `phase1_complete_agent_job` | Complete job |
| `phase1_fail_agent_job` | Fail/block/cancel/requeue job |

Ví dụ tạo job cho Discovery Agent:

```bash
curl -X POST http://localhost:3324/phase1/agent-jobs \
  -H 'content-type: application/json' \
  -d '{
    "type":"discover_sources",
    "priority":80,
    "campaign_id":"byt-zalo-community",
    "assigned_agent":"discovery-agent",
    "input":{
      "use_case":"healthy",
      "keywords":["sữa hạt","eat clean","giảm cân"],
      "channels":["competitor_funnel","public_social","owned_account_graph"]
    }
  }'
```

Ví dụ claim job:

```bash
curl -X POST http://localhost:3324/phase1/agent-jobs/claim \
  -H 'content-type: application/json' \
  -d '{"agent_id":"discovery-agent","types":["discover_sources","inspect_candidates"]}'
```

Ví dụ complete job sau khi agent đã import candidate:

```bash
curl -X POST http://localhost:3324/phase1/agent-jobs/job_123/complete \
  -H 'content-type: application/json' \
  -d '{
    "output":{
      "imported_candidates":42,
      "priority_candidates":9,
      "watchlist_candidates":18,
      "notes":"ZoLink used only as keyword seed; competitor funnel produced better candidates."
    }
  }'
```

MVP chưa cần scheduler phức tạp. Chỉ cần `agent_jobs` + JSON/CSV + Phase 1 HTTP/MCP tools + Run Authorization là đủ để
agent chạy được có kiểm soát.
