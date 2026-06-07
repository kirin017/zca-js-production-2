# Zalo Operating Data Model

Tài liệu này định nghĩa data model vận hành cho Zalo Operating. Đây là **logical schema**, không phải migration DB bắt
buộc. Mục tiêu là để người vận hành, Codex/Claude agents, Phase 1 queue, content bot và private care bot dùng cùng một
nguồn sự thật thay vì dựa vào Excel rời, prompt history hoặc chat memory tạm.

## 1. Boundary

Không tạo khái niệm mới nếu đã có term chuẩn trong [`CONTEXT.md`](CONTEXT.md).

| Dữ liệu | Term canonical | Không dùng |
| --- | --- | --- |
| Thư viện tra cứu vận hành | `Zalo Operating Library Registry` | Excel rời, nhớ bằng tên nick/group |
| Kho business inventory | `Business Inventory Registry` | sản phẩm/giá/chính sách trong chat rời |
| Nghiên cứu khách hàng mục tiêu | `Target Customer Research Pack` | demographic label, cảm tính, prompt rời |
| Thiết kế nhóm được duyệt | `Target Group Blueprint` / `Target Group Blueprint Library` | group plan rời, Excel row |
| Account vận hành | `Account Library` / `Zalo Account Record` / `Account Profile Blueprint` | QR session rời, nick không rõ role |
| Nhóm thật đang vận hành | `Group Library` / `Real Owned Group Record` | group link rời, group name only |
| Data vận hành | `Data Library` | folder dump, unversioned export |
| Tệp người được phép invite | `Approved Invite Audience` | raw scanned members, invite campaign blueprint |
| Sự kiện kéo nhóm/chốt sale | `Mini Event Activation` / `Event Activation Record` | event rời, danh sách khách tham dự không consent |
| Kế hoạch phát triển leader/POS | `Leader/POS Development Plan` | hứa hoa hồng trong chat, profile/group advice rời |
| Snapshot nhóm đang chạy | `Group Operating Snapshot` | live snapshot mới, report rời |
| Hồ sơ người dùng | `Customer Care Profile` | bot memory riêng, lead row rời |
| Trạng thái khách hàng | `Customer Operating State` | một lifecycle/status duy nhất |
| Log tương tác chăm sóc | `Care Interaction Log` | chat memory, note thủ công |
| Bộ chuyển đổi đã duyệt | `Sale Kit Pack` | folder caption/ảnh rời |
| Log dùng sale kit | `Sale Kit Usage Log` | đo sale cuối mà không biết kit/version |
| Theo dõi sau báo giá | `Quote Follow-Up Record` | nhớ thủ công ai đã báo giá |
| Phân tích cách trả lời | `Reply Signal Analysis` | cảm nhận thủ công, đo cảm xúc như sự thật |
| Lịch sử nội dung | `Content Memory` | content calendar only |
| Việc kiểm duyệt | `Moderation Task` | xóa/kick/block không log |

Relationship chính:

```text
Zalo Operating Library Registry
-> Account Library
-> Group Library
-> Customer Library
-> Data Library
-> Business Inventory Registry

Business Inventory Registry
-> Product And SKU Library
-> Offer And Pricing Library
-> Policy And Guardrail Library
-> Program And Campaign Library
-> Partner And Leader Library
-> Leader/POS Development Plan
-> Asset And Rights Library
-> Operations And Fulfillment Library

Target Customer Research Pack
-> Brand Strategy
-> Group Strategy
-> Target Group Blueprint

Target Group Blueprint
-> real Zalo group
-> Group Operating Snapshot

Zalo Account Record
-> SIM Ownership Record
-> Primary Mobile Session
-> Desktop QR Login Recovery
-> Account Profile Blueprint
-> Account Health State
-> approved role roster

Group Candidate DB
-> Mini Event Activation
-> Approved Invite Audience
-> Invite Batch
-> Customer Care Profile
-> Care Interaction Log

Owned Group Care Program
-> Content Memory
-> Care Asset Library
-> Sale Kit Pack
-> Private Bot / Group Post / Handoff

Unified Private Care Bot
-> Sale Kit Eligibility Gate
-> Sale Kit Usage Log
-> Quote Follow-Up Record
-> Reply Signal Analysis
-> Customer Care Profile
-> Care Interaction Log

Interactive Community Group
-> Community Safety Signal
-> Moderation Task
-> queue action / human resolution
```

## 2. ID Và Versioning

| Prefix | Record |
| --- | --- |
| `tcr_` | Target Customer Research Pack |
| `bp_` | Target Group Blueprint |
| `grp_` | Real owned Zalo group record |
| `acct_` | Zalo Account Record |
| `sim_` | SIM Ownership Record |
| `aprof_` | Account Profile Blueprint |
| `cand_` | Group Candidate |
| `aud_` | Approved Invite Audience |
| `batch_` | Invite or action batch |
| `event_` | Event Activation Record |
| `ldev_` | Leader/POS Development Plan |
| `cust_` | Customer Care Profile |
| `mem_` | Customer Memory Item |
| `int_` | Care Interaction Log item |
| `rsig_` | Reply Signal Analysis |
| `asset_` | Care Asset |
| `skit_` | Sale Kit Pack |
| `skuse_` | Sale Kit Usage Log |
| `quote_` | Quote Follow-Up Record |
| `cmem_` | Content Memory item |
| `mod_` | Moderation Task |
| `snap_` | Group Operating Snapshot |
| `lib_` | Library Registry item |
| `prod_` | Product or SKU |
| `offer_` | Offer or pricing record |
| `pol_` | Policy or guardrail record |
| `prog_` | Program or campaign |
| `partner_` | Partner, leader, KOC, CTV, affiliate, POS |
| `rights_` | Asset rights record |
| `ops_` | Operations/fulfillment record |

Version các record có ảnh hưởng tới vận hành:

- `blueprint_version`
- `settings_profile_version`
- `account_profile_version`
- `sender_profile_version`
- `message_template_version`
- `content_asset_version`
- `sale_kit_version`
- `policy_version`

Rule: record có version mới không tự động overwrite nhóm đang chạy. Nhóm thật phải lưu version đã applied để audit drift.

## 2.1. Run Authorization Fields

Queue hóa không có nghĩa mọi action đều cần người bấm duyệt. Mỗi queued action nên lưu authorization rõ ràng để runner
biết action được chạy tự động hay phải chờ người.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `authorization_status` | yes | `draft`, `queued`, `auto_approved_by_policy`, `human_approval_required`, `human_approved`, `rejected`, `blocked` |
| `authorization_policy_id` | no | Policy cho phép auto-run nếu có |
| `authorization_reason` | yes | Vì sao được auto-run hoặc cần human |
| `risk_level` | yes | `low`, `medium`, `high`, `asset_critical` |
| `requires_human_approval` | yes | Boolean cuối cùng sau policy check |
| `approved_by` | no | Human/operator nếu có |
| `approved_at` | no | Thời điểm duyệt |

Gợi ý:

| Action class | Default authorization |
| --- | --- |
| Read/inspect/report | `auto_approved_by_policy` nếu account role và scope đúng |
| Verify setup / audit / snapshot | `auto_approved_by_policy` |
| Apply identity/settings theo blueprint đã `setup_ready`, cùng version, cùng owner scope | `auto_approved_by_policy` hoặc batch human approval lần đầu |
| Add seed role/member nằm trong approved role roster | `auto_approved_by_policy` nếu UID đã resolve và group đúng |
| Invite nhỏ từ `Approved Invite Audience`, trong limit và opt-out sạch | `auto_approved_by_policy` sau khi campaign/template đã duyệt |
| Transfer owner, role ngoài roster, new segment/pain/claim, high-volume invite, refund/payment, delete/remove/block nhạy cảm | `human_approval_required` |

Runner chỉ được chạy action khi:

```text
authorization_status in [auto_approved_by_policy, human_approved]
```

Như vậy agent vẫn có thể tự chạy khi dữ liệu chuẩn và policy pass, nhưng không được bypass queue/log/limit.

## 2.2. Zalo Operating Library Registry

Library Registry là lớp index để tìm đúng record khi cần recovery, vận hành hoặc audit. P1 có thể lưu bằng CSV/JSON/SQLite,
nhưng phải giữ liên kết giữa các thư viện lõi:

| Library | Record chính | Câu hỏi phải trả lời được |
| --- | --- | --- |
| `Account Library` | Zalo Account Record, SIM Ownership Record, Account Profile Blueprint | Account nào, role gì, điện thoại nào đang giữ session, ai quét QR, đang giữ nhóm nào? |
| `Group Library` | Real Owned Group Record, Target Group Blueprint, Group Operating Snapshot | Nhóm nào, blueprint nào, owner/phó nhóm/bot nào, settings/care/invite state ra sao? |
| `Customer Library` | Customer Care Profile, Customer Identity Record, Customer Memory, Care Interaction Log | Người này là ai, vào từ đâu, đang ở nhóm nào, trạng thái chăm/sale/CTV/CSKH thế nào? |
| `Data Library` | Target Customer Research Pack, Group Candidate DB, Approved Invite Audience, Invite Batch, Event Activation Record, Leader/POS Development Plan, Care Asset, Sale Kit, Quote, Report | Data này từ đâu, version nào, ai duyệt, dùng cho nhóm/account/khách nào? |
| `Business Inventory Registry` | Product/SKU, Offer/Pricing, Policy/Guardrail, Program/Campaign, Partner/Leader, Asset/Rights, Fulfillment | Ta được bán gì, nói gì, tặng gì, chạy chương trình gì, đối tác nào, policy nào đang active? |

MVP invariant:

- Account lookup phải ra được `Recovery Lookup Card`.
- Group lookup phải ra được owner/deputy/bot account IDs và latest snapshot.
- Customer lookup phải ra được consent, shared groups, operating state và next best action.
- Data lookup phải ra được source, status, version, owner và related IDs.
- Business inventory lookup phải ra được approval status, active version, policy guardrail, owner và source ref.

### Business Inventory Registry Records

Business Inventory Registry là logical schema tổng quát. Chi tiết vận hành nằm ở
[`business-inventory-and-kb-registry.md`](business-inventory-and-kb-registry.md).

| Record | Required fields tối thiểu | Dùng cho |
| --- | --- | --- |
| `Product And SKU Library` | `product_id`, `sku`, `product_name`, `category`, `ingredients`, `allowed_claims`, `avoid_claims`, `usage_instruction`, `storage_instruction`, `shelf_life`, `cost`, `retail_price`, `active_status` | Product KB, sale, content, production |
| `Offer And Pricing Library` | `offer_id`, `offer_name`, `offer_type`, `target_stage`, `entry_track`, `product_refs`, `price`, `eligibility_rule`, `expiry_rule`, `policy_refs`, `approval_status` | Offer engine, sale kit, quote follow-up |
| `Policy And Guardrail Library` | `policy_id`, `policy_type`, `policy_version`, `allowed`, `not_allowed`, `handoff_rule`, `approval_status` | Bot guardrail, content quality, human review |
| `Program And Campaign Library` | `program_id`, `program_name`, `program_type`, `business_goal`, `offer_refs`, `product_refs`, `reward_rule`, `tracking_rule`, `kpi`, `status` | Group care, event activation, campaign overlay, onboarding |
| `Partner And Leader Library` | `partner_id`, `partner_type`, `customer_id`, `relationship_tier`, `leader_score`, `referral_code`, `commission_policy_ref`, `development_plan_ref`, `lifecycle_stage`, `owner_user` | CTV/affiliate/leader/partner ops |
| `Asset And Rights Library` | `asset_id`, `asset_type`, `source`, `rights_scope`, `allowed_channels`, `claim_notes`, `approval_status`, `version` | Content, invite image, POSM, UGC/review |
| `Operations And Fulfillment Library` | `ops_record_id`, `record_type`, `product_refs`, `quantity`, `reserved_quantity`, `qc_status`, `shelf_life_or_expiry`, `delivery_constraint`, `status` | Stock/capacity check before sale |

Rule:

- Bot/content/sale chỉ dùng record `approved` hoặc `active`.
- Health claim, income claim, partner commission và refund/payment policy phải có policy ref trước khi trả lời.
- Offer chỉ active khi Product/SKU và Operations/Fulfillment không ở trạng thái paused/risk.
- Mọi quote/sale kit/campaign phải log `product_refs`, `offer_refs`, `policy_refs` và `program_refs` nếu có.
- Warm Leader Audience phải được biểu diễn qua Partner And Leader Library và/hoặc Approved Invite Audience trước khi chạy
  batch; không dùng raw contact list trong prompt hoặc docs.
- Mini Event Activation phải có `program_id`, `event_id`, tracked QR/link, consent rule, target group và post-event
  follow-up trước khi dùng để nhắn riêng hoặc chốt sale.

## 2.3. Target Customer Research Pack

Target Customer Research Pack là record nghiên cứu một tệp khách mục tiêu trước khi tạo Target Group Blueprint. Nó không
phải Customer Care Profile của một người thật và không thay thế Group Candidate DB.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `research_pack_id` | yes | ID ổn định `tcr_...` |
| `research_version` | yes | Version research |
| `segment_name` | yes | Tệp khách mục tiêu |
| `segment_tier` | yes | S, A, B, C, D |
| `primary_entry_track` | yes | Track chính: DEAL, HEALTHY, FAMILY, BUSY, MEMBERSHIP, PAIN, BUSINESS, B2B2C, POINT_OF_EXPERIENCE, BRAND_ALLIANCE, COMMUNITY |
| `secondary_entry_tracks` | no | Track có thể phát triển sau |
| `byt_growth_loop` | yes | product_trial, membership, referral, open_point, build_team, brand_alliance |
| `core_need` | yes | Họ muốn gì |
| `pain_or_trigger` | yes | Vì sao họ hành động bây giờ |
| `desired_outcome` | yes | Kết quả họ muốn |
| `current_alternative` | no | Cách họ đang tự giải quyết |
| `buying_signals` | no | Keyword/hành vi mua |
| `objections` | yes | Rào cản chính |
| `trust_bar` | yes | Cần thấy gì để tin |
| `brand_role` | yes | Vai trò thương hiệu trong tệp này |
| `allowed_promises` | yes | Lời hứa được dùng |
| `avoid_claims` | yes | Claim/wording tránh |
| `source_channels` | yes | Nguồn tiếp cận khả thi |
| `recommended_groups` | no | Blueprint/group nên tạo hoặc dùng |
| `invite_angle` | no | Hook invite chính |
| `content_pillars` | yes | 3-5 trụ cột chăm nhóm |
| `sale_kit_fit` | no | buyer_trial, pain_solution, ctv_starter, partner_starter |
| `segment_priority_score` | yes | Score theo playbook research |
| `confidence` | yes | low, medium, high |
| `evidence_refs` | yes | Link/file/message sample refs, không dump raw sensitive data |
| `decision` | yes | create_group, test_campaign, research_only, reject |
| `owner` | yes | Người chịu trách nhiệm cập nhật |
| `created_at`, `updated_at` | yes | Audit |

