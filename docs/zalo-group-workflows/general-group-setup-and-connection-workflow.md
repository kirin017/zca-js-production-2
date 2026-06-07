# Workflow Chung: Lập Nhóm, Nối Nhóm Và Kéo Thành Viên Zalo

## 1. Mục Tiêu

Workflow này dùng để xây dựng hệ thống nhóm Zalo theo hướng có kiểm soát:

- Tạo nhóm đích theo danh sách đã chuẩn bị.
- Cài đặt đúng quyền quản trị và quyền nhắn tin.
- Phân loại nhóm nguồn theo mức độ phù hợp.
- Kéo thành viên đúng tệp từ nhóm nguồn sang nhóm đích.
- Ghi log đầy đủ để đo hiệu quả và tránh spam.

Nguyên tắc chính:

- Không kéo đại trà.
- Không ưu tiên số lượng hơn chất lượng.
- Không kéo nhóm nguồn lệch tệp vào nhóm đích.
- Luôn có content chăm sóc trước và sau khi kéo người.
- Mọi thao tác add/invite/chuyển quyền phải có log.

## 2. Chuẩn Bị Dữ Liệu

### Target Group Blueprint

Không setup nhóm trực tiếp từ tên trong Excel. Excel chỉ là input để tạo hoặc đối chiếu `Target Group Blueprint`.

Mỗi nhóm đích nên có blueprint tối thiểu:

| Cột | Ý nghĩa |
| --- | --- |
| `blueprint_id` | ID ổn định để tái dùng khi gen thêm nhóm |
| `entry_track` | Lý do người dùng vào nhóm: deal, healthy, membership, pain, family, busy, business, B2B2C, point of experience, brand alliance... |
| `entry_promise` | Lời hứa chính khiến đúng tệp muốn vào nhóm |
| `target_segment` | Chân dung/tệp khách phù hợp |
| `byt_growth_loop` | Nhóm phục vụ vòng lặp BYT nào: product_trial, membership, referral, open_point, build_team, brand_alliance |
| `brand_concept_ref` | Link/ref tới [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md) hoặc override đã duyệt |
| `group_name` | Tên nhóm đã tối ưu theo Entry Promise |
| `group_identity_direction` | Hướng avatar/visual/text cue |
| `group_mode` | `closed_broadcast` hoặc `interactive_community` |
| `owner_account_role` | Guardian owner mong muốn |
| `deputy_roles` | Human deputy/admin cần có |
| `bot_roles` | Engagement bot, moderation bot, unified private care bot nếu dùng |
| `rules_summary` | Nội quy cốt lõi |
| `welcome_message` | Tin nhắn chào mừng |
| `invite_readiness` | Đã sẵn sàng kéo người chưa |
| `care_readiness` | Đã có nội dung chăm sóc tối thiểu chưa |
| `expansion_logic` | Khi nhóm đầy hoặc thêm target thì nhân bản/tách nhóm theo logic nào: `clone_same_segment`, `split_by_segment`, `split_by_region_or_source` |
| `readiness_state` | `draft`, `reviewed`, `setup_ready`, `invite_ready`, `care_ready`, `paused` |
| `approval_policy` | `auto_check`, `llm_as_judge`, `human_review` |
| `approved_expansion_boundary` | Phạm vi được phép gen thêm mà không cần duyệt chiến lược lại |

Blueprint đã duyệt nên được lưu thành `Target Group Blueprint Library` để lần sau:

- nhóm đầy thì gen thêm nhóm cùng track nhanh;
- thêm target mới thì tạo biến thể từ blueprint gốc;
- chạy lại Excel thì đối chiếu được nhóm nào đã có chiến lược, nhóm nào chỉ là tên thô;
- agent không phải hỏi lại toàn bộ ChatGPT web prompt history.

### Group Expansion Logic

Khi cần tạo thêm nhóm từ blueprint đã duyệt, dùng một trong ba pattern:

| Pattern | Khi dùng | Ví dụ |
| --- | --- | --- |
| `clone_same_segment` | Nhóm hiện tại đầy nhưng tệp và promise vẫn đúng | `Mua Chung Giá Tốt 02` cho cùng tệp săn deal |
| `split_by_segment` | Cùng Entry Track nhưng cần ngách rõ hơn | Healthy tách mẹ bỉm, dân văn phòng, sau sinh |
| `split_by_region_or_source` | Cần quản lý theo khu vực/nguồn kéo người | Gom đơn Hà Nội, văn phòng, chung cư hoặc nguồn campaign khác nhau |

