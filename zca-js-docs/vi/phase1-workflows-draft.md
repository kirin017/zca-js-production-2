# Bản nháp flow vận hành Phase 1

> Trạng thái: Draft để duyệt trước khi xuất/tách thành tài liệu chính thức.
> Phạm vi: `zca-js` là lớp adapter/executor cho Zalo; ZaloCRM là inbox/CRM để người vận hành trả lời thủ công trong Phase 1.

## Nguyên tắc chung

- Không gửi tin, kết bạn, mời nhóm hoặc post nhóm trực tiếp từ script rời rạc.
- Mọi hành động outbound phải đi qua `action_queue` để có log, duyệt, quota và chống gửi trùng.
- Read/scan action có thể chạy tự động; outbound action phải được duyệt trước khi chạy.
- Không chạy integration test cần Zalo credentials thật nếu chưa được cấp rõ ràng.
- Không sửa tay `src/apis.ts`; file này được sinh lại bởi `scripts/buildAPI.js`.

## Flow 1: Chuẩn bị account và profile

**Mục tiêu:** gom nick Zalo vào hệ thống, phân vai trò và áp bộ profile theo campaign.

**Đầu vào:**

- Danh sách account/session hợp lệ.
- Role dự kiến: `scan`, `friend`, `invite`, `group_care`, `inbox_sale`, `cskh`.
- Bộ profile theo campaign: avatar, tên hiển thị, bio, metadata, script mở đầu.

**Các bước:**

1. Kiểm tra account đã đăng nhập và còn session hợp lệ.
2. Gán role, owner, campaign, daily limit và trạng thái ban đầu.
3. Tạo `profile_set` cho từng campaign hoặc nhóm account.
4. Apply profile set cho account cần dùng.
5. Kiểm tra dashboard để xác nhận account đang `active` hoặc `warming`.

**Route/API liên quan:**

- `GET /phase1/accounts`
- `PATCH /phase1/accounts/:accountId/role`
- `PATCH /phase1/accounts/:accountId/status`
- `POST /phase1/profile-sets`
- `POST /phase1/accounts/:accountId/apply-profile-set`

**Điểm cần duyệt:**

- Role nào được phép chạy outbound.
- Daily limit mặc định cho từng role.
- Quy tắc chuyển account từ `warming` sang `active`.

## Flow 2: Nạp SĐT và resolve lead

**Mục tiêu:** chuẩn hóa danh sách SĐT, tìm UID Zalo, dedupe và chuẩn bị nguồn lead cho CRM.

**Đầu vào:**

- File/list SĐT từ nguồn bán hàng, form, sự kiện, đối tác hoặc dữ liệu cũ.
- `source_id`, `campaign_id`, segment nếu có.

**Các bước:**

1. Import danh sách SĐT vào `phone_leads`.
2. Normalize SĐT về một chuẩn lưu trữ.
3. Dedupe theo SĐT và nguồn.
4. Resolve SĐT sang UID/profile Zalo.
5. Lưu `zalo_uid`, tên profile, trạng thái kết bạn nếu lấy được.
6. Gắn stage mặc định `new_lead`.

**Route/API liên quan:**

- `POST /phase1/phone-leads/import`
- `POST /phase1/phone-leads/resolve`
- `GET /phase1/phone-leads`
- `GET /phase1/phone-leads/:phone`

**Điểm cần duyệt:**

- Chuẩn format SĐT xuất ra.
- Trường bắt buộc khi import.
- Cách xử lý SĐT không resolve được UID.

## Flow 3: Nạp link nhóm và scan member

**Mục tiêu:** đánh giá nhóm Zalo theo ngành/ngách, chọn nhóm ưu tiên và quét member tiềm năng.

**Đầu vào:**

- Danh sách link nhóm.
- Keyword/ngách/campaign.
- Tiêu chí chấm điểm nhóm.

**Các bước:**

1. Import link nhóm vào `group_candidates`.
2. Inspect link để lấy tên nhóm, group id, số member và trạng thái link.
3. Chấm điểm nhóm theo keyword, quy mô, độ phù hợp và rủi ro.
4. Chọn nhóm `priority` để scan member.
5. Scan member và lưu vào `group_members` kèm `source_id`.
6. Dedupe UID với lead đã có từ phone/group khác.

