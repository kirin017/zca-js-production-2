# Technical Docs - Zalo zca-js Community Growth & Care System

## 1. Mục tiêu

Thiết kế hệ thống vận hành Zalo dựa trên `zca-js` để quản lý nhiều tài khoản, nhiều nhóm Zalo lớn, bạn bè/khách hàng và chăm sóc cộng đồng theo hướng bán tự động.

Mục tiêu thực tế:

- Quản lý hàng trăm nhóm Zalo, mỗi nhóm có thể tới khoảng 1.000 thành viên.
- Đồng bộ danh sách nhóm, thành viên nhóm, bạn bè, hội thoại.
- Tạo nhóm, bật link mời, mời/thêm thành viên khi có quyền và có consent.
- Kết bạn/chăm sóc bạn bè/khách hàng theo queue và quota an toàn.
- Chăm sóc nhóm bằng lịch nội dung, welcome flow, FAQ, challenge, mua chung, escalation.
- Gắn Zalo data với CRM, campaign, order, Leader/KOC attribution và customer stage.

Không khuyến nghị:

- Spam hàng loạt không có consent.
- Quét/thu thập dữ liệu từ nhóm không thuộc quyền quản lý hoặc không có căn cứ vận hành hợp lệ.
- Tự động add/kết bạn/gửi tin nhắn hàng loạt không có phê duyệt, không có quota và không có opt-out.
- Coi unofficial Zalo personal API là nền tảng ổn định tuyệt đối.

### Liên kết với các module khác

Zalo là **channel adapter**, không phải toàn bộ chatbot hay CRM. Trong kiến trúc tổng thể:

- [AI Chatbot & Omnichannel Agent System](./technical-ai-chatbot-agent-omnichannel.md) quyết định intent, câu trả lời, handoff và tool action.
- [Customer Funnel & Lifecycle Automation](./technical-customer-funnel-lifecycle-automation.md) quyết định khách đang ở stage nào và nên chăm sóc bước gì.
- [People, Kanban & Zalo Operating Model](./people-kanban-zalo-operating-model.md) nhận task/ticket khi AI hoặc Zalo bot không nên tự xử lý.
- [Leader/KOC Attribution & Commission](./technical-leader-koc-attribution-commission.md) dùng Zalo để kích hoạt leader, group, referral và mua chung.

Vì vậy, dù Zalo được nghiên cứu trước, phần chatbot viết sau vẫn là lớp điều phối nằm phía trên Zalo.

## 2. Kết quả nghiên cứu repo `zca-js`

Repo local: `/Users/jin/zca-js`

### 2.1. Cảnh báo nền tảng

`README.md` ghi rõ đây là unofficial Zalo API cho tài khoản cá nhân, mô phỏng Zalo Web. Việc dùng API có thể làm tài khoản bị lock hoặc banned. Vì vậy mọi automation phải có:

- Quota theo tài khoản.
- Human approval cho hành động rủi ro.
- Audit log.
- Kill switch.
- Dedupe.
- Opt-out.
- Theo dõi sức khỏe session/tài khoản.

### 2.2. Thành phần hiện có

| Thành phần | Vai trò |
| --- | --- |
| `src/apis/*` | Core Zalo API wrapper |
| `server/` | REST server nhiều account, proxy method, listener SSE, UI quản lý |
| `mcp/` | MCP server expose Zalo tools |
| `server/src/bot.ts` | Bot runtime, memory, export CSV bạn bè/nhóm/thành viên nhóm |
| `server/src/routes/account-manager.ts` | Quản lý account, sync profile/friends/groups, export CSV/JSON |
| `server/src/routes/proxy.ts` | Generic REST proxy `/api/{accountId}/{method}` |
| `server/src/routes/listen.ts` | SSE listener cho message, group_event, friend_event... |
| `server/src/store.ts` | Local JSON store cho session, proxy, snapshots, payment, bot memory |

