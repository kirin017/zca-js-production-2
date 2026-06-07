# Owned Group Care And Moderation Playbook

Playbook này mô tả cách chăm sóc nhóm Zalo do mình sở hữu, đặc biệt khi chuyển một số nhóm từ chế độ chỉ admin đăng
sang nhóm cộng đồng mở cho thành viên tương tác.

Tài liệu này dùng chung với:

- [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md)
- [`optimized-zalo-group-naming-strategy.md`](optimized-zalo-group-naming-strategy.md)
- [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md)
- [`agent-runner-operating-model.md`](agent-runner-operating-model.md)
- [`zalo-community-comprehensive-research-distill.md`](zalo-community-comprehensive-research-distill.md)

Nguồn tri thức bổ sung nằm trong knowledge map:

`/Users/jin/Downloads/39effc082daa0c6966ba00a6b70c7076f6f0b4d7851bf907211dcf8a618a1723-2026-05-27-18-22-33-3604a1d5f16e46d5b4ed033b45b7ef81/knowledge_map/bep_yeu_thuong/05_sales_funnel_zalo_community`

Các pattern được rút ra từ đó gồm: nhóm challenge 3-7 ngày, nhóm hỏi đáp sau mua, nhóm cộng đồng sau mua, nhóm chương
trình hội viên/điểm thưởng, affiliate/đại lý, nội quy không body-shaming, không nói quá công dụng, không spam, không tư
vấn bệnh và không bán ngoài.

Theo concept BYT, group care không chỉ đăng nội dung healthy. Nội dung phải giữ được vòng lặp: trải nghiệm sản phẩm thật,
mở thẻ/repeat, đại sứ/referral, điểm/trạm chạm, leader/team và liên minh thương hiệu khi phù hợp với nhóm.

## 1. Hai Mode Nhóm

Không dùng chung một bộ metric cho mọi nhóm. Phải phân loại nhóm theo chế độ vận hành.

| Mode | Khi dùng | Mục tiêu | Rủi ro chính |
| --- | --- | --- | --- |
| `Closed Broadcast Group` | Nhóm mới kéo người lạ, nhóm deal, nhóm cần kiểm soát claim, nhóm chưa có mod | Phát nội dung sạch, chào mừng, CTA sang inbox sale | Ít UGC, khó đo thảo luận thật |
| `Interactive Community Group` | Nhóm challenge, sau mua, hội viên/điểm thưởng, hỏi đáp, đại sứ, CTV nghiêm túc | Tạo thuộc về, check-in, câu hỏi, UGC, peer proof | Spam, bán ngoài, thông tin sai, tranh cãi |

Khuyến nghị:

- Nhóm lạnh hoặc nhóm kéo member mới nên bắt đầu ở `Closed Broadcast Group`.
- Chỉ mở sang `Interactive Community Group` khi có đủ nội quy, content, moderation bot, human deputy và metric.
- Có thể mở theo khung giờ tương tác thay vì mở 24/7 ngay từ đầu.

## 2. Điều Kiện Được Mở Nhóm Cộng Đồng

Một nhóm chỉ nên mở member nhắn khi đạt đủ các điều kiện sau:

| Điều kiện | Chuẩn tối thiểu |
| --- | --- |
| Group Identity Pack | `Group Identity Score >= 85` |
| Content | Có `Owned Group Care Program` và ít nhất 7 ngày bài đầu |
| Nội quy | Có note/pinned post rõ: được làm gì, không được làm gì |
| Welcome | Có welcome message giải thích mục tiêu nhóm và cách tương tác |
| Bot | Có `Community Moderation Bot` đọc được message hoặc lịch sử gần nhất |
| Người thật | Có `Human Deputy Operator` chịu trách nhiệm xử lý case nhạy cảm |
| Handoff | Có đường sang `Unified Private Care Bot Account` hoặc CSKH/human nếu cần |
| Metrics | Có log tương tác, vi phạm, handoff, conversion |

Nếu thiếu một trong các điều kiện trên, nhóm nên giữ `Closed Broadcast Group` hoặc chỉ mở theo đợt ngắn.

## 3. Cài Đặt Nhóm Gợi Ý

### Closed Broadcast Group

Mục tiêu là sạch, kiểm soát tốt, phù hợp nhóm mới hoặc nhóm deal.

| Setting | Gợi ý |
| --- | --- |
| `blockName` | `true` |
| `signAdminMsg` | `true` |
| `enableMsgHistory` | `true` |
| `joinAppr` | `true` nếu nhóm có link công khai |
| `lockCreatePost` | `true` |
| `lockCreatePoll` | `true` |
| `lockSendMsg` | `true` |
| `lockViewMember` | `true` nếu là community lớn và cần bảo vệ member |

### Interactive Community Group

Mục tiêu là mở tương tác có kiểm soát.

| Setting | Gợi ý |
| --- | --- |
| `blockName` | `true` |
| `signAdminMsg` | `true` |
| `enableMsgHistory` | `true` |
| `joinAppr` | `true` |
| `lockCreatePost` | `true` |
| `lockCreatePoll` | `true` mặc định, chỉ admin tạo poll chính thức |
| `lockSendMsg` | `false` trong khung mở tương tác |
| `lockViewMember` | `true` cho community lớn hoặc nhóm có dữ liệu nhạy cảm |

Ghi chú triển khai: SDK hiện có `updateGroupSettings`, `upgradeGroupToCommunity`, `getGroupChatHistory`,
`deleteMessage`, `removeUserFromGroup`, `addGroupBlockedMember` và `getGroupBlockedMember`. Hành động nặng như xóa,
kick, block vẫn nên qua approval hoặc human deputy, trừ các mẫu spam rủi ro rất rõ đã được duyệt trước.