Rule:

- Target Group Blueprint nên link về `research_pack_id` hoặc có human override rõ.
- New segment/pain/claim không được policy auto-approve chỉ vì score cao.
- Nếu confidence thấp, chỉ được test nhỏ hoặc research thêm, không scale invite.
- Target Customer Research Pack không lưu raw personal data nếu chỉ cần insight tổng hợp.

### Recovery Lookup Card Fields

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `account_id` | yes | Account cần recovery |
| `display_name_current` | yes | Tên Zalo hiện tại để operator xác nhận |
| `account_role` | yes | Role account |
| `primary_mobile_device_ref` | yes | Điện thoại đang giữ session gốc |
| `recovery_owner` | yes | Người chịu trách nhiệm quét QR/recovery |
| `device_operator` | no | Người có thể thao tác điện thoại nếu khác owner |
| `phone_number_ref` | no | Ref số/SIM |
| `sim_id` | no | SIM Ownership Record |
| `desktop_session_status` | yes | active, expired, logged_out, qr_needed |
| `active_group_ids` | no | Nhóm cần verify sau login |
| `approved_role_scope` | no | Scope runner được resume |
| `password_secret_ref` | no | Chỉ là secret ref nếu cần, không raw password |
| `last_verified_at` | no | Lần xác minh card gần nhất |

## 3. Zalo Account Record

Zalo Account Record là inventory của account vận hành. Nó không chứa raw secret trong docs/prompt.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `account_id` | yes | ID nội bộ |
| `zalo_uid` | no | UID nếu biết |
| `phone_number_ref` | no | Ref số/SIM, tránh lộ raw phone trong docs/prompt |
| `sim_id` | no | SIM Ownership Record |
| `primary_mobile_device_ref` | yes | Ref điện thoại đang giữ session gốc của account |
| `primary_mobile_session_state` | yes | active, needs_check, logged_out, recovery_needed |
| `desktop_login_method` | yes | QR từ Primary Mobile Session là mặc định cho máy tính/API/agent |
| `desktop_session_status` | yes | active, expired, logged_out, qr_needed |
| `last_qr_login_at` | no | Lần quét QR đăng nhập máy tính/API gần nhất |
| `password_secret_ref` | no | Ref secret manager nếu account có password; không lưu raw password |
| `account_role` | yes | guardian_owner, human_deputy, group_host, engagement_bot, moderation_bot, unified_private_care_bot, invite, discovery, partner_bd |
| `role_readiness_state` | yes | planned, sim_ready, registered, profile_applied, trust_warming, role_ready, active, watch, paused, retired |
| `supported_entry_tracks` | no | Track account credible để đại diện |
| `account_profile_id` | no | Account Profile Blueprint |
| `account_profile_version` | no | Version profile đang áp dụng |
| `health_state` | yes | healthy, watch, limited, at_risk, recovery_needed, retired |
| `approved_role_scope` | no | Role/scope được phép dùng |
| `active_group_ids` | no | Nhóm account đang giữ role |
| `last_login_at` | no | Audit session |
| `last_health_check_at` | no | Audit health |
| `risk_notes` | no | Lỗi/negative/report/session/role conflict |
| `created_at`, `updated_at` | yes | Audit |

Rule:

- Queue/agent chỉ được dùng account khi `role_readiness_state in [role_ready, active]` và `health_state` không xấu.
- Account phải có `primary_mobile_session_state=active`; desktop/API/agent session chỉ là session phụ.
- Khi `desktop_session_status in [logged_out, qr_needed]`, pause queue của account, quét QR từ đúng `primary_mobile_device_ref`, verify role/group access rồi mới resume.
- Guardian Owner Account không được gán outbound/bot role.
- Invite Account không được làm host/sale/owner chính.
- Unified Private Care Bot không dùng để test invite lạnh.

### SIM Ownership Record

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `sim_id` | yes | ID SIM |
| `phone_number_ref` | yes | Ref số điện thoại |
| `registered_owner` | yes | Người/team sở hữu |
| `purchase_source` | no | Nguồn mua nếu cần audit |
| `purchase_date` | no | Ngày mua |
| `top_up_state` | yes | not_needed, needs_top_up, topped_up, unknown |
| `last_top_up_at` | no | Lần nạp gần nhất |
| `inactive_risk_at` | no | Ngày cần kiểm tra để tránh mất số |
| `recovery_owner` | yes | Người chịu trách nhiệm recovery |
| `security_notes_ref` | no | Ref ghi chú bảo mật, không raw secret |
| `created_at`, `updated_at` | yes | Audit |

### Account Profile Blueprint

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `account_profile_id` | yes | ID blueprint |
| `account_profile_version` | yes | Version profile |
| `target_role` | yes | Role profile phục vụ |
| `entry_tracks_supported` | no | Entry Tracks profile credible |
| `display_name_direction` | yes | Hướng đặt tên |
| `avatar_direction` | yes | Hướng ảnh đại diện |
| `bio_line` | no | Bio ngắn |
| `tone_of_voice` | yes | Tone vận hành |
| `trust_cues` | no | Dấu hiệu tăng trust |
| `avoid_cues` | yes | Điều tránh |
| `profile_quality_score` | no | 0-100 |
| `approval_status` | yes | draft, reviewed, approved, rejected, retired |
| `approved_by`, `approved_at` | no | Audit duyệt |
| `created_at`, `updated_at` | yes | Audit |

Rule: account profile version mới không tự apply lên account active. Cần audit profile drift trước khi dùng cho batch.

## 4. Target Group Blueprint Record

Source of truth cho việc tạo thêm nhóm, setup nhóm, gen identity, chuẩn bị invite và care.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `blueprint_id` | yes | ID ổn định |
| `blueprint_version` | yes | Version blueprint |
| `status` | yes | `draft`, `reviewed`, `setup_ready`, `invite_ready`, `care_ready`, `paused` |
| `approval_policy` | yes | `auto_check`, `llm_as_judge`, `human_review` |
| `approved_expansion_boundary` | no | Clone/region/segment được phép mở rộng |
| `research_pack_id` | yes | Ref Target Customer Research Pack hoặc human override reason |
| `entry_track` | yes | DEAL, HEALTHY, FAMILY, BUSY, MEMBERSHIP, PAIN, BUSINESS, B2B2C, POINT_OF_EXPERIENCE, BRAND_ALLIANCE, COMMUNITY |
| `byt_growth_loop` | yes | product_trial, membership, referral, open_point, build_team, brand_alliance |
| `brand_concept_ref` | no | Ref brand alignment hoặc human override nếu lệch concept chuẩn |
| `entry_promise` | yes | Lý do đúng người muốn vào nhóm |
| `target_segment` | yes | Tệp khách chính |
| `group_name` | yes | Tên nhóm đề xuất |
| `group_identity_pack_id` | no | Ref tới identity pack/asset |
| `group_mode` | yes | `closed_broadcast`, `interactive_community`, `private_partner` |
| `settings_profile_id` | yes | Profile setting kỳ vọng |
| `role_roster_id` | no | Roster role cần có |
| `rules_summary` | yes | Nội quy lõi |
| `welcome_message_id` | no | Ref message/welcome đã duyệt |
| `invite_readiness` | yes | Boolean hoặc state |
| `care_readiness` | yes | Boolean hoặc state |
| `content_pillars` | yes | 3-5 pillar |
| `primary_cta` | yes | Hành động mong muốn đầu tiên |
| `risk_notes` | no | Claim, spam, sai tệp |
| `created_at`, `updated_at` | yes | Audit |

