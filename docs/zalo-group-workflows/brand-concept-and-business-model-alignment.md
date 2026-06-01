# Brand Concept And Business Model Alignment

Tài liệu này chốt cách hiểu thương hiệu Bếp Yêu Thương trong hệ `docs/zalo-group-workflows/`. Nguồn đầu vào là file
`TỔNG QUAN BẾP YÊU THƯƠNG.docx` tại repo root. Các workflow Zalo phải dùng tài liệu này làm lớp brand context trước khi
thiết kế nhóm, đặt tên nhóm, viết lời mời, chăm nội dung, sale kit hoặc bot trả lời khách.

## 1. Brand Definition

Bếp Yêu Thương là thương hiệu chăm sóc, đào tạo và hỗ trợ sức khỏe chủ động cho cộng đồng thông qua dinh dưỡng lành
mạnh, đồ ăn - đồ uống healthy và lối sống yêu thương.

Bếp Yêu Thương không chỉ bán từng sản phẩm ăn uống. BYT xây dựng một hệ sinh thái cộng đồng, nơi khách hàng, đại sứ,
leader, điểm bán và đối tác liên minh cùng tham gia vào hành trình:

```text
Ăn lành hơn
-> Uống sạch hơn
-> Sống khỏe hơn
-> Yêu thương bản thân và cộng đồng hơn
```

Thông tin brand canonical:

| Hạng mục | Nội dung |
| --- | --- |
| Tên thương hiệu | Bếp Yêu Thương |
| Slogan | Ăn lành - Uống sạch - Sống yêu thương |
| Lĩnh vực | F&B healthy, dinh dưỡng chủ động, cộng đồng chăm sóc sức khỏe |
| Mô hình kinh doanh | B2B2C: Business to Business to Community/Customer |
| Brand role | Bếp nhà tử tế + community host + partner network, không phải chợ deal hoặc hệ tuyển CTV thuần túy |

## 2. Ba Trụ Cột Brand

| Trụ cột | Ý nghĩa | Zalo group phải phản ánh |
| --- | --- | --- |
| Sản phẩm healthy tiện lợi hằng ngày | Sữa hạt, set bữa sáng, detox, ginger shot, bữa phụ, gói ăn lành | Nhóm phải có sản phẩm thật, ảnh thật, lịch gom, cách dùng, bảo quản, feedback |
| Cộng đồng chăm sóc sức khỏe chủ động | Nhóm theo nhu cầu ăn lành, giảm cân mềm, gia đình, văn phòng, kiếm thêm, điểm bán | Nhóm không chỉ đăng bán; phải có care rhythm, challenge, hỏi đáp, cộng đồng có giá trị |
| Đào tạo, đồng hành, cá nhân hóa | Lộ trình cá nhân, menu, coaching, nhắc nhở, chuyên gia khi phù hợp | Bot/content phải hỏi mục tiêu, tư vấn trong guardrail, không claim y tế quá mức |

## 3. Không Được Thu Hẹp Brand Thành Một Track

Các docs trước đây dùng nhiều ngôn ngữ `DEAL`, `HEALTHY`, `BUSINESS`, `B2B2C`. Các track này vẫn đúng, nhưng chỉ là cửa
vào. Không track nào được đại diện cho toàn bộ BYT.

| Nếu chỉ nhìn BYT như | Rủi ro | Cách sửa |
| --- | --- | --- |
| Nhóm săn sale | Hút tệp quá nhạy giá, giảm trust, khó membership/repeat | Deal phải dẫn sang trải nghiệm, thẻ, repeat, referral |
| Nhóm healthy chung chung | Chuyển đổi chậm, nội dung loãng, thiếu CTA | Healthy phải gắn sản phẩm, menu, lộ trình, nhóm nhu cầu cụ thể |
| Hệ tuyển CTV | Dễ bị so sánh đa cấp, rủi ro income claim | CTV là một role sau trust hoặc một track riêng có chính sách rõ |
| Điểm bán/đại lý | Dễ thành bán sỉ thiếu brand care | Điểm bán là trạm chạm, QR cộng đồng, trải nghiệm, đối soát rõ |
| Community branding | Đông nhưng không bán được | Community phải có vòng lặp sản phẩm, membership, referral, event, care |

Rule: mọi Target Group Blueprint phải nói rõ nhóm đó phục vụ vòng lặp nào của BYT, không chỉ nói "nhóm này thuộc cluster
nào".

## 4. Growth Model Canonical

Mô hình tăng trưởng của BYT:

```text
Sản phẩm tốt
-> Người quen trải nghiệm
-> Trở thành đại sứ
-> Mở thẻ
-> Mở điểm
-> Xây nhóm
-> Bán hàng
-> Giới thiệu
-> Tái mua
-> Lan tỏa tiếp
```

