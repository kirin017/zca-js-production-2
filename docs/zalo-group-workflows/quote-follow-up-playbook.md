# Quote Follow-Up Playbook

Quote follow-up là nhánh riêng sau khi bot hoặc sale đã báo giá/combo/chính sách cho khách. Đây không còn là chăm lead
lạnh và cũng không còn là gửi sale kit thông thường. Mục tiêu là giữ ngữ cảnh báo giá, theo dõi phản ứng, follow-up đúng
nhịp và không tạo cảm giác bị bám đuổi.

## 1. Boundary

| Quote follow-up là | Quote follow-up không phải |
| --- | --- |
| Nhánh chăm sau khi đã báo giá/chính sách approved | Gửi thêm sale kit đại trà |
| Theo dõi state sau báo giá: seen, im lặng, hỏi lại, phản đối giá, đặt hàng | Kết luận chắc rằng khách từ chối chỉ vì chưa trả lời |
| Follow-up nhẹ, đúng ngữ cảnh báo giá đã gửi | Giảm giá tự động để kéo khách |
| Cập nhật Customer Care Profile, Care Interaction Log và quote state | Nhắn lại liên tục cho tới khi khách mua |

Rule: sau khi báo giá, bot phải nhớ quote đã gửi gì, lúc nào, theo offer nào, trạng thái sau đó ra sao và lần follow-up
tiếp theo là gì. Không hỏi lại từ đầu và không gửi một kit mới nếu chưa có trigger mới.

## 2. Quote States

| State | Ý nghĩa | Next action mặc định |
| --- | --- | --- |
| `quote_sent` | Đã gửi giá/combo/chính sách | Chờ tín hiệu đọc/reply/click |
| `delivered_no_reply` | Tin đã gửi/đến nếu đo được, chưa thấy reply | Chờ 24h, nhắc nhẹ nếu phù hợp |
| `seen_no_reply` | Có tín hiệu đã xem nhưng chưa reply | 12-24h sau follow-up nhẹ, giảm áp lực |
| `no_signal_no_reply` | Không biết đã xem chưa, chưa reply | Không kết luận, chờ dài hơn |
| `clicked_no_reply` | Có click ảnh/link/bảng giá nhưng chưa reply | Hỏi 1 câu chọn nhánh |
| `price_objection` | Khách phản đối giá/đắt/quá cao | Giải thích giá trị hoặc đề xuất set nhỏ hơn |
| `trust_objection` | Khách nghi ngờ/guard cao | Dùng proof/FAQ, không thúc mua |
| `product_fit_objection` | Khách chưa chắc phù hợp | Hỏi 1 câu qualify, đề xuất option phù hợp hơn |
| `not_now` | Khách bảo để sau/nghĩ thêm/chưa cần | Lưu nurture, giảm tần suất |
| `order_intent` | Khách muốn đặt/chốt/giữ suất | Tạo draft order hoặc Sales Handoff Task |
| `closed_won` | Đã mua/chốt | Chuyển buyer onboarding/repeat care |
| `closed_lost` | Từ chối rõ | Dừng sales follow-up, có thể nurture nhẹ nếu consent |
| `support_pause` | Phát sinh hỏi đơn/khiếu nại/bảo quản | Chuyển CSKH, pause quote follow-up |
| `opt_out` | Không muốn nhận tiếp | Dừng follow-up |

Nếu Zalo/API/tool không có read receipt đáng tin, không được dùng `seen_no_reply`. Dùng `delivered_no_reply` hoặc
`no_signal_no_reply`.

## 3. Follow-Up Policy

| Tình huống | Delay | Message intent | Không làm |
| --- | --- | --- | --- |
| `seen_no_reply` lần 1 | 12-24h | Giữ giá/combo, hỏi có cần chỉnh size/số lượng không | Hỏi dồn "sao chưa mua" |
| `delivered_no_reply` | 24h | Gửi lại tóm tắt ngắn để tiện xem | Kết luận khách không quan tâm |
| `no_signal_no_reply` | 24-48h | Nhắc rất nhẹ hoặc chờ thêm | Follow-up dày |
| `clicked_no_reply` | 6-24h | Hỏi 1 câu chọn nhánh: dùng thử/tiết kiệm/theo mục tiêu | Gửi thêm nhiều ảnh/link |
| `price_objection` | ngay | Set nhỏ hơn, combo tiết kiệm, giải thích giá trị | Giảm giá ngoài policy |
| `trust_objection` | ngay | Proof/FAQ/feedback có consent, tone bình tĩnh | Nói "không lừa đảo" |
| `product_fit_objection` | ngay | Hỏi nhu cầu, đổi gợi ý | Ép sản phẩm cũ |
| `not_now` | 3-7 ngày hoặc theo campaign | Nurture nhẹ, không bán trực tiếp | Bám sát mỗi ngày |
| `order_intent` | ngay | Draft order/task, xác nhận chi tiết cần thiết | Bot tự xác nhận thanh toán |

Giới hạn mặc định:

- Tối đa 2 follow-up sau một quote nếu không có reply rõ.
- Không gửi 2 quote follow-up trong cùng một ngày nếu không có trigger mới.
- Không tự giảm giá, tự hứa freeship, tự đổi chính sách nếu không có policy approved.
- Nếu khách vào `support_pause`, `complaint`, `angry`, hoặc `opt_out`, dừng quote follow-up.
- Nếu khách phản hồi sau nhiều ngày, bot phải dùng quote history để nối mạch, không hỏi lại từ đầu.