### Blueprint Readiness Và Approval

Không phải mọi blueprint đều cần người duyệt thủ công. Duyệt phụ thuộc vào mức rủi ro của thay đổi.

| Readiness state | Ý nghĩa |
| --- | --- |
| `draft` | Mới gen từ Excel/prompt, chưa được dùng để setup |
| `reviewed` | Đã kiểm tra logic nhóm, tên, tệp, promise, role, rules |
| `setup_ready` | Đủ để tạo nhóm và cài setting |
| `invite_ready` | Đủ identity, welcome, invite pack để kéo người |
| `care_ready` | Đủ content chăm sóc tối thiểu |
| `paused` | Tạm dừng vì thiếu dữ liệu, sai tệp hoặc rủi ro |

| Trường hợp | Approval policy |
| --- | --- |
| Tạo nhóm 10/11 từ blueprint đã duyệt, cùng tệp và promise | `auto_check` hoặc `llm_as_judge` |
| Tách khu vực đã chốt trước, ví dụ các quận/khu vực thuộc Hà Nội | `llm_as_judge`, human chỉ xem case lệch |
| Thêm nguồn kéo người mới nhưng vẫn cùng tệp và promise | `llm_as_judge` |
| Tạo ngách/segment/pain mới | `human_review` |
| Đổi Entry Promise, brand positioning, income promise hoặc health claim | `human_review` |
| LLM không có bằng chứng nhu cầu thật hoặc thấy logic nhóm yếu | `paused` rồi chờ human review |

### Group Setup State

Sau khi blueprint được dùng để tạo nhóm, phải theo dõi trạng thái thực tế của nhóm trên Zalo. Không trộn trạng thái này
với trạng thái duyệt blueprint.

| Setup state | Ý nghĩa |
| --- | --- |
| `not_created` | Chưa tạo nhóm |
| `created` | Đã tạo group ID thật |
| `identity_applied` | Đã áp dụng tên/avatar/mô tả theo blueprint |
| `members_seeded` | Đã add seed members/admin members tối thiểu |
| `roles_assigned` | Đã set owner/deputy/bot/human roles đúng yêu cầu |
| `settings_applied` | Đã cài setting nhóm đúng mode |
| `welcome_sent` | Đã gửi welcome/rules/pinned note nếu cần |
| `verified` | Đã audit lại tên, member, role, setting, welcome |
| `ready_for_invite` | Đủ điều kiện kéo người theo Invite Conversion Pack |
| `paused_or_error` | Có lỗi quyền, thiếu member, thiếu setting hoặc cần xử lý thủ công |

### Live Group Operating State

Các nhóm đang vận hành thật cần snapshot định kỳ, không chỉ setup một lần rồi bỏ. Snapshot dùng để quyết định nhóm nào
nên kéo thêm người, nhóm nào cần sửa setting, nhóm nào nên dừng, nhóm nào nên split hoặc scale.

| Nhóm dữ liệu | Cần theo dõi |
| --- | --- |
| Group Membership State | `member_count`, tăng/giảm member, member mới/rời nhóm, seed/admin members, member còn thiếu, retention, đúng tệp hay lệch tệp |
| Roles | owner hiện tại, deputy, engagement bot, moderation bot, unified private care bot, thiếu role nào |
| Settings | `lockSendMsg`, `joinAppr`, `enableMsgHistory`, `lockCreatePost`, `lockCreatePoll`, `lockViewMember`, `blockName`, `signAdminMsg` |
| Engagement | seen/click/reaction/message/check-in/poll/UGC tùy nhóm đóng hay mở |
| Conversion | sales handoff, inbox sale, buyer, repeat, CTV/referral/leader/điểm bán signal |
| Care | bài gần nhất, care rhythm, campaign overlay, content gap, welcome/rules còn đúng không |
| Moderation | spam, complaint, link rác, bán ngoài, claim rủi ro, delete/remove/block |
| Health | `healthy`, `watch`, `needs_intervention`, `paused`, `scale_ready` |