Không lưu trong blueprint:

- member list thật;
- batch invite thật;
- content performance;
- trạng thái setup của một group cụ thể.

Các dữ liệu đó thuộc group instance hoặc snapshot.

## 5. Real Owned Group Record

Record cho một nhóm Zalo thật đã hoặc sẽ được tạo từ blueprint.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `owned_group_id` | yes | ID nội bộ `grp_...` |
| `zalo_group_id` | no | Group ID thật nếu đã tạo |
| `blueprint_id` | yes | Blueprint gốc |
| `blueprint_version` | yes | Version dùng lúc tạo |
| `group_name_current` | yes | Tên hiện tại trên Zalo |
| `setup_state` | yes | `not_created`, `created`, `identity_applied`, `members_seeded`, `roles_assigned`, `settings_applied`, `welcome_sent`, `verified`, `ready_for_invite`, `paused_or_error` |
| `applied_profile_version` | no | Settings profile đã áp dụng |
| `guardian_owner_account_id` | no | Owner/trưởng nhóm mong muốn hoặc hiện tại |
| `role_roster_status` | no | `ok`, `missing`, `wrong_permission`, `unknown` |
| `settings_status` | no | `ok`, `drift`, `unknown`, `error` |
| `invite_status` | no | `not_ready`, `ready`, `running`, `paused` |
| `care_status` | no | `not_ready`, `ready`, `running`, `gap` |
| `last_verified_at` | no | Lần audit gần nhất |
| `created_at`, `updated_at` | yes | Audit |

Rule: `owned_group_id` tồn tại trước khi có `zalo_group_id` để agent có thể lập plan/setup queue trước khi tạo nhóm thật.

## 6. Event Activation Record

Event Activation Record lưu một mini event/workshop/pop-up/leader meetup có mục tiêu kéo người về nhóm, tạo trust và
chuyển sang sale/CTV/partner follow-up. Nó là execution record của `Program And Campaign Library`, không thay thế
program rule.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `event_id` | yes | ID ổn định `event_...` |
| `program_id` | yes | Program/Campaign đang chạy |
| `research_pack_id` | yes | Tệp khách event đang đánh |
| `event_type` | yes | office_tasting, healthy_workshop, community_booth, leader_meetup, ctv_orientation, partner_demo |
| `event_name` | yes | Tên dễ đọc |
| `host_or_partner_ref` | no | Leader/đối tác/nhân sự host |
| `target_group_id` | yes | Nhóm Zalo đích |
| `tracked_qr_or_link` | yes | QR/link có tracking theo event/source |
| `offer_refs` | no | Quà/giá/chương trình dùng tại event |
| `sale_kit_refs` | no | Kit được phép dùng sau event |
| `check_in_method` | yes | QR, form, bot message, manual import |
| `consent_rule` | yes | Điều kiện được follow-up riêng |
| `attendee_count` | no | Số người tham dự |
| `group_join_count` | no | Số người join group từ event |
| `gift_claim_count` | no | Số người nhận quà/menu/checklist |
| `order_intent_count` | no | Số người hỏi mua/báo giá |
| `buyer_count` | no | Số người mua |
| `ctv_or_partner_signal_count` | no | Số tín hiệu CTV/leader/POS |
| `post_event_follow_up_status` | yes | not_started, running, done, paused |
| `owner` | yes | Người phụ trách event |
| `created_at`, `updated_at` | yes | Audit |

Rule:

- Attendee không tự động trở thành Approved Invite Audience nếu không có opt-in, QR scan, bot message, purchase intent
  hoặc interaction hợp lệ khác.
- Event offer, quà, giá, commission và claim phải lấy từ Business Inventory.
- Follow-up sau event phải cập nhật Customer Care Profile, Care Interaction Log và Sale Kit Usage Log nếu có gửi kit.
- Event dùng cho leader/partner phải tạo partner task hoặc leader state update riêng, không chỉ đếm đơn tại chỗ.

## 7. Leader/POS Development Plan

Leader/POS Development Plan là record phát triển một partner/leader/POS cụ thể từ candidate thành active node. Nó link
Partner And Leader Library với profile readiness, group model, activation, sale kit và metrics.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `development_plan_id` | yes | ID ổn định `ldev_...` |
| `partner_id` | yes | Partner/leader/POS trong Partner And Leader Library |
| `customer_id` | no | Link Customer Care Profile nếu có |
| `partner_type` | yes | membership_connector, office_connector, community_connector, seller_connector, pos_connector, point_of_experience_host, brand_advocate, brand_alliance_partner, strategic_partner |
| `current_level` | yes | L0-L6 leader hoặc P0-P5 POS |
| `target_level_next_30d` | yes | Level muốn đạt trong 30 ngày tới |
| `research_pack_id` | yes | Tệp khách/segment đang đánh |
| `target_group_blueprint_id` | no | Nhóm hoặc group model sẽ dùng |
| `profile_type` | yes | healthy_team_host, family_care_host, seller_ctv_profile, pos_shop_profile, community_partner_profile |
| `profile_readiness_score` | no | 0-100 |
| `group_model` | yes | brand_owned_leader_hosted, co_managed_group, leader_owned_supported, pos_qr_group, campaign_event_group |
| `group_or_event_refs` | no | Group/Event liên quan |
| `qr_or_referral_code` | no | Tracking code |
| `content_kit_ref` | no | Bộ content đã cấp |
| `sale_kit_refs` | no | Sale/partner/leader kit được dùng |
| `offer_policy_refs` | yes | Offer/commission/policy refs |
| `first_activation_action` | yes | gift, tasting, demo, orientation, workshop, group launch |
| `support_owner` | yes | Người chăm partner/leader |
| `next_review_at` | yes | Lịch review |
| `scale_or_pause_rule` | yes | Điều kiện scale/pause |
| `status` | yes | draft, active, watch, paused, graduated |
| `created_at`, `updated_at` | yes | Audit |

Rule:

- Không có `offer_policy_refs` thì không được hứa hoa hồng, giá riêng hoặc quyền lợi partner.
- Không có `profile_type` và `profile_readiness_score` thì chưa cấp quyền host group hoặc chạy invite rộng.
- Group model phải ghi rõ owner/role roster trước khi setup nhóm cho leader/POS.
- POS/leader plan phải có scale/pause rule; không giữ active chỉ vì quan hệ quen.

