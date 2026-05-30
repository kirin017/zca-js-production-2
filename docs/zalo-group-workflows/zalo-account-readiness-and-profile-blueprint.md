# Zalo Account Readiness And Profile Blueprint

Zalo account là tài sản vận hành, không phải chỉ là session đăng nhập. Trước khi một account được dùng để tạo nhóm, giữ
owner, mời người, đăng bài, chăm inbox hoặc làm partner/BD, nó cần có SIM rõ nguồn, quyền sở hữu rõ, profile phù hợp vai
trò, trust history đủ và health state được theo dõi.

Mục tiêu:

- Giảm rủi ro mất group, mất session, mất quyền owner hoặc mất inbox sale.
- Giảm phản hồi xấu bằng profile thật, đúng vai trò, đúng tệp và không spam.
- Tách account theo nhiệm vụ: owner, host, invite, engagement bot, private care bot, discovery, partner/BD.
- Đảm bảo agent chỉ dùng account đã qua readiness gate.

Không dùng account readiness như mẹo né report. Report risk phải giảm bằng cách gửi đúng người, đúng ngữ cảnh, có opt-out,
giới hạn tần suất và không dùng nội dung gây hiểu nhầm.

## 1. Account Lifecycle

| State | Ý nghĩa | Được làm |
| --- | --- | --- |
| `planned` | Có nhu cầu tạo account nhưng chưa có SIM | Chưa dùng |
| `sim_ready` | SIM đã mua/ghi nhận/chủ sở hữu rõ | Chưa tạo Zalo hoặc chưa vận hành |
| `registered` | Zalo đã tạo, login/recovery kiểm tra được | Chỉ setup profile |
| `profile_applied` | Tên, avatar, bio, role identity đã setup | Chưa outbound rộng |
| `trust_warming` | Account đang xây lịch sử tin cậy | Tương tác nhẹ, nội bộ, đúng vai |
| `role_ready` | Đã đủ điều kiện cho một role cụ thể | Có thể gán vào roster/queue |
| `active` | Đang vận hành | Chạy trong limit/policy |
| `watch` | Có dấu hiệu xấu hoặc drift | Giảm tải, audit |
| `paused` | Tạm dừng vì risk/session/report | Không outbound |
| `retired` | Không dùng nữa | Chỉ giữ recovery/log |

Rule: một account có thể `role_ready` cho discovery nhưng chưa `role_ready` cho invite hoặc private care. Readiness phải
theo role, không chỉ theo tuổi account.

## 2. SIM And Recovery Record

Mỗi SIM/account cần log tối thiểu:

| Field | Ý nghĩa |
| --- | --- |
| `sim_id` | ID nội bộ, không cần ghi public |
| `phone_number_ref` | Ref số điện thoại, nên hạn chế lộ trong docs/prompt |
| `registered_owner` | Người/team sở hữu hợp lệ |
| `purchase_source` | Nguồn mua/đơn vị cung cấp nếu cần audit |
| `purchase_date` | Ngày mua |
| `top_up_state` | Chưa nạp, đã nạp, cần nạp lại |
| `last_top_up_at` | Lần nạp gần nhất |
| `expiry_or_inactive_risk_at` | Ngày cần kiểm tra tránh mất số |
| `recovery_method` | SIM vật lý, eSIM, người giữ, máy giữ |
| `recovery_owner` | Ai chịu trách nhiệm khôi phục |
| `primary_mobile_device_ref` | Điện thoại đang đăng nhập account |
| `primary_mobile_session_state` | active, needs_check, logged_out, recovery_needed |
| `desktop_login_method` | QR từ điện thoại là mặc định |
| `desktop_session_status` | active, expired, logged_out, qr_needed |
| `last_qr_login_at` | Lần quét QR đăng nhập máy tính gần nhất |
| `security_notes` | 2FA/password/device/session nếu có |

SIM dùng cho Guardian Owner hoặc account giữ tài sản phải có recovery owner rõ và không giao cho automation chạy rủi ro.