**Route/API liên quan:**

- `POST /phase1/group-candidates/import`
- `POST /phase1/group-candidates/inspect`
- `POST /phase1/group-candidates/:groupId/score`
- `POST /phase1/group-candidates/:groupId/scan-members`
- `GET /phase1/group-candidates`

**Điểm cần duyệt:**

- Công thức điểm nhóm.
- Ngưỡng nhóm được phép join/scan.
- Quy tắc bỏ qua nhóm rủi ro hoặc không đúng tệp.

## Flow 4: Tạo action queue cho outbound

**Mục tiêu:** biến lead đã qua lọc thành hành động có kiểm soát: kết bạn, mời nhóm, gửi tin hoặc update profile.

**Đầu vào:**

- Lead đã resolve hoặc group member đã scan.
- Account được phép outbound.
- Template/script đã duyệt.
- Campaign và target rõ ràng.

**Các bước:**

1. Chọn tập target theo stage, source, segment và trạng thái trùng lặp.
2. Chọn account phù hợp với role và quota còn lại.
3. Tạo action với `type`, `account_id`, `target_type`, `target_id`, `campaign_id`, `template_id`, `payload`.
4. Hệ thống lưu action ở trạng thái `queued`.
5. Kiểm tra duplicate target/content trước khi đưa vào danh sách duyệt.

**Action outbound bắt buộc cần duyệt:**

- `send_message`
- `send_friend_request`
- `invite_group`
- `post_group`
- `update_profile`

**Route/API liên quan:**

- `POST /phase1/action-queue`
- `GET /phase1/action-queue`
- `GET /phase1/action-queue/stats`

**Điểm cần duyệt:**

- Ai được quyền tạo queue.
- Ai được quyền approve.
- Template nào được phép dùng cho từng campaign.

## Flow 4A: Gửi tin nhắn theo campaign

**Mục tiêu:** gửi tin nhắn 1-1 cho tập khách đã chọn, có kiểm soát account, quota, nội dung trùng lặp và phản hồi sau gửi.

**Đầu vào:**

- `campaign_id` bắt buộc.
- Danh sách UID trực tiếp hoặc `group_id` để lấy từ `group_members`.
- Nội dung tin nhắn: `message`, `msg` hoặc `text`.
- File đính kèm nếu có: `attachments`, `attachment_paths`, `image_paths`.
- Danh sách account gửi hoặc để hệ thống tự chọn account `active`.
- `template_id` nếu dùng mẫu đã duyệt.
- Giới hạn gửi: `limit`, `per_account_limit`, `max_same_content_per_day`, `delay_ms`, `jitter_ms`.

**Các bước:**

1. Sales/marketing chọn campaign, segment, stage và nguồn lead được phép nhắn.
2. Chọn template đã duyệt; nếu nhập nội dung mới thì phải review trước khi tạo queue.
3. Chạy `dry_run` để xem số target hợp lệ, target trùng, target là own id, account bị loại và capacity từng account.
4. Nếu dry run hợp lệ, tạo message campaign với `auto_approve=false` cho vận hành production.
5. Hệ thống dedupe theo `campaign_id`, `target_id`, `template_id` hoặc hash nội dung/attachment.
6. Hệ thống chia target cho các account `active` theo capacity còn lại và `per_account_limit`.
7. Operator duyệt batch nhỏ theo campaign/account.
8. Executor chạy từng action `send_message` qua queue, có delay và jitter giữa các lần gửi.
9. Khi gửi thành công, lưu outbound `conversation_events` gồm account, thread, nội dung, attachment, campaign và action id.
10. Khi khách phản hồi, listener/webhook đưa inbox về ZaloCRM để người thật xử lý.
11. Nếu gửi lỗi, action chuyển `failed` hoặc `blocked`, đồng thời tạo notification `queue_failed`.

**Route/API liên quan:**

- `GET /phase1/message-campaigns`
- `GET /phase1/message-campaigns/:campaignId`
- `POST /phase1/message-campaigns`
- `POST /phase1/message-campaigns/:campaignId/approve`
- `POST /phase1/message-campaigns/:campaignId/run-next`
- `GET /phase1/action-queue`
- `GET /phase1/dashboard`

