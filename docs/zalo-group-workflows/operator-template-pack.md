# Operator Template Pack

Tài liệu này là bộ mẫu để người vận hành điền dữ liệu trước khi giao cho tech hoặc agent. Mục tiêu không phải viết hay,
mà là tạo đủ record để hệ thống có thể setup, invite, care, sale, report và audit.

Copy từng template ra spreadsheet, markdown, form hoặc tool nội bộ tùy giai đoạn.

## 0. Target Customer Research Pack Template

| Field | Value |
| --- | --- |
| `research_pack_id` |  |
| `research_version` |  |
| `segment_name` |  |
| `segment_tier` | S / A / B / C / D |
| `primary_entry_track` | DEAL / HEALTHY / FAMILY / BUSY / MEMBERSHIP / PAIN / BUSINESS / B2B2C / POINT_OF_EXPERIENCE / BRAND_ALLIANCE / COMMUNITY |
| `secondary_entry_tracks` |  |
| `core_need` |  |
| `pain_or_trigger` |  |
| `desired_outcome` |  |
| `current_alternative` |  |
| `buying_signals` |  |
| `objections` |  |
| `trust_bar` |  |
| `brand_role` | expert / friend / deal_source / partner / community_host |
| `byt_growth_loop` | product_trial / membership / referral / open_point / build_team / brand_alliance |
| `allowed_promises` |  |
| `avoid_claims` |  |
| `source_channels` |  |
| `recommended_groups` |  |
| `invite_angle` |  |
| `content_pillars` |  |
| `sale_kit_fit` | buyer_trial / membership_opening / pain_solution / referral_ambassador / ctv_starter / partner_starter / point_of_experience / brand_alliance |
| `segment_priority_score` |  |
| `confidence` | low / medium / high |
| `evidence_refs` |  |
| `decision` | create_group / test_campaign / research_only / reject |
| `owner` |  |
| `notes` |  |

Minimum done:

- Segment has a clear Entry Promise and not just a broad demographic label.
- Source reachability, trust bar, brand fit and avoid claims are explicit.
- Segment decision is create, test, research-only or reject.

## 1. Target Group Blueprint Template

| Field | Value |
| --- | --- |
| `blueprint_id` |  |
| `blueprint_version` |  |
| `research_pack_id` |  |
| `cluster` | DEAL / HEALTHY / MEMBERSHIP / PAIN / BUSINESS / B2B2C / POINT_OF_EXPERIENCE / BRAND_ALLIANCE / COMMUNITY |
| `entry_track` |  |
| `entry_promise` |  |
| `target_segment` |  |
| `pain_or_trigger` |  |
| `business_goal` | buyer / repeat / membership / ambassador / CTV / leader / referral / POS / point_of_experience / brand_alliance / community |
| `byt_growth_loop` | product_trial / membership / referral / open_point / build_team / brand_alliance |
| `brand_concept_ref` | [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md) hoặc override đã duyệt |
| `recommended_group_name` |  |
| `name_score` | clarity / conversion / trust / segment fit / content fit |
| `avatar_text_cue` | 1-4 từ |
| `avatar_visual_direction` |  |
| `group_description` |  |
| `rules_summary` |  |
| `welcome_or_pinned_post` |  |
| `operating_mode` | closed_broadcast / staged_unlock / interactive_community |
| `settings_profile_id` |  |
| `role_roster_id` |  |
| `care_program_id` |  |
| `invite_readiness` | not_ready / ready / blocked |
| `care_readiness` | not_ready / ready / blocked |
| `approval_policy` | auto_check / llm_as_judge / human_review |
| `readiness_state` | draft / reviewed / setup_ready / invite_ready / care_ready / paused |
| `owner` |  |
| `notes` |  |

Minimum done:

- Name, avatar, segment, entry promise and business goal are not blank.
- Operating mode and role roster are selected.
- Approval policy is clear.

## 2. Group Role Roster Template

| Role | Account / UID | Required? | Current status | Notes |
| --- | --- | --- | --- | --- |
| Guardian owner |  | Yes | missing / present / wrong_permission |  |
| Human deputy operator 1 |  | Yes | missing / present / wrong_permission |  |
| Human deputy operator 2 |  | Optional | missing / present / wrong_permission |  |
| Group engagement bot |  | Yes for active care | missing / present / wrong_permission |  |
| Community moderation bot |  | Yes for open group | missing / present / wrong_permission |  |
| Unified private care bot |  | Yes | missing / present / wrong_permission |  |
| Invite account(s) |  | Optional by campaign | missing / present / wrong_permission |  |

Minimum done:

- Guardian owner is not used for invite spam or AI bot work.
- Open groups have moderation bot and human deputy.
- Unified private care bot is identifiable in group and handoff scripts.