Rule bắt buộc: account phải được đăng nhập ổn định trên điện thoại trước. Desktop/API/agent session chỉ là session phụ và
khi bị logout thì đăng nhập lại bằng QR từ điện thoại đó. Nếu phone session mất, account chuyển `recovery_needed` trước
khi tiếp tục chạy queue.

### Primary Mobile Session Và QR Recovery

| Thành phần | Vai trò |
| --- | --- |
| `Primary Mobile Session` | Session gốc trên điện thoại để giữ account và quét QR |
| `Desktop Session` | Session phụ cho máy tính/API/agent |
| `Recovery Owner` | Người giữ điện thoại/SIM hoặc chịu trách nhiệm scan QR |
| `QR Login Runbook` | Quy trình pause queue, scan QR, verify, resume |

Khi desktop/API session logout:

```text
detect logged_out
-> mark desktop_session_status=qr_needed
-> pause queue actions for account
-> notify recovery_owner/device_operator
-> scan QR from Primary Mobile Session
-> verify account_id, role, groups, permissions
-> mark desktop_session_status=active
-> resume eligible queue actions
```

Không lưu mật khẩu thô trong markdown, Excel, prompt hoặc chat. Nếu account có password, chỉ lưu `password_secret_ref`
trong password manager/secret manager.

### Tìm Lại Account Để Đăng Nhập

Không tìm account bằng trí nhớ hoặc chỉ bằng tên hiển thị. Mỗi account cần có `Recovery Lookup Card` trong Account
Library.

Nếu máy tính/API logout:

```text
failed job / sender_account_id / group role roster
-> Account Library
-> Recovery Lookup Card
-> primary_mobile_device_ref + recovery_owner
-> scan QR from that phone
-> verify active_group_ids and permissions
-> resume queue
```

Nếu chỉ biết nhóm đang lỗi:

```text
owned_group_id or zalo_group_id
-> Group Library
-> guardian_owner_account_id / deputy_account_ids / bot_account_ids
-> Account Library
-> Recovery Lookup Card
```

Recovery Lookup Card tối thiểu gồm: `account_id`, `display_name_current`, `account_role`, `primary_mobile_device_ref`,
`recovery_owner`, `phone_number_ref`, `sim_id`, `desktop_session_status`, `active_group_ids`, `approved_role_scope` và
`password_secret_ref` nếu có.

## 3. Account Profile Blueprint

Account Profile Blueprint là bản thiết kế identity cho account theo role và Entry Track. Nó phải ổn định, không đổi liên
tục trong lúc chạy batch/campaign.

| Field | Ý nghĩa |
| --- | --- |
| `account_id` | ID account nội bộ |
| `target_role` | guardian_owner, human_deputy, group_host, engagement_bot, unified_private_care_bot, invite, discovery, partner_bd |
| `entry_tracks_supported` | Track account đủ credible để đại diện |
| `display_name` | Tên Zalo hiển thị |
| `avatar_direction` | Ảnh người thật, brand-human, logo phụ trợ, hoặc role visual |
| `bio_line` | Bio ngắn đúng vai |
| `tone_of_voice` | Gần gũi, chuyên nghiệp, chăm sóc, đối tác... |
| `trust_cues` | Dấu hiệu làm người nhận thấy đáng tin |
| `avoid_cues` | Điều tránh: khoe tiền, hứa quá đà, ảnh lệch tệp... |
| `profile_version` | Version profile |
| `approved_by`, `approved_at` | Ai duyệt |

Profile phải khớp account role:

| Role | Profile nên tạo cảm giác | Tránh |
| --- | --- | --- |
| `Guardian Owner` | ổn định, ít hoạt động, đáng tin nội bộ | bóng bẩy, kéo người, bot |
| `Human Deputy` | người thật vận hành, có trách nhiệm | ẩn danh, quá sales |
| `Group Host` | người dẫn nhóm, đúng tệp, gần gũi | invite spam persona |
| `Engagement Bot` | brand-human rõ, lịch sự, nhất quán | giả làm người thân mật quá mức |
| `Unified Private Care Bot` | chăm sóc, tư vấn, nhớ context | host nhóm, kéo lạnh |
| `Invite Account` | đúng Entry Track, không gây áp lực | khoe tiền, claim quá đà, avatar lệch tệp |
| `Discovery Account` | trung tính, đọc/inspect | outbound rộng |
| `Partner/BD` | chuyên nghiệp, hợp tác, chính sách rõ | quá trẻ/thiếu tin cậy B2B |

