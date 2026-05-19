# Zalo Phase 1 - Codex Implementation Plan & Prompt

File này dùng để giao việc cho Codex khi triển khai phase 1 trong repo `zca-js`.

## 1. Hai repo GitHub cần đặt vào context

Codex phải đọc và hiểu ranh giới giữa 2 repo này trước khi code:

1. `zca-js` - Zalo adapter/tooling layer  
   Repo: https://github.com/Tan-Long/zca-js

2. `ZaloCRM` - unified inbox/CRM để người vận hành vào nhắn thủ công  
   Repo: https://github.com/locphamnguyen/ZaloCRM  
   Release tham khảo: https://github.com/locphamnguyen/ZaloCRM/releases/tag/v3.0

Ranh giới bắt buộc:

- `zca-js` xử lý thao tác kỹ thuật với Zalo: account/session, scan phone, inspect group, scan member, action queue, gửi tin, kết bạn, mời nhóm, listener/event.
- ZaloCRM gom inbox nhiều account, lưu contact/conversation, để sales/CSKH vào trả lời thủ công ở phase 1.
- Phase 1 chưa làm AI full auto reply. Chỉ chuẩn bị dữ liệu để sau này thêm AI suggest/RAG.

## 2. Tài liệu bắt buộc phải đọc trước khi code

Trong repo `zca-js`, đọc:

- `AGENTS.md`
- `README.md`
- `METHODS.md`
- `EVENTS.md`
- `ZALOCRM-PLAN.md`
- `ZALOCRM-METHODS-PRIORITY.md`
- `package.json`
- `server/package.json`
- `server/src/index.ts`
- `server/src/routes/proxy.ts`
- `server/src/routes/listen.ts`
- `server/src/routes/accounts.ts`
- `server/src/routes/account-manager.ts`
- `server/src/sessions.ts`
- `server/src/store.ts`
- `mcp/src/index.ts`
- `src/apis.ts`
- `src/apis/findUser.ts`
- `src/apis/getMultiUsersByPhones.ts` nếu tồn tại; nếu chưa có thì tìm method tương đương trong `src/apis`
- `src/apis/getUserInfo.ts`
- `src/apis/getFriendRequestStatus.ts`
- `src/apis/getSentFriendRequest.ts`
- `src/apis/getAllGroups.ts`
- `src/apis/getGroupLinkInfo.ts`
- `src/apis/getGroupLinkDetail.ts`
- `src/apis/joinGroupLink.ts`
- `src/apis/getGroupInfo.ts`
- `src/apis/getGroupMembersInfo.ts`
- `src/apis/getGroupChatHistory.ts`
- `src/apis/sendMessage.ts`
- `src/apis/sendLink.ts`
- `src/apis/uploadAttachment.ts`
- `src/apis/sendVideo.ts`
- `src/apis/sendFriendRequest.ts`
- `src/apis/inviteUserToGroups.ts`
- `src/apis/addUserToGroup.ts`
- `src/apis/updateProfile.ts`
- `src/apis/changeAccountAvatar.ts`
- `src/apis/fetchAccountInfo.ts`
- `src/apis/keepAlive.ts`
- `src/apis/getOwnId.ts`
- `src/apis/getCookie.ts`
- `src/apis/listen.ts`

Trong repo `suja-clone`, đọc các docs phase 1:

- `/Users/jin/suja-clone/docs/community-commerce-os/zalo_phase1/README.md`
- `/Users/jin/suja-clone/docs/community-commerce-os/zalo_phase1/4-step-operating-flow.md`
- `/Users/jin/suja-clone/docs/community-commerce-os/zalo_phase1/leader_phase_1.md`
- `/Users/jin/suja-clone/docs/community-commerce-os/zalo_phase1/tech_phase_1.md`
- `/Users/jin/suja-clone/docs/community-commerce-os/zalo_phase1/sales-channel-implementation-plan.md`
- `/Users/jin/suja-clone/docs/community-commerce-os/technical-zalo-zca-js-community-growth.md`
- `/Users/jin/suja-clone/docs/community-commerce-os/github-research-tan-long.md`

Không bắt đầu code nếu chưa đọc các file trên và chưa ghi lại trong response phần "Đã đọc".

## 3. Mục tiêu phase 1

Triển khai nền kỹ thuật để vận hành Zalo theo flow:

