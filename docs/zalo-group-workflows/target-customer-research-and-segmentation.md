# Target Customer Research And Segmentation Playbook

Playbook này là bước nghiên cứu khách hàng mục tiêu trước khi lập nhóm Zalo. Nó trả lời:

- Ta đang muốn kéo ai?
- Họ có pain, trigger, niềm tin và rào cản gì?
- Tệp đó có đáng tạo nhóm riêng không?
- Tệp đó nên đi vào Entry Track nào: DEAL, HEALTHY, PAIN, MEMBERSHIP, BUSINESS, B2B2C, BRAND ALLIANCE hay COMMUNITY?
- Thương hiệu Bếp Yêu Thương nên xuất hiện như thế nào để vừa chuyển đổi vừa không mất trust?

Kết luận hiện tại: trong folder đã có `Customer Segment Matrix` ở
[`group-architecture-by-goal-and-customer-segment.md`](group-architecture-by-goal-and-customer-segment.md), nhưng đó là bản dùng để thiết kế nhóm. Còn file này là playbook
nghiên cứu đầu vào để tạo, kiểm chứng và cập nhật các segment đó.

## 1. Boundary

Target Customer Research thuộc **Market Intelligence Layer**, đứng trước Brand Strategy, Group Strategy và Group Setup.

```text
Target Customer Research
-> Brand Strategy
-> BYT Brand Concept Alignment
-> Group Strategy
-> Target Group Blueprint
-> Group Setup
-> Source Group Discovery
-> Approved Invite Audience
-> Invite Conversion Pack
-> Owned Group Care / Sale Kit
```

Không được bắt đầu bằng "có Excel danh sách nhóm nên tạo nhóm luôn". Excel, group source, competitor funnel và chat logs
chỉ là evidence. Quyết định tạo nhóm phải đi qua target customer logic.

## 2. Không Trùng Với Các Playbook Khác

| Khái niệm | Dùng để | Không dùng để |
| --- | --- | --- |
| `Target Customer Research` | Hiểu tệp khách, pain, trigger, objection, trust bar, conversion path | Theo dõi từng khách thật |
| `Customer Care Profile` | Nhớ trạng thái một người cụ thể sau khi đã có tương tác/nguồn hợp lệ | Định nghĩa thị trường mục tiêu |
| `Source Group Discovery` | Tìm và chấm nhóm nguồn/candidate | Quyết định tệp khách nào đáng đánh |
| `Group Architecture` | Biến segment đã chọn thành nhóm, tên, CTA, funnel | Làm nghiên cứu thị trường từ đầu |
| `Invite Conversion Pack` | Viết lời mời, ảnh, sender persona cho audience đã duyệt | Tự tạo tệp khách thô |

Rule: Target Customer Research tạo `Segment Hypothesis` và `Target Customer Research Pack`. Group Architecture dùng
pack đó để tạo `Target Group Blueprint`.

## 3. Grill Questions Bắt Buộc

Trước khi tạo hoặc mở rộng nhóm, operator/agent phải trả lời các câu hỏi sau. Cột "khuyến nghị" là default nếu chưa có
dữ liệu thật.

| Câu hỏi | Vì sao quan trọng | Khuyến nghị mặc định |
| --- | --- | --- |
| Tệp này vào nhóm vì lợi ích gì trong 3 giây đầu? | Nếu không có Entry Promise rõ, invite conversion thấp | Viết promise theo lợi ích/pain của họ, không brand-first với khách lạnh |
| Họ có pain thật hay chỉ là lifestyle tò mò? | Pain cao quyết định offer, care cadence và sale kit | Tách `urgent_pain`, `clear_need`, `lifestyle_interest` |
| Họ có tiền, quyền mua hoặc quyền giới thiệu không? | Nhóm đông nhưng không có khả năng mua/referral sẽ loãng | Chấm spending power và referral/business potential riêng |
| Họ đang ở đâu để mình tiếp cận hợp lệ? | Segment hay nhưng không có source reachable thì chưa scale | Không tạo nhóm lớn nếu chưa có reachable source hoặc partner path |
| Brand Bếp Yêu Thương có quyền nói chuyện với tệp này không? | Tránh nhảy vào pain/claim quá xa brand | Ưu tiên bữa ăn, sữa hạt, ăn lành, gia đình, tiện lợi, cộng đồng tử tế |
| Claim nào dễ gây rủi ro? | Healthy/pain dễ vướng claim y tế hoặc cam kết quá đà | Dùng lời hứa mềm: hỗ trợ thói quen, gợi ý thực đơn, trải nghiệm thử |
| Tệp này đi theo track nào sau khi vào hệ? | Một người có thể từ buyer lên CTV/referral/POS | Lưu Primary Entry Track và Secondary Entry Track |
| Tệp này cần nhóm đóng hay nhóm mở? | Metrics và moderation khác nhau | Khách lạnh/deal/CTV mới nên closed hoặc staged; community chỉ mở khi có moderation |
| Sender persona nào hợp tệp này? | Avatar/tên nick lệch tệp làm giảm join rate | Dùng near-aspirational persona, không dùng profile gây mismatch |
| Tệp này có đủ content để nuôi 4 tuần không? | Không đủ content thì kéo vào xong dễ rời nhóm | Chỉ mở nhóm khi có 3-5 content pillar và asset đầu vào |

Stop condition: nếu không trả lời được 5 câu đầu, chưa nên tạo nhóm hoặc chạy invite batch.

## 4. Research Inputs

Nên gom evidence từ nhiều nguồn, không dựa vào một nguồn duy nhất.

| Input | Tín hiệu cần lấy | Dùng cho |
| --- | --- | --- |
| Sales/inbox hiện có | Câu hỏi giá, phản đối, từ khóa mua, pain tự nói | Buying intent, objection, sale kit |
| Chat/group source đang tham gia | Chủ đề họ bàn, cách admin chăm, offer, phản hồi | Segment language, care pattern |
| Competitor funnel | Hook, CTA, quà, tên nhóm, content rhythm, pricing frame | Market expectation, trust bar |
| Facebook/TikTok/Google public footprint | Comment, bài đăng, QR/link group, keyword trend | Source universe, language mining |
| Offline/đối tác | Spa, gym, shop, chung cư, văn phòng, leader | B2B2C/POS/referral segment |
| Mini event/workshop | RSVP, check-in, QR scan, câu hỏi tại sự kiện, đơn thử | Trust proof, opt-in audience, sale kit trigger |
| Business inventory | Sản phẩm, offer, policy, claim allowed, capacity | Feasibility và conversion path |
| Brand concept source | `TỔNG QUAN BẾP YÊU THƯƠNG.docx`: BYT brand, slogan, membership, đại sứ, điểm/trạm chạm, liên minh | Brand fit, growth loop, allowed role |
| Owned customer data | Repeat, referral, CTV signal, complaint, retention | Segment priority và lifecycle path |

Privacy rule: chỉ lưu insight, score và evidence ref cần thiết. Không đưa private health details, screenshot cá nhân hoặc
raw chat nhạy cảm vào docs/prompt nếu chưa có quyền dùng.

## 5. Segment Universe Cho Bếp Yêu Thương

### 5.1. B2C Buyer Segments

