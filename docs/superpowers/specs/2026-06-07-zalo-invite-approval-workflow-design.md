# Zalo Invite Approval Workflow Design

Date: 2026-06-07

## Purpose

Build a controlled workflow for inviting members from scanned source Zalo groups into BYT-owned target Zalo groups.
The workflow must support small pilot batches, operator approval before sending, message templates that include the
target group link, and complete logs for safety, attribution, and iteration.

This is a design spec only. It does not authorize bulk sending or unattended automation.

## Source Inputs

- Source group classification workbook:
  `outputs/zalo-source-groups-classified-2026-05-28.xlsx`
- Primary source sheet:
  `All_Deduped`
- Useful source columns:
  `classification`, `priority`, `target_cluster`, `recommended_target_group`, `conversion_score`, `name`,
  `member_count`, `access_status`, `link`, `group_id`, `accounts`, `matched_keywords`, `recommended_action`
- Target group Google Sheet:
  `https://docs.google.com/spreadsheets/d/1fgHCQD4PO1fJ5y15z-oWppsj4Y8GNIBW5TKLYVPNcNc/edit`
- Target tab confirmed from `gid=339920382`:
  `Long lập`
- Useful target columns:
  `Tên nhóm`, `Link nhóm`, `Nick cầm trưởng nhóm`, `Phân quyền`, `Setting nhóm`, `Mô tả nhóm`, `Bật link nhóm`,
  `Content nuôi nhóm`, `Content kéo nhóm`, `Trạng thái kéo nhóm`

## Cluster Model

The invite workflow should normalize source and target groups into four business clusters:

| Canonical cluster | Source interpretation | Target examples |
| --- | --- | --- |
| `GR SĂN SALE` | Existing `GR SĂN SALE` rows | `MUA LẺ RẺ NHƯ MUA BUÔN`, `HỘI GOM ĐƠN GIÁ GỐC`, `NGHIỆN SALE` |
| `GR KIẾM TIỀN` | Existing `GR KIẾM TIỀN` rows | `KIẾM THÊM 10TR/1 THÁNG VỚI AFF`, `CỘNG ĐỒNG KINH DOANH 0 VỐN` |
| `GR ĂN LÀNH - SỐNG KHỎE` | Existing `GR THƯƠNG HIỆU` rows | `KHỎE LÀ ĐẸP - BẾP YÊU THƯƠNG`, `THỰC ĐƠN GIẢM CÂN CÙNG BẾP YÊU THƯƠNG` |
| `GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP` | Target-side split from partner, point, shop, community-owner groups | `LIÊN MINH ĐIỂM BÁN`, `LIÊN MINH CHỦ SHOP & NGƯỜI TIÊU DÙNG` |

Current source classification has high/medium confidence mostly for `GR SĂN SALE`, `GR KIẾM TIỀN`, and
`GR THƯƠNG HIỆU`. The workflow should treat `GR THƯƠNG HIỆU` as `GR ĂN LÀNH - SỐNG KHỎE` for invitation purposes.
The fourth cluster is primarily derived from target group names and should receive members only when the source context
clearly indicates owner, shop, point-of-sale, B2B, or community-leader intent.

## Recommended Operating Mode

Use semi-automated approval:

1. The system creates invite candidates and proposed messages.
2. The operator reviews the batch before any send occurs.
3. Only approved rows enter the send queue.
4. The app sends within per-account and per-source limits.
5. Every send attempt and result is logged.

The first message includes the target group link. It should still be soft, relevant, and easy to ignore.

## Workflow

1. Import source groups from the classified workbook.
2. Import target groups from the Google Sheet tab `Long lập`.
3. Normalize target groups into the four canonical clusters.
4. Match each source group to one target group, preferring:
   - exact `recommended_target_group` match;
   - otherwise same canonical cluster plus closest keyword fit;
   - otherwise mark as `needs_review`.
5. Select pilot source groups from `ƯU TIÊN CAO` and `ƯU TIÊN TRUNG BÌNH`.
6. Scan members from selected source groups.
7. Deduplicate member candidates across source groups and prior sends.
8. Create invite candidates with:
   - source group;
   - target group;
   - target group link;
   - sending account;
   - message template;
   - risk flags;
   - approval status.
9. Operator reviews and approves, skips, or edits candidates.
10. Approved candidates are sent through a rate-limited queue.
11. Results are logged and visible in reporting.
12. Batch stops automatically when stop rules are triggered.

## Pilot Limits

Default pilot limits:

| Limit | Default |
| --- | --- |
| Candidates per source group per day | 5-10 |
| Sends per account per day | 10-30 |
| Source groups in first pilot | 3-5 |
| Target groups in first pilot | 3-5 |
| Same recipient retry window | no retry within 14 days |
| Same source group revisit window | review after 3 days |

The app should make these configurable, but conservative defaults should be used until there is enough response data.

## Stop Rules

Pause a batch automatically if any of these occur:

- send failures spike above a configured threshold;
- many recipients reject, block, or respond negatively;
- one account gets repeated send errors;
- target group link becomes unavailable;
- operator marks the source group as low quality;
- duplicate sends are detected;
- the target group is not ready for traffic.