| Health status | Ý nghĩa | Hành động mặc định |
| --- | --- | --- |
| `healthy` | Nhóm ổn, đúng tệp, setting đúng, care đều | Tiếp tục vận hành |
| `watch` | Có tín hiệu yếu nhưng chưa nghiêm trọng | Theo dõi, chỉnh content/setting nhẹ |
| `needs_intervention` | Sai setting, lệch tệp, spam, conversion rơi hoặc thiếu role | Sửa trước khi kéo thêm |
| `paused` | Rủi ro cao hoặc thiếu điều kiện vận hành | Dừng invite/campaign, xử lý nguyên nhân |
| `scale_ready` | Đúng tệp, retention/conversion tốt, setting ổn | Có thể kéo thêm hoặc dùng Group Expansion Logic |

### Group Operating Review Cadence

| Loại nhóm | Nhịp báo cáo |
| --- | --- |
| Nhóm mới lập, đang seed role/member hoặc chưa verified | Báo cáo hằng ngày cho tới khi `ready_for_invite` hoặc `paused_or_error` được xử lý |
| Nhóm đang kéo người theo batch | Báo cáo theo từng lượt chạy hoặc cuối ngày, tùy batch nào đến trước |
| Nhóm vừa mở cộng đồng/tương tác | Báo cáo hằng ngày trong giai đoạn mở thử |
| Nhóm vận hành ổn định | Review mỗi 2 tuần |
| Nhóm có health `watch` hoặc `needs_intervention` | Báo cáo theo ngày cho tới khi quay lại `healthy` hoặc `paused` |

### Daily/Run Group Operating Report

Với nhóm mới lập hoặc đang kéo người, mỗi ngày hoặc mỗi lượt chạy phải có report tối thiểu:

| Cột | Ý nghĩa |
| --- | --- |
| `report_time` | Thời điểm tạo report |
| `group_id` | ID nhóm thật trên Zalo |
| `group_name` | Tên nhóm hiện tại |
| `blueprint_id` | Blueprint gốc |
| `setup_state` | Trạng thái setup hiện tại |
| `health_status` | `healthy`, `watch`, `needs_intervention`, `paused`, `scale_ready` |
| `member_count` | Tổng số thành viên hiện tại |
| `new_members` | Thành viên mới trong kỳ report |
| `left_members` | Thành viên rời nhóm trong kỳ report nếu đo được |
| `missing_required_members` | Seed/admin/bot/human role còn thiếu |
| `settings_ok` | Setting nhóm có đúng blueprint/mode không |
| `roles_ok` | Owner/deputy/bot/human roles có đúng không |
| `invite_batch_done` | Số invite/add đã chạy trong lượt/kỳ |
| `errors` | Lỗi quyền, lỗi API, thiếu member, duplicate, không đủ điều kiện |
| `next_action` | Việc cần làm tiếp theo |

### Two-Week Stable Group Operating Report

Với nhóm vận hành ổn định, review 2 tuần một lần. Report này không chỉ kiểm tra setup mà tập trung vào hiệu quả vận
hành và quyết định tiếp theo.

| Cột core | Ý nghĩa |
| --- | --- |
| `report_period` | Khoảng 2 tuần được review |
| `group_id` | ID nhóm thật trên Zalo |
| `group_name` | Tên nhóm hiện tại |
| `blueprint_id` | Blueprint gốc |
| `health_status` | Trạng thái sức khỏe nhóm |
| `member_count` | Tổng thành viên cuối kỳ |
| `net_member_change` | Tăng/giảm thành viên trong kỳ |
| `segment_fit` | Thành viên còn đúng tệp không |
| `engagement_summary` | Tóm tắt tương tác theo mode nhóm |
| `conversion_summary` | Tóm tắt chuyển đổi chính |
| `care_status` | Content/campaign/welcome/rules còn đúng không |
| `settings_drift` | Có lệch setting so với blueprint không |
| `role_coverage` | Owner/deputy/bot/human roles có đủ không |
| `moderation_incidents` | Vi phạm, spam, complaint, xóa/kick/block |
| `recommendation` | `keep`, `fix`, `pause`, `scale`, `split` |

Ngoài core, mỗi blueprint có thể thêm `Group-Specific Operating Metrics` theo mục tiêu nhóm.