## 4. Trust Warm-Up

Trust warm-up là giai đoạn xây account thành account có vai trò rõ và hành vi nhất quán. Nó không phải bước che giấu spam.

Nên làm:

- hoàn thiện profile theo blueprint;
- kiểm tra login/recovery/session;
- kết nối nội bộ, staff, admin, account cùng hệ;
- tham gia nhóm mình sở hữu đúng role nếu cần;
- đăng/tương tác nhẹ đúng vai trò nếu account là host/engagement;
- chạy thử nội bộ: gửi tin, nhận tin, upload ảnh, gửi link approved;
- giữ tone nhất quán và không đổi avatar/tên liên tục.

Không nên làm:

- dùng account mới để mời lạnh hàng loạt;
- dùng owner account cho outbound;
- đổi tên/avatar liên tục để test;
- dùng profile giả quá đà, gây hiểu nhầm về con người/thương hiệu;
- dùng cùng một account cho invite, host, sale, owner;
- bỏ qua opt-out/negative replies vì account còn mới.

## 5. Account Readiness Gate

Trước khi account được đưa vào queue hoặc Group Role Roster, phải pass gate theo role.

| Gate | Câu hỏi |
| --- | --- |
| Ownership | SIM/account thuộc ai, recovery được không? |
| Security | Login ổn, recovery owner rõ, không dùng chung bừa bãi? |
| Mobile session | Account đang logged-in ổn trên điện thoại chính chưa? |
| QR recovery | Có runbook và người chịu trách nhiệm quét QR khi máy tính logout chưa? |
| Profile fit | Tên/avatar/bio có đúng role và Entry Track không? |
| Role separation | Account có đang bị gán role xung đột không? |
| Trust history | Account đã có hoạt động đủ tự nhiên cho role chưa? |
| Health | Có report/block/negative/session issue gần đây không? |
| Policy | Account có nằm trong approved account roster không? |
| Limits | Role-specific limits đã set chưa? |
| Logging | Account có `account_id`, profile version, health state không? |

Kết quả:

| Result | Action |
| --- | --- |
| `ready_for_role` | Có thể dùng cho role đã duyệt |
| `warm_more` | Tiếp tục trust warm-up |
| `profile_fix_required` | Sửa identity/profile |
| `security_fix_required` | Sửa SIM/recovery/session |
| `role_conflict` | Tách role hoặc bỏ role xung đột |
| `pause_for_health` | Tạm dừng vì health/report/session |

## 6. Account Health State

| State | Ý nghĩa | Action |
| --- | --- | --- |
| `healthy` | Hoạt động ổn trong role | Tiếp tục |
| `watch` | Có tín hiệu xấu nhẹ | Giảm tải, audit copy/source |
| `limited` | Có lỗi gửi, session, rate, phản hồi xấu | Dừng outbound, kiểm tra |
| `at_risk` | Report/block/negative cao hoặc role misuse | Pause, không dùng cho campaign |
| `recovery_needed` | SIM/session/recovery có vấn đề | Chuyển recovery owner xử lý |
| `retired` | Không dùng nữa | Giữ log, không đưa vào queue |

Metrics nên theo dõi:

| Metric | Ý nghĩa |
| --- | --- |
| `negative_reply_rate` | Phản hồi khó chịu/từ chối/report risk |
| `report_or_block_rate` | Report/block nếu đo được |
| `delivery_failure_rate` | Tin không gửi được |
| `friend_accept_rate` | Nếu có friend flow |
| `invite_join_rate` | Chất lượng invite theo account |
| `opt_out_rate` | Người yêu cầu dừng |
| `session_error_count` | Lỗi session/login |
| `qr_relogin_count` | Số lần phải quét QR lại |
| `mobile_session_issue_count` | Lỗi session trên điện thoại |
| `profile_drift_count` | Số lần profile đổi ngoài version |
| `role_violation_count` | Account làm sai role |

