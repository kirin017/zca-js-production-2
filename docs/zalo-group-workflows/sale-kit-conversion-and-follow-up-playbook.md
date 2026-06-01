# Sale Kit Conversion And Follow-Up Playbook

Sale kit là lớp chuyển đổi nằm giữa care và chốt sale. Nó không phải một folder ảnh/caption rời, cũng không phải một
script bán hàng cứng. Sale kit là bộ asset đã duyệt để bot, CTV, sale hoặc partner dùng đúng thời điểm trong funnel.

Mục tiêu:

- Tăng tỷ lệ từ member quan tâm thành người mua, CTV, referral hoặc điểm bán.
- Tăng tỷ lệ mở thẻ membership, đại sứ lan tỏa, trạm chạm và liên minh thương hiệu đúng concept BYT.
- Giữ bot follow-up có ngữ cảnh, không hỏi lại từ đầu.
- Chuẩn hóa bằng chứng, FAQ, objection handling, CTA và guardrail.
- Đo được kit nào tạo reply, intent, đơn, CTV mới hoặc partner lead.

## 1. Boundary

| Sale kit là | Sale kit không phải |
| --- | --- |
| Bộ asset chuyển đổi đã duyệt theo Entry Track, lifecycle stage và use case | Một đống ảnh/caption gửi đại trà |
| Cầu nối từ care asset sang order/CTV/partner action | Tin nhắn kéo nhóm lạnh |
| Input cho Unified Private Care Bot, human sale, CTV hoặc partner | Thay thế Customer Care Profile |
| Có version, approval, usage log và follow-up state | Prompt chat tạm thời |
| Có guardrail về health/income claim, giá, chính sách | Script hứa hẹn quá đà |

Rule: sale kit chỉ được gửi khi có tín hiệu phù hợp: member xin tài liệu, hỏi giá, click offer, nhận quà rồi phản hồi,
hỏi CTV/điểm bán, hoặc đã nằm trong campaign activation. Không dùng sale kit để spam người vừa vào nhóm mà chưa có intent.

## 2. Funnel Placement

Sale kit nối vào funnel như sau:

```text
Approved Invite Audience
-> Invite Conversion Pack
-> join group
-> Silent Group Onboarding / Private Onboarding Drip
-> One-to-One Value Gift
-> intent signal
-> Sale Kit Eligibility Gate
-> Sale Kit Pack
-> Sale Kit Follow-Up Sequence
-> draft order / CTV task / partner task / CSKH task
-> conversion / nurture / opt-out
```

Event path:

```text
Mini Event Activation
-> RSVP / check-in / QR opt-in
-> target Zalo group
-> event recap / value gift
-> Sale Kit Eligibility Gate
-> buyer kit / CTV kit / leader kit / partner kit
-> quote / order / partner task / nurture
```

Rule: người tham dự event không nhận sale kit chỉ vì có mặt. Cần có opt-in, QR scan, bot message, hỏi giá, nhận quà,
đăng ký tư vấn hoặc tín hiệu phù hợp khác. Event tạo trust và context, nhưng follow-up vẫn phải đi qua gate.

### Customer Funnel States