| Loại nhóm | Metric linh hoạt |
| --- | --- |
| DEAL / gom đơn | số đợt gom, đơn chốt, doanh thu, repeat buyer, voucher redeemed |
| HEALTHY / thương hiệu | check-in, câu hỏi thật, saved content, UGC, feedback, inbox tư vấn |
| PAIN / challenge | check-in theo ngày, hoàn thành challenge, sales handoff, safety incidents |
| BUSINESS / CTV | CTV mới, CTV active, đơn đầu tiên, sale kit usage, training completion |
| B2B2C / điểm bán | lead điểm bán, partner call, điểm bán mở mới, doanh số theo điểm |
| COMMUNITY / referral | referral leads, review thật, đại sứ mới, member-led invite, peer support |

### Group Settings Profile Và Role Roster

Mỗi blueprint nên trỏ tới một `Group Settings Profile` để setup nhất quán, không set tay từng nhóm.

| Profile field | Ý nghĩa |
| --- | --- |
| `settings_profile_id` | ID profile, ví dụ `closed_broadcast_default`, `interactive_community_default`, `private_partner_default` |
| `settings_profile_version` | Version profile đang được duyệt |
| `group_mode` | Nhóm đóng, nhóm cộng đồng mở, nhóm partner/private |
| `zalo_settings` | `lockSendMsg`, `joinAppr`, `enableMsgHistory`, `lockCreatePost`, `lockCreatePoll`, `lockViewMember`, `blockName`, `signAdminMsg` |
| `guardian_owner_account` | Nick trưởng nhóm giữ tài sản |
| `admin_accounts` | Danh sách nick admin/quản trị viên cần có |
| `deputy_accounts` | Danh sách nick phó nhóm cần có |
| `human_deputy_operators` | Người thật chịu trách nhiệm vận hành/moderation |
| `engagement_bot_accounts` | Bot đăng bài/tương tác nhóm |
| `moderation_bot_accounts` | Bot đọc nhóm, flag, nhắc rule, tạo task |
| `unified_private_care_bot_accounts` | Nick bot inbox 1-1 nhận handoff care/sale/CSKH/CTV/partner |
| `specialized_private_bot_accounts` | Bot chuyên trách nếu sau này cần tách theo cụm, pain hoặc volume |
| `invite_accounts` | Nick được phép mời/gửi link, không giữ quyền sống còn |
| `privacy_defaults` | Quy định xem member, duyệt vào nhóm, bảo vệ dữ liệu |
| `welcome_rules_required` | Có bắt buộc welcome/rules/pinned note không |
| `verification_checks` | Các check phải pass trước khi `verified` hoặc `ready_for_invite` |
| `change_notes` | Lý do đổi profile/version nếu có |

Mỗi live group snapshot nên lưu `applied_profile_version`. Khi current `settings_profile_version` khác
`applied_profile_version`, group cần audit `settings_drift` trước khi scale hoặc kéo thêm người.

Profile gợi ý:

| Profile | Dùng cho | Điểm chính |
| --- | --- | --- |
| `closed_broadcast_default` | Nhóm mới/kéo lạnh/deal cần kiểm soát | `lockSendMsg=true`, chỉ admin/phó nhóm đăng, đủ engagement/private care bot |
| `interactive_community_default` | Nhóm check-in, UGC, hỏi đáp, đại sứ, CTV nghiêm túc | mở nhắn theo staged unlock/open window, có moderation bot và human deputy |
| `private_partner_default` | Nhóm điểm bán, đại lý, partner nhỏ | privacy cao, member list bảo vệ nếu cần, role thật rõ, ít người nhưng đúng quyền |

`Role Coverage Status` phải trả lời được:

- Trưởng nhóm có đúng Guardian Owner Account không?
- Admin/quản trị viên có đủ không?
- Phó nhóm có đủ và đúng nick không?
- Bot đăng bài, bot moderation, unified private care bot có mặt đúng nhóm không?
- Invite account có quyền mời nhưng không giữ quyền quan trọng không?
- Có role nào đang thiếu, sai quyền, hoặc dùng nhầm account không?
- Các account trong roster đã pass `Zalo Account Readiness` theo đúng role chưa?
- Có account nào health state đang watch/limited/at_risk nhưng vẫn được scale không?

### Danh sách nhóm đích

Tạo file danh sách nhóm đích từ blueprint đã duyệt với các cột tối thiểu:

| Cột | Ý nghĩa |
| --- | --- |
| `target_group_name` | Tên nhóm cần tạo hoặc cần quản lý |
| `target_cluster` | Cụm nhóm: deal, business, healthy, community... |
| `description` | Mô tả nhóm |
| `rules` | Quy định nhóm |
| `welcome_message` | Tin nhắn chào mừng |
| `owner_account` | Account trưởng nhóm mong muốn |
| `admin_members` | Danh sách phó nhóm/admin cần add |
| `status` | planned/created/verified/paused |