## 8. Approved Invite Audience

Không invite từ raw member list. Tệp invite phải đi qua discovery, scoring, dedupe, opt-out, source context và approval.

### Audience Header

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `audience_id` | yes | ID tệp đã duyệt |
| `campaign_id` | yes | Campaign hoặc use case |
| `source_group_or_channel` | yes | Nguồn chính |
| `source_candidate_ids` | no | Ref Group Candidate nếu có |
| `target_blueprint_id` | yes | Blueprint nhóm đích |
| `target_group_id` | no | Nhóm thật nếu đã chọn |
| `entry_track` | yes | Track dùng để viết lời mời |
| `segment_filter` | yes | Rule lọc member |
| `approval_status` | yes | `draft`, `reviewed`, `approved`, `paused`, `rejected` |
| `approved_by` | no | Human/LLM-as-judge/operator |
| `risk_notes` | no | Rủi ro nguồn/tệp |
| `created_at`, `updated_at` | yes | Audit |

### Audience Member

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `audience_member_id` | yes | ID dòng audience |
| `audience_id` | yes | Thuộc audience nào |
| `zalo_uid` | yes | UID nếu có |
| `display_name` | no | Tên hiển thị |
| `source_group_id` | no | Nhóm nguồn |
| `source_evidence` | no | Vì sao được chọn: hỏi giá, tương tác, admin, CTV signal... |
| `entry_track_guess` | yes | Track hiện tại |
| `fit_score` | no | Điểm phù hợp |
| `risk_score` | no | Điểm rủi ro |
| `duplicate_status` | yes | `new`, `already_in_target`, `already_invited`, `unknown` |
| `opt_out_state` | yes | `allowed`, `opted_out`, `unknown` |
| `invite_eligibility` | yes | `eligible`, `needs_review`, `blocked` |
| `notes` | no | Lý do chọn/loại |

Rule: Audience Member không phải Customer Care Profile. Profile chỉ được tạo/cập nhật khi có interaction, join, reply,
gift, handoff, order, CTV/partner signal hoặc dữ liệu hợp lệ khác.

## 9. Invite Batch

Batch là execution record của một Invite Conversion Pack.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `batch_id` | yes | ID batch |
| `audience_id` | yes | Tệp đã duyệt |
| `target_group_id` | yes | Nhóm đích |
| `sender_account_id` | yes | Invite account |
| `sender_profile_version` | yes | Version persona/profile |
| `message_template_id` | yes | Template lời mời |
| `image_asset_id` | no | Ảnh kèm |
| `status` | yes | `planned`, `queued`, `running`, `done`, `paused`, `failed` |
| `planned_count` | yes | Dự kiến |
| `sent_count` | no | Đã gửi |
| `joined_count` | no | Đã vào |
| `negative_reply_count` | no | Phản hồi xấu |
| `opt_out_count` | no | Opt-out |
| `retained_7d_count` | no | Còn sau 7 ngày |
| `buyer_count`, `ctv_signup_count` | no | Conversion |
| `created_at`, `updated_at` | yes | Audit |

## 10. Group Operating Snapshot

Snapshot dùng để quyết định keep/fix/pause/scale/split. Đây không phải blueprint và không phải setup log.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `snapshot_id` | yes | ID snapshot |
| `owned_group_id` | yes | Nhóm thật |
| `zalo_group_id` | no | Group ID thật |
| `snapshot_type` | yes | `daily_run`, `two_week_review`, `incident_review`, `pre_scale_audit` |
| `report_period_start`, `report_period_end` | yes | Kỳ đo |
| `member_count` | yes | Tổng member |
| `new_members`, `left_members` | no | Tăng/giảm |
| `segment_fit` | no | `high`, `medium`, `low`, `unknown` |
| `setup_state` | yes | Setup state hiện tại |
| `health_status` | yes | `healthy`, `watch`, `needs_intervention`, `paused`, `scale_ready` |
| `settings_drift` | yes | `none`, `minor`, `major`, `unknown` |
| `role_coverage` | yes | `ok`, `missing`, `wrong_permission`, `unknown` |
| `engagement_summary` | no | Tóm tắt theo mode nhóm |
| `conversion_summary` | no | Sales/CTV/partner/referral |
| `care_status` | no | Nhịp care và content gap |
| `moderation_incidents` | no | Incident trong kỳ |
| `group_specific_metrics` | no | Flex metrics theo blueprint |
| `recommendation` | yes | `keep`, `fix`, `pause`, `scale`, `split` |
| `created_by`, `created_at` | yes | Audit |

## 11. Customer Care Profile

Profile là cấp cá nhân toàn hệ, không nằm riêng trong từng group.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `customer_id` | yes | ID nội bộ |
| `zalo_uid` | no | UID nếu có |
| `identity` | yes | Customer Identity Record |
| `source_first_seen` | no | Source đầu tiên |
| `shared_group_ids` | no | Nhóm chung/nhóm đã vào |
| `primary_entry_track` | yes | Track chính hiện tại |
| `secondary_entry_tracks` | no | Track phụ |
| `entry_track_states` | no | Customer Track State theo từng Entry Track |
| `lifecycle_stage` | yes | `lead`, `joined`, `onboarding`, `engaged`, `qualified`, `sale_kit_sent`, `follow_up_due`, `order_intent`, `buyer`, `repeat`, `ctv_interest`, `ctv_active`, `referral`, `partner_interest`, `partner`, `support`, `lost`, `opt_out` |
| `customer_operating_level` | no | `L0_unknown`, `L1_cold_member`, `L2_warm_engaged`, `L3_qualified_intent`, `L4_converted_customer`, `L5_multiplier`, `LX_risk_or_support` |
| `customer_operating_score` | no | Điểm nội bộ để ưu tiên chăm/sale/CTV/partner |
| `care_priority` | no | `low`, `normal`, `high`, `urgent` |
| `purchase_state` | no | no_purchase, quote_active, first_order_intent, first_buyer, repeat_buyer, high_value_buyer, dormant_buyer, churn_risk |
| `purchase_summary` | no | Số lần mua, lần mua gần nhất, tổng giá trị nếu được phép lưu |
| `commercial_role_states` | no | CTV/referral/partner/POS state |
| `follow_up_state` | no | none, scheduled, due, waiting_reply, completed, paused, stopped |
| `support_state` | no | none, question, open_case, pending_human, resolved, follow_up_after_support, escalated |
| `intent_tags` | no | buying, ctv_interest, pain_weight, support... |
| `risk_tags` | no | health_sensitive, complaint, opt_out... |
| `gift_history` | no | Quà/care state |
| `care_asset_history` | no | Asset đã gửi/xem/click |
| `sale_kit_history` | no | Kit/version đã gửi và outcome |
| `quote_history` | no | Báo giá đã gửi, state và outcome |
| `sales_ctv_cskh_history` | no | Task/result liên quan |
| `memory_summary` | no | Tóm tắt bền vững |
| `next_best_action` | no | Hành động tiếp |
| `consent_state` | yes | `unknown`, `allowed`, `limited`, `opted_out` |
| `created_at`, `updated_at` | yes | Audit |

### Customer Operating State Fields

