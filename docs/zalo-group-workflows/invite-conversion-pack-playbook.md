# Invite Conversion Pack Playbook

Playbook này mô tả cách thiết kế và đo gói lời mời kéo người vào nhóm Zalo. Mục tiêu là tăng tỷ lệ vào nhóm đúng tệp,
không chỉ tăng số member ảo.

## 1. Nguyên Tắc

Một lời mời hiệu quả không phải chỉ có link nhóm. Nó là một **Invite Conversion Pack**:

```text
approved invite audience
-> source context
sender profile
-> message hook
-> campaign storyline
-> supporting image
-> group Entry Promise
-> invite link
-> opt-out line
-> tracking
-> follow-up boundary
```

Vai trò từng phần:

| Thành phần | Vai trò chuyển đổi |
| --- | --- |
| Approved invite audience | Tệp đã được quét/lọc/duyệt từ bước nguồn, không phải member thô |
| Source context | Cho biết người nhận đến từ nhóm/kênh/ngữ cảnh nào để viết đúng lời mời |
| Sender profile | Tạo cảm giác an toàn, thật, không spam |
| Avatar/nick Zalo | Tăng trust trước khi đọc tin |
| Message hook | Chạm đúng Entry Track và Entry Promise |
| Campaign storyline | Dẫn dắt vì sao lời mời này phù hợp với người nhận và chiến dịch hiện tại |
| Supporting image | Tăng ham muốn/độ tin hoặc giảm phản cảm |
| Group name | Nói rõ lý do vào nhóm |
| Invite link | CTA trực tiếp |
| Opt-out line | Giảm phản cảm, giảm report |
| Tracking | Biết pack nào thắng |

## 2. Metrics Bắt Buộc

Không đánh giá pack bằng tổng số thành viên nhóm. Phải đo theo batch.

| Metric | Công thức | Ý nghĩa |
| --- | --- | --- |
| `delivery_rate` | delivered / sent | Tin có tới được người nhận không |
| `invite_join_rate` | joined / delivered | Pack có khiến người nhận vào nhóm không |
| `seven_day_group_retention` | still_in_group_after_7d / joined | Người vào có đúng tệp và thấy nhóm hữu ích không |
| `reply_rate` | replies / delivered | Tin nhắn có tạo hội thoại không |
| `negative_reply_rate` | negative_replies / delivered | Mức phản cảm |
| `report_or_block_rate` | reports_or_blocks / delivered | Rủi ro account |
| `group_activation_rate` | active_members_7d / joined | Người vào có tương tác không |
| `conversion_to_buyer` | buyers / joined | Chuyển thành khách mua |
| `conversion_to_ctv` | ctv_signups / joined | Chuyển thành CTV/referral |

## 3. Batch Log

Mỗi batch kéo người cần lưu tối thiểu:

| Field | Ý nghĩa |
| --- | --- |
| `batch_id` | ID batch |
| `campaign_id` | Chiến dịch |
| `entry_track` | DEAL, HEALTHY, FAMILY, BUSY, PAIN, BUSINESS, B2B2C, COMMUNITY |
| `approved_invite_audience_id` | Tệp người nhận đã được lọc/duyệt trước khi invite |
| `source_group_or_channel` | Nguồn người nhận |
| `target_group_id` | Nhóm đích |
| `target_group_name` | Tên nhóm đích |
| `sender_account_id` | Account gửi |
| `sender_profile_version` | Version profile/avatar/bio |
| `message_template_id` | Version tin nhắn |
| `image_asset_id` | Version ảnh |
| `sent_count` | Số tin gửi |
| `delivered_count` | Số tin tới |
| `joined_count` | Số người vào nhóm |
| `retained_7d_count` | Số người còn sau 7 ngày |
| `reply_count` | Số phản hồi |
| `negative_reply_count` | Số phản hồi tiêu cực |
| `report_or_block_count` | Số report/block nếu đo được |
| `buyer_count` | Số người mua |
| `ctv_signup_count` | Số người đăng ký CTV/referral |
| `notes` | Ghi chú |

## 4. Template Theo Entry Track

Tin nhắn không dùng một script chung. Mỗi Entry Track và mỗi campaign cần một **Campaign Storyline** riêng.

Framework chuẩn:

```text
Personalized context
-> concrete value
-> Entry Promise
-> low-pressure CTA
-> group link / permission
-> soft opt-out
```

Không nên xử lý nghi ngờ bằng cách phủ định rủi ro như "không lừa đảo", "không đa cấp", "không đầu tư". Những từ đó có
thể làm người nhận tự đặt lời mời vào khung so sánh xấu. Thay vào đó, dùng **Trust Bridge** bằng giá trị cụ thể, ngữ cảnh
rõ và lời mời áp lực thấp.

### BUSINESS

Promise: kiếm thêm thật, rào cản thấp, có đối tượng rõ.

Tên nhóm tốt:

- Việc Làm Online Cho Mẹ Bỉm
- Kiếm Thêm Tại Nhà Cho Mẹ Bỉm
- Bán Thêm Không Ôm Hàng
- Cơ Hội CTV Tại Nhà

Message hook nên có:

- Chào tên người nhận nếu có.
- Nêu đúng vai trò/nhu cầu: mẹ bỉm, CTV, chủ shop, người muốn kiếm thêm.
- Nêu lợi ích cụ thể: không ôm hàng, có ảnh/caption, có sản phẩm dễ bán.
- CTA vào nhóm để nhận bộ tài liệu hoặc cơ hội thử.
- Có opt-out line lịch sự.

Storyline mẫu:

```text
Em chào chị {name},

Em đang gom nhóm nhỏ cho mẹ bỉm muốn kiếm thêm tại nhà bằng cách giới thiệu sản phẩm healthy, không cần ôm hàng.
Trong nhóm có sẵn ảnh sản phẩm, caption, bảng hoa hồng và deal từng ngày để chị thử xem có phù hợp không.

Nhóm Zalo: {group_link}

Nếu chưa phù hợp, em xin lỗi vì đã làm phiền chị.
```

Tránh:

- Thu nhập khủng.
- Không làm vẫn có tiền.
- Cam kết doanh thu.
- Kéo người bằng lời hứa đa cấp.

### DEAL

Promise: mua rẻ hơn/gom đơn dễ hơn.

Tên nhóm tốt:

- Mua Chung Giá Tốt
- Mua Lẻ Giá Sỉ
- Gom Đơn Tiết Kiệm

Message hook nên có:

- Deal cụ thể hoặc lịch gom cụ thể.
- Lợi ích tiết kiệm rõ.
- CTA vào nhóm nhận deal/gom đơn.

Storyline mẫu:

```text
Em chào anh/chị {name},

Em đang gom nhóm nhận deal/gom đơn theo đợt để mua lẻ vẫn có giá tốt hơn.
Trong nhóm có lịch gom, combo hôm nay và ảnh sản phẩm rõ giá để anh/chị xem trước khi đặt.

Nhóm Zalo: {group_link}

Nếu chưa phù hợp, em xin lỗi vì đã làm phiền anh/chị.
```

### FAMILY

Promise: tiện, an toàn, đủ chất cho cả nhà.

Tên nhóm tốt:

- Bữa Sáng Đủ Chất Cho Cả Nhà
- Món Ngon Giá Tốt Cho Gia Đình
- Sữa Hạt Cho Cả Nhà

Message hook nên có:

- Bối cảnh gia đình, mẹ bỉm, nội trợ.
- Lợi ích tiện và an tâm.
- Offer dùng thử nhỏ hoặc menu tuần.

Storyline mẫu:

```text
Em chào chị {name},

Em đang gom nhóm chia sẻ bữa sáng/sữa hạt tiện cho gia đình, có menu tuần và lịch gom đơn giá tốt.
Phù hợp với nhà có bé hoặc người bận nhưng vẫn muốn ăn uống gọn và đủ chất.

Nhóm Zalo: {group_link}

Nếu chưa phù hợp, em xin lỗi vì đã làm phiền chị.
```

### BUSY

Promise: nhanh, gọn, đỡ phải nghĩ mỗi ngày.

Tên nhóm tốt:

- Bữa Sáng Nhanh Cho Người Bận
- Ăn Lành Cho Dân Văn Phòng
- Set Sáng Khỏe Mang Đi Làm

Message hook nên có:

- Nhấn vào thiếu thời gian, bận đi làm, không kịp chuẩn bị.
- Offer set sáng/tuần.
- CTA nhận menu hoặc lịch giao.

