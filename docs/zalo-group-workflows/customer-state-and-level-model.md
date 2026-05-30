# Customer State And Level Model

Customer state không được chỉ là một nhãn đơn như `buyer` hoặc `CTV`. Một người có thể đồng thời:

- vào từ track healthy;
- đã mua 2 lần;
- đang có quote follow-up chưa trả lời;
- có tín hiệu referral tốt;
- hỏi CTV nhưng chưa active;
- vừa có support case cần xử lý.

Vì vậy hệ thống cần lưu trạng thái khách hàng theo nhiều trục, rồi mới tính `Customer Operating Level` để ưu tiên chăm
sóc, sale, CTV, referral hoặc partner.

## 1. Boundary

| Đúng | Không đúng |
| --- | --- |
| Lưu trạng thái đa chiều theo người | Ép khách vào một lifecycle stage duy nhất |
| Cập nhật sau mỗi interaction, mua hàng, quote, support, CTV/referral/partner signal | Chỉ cập nhật khi chốt đơn |
| Tính level để ưu tiên next action | Dùng level như chương trình hội viên/membership |
| Cho phép một người có nhiều Entry Track và nhiều role path | Ghi đè track cũ khi họ thể hiện nhu cầu mới |
| Có confidence, source, updated_at | Gán nhãn vĩnh viễn không nguồn |

`Customer Operating Level` là level vận hành nội bộ, không phải hạng thành viên public. Membership/loyalty sau này phải
dùng model riêng.

## 2. State Axes

| Axis | Câu hỏi trả lời | Ví dụ |
| --- | --- | --- |
| `identity_state` | Có biết chắc người này là ai không? | zalo_uid, tên gọi, giới tính confidence |
| `entry_track_state` | Họ đang vào vì động cơ nào? | DEAL, HEALTHY, PAIN, BUSINESS, B2B2C |
| `purchase_state` | Họ đã mua chưa, mua mấy lần, đang ở đâu sau mua? | no_purchase, first_buyer, repeat_buyer |
| `quote_state` | Sau báo giá đang thế nào? | seen_no_reply, price_objection, order_intent |
| `care_follow_up_state` | Bot/người cần chăm tiếp ra sao? | follow_up_due, waiting, paused, completed |
| `support_state` | Có vấn đề CSKH không? | none, open, pending_human, resolved |
| `ctv_state` | Họ có thể/đang làm CTV không? | none, interested, onboarding, active |
| `referral_state` | Họ có giới thiệu người khác không? | none, candidate, active, leader |
| `partner_state` | Họ có thể là điểm bán/leader/trạm gom không? | none, candidate, negotiating, active |
| `risk_state` | Có rủi ro cần giảm nhịp không? | opt_out, complaint, sensitive_health |
| `next_best_action` | Việc tiếp theo hợp lý nhất là gì? | ask_one_question, quote_follow_up, cskh_handoff |

## 3. Customer Operating Level

Level là kết quả tổng hợp để ưu tiên vận hành. Nó không thay thế các axis phía trên.

| Level | Ý nghĩa | Dấu hiệu thường gặp | Next action |
| --- | --- | --- | --- |
| `L0_unknown` | Chưa đủ dữ liệu | mới scan/join, chưa tương tác | Chỉ onboarding/silent care |
| `L1_cold_member` | Có mặt nhưng chưa ấm | đã join, chưa reply/click rõ | Care asset nhẹ, không bán mạnh |
| `L2_warm_engaged` | Có tương tác/quan tâm | click, reply, xin menu, hỏi nhẹ | Hỏi 1 câu qualify, Next Best Care Asset |
| `L3_qualified_intent` | Có intent rõ | hỏi giá, pain rõ, hỏi CTV, hỏi chính sách | Sale kit/quote/CTV/partner task |
| `L4_converted_customer` | Đã chuyển đổi | buyer, repeat, CTV onboarding, partner lead | Chăm sử dụng, repeat, activate role |
| `L5_multiplier` | Có khả năng nhân doanh thu/cộng đồng | repeat + referral, CTV active, leader, điểm bán | Referral/CTV/partner growth, ưu tiên human |
| `LX_risk_or_support` | Override vì rủi ro/support | complaint, opt-out, angry, sensitive health | Dừng sale, CSKH/human review |

Rule:

- `LX_risk_or_support` là override tạm thời, không phải level giá trị. Khi support resolved thì tính lại level.
- Không tăng level chỉ vì khách được invite vào nhiều nhóm.
- Không đưa khách lên CTV/partner level nếu chỉ hỏi một câu mơ hồ, confidence thấp.
- Level phải có `level_reason`, `source_interaction_id`, `confidence`, `updated_at`.

## 4. Entry Track State

Mỗi người có thể có nhiều Entry Track. Profile cần có `primary_entry_track` và danh sách `entry_track_states`.

| Field | Ý nghĩa |
| --- | --- |
| `entry_track` | DEAL, HEALTHY, PAIN, FAMILY, BUSY, BUSINESS, B2B2C, COMMUNITY |
| `track_status` | unknown, observed, engaged, qualified, converted, inactive |
| `track_score` | 0-100 theo tín hiệu |
| `source_group_id` | Nhóm/source tạo signal |
| `last_signal` | click, reply, purchase, quote, CTV question... |
| `last_signal_at` | Thời điểm signal |
| `confidence` | 0-1 |
| `next_action` | Care/sale action theo track |

Ví dụ: một người có `HEALTHY: converted`, `BUSINESS: observed`, `COMMUNITY: engaged`. Bot vẫn chăm chính theo HEALTHY
nhưng có thể gợi mở referral/CTV sau khi khách hài lòng.

## 5. Purchase State

| State | Ý nghĩa | Next action |
| --- | --- | --- |
| `no_purchase` | Chưa mua | Nurture, qualify, quote nếu có intent |
| `quote_active` | Đang có báo giá/follow-up | Quote Follow-Up |
| `first_order_intent` | Có ý định đặt lần đầu | Draft order/Sales Handoff Task |
| `first_buyer` | Đã mua lần đầu | Hướng dẫn dùng, check-in, xin feedback |
| `repeat_buyer` | Mua lại | Combo tuần/subscription/referral nhẹ |
| `high_value_buyer` | Mua nhiều/đều | Ưu tiên care, referral/CTV/partner fit |
| `dormant_buyer` | Đã lâu chưa mua | Win-back nhẹ, không spam |
| `churn_risk` | Có dấu hiệu rời/bực/không hài lòng | CSKH, hỏi nguyên nhân, giảm sale pressure |

Purchase state cập nhật từ order/draft order/confirmed purchase/refund/support result. Không dùng tin nhắn mơ hồ để đánh
dấu `buyer`.

## 6. Role Path States

### CTV State

| State | Ý nghĩa |
| --- | --- |
| `none` | Chưa có signal |
| `interested` | Hỏi CTV/hoa hồng/cách bán |
| `qualified` | Phù hợp cơ bản, hiểu chính sách |
| `onboarding` | Đã nhận CTV starter kit/training |
| `activated` | Có đơn đầu hoặc hành động bán đầu tiên |
| `active` | Bán đều/có hoạt động |
| `paused` | Dừng/tạm nghỉ |
| `rejected` | Không phù hợp hoặc từ chối |

### Referral State

| State | Ý nghĩa |
| --- | --- |
| `none` | Chưa có signal |
| `candidate` | Hài lòng, hay tag/rủ bạn, feedback tốt |
| `invited` | Đã nhận referral kit/mã giới thiệu |
| `active_referrer` | Có giới thiệu hợp lệ |
| `leader` | Có thể kéo cộng đồng/nhóm riêng |
| `paused` | Dừng hoặc không muốn giới thiệu |

### Partner / Point-Of-Sale State

| State | Ý nghĩa |
| --- | --- |
| `none` | Chưa có signal |
| `candidate` | Chủ shop/spa/gym/admin/leader phù hợp |
| `interested` | Hỏi chính sách hoặc mô hình |
| `qualified` | Có tệp khách/địa điểm/khả năng vận hành |
| `negotiating` | Đang trao đổi điều kiện |
| `trial_point` | Nhập thử/ký gửi/trạm gom thử |
| `active_point` | Điểm bán/trạm gom đang hoạt động |
| `paused` | Dừng/tạm nghỉ |
| `rejected` | Không phù hợp/rủi ro |

## 7. Follow-Up And Support States

### Follow-Up State

| State | Ý nghĩa |
| --- | --- |
| `none` | Không có follow-up cần làm |
| `scheduled` | Có follow-up đã đặt lịch |
| `due` | Đến hạn |
| `waiting_reply` | Đang chờ khách |
| `completed` | Đã xử lý |
| `paused` | Tạm dừng vì support/risk |
| `stopped` | Dừng vì opt-out/max touch/lost |