## 4. Staged Unlock

Không cần mở cộng đồng 24/7 ngay. Có thể dùng staged unlock:

| Giai đoạn | Cách vận hành | Mục tiêu |
| --- | --- | --- |
| `Locked` | Chỉ admin/bot đăng | Làm ấm nhóm, ghim rules, test content |
| `Reaction Proxy` | Vẫn khóa nhắn, CTA bằng reaction/inbox/form | Đo quan tâm an toàn |
| `Open Window` | Mở nhắn 30-90 phút theo khung check-in/poll/Q&A | Tạo tương tác có giám sát |
| `Limited Community` | Mở theo ngày nhưng bot và người thật trực | Xây UGC, hỏi đáp, peer proof |
| `Full Community` | Mở thường xuyên | Chỉ dùng khi nhóm có văn hóa ổn và spam thấp |

Recommended path:

```text
Closed Broadcast Group
-> Reaction Proxy
-> Open Window
-> Limited Community
-> Full Community
```

Nếu spam/complaint tăng, quay lại mode trước đó và review.

## 5. Community Moderation Bot

`Community Moderation Bot` không phải Unified Private Care Bot và không phải owner. Nhiệm vụ của nó:

- đọc message mới hoặc lịch sử gần nhất;
- phân loại message;
- phát hiện spam, bán ngoài, claim rủi ro, thông tin riêng tư, khiếu nại, tranh cãi;
- gợi ý hoặc tạo moderation task;
- nhắc nội quy nhẹ khi lỗi nhỏ;
- tạo handoff sang CSKH/sale/human deputy khi cần;
- log incident và metric.

Không nên để bot:

- tự chốt sale sâu trong nhóm;
- dùng owner account;
- ban member đại trà không log;
- trả lời claim sức khỏe nhạy cảm không duyệt;
- tranh luận với member.

## 6. Community Safety Signals

Bot cần phân loại tối thiểu các nhóm tín hiệu sau.

| Signal | Ví dụ | Action mặc định |
| --- | --- | --- |
| `healthy_checkin` | check-in ăn/uống/ngủ/cảm nhận | Gắn tag, có thể phản hồi nhẹ |
| `buying_intent` | hỏi giá, combo, ship, đặt suất | Tạo `Sales Handoff Task` |
| `support_question` | hỏi cách dùng, bảo quản, lịch dùng | Trả FAQ đã duyệt hoặc handoff |
| `positive_ugc` | feedback thật, ảnh dùng sản phẩm | Xin phép dùng lại, tag UGC |
| `leader_signal` | rủ bạn, hỏi gom đơn, có nhóm riêng | Tạo leader/referral task |
| `membership_signal` | hỏi thẻ, quyền lợi, dùng hằng ngày, lịch nhận | Tạo sale kit `membership_opening` nếu gate pass |
| `point_signal` | hỏi đặt QR, điểm nhận, sample, trưng bày | Tạo point-of-experience/partner task |
| `alliance_signal` | hỏi đăng deal, bán chéo, hợp tác thương hiệu | Tạo brand alliance task, human review |
| `minor_off_topic` | nói chuyện lệch nhẹ | Nhắc mềm hoặc bỏ qua |
| `spam_link` | link lạ, bán hàng ngoài, seeding thô | Xóa/ẩn nếu được duyệt, cảnh báo |
| `external_selling` | bán sản phẩm khác, phá giá, kéo khách | Cảnh báo, tái phạm thì remove |
| `health_claim_risk` | cam kết chữa bệnh, giảm kg chắc chắn, dùng thay thuốc | Escalate human, xóa nếu nguy hiểm |
| `body_shaming` | chê cơ thể, ép cân, làm xấu hổ member | Cảnh báo hoặc xóa |
| `privacy_exposure` | số điện thoại, bệnh nền, địa chỉ riêng tư công khai | Nhắc chuyển inbox, có thể xóa |
| `complaint_public` | phàn nàn đơn, sản phẩm, giao hàng | Escalate CSKH trong SLA |
| `conflict_harassment` | tranh cãi, công kích, quấy rối | Human review, warning/remove |
| `scam_or_impersonation` | mạo danh admin, link thanh toán lạ | Xóa, remove, block |

## 7. Moderation Ladder

Không ban ngay với mọi lỗi. Dùng thang xử lý:

| Level | Action | Khi dùng |
| --- | --- | --- |
| `L0 log` | Chỉ ghi nhận | Tín hiệu cần quan sát, chưa vi phạm |
| `L1 redirect` | Nhắc nhẹ trong nhóm | Lệch chủ đề nhỏ, hỏi riêng tư công khai |
| `L2 private_warning` | Nhắn riêng/cảnh báo riêng | Lặp lỗi nhẹ, có nguy cơ ảnh hưởng nhóm |
| `L3 delete_message` | Xóa tin nhắn | Spam link, claim rủi ro, lộ thông tin riêng tư |
| `L4 temporary_lock` | Khóa nhắn nhóm tạm thời | Spam/đánh nhau tăng, bot chưa kiểm soát kịp |
| `L5 remove_member` | Mời khỏi nhóm | Spam lặp lại, bán ngoài, quấy rối, phá nhóm |
| `L6 block_member` | Chặn vào lại nhóm | Scam, mạo danh, phá nhóm nghiêm trọng |

Rule mặc định:

- `L0-L1`: bot có thể tự làm nếu template đã duyệt.
- `L2-L3`: bot tạo task, human deputy duyệt nếu không phải spam rõ.
- `L4-L6`: cần human deputy hoặc owner-approved policy.

## 8. Nội Quy Theo Loại Nhóm

Các rules dưới đây rút ra từ knowledge map và nên được dùng để sinh mô tả nhóm, note ghim, welcome message và moderation
policy.

| Loại nhóm | Rules cần có |
| --- | --- |
| `PAIN` / giảm cân / detox | Không body-shaming, không khoe kết quả quá đà, không tư vấn bệnh, không cam kết kg, có bệnh nền/mang thai/dùng thuốc thì hỏi admin riêng |
| Challenge 3-7 ngày | Check-in thật, không so sánh cân nặng, không nhịn ăn cực đoan, có dấu hiệu mệt/khó chịu phải báo admin |
| Ăn lành / healthy beginner | Không chê thói quen cũ, không khoe thực đơn xa vời, không ép hoàn hảo |
| Sau mua / hướng dẫn dùng | Hỏi admin trước khi tự đổi cách dùng, bảo quản theo hướng dẫn, báo dị ứng/bệnh nền, feedback lịch sự |
| Hỏi đáp sản phẩm | Không đăng thông tin sức khỏe nhạy cảm nếu không muốn, không tư vấn thay bác sĩ, admin trả lời trong giờ quy định |
| Cộng đồng sau mua | Tôn trọng nhau, feedback thật, không đăng bán ngoài, admin kiểm soát thông tin sức khỏe an toàn |
| Menu / đặt hàng | Đặt theo mẫu, rõ giờ chốt, hết món báo rõ, đổi/hủy báo sớm |
| Ghép đơn / gom đơn | Không gom ảo, công khai giá, phí ship minh bạch, người hủy báo sớm |
| Chương trình hội viên / điểm thưởng | Tích điểm minh bạch, không gian lận, không chia sẻ mã nội bộ công khai |
| Membership / thẻ BYT | Quyền lợi thẻ phải đúng bản approved, không chuyển nhượng nếu policy không cho phép, không tự đổi giá/định mức |
| Affiliate / giới thiệu | Không spam, không nói quá công dụng, dùng nội dung chuẩn, tôn trọng người được giới thiệu |
| CTV / kiếm thêm | Không hứa làm giàu nhanh, không spam nhóm ngoài, rõ chính sách hoa hồng, tư vấn trong phạm vi tài liệu |
| Đại sứ / referral | Chia sẻ trải nghiệm thật, xin phép trước khi dùng ảnh/feedback, không giả feedback |
| Đại lý / điểm bán / trạm chạm | Bảo quản đúng, bán đúng giá, không phá giá, không tranh khách nội bộ, không nói quá công dụng, QR/mã điểm phải dùng đúng |
| Liên minh thương hiệu | Đăng deal theo rule, chịu trách nhiệm sản phẩm riêng, không dùng data khách BYT ngoài phạm vi |
| Khu dân cư / văn phòng | Tôn trọng quy định khu, không làm phiền cư dân/đồng nghiệp, giao nhận sạch gọn, giá minh bạch |

## 9. Welcome Message Cho Nhóm Mở

Framework:

```text
Chào mừng + nhắc Entry Promise
-> cách tương tác
-> 2-4 rules quan trọng nhất
-> CTA check-in nhẹ
-> đường sang admin/sales nếu riêng tư
```

Mẫu chung:

```text
Chào cả nhà đến với {group_name}.

Nhóm này dành cho {target_segment} muốn {entry_promise}. Mình ưu tiên chia sẻ thật, hỏi đáp nhẹ nhàng và cùng nhau làm
từng việc nhỏ, không ép mua và không gây áp lực.

Để nhóm sạch và hữu ích:
- Không spam link/bán hàng ngoài.
- Không nói quá công dụng hoặc tư vấn bệnh.
- Không chê cơ thể/thói quen của người khác.
- Vấn đề riêng tư hoặc đặt hàng thì nhắn {sales_or_cskh_account}.

Người mới vào có thể check-in bằng 1 câu: hôm nay mình đang cần {allowed_checkin_options}.
```

## 10. New Member Onboarding

Không nên chào/tag từng thành viên mới trong nhóm nếu nhóm đang kéo người liên tục. Việc đó làm loãng feed và giảm giá
trị nội dung chính.

| Mode | Khi dùng | Cách làm |
| --- | --- | --- |
| `Silent Group Onboarding` | Mặc định cho nhóm đông, nhóm kéo lạnh, nhóm đóng, nhóm cần feed sạch | Dùng pinned welcome, mô tả nhóm, rules, FAQ, bài ghim người mới đọc trước, recap định kỳ |
| `Private Onboarding Drip` | Khi có quyền nhắn, đã kết bạn, member tự nhắn hoặc có intent rõ | Inbox riêng quà/menu/FAQ/khảo sát nhu cầu, hoặc handoff sang Unified Private Care Bot |
| `Public Welcome Batch` | Khi có chương trình/challenge/campaign hoặc cần chào batch có giá trị | Mỗi ngày/đợt một bài chào người mới, không tag từng người, gắn rules/quà/check-in/chương trình |

Nguyên tắc:

- Không tag từng người mới theo mặc định.
- Welcome công khai phải có lý do và giá trị cho cả nhóm.
- Nếu welcome đi kèm chương trình, challenge, quà, recap hoặc hướng dẫn thì có thể dùng mà không làm loãng nhóm.
- Nội dung onboarding riêng tư không được biến thành spam inbox hoặc chốt sale thô.