| State | Ý nghĩa | Bot action mặc định | Không làm |
| --- | --- | --- | --- |
| `joined` | Vừa vào nhóm | Ghi source, Entry Track, group joined | Gửi kit bán hàng ngay |
| `onboarding` | Đang nhận welcome/quà | Gửi một value gift phù hợp | Đẩy nhiều tài liệu cùng lúc |
| `engaged` | Có click/reply/xem asset | Hỏi nhẹ nhu cầu hoặc chọn Next Best Care Asset | Ép đặt hàng |
| `qualified` | Có intent rõ: giá, combo, CTV, điểm bán, pain | Chạy Sale Kit Eligibility Gate | Gửi kit sai track |
| `sale_kit_sent` | Đã gửi kit | Ghi Sale Kit Usage Log, chờ phản hồi | Gửi lại kit giống hệt |
| `follow_up_due` | Đến nhịp follow-up | Gửi bước tiếp theo theo sequence | Follow-up nếu opt-out/complaint |
| `order_intent` | Muốn đặt hàng | Tạo draft order hoặc Sales Handoff Task | Bot tự xác nhận thanh toán |
| `buyer` | Đã mua | Chăm sử dụng, xin feedback, đề xuất repeat | Upsell quá sớm |
| `repeat` | Mua lại | Gợi ý subscription/combo tuần | Quên lịch sử mua |
| `ctv_interest` | Có ý định bán/giới thiệu | Gửi CTV Starter Kit | Hứa thu nhập quá đà |
| `ctv_active` | Đã bắt đầu bán | Gửi Deal Activation Kit, theo dõi đơn đầu | Bỏ mặc sau khi nhận kit |
| `partner_interest` | Chủ shop/spa/gym/admin cộng đồng | Gửi Partner Starter Kit, tạo partner task | Chốt điều khoản lớn tự động |
| `support` | Hỏi đơn/khiếu nại/bảo quản | Chuyển CSKH mode trước, không bán | Upsell trong khiếu nại |
| `lost` | Không phản hồi sau ngưỡng | Dừng hoặc giảm tần suất | Đuổi theo liên tục |
| `opt_out` | Không muốn nhận tiếp | Dừng chăm riêng, lưu trạng thái | Gửi thêm offer |

## 3. Sale Kit Types

| Sale Kit Pack | Dùng cho ai | Mục tiêu | Asset lõi |
| --- | --- | --- | --- |
| `buyer_trial_kit` | DEAL, HEALTHY, FAMILY, BUSY, PAIN có intent mua | Chốt set thử/combo nhỏ | Offer card, ảnh sản phẩm, FAQ, giá, CTA đặt thử |
| `pain_solution_kit` | Người có pain như giảm cân, nhẹ bụng, sau sinh, mất ngủ | Chốt tư vấn/set phù hợp mà không claim quá đà | Checklist, menu mẫu, proof nhẹ, FAQ an toàn |
| `repeat_purchase_kit` | Người đã mua/đã dùng thử | Tăng mua lại, combo tuần, subscription | Routine dùng, lịch đặt lại, feedback, combo tuần |
| `membership_opening_kit` | Khách dùng sữa hạt/set sáng thường xuyên hoặc đã trial tốt | Mở thẻ Giọt Lành/Ban Mai/Bình Minh/Mặt Trời | Card quyền lợi thẻ, giá/quyền lợi approved, FAQ định mức, lịch nhận |
| `referral_kit` | Khách hài lòng, hay tag bạn | Kéo referral tự nhiên | Mã giới thiệu, quà nhỏ, mẫu tin giới thiệu mềm |
| `ambassador_referral_kit` | Khách thích BYT, có uy tín nhỏ hoặc hay chia sẻ | Nâng từ khách hài lòng thành đại sứ lan tỏa | Vai trò đại sứ, quyền lợi/referral, UGC consent, mẫu chia sẻ |
| `ctv_starter_kit` | Người muốn kiếm thêm, mẹ bỉm, sale tự do | Đăng ký CTV thử | Chính sách, sản phẩm dễ bán, FAQ, case đơn đầu |
| `ctv_activation_kit` | CTV đã sẵn sàng bán | Tạo đơn đầu tiên | Deal hôm nay, ảnh/caption, objection cards, order flow |
| `partner_starter_kit` | Chủ shop, spa, gym, admin chung cư, điểm bán | Tạo partner lead | Mô hình hợp tác, margin, trưng bày, điều kiện nhập thử |
| `community_leader_kit` | Admin/leader cộng đồng | Mở trạm gom/referral cộng đồng | Lịch gom, quyền lợi leader, mã theo dõi, rules minh bạch |
| `point_of_experience_kit` | Shop/spa/gym/cafe/văn phòng muốn làm trạm chạm | Đặt QR/POSM/sample và ghi nhận nguồn | Quy chế điểm, QR/mã điểm, staff script, bàn giao vật phẩm, đối soát |
| `brand_alliance_kit` | Chủ thương hiệu/chủ cộng đồng có sản phẩm/tệp khách thật | Mở quan hệ liên minh bán chéo có kiểm soát | Quy chế liên minh, rule đăng deal, data rights, partner responsibility |
| `event_recap_kit` | Người tham dự mini event/workshop/pop-up | Chuyển event trust thành group care + sale signal | Recap, ảnh/menu/checklist, QR nhóm, offer đã duyệt, CTA nhẹ |
| `recovery_care_kit` | Khách có vấn đề nhẹ đã được xử lý | Phục hồi trust, xin feedback sau hỗ trợ | CSKH recap, hướng dẫn dùng/bảo quản, voucher xin lỗi nếu approved |