### Support State

| State | Ý nghĩa |
| --- | --- |
| `none` | Không có case |
| `question` | Hỏi cách dùng/bảo quản/ship |
| `open_case` | Có vấn đề cần xử lý |
| `pending_human` | Cần người xử lý |
| `resolved` | Đã xử lý |
| `follow_up_after_support` | Cần hỏi lại sau xử lý |
| `escalated` | Khiếu nại căng/rủi ro public |

Support state ưu tiên hơn sale state. Khi `support_state` không phải `none/resolved`, bot không được upsell.

## 8. State Update Events

| Event | Update |
| --- | --- |
| Join group | shared groups, entry track observed, `L1_cold_member` nếu chưa có signal |
| Click/claim/reply care asset | track engaged, Reply Signal Analysis, level có thể lên L2 |
| Hỏi giá/combo/ship | purchase_state quote_active/order_intent, quote record, level L3 |
| Báo giá | Quote Follow-Up Record, follow_up_state scheduled/waiting_reply |
| Mua lần đầu | purchase_state first_buyer, level L4, buyer onboarding |
| Mua lại | purchase_state repeat_buyer/high_value_buyer, referral candidate check |
| Feedback tốt/tag bạn | referral_state candidate/active_referrer, level có thể lên L5 |
| Hỏi CTV/hoa hồng | ctv_state interested, mode ctv_partner, level L3 |
| Có đơn CTV đầu tiên | ctv_state activated, level L4/L5 tùy chất lượng |
| Hỏi điểm bán/chính sách | partner_state interested, partner task, level L3 |
| Điểm bán hoạt động | partner_state active_point, level L5 |
| Complaint/support | support_state open/escalated, level override LX |
| Opt-out | risk_state opt_out, consent opted_out, follow-up stopped |

## 9. Level Scoring Formula

P1 có thể tính bằng rule trước, chưa cần ML.

```text
customer_operating_score =
purchase_score
+ engagement_score
+ intent_score
+ referral_score
+ ctv_score
+ partner_score
+ trust_score
- risk_penalty
- unresolved_support_penalty
```

Gợi ý điểm:

| Component | Điểm tối đa |
| --- | ---: |
| Purchase | 25 |
| Engagement | 15 |
| Intent | 15 |
| Referral | 15 |
| CTV | 15 |
| Partner/POS | 20 |
| Trust/feedback | 10 |
| Risk penalty | -30 |
| Unresolved support penalty | -40 |

Map score:

| Score | Level |
| ---: | --- |
| <20 | `L0_unknown` hoặc `L1_cold_member` tùy dữ liệu |
| 20-39 | `L1_cold_member` |
| 40-59 | `L2_warm_engaged` |
| 60-74 | `L3_qualified_intent` |
| 75-89 | `L4_converted_customer` |
| >=90 | `L5_multiplier` |

Nếu có support/complaint chưa xử lý, set `care_priority = urgent` và tạm override level hiển thị thành `LX_risk_or_support`.

## 10. Bot Rules

- Trước mỗi reply, bot đọc Customer Operating State, không chỉ đọc tin nhắn cuối.
- Nếu support/risk active, bot ưu tiên CSKH, không sale.
- Nếu purchase_state là first_buyer/repeat, bot không hỏi như khách mới.
- Nếu ctv/referral/partner state có signal, bot có thể gợi đúng path nhưng không ép mọi buyer thành seller.
- Nếu nhiều track cùng tồn tại, dùng primary track cho tone chính và secondary track cho gợi ý nhẹ.
- Mọi state update phải có source, confidence và updated_at.
- Level chỉ dùng nội bộ để ưu tiên, không nói với khách kiểu "anh/chị level thấp/cao".

## 11. MVP

P1 nên lưu tối thiểu:

```text
primary_entry_track
secondary_entry_tracks
entry_track_states
purchase_state
purchase_summary
quote_history
follow_up_state
support_state
ctv_state
referral_state
partner_state
customer_operating_level
customer_operating_score
care_priority
next_best_action
```

Chỉ cần bộ này là bot có thể tránh mất context, follow-up sau báo giá đúng hơn, chăm khách đã mua tốt hơn và nhận ra ai
có thể phát triển thành CTV/referral/điểm bán.