### Invite-to-Care Handoff

Người vào nhóm từ invite không nên bị rơi vào nhóm như một member vô danh. Invite cần handoff context sang chăm sóc:

```text
Invite Conversion Pack
-> join group
-> Silent Group Onboarding
-> Invite-to-Care Handoff
-> One-to-One Value Gift nếu có quyền/ngữ cảnh
-> Sales/CTV/CSKH handoff nếu có intent
```

Context tối thiểu nên giữ:

| Field | Ý nghĩa |
| --- | --- |
| `source_group_or_channel` | Người này đến từ nguồn nào |
| `invite_batch_id` | Thuộc batch invite nào |
| `entry_track` | Lý do vào nhóm |
| `target_group_id` | Nhóm đích |
| `sender_account_id` | Nick đã mời |
| `joined_at` | Thời điểm vào nhóm |
| `initial_intent` | Nếu có: mua, hỏi giá, CTV, quà, tư vấn, chỉ theo dõi |

### One-to-One Value Gift Và Care Asset

Có thể dùng bài đăng, ảnh, video hướng dẫn, FAQ, menu, checklist, coupon hoặc sale kit để chăm người mới, nhưng không
đẩy nhiều thứ cùng lúc. Bot hoặc người vận hành nên chọn một `Next Best Care Asset` từ `Care Asset Library`.

| Khái niệm | Cách dùng |
| --- | --- |
| `Care Asset Library` | Kho asset đã duyệt: bài, ảnh, video, menu, FAQ, checklist, coupon, sale kit |
| `Next Best Care Asset` | Một asset phù hợp nhất ở thời điểm đó |
| `One-to-One Value Gift` | Asset được gửi riêng qua bot/inbox khi có quyền hoặc member có intent |

#### Care Gift Eligibility Gate

Không gửi quà 1-1 đại trà. Trước khi gửi phải kiểm tra:

| Gate | Câu hỏi |
| --- | --- |
| Permission | Có quyền/quan hệ để nhắn riêng không? |
| Source context | Người này đến từ nguồn/campaign nào? |
| Entry Track | Họ vào vì deal, healthy, pain, CTV, điểm bán hay cộng đồng? |
| Intent | Họ đã tương tác, hỏi, click, reply hay chỉ mới vào nhóm? |
| Asset fit | `Next Best Care Asset` có đúng người này không? |
| Sender role | Nên dùng Unified Private Care Bot mode nào, human deputy hay không gửi? |
| Risk | Có nguy cơ spam/report/nhạy cảm claim không? |

#### Care Gift State

Sau khi chọn hoặc gửi quà, phải lưu trạng thái để chăm tiếp:

| State | Ý nghĩa |
| --- | --- |
| `eligible` | Đủ điều kiện nhận quà |
| `queued` | Đã xếp hàng gửi |
| `sent` | Đã gửi |
| `delivered` | Tin/asset tới được người nhận nếu đo được |
| `opened` | Người nhận đã mở/xem nếu đo được |
| `clicked` | Có click/link/asset interaction |
| `replied` | Có phản hồi |
| `claimed` | Đã nhận quà/voucher/form |
| `ignored` | Không phản hồi sau ngưỡng chờ |
| `bounced` | Không gửi được |
| `opted_out` | Không muốn nhận tiếp |
| `escalated_to_sales` | Có intent cần sale/CSKH xử lý |
| `needs_follow_up` | Cần chăm tiếp bằng asset/câu hỏi phù hợp |

Mỗi thay đổi `Care Gift State` phải:

1. Ghi vào `Care Interaction Log`.
2. Cập nhật `Customer Care Profile`.
3. Tạo task phù hợp nếu có intent: `Sales Handoff Task`, CTV task hoặc CSKH task.

### Customer Care Profile Và Care Interaction Log

Unified Private Care Bot không được trả lời như khách hoàn toàn mới nếu hệ thống đã có context.

Trước mỗi reply, bot cần chạy `Private Care Bot Mode Policy` để chọn mode đúng. Một user-facing bot có thể xử lý care,
sale và CSKH, nhưng hệ thống phải tách rõ mode nội bộ:

| Tình huống | Mode |
| --- | --- |
| Member mới, chưa có intent mua | `onboarding_care` |
| Đã nhận quà/asset nhưng chưa hỏi mua | `nurture` |
| Hỏi giá, combo, ship, đặt hàng | `sales` |
| Hỏi đơn, bảo quản, khiếu nại, đổi trả | `cskh` |
| Hỏi CTV, hoa hồng, điểm bán, chủ shop | `ctv_partner` |
| Từ chối hoặc yêu cầu dừng chăm | `opt_out` |

Mode transition phải được ghi vào `Care Interaction Log`; không dựa vào trí nhớ tạm của bot.

P1 dùng `Private Bot Automation Boundary`:

| Tự động được | Phải qua `Human Confirmation Gate` |
| --- | --- |
| Gửi care asset/quà đã duyệt | Hoàn tiền, đổi trả, xác nhận thanh toán |
| Tư vấn theo FAQ/bảng giá/policy đã duyệt | Khiếu nại căng hoặc có nguy cơ lan ra nhóm |
| Tạo draft order, task sale, task CTV/partner | Chốt ưu đãi ngoài khung, điều khoản partner lớn |
| Follow-up theo trạng thái care/gift | Tư vấn sức khỏe nhạy cảm hoặc claim vượt brand guardrail |

