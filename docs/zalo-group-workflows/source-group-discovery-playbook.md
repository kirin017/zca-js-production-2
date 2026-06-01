# Source Group Discovery Playbook

Playbook này mô tả cách mở rộng tầm tìm nhóm Zalo trước khi thiết kế hoặc vận hành nhóm đích. Mục tiêu không phải lấy
càng nhiều link càng tốt, mà là tạo một **Group Candidate DB** đủ rộng, có kiểm định, để chọn ra nguồn kéo người đúng tệp
và có khả năng chuyển đổi cao.

## 1. Nguyên Tắc

Source Group Discovery thuộc **Market Intelligence Layer**, nhưng nó không thay thế Target Customer Research. Trước khi
mở rộng nguồn, cần biết tệp khách nào đang được ưu tiên, pain/trigger là gì và source nào có khả năng tiếp cận hợp lệ.
Discovery đứng trước Group Strategy và Group Setup.

Luồng chuẩn:

```text
Target Customer Research Pack
-> Market keywords
-> discovery channels
-> browser adapter evidence when needed
-> Group Candidate DB
-> dedupe + metadata inspect
-> Source Quality Tier
-> Group Care Sample
-> metrics scoring
-> Run Authorization
-> join / scan / invite / nurture plan
```

Quy tắc vận hành:

- Discovery chỉ tạo candidate, không tự động join.
- Candidate chưa được duyệt thì không scan thành viên và không kéo người.
- Nhóm nhiều thành viên nhưng sai tệp phải lưu riêng, không đẩy vào danh sách ưu tiên.
- Link directory tự đăng như ZoLink thường chỉ nên dùng làm seed mở rộng keyword, không tự động coi là nguồn chất lượng
  cao.
- Mọi nhóm cần đi qua chấm điểm match, buying intent, pain, business potential, group quality, spam risk.
- Chấm nguồn phụ thuộc mục tiêu. Không có kênh nào mặc định 100% uy tín hơn kênh khác trong mọi bài toán.

## 2. Source Quality Tier

Source Quality Tier chỉ là điểm xuất phát để triage, không phải kết luận tuyệt đối. Điểm cuối phải phụ thuộc use case:
săn sale, healthy, pain, CTV/affiliate, B2B2C, khu vực, referral, hay competitor research.

Ví dụ:

- Nhóm từ competitor funnel có thể rất tốt cho nghiên cứu offer, nhưng không phù hợp nếu competitor đang bán sai tệp.
- Nhóm trong account graph hiện có có thể dễ tiếp cận, nhưng vẫn kém nếu ít tương tác hoặc sai nhu cầu.
- Nhóm từ ZoLink có thể rác ở bài toán kéo người, nhưng vẫn hữu ích để phát hiện keyword, tên nhóm, cluster hoặc nguồn
  cần verify thêm.

| Tier | Nguồn | Prior mặc định | Cách dùng |
| --- | --- | --- | --- |
| T1 | Competitor funnel, landing page, ads, QR, OA, bài ghim của đối thủ | Cao | Ưu tiên phân tích vì phản ánh funnel thật |
| T1 | Leader/KOC/admin giới thiệu nhóm | Cao | Ưu tiên nếu có quan hệ hoặc quyền mời hợp lệ |
| T1 | Nhóm trong account graph hiện có: `getAllGroups`, `getRelatedFriendGroup` | Cao | Dùng để phân tích tệp gần và nhóm chung |
| T1 | Owned/partner mini event có RSVP/check-in/opt-in | Cao | Dùng để kéo nhóm, sale, CTV/leader/POS vì có trust context thật |
| T2 | Facebook/TikTok/Google public footprint có link/QR nhóm Zalo | Trung bình | Dùng để mở rộng danh sách, cần verify kỹ |
| T2 | Offline QR từ shop, spa, gym, chung cư, sự kiện | Trung bình | Tốt cho B2B2C/khu vực nếu có ngữ cảnh |
| T3 | Public link directory như ZoLink | Thấp | Chỉ dùng làm seed keyword/candidate, cần xác minh nguồn phụ |
| T3 | Danh sách link trôi nổi, forum, file tổng hợp không rõ nguồn | Thấp | Lưu riêng, không ưu tiên kéo người |