### 2.3. Tool/API đã có liên quan Growth

Bạn bè:

- `findUser(phone)`
- `getMultiUsersByPhones(phone_numbers)`
- `getAllFriends()`
- `getUserInfo(user_id)`
- `sendFriendRequest(message, user_id)`
- `acceptFriendRequest(user_id)`
- `rejectFriendRequest(user_id)`
- `undoFriendRequest(user_id)`
- `getFriendRequestStatus(user_id)`
- `getSentFriendRequest()`
- `getFriendRecommendations()`
- `getRelatedFriendGroup(friend_id)`

Nhóm:

- `getAllGroups()`
- `getGroupInfo(group_id | group_id[])`
- `getGroupMembersInfo(member_id | member_id[])`
- `getGroupChatHistory(group_id, count, cursor)`
- `createGroup({ members, name })`
- `addUserToGroup(member_id | member_id[], group_id)`
- `inviteUserToGroups(user_id, group_id | group_id[])`
- `enableGroupLink(group_id)`
- `disableGroupLink(group_id)`
- `getGroupLinkDetail(group_id)`
- `getGroupLinkInfo({ link, memberPage })`
- `joinGroupLink(link)`
- `getGroupInviteBoxList()`
- `getPendingGroupMembers(group_id)`
- `reviewPendingMemberRequest(...)`
- `changeGroupName`, `changeGroupAvatar`, `addGroupDeputy`, `updateGroupSettings`, `upgradeGroupToCommunity`

Tin nhắn/chăm sóc:

- `sendMessage`
- `sendLink`
- `uploadAttachment`
- `sendVideo`
- `sendTypingEvent`
- `sendSeenEvent`
- `createAutoReply`
- `addQuickMessage`
- `createReminder`
- `createPoll`
- `createNote`
- Listener SSE: `message`, `group_event`, `friend_event`, `typing`, `seen_messages`, `delivered_messages`.

### 2.4. Đã có nền để scan nhóm nhưng chưa có tool high-level

Hiện `account-manager.ts` đã sync groups theo flow:

```text
getAllGroups -> getGroupInfo từng group -> lưu snapshot groups
```

`bot.ts` đã có logic export thành viên nhóm CSV:

```text
getGroupInfo(group_id) -> lấy memVerList -> getGroupMembersInfo(memberIds) -> xuất CSV
```

Nhưng chưa có REST/MCP tool cấp cao dạng:

```text
scan_group_members(account_id, group_id)
scan_all_groups(account_id)
scan_group_link_members(link)
```

Đây là phần nên implement sớm.

### 2.5. Chưa có tool "tìm nhóm" đúng nghĩa

Chưa thấy API/tool kiểu:

```text
searchGroups(keyword)
discoverPublicGroups(keyword)
```

Các nguồn có thể dùng hiện tại:

- `getAllGroups`: nhóm mà account đã tham gia.
- `getGroupLinkInfo`: kiểm tra nhóm từ link mời.
- `getRelatedFriendGroup`: nhóm chung với một bạn bè.
- Link nhóm xuất hiện trong hội thoại.
- Link nhóm do Leader/KOC/admin nhập vào.

Nếu cần "tìm nhóm theo keyword" thật, phải nghiên cứu thêm Zalo Web network khi thao tác search UI, nhưng nên để read-only và experimental.

## 3. Kiến trúc đề xuất