Customer Operating State là tập field bên trong Customer Care Profile, không phải profile riêng.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `entry_track_states[]` | no | Mỗi item gồm entry_track, track_status, score, source, last_signal, confidence, next_action |
| `purchase_state` | no | Trạng thái mua hàng hiện tại |
| `quote_state_ref` | no | Quote Follow-Up Record đang active nếu có |
| `follow_up_state` | no | Trạng thái follow-up tổng quát |
| `support_state` | no | Trạng thái CSKH/support |
| `ctv_state` | no | none, interested, qualified, onboarding, activated, active, paused, rejected |
| `referral_state` | no | none, candidate, invited, active_referrer, leader, paused |
| `partner_state` | no | none, candidate, interested, qualified, negotiating, trial_point, active_point, paused, rejected |
| `risk_state` | no | none, complaint, opt_out, sensitive_health, public_escalation |
| `customer_operating_level` | no | Level ưu tiên vận hành nội bộ |
| `level_reason` | no | Vì sao level hiện tại được gán |
| `level_confidence` | no | 0-1 |
| `level_updated_at` | no | Lần tính level gần nhất |

Rule:

- Customer Operating Level không phải membership/loyalty.
- Nếu `support_state` là open/escalated hoặc `risk_state` active, set `care_priority = urgent` và pause sales follow-up.
- Mọi thay đổi level/state phải có nguồn từ interaction, order, quote, support, CTV/referral/partner signal hoặc human note.
- Một người có thể có purchase_state tốt nhưng ctv_state none, hoặc support_state open; không ghi đè các trục này bằng một status chung.

### Customer Identity Record

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `display_name` | no | Tên hiển thị |
| `preferred_name` | no | Tên nên gọi |
| `gender` | no | `male`, `female`, `unknown` |
| `gender_source` | no | `self_declared`, `profile`, `operator_confirmed`, `inferred`, `unknown` |
| `gender_confidence` | no | 0-1 |
| `avatar_or_profile_ref` | no | Tham chiếu avatar/profile |
| `contact_handles` | no | Phone/Zalo/khác nếu được phép |
| `last_verified_at` | no | Lần xác minh |

Rule: giới tính/cách xưng hô chỉ dùng chắc khi source và confidence đủ tốt.

## 12. Customer Memory Item

Không lưu raw chat dump làm memory. Memory phải có provenance.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `memory_id` | yes | ID memory |
| `customer_id` | yes | Thuộc profile nào |
| `memory_type` | yes | `identity`, `preference`, `need`, `objection`, `purchase`, `gift`, `ctv`, `support`, `risk` |
| `content` | yes | Nội dung nhớ ngắn |
| `source_interaction_id` | yes | Log nguồn |
| `confidence` | yes | 0-1 |
| `sensitivity` | yes | `public`, `normal`, `private`, `sensitive` |
| `expires_or_review_at` | no | Hạn review |
| `usable_in_reply` | yes | Bot có được dùng trực tiếp không |
| `created_at`, `updated_at` | yes | Audit |

## 13. Care Interaction Log

Append-only log cho group care, private bot, gift, asset, handoff, opt-out.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `interaction_id` | yes | ID log |
| `timestamp` | yes | Thời điểm |
| `customer_id` | no | Nếu map được profile |
| `zalo_uid` | no | Nếu chưa có profile |
| `owned_group_id` | no | Group liên quan |
| `account_or_agent_id` | yes | Bot/người/account xử lý |
| `interaction_type` | yes | `group_post`, `private_message`, `gift_sent`, `quote_sent`, `quote_follow_up`, `reply`, `click`, `claim`, `handoff`, `mode_transition`, `opt_out` |
| `private_bot_mode_before` | no | Mode trước |
| `private_bot_mode_after` | no | Mode sau |
| `asset_id` | no | Asset/quà |
| `state_before`, `state_after` | no | State thay đổi |
| `intent_detected` | no | Intent |
| `confidence` | no | Confidence detection |
| `reply_signal_id` | no | Link sang Reply Signal Analysis nếu có |
| `next_action` | no | Hành động tiếp |
| `raw_ref` | no | Ref tới message/log nếu có quyền lưu |

Rule: mọi mode transition, gift state, handoff, opt-out phải có log.

## 14. Reply Signal Analysis

Reply Signal Analysis là inference từ nội dung tin nhắn hoặc một cửa sổ hội thoại ngắn. Nó giúp bot hiểu cách khách phản
hồi, nhưng không được coi là chẩn đoán tâm lý hoặc sự thật tuyệt đối.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `reply_signal_id` | yes | ID phân tích |
| `interaction_id` | yes | Link tới Care Interaction Log |
| `customer_id` | no | Customer Care Profile nếu map được |
| `zalo_uid` | no | UID nếu chưa map profile |
| `message_window_ref` | no | Ref tới message/window nếu được phép lưu |
| `message_summary` | yes | Tóm tắt ngắn, không cần raw chat dài |
| `evidence_excerpt` | no | Trích đoạn rất ngắn chứng minh signal |
| `intent_label` | yes | order, price_check, ctv_interest, support, objection, casual, opt_out... |
| `sentiment_label` | yes | positive, neutral, hesitant, negative, angry, unknown |
| `emotion_cues` | no | curious, excited, worried, skeptical, confused, frustrated... |
| `tone_signal` | no | warm, direct, guarded, rushed, polite, annoyed, joking... |
| `objection_type` | no | price, trust, timing, product_fit, shipping, effort, income_risk... |
| `urgency_level` | no | low, medium, high |
| `purchase_readiness` | no | cold, warm, hot, buyer_ready, not_now |
| `trust_state` | no | trusting, cautious, skeptical, unknown |
| `risk_signal` | no | complaint, opt_out, sensitive_health, scam_concern, public_escalation... |
| `recommended_private_bot_mode` | no | onboarding_care, nurture, sales, cskh, ctv_partner, opt_out |
| `recommended_response_style` | no | short_answer, ask_one_question, reassure_with_proof, route_human, stop_follow_up... |
| `analysis_confidence` | yes | 0-1 |
| `needs_human_review` | yes | Boolean |
| `created_at`, `updated_at` | yes | Audit |

Rule:

- Lưu signal kèm confidence và evidence, không lưu cảm xúc như facts lâu dài nếu không cần.
- Nếu `analysis_confidence < 0.7`, bot chỉ được dùng để hỏi thêm hoặc route nhẹ, không dùng để chốt mạnh.
- `angry`, `complaint`, `opt_out`, `sensitive_health`, hoặc `public_escalation` phải ưu tiên CSKH/human review.
- Chỉ đưa signal vào Customer Memory khi nó ổn định, hữu ích, có nguồn rõ và không quá nhạy cảm.

## 15. Sale Kit Pack