Storyline mẫu:

```text
Em chào anh/chị {name},

Em đang gom nhóm cho người bận muốn có bữa sáng nhanh, gọn, vẫn đủ chất để mang đi làm.
Trong nhóm có menu tuần, set sáng và lịch giao/gom đơn để anh/chị chọn trước.

Nhóm Zalo: {group_link}

Nếu chưa phù hợp, em xin lỗi vì đã làm phiền anh/chị.
```

### PAIN

Promise: vấn đề cụ thể được hỗ trợ bằng hướng mềm.

Tên nhóm tốt:

- Giảm Cân Cùng Nhau
- Ngủ Ngon Mỗi Tối
- Sau Sinh Ăn Gì

Message hook nên có:

- Nhận diện pain nhẹ nhàng.
- Không chẩn đoán bệnh.
- CTA nhận checklist/menu/challenge.

Storyline mẫu:

```text
Em chào anh/chị {name},

Em đang có nhóm nhỏ chia sẻ thực đơn và checklist nhẹ nhàng cho người muốn kiểm soát cân nặng bằng bữa ăn hằng ngày.
Nội dung tập trung vào cách bắt đầu dễ theo, không cực đoan và có lịch thử 7 ngày.

Nhóm Zalo: {group_link}

Nếu chưa phù hợp, em xin lỗi vì đã làm phiền anh/chị.
```

### HEALTHY

Promise: bắt đầu ăn lành dễ hơn.

Tên nhóm tốt:

- Ăn Lành Không Khó
- Ăn Lành Mỗi Ngày
- Thực Đơn Lành Mỗi Tuần

Message hook nên có:

- Mời nhận menu/tip/thử thách.
- Nói dễ bắt đầu, không cực đoan.
- Không bán thẳng quá sớm.

Storyline mẫu:

```text
Em chào anh/chị {name},

Em đang gom nhóm chia sẻ menu ăn lành dễ bắt đầu, có gợi ý bữa sáng, sữa hạt và thói quen nhỏ mỗi ngày.
Nhóm phù hợp với người muốn ăn uống gọn hơn nhưng chưa biết bắt đầu từ đâu.

Nhóm Zalo: {group_link}

Nếu chưa phù hợp, em xin lỗi vì đã làm phiền anh/chị.
```

### B2B2C

Promise: bán thêm hoặc gom đơn dễ vận hành.

Tên nhóm tốt:

- Chủ Shop Bán Thêm Healthy
- Điểm Bán Healthy
- Trạm Gom Đơn Chung Cư

Storyline mẫu:

```text
Em chào anh/chị {name},

Em đang kết nối các chủ shop/đầu mối cộng đồng muốn bán thêm sản phẩm healthy theo dạng gom đơn hoặc điểm nhận hàng.
Trong nhóm có chính sách, bảng sản phẩm, cách trưng bày và lịch gom để anh/chị xem mô hình có phù hợp không.

Nhóm Zalo: {group_link}

Nếu chưa phù hợp, em xin lỗi vì đã làm phiền anh/chị.
```

## 5. Ảnh Kèm Tin Nhắn

Ảnh nên phục vụ một trong bốn mục tiêu:

| Mục tiêu | Ví dụ |
| --- | --- |
| Giảm phản cảm | Ảnh xin lỗi nếu làm phiền, ảnh thân thiện |
| Tăng giá trị nhận ngay | Quà tặng, checklist, menu, sale kit |
| Tăng trust | Feedback thật, ảnh sản phẩm thật, ảnh quy trình |
| Tăng ham muốn | Combo đẹp, lợi ích rõ, before-after nhẹ nhàng nếu hợp lệ |

Không nên dùng ảnh:

- quá nhiều chữ nhỏ;
- hứa hẹn quá mức;
- claim sức khỏe mạnh;
- khoe thu nhập phô;
- trông giống spam tuyển dụng/đa cấp.

## 6. Sender Profile

Profile account gửi nên khớp với Entry Track:

Chuẩn persona là **near-aspirational**: gần giống người nhận đủ để họ tin, nhưng tốt hơn một chút để họ muốn nghe và muốn
tham gia cộng đồng. Persona này không chỉ tăng tỷ lệ vào nhóm, mà còn giúp giữ tinh thần, tạo cảm giác thuộc về và tăng
chuyển đổi sau khi vào nhóm.