```mermaid
flowchart LR
  subgraph Accounts["Zalo Accounts"]
    A1["Account 1"]
    A2["Account 2"]
    AN["Account N"]
  end

  subgraph Adapter["zca-js Adapter"]
    API["Core APIs"]
    REST["REST Server"]
    MCP["MCP Tools"]
    Listener["SSE Listener"]
  end

  subgraph Growth["Growth Orchestration Layer"]
    Queue["Action Queue"]
    Quota["Quota / Rate Limit"]
    Consent["Consent / Opt-out"]
    Approval["Human Approval"]
    Audit["Audit Log"]
  end

  subgraph Data["Zalo CRM Data"]
    Groups["Groups"]
    Members["Group Members"]
    Contacts["Contacts"]
    Threads["Conversations"]
    Tasks["Follow-up Tasks"]
    Campaigns["Campaigns"]
  end

  subgraph Care["Care Automation"]
    GroupCare["Group Care Flows"]
    FriendCare["Friend/Customer Care"]
    AIAssist["AI Reply Suggestion"]
    Escalation["Human Escalation"]
  end

  Accounts --> Adapter
  Adapter --> Growth
  Adapter --> Data
  Listener --> Threads
  Growth --> Data
  Data --> Care
  Care --> Growth
```

Nguyên tắc:

- `zca-js` chỉ là adapter thao tác Zalo.
- Không để AI gọi trực tiếp tool mutating nguy hiểm ở production.
- Tất cả hành động gửi tin/kết bạn/add group/invite group đi qua queue.
- Queue kiểm tra quota, consent, dedupe, khung giờ, approval.
- CRM là nơi lưu trạng thái khách, nhóm, chiến dịch, chăm sóc.

## 4. Data model đề xuất

```mermaid
erDiagram
  ZALO_ACCOUNT ||--o{ ZALO_GROUP : participates
  ZALO_GROUP ||--o{ ZALO_GROUP_MEMBER : has
  ZALO_CONTACT ||--o{ ZALO_GROUP_MEMBER : appears_in
  ZALO_ACCOUNT ||--o{ ZALO_CONVERSATION : handles
  ZALO_CONVERSATION ||--o{ ZALO_MESSAGE : contains
  ZALO_CONTACT ||--o{ FRIEND_REQUEST : receives
  ZALO_GROUP ||--o{ GROUP_SCAN_JOB : scanned_by
  ZALO_GROUP ||--o{ GROUP_CARE_FLOW : runs
  GROUP_CARE_FLOW ||--o{ CARE_TASK : creates
  ZALO_CONTACT ||--o{ CARE_TASK : assigned_to
  CAMPAIGN ||--o{ GROUP_DISCOVERY_SOURCE : provides
  GROUP_DISCOVERY_SOURCE ||--o{ GROUP_CANDIDATE : finds
  ACTION_QUEUE ||--o{ AUDIT_LOG : writes
```

### `zalo_accounts`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `account_key` | text unique | local accountId |
| `zalo_uid` | text | ownId |
| `display_name` | text | |
| `proxy_url` | text nullable | Nếu dùng |
| `status` | enum | `active`, `paused`, `risk`, `expired`, `banned` |
| `last_login_at` | timestamp | |
| `last_health_check_at` | timestamp | |
| `daily_message_limit` | integer | quota cấu hình |
| `daily_friend_request_limit` | integer | quota cấu hình |
| `daily_group_invite_limit` | integer | quota cấu hình |

### `zalo_groups`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `zalo_group_id` | text unique | groupId/grid |
| `account_id` | uuid | Account dùng để sync |
| `name` | text | |
| `description` | text nullable | |
| `total_member` | integer nullable | |
| `avatar_url` | text nullable | |
| `group_type` | integer nullable | |
| `role` | enum | `owner`, `deputy`, `member`, `unknown` |
| `source` | enum | `owned`, `joined`, `leader_submitted`, `link_import`, `chat_observed` |
| `care_status` | enum | `new`, `active`, `paused`, `archived` |
| `last_scanned_at` | timestamp nullable | |

### `zalo_group_members`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `zalo_group_id` | text | |
| `zalo_uid` | text | |
| `display_name` | text nullable | |
| `zalo_name` | text nullable | |
| `avatar_url` | text nullable | |
| `account_status` | integer nullable | |
| `member_type` | integer nullable | |
| `first_seen_at` | timestamp | |
| `last_seen_at` | timestamp | |
| `scan_job_id` | uuid | |

