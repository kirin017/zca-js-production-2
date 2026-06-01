# Business Inventory And Knowledge Base Registry

Tài liệu này định nghĩa kho business inventory cho Bếp Yêu Thương khi vận hành Zalo Community OS. Nếu
`Zalo Operating Library Registry` trả lời "account/group/customer/data đang ở đâu", thì tài liệu này trả lời "ta đang có
gì để bán, chăm, tặng, triển khai, hợp tác và nói với khách".

## 1. Vì Sao Cần Kho Này

Bot sale/CSKH, content bot, group engagement bot và nhân viên không được tự bịa sản phẩm, giá, chính sách hoặc quyền lợi.
Mọi câu trả lời liên quan tới sản phẩm, sức khỏe, giá, voucher, membership, hoa hồng, đối tác, đổi trả, giao hàng hoặc
chương trình phải lấy từ kho đã duyệt.

Nguồn trong các đoạn chat cho thấy hệ Bếp Yêu Thương đang có nhiều lớp tài sản:

- brand concept gốc: `TỔNG QUAN BẾP YÊU THƯƠNG.docx` định nghĩa BYT là hệ F&B healthy, dinh dưỡng chủ động, cộng đồng
  B2B2C, membership, đại sứ, điểm/trạm chạm và liên minh thương hiệu;
- sản phẩm lõi: sữa hạt/Giọt Lành, ginger shot, detox, enzim, overnight oats, set Ban Mai/Bình Minh/Mặt Trời, cơm gạo
  lứt, trứng nướng thảo mộc, trái cây gọt sẵn, smoothie, nước ép;
- sản phẩm phễu: set thử, voucher, quà nhỏ, hộp quà bí mật, thẻ hội viên, QR feedback/referral;
- chương trình: thử thách 3-7 ngày, mini game, mở khóa quà, mua chung, membership, leader gift, activation;
- chính sách: giá trải nghiệm, mua nhóm, tích điểm, referral, CTV/affiliate, leader, mở thẻ, mở điểm, điểm gom, đổi trả;
- đối tác: spa, gym, yoga, cafe, văn phòng, chung cư, chủ cộng đồng, KOC, leader, điểm bán, đối tác liên minh thương hiệu;
- asset: menu, checklist, FAQ, video hướng dẫn, landing, QR, POSM, content leader copy-paste, dashboard.

## 2. Các Kho Lõi

| Registry | Vai trò |
| --- | --- |
| `Product And SKU Library` | Sản phẩm, SKU, thành phần, cách dùng, bảo quản, giá/cost, claim được nói và claim phải tránh |
| `Offer And Pricing Library` | Combo, giá trải nghiệm, voucher, gói tháng, membership, bundle, thanh toán, margin và điều kiện áp dụng |
| `Policy And Guardrail Library` | Giao hàng, đổi trả, hoàn tiền, voucher, membership, health claim, income claim, opt-out, partner policy |
| `Program And Campaign Library` | Challenge, mini game, tặng quà, hộp quà leader, activation, membership, referral, mua chung |
| `Partner And Leader Library` | Đối tác, leader, KOC, CTV, affiliate, điểm gom, đại lý, quyền lợi, hoa hồng, tracking, trạng thái |
| `Asset And Rights Library` | Ảnh, video, feedback, POSM, menu, checklist, landing, QR, quyền sử dụng, version và kênh được phép dùng |
| `Sales Script And FAQ Library` | Script tư vấn, FAQ rào cản, objection handling, kịch bản chăm theo stage/entry track |
| `Operations And Fulfillment Library` | Batch sản xuất, tồn kho, hạn dùng, QC, đóng gói lạnh, tuyến giao, incident và năng lực cung ứng |

Rule: các kho này là source-of-truth cho lời tư vấn, offer, content và bot answer. `Data Library` chỉ index file/log/output;
business inventory mới là nội dung đã duyệt để dùng.

## 3. Product And SKU Library

