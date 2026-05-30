# Zalo Operating Library Registry

Tài liệu này định nghĩa lớp thư viện tra cứu cho Zalo Operating. Mục tiêu là để operator, Codex/Claude agent và runner
không phải tìm account, nhóm, khách hàng hoặc data bằng trí nhớ, tên Zalo rời, file Excel lẻ hoặc lịch sử chat.

## 1. Nguyên Tắc

Zalo Operating cần 4 thư viện lõi:

| Library | Vai trò |
| --- | --- |
| `Account Library` | Tìm account, role, điện thoại giữ session, recovery owner, health và quyền đang giữ |
| `Group Library` | Tìm nhóm thật, blueprint, owner/phó nhóm/bot, setting, trạng thái vận hành |
| `Customer Library` | Tìm khách hàng, nhóm chung, entry track, trạng thái chăm/sale/CTV/CSKH và memory |
| `Data Library` | Tìm nguồn data, audience, batch, asset, sale kit, quote, log, snapshot và export |
| `Business Inventory Registry` | Tìm sản phẩm, offer, chính sách, chương trình, đối tác, asset/quyền dùng và fulfillment |

Rule:

- Library là index vận hành, không thay thế playbook hoặc business strategy.
- Mọi record quan trọng phải có ID ổn định, owner, trạng thái, source và thời gian cập nhật.
- Không lưu raw password, OTP, cookie, token hoặc secret trong docs/Excel/prompt/chat.
- Nếu cần secret để recovery, chỉ lưu `password_secret_ref` hoặc `credential_secret_ref` trỏ tới password manager/secret manager.
- Bot/content/sale không được tự tạo sản phẩm, giá, chính sách, hoa hồng hoặc quyền lợi ngoài Business Inventory Registry.

## 2. Account Library

Account Library là nơi tìm lại account để đăng nhập, phân quyền hoặc pause/resume queue.

Field tối thiểu:

| Field | Ý nghĩa |
| --- | --- |
| `account_id` | ID nội bộ ổn định |
| `zalo_uid` | UID nếu biết |
| `display_name_current` | Tên Zalo hiện tại để operator nhận diện |
| `account_role` | guardian_owner, human_deputy, group_host, engagement_bot, unified_private_care_bot, invite, discovery, partner_bd |
| `role_readiness_state` | planned, sim_ready, registered, profile_applied, trust_warming, role_ready, active, watch, paused, retired |
| `health_state` | healthy, watch, limited, at_risk, recovery_needed, retired |
| `phone_number_ref` | Ref số điện thoại, không nhất thiết lộ raw phone ở docs |
| `sim_id` | SIM Ownership Record |
| `primary_mobile_device_ref` | Điện thoại đang đăng nhập account |
| `primary_mobile_session_state` | active, needs_check, logged_out, recovery_needed |
| `desktop_login_method` | QR từ điện thoại là mặc định |
| `desktop_session_status` | active, expired, logged_out, qr_needed |
| `last_qr_login_at` | Lần đăng nhập QR máy tính/API gần nhất |
| `recovery_owner` | Người chịu trách nhiệm giữ SIM/điện thoại/scan QR |
| `device_operator` | Người có thể thao tác máy nếu khác recovery owner |
| `account_profile_id` | Account Profile Blueprint đang dùng |
| `account_profile_version` | Version profile |
| `active_group_ids` | Nhóm account đang giữ role |
| `approved_role_scope` | Scope runner được phép dùng |
| `password_secret_ref` | Optional, chỉ là secret ref nếu có password |
| `last_verified_at` | Lần kiểm tra account gần nhất |

### Recovery Lookup Card

Khi cần đăng nhập lại máy tính, operator không tìm bằng tên nick. Họ phải mở Recovery Lookup Card từ Account Library.

Card cần hiển thị:

| Field | Dùng để làm gì |
| --- | --- |
| `account_id` + `display_name_current` | Xác nhận đúng nick |
| `account_role` | Biết nick này dùng để làm gì, tránh login nhầm |
| `primary_mobile_device_ref` | Biết điện thoại nào đang giữ session |
| `recovery_owner` / `device_operator` | Biết ai cần cầm máy/quét QR |
| `phone_number_ref` / `sim_id` | Xác nhận đúng SIM nếu cần recovery sâu |
| `desktop_session_status` | Biết đang active hay cần QR |
| `active_group_ids` | Verify sau login account còn thấy đúng nhóm không |
| `approved_role_scope` | Biết runner được resume action nào |
| `password_secret_ref` | Chỉ dùng khi cần, không lộ raw password |

Flow tìm lại để đăng nhập:

```text
logged_out detected
-> lookup account_id from failed job / group roster / sender_account_id
-> open Recovery Lookup Card
-> verify display_name_current + role + primary_mobile_device_ref
-> pause queue actions for account
-> recovery_owner/device_operator scans QR from phone
-> verify account sees expected active_group_ids and permissions
-> update desktop_session_status=active, last_qr_login_at
-> resume eligible queue actions
```

Nếu không có `account_id`:

```text
known group/campaign/job
-> Group Library or Data Library
-> role roster / batch sender_account_id
-> Account Library
-> Recovery Lookup Card
```

## 3. Group Library

Group Library là nơi tìm nhóm thật đang vận hành hoặc đang chuẩn bị tạo.

Field tối thiểu:

| Field | Ý nghĩa |
| --- | --- |
| `owned_group_id` | ID nội bộ |
| `zalo_group_id` | Group ID thật nếu có |
| `group_link_ref` | Link/ref nhóm nếu được phép lưu |
| `group_name_current` | Tên nhóm hiện tại |
| `blueprint_id` / `blueprint_version` | Blueprint tạo nhóm |
| `group_mode` | closed_broadcast, interactive_community, private_partner |
| `setup_state` | not_created, created, identity_applied, roles_assigned, settings_applied, verified... |
| `guardian_owner_account_id` | Account trưởng nhóm cần bảo vệ |
| `deputy_account_ids` | Phó nhóm/human deputy |
| `bot_account_ids` | engagement/moderation/private bot liên quan |
| `settings_profile_id` / `applied_profile_version` | Setting kỳ vọng và version đã áp dụng |
| `member_count` | Thành viên hiện tại |
| `invite_status` | not_ready, ready, running, paused |
| `care_status` | not_ready, ready, running, gap |
| `health_status` | healthy, watch, needs_intervention, paused, scale_ready |
| `review_cadence` | daily/run hoặc two_week_review |
| `last_snapshot_id` | Snapshot gần nhất |

Group Library trả lời được các câu:

- Nhóm này do blueprint nào tạo?
- Ai là trưởng nhóm, phó nhóm, bot đăng bài, bot kiểm duyệt?
- Nhóm đang đóng hay mở?
- Settings có drift không?
- Có thể invite tiếp không?
- Có cần chăm content, fix role, chuyển quyền hoặc pause không?

## 4. Customer Library

Customer Library là nơi lưu cấp cá nhân toàn hệ, không tách rời theo từng nhóm.

Field tối thiểu:

| Field | Ý nghĩa |
| --- | --- |
| `customer_id` | ID nội bộ |
| `zalo_uid` | UID nếu biết |
| `display_name` / `preferred_name` | Tên hiển thị/cách gọi |
| `gender` + `confidence` | Nếu có nguồn đủ tin |
| `source_first_seen` | Nguồn đầu tiên |
| `shared_group_ids` | Các nhóm chung/nhóm đã vào |
| `primary_entry_track` | Track chính |
| `secondary_entry_tracks` | Track phụ |
| `customer_operating_state` | purchase, quote, follow-up, support, CTV, referral, partner, risk |
| `customer_operating_level` | L0-L5/LX để ưu tiên nội bộ |
| `consent_state` | unknown, allowed, limited, opted_out |
| `memory_summary` | Tóm tắt bền vững |
| `next_best_action` | Hành động tiếp theo |
| `last_interaction_at` | Lần tương tác gần nhất |