| Segment | Core need | Pain / trigger | Entry Promise | Primary Track | Conversion path |
| --- | --- | --- | --- | --- | --- |
| Người săn deal có chọn lọc | Mua rẻ nhưng vẫn tin được | Sợ mua hớ, sợ hàng kém, muốn giá tốt rõ ràng | Mua chung/gom đơn tiết kiệm, nguồn rõ | DEAL | Deal thử -> combo tuần -> repeat |
| Người mua thực phẩm gia đình | Bữa ăn/uống tiện, an toàn | Bận, không muốn chuẩn bị phức tạp, lo chất lượng | Set gia đình tiện và lành hơn mỗi ngày | FAMILY / HEALTHY | Set thử -> gói tuần -> referral gia đình |
| Mẹ bỉm/nội trợ | Vừa tiết kiệm vừa chăm nhà | Thiếu thời gian, muốn đồ tốt cho cả nhà | Bữa phụ/sữa hạt/set gia đình dễ dùng | FAMILY | Combo gia đình -> repeat -> referral mẹ bỉm |
| Người mới bắt đầu healthy | Ăn lành nhưng không biết bắt đầu | Sợ khó theo, sợ đắt, sợ nhạt | Menu đơn giản, thử thói quen nhỏ | HEALTHY | Menu 7 ngày -> trial set -> buyer |
| Dân văn phòng bận | Tiện, nhanh, đủ chất | Bỏ bữa sáng, ăn ngoài nhiều, mệt chiều | Bữa sáng/đồ uống lành cho người bận | BUSY / HEALTHY | Trial sáng -> subscription tuần |
| Người uống sữa hạt/bữa sáng hằng ngày | Duy trì thói quen với chi phí hợp lý | Muốn dùng đều nhưng sợ giá cao nếu mua lẻ | Thẻ ưu đãi để uống sạch/ăn sáng lành mỗi ngày | MEMBERSHIP / HEALTHY | Trial -> mở thẻ -> repeat -> referral |
| Người muốn kiểm soát cân nặng | Nhẹ bụng, no lâu, kiểm soát ăn uống | Tăng cân, bụng dưới, thèm ăn, chững cân | Giảm cân nhẹ nhàng, không cực đoan | PAIN | Checklist/menu -> set giảm cân/detox -> follow-up |
| Phụ nữ sau sinh | Phục hồi nhẹ, tiện, đủ chất | Bận, mệt, muốn chăm mình nhưng sợ ảnh hưởng sức khỏe | Ăn lành sau sinh, nhẹ người, đủ chất | PAIN / FAMILY | Tư vấn nhẹ -> set tuần -> care 14/30 ngày |
| Người mất ngủ/stress | Tối nhẹ bụng, ngủ tốt hơn | Ngủ muộn, stress, ăn uống thất thường | Routine tối và đồ uống nhẹ nhàng | PAIN | Routine -> evening combo -> retention |
| Premium/người bận chất lượng cao | Cá nhân hóa, tiết kiệm thời gian | Không có thời gian chọn đồ healthy | Set cá nhân hóa, chăm định kỳ | PREMIUM / BRAND | Tư vấn -> gói VIP/subscription |

### 5.2. Growth / Multiplier Segments

| Segment | Core need | Pain / trigger | Entry Promise | Primary Track | Conversion path |
| --- | --- | --- | --- | --- | --- |
| Người muốn kiếm thêm online | Thu nhập phụ, bắt đầu dễ | Không biết bán gì, sợ ôm hàng, thiếu vốn | Kiếm thêm từ giới thiệu, không ôm hàng | BUSINESS | CTV interest -> sale kit -> đơn đầu |
| Mẹ bỉm muốn việc linh hoạt | Việc tại nhà, giờ linh hoạt | Muốn có thêm tiền nhưng không bỏ chăm con | Cơ hội việc làm linh hoạt cho mẹ bỉm | BUSINESS | Group CTV -> training -> đơn đầu |
| CTV/affiliate đã có kênh | Có deal và content để bán | Thiếu ảnh/caption/chính sách rõ | Kho deal + ảnh + script dễ bán | BUSINESS | Lấy kit -> bán -> leaderboard/leader |
| Chủ shop nhỏ | Bán thêm tăng doanh thu | Muốn tăng basket size, không muốn nhập nặng | Bán kèm sản phẩm healthy dễ ra đơn | B2B2C | Chính sách -> nhập thử/ký gửi -> POS |
| Spa/gym/yoga/cafe nhỏ | Sản phẩm bổ trợ cho khách | Muốn thêm doanh thu, tăng trải nghiệm | Healthy drink/detox/quà khách | B2B2C | Partner consult -> point of sale |
| Admin/leader cộng đồng | Lợi ích cho member + hoa hồng minh bạch | Muốn offer tốt cho cộng đồng, không mất uy tín | Gom đơn cộng đồng, referral rõ ràng | REFERRAL / B2B2C | Trạm gom -> leader -> recurring group buys |
| Lễ tân/văn phòng/chung cư | Gom đơn tiện khu vực | Nhiều người cùng nhu cầu nhưng thiếu đầu mối | Trạm gom đơn gần nhà/văn phòng | B2B2C | Khu vực -> lịch gom -> repeat |
| Brand ambassador / đại sứ | Chia sẻ trải nghiệm thật, có quyền lợi nhẹ | Thích sản phẩm nhưng chưa muốn bán chuyên | Lan tỏa ăn lành - uống sạch bằng trải nghiệm thật | REFERRAL / COMMUNITY | Feedback -> mã giới thiệu -> đại sứ -> CTV nếu phù hợp |
| Đối tác liên minh thương hiệu | Bán chéo, trao đổi tệp khách, cùng làm cộng đồng | Có sản phẩm/tệp khách nhưng thiếu kênh hợp tác rõ | Liên minh thương hiệu có luật chơi và data rõ | BRAND_ALLIANCE / B2B2C | Partner intro -> deal rule -> event/cross-sell -> review |

## 6. Segment Scoring

Score dùng để quyết định tệp nào nên ưu tiên. Không dùng score như sự thật tuyệt đối; nó là cách buộc team nêu rõ giả
định.

| Metric | Điểm tối đa | Cách hiểu |
| --- | ---: | --- |
| `ecosystem_match_score` | 20 | Có khớp thực phẩm, healthy, gia đình, tiện lợi, cộng đồng của Bếp Yêu Thương không |
| `pain_or_need_urgency` | 15 | Pain rõ, cấp thiết hay chỉ lifestyle |
| `buying_intent_score` | 15 | Có hỏi giá, combo, review, ship, dùng thử, chính sách không |
| `spending_power_score` | 10 | Có khả năng mua đúng offer không |
| `reachability_score` | 10 | Có nguồn nhóm/kênh/đối tác để tiếp cận hợp lệ không |
| `referral_multiplier_score` | 10 | Có khả năng rủ bạn, gom đơn, làm leader không |
| `business_potential_score` | 10 | Có khả năng CTV/affiliate/POS không |
| `brand_fit_score` | 10 | Brand có quyền nói và không cần claim quá đà không |
| `operation_complexity_penalty` | -10 | Cần tư vấn phức tạp, claim nhạy cảm, fulfillment khó, moderation nặng |
| `trust_risk_penalty` | -10 | Dễ bị hiểu là spam, đa cấp, lừa đảo, health/income claim quá mạnh |

```text
segment_priority_score =
ecosystem_match
+ pain_or_need_urgency
+ buying_intent
+ spending_power
+ reachability
+ referral_multiplier
+ business_potential
+ brand_fit
- operation_complexity_penalty
- trust_risk_penalty
```

| Score | Tier | Quyết định |
| ---: | --- | --- |
| 80-100 | S | Có thể tạo nhóm/blueprint P1 nếu có care capacity |
| 65-79 | A | Nên test nhóm hoặc campaign nhỏ |
| 50-64 | B | Nuôi content/research thêm, chưa scale invite |
| 35-49 | C | Lưu research, chỉ dùng nếu có source rất tốt |
| <35 | D | Không ưu tiên hoặc reject |

## 7. Target Customer Research Pack

Mỗi segment được chọn nên có một pack ngắn, đủ để downstream dùng.

| Field | Ý nghĩa |
| --- | --- |
| `research_pack_id` | ID nội bộ, ví dụ `tcr_healthy_beginner_202606` |
| `segment_name` | Tên tệp |
| `segment_tier` | S/A/B/C/D |
| `primary_entry_track` | DEAL / HEALTHY / FAMILY / BUSY / PAIN / BUSINESS / B2B2C / COMMUNITY |
| `secondary_entry_tracks` | Track có thể phát triển sau |
| `core_need` | Họ muốn gì |
| `pain_or_trigger` | Vì sao họ hành động bây giờ |
| `desired_outcome` | Kết quả họ muốn thấy |
| `current_alternative` | Họ đang dùng cách nào thay thế |
| `buying_signals` | Từ khóa/hành vi mua |
| `objections` | Rào cản: giá, trust, công dụng, ship, sợ spam |
| `trust_bar` | Họ cần thấy gì để tin |
| `brand_role` | Bếp Yêu Thương nên xuất hiện như chuyên gia, người bạn, deal source, partner hay community host |
| `allowed_promises` | Lời hứa được dùng |
| `avoid_claims` | Claim/wording tránh |
| `source_channels` | Nơi tìm được tệp này |
| `recommended_groups` | Nhóm đích nên tạo hoặc dùng |
| `invite_angle` | Hook lời mời |
| `content_pillars` | 3-5 pillar chăm nhóm |
| `sale_kit_fit` | buyer trial / pain solution / CTV starter / partner starter |
| `byt_growth_loop` | product_trial / membership / referral / open_point / build_team |
| `evidence_refs` | Link/file/message sample refs |
| `confidence` | low / medium / high |
| `owner` | Người chịu trách nhiệm cập nhật |