### Danh sách nhóm nguồn

Tạo file danh sách nhóm nguồn với các cột tối thiểu:

| Cột | Ý nghĩa |
| --- | --- |
| `source_group_name` | Tên nhóm nguồn |
| `member_count` | Số thành viên |
| `source_link` | Link nhóm nếu có |
| `source_group_id` | Group ID nếu có |
| `source_account` | Account đang có quyền xem/tham gia nhóm |
| `notes` | Ghi chú private/public/chủ đề |

## 3. Workflow Lập Nhóm Đích

1. Đọc danh sách nhóm đích.
2. Chuẩn hóa tên nhóm, mô tả, quy định, welcome message.
3. Login account dùng để tạo nhóm.
4. Resolve UID của các thành viên cần add.
5. Kiểm tra nhóm đã tồn tại chưa để tránh tạo trùng.
6. Tạo nhóm theo batch nhỏ.
7. Add thành viên quản trị có sẵn.
8. Set cài đặt nhóm:
   - Chỉ trưởng/phó nhóm được nhắn nếu cần kiểm soát nội dung.
   - Nếu nhóm vận hành như cộng đồng mở, chỉ mở sau khi có nội quy, bot/human moderation và metrics riêng.
   - Bật/tắt duyệt thành viên theo chiến lược vận hành.
   - Giữ history nếu nhóm cần onboarding.
9. Ghim note/quy định nhóm nếu cần.
10. Gửi welcome message.
11. Lưu checkpoint sau từng nhóm.

## 4. Workflow Chuẩn Hóa Quyền Nhóm

Sau khi tạo nhóm xong, chạy bước verify và chuẩn hóa:

1. Fetch toàn bộ nhóm đích.
2. Kiểm tra từng nhóm:
   - Có tồn tại không.
   - Đúng tên không.
   - Đúng trưởng nhóm không.
   - Đủ member/admin không.
   - Đúng setting quyền nhắn không.
3. Add lại member còn thiếu.
4. Promote phó nhóm nếu account hiện tại là trưởng nhóm.
5. Nếu account hiện tại không phải trưởng nhóm:
   - Không cố promote.
   - Ghi log `not_owner`.
   - Chuyển sang account owner để xử lý.
6. Verify lại sau mỗi batch.

## 5. Workflow Chuyển Trưởng Nhóm

Chỉ dùng khi cần gom quyền trưởng nhóm về một account chính.

1. Xác định account trưởng nhóm mong muốn.
2. Từ view account chính, lấy danh sách nhóm chưa đúng owner.
3. Gom nhóm theo owner hiện tại.
4. Login từng owner hiện tại.
5. Trong mỗi session owner:
   - Resolve UID của account owner mới theo friend list/session hiện tại.
   - Tìm nhóm theo tên hoặc group ID.
   - Chỉ chuyển nhóm mà session hiện tại thật sự là trưởng nhóm.
   - Gọi API chuyển owner.
   - Verify ngay sau khi chuyển.
6. Login lại account owner mới.
7. Verify toàn bộ nhóm.

Quy tắc an toàn:

- Không chuyển owner nếu chưa xác định đúng UID account nhận quyền.
- Không chuyển nhầm nhóm trùng tên.
- Không retry mù khi API báo không đủ quyền.
- Mỗi thao tác chuyển quyền phải có log.

## 6. Workflow Phân Loại Nhóm Nguồn

Mục tiêu là chọn nhóm nguồn có khả năng chuyển đổi cao trước khi quét/kéo thành viên.

### Metrics nên dùng

| Metric | Ý nghĩa |
| --- | --- |
| `match_score` | Mức độ phù hợp với hệ sinh thái |
| `buying_intent_score` | Dấu hiệu có nhu cầu mua |
| `pain_level_score` | Độ cấp thiết của nhu cầu |
| `business_interest_score` | Khả năng làm CTV/affiliate/điểm bán |
| `referral_score` | Khả năng lan truyền/kéo thêm khách |
| `group_quality_score` | Chất lượng nhóm nguồn |
| `spam_risk_score` | Rủi ro spam/sai tệp |
| `final_score` | Điểm ưu tiên cuối |
| `tier` | S/A/B/C/D |

### Tier hành động