`Customer Care Profile` là hồ sơ cấp cá nhân toàn hệ, không nằm riêng trong từng group. Một người có thể bắt đầu là
khách mua, sau đó vào nhiều nhóm khác nhau và phát triển thành repeat customer, CTV, referral, leader hoặc điểm bán.

`Customer Care Profile` tối thiểu nên có:

| Field | Ý nghĩa |
| --- | --- |
| `customer_id_or_uid` | Định danh khách/member |
| `display_name` | Tên hiển thị hiện tại |
| `preferred_name` | Tên nên dùng khi bot/người chăm sóc xưng hô nếu biết |
| `gender` | Giới tính nếu biết hoặc được người dùng/profile thể hiện rõ |
| `gender_source` | Nguồn biết giới tính: self-declared, profile, operator_confirmed, unknown |
| `gender_confidence` | Mức tin cậy nếu không phải self-declared |
| `avatar_or_profile_ref` | Tham chiếu avatar/profile nếu cần đối chiếu |
| `contact_handles` | SĐT/Zalo/khác nếu được phép lưu và dùng |
| `source_group_or_channel` | Nguồn ban đầu |
| `shared_group_ids` | Các nhóm chung |
| `primary_entry_track` | Track chính hiện tại để chọn hướng chăm |
| `secondary_entry_tracks` | Các track phụ đã thể hiện: DEAL, HEALTHY, PAIN, BUSINESS, B2B2C... |
| `entry_track_states` | Trạng thái/điểm/confidence theo từng Entry Track |
| `lifecycle_stage` | lead, joined, onboarding, engaged, qualified, sale_kit_sent, follow_up_due, order_intent, buyer, repeat, CTV, referral, partner, support... |
| `customer_operating_level` | Level vận hành nội bộ: L0-L5 hoặc LX risk/support |
| `care_priority` | Mức ưu tiên chăm: low, normal, high, urgent |
| `purchase_state` | Chưa mua, báo giá active, mua lần đầu, repeat, dormant, churn risk... |
| `commercial_role_states` | CTV/referral/partner/điểm bán đang ở trạng thái nào |
| `follow_up_state` | Không có, scheduled, due, waiting_reply, paused, stopped... |
| `support_state` | none, question, open_case, pending_human, resolved, escalated... |
| `gift_history` | Quà đã gửi và trạng thái |
| `care_asset_history` | Asset đã gửi/xem/click |
| `intent_tags` | mua, hỏi giá, CTV, điểm bán, support, chỉ theo dõi... |
| `memory_summary` | Tóm tắt bền vững để bot không mất context |
| `next_best_action` | Việc chăm sóc/sale/CTV/CSKH nên làm tiếp |
| `opt_out_state` | Có được chăm tiếp không |
| `sales_ctv_cskh_history` | Task và kết quả liên quan |

Customer Operating Level chỉ dùng nội bộ để ưu tiên chăm sóc, không phải membership. Nếu support/complaint đang mở, bot
phải ưu tiên `support_state` và `care_priority` hơn sale/CTV/referral follow-up.

`Customer Memory` không phải raw chat dump. Nó là memory có cấu trúc để bot không quên người dùng.

| Customer Memory Item field | Ý nghĩa |
| --- | --- |
| `memory_id` | ID memory item |
| `customer_id_or_uid` | Thuộc về ai |
| `memory_type` | identity, preference, need, objection, purchase, gift, CTV, support, risk |
| `content` | Nội dung nhớ ngắn gọn |
| `source_interaction_id` | Lấy từ log/tương tác nào |
| `observed_at` | Thời điểm ghi nhận |
| `confidence` | Mức tin cậy |
| `sensitivity` | public, normal, private, sensitive |
| `expires_or_review_at` | Khi nào cần refresh/xem lại |
| `usable_in_reply` | Bot có được dùng trực tiếp trong câu trả lời không |

Nguyên tắc memory:

- Tên, giới tính, cách xưng hô chỉ dùng khi có nguồn đủ tin cậy.
- Nếu giới tính chỉ suy đoán từ tên/avatar thì phải lưu confidence và không dùng quá chắc chắn.
- Không lưu chi tiết sức khỏe/đời tư nếu không cần cho chăm sóc.
- Bot phải ưu tiên memory mới, có nguồn rõ, chưa hết hạn.
- Khi member opt-out, dừng chăm riêng và tôn trọng trạng thái đó.

`Care Interaction Log` tối thiểu nên ghi:

| Field | Ý nghĩa |
| --- | --- |
| `timestamp` | Thời điểm tương tác |
| `customer_id_or_uid` | Ai tương tác |
| `account_or_agent_id` | Bot/người/account xử lý |
| `interaction_type` | group_post, private_message, gift_sent, reply, click, claim, handoff, opt_out |
| `asset_id` | Asset/quà liên quan nếu có |
| `state_before` | Trạng thái trước |
| `state_after` | Trạng thái sau |
| `intent_detected` | Intent nếu có |
| `reply_signal_id` | Phân tích cách khách trả lời nếu có |
| `next_action` | Việc cần làm tiếp |

Handoff rule:

| Tín hiệu | Hành động |
| --- | --- |
| Hỏi giá/ship/combo/đặt hàng | Tạo `Sales Handoff Task` |
| Hỏi CTV/hoa hồng/cách bán | Tạo CTV task |
| Khiếu nại/hỏi đơn/bảo quản | Tạo CSKH task |
| Click/xem nhưng không phản hồi | Gắn warm signal, chưa ép sale |
| Nhận quà nhưng im lặng | Chờ nhịp follow-up phù hợp, không spam |
| Opt-out | Dừng chăm riêng và lưu trạng thái |