Minimum done:

- Có Entry Promise rõ.
- Có source reachable.
- Có brand fit và avoid claims.
- Có ít nhất 3 content pillars.
- Có quyết định: create group / test campaign / research only / reject.

## 8. P1 Target Customer Research Packs

Phần này là bản triển khai P1 cho Bếp Yêu Thương dựa trên các docs hiện có và corpus gốc trong
`05_sales_funnel_zalo_community`. Đây là research hypothesis có thể vận hành ngay ở mức pilot, nhưng vẫn cần đo bằng
join rate, retention, opt-out, intent và order/CTV/POS conversion.

### 8.1. Evidence Base

| Evidence ref | Insight dùng được |
| --- | --- |
| `2026-05-24-hành-trình-khách-hàng-zalo.md` | Hành trình từ khách lạnh -> ấm -> nóng -> mua lần đầu -> mua lại -> membership/affiliate/đại lý; nhóm Zalo nên tách theo trạng thái và nhu cầu |
| `2026-05-13-chiến-lược-bán-hàng-bếp-yêu-thương.md` | Use case ưu tiên là Bếp Yêu Thương/healthy line: detox, ginger shot, sữa hạt, đồ healthy; có hướng leader văn phòng, hộp quà bí mật, mua chung, challenge, membership, referral |
| `2026-05-11-kịch-bản-bán-hàng-bếp.md` | Ngôn ngữ bán hàng nên nhẹ, không ép giảm cân; tập trung trải nghiệm, văn phòng, gia đình, cùng nhau sống healthy, rủ nhóm mua chung |
| `2026-05-19-chiến-dịch-tiếp-cận-chung-cư.md` | Khu dân cư/chung cư phù hợp gom đơn, leader khu vực và trạm giao nhận nếu có đầu mối |
| `2026-05-23-auto-ma-trận-nội-dung-chuyển-đổi.md` | Content cần map theo funnel, trigger, sale kit và phản hồi thật, không đăng ngẫu nhiên |
| [`group-architecture-by-goal-and-customer-segment.md`](group-architecture-by-goal-and-customer-segment.md) | Segment matrix và nhóm lõi hiện có để map research sang blueprint |
| `TỔNG QUAN BẾP YÊU THƯƠNG.docx` | Brand concept canonical: BYT là F&B healthy + dinh dưỡng chủ động + cộng đồng B2B2C; có membership cards, đại sứ, mở điểm/trạm chạm, leader/team và liên minh thương hiệu |

### 8.2. Priority Matrix

| Research pack | Segment | Tier | Score | Decision | Lý do |
| --- | --- | --- | ---: | --- | --- |
| `tcr_office_busy_team_202606` | Dân văn phòng bận + leader văn phòng | S | 88 | `launch_beachhead` | Đã có 100+ leader warm, same profile và quen sẵn; source reachability/trust/referral cao hơn các segment khác |
| `tcr_membership_daily_use_202606` | Khách dùng sữa hạt/bữa sáng hằng ngày, phù hợp mở thẻ | S | 84 | `create_membership_flow` | Gắn trực tiếp BYT Membership Engine, tăng repeat/cashflow và referral |
| `tcr_family_morning_202606` | Gia đình, mẹ bỉm, nội trợ mua bữa sáng/bữa phụ | A | 78 | `create_group` | Khớp sản phẩm lõi, nhu cầu lặp lại, dễ bán combo gia đình và referral mẹ/bạn bè |
| `tcr_pain_light_belly_202606` | Người muốn nhẹ bụng/kiểm soát cân nặng | A | 72 | `test_campaign` | Buying intent mạnh nhưng claim risk cao; cần lời hứa mềm và sale kit an toàn |
| `tcr_b2b2c_leader_pos_202606` | Admin cộng đồng, trạm gom, shop/spa/gym nhỏ | A | 77 | `test_campaign` | Multiplier tốt, phù hợp B2B2C, nhưng cần policy/margin/fulfillment rõ |
| `tcr_brand_alliance_partner_202606` | Chủ thương hiệu/chủ cộng đồng có sản phẩm/tệp khách phù hợp | A | 74 | `research_then_partner_test` | Sát mô hình liên minh nhưng cần rule data, deal, trách nhiệm sản phẩm và tranh chấp |
| `tcr_deal_selective_202606` | Người săn deal có chọn lọc | A | 69 | `create_group` | Dễ kéo traffic và chốt thử, nhưng phải kiểm soát tệp quá nhạy giá |
| `tcr_healthy_beginner_202606` | Người mới bắt đầu healthy | A | 66 | `test_campaign` | Brand fit cao, nuôi trust tốt, conversion chậm hơn deal/pain |
| `tcr_mom_flex_ctv_202606` | Mẹ bỉm/người cần việc linh hoạt | A | 65 | `test_campaign` | Entry promise mạnh nếu dùng framing "việc linh hoạt", tránh hứa thu nhập quá đà |
| `tcr_ctv_ready_seller_202606` | CTV/affiliate/seller đã sẵn kênh | B | 63 | `research_only_then_test` | Có business potential, nhưng dễ hút người không nghiêm túc nếu chưa có chính sách/sale kit đủ chắc |
| `tcr_premium_personalized_202606` | Premium/người bận chất lượng cao | B | 54 | `research_only` | Spending power cao nhưng source reachability và proof chưa đủ; chưa nên mở group lạnh |

Scoring shorthand:

- A: đủ để tạo nhóm/test có kiểm soát nếu có care capacity.
- B: chưa scale; dùng để research, nuôi content hoặc test nhỏ qua nguồn rất rõ.
- `tcr_office_busy_team_202606` được nâng lên S-tier vì đã có Warm Leader Audience 100+ người cùng profile và đã quen.
  S-tier ở đây nghĩa là đáng launch beachhead trước, không có nghĩa được nhắn hàng loạt không qua audience/consent/log.

### 8.3. Research Pack Details

| Field | `tcr_office_busy_team_202606` |
| --- | --- |
| Segment | Dân văn phòng bận, leader văn phòng, team/công ty nhỏ |
| Primary / secondary tracks | `BUSY` / `HEALTHY`, `DEAL`, `B2B2C` |
| Core need | Bữa sáng/bữa phụ/đồ uống healthy tiện, không mất thời gian chuẩn bị |
| Pain or trigger | Bỏ bữa sáng, mệt buổi chiều, ăn ngoài nhiều, muốn rủ team dùng chung để có động lực |
| Buying signals | Hỏi combo văn phòng, hỏi ship theo team, hỏi giá nhóm, hỏi set dùng thử, hỏi lịch giao |
| Objections | Ngại vị khó uống, sợ đắt hơn đồ tiện lợi, không chắc team có theo không |
| Trust bar | Ảnh mẻ thật, feedback văn phòng, bảng combo rõ, lịch giao rõ, dùng thử ít rủi ro |
| Brand role | `community_host` + `friend`: giúp team có thói quen lành hơn, không làm chuyên gia y tế |
| Allowed promises | Bữa sáng/đồ uống tiện hơn, nhẹ nhàng hơn, dễ duy trì theo team |
| Avoid claims | Không hứa giảm cân, thải độc, chữa mệt, cải thiện bệnh |
| Source channels | Nhóm văn phòng, công ty nhỏ, coworking, leader văn phòng, chung cư có dân công sở |
| Warm source | Danh sách 100+ leader cùng profile và đã quen; lưu như `Warm Leader Audience`, không dump raw data vào docs |
| Event fit | Rất phù hợp với mini tasting/workshop/team breakfast pop-up để vừa tạo trust, vừa kéo group, vừa chốt set thử |
| Recommended groups | Sữa Hạt & Bữa Sáng Lành Cho Gia Đình; Deal Gom Khu Vực - Nhận Gần Nhà; Trạm Gom Đơn Cho Chung Cư & Văn Phòng |
| Invite angle | "Team mình có muốn nhận menu/bữa sáng healthy theo lịch gom tuần này không?" |
| Content pillars | Combo sáng; lịch gom tuần; feedback team; ăn lành cho người bận; poll món tuần |
| Sale kit fit | `buyer_trial`, `partner_starter` nếu là leader/team admin |
| Decision | Tạo nhóm/test đầu tiên vì vừa có B2C vừa có multiplier |