| Tier | Ý nghĩa | Hành động |
| --- | --- | --- |
| `S` | Rất sát tệp, có thể chuyển đổi nhanh | Quét member trước, chạy batch nhỏ ngay |
| `A` | Sát tệp, có tiềm năng | Review nhanh rồi test batch |
| `B` | Có thể nuôi dài | Lưu pipeline, cần content trước |
| `C` | Chủ yếu branding | Không kéo mạnh |
| `D` | Lệch tệp/rủi ro cao | Loại khỏi batch |

### Nhóm cần loại hoặc lưu riêng

- Nhóm quá ít thành viên.
- Nhóm private nhỏ, không có link, không rõ chủ đề.
- Nhóm đông nhưng lệch tệp.
- Nhóm có dấu hiệu spam link, nick ảo, chợ đăng bài loạn.
- Nhóm liên quan lĩnh vực không phục vụ target hiện tại.

Nhóm đông nhưng lệch tệp không xóa ngay; lưu sang side pool để dùng cho chiến dịch khác nếu có.

## 7. Workflow Nối Nhóm Nguồn Sang Nhóm Đích

1. Chọn nhóm nguồn tier `S` hoặc `A`.
2. Xác định cluster nhóm nguồn:
   - `DEAL`
   - `HEALTHY`
   - `PAIN`
   - `BUSINESS`
   - `COMMUNITY`
   - `PREMIUM`
   - `REFERRAL`
3. Mapping sang nhóm đích phù hợp.
4. Kiểm tra nhóm đích đã có content chăm sóc chưa.
5. Quét thành viên nhóm nguồn nếu có quyền/link.
6. Lọc member theo tiêu chí.
7. Chia batch nhỏ.
8. Add/invite vào nhóm đích.
9. Ghi log.
10. Theo dõi retention và phản hồi.

### Mapping cluster gợi ý

| Source cluster | Target group type |
| --- | --- |
| `DEAL` | Nhóm săn sale/gom đơn/mua chung |
| `HEALTHY` | Nhóm thương hiệu, món ăn, healthy |
| `PAIN` | Nhóm tư vấn/chăm sóc theo vấn đề |
| `BUSINESS` | Nhóm CTV, affiliate, chủ shop |
| `COMMUNITY` | Nhóm cộng đồng, cư dân, mẹ bỉm, nội trợ |
| `PREMIUM` | Nhóm điểm bán, đối tác, B2B2C |
| `REFERRAL` | Nhóm leader/admin/đối tác lan truyền |

## 8. Tiêu Chí Lọc Thành Viên

Chỉ chọn member có khả năng phù hợp với nhóm đích.

### Include

- Có profile thật.
- Có tương tác gần đây.
- Có dấu hiệu mua, hỏi giá, hỏi review, hỏi cách dùng.
- Có nhu cầu rõ với chủ đề nhóm.
- Có khả năng làm CTV/affiliate/điểm bán.
- Là admin/leader/chủ shop/người có cộng đồng riêng.

### Exclude

- Nick ảo.
- Nick spam bán hàng.
- Người đã có trong nhóm đích.
- Người đã từ chối hoặc phản ứng tiêu cực.
- Người không liên quan đến chủ đề nhóm đích.
- Member từ nhóm nguồn bị đánh dấu rủi ro cao.

## 9. Batch Kéo Người

Batch phải nhỏ và có log.

| Giai đoạn | Số lượng gợi ý |
| --- | ---: |
| Test | 10-20 người/ngày/nhóm đích |
| Ổn định | 20-50 người/ngày/nhóm đích |
| Scale | Chỉ tăng khi retention và phản hồi tốt |

Không scale nếu:

- Tỷ lệ rời nhóm cao.
- Nhóm đích chưa có content chăm sóc.
- Có lỗi giới hạn hoặc lỗi quyền.
- Member phản ứng tiêu cực.

## 10. Log Bắt Buộc

### Group setup log

| Cột | Ý nghĩa |
| --- | --- |
| `timestamp` | Thời điểm thao tác |
| `account` | Account thao tác |
| `target_group` | Nhóm đích |
| `action` | create/add_member/promote_admin/update_setting/transfer_owner |
| `result` | success/failed/skipped |
| `error` | Lỗi nếu có |
| `notes` | Ghi chú |

### Invite batch log