Nếu có nội dung trả lời, bot có thể tạo `Reply Signal Analysis` để phân loại intent, sentiment, emotion cues, tone,
objection, urgency, purchase readiness, trust state và risk. Đây là tín hiệu suy luận có confidence, không phải sự thật
tuyệt đối. Signal có confidence thấp chỉ nên dùng để hỏi thêm hoặc route nhẹ; complaint, opt-out, health-sensitive hoặc
angry signal phải ưu tiên CSKH/human review.

Ví dụ:

| Entry Track | Next Best Care Asset đầu tiên |
| --- | --- |
| DEAL | Voucher nhỏ hoặc lịch gom đơn gần nhất |
| HEALTHY | Menu 3-7 ngày hoặc checklist bắt đầu ăn lành |
| PAIN | Checklist nhẹ theo vấn đề, tránh claim chữa bệnh |
| BUSINESS / CTV | Sale kit mini hoặc FAQ chính sách CTV |
| B2B2C | Bảng mô hình điểm bán hoặc form đăng ký tư vấn |

### Sale Kit Handoff

Sale kit là bước chuyển đổi sau care, không phải onboarding mặc định. Khi member có tín hiệu đủ mạnh, bot hoặc operator
chạy `Sale Kit Eligibility Gate` trước khi gửi `Sale Kit Pack`.

| Tín hiệu | Hành động |
| --- | --- |
| Xin menu/quà rồi hỏi set phù hợp | Dùng `buyer_trial_kit` hoặc `pain_solution_kit` nếu gate pass |
| Hỏi giá, combo, ship, còn hàng | Chuyển mode `sales`, báo giá theo policy approved và tạo `Quote Follow-Up Record` |
| Hỏi CTV, hoa hồng, cách bán | Chuyển mode `ctv_partner`, gửi `ctv_starter_kit` |
| CTV đã sẵn sàng bán | Gửi `ctv_activation_kit` gồm deal, ảnh/caption, FAQ, objection cards |
| Chủ shop/spa/gym/admin cộng đồng hỏi hợp tác | Gửi `partner_starter_kit`, tạo partner task |
| Khiếu nại/hỏi đơn/bảo quản | Chuyển `cskh`, pause sale kit cho tới khi case ổn |

Mỗi lần gửi kit hoặc follow-up phải:

1. Ghi `Sale Kit Usage Log`.
2. Ghi `Care Interaction Log`.
3. Cập nhật `Customer Care Profile.sale_kit_history`, `lifecycle_stage`, `intent_tags`, `next_best_action`.
4. Tạo Quote Follow-Up Record, draft order, CTV task, partner task hoặc Sales Handoff Task nếu có intent rõ.

Follow-up mặc định tối đa 3 touch nếu không có phản hồi. Không gửi lại cùng kit/version cho cùng một người nếu chưa có
trigger mới. Khi có opt-out, complaint hoặc support case, dừng sale follow-up ngay.

Không nên:

- gửi cùng lúc nhiều bài/video/link;
- gửi asset chưa duyệt claim sức khỏe/thu nhập;
- gửi quà riêng không liên quan Entry Track;
- dùng quà để ép mua ngay.

## 11. Content Cho Nhóm Mở

Nhóm mở không chỉ là nơi admin đăng bài. Nó phải tạo lý do để member phản hồi.

### Daily slots

| Slot | Mục tiêu | Format cho nhóm mở |
| --- | --- | --- |
| Sáng | Kích hoạt routine | Check-in 1 câu, chọn A/B, nhắc việc nhỏ |
| Trưa | Giá trị nhẹ | Tip 3 dòng, checklist, hỏi ai đang gặp vấn đề này |
| Chiều | Tương tác | Poll, mini test, hỏi kinh nghiệm thật |
| Tối | Conversion mềm | Feedback, recap câu hỏi, CTA sang private care bot |
| Late optional | Nhóm nóng | Tổng kết, vinh danh, chốt gom đơn có lý do |

### 4 dạng bài nên ưu tiên

| Dạng bài | Vì sao tốt cho nhóm mở |
| --- | --- |
| `check_in_prompt` | Tạo tín hiệu member sống thật |
| `question_collection` | Thu insight và câu hỏi thật |
| `member_feedback_prompt` | Tạo social proof có consent |
| `poll_or_vote` | Dễ tương tác, ít rủi ro tranh cãi |

## 12. Cross-Channel Engagement Loop

Zalo group không phải nơi chỉ dùng để thử nội dung rồi biến bài thắng thành video. Nó là một node kích hoạt trong hệ
sinh thái đa kênh. Group có thể kéo tương tác sang TikTok/Facebook/Shopee/YouTube, và các kênh đó cũng kéo người quay
lại Zalo, inbox sale, form, shop hoặc CRM. Việc boost link chỉ là slot thỉnh thoảng trong hệ content, không phải nhịp
đăng chính.

### Channel Boost Link

Mỗi link share chéo cần có mục tiêu và tracking rõ.

Tách rõ 2 lớp:

| Lớp | Ý nghĩa | Câu hỏi kiểm tra |
| --- | --- | --- |
| `Destination Asset` | Asset đích: video, bài Facebook, Shopee, YouTube, live, form, inbox, group link | Asset này có đáng kéo attention không? Có đúng Entry Promise không? |
| `Boost Post` | Bài/tin nhắn dẫn link trong nhóm hoặc kênh nguồn | Caption có đủ trust, member value, CTA và giọng đúng persona không? |