**Payload tạo campaign đề xuất:**

```json
{
    "campaign_id": "C_GINGER_SHOT_001",
    "group_id": "GROUP_ID_OR_SOURCE_GROUP",
    "account_ids": ["A_INBOX_01", "A_INBOX_02"],
    "template_id": "TPL_OPENING_001",
    "message": "Chào anh/chị, em gửi thông tin sản phẩm bên em để mình tham khảo ạ.",
    "attachments": [],
    "limit": 100,
    "per_account_limit": 20,
    "max_same_content_per_day": 20,
    "delay_ms": 15000,
    "jitter_ms": 5000,
    "auto_approve": false,
    "dry_run": true
}
```

**Guardrail bắt buộc:**

- Không gửi nếu account không `active`.
- Không gửi nếu action chưa được approve.
- Không gửi vượt daily limit `send_message` của account.
- Không gửi cùng một nội dung cho cùng một target.
- Không vượt `max_same_content_per_day` cho cùng campaign/nội dung.
- Không gửi cho UID chính chủ của account gửi.
- Không gửi tiếp nếu fail rate hoặc queue failed vượt ngưỡng cần dừng.

**Điểm cần duyệt:**

- Nội dung/template nào được phép gửi cho từng campaign.
- Có cho phép `auto_approve=true` trong production hay không.
- Limit mặc định mỗi account/ngày cho `send_message`.
- Delay/jitter tối thiểu giữa các tin nhắn.
- Ngưỡng `max_same_content_per_day`.
- Có bắt buộc cá nhân hóa nội dung theo tên/segment trước khi gửi không.
- Quy tắc dừng campaign khi khách phản hồi, opt-out hoặc bị báo spam.

## Flow 5: Duyệt và chạy queue hằng ngày

**Mục tiêu:** chạy outbound theo quota an toàn, tránh gửi trùng nội dung và giữ account bền.

**Các bước:**

1. Operator xem queue theo account, campaign, action type và risk flag.
2. Duyệt từng action hoặc theo batch nhỏ.
3. Chạy `run-next` để executor claim một action hợp lệ.
4. Executor kiểm tra account `active`, quota, duplicate target/content và trạng thái stale.
5. Gọi Zalo API tương ứng.
6. Ghi kết quả `success`, `failed`, error, timestamp và attempt count.
7. Cập nhật dashboard để theo dõi fail rate và quota còn lại.

**Route/API liên quan:**

- `POST /phase1/action-queue/:actionId/approve`
- `POST /phase1/action-queue/run-next`
- `GET /phase1/action-queue/stats`
- `GET /phase1/dashboard`

**Điểm cần duyệt:**

- Batch size mỗi lần duyệt.
- Khoảng nghỉ giữa các action.
- Ngưỡng fail rate để tự dừng account.

## Flow 6: Inbox handoff sang ZaloCRM

**Mục tiêu:** nhận inbox/event từ Zalo, lưu event và đẩy sang ZaloCRM để người thật trả lời thủ công.

**Đầu vào:**

- Listener/webhook event từ Zalo.
- Mapping account, thread, campaign, source, template nếu có.

**Các bước:**

1. Nhận event qua webhook/listener.
2. Normalize payload về thread id, sender id, direction, message text, attachments và metadata.
3. Lưu `conversation_events`.
4. Sync sang ZaloCRM nếu đã cấu hình adapter.
5. Nếu chưa cấu hình CRM sync, trả lỗi thiếu cấu hình rõ ràng hoặc dùng mock mode cho smoke test local.
6. Tạo notification cho inbox mới hoặc inbox quá SLA.

**Route/API liên quan:**

- `POST /phase1/webhooks/zalo-event`
- `POST /phase1/zalo-crm/sync-conversation`
- `POST /phase1/notifications/test`
- `GET /phase1/notifications`

**Điểm cần duyệt:**

- Schema chính thức khi sync sang ZaloCRM.
- SLA phản hồi theo campaign.
- Kênh notification dùng trong production.

## Flow 7: Sales/CSKH cập nhật stage

**Mục tiêu:** sau khi operator trả lời trong ZaloCRM, hệ thống vẫn giữ được lịch sử stage để đo conversion.