For pilot mode, a practical initial stop rule is: pause if a batch receives 3 negative responses or 5 failed sends before
completing the daily quota.

## Message Templates

All invite templates should use `em`, not `mình`.

### Săn Sale

Em thấy anh/chị đang ở nhóm về săn sale/gom đơn nên gửi anh/chị nhóm này tham khảo. Bên em có nhóm
`[TARGET_GROUP]` để cập nhật deal, gom đơn và sản phẩm giá tốt rõ thông tin. Nếu phù hợp anh/chị vào xem nhé:
`[TARGET_LINK]`. Nếu không phù hợp em xin phép không làm phiền thêm.

### Kiếm Tiền

Em thấy anh/chị đang ở nhóm về affiliate/kiếm thêm thu nhập nên gửi anh/chị nhóm này tham khảo. Bên em có nhóm
`[TARGET_GROUP]` chia sẻ cách làm cộng tác viên, affiliate và bán hàng nhỏ theo hướng thực tế, không hứa thu nhập ảo:
`[TARGET_LINK]`. Nếu không phù hợp em xin phép không làm phiền thêm.

### Ăn Lành - Sống Khỏe

Em thấy anh/chị quan tâm chủ đề ăn lành/sống khỏe nên gửi anh/chị nhóm này tham khảo. Bên em có nhóm
`[TARGET_GROUP]` để chia sẻ thực đơn, món healthy và cách duy trì thói quen ăn uống nhẹ nhàng hơn:
`[TARGET_LINK]`. Nếu không phù hợp em xin phép không làm phiền thêm.

### Liên Minh / Điểm Bán / Chủ Shop

Em thấy anh/chị có thể quan tâm đến hợp tác điểm bán/chủ shop/cộng đồng nên gửi anh/chị nhóm này tham khảo. Bên em có
nhóm `[TARGET_GROUP]` để kết nối sản phẩm, điểm bán, gom đơn và cơ hội bán chéo rõ ràng:
`[TARGET_LINK]`. Nếu không phù hợp em xin phép không làm phiền thêm.

## Data Model

### Source Group

- `source_group_id`
- `source_group_name`
- `source_link`
- `source_account`
- `classification`
- `priority`
- `canonical_cluster`
- `member_count`
- `matched_keywords`
- `access_status`

### Target Group

- `target_group_id`
- `target_group_name`
- `target_link`
- `canonical_cluster`
- `owner_account`
- `is_link_enabled`
- `is_content_ready`
- `traffic_status`

### Invite Candidate

- `candidate_id`
- `recipient_id`
- `recipient_display_name`
- `source_group_id`
- `target_group_id`
- `sending_account_id`
- `template_key`
- `message_text`
- `approval_status`: `pending`, `approved`, `skipped`, `sent`, `failed`, `paused`
- `risk_flags`
- `created_at`
- `approved_at`
- `sent_at`

### Invite Event

- `event_id`
- `candidate_id`
- `event_type`: `queued`, `approved`, `sent`, `failed`, `negative_response`, `manual_note`, `joined_if_detected`
- `event_payload`
- `created_at`

## UI Surface

Add an operator review surface to the main operations console:

- source group filter;
- target group filter;
- cluster filter;
- priority filter;
- batch size control;
- generated candidate table;
- per-row approve/skip/edit;
- approve batch;
- pause source group;
- send status and recent errors;
- daily quota counters per account;
- reporting by source group, target group, and cluster.

Rows should show enough context to avoid blind approval:

- recipient display name;
- source group name;
- target group name and link;
- message preview;
- matched keywords;
- prior send history if any;
- risk flags.

## Error Handling

- Missing target link: candidate cannot be approved.
- Target group not ready: candidate is marked `needs_review`.
- Duplicate recipient already sent: skip by default.
- Source group cannot be scanned: log failure and pause source group.
- Sending account disconnected: pause candidates for that account.
- Zalo send error: retry only after operator review; no automatic retry loop in pilot.

## Metrics

Track pilot performance by source group, target group, account, and cluster:

- candidates generated;
- approved;
- skipped;
- sent;
- failed;
- negative responses;
- positive responses if captured;
- joined target group if detectable;
- sends per account per day;
- duplicate prevention count.

## Non-Goals

- No direct bulk invite without operator approval.
- No unattended scheduled sending in the first implementation.
- No bypassing Zalo risk controls or rate limits.
- No medical/health claims in invite messages.
- No promise of income in `GR KIẾM TIỀN` messages.
- No scraping or storing sensitive personal details beyond what is necessary for invite tracking.

## Acceptance Criteria

- The app can map classified source groups to BYT target groups across the four canonical clusters.
- The app can generate a small invite candidate batch without sending immediately.
- The operator can approve, skip, or edit candidate messages.
- Approved candidates are sent with conservative per-account limits.
- Every candidate and send event is logged.
- Stop rules can pause a risky batch.
- Message templates use `em` and include the target group link.
- The first pilot can be run against selected high/medium priority source groups without changing unrelated Zalo flows.