Năm vòng lặp cần được đo trong Zalo Operating:

| Loop | Mục tiêu | Dữ liệu cần lưu |
| --- | --- | --- |
| Product trial | Người dùng thử sản phẩm thật | trial source, product, feedback, repeat signal |
| Membership | Khách mua thẻ để dùng ưu đãi dài hạn | membership card, start date, usage/repeat, eligibility |
| Referral | Khách, đại sứ, leader giới thiệu người khác | referrer, referral code/QR, referred customer, conversion |
| Open points | Mở điểm quảng bá/trải nghiệm qua shop, văn phòng, cộng đồng | point code, QR, asset placed, scans, orders, disputes |
| Build teams | Leader xây đội sale/affiliate hoặc nhóm khách riêng | leader level, team/group refs, sale kit, revenue, compliance |

## 5. Audience Layers

| Layer | Vai trò trong hệ BYT | Zalo implication |
| --- | --- | --- |
| Direct customer | Mua thử, mua lại, dùng sản phẩm hằng ngày | Buyer care, menu, lịch gom, feedback, repeat |
| Membership customer | Mua thẻ để dùng ưu đãi dài hạn | Membership group/track, usage reminder, renewal, referral |
| Brand ambassador | Khách thích sản phẩm và lan tỏa tự nhiên | Đại sứ, UGC, referral mềm, quyền lợi rõ |
| Sale/affiliate/leader | Phát triển doanh thu, mở nhóm, mở đội | Business group, sale kit, training, dashboard, compliance |
| Point of experience/POS | Trạm chạm offline: QR, banner, sample, điểm gom/nhận | POS group, QR tracking, staff script, đối soát |
| Brand alliance partner | Chủ thương hiệu/sản phẩm/cộng đồng hợp tác bán chéo | Alliance group, deal rule, data/privacy, dispute policy |

## 6. Product And Membership Anchors

Các sản phẩm và thẻ dưới đây là brand anchors từ file tổng quan. Chỉ dùng để thiết kế inventory và flow; giá/chính sách
vẫn phải được duyệt trong `Business Inventory Registry` trước khi bot/sale sử dụng như offer active.

### Product Anchors

| Nhóm sản phẩm | Ví dụ |
| --- | --- |
| Đồ uống healthy | Sữa hạt, Giọt Lành, ginger shot, detox, detox extra, enzim, nước ép, smoothie |
| Bữa sáng/bữa phụ | Set ăn sáng healthy, trứng nướng thảo mộc, cơm gạo lứt, overnight oats, trái cây gọt sẵn |
| Bữa ăn/lộ trình | Suất cơm gạo lứt, gói ngày/tuần/tháng, thực phẩm chia định lượng/hút chân không/cấp đông |
| Gift/leader/POS | Set trải nghiệm, hộp quà leader, POSM, QR, menu mini, checklist |
| Giai đoạn sau | Nut mix, bột sữa hạt, smoothie cấp đông, rau củ cấp đông, lộ trình cá nhân hóa |

### Membership Card Anchors

| Thẻ | Giá trong DOCX | Quyền lợi trong DOCX | Entry Promise |
| --- | ---: | --- | --- |
| Giọt Lành Yêu Thương | 199.000đ | Mua sữa hạt trọn đời 15.000đ/chai, định mức 1 chai/ngày, giá niêm yết 25.000đ/chai | Bắt đầu uống sạch hơn mỗi ngày |
| Ban Mai Thức Giấc | 249.000đ/năm | Mua set Ban Mai 55.000đ/set, giá niêm yết 75.000đ/set | Bữa sáng gọn nhẹ, đủ chất, lành mạnh |
| Bình Minh Rực Rỡ | 299.000đ/năm | Mua set Bình Minh 65.000đ/set, giá niêm yết 90.000đ/set | Đánh thức cơ thể bằng bữa sáng lành mạnh và giàu năng lượng |
| Mặt Trời Bé Con | 199.000đ/năm | Mua set Mặt Trời 49.000đ/set, giá niêm yết 65.000đ/set | Bữa sáng nhỏ xinh, sạch lành và yêu thương cho bé |

Guardrail: bảng trên là `draft/current planned` theo DOCX. Không để bot tự báo giá nếu record trong
`Offer And Pricing Library` chưa `approved` hoặc đã hết hạn.

## 7. Zalo Group Role In Brand System

BYT dùng Zalo group để phát triển cộng đồng, chăm khách và hỗ trợ đội sale. Nhóm Zalo không phải mục tiêu cuối; nhóm là
hạ tầng để tạo trust, data, repeat và phân phối qua cộng đồng.