| Field | `tcr_membership_daily_use_202606` |
| --- | --- |
| Segment | Khách dùng sữa hạt, bữa sáng hoặc đồ uống healthy hằng ngày; dân văn phòng/gia đình có nhu cầu lặp lại |
| Primary / secondary tracks | `MEMBERSHIP` / `HEALTHY`, `FAMILY`, `REFERRAL` |
| Core need | Dùng sản phẩm lành đều hơn với chi phí dễ duy trì |
| Pain or trigger | Mua lẻ thấy đắt, hay bỏ bữa/uống đồ tiện lợi kém lành, muốn có cam kết nhẹ để duy trì |
| Buying signals | Hỏi thẻ, giá thành viên, quyền lợi, định mức ngày, set Ban Mai/Bình Minh/Mặt Trời, lịch nhận |
| Objections | Sợ mua thẻ rồi không dùng hết, sợ quyền lợi mập mờ, sợ sản phẩm không hợp vị |
| Trust bar | Thẻ rõ quyền lợi, giá niêm yết và giá thẻ rõ, cách dùng/đổi vị/nhận hàng rõ, feedback dùng đều |
| Brand role | `membership_host`: giúp khách bắt đầu uống sạch/ăn sáng lành mỗi ngày bằng sản phẩm thật |
| Allowed promises | Ưu đãi dài hạn, thói quen hằng ngày dễ hơn, dùng thử trước khi mở thẻ nếu chính sách cho phép |
| Avoid claims | Không nói thẻ giúp chữa bệnh hoặc đảm bảo cải thiện sức khỏe; không báo giá nếu offer chưa approved |
| Source channels | Khách đã trial, nhóm bữa sáng/văn phòng/gia đình, event tasting, người hỏi sữa hạt/set sáng |
| Recommended groups | Giọt Lành Mỗi Ngày; Ban Mai Thức Giấc - Bữa Sáng Lành; Sữa Hạt & Bữa Sáng Lành Cho Gia Đình |
| Invite angle | "Nhóm này dành cho anh/chị muốn dùng sữa hạt/bữa sáng lành đều hơn, có thẻ quyền lợi và lịch nhận rõ." |
| Content pillars | Quyền lợi thẻ; cách dùng đều; lịch set sáng; feedback dùng thẻ; referral nhẹ |
| Sale kit fit | `membership_opening_kit`, `repeat_purchase_kit`, `referral_kit` |
| BYT growth loop | `membership`, sau đó `referral` |
| Decision | Tạo membership flow P1 vì gắn trực tiếp cashflow, repeat và brand promise |

| Field | `tcr_family_morning_202606` |
| --- | --- |
| Segment | Gia đình, mẹ bỉm, nội trợ, người mua đồ ăn/uống cho cả nhà |
| Primary / secondary tracks | `FAMILY` / `HEALTHY`, `DEAL`, `COMMUNITY` |
| Core need | Bữa phụ, sữa hạt, đồ uống healthy cho cả nhà, tiện và an toàn |
| Pain or trigger | Thiếu thời gian chuẩn bị, muốn đồ tốt nhưng vẫn tiết kiệm, muốn con/người nhà dùng được |
| Buying signals | Hỏi combo gia đình, set tuần, hạn dùng, bảo quản, vị dễ uống, ship |
| Objections | Sợ không hợp vị, sợ không rõ nguồn, ngại giá cao nếu dùng thường xuyên |
| Trust bar | Nguồn nguyên liệu, bếp thật, hạn dùng/bảo quản rõ, feedback gia đình, combo thử nhỏ |
| Brand role | `friend` + `community_host`: bếp nhà tử tế, chăm bữa nhỏ mỗi ngày |
| Allowed promises | Tiện hơn, rõ nguồn hơn, dễ thêm vào bữa phụ/bữa sáng |
| Avoid claims | Không nói thay bữa chính cho mọi người, không claim tăng sức khỏe trẻ em/người bệnh |
| Source channels | Nhóm mẹ bỉm, nội trợ, cư dân, chợ chung cư, nhóm gia đình/ăn uống |
| Recommended groups | Món Ngon Giá Tốt Cho Cả Nhà; Sữa Hạt & Bữa Sáng Lành Cho Gia Đình; Cộng Đồng Bếp Yêu Thương |
| Invite angle | "Nhóm này gom set bữa sáng/bữa phụ cho gia đình, có menu và lịch gom rõ." |
| Content pillars | Set gia đình; cách bảo quản; menu tuần; feedback nhà dùng; deal mua chung |
| Sale kit fit | `buyer_trial` |
| Decision | Tạo nhóm P1 vì nhu cầu lặp lại tốt và brand fit cao |

| Field | `tcr_pain_light_belly_202606` |
| --- | --- |
| Segment | Người muốn nhẹ bụng, kiểm soát cân nặng, giảm thèm ngọt theo hướng mềm |
| Primary / secondary tracks | `PAIN` / `HEALTHY`, `COMMUNITY` |
| Core need | Có lộ trình dễ theo, không cực đoan, không nhịn ăn |
| Pain or trigger | Bụng dưới, chững cân, thèm ngọt, ăn uống thất thường, muốn reset nhẹ |
| Buying signals | Hỏi detox, combo 3/7 ngày, thực đơn, uống thế nào, có no lâu không |
| Objections | Sợ detox ép cân, sợ đói, sợ không hợp cơ địa, sợ claim ảo |
| Trust bar | Checklist an toàn, nói rõ ai không nên dùng, không cam kết quá đà, feedback nhẹ nhàng |
| Brand role | `friend` + `expert_light`: hướng dẫn thói quen ăn/uống nhẹ, không tư vấn y tế |
| Allowed promises | Hỗ trợ bắt đầu ăn lành, routine nhẹ bụng, giảm thèm bằng lựa chọn tốt hơn |
| Avoid claims | Không hứa giảm kg, thải độc cơ thể, chữa bệnh, thay thế tư vấn y tế |
| Source channels | Nhóm giảm cân, eat clean, dân văn phòng, khách hỏi detox/nhẹ bụng |
| Recommended groups | Giảm Cân Nhẹ Bụng Cùng Bếp Yêu Thương; Bếp Yêu Thương - Ăn Lành Mỗi Ngày |
| Invite angle | "Nhận checklist/menu nhẹ bụng 7 ngày, làm theo hướng không cực đoan." |
| Content pillars | Lỗi ăn uống; menu nhẹ; routine sáng/tối; case thói quen; FAQ an toàn |
| Sale kit fit | `pain_solution` |
| Decision | Test campaign nhỏ trước khi scale vì claim risk cao |

| Field | `tcr_b2b2c_leader_pos_202606` |
| --- | --- |
| Segment | Admin cộng đồng, leader chung cư/văn phòng, chủ shop nhỏ, spa/gym/cafe nhỏ |
| Primary / secondary tracks | `B2B2C` / `REFERRAL`, `BUSINESS`, `COMMUNITY` |
| Core need | Có offer tốt để giới thiệu hoặc bán kèm mà không làm mất uy tín |
| Pain or trigger | Muốn tăng doanh thu/hoa hồng/lợi ích cho member nhưng sợ vận hành rối |
| Buying signals | Hỏi chính sách, bảng giá, margin, ký gửi, lịch gom, mã giới thiệu, POSM |
| Objections | Sợ ôm hàng, sợ member phàn nàn, không rõ đổi trả, không rõ lợi nhuận |
| Trust bar | Chính sách minh bạch, gói nhập thử nhỏ, quy trình giao/đổi trả, asset bán hàng có sẵn |
| Brand role | `partner`: cung cấp sản phẩm, offer, nội dung và fulfillment rõ |
| Allowed promises | Bán thêm/gom đơn nhẹ, không ôm hàng lớn, có chính sách rõ |
| Avoid claims | Không hứa thu nhập khủng, không bắt nhập lớn, không dùng ngôn ngữ đa cấp |
| Source channels | Leader văn phòng, admin chung cư, shop/spa/gym/cafe, cộng tác viên có cộng đồng |
| Recommended groups | Chủ Shop Nhỏ - Bán Thêm Tăng Thu Nhập; Điểm Bán Mini - Hàng Tốt Dễ Ra Đơn; Trạm Gom Đơn Cho Chung Cư & Văn Phòng |
| Invite angle | "Nhận chính sách trạm gom/điểm bán mini, bắt đầu bằng batch nhỏ có kiểm soát." |
| Content pillars | Mô hình trạm gom; margin; cách chốt batch; case điểm bán; POSM/ảnh/caption |
| Sale kit fit | `partner_starter` |
| Decision | Test campaign theo từng nguồn có quan hệ, chưa kéo lạnh đại trà |