`recovery_care_kit` không được dùng để bán trong lúc khách đang bức xúc. Chỉ dùng sau khi case đã được giải quyết hoặc
human xác nhận phù hợp.

## 4. Sale Kit Anatomy

Mỗi Sale Kit Pack phải có tối thiểu:

| Component | Mục đích | Ghi chú |
| --- | --- | --- |
| `entry_track` | Kit phục vụ động cơ nào | DEAL, HEALTHY, PAIN, BUSINESS, B2B2C... |
| `target_persona` | Ai nhận kit | Mẹ bỉm, người bận, CTV mới, chủ shop... |
| `trigger_signal` | Vì sao gửi kit lúc này | hỏi giá, xin menu, click quà, hỏi CTV... |
| `promise` | Lợi ích cụ thể, đáng tin | Không brand-first với khách lạnh |
| `offer_card` | Gói/sản phẩm/chính sách chính | Giá/chính sách phải là bản approved |
| `proof_card` | Tăng trust | Ảnh thật, feedback có consent, số liệu nội bộ an toàn |
| `faq_cards` | Trả lời thắc mắc phổ biến | Cách dùng, bảo quản, ship, đổi trả, hoa hồng |
| `objection_cards` | Xử lý phản đối | Đắt, sợ không dùng được, sợ ôm hàng, sợ bị lừa |
| `cta` | Hành động kế tiếp | đặt thử, nhận tư vấn, đăng ký CTV, lấy deal hôm nay |
| `follow_up_sequence` | Nhịp chăm tiếp | Dựa vào state, không spam theo lịch cứng |
| `guardrail_notes` | Điều không được nói | Health/income/guarantee/discount boundary |
| `metrics` | Đo hiệu quả kit | reply, order intent, close, CTV signup, opt-out |

## 5. Sale Kit Eligibility Gate

Trước khi gửi kit, bot/operator phải kiểm tra:

| Gate | Câu hỏi |
| --- | --- |
| Permission | Có quyền hoặc ngữ cảnh để nhắn riêng không? |
| Entry Track | Kit có đúng động cơ hiện tại không? |
| Lifecycle Stage | Người này đang joined, engaged, qualified, buyer, CTV hay support? |
| Trigger Signal | Có tín hiệu đủ mạnh để gửi kit chưa? |
| Consent / Opt-out | Có bị limited hoặc opted-out không? |
| Risk | Có health claim, income claim, complaint hoặc sensitive info không? |
| Kit Version | Kit đang approved và chưa hết hạn chưa? |
| Frequency | Người này vừa nhận kit/asset tương tự chưa? |
| Sender Fit | Unified Private Care Bot, human sale, CTV manager hay partner account nên gửi? |

Kết quả gate:

| Result | Action |
| --- | --- |
| `send_now` | Gửi kit hoặc asset đầu tiên trong kit |
| `send_care_first` | Gửi care asset nhẹ trước, chưa bán |
| `ask_qualifying_question` | Hỏi 1 câu để chọn đúng kit |
| `human_review` | Cần người duyệt vì claim/risk/partner/complaint |
| `do_not_send` | Dừng, ghi lý do |

## 6. Follow-Up Sequence

Follow-up của sale kit phải dựa trên trạng thái, không chỉ dựa vào ngày.