| Entry Track | Sender Persona nên tạo cảm giác |
| --- | --- |
| DEAL | người chia sẻ deal thật, gần gũi |
| FAMILY | chăm gia đình, an tâm, tử tế |
| BUSY | gọn, chuyên nghiệp, đúng giờ |
| HEALTHY | ăn lành, thật, có trải nghiệm |
| PAIN | đồng hành, không phán xét |
| BUSINESS | hỗ trợ CTV, minh bạch, rõ chính sách, không phô trương |
| B2B2C | đối tác kinh doanh, minh bạch |

Sender Persona sai track sẽ làm giảm trust trước khi người nhận đọc tin. Ví dụ:

- Không dùng hình ảnh nam tập gym để mời vào nhóm mẹ bỉm/gia đình.
- Không dùng profile thiếu sức sống, thiếu chăm chút để mời vào nhóm healthy/sống đẹp.
- Không dùng avatar quá sales hoặc quá khoe tiền để mời vào nhóm CTV/kiếm thêm.
- Không dùng profile quá trẻ/không có vẻ kinh doanh để mời chủ shop, spa, điểm bán.

Profile cần:

- avatar rõ, thật hoặc brand-human rõ ràng;
- tên không spam;
- bio ngắn đúng vai trò;
- lịch sử/tone không mâu thuẫn với lời mời;
- không đổi profile quá liên tục khi đang chạy batch.

Trước khi dùng account để gửi invite, account phải qua `Zalo Account Readiness`:

- SIM/recovery owner rõ;
- account đang logged-in ổn trên điện thoại chính, desktop/API nếu cần thì login bằng QR từ điện thoại đó;
- `Account Profile Blueprint` đã áp dụng đúng version;
- health state không ở `limited`, `at_risk` hoặc `recovery_needed`;
- role readiness là `role_ready` hoặc `active` cho invite;
- không đang giữ role xung đột như owner, host chính hoặc private care bot;
- có opt-out/negative reply handling trong batch.

Chấm nhanh Sender Persona:

| Tiêu chí | Câu hỏi |
| --- | --- |
| Track fit | Nhìn avatar/tên có hợp tệp được mời không? |
| Trust | Người nhận có thấy đây là người thật/đơn vị thật không? |
| Aspiration | Persona có đại diện cho trạng thái người nhận muốn tiến tới không? |
| Non-spam | Profile có tránh cảm giác tuyển dụng ảo, bán hàng thô, khoe tiền không? |
| Consistency | Avatar, tên, bio, tin nhắn và ảnh kèm có cùng một câu chuyện không? |

Ví dụ near-aspirational:

| Entry Track | Persona tốt | Persona lệch |
| --- | --- | --- |
| FAMILY | mẹ/người chăm bữa ăn gọn gàng, tử tế, biết lo cho nhà | nam tập gym, profile quá cá nhân hoặc quá xa tệp |
| HEALTHY | người ăn lành thật, sáng khỏe vừa phải, không giáo điều | hình ảnh thiếu chăm chút hoặc fitness cực đoan |
| BUSY | người đi làm gọn gàng, thực dụng, đúng giờ | profile lifestyle quá mơ hồ |
| BUSINESS | người hỗ trợ CTV chuyên nghiệp, có thành quả vừa phải | khoe tiền, quá bóng bẩy, giống tuyển dụng ảo |
| B2B2C | người phụ trách hợp tác/điểm bán rõ ràng | profile quá trẻ, thiếu vẻ vận hành |

## 6.1. Account Role Separation

Không nên dùng cùng một nick cho kéo người, đăng bài chính, chốt sale và CSKH. Nick kéo người có rủi ro cao hơn vì phải
tiếp xúc nhiều người lạ, dễ bị giới hạn hoặc bị phản hồi xấu. Nick host/sale/community cần được bảo vệ để giữ group, giữ
trust và giữ doanh thu.