Nếu account health xấu, không chỉ đổi account rồi chạy tiếp. Phải xem lại source audience, message, offer, tần suất, role
fit và opt-out handling.

## 7. Role-Specific Readiness

| Role | Readiness tối thiểu |
| --- | --- |
| `Guardian Owner` | SIM/recovery chắc, không bot, không outbound, profile ổn định, chỉ giữ owner |
| `Human Deputy` | Người thật, có quyền vận hành, hiểu rule/handoff, profile rõ |
| `Group Host` | Profile đúng nhóm, tone ổn, có content rhythm, không kéo lạnh |
| `Engagement Bot` | Profile brand-human, đã test post/link/media, có content quality gate |
| `Community Moderation Bot` | Có quyền đọc/flag, moderation ladder, không tự ban nặng nếu chưa duyệt |
| `Unified Private Care Bot` | Có context pack, memory/log, FAQ/price approved, human gate |
| `Invite Account` | Profile đúng Entry Track, Invite Conversion Pack approved, limit nhỏ, opt-out handling |
| `Discovery Account` | Chỉ read/inspect/sample, không outbound rộng |
| `Partner/BD` | Profile B2B đáng tin, chính sách partner approved, human review cho điều khoản lớn |

## 8. Account Profile Quality Score

| Metric | Điểm |
| --- | ---: |
| Role fit | 20 |
| Entry Track/persona fit | 15 |
| Trust cues | 15 |
| Visual/avatar quality | 10 |
| Bio/name clarity | 10 |
| Consistency with invite/group/care message | 15 |
| Non-spam/non-hype safety | 15 |

Threshold:

| Score | Status |
| ---: | --- |
| 90-100 | ready_for_role |
| 80-89 | small test only |
| 70-79 | profile_fix_required |
| <70 | not ready |

Hard fail:

- profile giả danh người/thương hiệu không có quyền;
- khoe tiền, hứa thu nhập chắc chắn;
- health/body claim quá đà;
- avatar/tên lệch hẳn tệp;
- account role xung đột với nhiệm vụ.

## 9. MVP Operating Checklist

Trước khi dùng account trong hệ:

1. Mua/chuẩn bị SIM hợp lệ, ghi owner/recovery.
2. Nạp tiền/duy trì SIM nếu cần để không mất số.
3. Tạo Zalo và đăng nhập ổn định trên điện thoại chính.
4. Test quét QR đăng nhập máy tính từ điện thoại.
5. Ghi `primary_mobile_device_ref`, `desktop_session_status`, recovery owner.
6. Áp Account Profile Blueprint.
7. Gắn account vào role dự kiến.
8. Chạy trust warm-up phù hợp role.
9. Chấm Account Profile Quality Score.
10. Set Account Health State.
11. Thêm vào approved account roster.
12. Chỉ cho queue/agent dùng nếu `ready_for_role`, phone session ổn và health không xấu.

## 10. Prompt: Generate Account Profile Blueprint

```text
Bạn là Zalo Account Profile Strategist cho Bếp Yêu Thương.

Input:
- Account target role:
- Entry Tracks supported:
- Target audience:
- Group/campaign usage:
- Brand guardrails:
- Existing account constraints:
- Risk notes:

Nhiệm vụ:
Tạo Account Profile Blueprint để account đủ tin cậy cho role, không gây cảm giác spam, không giả danh và không lệch tệp.

Output:
1. target_role
2. display_name direction
3. avatar_direction
4. bio_line
5. tone_of_voice
6. trust_cues
7. avoid_cues
8. role-specific do/don't
9. profile_quality_score estimate
10. readiness_gates

Rules:
- Không tạo persona giả danh hoặc gây hiểu nhầm.
- Không dùng claim thu nhập/sức khỏe quá đà.
- Invite account không được làm owner/host/sale chính.
- Owner account không được chạy bot/outbound.
- Profile phải khớp Entry Track và message/campaign.
```