| Trigger sau khi gửi kit | Next action | Delay gợi ý | Stop nếu |
| --- | --- | --- | --- |
| Không phản hồi | Nhắc nhẹ bằng một lợi ích cụ thể khác | 12-24h | opt-out, report, complaint |
| Có xem/click nhưng không reply | Hỏi 1 câu chọn nhánh | 6-24h | user im lặng sau 2 lần |
| Reply hỏi thêm | Chuyển mode `sales`, `ctv_partner` hoặc `cskh` | ngay | human gate nếu nhạy cảm |
| Hỏi giá/ship/combo | Báo giá theo policy approved, tạo `Quote Follow-Up Record` | ngay | thanh toán cần human/policy |
| Hỏi CTV/hoa hồng | Gửi CTV Starter Kit hoặc tạo CTV task | ngay | hỏi claim thu nhập quá mức |
| Đặt hàng xong | Chuyển buyer onboarding/repeat care | sau giao hàng | case CSKH chưa xử lý |
| Nhận kit CTV nhưng chưa bán | Gửi Deal Activation Kit | 24-48h | không còn quan tâm |
| Partner muốn chính sách | Tạo partner task, gửi Partner Starter Kit | ngay | điều khoản lớn cần human |

Giới hạn mặc định:

- Tối đa 3 touch follow-up cho một kit nếu không có phản hồi.
- Không gửi 2 sale kit khác nhau trong cùng một ngày cho cùng một người.
- Không gửi lại cùng `sale_kit_id + version` nếu chưa có trigger mới.
- Sau khi đã báo giá, chuyển sang `Quote Follow-Up`, không tiếp tục gửi sale kit như lead mới.
- Nếu người dùng hỏi hỗ trợ/khiếu nại, chuyển `cskh` trước và pause sale follow-up.
- Mọi follow-up phải ghi `Care Interaction Log` và cập nhật `Customer Care Profile.next_best_action`.

## 7. Entry Track Mapping

| Entry Track | Trigger tốt | Kit nên dùng | Follow-up tốt |
| --- | --- | --- | --- |
| DEAL | Hỏi giá, combo, ship, gom đơn | `buyer_trial_kit` | Nhắc deadline gom, combo nhỏ, ảnh feedback |
| HEALTHY | Xin menu, hỏi dùng thế nào, quan tâm sữa hạt | `buyer_trial_kit` hoặc `pain_solution_kit` nhẹ | Hỏi mục tiêu, gợi ý set bắt đầu |
| FAMILY | Hỏi set cho nhà, bữa sáng, trẻ em/người lớn | `buyer_trial_kit` | Gợi ý combo gia đình, lịch dùng tuần |
| BUSY | Hỏi nhanh/gọn/tiện | `buyer_trial_kit` | Nhấn tiện, tiết kiệm thời gian, đặt theo lịch |
| MEMBERSHIP | Hỏi thẻ, quyền lợi, dùng hằng ngày, giá thành viên | `membership_opening_kit` | Gợi ý thẻ phù hợp sau trial, nhắc quyền lợi rõ |
| PAIN | Nói giảm cân, nhẹ bụng, sau sinh, mất ngủ | `pain_solution_kit` | Hỏi tình trạng nhẹ, không chẩn đoán |
| BUSINESS | Hỏi kiếm thêm, CTV, hoa hồng | `ctv_starter_kit` | Mời làm thử 7 ngày, gửi deal dễ bán |
| B2B2C | Chủ shop/spa/gym/admin hỏi hợp tác | `partner_starter_kit` | Tạo partner task, đề xuất gói nhập thử |
| COMMUNITY | Khách cũ hài lòng, hay feedback/tag bạn | `referral_kit` hoặc `ambassador_referral_kit` | Mời chia sẻ/mã giới thiệu, không ép bán |
| POINT_OF_EXPERIENCE | Hỏi đặt QR, sample, điểm nhận/gom | `point_of_experience_kit` | Tạo task điểm, kiểm chính sách/đối soát |
| BRAND_ALLIANCE | Hỏi đăng deal, bán chéo, hợp tác cộng đồng | `brand_alliance_kit` | Tạo partner review task, không auto-chốt điều khoản |