## 3. Account Library / Recovery Card Template

| Field | Value |
| --- | --- |
| `account_id` |  |
| `display_name` |  |
| `zalo_uid` |  |
| `phone_number_or_sim_ref` |  |
| `account_role` | guardian_owner / human_deputy / engagement_bot / private_care_bot / invite / discovery |
| `profile_blueprint_id` |  |
| `primary_mobile_device` |  |
| `recovery_owner` |  |
| `desktop_session_status` | active / logged_out / unknown |
| `qr_relogin_process` | who scans, from which phone |
| `account_health_state` | warming / active / watch / paused / locked |
| `daily_limits` | invite / message / post / inspect |
| `allowed_group_scope` |  |
| `risk_flags` |  |
| `last_health_check_at` |  |
| `notes` |  |

Minimum done:

- Can find the phone/device needed to scan QR again.
- Role and allowed action scope are explicit.
- Health state is not assumed from display name alone.

## 4. Group Candidate Template

| Field | Value |
| --- | --- |
| `candidate_id` |  |
| `source_channel` | competitor / public web / owned account graph / leader submission / mini event / offline QR / directory |
| `source_group_name` |  |
| `group_link_or_ref` |  |
| `member_count` |  |
| `topic_keywords` |  |
| `audience_notes` |  |
| `match_score` | 0-100 |
| `buying_intent` | HOT / WARM / COLD / DEAD |
| `pain_score` |  |
| `spending_power_score` |  |
| `referral_score` |  |
| `business_interest_score` |  |
| `group_quality_score` |  |
| `spam_risk` | low / medium / high |
| `final_score` |  |
| `bucket` | priority / research / large_weak_match / reject / private_tiny / spam_risk |
| `recommended_target_group` |  |
| `evidence` |  |
| `operator_decision` | inspect / sample / join / scan / skip |

Minimum done:

- Private/tiny/spam/wrong-fit candidates are not sent to invite audience.
- Large but weak-match groups are kept as research, not deleted.

## 5. Approved Invite Audience Template

| Field | Value |
| --- | --- |
| `audience_id` |  |
| `target_group_blueprint_id` |  |
| `target_group_id` |  |
| `source_candidate_id` |  |
| `campaign_id` |  |
| `member_uid` |  |
| `display_name` |  |
| `gender_if_known` |  |
| `source_group_id` |  |
| `entry_track` |  |
| `reason_included` |  |
| `reason_excluded` |  |
| `approval_status` | approved / rejected / pending |
| `opt_out_state` | none / opted_out / do_not_contact |
| `priority` | high / medium / low |
| `notes` |  |

Minimum done:

- Every approved member has target group and reason included.
- Opt-out and wrong-fit are excluded.

## 6. Warm Leader Activation Batch Template

| Field | Value |
| --- | --- |
| `leader_batch_id` |  |
| `research_pack_id` | usually `tcr_office_busy_team_202606` |
| `leader_source_ref` | Partner And Leader Library / sheet / CRM ref |
| `leader_count_planned` |  |
| `leader_subtype_mix` | office_connector / community_connector / seller_connector / pos_connector / point_of_experience_host / membership_connector / brand_advocate |
| `relationship_strength_filter` | warm / known / customer / referrer / partner |
| `activation_storyline` |  |
| `gift_or_value` | leader gift / menu team / trial set / policy pack |
| `target_group_id` |  |
| `sender_account_id` |  |
| `private_care_bot_id` |  |
| `approved_offer_refs` |  |
| `approved_policy_refs` |  |
| `message_variant_id` |  |
| `status` | draft / approved / queued / running / done / paused |
| `leader_response_count` |  |
| `accepted_gift_count` |  |
| `team_created_count` |  |
| `trial_order_count` |  |
| `repeat_or_gom_signal_count` |  |
| `opt_out_or_negative_count` |  |
| `scale_decision` | scale / revise / pause |
| `notes` |  |

Minimum done:

- Raw leader list is not pasted into docs or prompts.
- Each leader has relationship/source context before activation.
- Gift, commission, group invite and policy references are approved.
- First batch should be 20-30 leaders before scaling the 100+ list.

## 7. Mini Event Activation Plan Template