## 3. Kênh Mở Rộng Tầm Quét

### 3.1. Competitor Funnel Harvesting

Mục tiêu: tìm nhóm Zalo nằm trong funnel thật của đối thủ.

Nơi tìm:

- Facebook Page/Group của đối thủ.
- TikTok bio, livestream caption, comment ghim.
- Website, landing page, form đặt hàng.
- Zalo OA, QR tư vấn, QR nhận deal.
- Bài chạy quảng cáo có CTA "vào nhóm", "nhận menu", "nhận deal", "làm CTV".

Candidate từ kênh này thường chất lượng hơn directory vì đã gắn với offer và chăm sóc thật.

### 3.2. Public Web/Social Footprint

Dùng search footprint để mở rộng danh sách:

```text
"link nhóm zalo" + săn sale
"vào nhóm zalo" + sữa hạt
"nhóm zalo" + giảm cân
"qr zalo" + healthy
"zalo.me/g" + "mua chung"
"chat.zalo.me/g" + "CTV"
```

Nên lưu cả nơi phát hiện link, vì context của bài đăng quan trọng hơn link đơn lẻ.

Với Facebook, TikTok, Google, landing page hoặc web funnel khó gọi API ổn định, agent có thể dùng Playwright/Kimi
WebBridge như browser adapter. Browser adapter chỉ dùng để tìm nguồn, kiểm tra context, đọc/chụp evidence và trích xuất
link/QR. Không dùng browser adapter để nhắn tin hàng loạt hoặc chạy campaign.

### 3.3. Owned Account Graph

Dùng các account đã đăng nhập để đọc graph hợp lệ:

- `getAllGroups`: nhóm account đang tham gia.
- `getRelatedFriendGroup`: nhóm chung với bạn bè hiện có.
- Listener/inbox parsing: phát hiện link nhóm được gửi trong hội thoại.
- `getGroupLinkInfo`: verify thông tin link nhóm trước khi join.

Đây là nguồn tốt cho mapping thực tế, nhưng vẫn cần phân loại và chấm điểm. Không nên coi mọi nhóm account đang tham gia
là nguồn kéo người.

Với Zalo đã có `zca-js` API/MCP, ưu tiên ZCA Fast Path thay vì browser automation:

- dùng `getAllGroups`, `getRelatedFriendGroup`, `getGroupLinkInfo` để đọc/inspect nhanh;
- dùng `phase1_import_group_links` để nhập candidate;
- dùng `phase1_enqueue_action` để tạo queue khi cần hành động;
- không dùng browser click thủ công cho việc Zalo API đã xử lý ổn định.

### 3.4. Leader/KOC/Admin Submission

Tạo form để cộng tác viên, KOC, leader khu vực, chủ shop, admin cộng đồng gửi:

- Tên nhóm.
- Link/QR nhóm.
- Chủ đề nhóm.
- Số thành viên ước tính.
- Khu vực.
- Vai trò của người gửi trong nhóm.
- Có quyền đăng bài/mời người không.
- Lý do nhóm phù hợp.

Nguồn này tốt cho B2B2C, điểm bán, trạm gom đơn và referral leader.

### 3.5. Offline QR Collection

Thu QR/link tại:

- Spa, gym, yoga, clinic, cửa hàng healthy.
- Chung cư, văn phòng, trường học, khu dân cư.
- Hội chợ, workshop, sự kiện mẹ bé/healthy.
- Quầy bán sản phẩm bổ trợ.

Offline QR thường ít scale hơn web search nhưng context rõ hơn, đặc biệt phù hợp với nhóm khu vực và điểm bán.

### 3.6. Mini Event Activation Source

Mini event khác với việc nhặt QR offline. Đây là nguồn chủ động do mình hoặc partner/leader tổ chức để:

- giới thiệu chương trình hoặc offer;
- cho trải nghiệm sản phẩm/menu/checklist/chính sách;
- kéo người vào đúng target group qua QR/link có tracking;
- tạo tín hiệu sale, CTV, leader hoặc điểm bán ngay sau sự kiện.

Event nên được lưu như source có `event_id`, không chỉ lưu link nhóm:

| Field | Ý nghĩa |
| --- | --- |
| `event_id` | ID sự kiện/activation |
| `event_type` | office_tasting, healthy_workshop, community_booth, leader_meetup, ctv_orientation, partner_demo |
| `research_pack_id` | Tệp khách event đang đánh |
| `host_or_partner_ref` | Leader/đối tác/người tổ chức |
| `event_context` | Vì sao người tham gia phù hợp |
| `target_group_id` | Nhóm Zalo đích |
| `tracked_qr_or_link` | QR/link gắn event/source |
| `offer_refs` | Quà, giá trải nghiệm, chính sách dùng tại event |
| `consent_rule` | Người tham dự đồng ý nhận follow-up như thế nào |
| `post_event_follow_up` | Care/sale/CTV/partner sequence sau event |

Nguồn từ event chỉ được đưa sang Approved Invite Audience hoặc Customer Care Profile khi có opt-in hoặc tương tác hợp lệ:
đăng ký, check-in, quét QR, nhắn bot, nhận quà, hỏi giá, hỏi CTV, hỏi chính sách hoặc mua thử.

### 3.7. Public Link Directory

ZoLink và các directory tương tự chỉ nên dùng ở vai trò:

- Tìm keyword mới.
- Tìm tên nhóm mẫu.
- Tạo candidate sơ cấp.
- Phát hiện cluster đang phổ biến.

Không nên mặc định dùng ở vai trò:

- Nguồn kéo người ưu tiên.
- Bằng chứng nhóm chất lượng.
- Bằng chứng nhóm có buying intent.
- Lý do để tự động join hoặc scan.

Ngoại lệ: nếu một nhóm từ directory có context tốt, đúng use case, member thật, care sample tốt và spam risk thấp, nó vẫn
có thể được nâng hạng như một candidate tốt. Nguồn phát hiện chỉ là một tín hiệu, không phải phán quyết cuối.

## 4. Keyword Universe

| Cluster | Keyword gốc | Keyword mở rộng |
| --- | --- | --- |
| DEAL | săn sale, gom đơn, mua chung, giá sỉ | deal gia đình, mua lẻ giá sỉ, gom ship, chợ tiêu dùng |
| HEALTHY | healthy, eat clean, ăn lành, sữa hạt | bữa sáng healthy, detox, thực đơn lành, đồ uống healthy |
| PAIN | giảm cân, mất ngủ, sau sinh, mỡ máu | nhẹ bụng, giảm mỡ, ăn kiêng, kiểm soát cân nặng, táo bón |
| BUSINESS | CTV, affiliate, kiếm thêm, bán hàng online | không ôm hàng, vốn nhỏ, hoa hồng, cộng tác viên |
| B2B2C | chủ shop, spa, gym, điểm bán | trạm gom đơn, chung cư, văn phòng, đại lý mini |
| COMMUNITY | mẹ bỉm, nội trợ, cư dân, dân văn phòng | hội khách hàng, cộng đồng ăn lành, thử thách 7 ngày |

## 5. Group Candidate DB

Mỗi candidate nên lưu tối thiểu:

| Field | Ý nghĩa |
| --- | --- |
| `candidate_id` | ID nội bộ |
| `source_platform` | Zalo, Facebook, TikTok, Google, offline, directory |
| `discovery_channel` | competitor funnel, public search, account graph, KOC submission, QR, directory |
| `source_quality_tier` | T1, T2, T3 |
| `use_case` | săn sale, healthy, pain, CTV, B2B2C, community, competitor research |
| `source_fit_reason` | Vì sao nguồn này phù hợp với use case hiện tại |
| `group_name` | Tên nhóm |
| `group_link_or_qr` | Link/QR nếu có |
| `found_url_or_context` | Nơi phát hiện link |
| `member_count_estimate` | Số thành viên ước tính hoặc đọc được |
| `privacy_level` | public link, approval required, private, unknown |
| `topic_keywords` | Keyword/chủ đề |
| `cluster_guess` | DEAL, HEALTHY, PAIN, BUSINESS, B2B2C, COMMUNITY |
| `access_status` | not_checked, link_verified, joined, blocked, approval_required |
| `care_sample_status` | none, pending, sampled, unavailable |
| `match_score` | Điểm phù hợp |
| `group_quality_score` | Điểm chất lượng |
| `spam_risk_score` | Điểm rủi ro |
| `final_priority` | S, A, B, C, D |
| `next_action` | verify, sample, join_request, archive, reject |
| `notes` | Ghi chú |

## 6. Chấm Điểm Candidate

Candidate chỉ được đưa vào danh sách nguồn ưu tiên khi qua 5 cửa:

1. **Metadata fit**: tên nhóm, mô tả, số thành viên, cluster có liên quan.
2. **Use-case fit**: nguồn này có phục vụ mục tiêu hiện tại không.
3. **Source context**: nguồn phát hiện có ngữ cảnh đủ rõ hay chỉ là link trôi nổi/directory tự đăng.
4. **Group Care Sample**: có thể thấy cách nhóm được chăm sóc, offer, CTA, phản hồi.
5. **Risk check**: spam, nick ảo, sai tệp, nội dung nhạy cảm, private quá sâu, thiếu quyền.

Gợi ý quyết định:

| Điều kiện | Quyết định |
| --- | --- |
| T1 + đúng use case + match cao + care sample tốt | Ưu tiên sample/join có kiểm soát |
| T1 + sai use case | Lưu làm research, không ưu tiên kéo người |
| T2 + đúng use case nhưng chưa có sample | Verify thêm trước khi join |
| T3 + đúng use case + match cao | Lưu candidate, cần nguồn phụ hoặc sample xác nhận |
| T3 + chỉ có link, không context | Watchlist hoặc archive |
| Thành viên nhiều nhưng sai tệp | Lưu vào `large_wrong-fit_groups` |
| Private/ít thành viên/không rõ chủ đề | Archive hoặc reject |
| Spam link/chợ đăng bài/nick ảo | Reject |

## 7. Tooling MVP

Các tool hiện có/khả dụng trong hệ:

- `getAllGroups`: lấy nhóm account đang tham gia.
- `getRelatedFriendGroup`: lấy nhóm chung với bạn bè.
- `getGroupLinkInfo`: kiểm tra thông tin link mời.
- Listener/inbox parser: bắt link `zalo.me/g/...` hoặc `chat.zalo.me/g/...` trong hội thoại.
- Import Excel/CSV/Form: nhập candidate từ nghiên cứu thủ công, KOC, leader, offline QR.

Chưa coi là MVP:

- `searchGroups(keyword)` trực tiếp trong Zalo.
- Auto join từ kết quả search.
- Auto scan thành viên từ nhóm lạ.

Nếu nghiên cứu được API search từ Zalo Web thì chỉ nên để read-only, experimental, có log và không nối thẳng vào action
queue.

## 8. Output Của Bước Discovery

Bước này phải tạo ra 4 danh sách:

| Output | Mục đích |
| --- | --- |
| `priority_source_groups` | Nhóm đúng tệp, đủ tín hiệu, có thể sample/join có kiểm soát |
| `watchlist_groups` | Nhóm có tiềm năng nhưng thiếu sample hoặc thiếu trust |
| `large_wrong-fit_groups` | Nhóm lớn nhưng chưa đúng tệp, lưu riêng để nghiên cứu sau |
| `rejected_groups` | Nhóm rác, private quá sâu, ít thành viên, sai tệp, spam cao |

Chỉ `priority_source_groups` mới được đưa sang bước mapping vào nhóm đích, kéo người, chăm sóc hoặc CRM.