## 8. Unified Private Care Bot Behavior

Trước mỗi reply, bot nhận `Private Bot Context Pack` và chọn mode:

| Mode | Sale kit behavior |
| --- | --- |
| `onboarding_care` | Chỉ hỏi nhu cầu hoặc gửi value gift, chưa gửi kit trừ khi user chủ động xin |
| `nurture` | Có thể gửi kit nhẹ nếu user đã click/reply và gate pass |
| `sales` | Dùng buyer kit, báo giá theo bảng approved, tạo draft order/task |
| `cskh` | Không upsell; chỉ dùng recovery kit sau khi vấn đề đã xử lý |
| `ctv_partner` | Dùng CTV/partner kit, phân loại năng lực và tạo task |
| `opt_out` | Không gửi kit |

Bot được tự động:

- gửi kit đã approved và đúng gate;
- trả FAQ/chính sách đã duyệt;
- hỏi 1 câu qualify;
- tạo draft order, CTV task, partner task hoặc Sales Handoff Task;
- cập nhật `Customer Care Profile`, `Customer Memory Item`, `Care Interaction Log`.

Bot không được tự động:

- xác nhận thanh toán/hoàn tiền;
- cam kết kết quả sức khỏe;
- hứa thu nhập cụ thể;
- chốt chiết khấu ngoài khung;
- chốt điều khoản partner lớn;
- dùng ảnh/feedback riêng tư khi chưa có consent.

## 9. Sale Kit Conversion Quality Score

Chỉ kit đạt `approved` mới được queue cho bot.

| Metric | Điểm |
| --- | ---: |
| Entry Track fit | 15 |
| Trigger/lifecycle fit | 10 |
| Offer clarity | 15 |
| Proof/trust quality | 10 |
| FAQ/objection coverage | 10 |
| CTA clarity | 10 |
| Follow-up sequence quality | 10 |
| Brand voice fit | 10 |
| Safety/claim compliance | 10 |

Threshold:

| Score | Trạng thái |
| ---: | --- |
| 90-100 | Approved for automation |
| 80-89 | Approved for small test |
| 70-79 | Human review required |
| <70 | Reject/rewrite |

Hard fail:

- Health claim như chữa bệnh, cam kết giảm cân tuyệt đối, thay thế tư vấn y tế.
- Income claim như thu nhập khủng, chắc chắn có tiền, không làm vẫn có tiền.
- Giá/chính sách không khớp bản approved.
- Feedback/ảnh cá nhân không có consent.
- CTA gây áp lực hoặc gây sợ hãi.

## 10. Metrics

| Metric | Công thức | Dùng để |
| --- | --- | --- |
| `kit_delivery_rate` | delivered / sent | Kiểm tra gửi được không |
| `kit_reply_rate` | replies / delivered | Kit có kích hoạt hội thoại không |
| `kit_click_or_claim_rate` | clicks_or_claims / delivered | Asset có hấp dẫn không |
| `qualified_intent_rate` | qualified_intents / delivered | Đúng tệp không |
| `kit_to_order_intent_rate` | order_intents / delivered | Buyer kit có hiệu quả không |
| `kit_to_buyer_rate` | buyers / delivered | Chuyển đổi đơn |
| `kit_to_ctv_signup_rate` | ctv_signups / delivered | CTV kit có kéo đăng ký không |
| `kit_to_partner_lead_rate` | partner_leads / delivered | Partner kit có tạo lead không |
| `follow_up_reply_rate` | replies_after_follow_up / follow_ups | Nhịp follow-up có tốt không |
| `negative_or_opt_out_rate` | negative_or_opt_out / delivered | Cảnh báo spam/lệch tệp |
| `time_to_conversion` | conversion_at - kit_sent_at | Độ dài funnel |
| `positive_reply_signal_rate` | positive_or_warm_reply_signals / replies | Kit có tạo cảm xúc/tone tốt không |
| `objection_signal_rate` | objection_signals / replies | Kit đang vướng phản đối nào |
| `support_or_complaint_signal_rate` | support_or_complaint_signals / replies | Có đang bán sai lúc hoặc gây khó chịu không |
| `event_to_kit_rate` | sale_kit_sent_after_event / event_opt_ins | Event có tạo tín hiệu đủ để gửi kit không |
| `event_to_order_rate` | buyers_after_event / event_opt_ins | Event có chuyển đổi thành đơn không |