Sale Kit Pack là record versioned cho một bộ chuyển đổi đã duyệt. Nó dùng Care Asset IDs thay vì tạo kho asset song song.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `sale_kit_id` | yes | ID ổn định |
| `sale_kit_version` | yes | Version kit |
| `status` | yes | `draft`, `reviewed`, `approved_for_small_test`, `approved_for_automation`, `paused`, `retired` |
| `entry_track` | yes | DEAL, HEALTHY, FAMILY, BUSY, MEMBERSHIP, PAIN, BUSINESS, B2B2C, POINT_OF_EXPERIENCE, BRAND_ALLIANCE, COMMUNITY |
| `lifecycle_stage` | yes | joined, onboarding, engaged, qualified, buyer, repeat, ctv_interest, partner_interest... |
| `target_persona` | yes | Ai nhận kit |
| `use_case` | yes | `buyer_trial`, `membership_opening`, `pain_solution`, `repeat_purchase`, `referral`, `ambassador_referral`, `ctv_starter`, `ctv_activation`, `partner_starter`, `point_of_experience`, `brand_alliance`, `community_leader`, `recovery_care` |
| `trigger_signals` | yes | hỏi giá, click offer, xin menu, hỏi CTV, hỏi chính sách điểm bán... |
| `promise` | yes | Lợi ích chính của kit |
| `care_asset_ids` | yes | Asset trong Care Asset Library: offer, proof, FAQ, objection, image, caption... |
| `price_or_policy_ref` | no | Ref bảng giá/chính sách approved |
| `cta` | yes | Next action chính |
| `follow_up_sequence_id` | no | Sequence gắn với kit |
| `guardrail_notes` | yes | Claim, income, discount, consent boundary |
| `quality_score` | no | Sale Kit Conversion Quality Score |
| `approval_status` | yes | `not_reviewed`, `needs_human`, `approved`, `rejected` |
| `approved_by`, `approved_at` | no | Audit duyệt |
| `created_at`, `updated_at` | yes | Audit |

Rule:

- Sale Kit Pack không được active nếu thiếu `entry_track`, `lifecycle_stage`, `trigger_signals`, `guardrail_notes`, hoặc
  asset IDs.
- Giá, chính sách, hoa hồng, ảnh feedback và health/income claims phải là asset/policy đã duyệt.
- Kit version mới không tự thay thế version đã gửi trong usage log.

## 16. Sale Kit Follow-Up Sequence

Sequence là state-based, không phải lịch spam cố định.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `follow_up_sequence_id` | yes | ID sequence |
| `sale_kit_id` | yes | Kit áp dụng |
| `sale_kit_version` | yes | Version áp dụng |
| `max_touch_count` | yes | Số touch tối đa nếu không có phản hồi |
| `steps` | yes | Danh sách step: delay, trigger, bot mode, template, asset, next state |
| `stop_conditions` | yes | opt-out, complaint, support case, order done, no response threshold... |
| `human_gate_conditions` | yes | payment, refund, unusual discount, sensitive health, partner terms... |
| `created_at`, `updated_at` | yes | Audit |

Rule: mỗi follow-up step phải update Customer Care Profile, Care Interaction Log và Sale Kit Usage Log.

## 17. Sale Kit Usage Log

Usage log dùng để biết kit nào thật sự tạo reply, intent, đơn, CTV hoặc partner lead.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `sale_kit_usage_id` | yes | ID usage |
| `sale_kit_id` | yes | Kit đã dùng |
| `sale_kit_version` | yes | Version đã dùng |
| `customer_id` | no | Customer Care Profile nếu map được |
| `zalo_uid` | no | UID nếu chưa có profile |
| `owned_group_id` | no | Group phát sinh context |
| `invite_batch_id` | no | Batch/campaign nếu có |
| `entry_track_at_send` | yes | Primary Entry Track lúc gửi |
| `lifecycle_stage_at_send` | yes | Stage lúc gửi |
| `trigger_signal` | yes | Vì sao gửi kit |
| `sent_by_account_or_agent_id` | yes | Bot/human/account gửi |
| `private_bot_mode` | no | onboarding_care, nurture, sales, cskh, ctv_partner |
| `assets_sent` | no | Asset IDs đã gửi trong lần này |
| `state_before`, `state_after` | no | State thay đổi |
| `outcome` | no | delivered, clicked, replied, qualified, order_intent, buyer, ctv_signup, partner_lead, lost, opt_out |
| `next_action` | no | Follow-up hoặc task tiếp theo |
| `care_interaction_id` | no | Link sang Care Interaction Log |
| `created_at`, `updated_at` | yes | Audit |

Rule:

- Không gửi lại cùng `sale_kit_id + sale_kit_version` cho cùng customer nếu chưa có trigger mới.
- Nếu outcome là complaint/support, pause sales sequence và chuyển private bot mode sang `cskh`.
- Nếu outcome là order intent, tạo draft order hoặc Sales Handoff Task, không để usage log là nơi xử lý tiền.

## 18. Quote Follow-Up Record

Quote Follow-Up Record lưu trạng thái sau khi đã báo giá/combo/chính sách approved. Nó không thay thế Sales Handoff Task;
nó giúp bot biết đã báo giá gì, follow-up đến đâu và khi nào phải dừng.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `quote_follow_up_id` | yes | ID record |
| `customer_id` | no | Customer Care Profile nếu map được |
| `zalo_uid` | no | UID nếu chưa map profile |
| `owned_group_id` | no | Group phát sinh quote |
| `source_interaction_id` | yes | Care Interaction Log tạo quote |
| `sale_kit_usage_id` | no | Link kit nếu quote sinh từ sale kit |
| `approved_offer_or_policy_ref` | yes | Bảng giá/combo/chính sách đã duyệt |
| `quote_message_ref` | no | Ref tin báo giá nếu được lưu |
| `quote_sent_at` | yes | Thời điểm báo giá |
| `quote_state` | yes | `quote_sent`, `delivered_no_reply`, `seen_no_reply`, `no_signal_no_reply`, `clicked_no_reply`, `price_objection`, `trust_objection`, `product_fit_objection`, `not_now`, `order_intent`, `closed_won`, `closed_lost`, `support_pause`, `opt_out` |
| `read_signal_source` | no | API/tool/manual/unknown |
| `quote_touch_count` | yes | Số follow-up đã gửi sau quote |
| `last_touch_at` | no | Lần follow-up gần nhất |
| `next_follow_up_at` | no | Lịch follow-up tiếp theo nếu còn |
| `reply_signal_id` | no | Reply Signal Analysis mới nhất |
| `next_action` | no | Hành động tiếp |
| `stop_reason` | no | opt_out, complaint, max_touch, closed, support_pause... |
| `sales_handoff_task_id` | no | Task nếu có order intent/human xử lý |
| `created_at`, `updated_at` | yes | Audit |

Rule:

- Không dùng `seen_no_reply` nếu không có read signal đáng tin; dùng `no_signal_no_reply` hoặc `delivered_no_reply`.
- Mặc định tối đa 2 quote follow-up nếu không có trigger mới.
- `price_objection` không cho phép auto-discount; chỉ dùng offer/chính sách approved.
- `support_pause`, `complaint`, `angry`, hoặc `opt_out` dừng quote follow-up và chuyển CSKH/human nếu cần.

## 19. Content Memory