| Account role | Nhiệm vụ | Rủi ro | Quyền nên có |
| --- | --- | --- | --- |
| Discovery account | Tìm nguồn, inspect nhóm, đọc sample | Thấp-trung bình | Read/inspect, không outbound rộng |
| Invite account | Gửi lời mời, kéo người theo batch | Cao | Invite/message quota nhỏ, không làm host chính |
| Group Host account | Đăng bài, chào thành viên, giữ tone nhóm | Trung bình | Phó nhóm/admin nội dung |
| Unified Private Care Bot account | Inbox 1-1: onboarding, quà, tư vấn, sale, CSKH, CTV/partner | Trung bình-cao | Inbox riêng, không kéo lạnh hàng loạt, không làm host nhóm |
| Partner/BD account | Làm việc với CTV, chủ shop, điểm bán | Trung bình | Chính sách, đối tác, B2B2C |

Rule vận hành:

- Invite account không làm nick đăng bài chính.
- Group Host account không kéo người lạnh hàng loạt.
- Unified Private Care Bot account không bị dùng để test message kéo nhóm.
- Account role phải khớp Sender Persona hoặc Group Host Persona.
- Mỗi group nên có ít nhất một host ổn định và một private inbox handoff rõ.
- Nếu invite account bị hạn chế, group vẫn phải sống bình thường bằng host và private care accounts.

## 6.2. Group Permission Model

Phân quyền nhóm theo độ an toàn của nick và nhiệm vụ vận hành:

| Role | Mục tiêu | Quyền | Không làm |
| --- | --- | --- | --- |
| Guardian Owner Account | Giữ quyền sở hữu, chống mất/sập group | Trưởng nhóm/owner | Không nối bot/AI, không kéo lạnh, không chạy campaign |
| Human Deputy Operator | Người thật đồng quản lý và vận hành | Phó nhóm/admin | Không dùng như bot spam |
| Group Engagement Bot Account | Tương tác nhóm, đăng bài, lịch nội dung | Phó nhóm hoặc quyền đăng phù hợp | Không nhận inbox sale chính, không làm owner |
| Unified Private Care Bot Account | Kéo inbox, phân loại, care/sale/CSKH/CTV/partner theo mode | Quyền inbox/handoff phù hợp | Không đăng bài nhóm chính, không kéo lạnh |
| Invite Account | Mời người, gửi link nhóm, chạy batch invitation | Quyền mời/link nếu cần | Không giữ quyền sống còn, không host/sale chính |

Nguyên tắc:

- Guardian Owner Account là nick cứng nhất, chỉ bảo vệ quyền nhóm.
- Human Deputy Operator là lớp vận hành người thật.
- Bot đăng bài/tương tác nhóm tách khỏi bot private inbox. Care, sale và CSKH có thể cùng một user-facing bot nếu mode nội bộ tách rõ.
- Invite Account là lớp rủi ro cao, chỉ làm nhiệm vụ mời và gửi link.
- Nếu một role bị hạn chế, các role còn lại vẫn giữ được group và doanh thu.

### Bot Handoff Mention

Group Engagement Bot không nên tự chốt sale trong nhóm. Nó nên dùng **Bot Handoff Mention** để điều hướng người có nhu
cầu sang Unified Private Care Bot Account hoặc Sales Care Bot Account đang phụ trách inbox riêng.

Ví dụ:

```text
Anh/chị nào muốn đặt combo hôm nay thì nhắn riêng cho {private_bot_name} để được chốt đơn và giữ suất nhé.
```

```text
Chào mừng anh/chị mới vào nhóm. Anh/chị kết bạn với {private_bot_name} và nhắn "quà tặng" để nhận menu 7 ngày.
```

```text
Nếu anh/chị muốn được tư vấn set phù hợp với lịch sinh hoạt của mình, nhắn cho {private_bot_name} để được hỗ trợ riêng.
```

Lợi ích:

- Nhóm không bị cảm giác bán hàng quá mạnh.
- Inbox care/sale/CSKH tập trung về đúng nick.
- Dễ tracking nhu cầu và phân loại khách.
- Nếu private bot bị quá tải hoặc cần người thật, handoff rõ hơn.
- Group Engagement Bot giữ được vai trò cộng đồng/content.

### Unified Private Care Bot Theo Mode

P1 ưu tiên một user-facing private bot để người dùng cảm thấy quen thuộc và không phải lặp lại context. Bot này dùng
`Customer Care Profile`, `Customer Memory` và `Care Interaction Log` chung, nhưng bên trong phải chuyển mode theo intent.