Nếu `negative_or_opt_out_rate` tăng, dừng kit trước khi scale. Nếu reply cao nhưng order thấp, xem lại offer/FAQ/giá.
Nếu click cao nhưng reply thấp, CTA hoặc next step chưa đủ rõ.

Reply metrics phải lấy từ `Reply Signal Analysis`, có confidence và evidence. Không dùng một câu trả lời mơ hồ để kết luận
chắc chắn rằng khách đang vui, giận, sợ hoặc sẵn sàng mua.

## 11. Prompt: Generate Sale Kit Pack

```text
Bạn là Sale Kit Strategist cho hệ Zalo Community OS của Bếp Yêu Thương.

Input:
- Entry Track:
- Lifecycle Stage:
- Target Persona:
- Group / Campaign:
- Trigger Signal:
- Product / Offer / Policy approved:
- Brand guardrails:
- Customer objections known:
- Available assets:
- Risk notes:

Nhiệm vụ:
Tạo một Sale Kit Pack có thể dùng bởi Unified Private Care Bot hoặc human sale để tăng chuyển đổi mà không spam.

Output bắt buộc:
1. sale_kit_name
2. use_case
3. target_persona
4. trigger_signal
5. promise
6. offer_card copy
7. proof_card copy
8. FAQ cards
9. objection cards
10. CTA chính
11. follow_up_sequence 3 bước tối đa
12. stop_conditions
13. human_review_conditions
14. metrics cần đo
15. safety/claim notes

Rules:
- Không cam kết chữa bệnh, giảm cân chắc chắn, thu nhập chắc chắn.
- Không gửi nhiều asset cùng lúc.
- Luôn chọn next step cụ thể: đặt thử, nhận tư vấn, lấy deal, đăng ký CTV, đặt lịch partner.
- Nếu thiếu dữ liệu về giá/chính sách, đánh dấu human_review_required.
```

## 12. Prompt: Judge Sale Kit

```text
Bạn là Sale Kit Quality Gate.

Hãy chấm Sale Kit Pack theo thang 100:
- Entry Track fit: 15
- Trigger/lifecycle fit: 10
- Offer clarity: 15
- Proof/trust: 10
- FAQ/objection coverage: 10
- CTA clarity: 10
- Follow-up sequence: 10
- Brand voice: 10
- Safety/claim compliance: 10

Output:
- score
- status: approved_for_automation / approved_for_small_test / human_review_required / rejected
- top_issues
- rewrite_actions
- hard_fail_flags

Reject nếu có health claim, income claim, giá/chính sách chưa approved, dùng feedback riêng tư không consent, hoặc CTA gây áp lực.
```

## 13. MVP Implementation Order

1. Tạo `Sale Kit Pack` records cho 7 kit lõi: buyer trial, membership opening, pain solution, referral/ambassador, CTV starter, partner starter, point/alliance.
2. Gắn mỗi kit với Entry Track, lifecycle stage, trigger signal, asset IDs và follow-up sequence.
3. Cho Unified Private Care Bot chỉ dùng kit `approved_for_small_test` trở lên.
4. Ghi `Sale Kit Usage Log` mỗi lần gửi kit hoặc follow-up.
5. Update `Customer Care Profile.lifecycle_stage`, `intent_tags`, `care_asset_history`, `next_best_action`.
6. Review hằng tuần theo reply/order/CTV/partner/opt-out, rồi mới scale.

P1 không cần tự động tạo mọi kit. Ưu tiên các kit khớp vòng lặp BYT nhất: trial, membership, referral/ambassador,
CTV/leader, điểm/trạm chạm và liên minh. Chạy nhỏ, đo kỹ, sau đó mới tách thêm theo ngách như sau sinh, văn phòng, spa,
gym, chung cư hoặc khách premium.