### Boost Eligibility Gate

Chỉ share link khi qua đủ gate:

| Gate | Câu hỏi |
| --- | --- |
| Asset value | Asset đích có ích thật cho member không? |
| Link health | Link sống, đúng đích, không lỗi, không gây hiểu nhầm không? |
| Entry Promise fit | Link có khớp mục tiêu nhóm và tệp member không? |
| Member value | Member nhận được gì khi bấm? |
| CTA legitimacy | CTA có tự nguyện, thật, không ép tương tác giả không? |
| Persona fit | Người đăng/giọng đăng có đáng tin với loại link này không? |
| Group safety | Nhóm có đang spam, complaint, tranh cãi hoặc lệch tệp không? |
| Tracking | Có campaign/source/destination/CTA tracking không? |
| Expiry | Link có hạn dùng hoặc điều kiện dừng không? |
| Frequency | Có vượt tần suất `Occasional Boost Slot` không? |

| Field | Mục đích |
| --- | --- |
| `campaign_id` | Gắn link với chiến dịch hiện tại |
| `source_group_id` | Biết nhóm nào tạo tương tác |
| `source_channel` | Zalo group, inbox, Facebook, TikTok, Shopee, YouTube |
| `destination_channel` | Kênh/link muốn boost |
| `cta_type` | watch, comment, save, follow, review, claim voucher, join group, inbox |
| `member_value` | Lý do member nên bấm: quà, mẹo, vote, ưu đãi, bài hướng dẫn, live |
| `expiry` | Tránh link cũ tiếp tục chạy sai ngữ cảnh |
| `utm_or_tracking_code` | Attribution cho click, lead, đơn, review hoặc follow |

### Khi Nào Share Link Chéo

| Trigger | Ví dụ CTA |
| --- | --- |
| Có video hữu ích trên TikTok | "Xem clip 45 giây cách chuẩn bị bữa sáng nhanh, ai muốn menu thì quay lại comment trong nhóm" |
| Có bài Facebook cần thảo luận | "Vào đọc case khách thật, quay lại nhóm vote mình thuộc tình huống nào" |
| Có Shopee/voucher/review | "Ai đã mua có thể để lại review thật, mình tổng hợp quà tri ân cuối tuần" |
| Có livestream | "Follow lịch live tối nay, câu hỏi cứ gửi trước trong nhóm" |
| Có campaign referral | "Share link này cho người cần, quay lại nhóm báo mã để admin ghi nhận" |
| Có bài Zalo đang cần kéo người từ ngoài vào | "Link nhóm nhận checklist/menu/ưu đãi, dùng cho bio hoặc comment ghim ở kênh ngoài" |

### Guardrails

- Không drop link trần nhiều lần trong ngày.
- Không yêu cầu tương tác giả, comment máy móc hoặc review không thật.
- Mỗi link phải có lợi ích cụ thể cho member, không chỉ lợi ích cho brand.
- Không kéo người sang kênh ngoài khi group đang có complaint chưa xử lý.
- Không dùng link nhạy cảm cho nhóm chưa đúng tệp hoặc mới kéo lạnh.
- Link chéo chỉ nên xuất hiện như slot thỉnh thoảng hoặc theo chiến dịch, không biến nhóm thành bảng quảng cáo.

### Ai Đăng Link

| Loại link | Người đăng phù hợp |
| --- | --- |
| Tip, checklist, clip hướng dẫn, vote chủ đề | `Group Engagement Bot Account` theo giọng `Group Host Persona` |
| Voucher, đặt hàng, review sau mua | `Human Deputy Operator` hoặc `Unified Private Care Bot Account` nếu cần trust/sale context |
| Affiliate, CTV, leader, điểm bán | Host/leader thật hoặc Human Deputy, tránh giọng bot tuyển dụng |
| Link kéo người từ kênh ngoài về Zalo | Account/page/kênh đang có ngữ cảnh phù hợp, không dùng nick mời lạnh làm host |

### Metrics Cho Link Chéo

| Metric | Ý nghĩa |
| --- | --- |
| `channel_boost_click_rate` | Tỷ lệ bấm link từ group/source |
| `destination_engagement_rate` | Comment, save, follow, review, watch, claim ở kênh đích |
| `return_to_group_rate` | Người quay lại nhóm comment/check-in sau khi xem link |
| `cross_channel_lead_rate` | Người từ kênh ngoài quay về Zalo/inbox/form |
| `cross_channel_order_rate` | Đơn hàng hoặc voucher redemption từ link |
| `review_or_ugc_rate` | Review/UGC thật phát sinh từ boost |
| `unsubscribe_or_complaint_rate` | Tín hiệu group khó chịu vì link chéo quá dày |

## 13. Metrics Riêng Cho Nhóm Mở

Không dùng metrics của nhóm đóng để đánh giá nhóm mở.

| Metric | Ý nghĩa |
| --- | --- |
| `member_message_rate` | Tỷ lệ member có nhắn trong nhóm |
| `checkin_rate` | Tỷ lệ member check-in theo campaign |
| `question_rate` | Số câu hỏi hợp lệ/member |
| `ugc_rate` | Feedback, ảnh, story, chia sẻ thật |
| `peer_reply_rate` | Member trả lời/hỗ trợ nhau |
| `sales_handoff_rate` | Tín hiệu mua được chuyển sang private care/sales mode |
| `channel_boost_click_rate` | Tỷ lệ member bấm Channel Boost Link |
| `community_to_buyer_rate` | Chuyển đổi từ nhóm mở sang mua |
| `community_to_ctv_rate` | Chuyển đổi sang CTV/referral/leader |
| `moderation_incident_rate` | Tỷ lệ message bị flag |
| `delete_or_remove_rate` | Tỷ lệ phải xóa/kick/block |
| `complaint_resolution_sla` | Thời gian xử lý phàn nàn công khai |
| `seven_day_group_retention` | Member còn ở lại sau 7 ngày |