Product/SKU Library dùng cho bot trả lời đúng sản phẩm, content bot viết đúng claim, sale chọn đúng combo và production biết
cần chuẩn bị gì.

Field tối thiểu:

| Field | Ý nghĩa |
| --- | --- |
| `product_id` / `sku` | ID sản phẩm/SKU |
| `product_name` | Tên thương mại |
| `category` | detox, ginger_shot, nut_milk, smoothie, overnight_oats, healthy_food, gift_set, membership_card |
| `description_short` | Mô tả ngắn để bot/sale dùng |
| `ingredients` | Thành phần cần công khai |
| `allergen_notes` | Lạc, đậu nành, sữa, mật ong, trứng hoặc chất cần cảnh báo |
| `allowed_claims` | Câu được nói, ví dụ hỗ trợ thói quen, bữa phụ, giảm ngọt |
| `avoid_claims` | Không chẩn đoán/chữa bệnh/giảm cân thần tốc |
| `target_customer` | Tệp phù hợp |
| `usage_instruction` | Cách dùng |
| `best_time_to_use` | Sáng, bữa phụ, trước/sau tập, buổi tối nếu phù hợp |
| `storage_instruction` | Bảo quản lạnh/khô, sau mở nắp |
| `shelf_life` | Hạn dùng |
| `unit` | Chai, set, hộp, thẻ |
| `cost` | Cost nội bộ |
| `retail_price` | Giá niêm yết |
| `approved_price_refs` | Link sang Offer/Pricing |
| `combo_options` | Combo/set liên quan |
| `challenge_related` | Challenge/lộ trình liên quan |
| `faq_link` | FAQ/sale script liên quan |
| `active_status` | draft, approved, active, paused, retired |
| `approved_by`, `approved_at` | Audit |

Các nhóm sản phẩm nên có trong P1:

| Nhóm | Ví dụ từ corpus | Ghi chú vận hành |
| --- | --- | --- |
| Entry/trial | ginger shot, detox 19k/20k, set 1-3 ngày | Dễ vào, dùng để kéo feedback/data |
| Core combo | detox giảm cân, đẹp da, ngủ ngon, văn phòng, gymer, eat clean | Cần guardrail claim sức khỏe |
| Repeat/subscription | combo tuần, gói 7/14/30 ngày, membership | Gắn retention và follow-up chu kỳ |
| Gift set | set 5/10/20/30, set khách cũ, set VVIP | Cần batch, QR, tracking, người nhận |
| Partner/leader set | set đại lý/leader, card Healthy Leader, QR riêng, checklist rủ team | Gắn Partner/Leader Library |
| Phễu thương hiệu | Giọt Lành, Ban Mai, thẻ hội viên, set Ban Mai gom đơn | Gắn offer, referral và campaign |

### BYT Product Anchors Từ Brand Concept

Các nhóm sản phẩm dưới đây nên được tạo thành record P1 nếu vận hành Zalo đã dùng để chào, chăm hoặc bán:

| Product family | Ví dụ | Lưu ý inventory |
| --- | --- | --- |
| Nut milk / Giọt Lành | sữa hạt, Giọt Lành | Cần ingredient, allergen, shelf life, cold storage, daily limit nếu gắn thẻ |
| Morning set | Ban Mai, Bình Minh, Mặt Trời, trứng nướng thảo mộc, cơm gạo lứt, trái cây gọt sẵn | Cần combo options, target customer, delivery window |
| Functional beverage soft-claim | ginger shot, detox, detox extra, enzim, juice, smoothie | Cần health claim guardrail và nhóm không nên dùng |
| Healthy meal / portion pack | cơm gạo lứt, gói ngày/tuần/tháng, đồ chia định lượng, hút chân không, cấp đông | Cần production batch, storage, fulfillment capacity |
| Future convenience pack | nut mix, bột sữa hạt, smoothie cấp đông, rau củ cấp đông | Có thể `draft`, chưa cho bot bán nếu chưa approved |