Customer Library trả lời được các câu:

- Người này vào từ đâu, đang ở nhóm nào?
- Họ là khách mua, CTV tiềm năng, referral, điểm bán hay support case?
- Bot nên chăm theo mode nào?
- Có đang opt-out, khiếu nại hoặc nhạy cảm không?
- Đã gửi quà, sale kit, báo giá hoặc follow-up gì rồi?

## 5. Data Library

Data Library là thư viện nguồn và output vận hành. Nó không phải kho dump mọi thứ, mà là index của data có thể tái sử dụng.
Nội dung thương mại đã duyệt như sản phẩm, offer, chính sách, chương trình và đối tác thuộc Business Inventory Registry;
Data Library chỉ lưu source/version/ref/report của các record đó.

Nhóm data tối thiểu:

| Data type | Ví dụ record |
| --- | --- |
| Source discovery | Group Candidate DB, source score, source quality note |
| Invite | Approved Invite Audience, Invite Batch, invite templates, invite image assets |
| Content/care | Care Asset Library, Content Memory, Campaign Add-On, Content Quality Gate result |
| Sale/CSKH | Sale Kit Pack, Sale Kit Usage Log, Quote Follow-Up Record, Sales Handoff Task |
| Group ops | Group Operating Snapshot, daily/run report, two-week review |
| Account ops | Account health check, QR login event, profile version change, role assignment log |
| Business inventory refs | Product sheet ref, policy sheet ref, offer sheet ref, partner roster ref, asset rights ref |
| Import/export | Excel/CSV/source file refs, generated report refs, approval notes |

Field tối thiểu cho mỗi data item:

| Field | Ý nghĩa |
| --- | --- |
| `data_item_id` | ID nội bộ |
| `data_type` | Loại data |
| `source_ref` | File/link/job/source tạo ra data |
| `owner` | Ai chịu trách nhiệm |
| `status` | draft, reviewed, approved, active, paused, retired |
| `version` | Version nếu data ảnh hưởng vận hành |
| `related_account_ids` | Account liên quan nếu có |
| `related_group_ids` | Nhóm liên quan nếu có |
| `related_customer_ids` | Customer liên quan nếu có |
| `created_at`, `updated_at` | Audit |

## 6. Update Events Bắt Buộc

Các event sau phải update library tương ứng:

| Event | Update |
| --- | --- |
| Tạo account/SIM | Account Library + SIM Ownership Record |
| Đăng nhập QR lại | Account Library + Account health log |
| Đổi điện thoại giữ session | Account Library + Recovery Lookup Card |
| Tạo nhóm mới | Group Library + Target Group Blueprint ref |
| Chuyển owner/phó nhóm/bot | Group Library + Account Library active_group_ids |
| Chạy invite batch | Data Library + Account Library + Group Library |
| Member join/reply/order/support | Customer Library + Care Interaction Log |
| Gửi sale kit/báo giá | Customer Library + Data Library |
| Snapshot/review nhóm | Group Library + Data Library |
| Cập nhật sản phẩm/giá/chính sách | Business Inventory Registry + Data Library version ref |
| Cập nhật đối tác/leader/hoa hồng | Partner And Leader Library + Policy Library + Data Library |

## 7. MVP Storage

P1 có thể lưu bằng CSV/JSON/SQLite trước khi có database đầy đủ, miễn giữ được các invariant:

- Có ID ổn định cho account/group/customer/data.
- Account lookup luôn tìm được điện thoại/recovery owner để quét QR.
- Group lookup luôn tìm được owner/phó nhóm/bot và blueprint.
- Customer lookup luôn có consent, source và next best action.
- Data lookup luôn có source, status, version và owner.
- Business inventory lookup luôn có approval status, policy guardrail và version.
- Secret chỉ lưu bằng secret ref, không lưu raw secret.