```text
Lập account -> Gom nick về tool -> Quét data -> Chấm điểm/phân tệp -> Mời nhóm/kết bạn -> Chăm nhóm -> Gom inbox về ZaloCRM -> Notification -> Người thật trả lời -> Cập nhật stage
```

Kết quả phase 1 cần có:

- Quản lý nhiều account/session Zalo.
- Profile set cho account theo campaign: avatar, bio, tên/metadata nếu API hỗ trợ.
- Phone resolve pipeline cho danh sách SĐT.
- Group link inspect pipeline cho danh sách link nhóm.
- Group/member scan pipeline.
- Action queue cho các hành động Zalo.
- Limit/account guardrail để account bền.
- Dedupe nội dung: không gửi cùng một nội dung cho toàn bộ data; không gửi lặp cùng một nội dung cho một khách.
- Listener nhận inbox/event.
- Sync/handoff sang ZaloCRM hoặc webhook adapter tạm.
- Notification khi có inbox mới hoặc inbox quá SLA.
- Data stage để sales/CSKH cập nhật: `new_lead`, `engaged`, `sales_ready`, `ordered`, `paid`, `cskh`, `repeat`, `lost`, `opt_out`.
- Dashboard hoặc API tối thiểu để xem account risk, queue, phone scan, group scan, inbox, notification, conversion.

## 4. Nguyên tắc thiết kế

- `zca-js` là adapter/executor, không phải CRM source of truth dài hạn.
- Mọi thao tác gửi/kết bạn/mời nhóm/post nhóm phải đi qua `action_queue`, không gọi trực tiếp từ script rời rạc.
- Mọi action phải có log: account, target, campaign, template, payload, result, error, timestamp.
- Không sửa `src/apis.ts` bằng tay. File này auto-generated theo `AGENTS.md`.
- Ưu tiên mở rộng `server/` và `mcp/` trước, chỉ thêm core API trong `src/apis/` nếu thực sự thiếu method.
- Không chạy integration test cần credential thật nếu chưa được giao credential.
- Verify tối thiểu bằng lint/build và test mock/local route nếu có thể.

### 4.1 Module triển khai phase 1

Chia phase 1 theo module để Codex có thể làm từng PR nhỏ, nhưng vẫn giữ chung data contract:

- Account/Profile: quản lý account, role, status, limit, profile set và health/risk.
- Lead Intake/Phone Resolve: import, normalize, dedupe SĐT, resolve UID/profile và friend status.
- Group Intelligence: import link nhóm, inspect link, score nhóm, scan member và lưu nguồn.
- Action Queue/Executor: tạo, duyệt, chạy action, guardrail account, dedupe target/template/content và log kết quả.
- Conversation/ZaloCRM Handoff: ingest listener/webhook, lưu `conversation_events`, sync/mock sync sang ZaloCRM.
- Notification/SLA: cảnh báo inbox mới, inbox quá SLA, account risk và queue failed.
- Stage/Funnel: cập nhật stage khách hàng, ghi `customer_stage_history`, phục vụ conversion dashboard.
- Dashboard/MCP: expose JSON dashboard và MCP tools tương ứng cho operator/agent.
- Docs/Verification: docs chạy phase 1, lint/build, và hướng dẫn blocker nếu thiếu credential thật.

## 5. Data model đề xuất

Nếu repo đang dùng JSON store trong `server/src/store.ts`, có thể mở rộng theo pattern hiện có. Nếu thấy đã có DB tốt hơn thì dùng DB đó. Tối thiểu cần các bảng/collection/file sau:

### `zalo_accounts`

| Field | Ghi chú |
| --- | --- |
| `account_id` | ID nội bộ, ví dụ `A_SCAN_01` |
| `phone` | SĐT SIM/nick |
| `kind` | `new_sim`, `clone_hard`, `brand`, `test` |
| `role` | `scan`, `friend`, `invite`, `group_care`, `inbox_sale`, `cskh` |
| `status` | `warming`, `active`, `limited`, `reported`, `locked` |
| `owner` | Người phụ trách |
| `campaign_id` | Campaign hiện tại |
| `profile_set_id` | Bộ profile đang dùng |
| `daily_limits` | Limit theo role |
| `risk_flags` | Dấu hiệu bị báo xấu/hạn chế |
| `last_health_check_at` | Lần check gần nhất |