## 4. Offer And Pricing Library

Offer không nên bắn đại trà. Mỗi offer phải gắn stage, entry track, sản phẩm, margin, điều kiện, thời hạn và policy.

Field tối thiểu:

| Field | Ý nghĩa |
| --- | --- |
| `offer_id` | ID offer |
| `offer_name` | Tên offer |
| `offer_type` | trial, voucher, combo, bundle, group_buy, subscription, membership, referral_credit, partner_package |
| `target_stage` | lead_cold, lead_warm, lead_hot, first_buyer, repeat_buyer, member, advocate, leader_candidate, partner |
| `entry_track` | DEAL, HEALTHY, PAIN, FAMILY, BUSINESS, B2B2C, COMMUNITY |
| `product_refs` | Product/SKU liên quan |
| `price` | Giá bán |
| `cost_basis` | Cost hoặc range cost |
| `gross_margin_target` | Biên lợi nhuận kỳ vọng |
| `eligibility_rule` | Ai được nhận |
| `expiry_rule` | Hạn offer |
| `voucher_or_qr_ref` | Mã voucher/QR nếu có |
| `payment_terms` | Thanh toán nếu là gói dịch vụ/campaign |
| `policy_refs` | Chính sách áp dụng |
| `approved_channels` | Zalo group, private bot, event, partner, TikTok, Facebook, Shopee... |
| `approval_status` | draft, approved, active, paused, retired |

Ví dụ offer từ corpus:

- giá niêm yết 35k, giá trải nghiệm 20k, giới thiệu 3 người vẫn giữ giá 20k;
- ginger shot 9k, detox 19k, bộ test 3 ngày;
- thẻ Giọt Lành 199k, thẻ Ban Mai 249k, set Ban Mai gom đơn 60k;
- 3 gói B2B campaign: kích hoạt thị trường, tăng trưởng có kiểm soát, tổng lực leader;
- mua chung 3/5 người giảm giá, credit x2 nếu không rút tiền mặt;
- membership Silver/Gold/Diamond/Ambassador.

### BYT Membership Card Records

Các thẻ từ `TỔNG QUAN BẾP YÊU THƯƠNG.docx` phải được nhập như `Offer And Pricing Library` records, không để trong prompt
rời. Trạng thái mặc định khi mới import là `draft/current_planned` cho tới khi owner business duyệt.

| Offer record | Giá trong DOCX | Quyền lợi trong DOCX | Bot/sale chỉ được nói khi |
| --- | ---: | --- | --- |
| `byt_card_giot_lanh_yeu_thuong` | 199.000đ | Mua sữa hạt trọn đời 15.000đ/chai, định mức 1 chai/ngày, giá niêm yết 25.000đ/chai | `approval_status=active`, có rule định mức và fulfillment |
| `byt_card_ban_mai_thuc_giac` | 249.000đ/năm | Mua set Ban Mai 55.000đ/set, giá niêm yết 75.000đ/set | `approval_status=active`, có SKU set Ban Mai |
| `byt_card_binh_minh_ruc_ro` | 299.000đ/năm | Mua set Bình Minh 65.000đ/set, giá niêm yết 90.000đ/set | `approval_status=active`, có SKU set Bình Minh |
| `byt_card_mat_troi_be_con` | 199.000đ/năm | Mua set Mặt Trời 49.000đ/set, giá niêm yết 65.000đ/set | `approval_status=active`, có guardrail cho trẻ em/phụ huynh |

Rule: mọi hoa hồng mở thẻ, mở điểm hoặc quyền lợi leader trong DOCX là policy dự kiến. Phải đưa vào
`Policy And Guardrail Library` và có version trước khi dùng cho CTV/leader/POS.

## 5. Policy And Guardrail Library

Policy Library là lớp chặn bot/content/sale trước khi trả lời hoặc gửi offer.

Nhóm policy tối thiểu:

| Policy | Nội dung cần có |
| --- | --- |
| `health_claim_policy` | Câu được nói/cấm nói, case phải hỏi thêm hoặc handoff |
| `pricing_policy` | Giá niêm yết, giá trải nghiệm, giá CTV, giá sỉ, giá partner |
| `voucher_policy` | Điều kiện dùng voucher, expiry, không cộng dồn nếu cần |
| `shipping_policy` | Phạm vi ship, phí ship, giao lạnh, giao lại/chờ |
| `refund_exchange_policy` | Đổi trả/hoàn tiền/đổi sản phẩm và điều kiện |
| `membership_policy` | Hạng member, quyền lợi, điểm, nâng hạng, hết hạn |
| `referral_policy` | Mã giới thiệu, credit, thưởng, điều kiện ghi nhận |
| `ctv_affiliate_policy` | Hoa hồng, payout, sale kit, nội dung được dùng, điều cấm |
| `partner_policy` | Revenue share, co-brand, vùng, độc quyền, dashboard, hợp đồng |
| `point_of_experience_policy` | QR, banner, sample, staff script, mã điểm, dữ liệu khách, đối soát, dừng hợp tác |
| `brand_alliance_policy` | Đăng deal, trách nhiệm sản phẩm partner, data rights, bán chéo, tranh chấp |
| `income_claim_policy` | Cách nói về kiếm thêm, tránh hứa thu nhập khủng |
| `content_rights_policy` | Ảnh/video/feedback nào được dùng, kênh nào, thời hạn nào |

Rule:

- Health/income claim mới cần human review.
- Bot không tự tạo ưu đãi ngoài `Offer And Pricing Library`.
- Khi khách có bệnh nền, mang thai, dị ứng, dùng thuốc hoặc phản ứng xấu: ưu tiên hỏi thêm/handoff, không chốt nhanh.
- Điều kiện chương trình phải rõ, không dùng game/quà để gây hiểu nhầm.

## 6. Program And Campaign Library

Program/Campaign Library chứa các chương trình có luật chơi, tài nguyên, người phụ trách và KPI.

Field tối thiểu:

| Field | Ý nghĩa |
| --- | --- |
| `program_id` | ID chương trình |
| `program_name` | Tên chương trình |
| `program_type` | challenge, mini_game, mini_event, gift_campaign, group_buy, membership, referral, leader_activation, partner_activation |
| `business_goal` | data, first_order, repeat, CTV, partner, referral, brand trust |
| `target_segment` | Tệp tham gia |
| `entry_track` | Track liên quan |
| `offer_refs` | Offer được dùng |
| `product_refs` | Sản phẩm/set liên quan |
| `policy_refs` | Chính sách cần áp dụng |
| `asset_refs` | Bài, ảnh, QR, landing, POSM, checklist |
| `group_refs` | Nhóm Zalo hoặc group blueprint liên quan |
| `partner_refs` | Đối tác/leader nếu có |
| `reward_rule` | Quà, voucher, điểm, credit, hoa hồng |
| `tracking_rule` | QR, mã leader, form, dashboard |
| `schedule` | Thời gian chạy |
| `kpi` | Data, feedback, đơn, leader, retention, revenue |
| `status` | draft, approved, active, paused, completed, retired |

Program P1 nên có:

- `Trial Gift / Quà trải nghiệm`: kéo data, xin feedback, mời mua nhóm;
- `Mini Event / Workshop nhỏ`: giới thiệu chương trình, kéo QR nhóm, tạo trust và chốt set thử/CTV/partner lead;
- `Challenge 3-7 ngày`: check-in, tạo niềm tin, chuyển sang combo;
- `Mua Chung / Gom Đơn`: tạo group buying và repeat;
- `Membership / Tích điểm`: giữ khách, quyền lợi định kỳ;
- `Leader Gift / Hộp quà bí mật`: kích hoạt leader, QR riêng, content kit;
- `Partner Activation`: spa/gym/yoga/cafe/văn phòng/chung cư.
- `Brand Alliance Activation`: chủ thương hiệu/chủ cộng đồng có sản phẩm hoặc tệp khách phù hợp, có rule data/deal rõ.