Unique:

```text
(zalo_group_id, zalo_uid)
```

### `zalo_contacts`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `zalo_uid` | text unique | |
| `phone` | text nullable | |
| `display_name` | text nullable | |
| `zalo_name` | text nullable | |
| `avatar_url` | text nullable | |
| `friend_status` | enum | `unknown`, `not_friend`, `request_sent`, `friend`, `blocked`, `opted_out` |
| `customer_id` | uuid nullable | Link sang commerce CRM |
| `customer_stage` | enum | `unknown`, `lead`, `sampled`, `first_buyer`, `challenge`, `member`, `repeat_buyer`, `leader_candidate` |
| `last_interaction_at` | timestamp nullable | |
| `consent_status` | enum | `unknown`, `opt_in`, `soft_opt_in`, `opt_out` |

### `group_scan_jobs`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `account_id` | uuid | |
| `zalo_group_id` | text | |
| `scan_type` | enum | `group_info`, `members`, `chat_history`, `link_preview` |
| `status` | enum | `queued`, `running`, `completed`, `failed`, `cancelled` |
| `cursor` | text nullable | Nếu có phân trang |
| `total_found` | integer | |
| `error` | text nullable | |
| `started_at` | timestamp nullable | |
| `finished_at` | timestamp nullable | |

### `action_queue`

| Field | Type | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `account_id` | uuid | |
| `action_type` | enum | `send_message`, `send_friend_request`, `invite_to_group`, `add_to_group`, `create_group`, `approve_member`, `send_group_post` |
| `target_type` | enum | `user`, `group`, `thread` |
| `target_id` | text | zalo_uid/group_id/thread_id |
| `payload` | json | message, group_id, template variables |
| `status` | enum | `draft`, `needs_approval`, `queued`, `running`, `done`, `failed`, `cancelled`, `blocked` |
| `risk_level` | enum | `low`, `medium`, `high` |
| `scheduled_at` | timestamp | |
| `approved_by` | uuid nullable | |
| `attempt_count` | integer | |
| `last_error` | text nullable | |

## 5. Flow quét nhóm và thành viên

### 5.1. Quét danh sách nhóm account đang tham gia

```mermaid
sequenceDiagram
  participant Worker
  participant ZCA as zca-js
  participant DB

  Worker->>ZCA: getAllGroups()
  ZCA-->>Worker: gridVerMap[groupId]
  loop each groupId
    Worker->>ZCA: getGroupInfo(groupId)
    ZCA-->>Worker: name, totalMember, memVerList, settings
    Worker->>DB: upsert zalo_groups
  end
  Worker->>DB: save scan summary
```

API low-level hiện có:

```text
getAllGroups()
getGroupInfo(groupId)
```

Tool high-level cần thêm:

```text
growth_sync_group_inventory(account_id)
```

### 5.2. Quét thành viên nhóm

```mermaid
sequenceDiagram
  participant Worker
  participant ZCA as zca-js
  participant DB

  Worker->>ZCA: getGroupInfo(groupId)
  ZCA-->>Worker: memVerList
  Worker->>Worker: normalize member IDs + chunk
  loop chunks
    Worker->>ZCA: getGroupMembersInfo(memberIds)
    ZCA-->>Worker: profiles
    Worker->>DB: upsert contacts + group_members
  end
  Worker->>DB: update group_scan_job completed
```

API low-level hiện có:

```text
getGroupInfo(groupId).gridInfoMap[groupId].memVerList
getGroupMembersInfo(memberIds)
```

Tool high-level cần thêm:

```text
growth_scan_group_members(account_id, group_id, mode = "full" | "incremental")
growth_scan_all_owned_group_members(account_id, max_groups, max_members)
```

### 5.3. Quét nhóm từ link

```text
getGroupLinkInfo({ link, memberPage })
```

Use case:

- Leader gửi link nhóm.
- Admin import CSV link nhóm.
- Bot thấy link nhóm trong hội thoại.
- Hệ thống inspect link, lưu candidate group, totalMember, preview members.

Tool cần thêm:

```text
growth_inspect_group_link(account_id, link, member_pages = 1)
growth_import_group_links(account_id, links[], source)
```

## 6. "Tìm nhóm" khi chưa có tool

Hiện chưa có API `searchGroups(keyword)`. Không nên hứa là có thể tìm mọi nhóm public trên Zalo ngay.

### Cách làm thực dụng trước

1. **Inventory nhóm hiện có**
   - Dùng `getAllGroups`.
   - Phân loại nhóm theo tên, size, hoạt động.

2. **Import link từ Leader/KOC**
   - Leader điền form: tên nhóm, link nhóm, ngành, khu vực, vai trò, quyền đăng bài.
   - Hệ thống dùng `getGroupLinkInfo` để verify.

3. **Parse link nhóm từ hội thoại**
   - Listener bắt message có `https://zalo.me/g/...`.
   - Lưu vào `group_candidates`.
   - Admin duyệt trước khi join/scan.

4. **Related group từ bạn bè**
   - Dùng `getRelatedFriendGroup(friend_id)` để thấy nhóm chung với bạn bè hiện có.
   - Đây không phải public discovery, chỉ là relationship graph.

5. **Manual/web research**
   - Import danh sách link từ web, cộng đồng, form đăng ký, landing page.
   - Tool chỉ inspect và scoring, không tự động join.

### Nghiên cứu tool "tìm nhóm" sau

Nếu muốn làm thật:

- Mở Zalo Web, dùng chức năng search nếu UI có hỗ trợ tìm nhóm/cộng đồng.
- Inspect network request.
- Tạo wrapper read-only, ví dụ `searchGroups(keyword, page)`.
- Đánh dấu experimental.
- Không auto join/add/spam từ kết quả search.
- Log raw response để theo dõi khi Zalo đổi API.

## 7. Flow kết bạn

```mermaid
flowchart TD
  Source["Lead source: form/order/group member/phone list"] --> Normalize["Normalize phone/zalo_uid"]
  Normalize --> Consent{"Has consent or valid context?"}
  Consent -->|No| Block["Do not send request"]
  Consent -->|Yes| Status["getFriendRequestStatus / contact state"]
  Status --> Already{"Already friend/request sent/opt-out?"}
  Already -->|Yes| Skip["Skip + log"]
  Already -->|No| Queue["Create friend_request action_queue"]
  Queue --> Approval{"Needs approval?"}
  Approval -->|Yes| Human["Human approve"]
  Approval -->|No| Quota["Quota check"]
  Human --> Quota
  Quota --> Send["sendFriendRequest"]
  Send --> Result["Update friend_requests + contact"]
```

Quy tắc MVP:

- Chỉ gửi kết bạn cho:
  - Khách đã điền form/đặt hàng/chấp nhận được liên hệ.
  - Thành viên nhóm do doanh nghiệp quản lý và có ngữ cảnh rõ.
  - Lead từ Leader/KOC đã có đồng ý hoặc tương tác trước.
- Không gửi kết bạn đại trà từ danh sách thành viên nhóm lạ.
- Có message template theo context, không dùng một nội dung spam.
- Tự động dừng khi error tăng hoặc account có dấu hiệu risk.

## 8. Flow tạo nhóm, kéo thành viên và chăm sóc nhóm

### 8.1. Tạo nhóm/challenge group

```mermaid
sequenceDiagram
  participant Admin
  participant CRM
  participant Queue
  participant ZCA
  participant Zalo

  Admin->>CRM: Chọn campaign + danh sách khách opt-in
  CRM->>Queue: create_group action
  Queue->>ZCA: createGroup({name, members})
  ZCA-->>Queue: groupId
  Queue->>ZCA: enableGroupLink(groupId)
  Queue->>CRM: lưu group + invite link
  CRM->>Queue: welcome message / group settings
  Queue->>ZCA: updateGroupSettings + sendMessage
```