| Field | `tcr_brand_alliance_partner_202606` |
| --- | --- |
| Segment | Chủ thương hiệu, chủ sản phẩm, chủ shop hoặc chủ cộng đồng có tệp khách phù hợp BYT |
| Primary / secondary tracks | `BRAND_ALLIANCE` / `B2B2C`, `REFERRAL`, `COMMUNITY` |
| Core need | Có mạng lưới bán chéo, deal chung, sự kiện chung và khách hàng chung nhưng vẫn rõ trách nhiệm |
| Pain or trigger | Có sản phẩm/tệp khách nhưng thiếu cơ chế hợp tác minh bạch, sợ tranh khách hoặc mập mờ data |
| Buying signals | Hỏi đăng deal, bán chéo, điểm chạm, QR nhóm, chia doanh thu, data, đối soát, trách nhiệm sản phẩm |
| Objections | Sợ mất data, sợ brand bị ảnh hưởng bởi đối tác khác, sợ tranh chấp nguồn khách |
| Trust bar | Quy chế liên minh, rule đăng deal, data rights, dispute handling, partner responsibility, người phụ trách |
| Brand role | `alliance_host`: kết nối giá trị giữa các thương hiệu và cộng đồng phù hợp |
| Allowed promises | Cùng trao đổi giá trị, bán chéo có kiểm soát, mở điểm/trạm chạm nếu fit |
| Avoid claims | Không hứa doanh thu, không nhận trách nhiệm thay sản phẩm partner nếu chưa có thỏa thuận |
| Source channels | Chủ shop mẹ bé/healthy, spa/gym/yoga/cafe, community owner, warm partner/referral |
| Recommended groups | Liên Minh Thương Hiệu Bếp Yêu Thương; Chủ Shop Nhỏ - Bán Thêm Tăng Thu Nhập; Điểm Trải Nghiệm Bếp Yêu Thương |
| Invite angle | "Nhóm liên minh cho chủ thương hiệu/chủ cộng đồng có sản phẩm hoặc tệp khách thật, luật deal và data rõ." |
| Content pillars | Rule đăng deal; partner intro; case bán chéo; QR/trạm chạm; data/dispute guardrail |
| Sale kit fit | `brand_alliance_kit`, `partner_starter` |
| Decision | Research rồi test partner nhỏ; không mở nhóm liên minh nếu chưa có rule và moderator |

| Field | `tcr_deal_selective_202606` |
| --- | --- |
| Segment | Người săn deal nhưng vẫn quan tâm nguồn, chất lượng và lịch gom rõ |
| Primary / secondary tracks | `DEAL` / `FAMILY`, `HEALTHY` |
| Core need | Mua thử hoặc mua chung với giá tốt, không rủi ro nhiều |
| Pain or trigger | Sợ mua hớ, thích deal rõ giá, muốn giảm ship/gom đơn |
| Buying signals | Hỏi giá, combo, ship, "còn không", "gom mấy chai", "mua chung được không" |
| Objections | Nhạy giá, dễ rời nhóm nếu chỉ bán đắt hoặc deal không đều |
| Trust bar | Giá rõ, ảnh thật, lịch gom, feedback nhận hàng, nguồn rõ |
| Brand role | `deal_source`: nguồn deal có kiểm soát, không phải chợ spam |
| Allowed promises | Mua ít vẫn có giá tốt hơn, gom đơn tiết kiệm, deal có lịch |
| Avoid claims | Không spam giá sốc/sale sập sàn, không deal mập mờ nguồn |
| Source channels | Nhóm săn sale, gom đơn, chợ cư dân, hội mua chung |
| Recommended groups | Mua Lẻ Rẻ Như Mua Buôn; Hội Gom Đơn Giá Tốt Mỗi Ngày; Món Ngon Giá Tốt Cho Cả Nhà |
| Invite angle | "Nhóm gom đơn giá tốt theo lịch, ưu tiên hàng dùng thật và feedback thật." |
| Content pillars | Deal hôm nay; lịch gom; so sánh mua lẻ/mua chung; feedback; poll món |
| Sale kit fit | `buyer_trial` |
| Decision | Tạo group traffic P1, nhưng tách khỏi nhóm brand/community để tránh loãng |

| Field | `tcr_healthy_beginner_202606` |
| --- | --- |
| Segment | Người mới muốn ăn/uống lành hơn nhưng chưa biết bắt đầu |
| Primary / secondary tracks | `HEALTHY` / `COMMUNITY`, `PAIN` |
| Core need | Cách bắt đầu đơn giản, không quá chuyên môn, không quá đắt |
| Pain or trigger | Muốn khỏe hơn, bớt đồ ngọt/ăn ngoài, nhưng sợ healthy khó theo |
| Buying signals | Xin menu, hỏi sữa hạt/detox dùng khi nào, hỏi set thử, hỏi feedback |
| Objections | Sợ khó duy trì, sợ vị khó uống, sợ giá cao, chưa thấy kết quả nhanh |
| Trust bar | Menu dễ hiểu, ảnh đời thường, câu chuyện bếp, feedback thật, combo thử |
| Brand role | `community_host`: dẫn thói quen nhỏ, không làm brand quá xa cách |
| Allowed promises | Bắt đầu ăn lành dễ hơn, có menu gợi ý, có cộng đồng nhắc nhau |
| Avoid claims | Không nói detox thần kỳ, không làm nội dung quá chuyên môn/y tế |
| Source channels | Nhóm healthy/eat clean, người đã nhận menu, follower social, khách lạnh tương tác content |
| Recommended groups | Bếp Yêu Thương - Ăn Lành Mỗi Ngày; Ăn Lành Không Khó; Cộng Đồng Bếp Yêu Thương |
| Invite angle | "Vào nhóm nhận menu ăn lành dễ bắt đầu, không ép theo lộ trình nặng." |
| Content pillars | Menu tuần; kiến thức ngắn; câu chuyện bếp; feedback; thử thách 7 ngày |
| Sale kit fit | `buyer_trial` |
| Decision | Test/nuôi brand; không kỳ vọng chốt nhanh như deal/pain |

| Field | `tcr_mom_flex_ctv_202606` |
| --- | --- |
| Segment | Mẹ bỉm/người cần việc linh hoạt, muốn kiếm thêm bằng giới thiệu |
| Primary / secondary tracks | `BUSINESS` / `FAMILY`, `REFERRAL` |
| Core need | Có việc nhẹ, có sản phẩm dễ hiểu, không ôm vốn lớn |
| Pain or trigger | Muốn kiếm thêm tại nhà nhưng sợ bị lừa/đa cấp/áp doanh số |
| Buying signals | Hỏi CTV, hoa hồng, có cần nhập hàng không, ảnh/caption có sẵn không |
| Objections | Sợ không bán được, sợ mất uy tín với người quen, sợ điều kiện mập mờ |
| Trust bar | Chính sách rõ, không hứa thu nhập khủng, có sale kit, đơn đầu nhỏ |
| Brand role | `partner` + `friend`: cơ hội giới thiệu sản phẩm tử tế, không ép tuyển |
| Allowed promises | Kiếm thêm từ giới thiệu, bắt đầu thử 7 ngày, không ôm hàng lớn nếu chính sách cho phép |
| Avoid claims | Không "thu nhập khủng", không "không làm vẫn có tiền", không tuyển tuyến mập mờ |
| Source channels | Nhóm mẹ bỉm, hội CTV, người đã mua/feedback tốt, referral từ khách thân |
| Recommended groups | Kiếm Thêm Mỗi Ngày - Không Cần Ôm Hàng; Hội CTV Bán Hàng Không Ôm Vốn |
| Invite angle | "Cơ hội việc làm linh hoạt cho mẹ bỉm: thử giới thiệu sản phẩm dễ hiểu, có ảnh/caption." |
| Content pillars | Case đơn đầu; chính sách; script bán; FAQ từ chối; sản phẩm dễ chốt |
| Sale kit fit | `ctv_starter` |
| Decision | Test bằng batch nhỏ, ưu tiên người đã dùng/thích sản phẩm trước |