| Field | Value |
| --- | --- |
| `event_id` |  |
| `program_id` |  |
| `research_pack_id` |  |
| `event_type` | office_tasting / healthy_workshop / community_booth / leader_meetup / ctv_orientation / partner_demo |
| `event_name` |  |
| `host_or_partner_ref` |  |
| `target_segment` |  |
| `entry_track` |  |
| `event_promise` |  |
| `location_or_channel` | offline address / online room / partner location |
| `schedule` |  |
| `expected_attendees` |  |
| `target_group_id` |  |
| `tracked_qr_or_link` |  |
| `offer_refs` |  |
| `product_refs` |  |
| `policy_refs` |  |
| `sale_kit_refs` | buyer_trial / community_leader / ctv_starter / partner_starter |
| `care_bot_handoff` |  |
| `check_in_method` | QR / form / manual list / bot message |
| `consent_rule` |  |
| `event_content_assets` | slide / menu / checklist / tasting card / POSM |
| `post_event_follow_up_sequence` | recap / gift / group join / sale kit / quote / CTV task |
| `approval_status` | draft / approved / blocked |
| `owner` |  |
| `notes` |  |

Minimum done:

- Event links to a Target Customer Research Pack and a target group.
- QR/link has source tracking, not a generic group link.
- Offer, gift, policy and sale kit references are approved.
- Attendee follow-up requires opt-in, QR scan, bot message, purchase intent or another valid interaction.

## 8. Leader/POS Development Plan Template

| Field | Value |
| --- | --- |
| `development_plan_id` |  |
| `partner_id` |  |
| `customer_id` |  |
| `partner_type` | office_connector / community_connector / seller_connector / pos_connector / point_of_experience_host / membership_connector / brand_advocate / brand_alliance_partner / strategic_partner |
| `current_level` | L0-L6 for leader or P0-P5 for POS |
| `target_level_next_30d` |  |
| `research_pack_id` |  |
| `target_group_blueprint_id` |  |
| `profile_type` | healthy_team_host / family_care_host / seller_ctv_profile / pos_shop_profile / community_partner_profile |
| `profile_readiness_score` |  |
| `profile_fix_needed` |  |
| `group_model` | brand_owned_leader_hosted / co_managed_group / leader_owned_supported / pos_qr_group / campaign_event_group |
| `group_or_event_refs` |  |
| `qr_or_referral_code` |  |
| `content_kit_ref` |  |
| `sale_kit_refs` |  |
| `offer_policy_refs` |  |
| `first_activation_action` | gift / tasting / demo / orientation / workshop / group launch |
| `support_owner` |  |
| `next_review_at` |  |
| `scale_or_pause_rule` |  |
| `status` | draft / active / watch / paused / graduated |
| `notes` |  |

Minimum done:

- Partner has source/context and consent.
- Profile role is truthful and not misleading.
- Group model and ownership are explicit.
- QR/referral tracking is ready.
- Offer, commission, content and claim policy refs are approved.

## 9. Invite Conversion Pack Template

| Field | Value |
| --- | --- |
| `invite_pack_id` |  |
| `campaign_id` |  |
| `entry_track` |  |
| `target_group_id` |  |
| `sender_account_id` |  |
| `sender_persona` |  |
| `message_variant_id` |  |
| `message_text` |  |
| `image_variant_id` |  |
| `image_path_or_prompt` |  |
| `trust_bridge` |  |
| `gift_or_value` |  |
| `cta` |  |
| `opt_out_line` |  |
| `compliance_risk` | low / medium / high |
| `approval_status` | draft / approved / blocked |

Minimum done:

- Message is not just a bare link.
- Sender persona matches audience.
- No unrealistic health/income/investment claim.

## 10. Invite Batch Log Template

| Field | Value |
| --- | --- |
| `batch_id` |  |
| `date` |  |
| `campaign_id` |  |
| `source_group_id` |  |
| `target_group_id` |  |
| `sender_account_id` |  |
| `invite_pack_id` |  |
| `planned_count` |  |
| `queued_count` |  |
| `sent_count` |  |
| `joined_count` |  |
| `failed_count` |  |
| `opt_out_count` |  |
| `quota_error_count` |  |
| `status` | planned / queued / running / done / paused / failed |
| `error_notes` |  |
| `next_action` |  |

Minimum done:

- Batch has source, target, sender and invite pack.
- Failed/opt-out/quota errors are not hidden.

## 11. Group Operating Snapshot Template

| Field | Value |
| --- | --- |
| `snapshot_id` |  |
| `date` |  |
| `group_id` |  |
| `blueprint_id` |  |
| `health_status` | healthy / watch / needs_intervention / paused / scale_ready |
| `member_count` |  |
| `new_members` |  |
| `left_members` |  |
| `missing_required_members` |  |
| `settings_ok` | yes / no |
| `roles_ok` | yes / no |
| `care_status` | not_ready / ready / running / gap |
| `last_post_at` |  |
| `invite_batch_status` |  |
| `sales_handoff_count` |  |
| `buyer_count` |  |
| `ctv_signal_count` |  |
| `moderation_incidents` |  |
| `group_specific_metrics` |  |
| `risks` |  |
| `next_action` |  |

Minimum done:

- New/invite groups are reported daily or per run.
- Stable groups are reviewed every two weeks.
- Next action is explicit.

## 12. Customer Care Profile Template

| Field | Value |
| --- | --- |
| `customer_id` |  |
| `zalo_uid` |  |
| `display_name` |  |
| `preferred_name` |  |
| `gender_if_known` |  |
| `source_group_id` |  |
| `shared_group_ids` |  |
| `primary_entry_track` |  |
| `secondary_entry_tracks` |  |
| `lifecycle_stage` | new / engaged / sales_ready / ordered / paid / cskh / repeat / lost / opt_out |
| `commercial_role_state` | buyer / repeat / ctv / referral / partner / pos / none |
| `customer_operating_level` | L0 / L1 / L2 / L3 / L4 / L5 / LX |
| `care_priority` | normal / high / urgent |
| `last_interaction_at` |  |
| `gifts_or_assets_sent` |  |
| `sale_kits_sent` |  |
| `quotes_sent` |  |
| `objections` |  |
| `opt_out_state` |  |
| `next_best_action` |  |
| `memory_notes_with_source` |  |

Minimum done:

- Bot knows source, shared groups, entry track and recent interaction.
- Sensitive memory has source/confidence and is not treated as fact without evidence.

## 13. Sale Kit Pack Template

| Field | Value |
| --- | --- |
| `sale_kit_id` |  |
| `version` |  |
| `entry_track` |  |
| `lifecycle_stage` |  |
| `product_or_offer_refs` |  |
| `asset_refs` |  |
| `script_ref` |  |
| `faq_ref` |  |
| `proof_refs` |  |
| `cta` |  |
| `eligibility_rules` |  |
| `follow_up_sequence_id` |  |
| `guardrails` |  |
| `approval_status` | draft / approved / blocked |

Minimum done:

- Product, price, policy and claim come from Business Inventory.
- Follow-up limit is defined.

## 14. Quote Follow-Up Template

| Field | Value |
| --- | --- |
| `quote_id` |  |
| `customer_id` |  |
| `offer_ref` |  |
| `price_or_policy_ref` |  |
| `sent_at` |  |
| `sent_by_account_id` |  |
| `quote_state` | quote_sent / seen_no_reply / delivered_no_reply / price_objection / trust_objection / not_now / order_intent / closed_won / closed_lost / support_pause / opt_out |
| `last_customer_signal` |  |
| `follow_up_count` |  |
| `next_follow_up_at` |  |
| `max_follow_up` | default 2 |
| `stop_reason` |  |
| `next_action` |  |

Minimum done:

- Bot remembers what was quoted and when.
- No auto-discount outside approved offer.
- Stop when opt-out, complaint, angry, support pause or closed.

## 15. Content Care Program Template

| Field | Value |
| --- | --- |
| `care_program_id` |  |
| `group_id` |  |
| `blueprint_id` |  |
| `cycle_start` |  |
| `cycle_end` |  |
| `always_on_rhythm` |  |
| `campaign_overlay` |  |
| `content_pillars` |  |
| `posting_slots` |  |
| `asset_refs` |  |
| `cta_rules` |  |
| `content_memory_notes` |  |
| `quality_gate_owner` |  |
| `review_date` |  |

Minimum done:

- Content has a 4-week arc.
- Campaign overlay is separate from always-on rhythm.
- Repeated hooks/offers are tracked.

## 16. Moderation Task Template

| Field | Value |
| --- | --- |
| `moderation_task_id` |  |
| `group_id` |  |
| `message_id_or_ref` |  |
| `member_uid` |  |
| `safety_signal` | spam / scam / ad / conflict / complaint / rule_violation / other |
| `severity` | low / medium / high |
| `recommended_action` | no_action / warn / delete / restrict / remove / block / escalate |
| `requires_human_approval` | yes / no |
| `decision` |  |
| `action_queue_id` |  |
| `resolved_at` |  |
| `notes` |  |

Minimum done:

- Open community has moderation log.
- Delete/remove/block is not direct batch mutation without authorization.

## 17. Business Inventory Item Template

| Field | Value |
| --- | --- |
| `inventory_id` |  |
| `type` | product_sku / offer_pricing / policy_guardrail / program_campaign / partner_leader / asset_rights / script_faq / fulfillment |
| `name` |  |
| `version` |  |
| `approval_status` | draft / approved / expired / blocked |
| `valid_from` |  |
| `valid_until` |  |
| `owner` |  |
| `allowed_claims` |  |
| `avoid_claims` |  |
| `eligible_tracks` |  |
| `channel_scope` |  |
| `source_ref` |  |
| `notes` |  |

Minimum done:

- Bot/content/sale only use approved, active, in-scope inventory items.