### Ngưỡng cảnh báo

| Tín hiệu | Hành động |
| --- | --- |
| Spam/vi phạm tăng nhanh | Chuyển về `Open Window` hoặc khóa tạm |
| Complaint công khai chưa xử lý | Escalate CSKH ngay, dừng bài bán |
| Body-shaming/health claim xuất hiện | Xóa/human review, đăng lại rule an toàn |
| Member hỏi mua nhưng không được handoff | Sửa Bot Handoff Mention và Private Bot Context Pack |
| Nhiều câu hỏi lặp | Tạo FAQ/pinned post hoặc Content Add-On |
| Link chéo làm member khó chịu | Giảm tần suất, thêm member value hoặc chỉ dùng trong Campaign Overlay |

## 14. Workflow Bot Hằng Ngày

```text
fetch/listen recent group messages
-> classify message
-> apply Moderation Ladder
-> tag signal
-> create Sales Handoff Task / CSKH task / moderation task
-> summarize daily insight
-> feed Content Memory
-> weekly review
```

Output hằng ngày:

| Output | Dùng để làm gì |
| --- | --- |
| `top_questions` | Tạo FAQ/content ngày sau |
| `top_member_signals` | Gắn warm lead, leader, UGC |
| `sales_handoff_tasks` | Không rơi người hỏi mua |
| `channel_boost_results` | Biết link TikTok/Facebook/Shopee/YouTube nào đáng tiếp tục đẩy |
| `moderation_incidents` | Đánh giá có nên mở tiếp không |
| `content_suggestions` | Update Content Arc hoặc Campaign Add-On |
| `risk_notes` | Cảnh báo claim, spam, complaint |

## 15. Bot Và Quyền Account

| Role | Quyền phù hợp | Không nên làm |
| --- | --- | --- |
| `Guardian Owner Account` | Owner, giữ tài sản nhóm | Không bot, không kéo người, không chạy moderation thường xuyên |
| `Human Deputy Operator` | Phó nhóm/admin, duyệt case nhạy cảm | Không biến thành invite spam account |
| `Group Engagement Bot Account` | Đăng bài, nhắc check-in, poll, recap | Không chốt sale sâu |
| `Community Moderation Bot` | Theo dõi message, flag, nhắc rule, tạo task | Không ban tự động mọi case |
| `Unified Private Care Bot Account` | Inbox 1-1 care/sale/CSKH/CTV/partner, nhận handoff | Không làm mod chính trong nhóm, không kéo lạnh |

## 16. Khi Nào Nên Đóng Lại Nhóm

Đóng tạm nhóm không phải thất bại. Đó là cơ chế bảo vệ tài sản nhóm.

Đóng lại nếu:

- spam hoặc bán ngoài tăng;
- có tranh cãi kéo dài;
- có phàn nàn công khai chưa xử lý;
- bot/human deputy không trực được;
- group bị kéo sai tệp;
- campaign đã hết mà nhóm mất chủ đề;
- xuất hiện claim sức khỏe rủi ro hoặc thông tin riêng tư.

Sau khi đóng:

1. Đăng recap ngắn và nhắc lại nội quy.
2. Xử lý incident còn tồn.
3. Review nguồn member/campaign.
4. Mở lại bằng `Open Window`, không mở full ngay.

## 17. Checklist Trước Khi Mở Nhóm

- `Group Identity Score >= 85`.
- Có `Owned Group Care Program`.
- Có `Content Arc` hiện tại.
- Có note/pinned rules.
- Có welcome message.
- Có CTA sang Unified Private Care Bot/CSKH.
- Có Human Deputy Operator trực trong khung mở.
- Có Community Moderation Bot hoặc người đọc message.
- Có Moderation Ladder và log.
- Có quyết định rõ: mở full hay chỉ `Open Window`.

## 18. Câu Hỏi Review Sau 7 Ngày Mở

| Câu hỏi | Quyết định |
| --- | --- |
| Member có check-in thật không? | Nếu không, chỉnh prompt hoặc quay về closed |
| Câu hỏi có đúng Entry Track không? | Nếu lệch, xem lại nguồn kéo/member |
| Có UGC/feedback thật không? | Nếu có, xin consent và đưa vào Content Memory |
| Có nhiều sales handoff không? | Nếu có, tăng năng lực private bot/SLA hoặc human support |
| Có vi phạm lặp không? | Nếu có, chỉnh nội quy hoặc đóng tạm |
| Nhóm có giúp retention tốt hơn không? | Nếu không, không cần mở full |
| Link chéo có tạo tương tác thật không? | Nếu không, đổi CTA/member value hoặc dừng boost kênh đó |

## 19. Quyết Định Vận Hành

Recommended policy:

```text
Default = Closed Broadcast Group cho nhóm lạnh/mới kéo.
Open = Interactive Community Group khi nhóm cần check-in, UGC, hỏi đáp, hội viên/điểm thưởng, affiliate hoặc leader.
Mở theo staged unlock, không mở 24/7 ngay.
Community Moderation Bot chỉ tự xử lý low-risk; action nặng cần human deputy hoặc policy đã duyệt.
```
