# PRD MVP - Bếp Yêu Thương / Healthy Community Commerce

Ngày soạn: 2026-05-16  
Trạng thái: Draft v0.1  
Phạm vi: chưa code, ưu tiên thiết kế vận hành và MVP bằng công cụ sẵn có.

## 1. Mục Tiêu MVP

MVP này nhằm chứng minh một hệ thống bán hàng cộng đồng có thể tạo doanh thu lặp lại cho Bếp Yêu Thương/healthy line bằng cách đo và tối ưu toàn bộ hành trình:

Quà/game offline -> data -> group Zalo -> mua lần đầu -> challenge -> membership -> referral/leader.

MVP không cố xây phần mềm hoàn chỉnh ngay. Mục tiêu là tạo một "operating system" tối giản bằng spreadsheet/database nhẹ, form, group Zalo, dashboard và automation cơ bản để vận hành thật, lấy số liệu thật, rồi mới quyết định phần nào cần product hóa.

## 2. Đối Tượng Người Dùng

### Nội bộ

- Founder/owner: xem dashboard, ra quyết định chiến dịch, giá, ưu đãi, scale.
- Marketing/activation: tạo campaign, tổ chức event, kéo data, đo hiệu quả.
- Host/sales: tư vấn, chốt mua chung, mời challenge, mời membership.
- CSKH: follow-up sau mua, ghi feedback, xử lý vấn đề.
- Sản xuất/kho: chuẩn bị sản phẩm, theo dõi batch, tồn kho, hao hụt.

### Bên ngoài

- Khách hàng healthy: nhận quà, tham gia game, mua thử, vào group, tham gia challenge.
- Leader văn phòng/cộng đồng: kéo người tham gia, nhận quyền lợi/hoa hồng/credit.
- KOC nhỏ/affiliate: giới thiệu sản phẩm hoặc chiến dịch.

## 3. Phạm Vi MVP

### Có trong MVP

- CRM khách hàng cơ bản.
- Quản lý chiến dịch/offline activation.
- Quản lý sản phẩm/SKU/FAQ.
- Quản lý đơn hàng cơ bản.
- Gắn nguồn khách, campaign, leader/referral.
- Kịch bản follow-up sau event và sau mua.
- Dashboard conversion và economics cơ bản.
- Knowledge base sản phẩm để sales/CSKH dùng thống nhất.
- Automation nhắc việc/follow-up ở mức đơn giản.

### Chưa có trong MVP

- App riêng cho khách.
- SaaS hóa cho doanh nghiệp khác.
- AI agent tự điều phối nhiều bước.
- Chatbot tư vấn sức khỏe sâu.
- Tự động hoàn tiền, đổi trả, duyệt hoa hồng lớn.
- Tích hợp kho/sản xuất phức tạp.
- Tích hợp đa kênh đầy đủ với Facebook/TikTok/Zalo API.

## 4. Thành Công Được Đo Bằng Gì

MVP được xem là thành công nếu sau 4 tuần có thể trả lời rõ:

- Mỗi event thu được bao nhiêu data?
- Bao nhiêu người scan QR?
- Bao nhiêu người vào group?
- Bao nhiêu người mua lần đầu?
- Bao nhiêu người tham gia challenge?
- Bao nhiêu người mua lại hoặc lên membership?
- Leader nào kéo được data/đơn tốt?
- Chi phí quà và vận hành có tạo lợi nhuận không?
- Khách có phản hồi tốt đủ để scale không?

KPI lõi:

- `data_per_event`
- `qr_scan_rate`
- `group_join_rate`
- `first_purchase_rate`
- `challenge_conversion_rate`
- `repeat_purchase_rate`
- `membership_conversion_rate`
- `leader_generated_revenue`
- `revenue_per_event`
- `gross_profit_per_event`
- `net_profit_per_event`
- `post_purchase_feedback_rate`

## 5. Data Model MVP

### 5.1. Customers

Mục đích: lưu data khách và hành trình chuyển đổi.

Field đề xuất:

- `customer_id`
- `full_name`
- `phone`
- `zalo`
- `gender`
- `age_range`
- `source_type`: event, leader, KOC, referral, content, existing_customer.
- `source_detail`: tên văn phòng, group, campaign, người giới thiệu.
- `campaign_id`
- `leader_id`
- `pain_point`: nhẹ bụng, đẹp da, stress, ngủ kém, giảm thèm ngọt, giữ dáng, khác.
- `first_product_tried`
- `first_order_id`
- `customer_stage`: new, sampled, joined_group, first_buyer, challenge, member, repeat_buyer, leader_candidate.
- `tags`
- `last_contact_at`
- `next_follow_up_at`
- `notes`

### 5.2. Campaigns

Mục đích: đo hiệu quả từng game/event/activation.

Field đề xuất:

- `campaign_id`
- `campaign_name`
- `campaign_type`: gift_box, office_game, mini_party, group_buy, challenge, livestream.
- `location`
- `office_or_community`
- `leader_id`
- `start_date`
- `end_date`
- `target_participants`
- `actual_participants`
- `qr_scans`
- `data_collected`
- `group_joins`
- `first_orders`
- `challenge_orders`
- `membership_orders`
- `gift_cost`
- `operation_cost`
- `revenue`
- `gross_profit`
- `net_profit`
- `lessons_learned`

### 5.3. Products/SKU

Mục đích: chuẩn hóa catalog và thông tin tư vấn.

Field đề xuất:

- `sku`
- `product_name`
- `category`: detox, ginger_shot, nut_milk, smoothie, overnight_oats, healthy_food.
- `ingredients`
- `allowed_claims`
- `avoid_claims`
- `target_customer`
- `usage_instruction`
- `best_time_to_use`
- `unit`
- `shelf_life`
- `cost`
- `price`
- `combo_options`
- `challenge_related`
- `faq_link`

### 5.4. Orders

Mục đích: theo dõi đơn và gắn doanh thu với campaign/leader.

Field đề xuất:

- `order_id`
- `customer_id`
- `campaign_id`
- `leader_id`
- `order_date`
- `channel`: zalo_group, direct_chat, event, livestream, referral, other.
- `items`
- `subtotal`
- `discount`
- `voucher_code`
- `shipping_fee`
- `total`
- `payment_status`
- `fulfillment_status`
- `delivery_note`
- `post_purchase_feedback`
- `next_offer`

### 5.5. Leaders/Affiliates

Mục đích: theo dõi người kéo data/doanh thu.

Field đề xuất:

- `leader_id`
- `leader_name`
- `phone`
- `community`
- `leader_type`: office_leader, KOC, customer_referral, affiliate.
- `status`: prospect, active, paused, blocked.
- `campaigns_supported`
- `data_generated`
- `orders_generated`
- `revenue_generated`
- `reward_type`: cash, voucher, credit, gift, custom.
- `reward_amount`
- `notes`

### 5.6. Follow-Up Tasks

Mục đích: không bỏ sót khách sau event và sau mua.

Field đề xuất:

- `task_id`
- `customer_id`
- `campaign_id`
- `task_type`: call, zalo_message, feedback_check, challenge_invite, membership_invite, complaint_followup.
- `owner`
- `due_date`
- `status`
- `suggested_script`
- `result`
- `next_step`

### 5.7. Knowledge Base

Mục đích: sales, CSKH và bot dùng chung một nguồn thông tin.

Field đề xuất:

- `kb_id`
- `topic`
- `content_type`: FAQ, sales_script, host_script, SOP, policy, product_info.
- `content`
- `approved_by`
- `version`
- `last_updated_at`
- `risk_level`: low, medium, high.

## 6. Workflow MVP

### 6.1. Offline activation -> group -> mua lần đầu

1. Marketing tạo campaign và form QR.
2. Host tổ chức game/hộp quà tại văn phòng/cộng đồng.
3. Khách scan QR và để lại thông tin.
4. Hệ thống tự gắn `campaign_id`, `leader_id`, `source_type`.
5. Host mời khách vào group Zalo.
6. Sales/host gửi nội dung kích hoạt: feedback, story, mua chung, ưu đãi giới hạn.
7. Khách đặt đơn thử/combo.
8. Đơn được ghi vào bảng Orders.
9. Dashboard cập nhật conversion.

### 6.2. Sau mua -> feedback -> challenge

1. Sau mua 1 ngày, hệ thống tạo task hỏi cảm nhận.
2. CSKH ghi feedback và tag pain point.
3. Nếu feedback tốt, sales mời challenge 5-7 ngày.
4. Nếu feedback xấu, tạo ticket xử lý.
5. Nếu khách tham gia challenge, cập nhật stage thành `challenge`.
6. Sau challenge, mời membership hoặc mua lại.

### 6.3. Leader/referral

1. Hệ thống phát hiện khách kéo được nhiều người hoặc có ảnh hưởng trong văn phòng/group.
2. Gắn tag `leader_candidate`.
3. Founder/sales duyệt thành leader chính thức.
4. Cấp mã leader/referral.
5. Các đơn/data sau đó được gắn với leader.
6. Dashboard tính data, đơn, doanh thu và quyền lợi.

### 6.4. Campaign review

1. Sau mỗi event, dashboard tổng hợp data, đơn, doanh thu, chi phí.
2. Marketing ghi lessons learned.
3. Founder quyết định giữ, sửa hoặc dừng format campaign.
4. Insight thắng được đưa vào content và script tiếp theo.

## 7. Automation MVP

### Làm ngay

- Form tự đẩy data vào CRM.
- Tự gắn tag campaign/source nếu data đến từ link riêng.
- Tự tạo follow-up task sau khi có data mới.
- Tự tạo follow-up task sau khi có đơn.
- Dashboard tự tính conversion cơ bản.

### Làm sau khi chạy 1-2 tuần