Content Memory là lịch sử nội dung đã dùng và kết quả, không phải lịch đăng tương lai.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `content_memory_id` | yes | ID |
| `owned_group_id` | yes | Nhóm |
| `blueprint_id` | yes | Blueprint |
| `content_arc_id` | no | Arc hiện tại |
| `campaign_id` | no | Campaign overlay nếu có |
| `posted_at` | no | Đã post khi nào |
| `topic` | yes | Chủ đề |
| `hook` | yes | Hook chính |
| `format` | yes | caption_image, poll, checklist, video, boost_post... |
| `cta_type` | yes | comment, inbox, vote, claim, order, ctv_signup... |
| `asset_ids` | no | Ảnh/video/link |
| `offer_or_claim_notes` | no | Offer/claim đã dùng |
| `quality_score` | no | Content Quality Gate score |
| `safety_status` | yes | `approved`, `needs_review`, `rejected` |
| `performance_summary` | no | seen/reaction/comment/inbox/click/order |
| `reuse_after` | no | Ngày sớm nhất được reuse angle |
| `duplicate_hash` | no | Hash chống lặp |
| `created_at`, `updated_at` | yes | Audit |

Rule chống lặp:

- Không repeat cùng `topic + hook + CTA` quá gần.
- Post thắng có thể reuse nhưng phải đổi angle/format hoặc chờ `reuse_after`.
- Health/income claim phải qua safety status trước khi queue.

## 20. Moderation Task

Moderation Task là record kiểm soát nhóm mở. Nó không đồng nghĩa với action đã execute.

| Field | Required | Ý nghĩa |
| --- | --- | --- |
| `moderation_task_id` | yes | ID task |
| `owned_group_id` | yes | Nhóm |
| `zalo_group_id` | no | Group ID thật |
| `message_ref` | no | Ref message nếu có |
| `member_ref` | no | Member liên quan |
| `safety_signal` | yes | spam_link, external_selling, health_claim_risk, complaint_public... |
| `ladder_level` | yes | `L0`-`L6` |
| `recommended_action` | yes | log, redirect, private_warning, delete_message, temporary_lock, remove_member, block_member |
| `approval_required` | yes | Boolean |
| `approval_status` | yes | `not_required`, `pending`, `approved`, `rejected` |
| `assigned_to` | no | Human deputy/operator |
| `queue_action_id` | no | Ref Phase 1 action nếu có |
| `status` | yes | `open`, `in_review`, `resolved`, `dismissed`, `escalated` |
| `resolution_notes` | no | Kết quả |
| `created_at`, `updated_at`, `resolved_at` | yes/no | Audit |

Rule:

- `L0-L1` có thể auto-log/nhắc nếu template đã duyệt.
- `L2-L3` thường cần task và human duyệt trừ spam rõ.
- `L4-L6` cần human deputy hoặc policy đã duyệt.

## 21. Implementation Mapping Hiện Tại

| Logical record | Existing surface | Gap |
| --- | --- | --- |
| Zalo Operating Library Registry | Chưa thấy persisted registry riêng | Cần index Account/Group/Customer/Data để lookup recovery, owner, role, context và provenance |
| Business Inventory Registry | Docs/exports rời | Chưa có Product/SKU, Offer/Pricing, Policy/Guardrail, Program/Campaign, Partner/Leader, Asset/Rights, Fulfillment index |
| Zalo Account Record / Profile Blueprint | `Phase1AccountRole`, `update_profile` surface | Chưa có full SIM/recovery/profile/health/readiness inventory |
| Group Library / Real Owned Group Record | Group APIs và group candidate/link store | Chưa có inventory nhóm sở hữu đầy đủ: owner, deputy, bot, settings, snapshot |
| Customer Library | Conversation/memory surface | Chưa có customer-level index đầy đủ cho shared groups, consent, operating state, next action |
| Data Library | Docs/exports/store rời | Chưa có index chung cho source/audience/batch/event/leader-dev/asset/sale kit/quote/report |
| Group Candidate DB | `StoredGroupCandidate` | Có basic fields, chưa đủ source quality/use-case/care sample |
| Event Activation Record | Chưa thấy persisted record riêng | Có thể MVP bằng CSV/JSON/event report, sau đó nối vào Customer/Profile/Sale Kit attribution |
| Leader/POS Development Plan | Chưa thấy persisted record riêng | Có thể MVP bằng CSV/JSON/partner report, sau đó nối Partner Library, profile readiness, group setup và sale attribution |
| Group Member scan | `StoredGroupMember` | Có UID/name/gender/tags/stage, chưa tách Approved Invite Audience |
| Action Queue | `StoredActionQueueItem` | Có queue/action/status/approval, chưa có setup/moderation action types |
| Agent Job | `StoredAgentJob` | Có job lifecycle, đủ cho discovery/scoring/content/queue/audit |
| Conversation Event | `StoredConversationEvent` | Có event log cơ bản, chưa đủ Care Interaction Log/mode transition |
| Bot user memory | `StoredBotUserMemory` | Có memory đơn giản, chưa có source/confidence/sensitivity/expiry |
| Zalo account role | `Phase1AccountRole` | Hiện tách `group_care`, `inbox_sale`, `cskh`; cần mapping sang Unified Private Care Bot mode |
| Sale Kit Pack / Usage Log | Chưa thấy persisted record riêng | Có thể MVP bằng JSON/CSV/docs, sau đó đưa vào store khi private bot scale |
| Reply Signal Analysis | Chưa thấy persisted record riêng | Có thể tính khi reply đến và lưu minimal signal vào Care Interaction Log/Profile |
| Quote Follow-Up Record | Chưa thấy persisted record riêng | Có thể lưu MVP cùng Care Interaction Log/Sales Handoff Task trước khi tách bảng |

Không nên code automation scale trước khi quyết định:

1. Record nào sẽ được persisted trong `server/src/store.ts`.
2. Record nào chỉ là report/export CSV giai đoạn đầu.
3. Action nào cần Phase 1 queue trước khi agent được phép chạy.

## 22. MVP Storage Strategy

P1 không cần DB phức tạp. Có thể đi theo 3 lớp:

| Lớp | Cách lưu MVP | Khi nào nâng cấp |
| --- | --- | --- |
| Strategy records | Markdown/CSV/JSON trong docs hoặc outputs | Khi cần UI/dashboard hoặc nhiều agent cùng ghi |
| Operating records | Phase 1 JSON store hoặc CSV export | Khi cần query/cohort/automation ổn định |
| Sensitive customer memory | Store có access control, không để trong prompt/docs | Trước khi private bot scale |

Khuyến nghị thứ tự implement:

1. `Zalo Operating Library Registry` MVP với Account/Group/Customer/Data/Business Inventory index.
2. `Business Inventory Registry` tối thiểu: Product/SKU, Policy/Guardrail, Offer/Pricing cho sản phẩm/set đang bán thật.
3. `Zalo Account Record` + `Account Profile Blueprint` + `Recovery Lookup Card` tối thiểu cho account đang vận hành.
4. `Target Group Blueprint Library` + `Real Owned Group Record`.
5. `Approved Invite Audience` + `Invite Batch`.
6. `Event Activation Record` cho mini event kéo nhóm + sale attribution.
7. `Leader/POS Development Plan` cho leader/điểm bán/profile/group support.
8. `Customer Care Profile` + `Care Interaction Log`.
9. `Reply Signal Analysis` tối thiểu cho reply private/group quan trọng.
10. `Quote Follow-Up Record` tối thiểu sau báo giá.
11. `Sale Kit Pack` + `Sale Kit Usage Log` cho 4 kit lõi.
12. `Content Memory`.
13. `Moderation Task`.
14. Mở rộng action queue cho setup/moderation/event/leader follow-up.