## 4. Message Templates

### Seen No Reply

```text
Em gửi lại để anh/chị tiện xem ạ. Combo em vừa báo đang phù hợp với {need_or_context}; nếu muốn thử trước nhỏ hơn hoặc đổi số lượng, em chỉnh lại giúp mình.
```

### Delivered Or Unknown No Reply

```text
Em lưu lại thông tin combo ở đây để anh/chị xem khi rảnh ạ. Khi nào cần, anh/chị chỉ cần nhắn "set nhỏ" hoặc "combo tuần" là em gửi đúng lựa chọn.
```

### Clicked No Reply

```text
Anh/chị muốn em gợi ý theo hướng tiết kiệm trước hay dùng thử trước ạ? Em chọn 1 option gọn nhất để mình dễ quyết.
```

### Price Objection

```text
Dạ nếu mình muốn bắt đầu nhẹ hơn, em có thể đổi sang set nhỏ hơn trước. Mục tiêu là thử đúng nhu cầu, không cần lấy nhiều ngay.
```

### Trust Objection

```text
Em hiểu ạ. Em gửi mình phần thông tin rõ nhất: thành phần, cách dùng, lịch giao và feedback có thật để anh/chị tự cân nhắc, không cần quyết ngay.
```

### Not Now

```text
Dạ không sao ạ. Em lưu nhu cầu của mình lại, khi nào cần em gửi lại đúng combo phù hợp, không làm phiền thêm.
```

## 5. Bot Behavior

Unified Private Care Bot được tự động:

- báo giá theo bảng approved;
- tạo `Quote Follow-Up Record`;
- gửi tối đa 2 follow-up theo policy;
- phân tích reply bằng `Reply Signal Analysis`;
- cập nhật `Customer Care Profile.quote_history`, `lifecycle_stage`, `intent_tags`, `next_best_action`;
- tạo draft order hoặc Sales Handoff Task khi có `order_intent`.

Bot không được tự động:

- xác nhận thanh toán;
- giảm giá ngoài khung;
- hứa giữ suất quá hạn nếu không có policy;
- đổi điều kiện ship/đổi trả;
- tiếp tục follow-up khi khách opt-out/khiếu nại/bực.

## 6. Metrics

| Metric | Công thức | Dùng để |
| --- | --- | --- |
| `quote_reply_rate` | replies_after_quote / quotes_sent | Giá/copy báo giá có tạo hội thoại không |
| `quote_to_order_intent_rate` | order_intents / quotes_sent | Quote có tạo ý định mua không |
| `quote_to_buyer_rate` | buyers / quotes_sent | Quote có chốt đơn không |
| `seen_no_reply_rate` | seen_no_reply / quote_seen | Có nhiều người xem rồi im không |
| `price_objection_rate` | price_objections / replies_after_quote | Giá/offer có bị vướng không |
| `trust_objection_rate` | trust_objections / replies_after_quote | Trust/proof có yếu không |
| `follow_up_recovery_rate` | replies_after_follow_up / quote_follow_ups | Follow-up có cứu hội thoại không |
| `quote_opt_out_rate` | opt_out_after_quote / quotes_sent | Follow-up có gây khó chịu không |
| `time_to_order_intent` | order_intent_at - quote_sent_at | Khách cần bao lâu để quyết |

Nếu `seen_no_reply_rate` cao, xem lại quote clarity/CTA. Nếu `price_objection_rate` cao, cần set nhỏ hơn hoặc value proof
tốt hơn. Nếu `quote_opt_out_rate` tăng, giảm tần suất hoặc đổi tone.

## 7. Prompt: Quote Follow-Up Decision

```text
Bạn là Quote Follow-Up Controller cho Unified Private Care Bot.

Input:
- Customer Care Profile summary:
- Quote history:
- Last quote sent:
- Current quote state:
- Time since quote:
- Last customer reply / seen / click signal:
- Reply Signal Analysis nếu có:
- Approved price/policy:
- Consent / opt-out state:

Nhiệm vụ:
Quyết định bước tiếp theo sau báo giá.

Output:
1. quote_state
2. recommended_next_action
3. private_bot_mode
4. message_draft nếu được gửi
5. whether_human_review_required
6. stop_conditions
7. profile_updates
8. log_fields

Rules:
- Không follow-up nếu opt-out, complaint, angry, support_pause.
- Không tự giảm giá hoặc đổi chính sách.
- Nếu confidence thấp, hỏi 1 câu nhẹ thay vì chốt.
- Tối đa 2 follow-up sau mỗi quote nếu không có trigger mới.
- Nếu có order intent, tạo draft order/Sales Handoff Task, không xác nhận thanh toán.
```

## 8. MVP

P1 chỉ cần 5 state để chạy hiệu quả:

```text
quote_sent
seen_no_reply / delivered_no_reply / no_signal_no_reply
price_objection
not_now
order_intent
```

Sau khi có data, mới tách thêm `trust_objection`, `product_fit_objection`, `clicked_no_reply`, `support_pause`.