| Private Care Bot Mode | Phạm vi |
| --- | --- |
| `onboarding_care` | Người mới vào nhóm, quà 1-1, hỏi nhu cầu nhẹ |
| `nurture` | Nuôi ấm, gửi Next Best Care Asset, follow-up không ép bán |
| `sales` | Hỏi giá, combo, ship, chốt đơn |
| `cskh` | Hỏi đơn, bảo quản, khiếu nại, feedback, review |
| `ctv_partner` | CTV, affiliate, chủ shop, điểm bán, trạm gom |
| `opt_out` | Dừng chăm riêng hoặc giảm tần suất |

`Private Care Bot Mode Policy` quyết định mode trước khi bot trả lời. User vẫn thấy một nick quen thuộc, nhưng hệ thống
không được dùng cùng một giọng để xử lý mọi tình huống.

| Trigger | Mode mặc định | Ghi chú |
| --- | --- | --- |
| Vừa vào nhóm, chưa có intent rõ | `onboarding_care` | Chào riêng/nhận quà nếu có quyền và đúng ngữ cảnh |
| Xin quà, menu, checklist, tài liệu | `onboarding_care` hoặc `nurture` | Gửi đúng asset, hỏi nhẹ nhu cầu tiếp theo |
| Hỏi giá, combo, ship, còn hàng, đặt thử | `sales` | Tư vấn/chốt đơn theo nhu cầu đã biết |
| Hỏi đơn hàng, bảo quản, đổi trả, khiếu nại, feedback | `cskh` | Ưu tiên giải quyết vấn đề, không upsell sớm |
| Hỏi CTV, hoa hồng, chủ shop, đại lý, điểm bán | `ctv_partner` | Chuyển sang flow tuyển/đánh giá đối tác |
| Từ chối, khó chịu, yêu cầu dừng | `opt_out` | Lưu opt-out và dừng follow-up không cần thiết |
| Vấn đề sức khỏe nhạy cảm, khiếu nại căng, partner lớn | Human review | Bot chỉ xác nhận đã nhận thông tin nếu cần |

Mỗi lần đổi mode cần lưu `previous_mode`, `new_mode`, `trigger`, `confidence`, `interaction_ref`, `reason`, `created_at`.
Thông thường bot không cần nói với user là mình đang đổi mode; chỉ cần trả lời tự nhiên theo đúng vai trò.

### Private Bot Automation Boundary P1

Unified Private Care Bot được dùng chung cho care/sale/CSKH, nhưng P1 không cho bot tự quyết các hành động rủi ro cao.

| Bot được tự động làm | Cần human confirm |
| --- | --- |
| Chào riêng, hỏi nhu cầu nhẹ, phân loại Entry Track | Thanh toán, xác nhận tiền, hoàn tiền |
| Gửi quà 1-1, menu, checklist, FAQ, asset đã duyệt | Đổi trả/đền bù ngoài policy rõ ràng |
| Báo giá, combo, lịch ship theo bảng đã duyệt | Khiếu nại căng, khách bức xúc, rủi ro public |
| Thu thập nhu cầu đặt hàng, tạo draft order/task | Tư vấn sức khỏe nhạy cảm hoặc claim dễ gây hiểu sai |
| Follow-up nhẹ theo Care Gift State và opt-out | Ưu đãi bất thường, chiết khấu ngoài khung |
| Phân loại CTV/partner interest ban đầu | Chốt điều khoản CTV, đại lý, điểm bán, partner lớn |

Khi chạm `Human Confirmation Gate`, bot chỉ nên xác nhận đã nhận thông tin, tóm tắt đúng nhu cầu và tạo task cho người
phụ trách. Không để bot tự hứa xử lý nếu chưa có quyền.

Mỗi private bot interaction cần nhận **Private Bot Context Pack** trước khi phản hồi:

| Context | Ý nghĩa |
| --- | --- |
| `source_group` | Người này đến từ nhóm nào |
| `shared_groups` | Có nhóm chung nào với private bot không |
| `entry_track` | DEAL, HEALTHY, FAMILY, BUSY, PAIN, BUSINESS, B2B2C |
| `invite_campaign_id` | Đến từ batch/campaign nào |
| `clicked_or_requested_offer` | Họ đang quan tâm quà, menu, combo, CTV, CSKH hay điểm bán |
| `recent_message_summary` | Tóm tắt đoạn chat gần nhất |
| `tags` | buyer, ctv_interest, pain_weight, family, busy, partner... |
| `consent_state` | Có đồng ý nhận tư vấn không, có opt-out không |