### 8.2. Kéo thành viên

Nguồn thành viên hợp lệ:

- Khách đã mua/đăng ký challenge.
- Người đã để lại số điện thoại/form.
- Khách được Leader/KOC mời và có consent.
- Thành viên group cũ đã đồng ý chuyển sang group mới.

Kênh kéo:

- Link QR nhóm trên website/form/landing page.
- Gửi link nhóm trong DM sau khi khách đồng ý.
- Invite vào group nếu đã là bạn bè hoặc API cho phép.
- Add trực tiếp chỉ khi đúng quyền và không gây trải nghiệm xấu.

### 8.3. Chăm sóc nhóm

Luồng nhóm 7 ngày ví dụ:

| Ngày | Nội dung | Automation |
| --- | --- | --- |
| D0 | Welcome, luật nhóm, mục tiêu challenge | Bot gợi ý/gửi theo lịch |
| D1 | Hướng dẫn dùng sản phẩm, check-in 1 | Auto post + thu reaction |
| D2 | Mini game/feedback vị | Auto post, AI tổng hợp feedback |
| D3 | Giá trị giáo dục: thói quen healthy | Content scheduled |
| D4 | Nhắc mua chung/combo | Human-approved offer |
| D5 | Câu chuyện khách hàng | Content scheduled |
| D6 | Membership/referral | Human-approved CTA |
| D7 | Tổng kết, upsell, survey | Form + follow-up tasks |

AI nên làm:

- Gợi ý câu trả lời.
- Tóm tắt câu hỏi trong nhóm.
- Phân loại sentiment/intent.
- Tạo follow-up task.

AI chưa nên tự làm ở MVP:

- Tự gửi khuyến mãi hàng loạt.
- Tự tranh luận khi khách khiếu nại.
- Tự tư vấn sức khỏe sâu.
- Tự kick/add member.
- Tự đổi setting nhóm.

## 9. Queue, quota và guardrail

### 9.1. Action types

| Action | Risk | Default policy |
| --- | --- | --- |
| `sync_group_inventory` | low | Auto |
| `scan_group_members` | medium | Auto cho group owned/joined hợp lệ |
| `send_message_existing_customer` | medium | Queue + quota |
| `send_friend_request` | high | Approval + quota |
| `invite_to_group` | high | Approval + consent + quota |
| `add_to_group` | high | Approval bắt buộc |
| `broadcast_group_message` | high | Approval bắt buộc |
| `change_group_settings` | high | Admin only |
| `join_group_link` | high | Admin only |

### 9.2. Quota đề xuất ban đầu

Không có con số nào đảm bảo an toàn tuyệt đối vì Zalo có thể thay đổi rule. Bắt đầu bảo thủ, đo lỗi rồi mới tăng.

| Hành động | Default/account/day | Ghi chú |
| --- | --- | --- |
| Tin chăm sóc 1-1 có context | 50-100 | Chỉ khách có tương tác/consent |
| Friend request | 10-30 | Human-approved |
| Invite group | 20-50 | Chỉ opt-in |
| Group broadcast | 3-5/group/day | Nội dung giá trị, không spam |
| Group member scan | Theo lịch đêm | Ưu tiên nhóm owned |

Guardrail:

- Per-account daily quota.
- Per-thread cooldown.
- Per-contact cooldown.
- Dedupe trong 30 ngày.
- Opt-out keyword: `Dừng`, `Stop`, `Không nhận tin`.
- Error-rate breaker: nếu lỗi vượt ngưỡng thì pause account.
- Quiet hours: không gửi ngoài khung giờ cho phép.
- Template approval cho message hàng loạt.

## 10. Tool/API mới nên implement

### 10.1. Group scan tools