**Stage đề xuất:**

- `new_lead`
- `engaged`
- `sales_ready`
- `ordered`
- `paid`
- `cskh`
- `repeat`
- `lost`
- `opt_out`

**Các bước:**

1. Operator xử lý inbox trong ZaloCRM.
2. Khi có kết quả mới, cập nhật stage theo phone hoặc Zalo UID.
3. Ghi `customer_stage_history` với lý do, operator và thời điểm.
4. Nếu khách cần follow-up, tạo nhắc việc hoặc đánh dấu `next_follow_up_at`.
5. Dashboard đọc stage để đo hiệu quả theo nguồn/campaign.

**Route/API liên quan:**

- `PATCH /phase1/customers/:customerId/stage`
- `GET /phase1/dashboard`

**Điểm cần duyệt:**

- Tên stage cuối cùng.
- Quy tắc chuyển stage.
- Field nào là bắt buộc khi chuyển stage.

## Flow 8: Review trước khi xuất dữ liệu/báo cáo

**Mục tiêu:** đảm bảo dữ liệu sạch, có nguồn và không lẫn thông tin nhạy cảm không cần thiết trước khi xuất.

**Các bước:**

1. Chọn phạm vi xuất theo campaign, source, stage và khoảng thời gian.
2. Kiểm tra tỷ lệ record thiếu SĐT, UID, source hoặc stage.
3. Dedupe theo SĐT, UID và thread id.
4. Loại các contact `opt_out`, blocked hoặc có risk flag không được xử lý tiếp.
5. Kiểm tra các trường nhạy cảm cần ẩn/mask.
6. Đối chiếu số lượng với dashboard trước khi xuất.
7. Ghi lại người xuất, thời điểm, bộ lọc và định dạng file.

**Cột xuất đề xuất:**

- `customer_id`
- `phone`
- `zalo_uid`
- `profile_name`
- `source_id`
- `campaign_id`
- `stage`
- `last_touch_at`
- `next_follow_up_at`
- `owner`
- `tags`
- `notes`

**Điểm cần duyệt:**

- Định dạng xuất: CSV, Excel hoặc JSON.
- Cột nào được phép xuất cho sales.
- Cột nào chỉ admin/owner được xem.

## Flow 9: Xử lý account risk và sự cố

**Mục tiêu:** giảm rủi ro khóa nick, gửi lỗi hàng loạt hoặc sai campaign.

**Tình huống cần dừng account:**

- Fail rate tăng bất thường.
- Zalo báo session/cookie lỗi.
- Account bị report, limited hoặc locked.
- Quota/ngưỡng gửi bị vượt.
- Nội dung gửi bị phát hiện trùng lặp quá nhiều.

**Các bước:**

1. Đổi trạng thái account sang `limited`, `reported` hoặc `locked`.
2. Dừng các action outbound chưa chạy của account đó.
3. Kiểm tra log lỗi gần nhất và campaign liên quan.
4. Chuyển lead cần chăm sóc sang account khác nếu an toàn.
5. Cập nhật owner/operator về tình trạng account.
6. Chỉ đưa account về `active` sau khi có người duyệt.

**Route/API liên quan:**

- `PATCH /phase1/accounts/:accountId/status`
- `GET /phase1/action-queue`
- `GET /phase1/dashboard`

**Điểm cần duyệt:**

- Ngưỡng fail rate để tự dừng.
- Ai được phép khôi phục account.
- Có cần notification riêng cho account risk hay không.

## Checklist trước khi xuất tài liệu chính thức

- [ ] Chốt tên stage và quy tắc chuyển stage.
- [ ] Chốt quota outbound theo từng role account.
- [ ] Chốt field import/export bắt buộc.
- [ ] Chốt schema sync chính thức sang ZaloCRM.
- [ ] Chốt quyền tạo queue, duyệt queue và xuất dữ liệu.
- [ ] Chốt template, delay/jitter và guardrail riêng cho flow gửi tin nhắn.
- [ ] Chốt SLA inbox và kênh notification.
- [ ] Chốt định dạng báo cáo/export.
- [ ] Review lại route/API sau khi code Phase 1 ổn định.