Các cụm group canonical:

| Cụm | Vai trò |
| --- | --- |
| Ăn lành - sống khỏe | Nuôi trust, menu, challenge, giáo dục nhẹ, dẫn vào sản phẩm phù hợp |
| Sản phẩm và deal | Tạo trial, gom đơn, combo, lịch mua lặp lại |
| Membership | Chăm người mua thẻ, nhắc quyền lợi, tăng tần suất dùng và renewal |
| Kiếm tiền/CTV/affiliate | Tuyển và kích hoạt người bán/giới thiệu có chính sách rõ |
| Điểm bán/trạm chạm | QR, điểm nhận/gom, POSM, staff script, đối soát nguồn đơn |
| Liên minh thương hiệu | Kết nối chủ sản phẩm, chủ cộng đồng, đối tác bán chéo |
| Đại sứ/cộng đồng khách | Referral, feedback, UGC, tri ân, lan tỏa brand |

Leader có thể có nhóm riêng, nhưng nhóm riêng vẫn phải dùng thông tin sản phẩm, deal, chính sách, ảnh và claim từ BYT
đã duyệt. Leader không được tự nhận là nhân sự, đại lý độc quyền hoặc đại diện chính thức nếu chưa có xác nhận.

## 8. Brand Voice And Trust Guardrails

### Nên nói

- Ăn lành, uống sạch, sống yêu thương.
- Bữa sáng/bữa phụ tiện hơn, sạch hơn, dễ duy trì hơn.
- Sản phẩm hỗ trợ lối sống lành mạnh.
- Có thể dùng như lựa chọn healthy hằng ngày.
- Có menu, lịch gom, QR, feedback, chính sách rõ.
- Nếu có bệnh lý, dị ứng, mang thai, sau sinh hoặc dùng thuốc, nên hỏi chuyên gia/bác sĩ trước khi dùng thường xuyên.

### Không nên nói

- Sản phẩm chữa bệnh, điều trị bệnh hoặc thay thế thuốc.
- Cam kết giảm cân, hết mất ngủ, khỏi mỡ máu, khỏi gan nhiễm mỡ, khỏi tiểu đường.
- Thu nhập khủng, không làm vẫn có tiền, chắc chắn có đơn.
- Độc quyền, nhượng quyền, đại lý chính thức nếu chưa có policy.
- Gửi bare link nhóm, phủ định kiểu "không lừa đảo/không đa cấp" trong hook lạnh.
- Dùng data/ảnh/feedback khách hoặc partner khi chưa có quyền.

## 9. Implication Cho Các Workflow Zalo

| Workflow | Cập nhật bắt buộc theo brand concept |
| --- | --- |
| Target Customer Research | Segment phải chấm `brand_fit` theo BYT: sản phẩm healthy tiện lợi, cộng đồng, membership, B2B2C |
| Group Architecture | Mỗi nhóm phải map vào ít nhất một loop: trial, membership, referral, open point, build team |
| Naming Strategy | Tên nhóm với khách lạnh vẫn theo lợi ích, nhưng phải có đường dẫn về BYT sau khi trust đủ |
| Group Identity | Avatar/description phải gợi được bữa ăn, đồ uống, cộng đồng, trạm chạm hoặc cơ hội hợp tác thật |
| Invite Pack | Message phải nêu giá trị cụ thể, không làm BYT giống chợ spam hoặc hệ tuyển tuyến |
| Owned Group Care | Content phải cân bằng sản phẩm thật, lối sống, cộng đồng, membership, feedback và CTA |
| Sale Kit | Cần thêm kit mở thẻ membership, đại sứ referral, điểm/trạm chạm và liên minh thương hiệu |
| Business Inventory | Membership, chính sách mở điểm, QR, POSM, commission và guardrail phải versioned/approved |
| Leader/POS | Leader/POS là trust bridge và trạm chạm, không chỉ là người kéo nhóm hoặc người bán sỉ |
| Agent Runner | Agent phải đọc Brand Alignment trước khi gen group plan/content/sale kit để tránh lệch concept |

## 10. Review Rule

Khi có tài liệu brand mới, policy mới hoặc offer mới:

1. Cập nhật file này trước.
2. Cập nhật `Business Inventory Registry` nếu có sản phẩm, giá, policy hoặc quyền lợi mới.
3. Cập nhật Group Blueprint/Naming/Sale Kit tương ứng.
4. Không để bot hoặc agent tự suy diễn giá, quyền lợi, claim hoặc vai trò partner từ DOCX thô.

Done khi các docs downstream không còn mô tả BYT như một nhóm săn sale, shop healthy đơn lẻ hoặc hệ tuyển CTV thuần túy.