```text
POST /growth/:accountId/groups/sync
POST /growth/:accountId/groups/:groupId/scan-members
POST /growth/:accountId/groups/scan-all-members
GET  /growth/:accountId/groups/:groupId/members
GET  /growth/:accountId/group-scan-jobs/:jobId
```

MCP tools tương ứng:

```text
growth_sync_group_inventory
growth_scan_group_members
growth_get_group_members
growth_inspect_group_link
```

### 10.2. Discovery tools

```text
POST /growth/:accountId/group-links/inspect
POST /growth/:accountId/group-links/import
GET  /growth/group-candidates
POST /growth/group-candidates/:id/approve
```

Experimental:

```text
growth_search_group_candidates(keyword)
```

Ghi chú: `growth_search_group_candidates` chỉ làm sau khi reverse-engineer endpoint ổn định. MVP không phụ thuộc tool này.

### 10.3. Friend/customer care tools

```text
POST /growth/:accountId/contacts/resolve-phones
POST /growth/:accountId/friend-requests/enqueue
GET  /growth/:accountId/friend-requests
POST /growth/:accountId/friend-requests/:id/approve
POST /growth/:accountId/action-queue/run
```

### 10.4. Group care tools

```text
POST /growth/:accountId/group-care-flows
POST /growth/:accountId/group-care-flows/:id/tasks/generate
GET  /growth/:accountId/care-tasks
POST /growth/:accountId/care-tasks/:id/approve
POST /growth/:accountId/care-tasks/:id/send
```

## 11. Worker design

```mermaid
flowchart TD
  Scheduler["Scheduler"] --> Jobs["Job Queue"]
  Jobs --> Guard["Guardrail Engine"]
  Guard -->|Allowed| Executor["zca-js Executor"]
  Guard -->|Blocked| Blocked["Blocked + reason"]
  Executor --> Zalo["Zalo API"]
  Zalo --> Result["Result"]
  Result --> DB["Persist result"]
  Result --> Audit["Audit log"]
  Result --> Metrics["Metrics"]
```

Worker cần:

- Idempotency key cho từng action.
- Retry có giới hạn.
- Dead-letter queue.
- Account health breaker.
- Audit every action.
- Metrics theo account, group, campaign.

## 12. Dashboard vận hành

Màn cần có:

1. **Account Health**
   - Account online/offline.
   - Session expired.
   - Proxy/IP.
   - Quota đã dùng hôm nay.
   - Error rate.

2. **Group Inventory**
   - Danh sách nhóm.
   - Tổng thành viên.
   - Vai trò account trong nhóm.
   - Last scanned.
   - Care status.

3. **Member Scan**
   - Scan jobs.
   - New members.
   - Removed members.
   - Contacts matched customer.

4. **Friend Request Queue**
   - Pending approval.
   - Sent.
   - Accepted.
   - Failed.
   - Opt-out.

5. **Group Care Calendar**
   - Lịch post.
   - Template.
   - Approval status.
   - Kết quả engagement.

6. **Conversation Inbox**
   - Tin chưa trả lời.
   - AI suggested reply.
   - Follow-up task.
   - Escalation.

## 13. Liên kết với Community Commerce OS

```mermaid
flowchart LR
  ZaloGroup["Zalo Groups"] --> Members["Group Members"]
  Members --> Contacts["Zalo Contacts"]
  Contacts --> CRM["Customer CRM"]
  CRM --> Orders["Orders/PayOS"]
  CRM --> Tasks["Follow-up Tasks"]
  CRM --> Campaigns["Campaign Analytics"]
  Campaigns --> Leader["Leader/KOC Attribution"]
  Tasks --> ZaloCare["Zalo Care Queue"]
  ZaloCare --> ZaloGroup
```

Mapping fields:

| Zalo | Commerce OS |
| --- | --- |
| `zalo_uid` | `customer.zalo_uid` |
| `phone` | `customer.phone` |
| `zalo_group_id` | `campaign.source_detail` hoặc `community_group.id` |
| `thread_id` | `conversation.zalo_thread_id` |
| `message` | `interaction_log` |
| `group_join` | `campaign_event` |
| `friend_request_accepted` | `customer_stage = reachable` |

## 14. Phasing triển khai

### Phase 0 - Policy và scope

Deliverables:

- Automation policy.
- Opt-out rule.
- Default quotas.
- Role permissions.
- Account risk dashboard.

Không làm code gửi hàng loạt trước khi xong phase này.

### Phase 1 - Inventory nhóm/bạn bè

Trong `zca-js`:

- Chuẩn hóa sync groups/friends vào database hoặc store mới.
- Expose endpoint high-level `groups/sync`.
- Export CSV/JSON.
- Đo account health.

Deliverable:

- Biết mỗi account có bao nhiêu nhóm, nhóm nào bao nhiêu thành viên.

### Phase 2 - Quét thành viên nhóm

Trong `zca-js`:

- Tạo `scan_group_members`.
- Chunk `memVerList`.
- Upsert contacts + group_members.
- UI xem scan jobs.

Deliverable:

- Có danh sách thành viên nhóm owned/joined hợp lệ, dedupe theo `zalo_uid`.

### Phase 3 - Group discovery không có search tool

MVP:

- Import group links.
- Inspect link bằng `getGroupLinkInfo`.
- Parse link nhóm từ hội thoại.
- Duyệt group candidates.

Sau MVP:

- Research endpoint search group nếu Zalo Web có.
- Tool read-only experimental.

Deliverable:

- Có pipeline tìm/đánh giá group candidate mà không phụ thuộc public search.

### Phase 4 - Friend request và invite queue

- Tạo action queue.
- Approval workflow.
- Quota per account.
- Friend status check.
- Result tracking.

Deliverable:

- Kết bạn/mời nhóm bán tự động, có log và dừng được.

### Phase 5 - Group care automation

- Lịch nội dung.
- Welcome flow.
- Challenge check-in.
- AI tổng hợp câu hỏi và gợi ý trả lời.
- Human approve message campaign.

Deliverable:

- Nhóm được chăm sóc đều mà không spam.

### Phase 6 - Scale hardening

- Database production.
- Worker queue.
- Metrics.
- Alert.
- Backup.
- Data retention/privacy.

Deliverable:

- Chạy nhiều account/nhiều nhóm ổn định hơn, có khả năng audit.

## 15. Acceptance criteria MVP

MVP Zalo growth được coi là đạt khi:

- Login được nhiều account và xem health.
- Sync được danh sách nhóm/bạn bè của từng account.
- Scan được thành viên của ít nhất 5-10 nhóm do mình quản lý hoặc có quyền vận hành.
- Lưu được `zalo_groups`, `zalo_contacts`, `zalo_group_members`.
- Import link nhóm và inspect bằng `getGroupLinkInfo`.
- Có queue kết bạn/invite với approval và quota.
- Có opt-out và dedupe.
- Có dashboard basic cho nhóm, member scan, friend requests, action queue.
- Bot/AI chỉ gợi ý hoặc làm tác vụ thấp rủi ro; hành động rủi ro cần approve.

## 16. Quyết định đề xuất

- Bắt đầu bằng **Group Inventory + Member Scan**, vì đây là nền dữ liệu.
- Không bắt đầu bằng gửi tin/kết bạn hàng loạt.
- `zca-js` giữ vai trò adapter và worker executor.
- CRM/Commerce OS giữ nguồn sự thật cho customer/campaign/order.
- `find group` MVP không làm public search; dùng import/link/candidate pipeline trước.
- Tool "search group by keyword" chỉ nghiên cứu sau, read-only, experimental.
- Tất cả action có tác động tới người dùng phải đi qua queue, quota, approval và opt-out.