| Field | `tcr_ctv_ready_seller_202606` |
| --- | --- |
| Segment | CTV/affiliate/seller đã có kênh hoặc từng bán online |
| Primary / secondary tracks | `BUSINESS` / `B2B2C` |
| Core need | Deal, ảnh, caption, chính sách và sản phẩm dễ bán |
| Pain or trigger | Có kênh nhưng thiếu nguồn hàng rõ, thiếu content, thiếu offer đều |
| Buying signals | Hỏi bảng giá, hoa hồng, ảnh sản phẩm, caption, chính sách sỉ/CTV |
| Objections | Sợ sản phẩm không đủ đều, margin thấp, support chậm, chính sách đổi |
| Trust bar | Kho deal đều, chính sách versioned, asset có quyền dùng, support chốt đơn |
| Brand role | `partner`: cung cấp inventory bán hàng và policy rõ |
| Allowed promises | Có deal/caption/ảnh để bắt đầu bán; có support và chính sách rõ |
| Avoid claims | Không hứa dễ giàu, không hứa doanh số chắc chắn |
| Source channels | Nhóm CTV/affiliate, seller nhỏ, khách đã referral, chủ shop online |
| Recommended groups | Kho Deal Cho CTV & Affiliate; Hội CTV Bán Hàng Không Ôm Vốn |
| Invite angle | "Nhận kho deal + ảnh + caption đã duyệt để test đơn đầu." |
| Content pillars | Deal hôm nay; asset pack; FAQ; case bán; leaderboard nhẹ |
| Sale kit fit | `ctv_starter` |
| Decision | Research thêm và test khi Business Inventory/Sale Kit đã đủ chắc |

| Field | `tcr_premium_personalized_202606` |
| --- | --- |
| Segment | Người bận có thu nhập tốt, muốn set healthy cá nhân hóa |
| Primary / secondary tracks | `PREMIUM` / `BRAND` |
| Core need | Tiện, riêng tư, chất lượng, không mất công chọn |
| Pain or trigger | Không có thời gian chuẩn bị, muốn chăm bản thân đều hơn |
| Buying signals | Hỏi gói cá nhân hóa, giao định kỳ, tư vấn riêng, chất lượng nguyên liệu |
| Objections | Cần proof mạnh, kỳ vọng dịch vụ cao, source chưa rõ để kéo lạnh |
| Trust bar | Founder/brand story, quy trình bếp, tư vấn 1-1, trải nghiệm premium thật |
| Brand role | `expert_light` + `service_host` |
| Allowed promises | Set định kỳ tiện, tư vấn theo mục tiêu sinh hoạt, chăm sóc kỹ hơn |
| Avoid claims | Không claim y tế/cá nhân hóa như chuyên gia dinh dưỡng nếu chưa có chuyên môn |
| Source channels | Khách cũ giá trị cao, referral, đối tác văn phòng/doanh nhân, offline event |
| Recommended groups | Chưa mở group lạnh; dùng private care hoặc nhóm khách thân thiết trước |
| Invite angle | "Gói trải nghiệm cá nhân hóa qua tư vấn 1-1" |
| Content pillars | Brand proof; quy trình bếp; case lifestyle; gói định kỳ; dịch vụ chăm riêng |
| Sale kit fit | `buyer_trial` / premium consult |
| Decision | Research-only ở P1, không tạo nhóm rộng |

### 8.4. Segment Score Breakdown

| Pack | Match | Urgency | Buying | Spend | Reach | Referral | Business | Brand | Ops penalty | Trust penalty | Final |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `tcr_office_busy_team_202606` | 20 | 12 | 14 | 8 | 10 | 10 | 9 | 10 | 2 | 3 | 88 |
| `tcr_membership_daily_use_202606` | 20 | 12 | 14 | 8 | 9 | 9 | 6 | 10 | 2 | 2 | 84 |
| `tcr_family_morning_202606` | 20 | 12 | 13 | 8 | 8 | 8 | 5 | 10 | 3 | 3 | 78 |
| `tcr_pain_light_belly_202606` | 20 | 15 | 14 | 7 | 7 | 7 | 4 | 8 | 6 | 4 | 72 |
| `tcr_b2b2c_leader_pos_202606` | 18 | 11 | 12 | 8 | 8 | 10 | 10 | 9 | 5 | 4 | 77 |
| `tcr_brand_alliance_partner_202606` | 17 | 9 | 10 | 8 | 8 | 10 | 10 | 9 | 5 | 2 | 74 |
| `tcr_deal_selective_202606` | 16 | 10 | 15 | 7 | 8 | 9 | 4 | 8 | 3 | 5 | 69 |
| `tcr_healthy_beginner_202606` | 20 | 9 | 10 | 7 | 7 | 6 | 3 | 10 | 3 | 3 | 66 |
| `tcr_mom_flex_ctv_202606` | 15 | 12 | 12 | 5 | 7 | 8 | 10 | 8 | 5 | 7 | 65 |
| `tcr_ctv_ready_seller_202606` | 13 | 12 | 13 | 6 | 7 | 8 | 10 | 7 | 5 | 8 | 63 |
| `tcr_premium_personalized_202606` | 18 | 7 | 8 | 10 | 4 | 5 | 3 | 8 | 6 | 3 | 54 |

### 8.5. P1 Group Implications

| Priority | Segment packs | Group action | Notes |
| --- | --- | --- | --- |
| P1 beachhead | `tcr_office_busy_team_202606` | Launch Warm Leader Audience trước, không chạy lạnh | 100+ leader quen sẵn là nguồn tốt nhất để test offer, group, care và referral loop |
| P1 membership | `tcr_membership_daily_use_202606` | Tạo membership flow/thẻ và nhóm chăm dùng đều | Đây là vòng lặp brand/cashflow chính; phải có Business Inventory approved trước khi báo giá |
| P1 | `tcr_family_morning_202606` | Tạo/ưu tiên nhóm bữa sáng, gia đình, gom khu vực | Đây là vùng giao giữa sản phẩm lõi, repeat và referral |
| P1 | `tcr_deal_selective_202606` | Dùng nhóm deal/gom đơn để kéo traffic | Cần giữ chất lượng nguồn và tránh biến thành chợ spam |
| P1 test | `tcr_pain_light_belly_202606` | Test nhóm/challenge nhẹ bụng 7 ngày | Chạy guardrail claim kỹ, không chốt bằng hứa giảm kg |
| P1 test | `tcr_b2b2c_leader_pos_202606` | Test partner/leader/trạm gom | Chỉ chạy khi có chính sách/margin/fulfillment rõ |
| P1 partner research | `tcr_brand_alliance_partner_202606` | Research rồi test nhóm liên minh nhỏ | Chỉ mở khi có rule data/deal/trách nhiệm partner và moderator |
| P2 | `tcr_healthy_beginner_202606` | Nuôi brand và chuyển đổi mềm | Không kỳ vọng chốt nhanh; đo bằng engagement và inbox intent |
| P2 | `tcr_mom_flex_ctv_202606`, `tcr_ctv_ready_seller_202606` | Test tuyển CTV bằng sale kit | Tách CTV mới và CTV đã có kênh; không gộp một message |
| Later | `tcr_premium_personalized_202606` | Chưa mở nhóm lạnh | Dùng private care/referral/high-touch trước |

### 8.6. P1 Kill / Scale Criteria

| Metric | Scale khi | Pause/hạ tier khi |
| --- | --- | --- |
| Invite join rate | >35-40% với tệp lạnh hoặc >50% với tệp ấm | <20% sau 2 variant message/image |
| Seven-day retention | >60% | <45% hoặc out nhiều ngay sau welcome |
| Qualified intent rate | >10-15% hỏi giá, combo, menu, CTV, partner | Nhiều người chỉ xin quà rồi im, không có intent |
| Opt-out / negative rate | <3-5% | >8% hoặc có phản ứng khó chịu lặp lại |
| Repeat / referral signal | Có mua lại, rủ bạn, gom team, hỏi chính sách | Chỉ có mua thử một lần và rời |
| Content response | Có click/reply/check-in/poll | 7-10 ngày không có phản hồi đáng kể |