### `profile_sets`

| Field | Ghi chú |
| --- | --- |
| `profile_set_id` | ID bộ profile |
| `campaign_id` | Campaign/ngách |
| `avatar_path` | File avatar |
| `display_name` | Nếu API hỗ trợ đổi |
| `bio` | Bio/status |
| `target_segment` | Tệp khách |
| `opening_script_id` | Script làm quen |

### `lead_sources`

| Field | Ghi chú |
| --- | --- |
| `source_id` | ID nguồn |
| `type` | `phone_list`, `zalo_group`, `facebook`, `google_maps`, `yellow_pages`, `website`, `payos`, `event`, `leader` |
| `campaign_id` | Campaign |
| `raw_ref` | Link/file/ref gốc |
| `quality_score` | Điểm nguồn |

### `phone_leads`

| Field | Ghi chú |
| --- | --- |
| `phone` | SĐT normalized |
| `source_id` | Nguồn |
| `zalo_uid` | UID resolve được |
| `profile_name` | Tên Zalo |
| `friend_status` | Trạng thái kết bạn |
| `segment` | Tệp khách |
| `stage` | Stage hiện tại |
| `last_touch_at` | Lần chạm gần nhất |
| `next_follow_up_at` | Lịch follow-up |

### `group_candidates`

| Field | Ghi chú |
| --- | --- |
| `group_link` | Link nhóm |
| `group_id` | Nếu lấy được |
| `name` | Tên nhóm |
| `member_count` | Số member |
| `keywords` | Keyword/ngách |
| `score` | Điểm chuyển đổi |
| `score_breakdown` | Chi tiết điểm |
| `status` | `new`, `inspected`, `priority`, `joined`, `rejected`, `error` |

### `group_members`

| Field | Ghi chú |
| --- | --- |
| `group_id` | Nhóm nguồn |
| `zalo_uid` | UID member |
| `name` | Tên |
| `source_id` | Nguồn |
| `stage` | Stage |
| `tags` | Tag nhu cầu nếu có |

### `action_queue`

| Field | Ghi chú |
| --- | --- |
| `action_id` | ID |
| `type` | `resolve_phone`, `inspect_group`, `scan_group_member`, `send_message`, `send_friend_request`, `invite_group`, `post_group`, `update_profile` |
| `account_id` | Nick thực hiện |
| `target_type` | `user`, `group`, `phone`, `group_link` |
| `target_id` | UID/group/phone/link |
| `campaign_id` | Campaign |
| `template_id` | Template/script |
| `payload` | Data gửi |
| `status` | `queued`, `approved`, `running`, `success`, `failed`, `skipped`, `blocked` |
| `reason` | Lý do skip/block/fail |
| `created_at` | Tạo lúc |
| `executed_at` | Chạy lúc |

### `conversation_events`

| Field | Ghi chú |
| --- | --- |
| `event_id` | ID |
| `account_id` | Nick nhận/gửi |
| `thread_id` | User/group thread |
| `thread_type` | `user`, `group` |
| `direction` | `inbound`, `outbound` |
| `message_text` | Nội dung text nếu có |
| `attachments` | File/link nếu có |
| `campaign_id` | Attribution |
| `source_id` | Nguồn |
| `zalo_crm_thread_url` | Link mở ZaloCRM nếu có |
| `created_at` | Thời gian |

### `customer_stage_history`

| Field | Ghi chú |
| --- | --- |
| `customer_id` | UID/phone/contact id |
| `old_stage` | Stage cũ |
| `new_stage` | Stage mới |
| `reason` | Lý do |
| `operator` | Người đổi |
| `created_at` | Thời gian |

### `notifications`

| Field | Ghi chú |
| --- | --- |
| `notification_id` | ID |
| `type` | `new_inbox`, `sla_overdue`, `account_risk`, `queue_failed` |
| `owner` | Người nhận |
| `account_id` | Nick |
| `thread_id` | Hội thoại |
| `message` | Nội dung thông báo |
| `status` | `sent`, `read`, `failed` |
| `created_at` | Thời gian |

## 6. API/route cần triển khai trong `server/`

Ưu tiên thêm route theo module, có thể đặt dưới `server/src/routes/zalo-phase1.ts` hoặc tách nhỏ nếu codebase đang có pattern rõ hơn.