- AI gợi ý script follow-up theo stage.
- AI tóm tắt feedback sau event.
- AI phân loại pain point từ ghi chú.
- AI gợi ý content angle từ feedback/group chat.

### Chưa làm

- Bot tự tư vấn sức khỏe.
- Agent tự chạy campaign.
- Tự động duyệt hoàn tiền/đền bù.
- Tự động đổi giá hoặc ưu đãi lớn.

## 8. Công Cụ Gợi Ý Cho Giai Đoạn Chưa Code

Các lựa chọn khả thi:

- CRM/database: Google Sheets, Airtable, Lark Base hoặc Notion database.
- Form: Google Form, Tally, Typeform hoặc Lark Form.
- Group/community: Zalo group.
- Automation: n8n hoặc Zapier/Make nếu cần nhanh.
- Dashboard: Looker Studio, Airtable Interface, Lark dashboard hoặc Google Sheets chart.
- AI assistant: ChatGPT project/custom GPT dùng knowledge base đã duyệt.

Khuyến nghị thực dụng: bắt đầu bằng **Google Sheets hoặc Lark Base + Form + Zalo group + dashboard đơn giản**. Chưa cần app riêng.

## 9. Kế Hoạch 4 Tuần

### Tuần 1: Chuẩn hóa nền

- Chốt 5-10 SKU đầu tiên.
- Chuẩn hóa thông tin sản phẩm, claim được phép nói và claim phải tránh.
- Tạo CRM, Campaigns, Orders, Leaders, Follow-Up Tasks.
- Tạo form QR cho campaign.
- Viết script host, sales, CSKH.
- Tạo dashboard conversion bản đầu.

### Tuần 2: Chạy thử nhỏ

- Chạy 3-5 activation/event nhỏ.
- Đo scan QR, data, group join, mua lần đầu.
- Ghi feedback sản phẩm và feedback campaign.
- Rà lại script, offer, form, dashboard.

### Tuần 3: Tối ưu offer và follow-up

- Tối ưu game/quà/offer.
- Thêm flow sau mua: ngày 1, ngày 3, ngày 5-7.
- Bắt đầu mời challenge.
- Tạo báo cáo leader/referral cơ bản.
- AI hỗ trợ tóm tắt feedback và gợi ý content.

### Tuần 4: Scale có kiểm soát

- Chạy batch 10 văn phòng/leader nếu số liệu tuần 2-3 đủ tốt.
- Đo economics: cost/event, revenue/event, gross profit/event.
- Chọn 1-2 campaign format thắng.
- Quyết định tiếp: tăng activation, mở membership, hay tối ưu sản xuất/kho trước.

## 10. Câu Hỏi Cần Chốt Trước Khi Triển Khai

1. Chốt use case đầu tiên là Bếp Yêu Thương hay một brand healthy riêng?
2. Danh sách SKU chính thức trong tháng đầu là gì?
3. Cost, giá bán, gross margin từng SKU là bao nhiêu?
4. Claim sức khỏe nào được phép nói và claim nào phải cấm?
5. Công suất sản xuất/ngày và hạn dùng từng sản phẩm là bao nhiêu?
6. Sẽ chạy activation ở loại địa điểm nào trước: văn phòng, gym, trường học, coworking, cộng đồng cũ?
7. Ai là host/sales/CSKH/sản xuất/giao hàng trong tháng đầu?
8. Dùng công cụ nào làm database chính: Google Sheets, Lark Base, Airtable hay Notion?
9. Chính sách leader/referral tháng đầu là tiền mặt, voucher, credit hay quà?
10. Membership/challenge sẽ bán theo gói 5 ngày, 7 ngày, tháng hay nạp trước?

## 11. Nguyên Tắc Kiểm Soát Rủi Ro

- Không để bot tự tư vấn sức khỏe sâu.
- Mọi claim sức khỏe phải nằm trong knowledge base đã duyệt.
- Mọi ưu đãi lớn, hoàn tiền, đền bù phải có người duyệt.
- Data khách hàng cần phân quyền; không chia file rộng nếu không cần.
- Mỗi campaign phải có mã nguồn riêng để tránh mất attribution.
- Sau mỗi ngày chạy event phải kiểm tra data, đơn, tiền và feedback.

## 12. Tiêu Chuẩn Để Chuyển Sang Giai Đoạn Product Hóa

Chỉ nên bắt đầu product hóa hoặc đóng gói bán ra ngoài khi đạt một số tín hiệu:

- Có ít nhất 1.000-3.000 contact thật với nguồn rõ.
- Có 3-5 campaign format đã chạy lặp lại.
- Biết conversion trung bình từ data -> mua lần đầu -> mua lại.
- Biết unit economics theo event và theo leader.
- Có SOP host/sales/CSKH/kho đủ rõ để người mới làm theo.
- Có case study nội bộ chứng minh tăng doanh thu hoặc giảm thất thoát.
- Có ít nhất 3 doanh nghiệp khác có pain point tương tự và sẵn sàng trả tiền setup.