Nếu một segment fail, không đổi tên nhóm hoặc đổi account ngay. Cần audit theo thứ tự:

```text
segment hypothesis
-> source fit
-> invite pack
-> sender persona
-> entry promise
-> care content
-> offer/sale kit
```

### 8.7. Beachhead Activation: Warm Leader Audience

Đã chốt P1 beachhead:

```text
Warm Leader Audience 100+ người
-> leader activation
-> team/group trial
-> office/family group buy
-> repeat
-> leader/referral/POS path
```

Đây là tệp khác với group source lạnh. Vì đã quen và same profile, mục tiêu không phải kéo họ vào nhóm thật nhanh, mà là
kích hoạt họ như **leader/connector** để mỗi người có thể mở một team nhỏ hoặc kéo đúng người trong network của họ.

| Thành phần | Rule triển khai |
| --- | --- |
| Canonical audience | `Warm Leader Audience` |
| Data storage | Partner And Leader Library nếu họ có vai trò leader/connector; Approved Invite Audience nếu dùng để invite nhóm |
| Không lưu trong docs | Raw phone/Zalo UID/tên cá nhân đầy đủ, private notes, lịch sử quan hệ nhạy cảm |
| First batch | 20-30 leader trước, không chạy 100+ cùng lúc |
| First CTA | Nhận leader gift / menu team / lịch gom thử / chính sách trạm gom nhỏ |
| First group | Nhóm bữa sáng/team văn phòng hoặc trạm gom văn phòng, không brand-only |
| Sale kit | `buyer_trial` cho team dùng thử; `partner_starter` cho leader muốn gom/bán |
| Human approval | Cần nếu dùng quà/hoa hồng/chính sách mới hoặc nhắn tới toàn bộ 100+ |

#### Leader Qualification

Không phải leader quen nào cũng nên vào cùng một flow. Chia trước khi nhắn:

| Leader subtype | Dấu hiệu | Primary offer | Group path |
| --- | --- | --- | --- |
| `office_connector` | Có team/văn phòng, dễ rủ đồng nghiệp | Hộp quà/menu/team trial | Bữa sáng/team văn phòng |
| `community_connector` | Có nhóm chung cư/khu dân cư/mẹ bỉm | Lịch gom khu vực, quà cho member | Trạm gom khu vực |
| `seller_connector` | Từng bán online/CTV/affiliate | Kho deal, ảnh/caption, chính sách | Hội CTV/Kho Deal |
| `pos_connector` | Shop/spa/gym/cafe nhỏ | Gói nhập thử/ký gửi nhỏ | Điểm bán mini |
| `brand_advocate` | Đã thích sản phẩm/brand, hay giới thiệu tự nhiên | Quà trải nghiệm + referral nhẹ | Cộng đồng/đại sứ |

#### 7-Day Pilot Plan

| Day | Action | Output |
| --- | --- | --- |
| Day 0 | Import/chuẩn hóa leader list vào Partner And Leader Library hoặc sheet tạm có owner | `leader_id`, subtype, relationship strength, source, consent/context, next action |
| Day 1 | Chọn 20-30 leader warm nhất, chia subtype | Approved Invite Audience hoặc Leader Activation Batch draft |
| Day 2 | Gửi 1:1 leader activation message + quà/menu/team trial, không gửi bare group link | Reply signal, opt-out, accepted gift |
| Day 3 | Leader accepted -> mời vào group phù hợp hoặc tạo mini team list | Joined/accepted count |
| Day 4 | Gửi care asset đầu tiên: menu/team guide/lịch gom/chính sách nhỏ | Engagement + questions |
| Day 5 | Chốt batch dùng thử hoặc team order nhỏ | Trial orders / team size |
| Day 6 | Xin feedback, hỏi có muốn mở team/gom tuần không | Feedback + repeat/referral signal |
| Day 7 | Review: scale 30 leader tiếp theo, chỉnh message/offer/group | Scale/pause decision |

#### Message Angle

Không dùng angle "vào nhóm ngay". Dùng angle quan hệ + cơ hội có giá trị:

```text
Em đang chạy một nhóm nhỏ cho các anh/chị leader/team văn phòng quen trước.
Mục tiêu là test menu bữa sáng/đồ uống healthy theo team, có lịch gom rõ và có quà trải nghiệm cho leader.

Nếu anh/chị thấy phù hợp, em gửi trước menu + quyền lợi leader, rồi mình quyết định có đưa team vào nhóm thử không ạ.
```

#### Metrics Riêng Cho Warm Leader Audience

| Metric | Good signal | Bad signal |
| --- | --- | --- |
| `leader_response_rate` | >60% ở batch quen | <35% nghĩa là angle hoặc sender sai |
| `leader_acceptance_rate` | >35% nhận menu/quà/trial | <20% sau 2 message variant |
| `team_creation_rate` | >20% leader kéo được 3+ người/team | Leader chỉ nhận quà, không có team signal |
| `trial_order_rate` | >10-15% leader/team có đơn thử | Nhiều hỏi nhưng không chốt do offer/policy |
| `repeat_or_gom_signal` | Có lịch gom tuần hoặc team hỏi lần 2 | Chỉ dùng thử một lần rồi im |
| `leader_upgrade_signal` | Hỏi chính sách, hoa hồng, POS, referral | Hỏi kiểu thu nhập nhanh hoặc điều kiện mập mờ |

Scale rule: chỉ scale từ 20-30 lên 100+ khi có ít nhất 2 trong 4 tín hiệu: response tốt, accepted gift tốt, team creation
tốt, trial/repeat tốt.

### 8.8. Mini Event Activation Layer

Mini event là lớp bổ sung giữa warm source và group invite. Nó giải quyết một vấn đề lớn của Zalo: người lạ hoặc người
chưa đủ tin thường ngại bấm link nhóm vì sợ spam/lừa đảo. Sự kiện nhỏ tạo ngữ cảnh thật, tăng trust, rồi mới đưa người
về nhóm và sale kit.

```text
Target Customer Research Pack
-> Mini Event Activation
-> check-in / QR opt-in
-> target Zalo group
-> value gift / event recap
-> Sale Kit Eligibility Gate
-> order / CTV / leader / partner follow-up
```

Event không thay thế group. Event là **cầu nối trust + data + sale** để nhóm có người đúng tệp hơn.

| Event type | Tệp phù hợp | Mục tiêu | Group path | Sale path |
| --- | --- | --- | --- | --- |
| `office_tasting` | Dân văn phòng, leader team | Cho thử, kéo team nhỏ, tạo lịch gom | Bữa sáng/team văn phòng | `buyer_trial_kit`, group-buy |
| `healthy_workshop` | Người mới healthy, gia đình | Giáo dục nhẹ, tặng menu/checklist | Ăn lành / sữa hạt | Set dùng thử, menu 7 ngày |
| `community_booth` | Chung cư/khu dân cư | Gom khu vực, tăng nhận diện | Trạm gom khu vực | Mua chung/gom đơn |
| `leader_meetup` | Warm Leader Audience | Kích hoạt leader/connector | Trạm gom / leader group | `community_leader_kit`, partner task |
| `ctv_orientation` | CTV/mẹ bỉm kiếm thêm | Giải thích mô hình, giảm sợ đa cấp | CTV / Kho Deal | `ctv_starter_kit` |
| `partner_demo` | Spa/gym/shop/cafe | Mở điểm bán/trạm nhận | B2B2C/POS group | `partner_starter_kit` |

#### Event Rules

| Rule | Lý do |
| --- | --- |
| Mỗi event phải link về `research_pack_id` và target group rõ | Tránh event đông nhưng sai tệp |
| QR/link nhóm phải gắn campaign/source/event ID | Đo được người vào từ event nào |
| Người tham dự phải có opt-in trước khi nhắn follow-up riêng | Không biến event thành danh sách spam |
| Event offer/quà/giá phải lấy từ Business Inventory | Bot/sale không tự bịa ưu đãi tại chỗ |
| Sau event phải có recap + value gift trước khi chốt sale mạnh | Giữ trust và giảm cảm giác bị bán hàng |
| Leader/partner signal phải tạo task riêng | Không gộp người mua thử với người có thể làm kênh phân phối |