### Account/profile

- `GET /phase1/accounts`
- `PATCH /phase1/accounts/:accountId/role`
- `PATCH /phase1/accounts/:accountId/status`
- `POST /phase1/profile-sets`
- `POST /phase1/accounts/:accountId/apply-profile-set`

### Phone resolve

- `POST /phase1/phone-leads/import`
- `POST /phase1/phone-leads/resolve`
- `GET /phase1/phone-leads`
- `GET /phase1/phone-leads/:phone`

### Group inspect/scan

- `POST /phase1/group-candidates/import`
- `POST /phase1/group-candidates/inspect`
- `POST /phase1/group-candidates/:groupId/score`
- `POST /phase1/group-candidates/:groupId/scan-members`
- `GET /phase1/group-candidates`

### Action queue

- `POST /phase1/action-queue`
- `POST /phase1/action-queue/:actionId/approve`
- `POST /phase1/action-queue/run-next`
- `GET /phase1/action-queue`
- `GET /phase1/action-queue/stats`

### Conversation/ZaloCRM/notification

- `POST /phase1/webhooks/zalo-event`
- `POST /phase1/zalo-crm/sync-conversation`
- `POST /phase1/notifications/test`
- `GET /phase1/notifications`
- `PATCH /phase1/customers/:customerId/stage`

### Dashboard

- `GET /phase1/dashboard`

Dashboard tối thiểu trả về:

- Account theo status/risk.
- Queue theo status/type.
- Phone resolve count.
- Group inspect/scan count.
- Inbox mới/chưa xử lý.
- Notification/SLA.
- Stage funnel: `new_lead -> engaged -> sales_ready -> ordered -> paid -> cskh -> repeat/lost`.
- Script/template performance nếu đã có template id.

## 7. MCP tools cần có hoặc cần map lại

Nếu MCP hiện đã có tool tương đương thì chỉ chuẩn hóa tên/description và docs. Nếu thiếu thì thêm:

- `phase1_import_phone_leads`
- `phase1_resolve_phone_leads`
- `phase1_import_group_links`
- `phase1_inspect_group_links`
- `phase1_scan_group_members`
- `phase1_enqueue_action`
- `phase1_run_next_action`
- `phase1_get_dashboard`
- `phase1_update_customer_stage`
- `phase1_send_test_notification`

Tool MCP không được bypass `action_queue` cho các hành động gửi/kết bạn/mời nhóm.

## 8. Mapping `zca-js` method

| Use case | Method ưu tiên |
| --- | --- |
| Resolve phone | `findUser`, method bulk phone nếu có |
| Enrich user | `getUserInfo` |
| Check friend status | `getFriendRequestStatus`, `getSentFriendRequest` |
| Send friend request | `sendFriendRequest` |
| List groups | `getAllGroups` |
| Inspect group link | `getGroupLinkInfo`, `getGroupLinkDetail` |
| Join group | `joinGroupLink` |
| Get group info | `getGroupInfo` |
| Get members | `getGroupMembersInfo` |
| Read group history | `getGroupChatHistory` |
| Send message | `sendMessage`, `sendLink`, `uploadAttachment`, `sendVideo` nếu có |
| Invite/add group | `inviteUserToGroups`, `addUserToGroup` |
| Profile | `updateProfile`, `changeAccountAvatar`, `fetchAccountInfo` |
| Listener | `listen`, server SSE listener |
| Session health | `keepAlive`, `getOwnId`, `fetchAccountInfo`, `getCookie` |

## 9. Phase triển khai

### Phase A - Audit và skeleton

Output:

- Đọc docs bắt buộc.
- Ghi lại current architecture ngắn trong PR/response.
- Tạo route/module phase 1 skeleton.
- Không phá route/API cũ.

### Phase B - Store/data model

Output:

- Store functions cho các collection phase 1.
- Import/dedupe phone list và group links.
- CRUD account role/status/profile set.

### Phase C - Phone resolve pipeline

Output:

- Import 3.000 SĐT.
- Normalize/dedupe.
- Queue resolve phone.
- Worker gọi `findUser` hoặc bulk method nếu có.
- Lưu UID/profile/friend status.
- Dashboard count.

### Phase D - Group inspect/scan pipeline

Output:

- Import 1.000 group links.
- Inspect link bằng `getGroupLinkInfo`.
- Chấm điểm nhóm theo criteria trong docs.
- Queue scan member.
- Lưu `group_candidates`, `group_members`.

### Phase E - Action queue executor

Output:

- Queue action.
- Approval step cho hành động outbound.
- Limit/account guardrail.
- Dedupe content/target.
- Worker `run-next`.
- Log result/error.

### Phase F - Listener, ZaloCRM sync, notification

Output:

- Listener ghi `conversation_events`.
- Webhook adapter sang ZaloCRM hoặc mock adapter có config `ZALOCRM_BASE_URL`.
- Notification khi có inbox mới.
- Notification khi inbox quá SLA.
- API cập nhật stage và stage history.

### Phase G - Dashboard và verification

Output:

- `/phase1/dashboard`.
- README hướng dẫn chạy.
- Test/mock scripts nếu phù hợp.
- `bun run lint`.
- `bun run build`.

## 10. Acceptance criteria

Codex chỉ được coi là xong khi:

- Có file docs ngắn trong repo mô tả cách chạy phase 1.
- Có route/API hoặc MCP tool cho các pipeline chính.
- Có action queue, không gửi trực tiếp ngoài queue.
- Có stage update/history.
- Có notification route hoặc adapter.
- Có dashboard JSON tối thiểu.
- Không sửa tay `src/apis.ts`.
- `bun run lint` pass hoặc ghi rõ lỗi hiện hữu không do thay đổi.
- `bun run build` pass hoặc ghi rõ blocker.

## 11. Prompt giao cho Codex

Copy prompt này khi mở Codex trong repo `zca-js`:

```text
Bạn đang ở repo /Users/jin/zca-js, branch hiện tại. Nhiệm vụ là triển khai Zalo Phase 1 cho hệ thống Community Commerce OS.

Trước khi code, bắt buộc đọc đủ các file sau và trong response đầu tiên phải ghi mục "Đã đọc":

Repo zca-js:
- AGENTS.md
- README.md
- METHODS.md
- EVENTS.md
- ZALOCRM-PLAN.md
- ZALOCRM-METHODS-PRIORITY.md
- package.json
- server/package.json
- server/src/index.ts
- server/src/routes/proxy.ts
- server/src/routes/listen.ts
- server/src/routes/accounts.ts
- server/src/routes/account-manager.ts
- server/src/sessions.ts
- server/src/store.ts
- mcp/src/index.ts
- src/apis.ts
- src/apis/findUser.ts
- src/apis/getMultiUsersByPhones.ts
- src/apis/getUserInfo.ts
- src/apis/getFriendRequestStatus.ts
- src/apis/getSentFriendRequest.ts
- src/apis/getAllGroups.ts
- src/apis/getGroupLinkInfo.ts
- src/apis/getGroupLinkDetail.ts
- src/apis/joinGroupLink.ts
- src/apis/getGroupInfo.ts
- src/apis/getGroupMembersInfo.ts
- src/apis/getGroupChatHistory.ts
- src/apis/sendMessage.ts
- src/apis/sendLink.ts
- src/apis/uploadAttachment.ts
- src/apis/sendVideo.ts
- src/apis/sendFriendRequest.ts
- src/apis/inviteUserToGroups.ts
- src/apis/addUserToGroup.ts
- src/apis/updateProfile.ts
- src/apis/changeAccountAvatar.ts
- src/apis/fetchAccountInfo.ts
- src/apis/keepAlive.ts
- src/apis/getOwnId.ts
- src/apis/getCookie.ts
- src/apis/listen.ts

Repo/docs suja-clone:
- /Users/jin/suja-clone/docs/community-commerce-os/zalo_phase1/README.md
- /Users/jin/suja-clone/docs/community-commerce-os/zalo_phase1/4-step-operating-flow.md
- /Users/jin/suja-clone/docs/community-commerce-os/zalo_phase1/leader_phase_1.md
- /Users/jin/suja-clone/docs/community-commerce-os/zalo_phase1/tech_phase_1.md
- /Users/jin/suja-clone/docs/community-commerce-os/zalo_phase1/sales-channel-implementation-plan.md
- /Users/jin/suja-clone/docs/community-commerce-os/technical-zalo-zca-js-community-growth.md
- /Users/jin/suja-clone/docs/community-commerce-os/github-research-tan-long.md

Hai repo GitHub phải giữ trong context:
- zca-js: https://github.com/Tan-Long/zca-js
- ZaloCRM: https://github.com/locphamnguyen/ZaloCRM
- ZaloCRM v3.0 release: https://github.com/locphamnguyen/ZaloCRM/releases/tag/v3.0

Ranh giới kiến trúc:
- zca-js là Zalo adapter/executor: account/session, scan phone, inspect group, scan member, action queue, send message, friend request, invite group, listener/event.
- ZaloCRM là unified inbox/CRM để sales/CSKH vào nhắn thủ công ở phase 1.
- Phase 1 chưa làm AI full auto reply. Chỉ chuẩn bị conversation log, sales kit/template id, stage history để sau này AI suggest/RAG.

Triển khai theo thứ tự:
1. Audit repo và ghi lại kiến trúc hiện tại trong response.
2. Tạo phase 1 module trong server, không phá route/API cũ.
3. Thêm data store cho:
   - zalo_accounts
   - profile_sets
   - lead_sources
   - phone_leads
   - group_candidates
   - group_members
   - action_queue
   - conversation_events
   - customer_stage_history
   - notifications
4. Thêm route/API:
   - account/profile role/status/profile set
   - phone lead import/resolve/list
   - group link import/inspect/score/scan members/list
   - action queue create/approve/run-next/stats
   - webhook/listener event ingestion
   - ZaloCRM sync adapter hoặc mock adapter config bằng ZALOCRM_BASE_URL
   - notification test/list
   - customer stage update
   - dashboard
5. Map zca-js methods:
   - findUser, getUserInfo, getFriendRequestStatus
   - getAllGroups, getGroupLinkInfo, getGroupLinkDetail nếu có
   - getGroupInfo, getGroupMembersInfo, getGroupChatHistory
   - sendMessage, sendLink, uploadAttachment/sendVideo nếu có
   - sendFriendRequest, inviteUserToGroups, addUserToGroup
   - updateProfile, changeAccountAvatar
   - listen/keepAlive/fetchAccountInfo
6. Mọi outbound action như send message, send friend request, invite group, post group, update profile phải đi qua action_queue. Không gọi trực tiếp từ script lẻ.
7. Thêm guardrail vận hành:
   - account status: warming, active, limited, reported, locked
   - role: scan, friend, invite, group_care, inbox_sale, cskh
   - daily limit theo role/account
   - dedupe target/template/content
   - không gửi cùng một nội dung cho toàn bộ data
   - không gửi lặp cùng nội dung cho một khách
   - log đầy đủ action/result/error
8. Stage khách hàng:
   - new_lead
   - engaged
   - sales_ready
   - ordered
   - paid
   - cskh
   - repeat
   - lost
   - opt_out
   Lưu customer_stage_history mỗi lần đổi stage.
9. Dashboard tối thiểu:
   - account active/risk
   - phone scanned/resolved
   - group inspected/scored/scanned
   - action queue by status/type
   - inbox/new notification/SLA
   - stage funnel
   - script/template performance nếu có
10. Viết docs ngắn trong repo zca-js hướng dẫn chạy phase 1 và API chính.
11. Không sửa src/apis.ts bằng tay. Nếu thêm API core thì thêm file trong src/apis rồi chạy build để generator cập nhật.
12. Verification:
   - bun run lint
   - bun run build
   - nếu không chạy được vì thiếu credential hoặc lỗi hiện hữu, ghi rõ blocker và chứng minh phần mình đổi đã được kiểm tra bằng mock/unit/manual route.

Yêu cầu cuối:
- Commit không cần làm nếu chưa được yêu cầu.
- Không touch file ngoài scope.
- Không dùng destructive git command.
- Final response phải liệt kê file đã đổi, route/API đã thêm, cách chạy, và kết quả verify.
```

## 12. Ghi chú cho người điều phối

Nên giao Codex làm theo từng PR nhỏ:

1. PR 1: store + route skeleton + dashboard mock.
2. PR 2: phone resolve pipeline.
3. PR 3: group inspect/scan pipeline.
4. PR 4: action queue executor + limits/dedupe.
5. PR 5: listener + ZaloCRM sync + notification + stage history.

Không nên nhét toàn bộ phase 1 vào một PR lớn nếu chưa có test credential.