| Cột | Ý nghĩa |
| --- | --- |
| `date` | Ngày chạy |
| `account` | Account thao tác |
| `source_group` | Nhóm nguồn |
| `target_group` | Nhóm đích |
| `planned_count` | Số người dự kiến |
| `done_count` | Số người đã add/invite |
| `status` | planned/running/done/failed/skipped |
| `error_notes` | Lỗi hoặc lý do dừng |

### Member invite log

| Cột | Ý nghĩa |
| --- | --- |
| `timestamp` | Thời điểm thao tác |
| `source_group` | Nhóm nguồn |
| `target_group` | Nhóm đích |
| `member_id` | UID member |
| `member_name` | Tên member |
| `action` | add/invite/skip |
| `result` | success/failed/skipped |
| `error` | Lỗi nếu có |
| `notes` | Lý do chọn/loại |

## 11. Metrics Theo Dõi Sau Khi Kéo

| Metric | Mục tiêu |
| --- | --- |
| `invite_acceptance_rate` | > 40% |
| `group_retention_7d` | > 60% |
| `active_member_rate` | > 30% |
| `message_seen_rate` | > 70% |
| `conversion_to_buyer` | > 5-15% |
| `conversion_to_ctv` | > 3-10% |

Nếu metrics thấp:

- Dừng nhóm nguồn đó.
- Kiểm tra lại mapping.
- Kiểm tra content nhóm đích.
- Giảm batch size.
- Chuyển nhóm nguồn sang tier thấp hơn.

## 12. Content Sau Khi Nối Nhóm

Trước khi kéo người, nhóm đích cần có:

- Bài chào mừng.
- Bài giải thích nhóm này dùng để làm gì.
- Bài giá trị đúng chủ đề.
- Bài tương tác nhẹ.
- CTA mềm, không bán hàng quá gắt.
- Nếu nhóm mở cho member nhắn: note nội quy, moderation ladder, người trực và bot/human xử lý vi phạm.

Trong 24h sau khi kéo người:

- Đăng bài chào mừng hoặc bài định hướng.
- Không chốt đơn quá sớm nếu nhóm chưa đủ trust.
- Với tier `S`, có thể CTA mềm sau khi đã có bài giá trị.

Nếu nhóm mở cộng đồng:

- Không đo như nhóm đóng broadcast.
- Theo dõi thêm `member_message_rate`, `checkin_rate`, `ugc_rate`, `peer_reply_rate`,
  `moderation_incident_rate`, `delete_or_remove_rate`.
- Nếu spam/tranh cãi/claim rủi ro tăng, chuyển về chế độ chỉ admin/phó nhóm nhắn và review lại.

## 13. Checklist Trước Khi Chạy

- Account thao tác còn đăng nhập.
- Account có quyền trong nhóm đích.
- Nhóm đích đúng owner/admin.
- Nhóm đích đã có content giữ chân.
- Nhóm nguồn đã được chấm tier.
- Đã loại nhóm private nhỏ/ít member/lệch tệp.
- Đã lọc trùng member.
- Đã tạo batch log.
- Đã đặt giới hạn tốc độ.
- Có người theo dõi phản ứng sau batch.

## 14. Checklist Khi Gặp Lỗi

| Lỗi | Cách xử lý |
| --- | --- |
| Session lỗi | Pause queue account, quét QR từ đúng điện thoại đang giữ account, verify quyền rồi resume |
| Không đủ quyền | Kiểm tra account có phải owner/admin không |
| Không add được member | Ghi log, bỏ qua member, không retry mù |
| Giới hạn thao tác | Dừng batch, giảm tốc độ |
| Nhóm không tìm thấy | Kiểm tra group ID, tên nhóm, account view |
| Member phản ứng tiêu cực | Gắn opt-out, không mời lại |

## 15. Nguyên Tắc Scale

Chỉ scale khi có bằng chứng:

- Nhóm nguồn đúng tệp.
- Người vào nhóm không rời quá nhiều.
- Nhóm đích có tương tác thật.
- Có tín hiệu mua hàng/CTV/điểm bán.
- Không phát sinh lỗi giới hạn hoặc phản ứng xấu.

Scale theo thứ tự:

1. Tăng số nhóm nguồn tier `S`.
2. Tăng batch size nhẹ.
3. Mở rộng sang tier `A`.
4. Nuôi tier `B` bằng content trước khi kéo.
5. Không scale tier `C/D` nếu chưa có chiến dịch riêng.