#### Mini Event Metrics

| Metric | Good signal | Bad signal |
| --- | --- | --- |
| `rsvp_rate` | >40% với warm audience | Nhiều người seen nhưng không đăng ký |
| `attendance_rate` | >60% RSVP tới thật | RSVP cao nhưng no-show cao |
| `qr_group_join_rate` | >50% người tham dự join | Event vui nhưng không kéo được group |
| `event_gift_claim_rate` | >40% nhận quà/menu/checklist | Quà không đủ hấp dẫn hoặc CTA kém |
| `event_to_order_intent_rate` | >10-20% hỏi set/giá/gom | Chỉ nhận quà rồi im |
| `event_to_leader_signal_rate` | Có người hỏi gom team/chính sách | Không tạo multiplier |
| `post_event_retention_7d` | >70% với người vào từ event | Vào nhóm xong rời nhanh |

Default P1: dùng `tcr_office_busy_team_202606` làm event beachhead trước vì đã có Warm Leader Audience. Batch đầu chỉ
nên là 1-2 mini event nhỏ hoặc 20-30 leader, đo kỹ trước khi mở rộng.

## 9. Mapping Sang Nhóm Zalo

| Research output | Downstream dùng ở đâu |
| --- | --- |
| `primary_entry_track` | Target Group Blueprint, Invite Pack, Care Program |
| `entry_promise` | Tên nhóm, avatar cue, mô tả, pinned post |
| `pain_or_trigger` | Invite hook, sale kit, onboarding question |
| `trust_bar` | Proof, feedback, source rõ, sender persona |
| `avoid_claims` | Content Quality Gate, Private Bot Mode Policy |
| `source_channels` | Source Group Discovery |
| `content_pillars` | Owned Group Care Program |
| `conversion_path` | Sale Kit Pack, Quote Follow-Up, CTV/partner flow |

Rule: một target group không được setup-ready nếu không link được về một Target Customer Research Pack hoặc quyết định
human override có lý do.

## 10. Research Output Theo Track

| Track | Nên hiểu sâu nhất | Nhóm nên tạo khi | Không nên tạo khi |
| --- | --- | --- | --- |
| DEAL | Giá trị deal, ngưỡng giá, niềm tin nguồn hàng | Có offer đều, ảnh thật, fulfillment ổn | Chỉ có tên deal nhưng không có hàng/giá rõ |
| HEALTHY | Mức độ hiểu biết, thói quen, rào cản bắt đầu | Có content 4 tuần và sản phẩm lõi phù hợp | Chỉ nói healthy chung chung, không có CTA |
| PAIN | Pain, claim risk, mức độ cần tư vấn | Có guardrail và sale kit an toàn | Pain nhạy cảm, dễ thành tư vấn y tế |
| BUSINESS | Động lực kiếm thêm, mức nghiêm túc, kênh bán | Có chính sách, sale kit, đào tạo đơn đầu | Hứa thu nhập quá đà hoặc giống đa cấp |
| B2B2C | Vai trò điểm bán, margin, vận hành, tồn kho | Có policy, fulfillment và owner chăm partner | Chưa rõ lợi nhuận, đổi trả, stock |
| COMMUNITY | Lý do thuộc về, luật chơi, moderation | Có host, care rhythm, moderation coverage | Chỉ muốn mở nhóm cho đông |

## 11. Prompt Distill Cho ChatGPT Web

Dùng prompt này khi cần distill nhanh từ chat logs, source groups hoặc competitor notes:

```text
Bạn là strategist nghiên cứu khách hàng mục tiêu cho hệ sinh thái Zalo community commerce của Bếp Yêu Thương.

Mục tiêu:
- Distill các tệp khách hàng mục tiêu có khả năng chuyển đổi cao.
- Không chỉ liệt kê segment, mà phải chỉ ra pain, trigger, buying intent, trust bar, objection, source reachable,
  brand fit, conversion path và rủi ro claim/spam.
- Tách rõ B2C buyer, healthy/pain user, CTV/affiliate, B2B2C/POS, referral/community leader.
- Luôn map segment vào concept BYT: ăn lành, uống sạch, sống yêu thương, membership, đại sứ, điểm/trạm chạm,
  leader/team hoặc liên minh thương hiệu.

Input tôi cung cấp:
- Chat logs / source group names / competitor funnel notes / offer hiện có / sản phẩm/chính sách.

Output bắt buộc:
1. Target Customer Segment Matrix:
   segment_name, core_need, pain_or_trigger, desired_outcome, current_alternative, buying_signals,
   objections, trust_bar, primary_entry_track, secondary_entry_tracks, conversion_path.
2. Segment Scoring:
   ecosystem_match, pain_or_need_urgency, buying_intent, spending_power, reachability,
   referral_multiplier, business_potential, brand_fit, operation_complexity_penalty,
   trust_risk_penalty, final_score, tier.
3. Recommended Group Implications:
   nhóm nên tạo, nhóm nên test, nhóm nên gộp, nhóm không nên tạo.
4. Messaging Implications:
   invite hook, group name angle, avatar cue, content pillars, sale kit fit.
5. BYT Brand Fit:
   growth_loop chính: product_trial, membership, referral, open_point, build_team hoặc brand_alliance;
   brand_role, membership/referral/POS/alliance implication nếu có.
6. Safety:
   allowed promises, avoid claims, spam/trust risks.
7. Evidence:
   trích dẫn hoặc tóm tắt bằng chứng theo nguồn, không lưu thông tin cá nhân nhạy cảm nếu không cần.

Nguyên tắc:
- Người lạ không tham gia nhóm vì thương hiệu trước; họ vào vì lợi ích hoặc vấn đề của họ.
- Brand phải chạy song song: chỉ dùng promise mà Bếp Yêu Thương có quyền nói và có thể thực hiện.
- Không dùng claim y tế, không hứa giảm cân chắc chắn, không hứa thu nhập khủng.
- Nếu thiếu evidence, ghi confidence=low và đề xuất câu hỏi/nghiên cứu bổ sung.
```

## 12. Agent Workflow

Customer Research Agent có thể chạy read/report-first:

```text
input corpus / links / sales notes
-> extract segment signals
-> cluster by need/pain/business role
-> score segment priority
-> produce Target Customer Research Pack
-> recommend create/test/research/reject
-> handoff to Group Strategy Agent
```

Allowed:

- đọc docs/corpus đã được cấp;
- tổng hợp competitor/source notes;
- tạo research pack;
- chấm điểm và nêu confidence;
- đề xuất group implications.

Not allowed:

- tự scan dữ liệu cá nhân ngoài mục đích đã duyệt;
- tự nhắn tin hoặc kéo người;
- coi inference về giới tính/cảm xúc/thu nhập là sự thật;
- tạo segment health/income nhạy cảm rồi auto-approve group.

## 13. Review Cadence

Target Customer Research không phải làm một lần rồi bỏ.

| Thời điểm | Việc cần review |
| --- | --- |
| Trước khi mở nhóm mới | Segment có research pack và score đủ chưa |
| Sau 7 ngày kéo đầu tiên | Join rate, opt-out, retention có chứng minh segment đúng không |
| Sau 2 tuần vận hành | Content/care có tạo intent không |
| Sau 4 tuần | Giữ, gộp, tách, scale hay pause segment |
| Khi có sản phẩm/offer mới | Segment nào hưởng lợi, segment nào không nên đánh |

Segment phải bị hạ tier nếu:

- join rate thấp dù invite pack ổn;
- retention 7 ngày thấp;
- nhiều opt-out/complaint;
- hỏi nhiều nhưng không mua/không làm CTV;
- content không có tín hiệu intent;
- brand phải dùng claim quá rủi ro mới kéo được họ.

## 14. Kết Luận Vận Hành

Target Customer Research là cửa chặn trước khi tạo nhóm. Hệ này chỉ nên lập nhóm khi có:

- tệp khách rõ;
- pain/need thật;
- nguồn tiếp cận hợp lệ;
- lời hứa đủ hấp dẫn nhưng không ảo;
- brand fit;
- content và sale kit đủ chăm;
- metric để chứng minh hoặc kill segment.

Nếu thiếu các điều trên, lưu vào research/watchlist thay vì tạo thêm nhóm rác.