## 7. Partner And Leader Library

Partner/Leader Library là nơi quản lý người/cộng đồng có thể phân phối qua niềm tin.

Field tối thiểu:

| Field | Ý nghĩa |
| --- | --- |
| `partner_id` | ID đối tác/leader |
| `partner_type` | community_partner, member_leader, loyal_customer, CTV, affiliate, KOC, point_of_sale, strategic_partner |
| `name` | Tên người/đơn vị |
| `zalo_uid` / `customer_id` | Link với Customer Library nếu có |
| `community_or_channel` | Cộng đồng/kênh họ có |
| `segment_fit` | Gym, spa, văn phòng, mẹ bỉm, healthy, doanh nhân... |
| `relationship_tier` | A, B, C hoặc VVIP |
| `leader_score` | 0-100 |
| `capability_tags` | kéo nhóm, host event, quay/chụp, bán online, có điểm bán |
| `assigned_set_type` | set 5, set 10, set 20, set 30, set leader, set khách cũ, set VVIP |
| `referral_code` / `qr_ref` | Tracking |
| `commission_policy_ref` | Chính sách hoa hồng |
| `development_plan_ref` | Kế hoạch phát triển profile/group/POS nếu đang active |
| `content_kit_ref` | Bộ content được cấp |
| `dashboard_ref` | Dashboard mini nếu có |
| `lifecycle_stage` | candidate, gift_planned, gift_sent, feedback_collected, group_activated, promoted_to_leader, active, paused |
| `owner_user` | Người chăm |
| `payout_status` | not_applicable, pending, paid, disputed |
| `risk_notes` | Claim sai, spam, chất lượng thấp, conflict |

Rule:

- Khách hài lòng mới mời referral/leader khi đánh theo track người dùng.
- Track kiếm tiền online/CTV có thể vào thẳng, nhưng phải dùng policy thu nhập an toàn, không hứa quá đà.
- Trả thưởng nên gắn retention/repeat/community quality, không chỉ số đơn đầu.
- Strategic partner cần policy riêng: co-brand, vùng, dashboard, hợp đồng, asset rights.
- Điểm/trạm chạm cần mã điểm, QR, vật phẩm đặt tại điểm, vị trí đặt, người phụ trách, data source rule và đối soát trước
  khi ghi nhận quyền lợi.
- Brand alliance partner chỉ được đăng deal/sản phẩm/chính sách hợp tác trong phạm vi đã duyệt; BYT không chịu trách
  nhiệm thay cho sản phẩm/dịch vụ partner nếu không có thỏa thuận riêng.

## 8. Asset And Rights Library

Asset Library không chỉ lưu file. Nó phải lưu quyền dùng, claim, kênh và version.

Field tối thiểu:

| Field | Ý nghĩa |
| --- | --- |
| `asset_id` | ID asset |
| `asset_type` | photo, video, menu, checklist, FAQ, landing, QR, POSM, feedback, training, script |
| `source` | AI-generated, brand-owned, customer UGC, partner, stock/licensed |
| `rights_scope` | Kênh được dùng, thời hạn, có cần xin phép không |
| `related_product_refs` | Sản phẩm liên quan |
| `related_offer_refs` | Offer liên quan |
| `related_program_refs` | Chương trình liên quan |
| `allowed_channels` | Zalo, Facebook, TikTok, Shopee, YouTube, website, partner channel |
| `claim_notes` | Claim có trong asset |
| `approval_status` | draft, needs_review, approved, rejected, retired |
| `version` | Version |
| `performance_summary` | Nếu đã dùng |

Asset quan trọng trong corpus:

- QR feedback/referral/leader;
- card Healthy Leader, checklist rủ team, một-page chính sách cộng tác;
- menu healthy, checklist, PDF quà tặng;
- content leader copy-paste: caption, story, inbox, FAQ;
- video training leader, video hướng dẫn chăm sóc sức khỏe;
- POSM điểm gom: menu mini, QR, bảng hướng dẫn;
- feedback/UGC có xin phép.

## 9. Operations And Fulfillment Library

Vì sản phẩm là đồ uống/đồ ăn có hạn dùng và giao lạnh, bot/sale không nên chốt nếu không biết khả năng cung ứng.

Kho vận hành tối thiểu:

| Record | Dùng để làm gì |
| --- | --- |
| `Production Batch` | Ngày sản xuất, SKU, số lượng, hạn dùng, QC |
| `Inventory Ledger` | Tồn hiện tại, đã reserve, đã bán, hủy/hỏng |
| `Cold Delivery Plan` | Tuyến giao, bao bì lạnh, đá gel, thùng giữ nhiệt |
| `Gift Set Assembly` | Set 5/10/20/30, set leader, set VVIP, thành phần và tình trạng đóng gói |
| `Incident Log` | Giao trễ, hỏng, thiếu, phản hồi xấu, đổi trả |

Rule:

- Offer chỉ active khi inventory/capacity đủ.
- Sản phẩm nhạy cảm/hạn dùng ngắn phải có ngày sản xuất/hạn dùng rõ.
- Nếu production/inventory không chắc, bot chỉ tạo task xác nhận, không chốt chắc chắn.

## 10. Retrieval Flow Cho Bot

```text
customer message
-> identify intent: product, price, policy, program, partner, support
-> retrieve Customer Library context
-> retrieve Business Inventory:
   Product/SKU + Offer + Policy + Program + Asset/Sales Script
-> run guardrail:
   health claim, income claim, eligibility, inventory, consent
-> answer with approved info or ask/handoff
-> log source refs into Care Interaction Log / Data Library
```

Bot trả lời tốt khi mỗi câu có `source_ref` rõ. Nếu thiếu dữ liệu, bot phải nói theo hướng kiểm tra lại hoặc chuyển human,
không tự bịa.

## 11. Quan Hệ Với Các Thư Viện Zalo

| Zalo library | Cần business inventory nào |
| --- | --- |
| Account Library | Role account quyết định được dùng policy/offer/script nào |
| Group Library | Mỗi group blueprint phải link offer, program, policy, asset và script phù hợp |
| Customer Library | Customer state quyết định offer, program, sale kit, policy/handoff |
| Data Library | Index version/source của product sheet, policy sheet, offer sheet, asset và report |

Ví dụ:

```text
Customer asks price in "Giảm Cân Cùng Nhau"
-> Customer Library: PAIN/weight, warm, no opt-out
-> Group Library: PAIN group, health-safe mode
-> Product Library: detox combo approved
-> Offer Library: 3-day trial or 7-day challenge
-> Policy Library: health claim + shipping + refund
-> Sales Script Library: PAIN warm reply
-> bot replies + logs source refs
```

## 12. MVP Thứ Tự Build Kho

P1 không cần đủ hệ ERP. Nên build theo thứ tự:

1. `Product And SKU Library` cho sản phẩm/set đang bán thật.
2. `Policy And Guardrail Library` cho health claim, giá, ship, đổi trả, voucher, referral/CTV.
3. `Offer And Pricing Library` cho trial, combo, membership, CTV/partner package.
4. `Program And Campaign Library` cho challenge, mua chung, leader gift, membership.
5. `Partner And Leader Library` cho leader/CTV/đối tác/điểm gom đang chăm.
6. `Asset And Rights Library` cho ảnh/video/menu/checklist/QR/POSM/content kit.
7. `Operations And Fulfillment Library` tối thiểu để biết tồn, hạn dùng, khả năng giao.
8. Nối tất cả vào Zalo Operating Library Registry và bot retrieval.