### Inbox Fallback Handoff

Nếu member inbox nhầm vào Group Engagement Bot, không bỏ lead. Engagement Bot cần:

1. Lưu đoạn chat.
2. Tóm tắt nhu cầu.
3. Tạo **Sales Handoff Task**.
4. Trả lời ngắn, không chốt sale sâu.
5. Điều hướng sang Unified Private Care Bot hoặc private bot đúng cụm nếu đã tách.
6. Gắn tag/follow-up để private bot biết context.

Mẫu phản hồi:

```text
Em nhận được tin của anh/chị rồi ạ. Để tư vấn và giữ đơn/quà chính xác hơn, anh/chị nhắn giúp em qua {private_bot_name}
với nội dung "{handoff_keyword}" nhé. Em cũng đã ghi lại nhu cầu của anh/chị để bên em hỗ trợ tiếp.
```

Nếu hệ thống có thể chủ động báo Unified Private Care Bot:

```text
Lead handoff:
- Member: {member_name}
- From group: {group_name}
- Need: {need_summary}
- Suggested bot: {private_bot_name}
- Last message: {last_message}
```

Sales Handoff Task nên lưu:

| Field | Ý nghĩa |
| --- | --- |
| `task_id` | ID task |
| `member_id` | Zalo UID nếu có |
| `member_name` | Tên hiển thị |
| `source_group_id` | Nhóm phát sinh intent |
| `source_group_name` | Tên nhóm |
| `entry_track` | Track hiện tại |
| `intent` | order, gift, consult, ctv, partner, cskh |
| `need_summary` | Tóm tắt nhu cầu |
| `last_message` | Tin nhắn gần nhất hoặc excerpt ngắn |
| `conversation_ref` | Tham chiếu tới log chat nếu có |
| `recommended_private_bot` | Unified Private Care Bot hoặc bot chuyên trách phù hợp |
| `urgency` | low, medium, high |
| `status` | pending, assigned, contacted, resolved, lost |
| `created_at` | Thời điểm tạo |
| `updated_at` | Thời điểm cập nhật |

Rule:

- Engagement Bot được phản hồi routing, không chạy full sale flow.
- Unified Private Care Bot là nơi tư vấn/chốt/chăm riêng chính trong P1.
- Mọi misplaced inbox vẫn phải lưu log để không mất lead.
- Nếu member không chuyển qua Unified Private Care Bot, có thể tạo follow-up nhẹ theo guardrail.

## 7. A/B Test

Mỗi lần chỉ test một biến:

| Biến | Ví dụ |
| --- | --- |
| Group name | `Việc Làm Online Cho Mẹ Bỉm` vs `Kiếm Thêm Tại Nhà Cho Mẹ Bỉm` |
| Hook | pain-first vs benefit-first |
| Image | quà tặng vs xin lỗi làm phiền |
| Sender profile | personal vs brand-human |
| CTA | nhận quà vs tham gia nhóm |

Quy tắc:

- Mỗi variant phải cùng nguồn tệp hoặc nguồn tương đương.
- Không kết luận từ tổng member group.
- Chỉ kết luận khi có `invite_join_rate` và `seven_day_group_retention`.
- Nếu negative/report tăng, dừng variant dù join rate cao.

## 8. Case Reading Từ Mẫu Tham Khảo

Case có 1000 thành viên:

- Có cá nhân hóa tên.
- Có đoán vai trò kinh doanh.
- Có promise lớn.
- Có CTA rõ.
- Có opt-out/xin lỗi làm phiền.
- Có ảnh làm mềm phản cảm.

Case có 500 thành viên:

- Có quà tặng cụ thể.
- Có lợi ích nhận ngay.
- Có CTA vào nhóm.
- Message hơi lỗi lặp chữ, nhưng promise vẫn đủ rõ.

Case chỉ gửi link và có 100 thành viên:

- Thiếu context.
- Thiếu promise.
- Thiếu lý do tin.
- Thiếu CTA mềm.

Kết luận: các case chỉ là tín hiệu tham khảo. Muốn tối ưu thật phải đo theo batch và tách nguồn tệp, sender profile,
message, ảnh, tên nhóm và chăm sóc sau khi vào.
