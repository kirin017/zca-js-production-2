# Workflow Lập Nhóm Và Nối Nhóm Zalo

## Mục Tiêu

Tài liệu này ghi lại workflow đã dùng để lập hệ thống 56 nhóm Zalo, chuẩn hóa quyền quản trị, chuyển quyền trưởng nhóm về Tân Long và chuẩn bị bước nối nhóm nguồn vào nhóm đích để kéo thành viên đúng tệp.

Nguồn nhóm đích ban đầu:

- `BYT_TỔNG HỢP GR ZALO & MÔ TẢ, QUY ĐỊNH GR_2805.xlsx`
- 3 sheet:
  - `GR SĂN SALE`: 19 nhóm.
  - `GR KIẾM TIỀN`: 26 nhóm.
  - `GR THƯƠNG HIỆU`: 11 nhóm.

Kết quả cuối đã verify:

- Tạo đủ `56/56` nhóm.
- Tân Long là trưởng nhóm `56/56`.
- Đủ member mục tiêu `56/56`.
- Chế độ đóng nhóm đúng `56/56`, chỉ trưởng/phó nhóm được nhắn.

Log verify cuối:

- `outputs/byt-zalo-groups-final-tanlong-owner-verification.json`

## 1. Chuẩn Bị Đầu Vào

### File nhóm đích

File `BYT_TỔNG HỢP GR ZALO & MÔ TẢ, QUY ĐỊNH GR_2805.xlsx` là nguồn tạo nhóm chính.

Cột dùng:

- Tên nhóm.
- Trạng thái/ghi chú.
- Mô tả nhóm.
- Quy định nhóm.
- Tin nhắn chào mừng.

### Thành viên quản trị mục tiêu

Các thành viên cần có trong nhóm:

- Tân Long.
- Phương Anh.
- Quỳnh Đoàn.
- Nguyễn Hữu Huy.
- Jin Nguyễn Hồng Anh.
- Nam.
- Trần Mạnh Tiến.

Nguyên tắc thực tế đã áp dụng:

- Có ai add được thì add trước.
- Member thiếu thì lưu log và add lại sau bằng account có quyền.
- Phó nhóm chỉ set được khi account hiện tại là trưởng nhóm.
- Chuyển trưởng nhóm chỉ account trưởng nhóm hiện tại mới làm được.

## 2. Lập Nhóm Từ Workbook

### Script chính

Script đã dùng:

- `scripts/create-byt-zalo-groups.ts`

Chức năng:

- Đọc 3 sheet trong workbook.
- Tạo nhóm theo tên.
- Add member ban đầu.
- Tạo note quy định nhóm.
- Gửi welcome message nếu có.
- Set `lockSendMsg=1`.
- Lưu checkpoint để resume nếu bị giới hạn tạo nhóm theo ngày.

Checkpoint:

- `outputs/byt-zalo-groups-2805-checkpoint.json`

### Quy trình tạo nhóm

1. Login account bằng QR.
2. Resolve danh sách bạn bè/member ID.
3. Đọc workbook.
4. Scan nhóm đã tồn tại để tránh tạo trùng.
5. Tạo nhóm theo thứ tự 3 sheet.
6. Nếu gặp giới hạn tạo nhóm trong ngày, dừng batch và chuyển sang account khác.
7. Lưu trạng thái từng nhóm vào checkpoint.

### Account đã dùng để tạo nhóm

Các account đã được dùng theo batch do giới hạn tạo nhóm/ngày:

- Phương Anh.
- Tân Long.
- Jin Nguyễn Hồng Anh.
- Quỳnh Đoàn.
- Nam.
- Trần Mạnh Tiến.

## 3. Chuẩn Hóa Cài Đặt Nhóm

Sau khi tạo nhóm, chạy lại bằng account Tân Long để chuẩn hóa:

- Add thiếu member.
- Set nhóm đóng bằng `lockSendMsg=1`.
- Promote phó nhóm nếu Tân Long là trưởng nhóm.
- Nếu Tân chỉ là phó nhóm/admin thì bỏ qua promote và ghi log `deputy:not_owner`.

Log cập nhật:

- `outputs/byt-zalo-groups-tanlong-update-members.json`
- `outputs/byt-zalo-groups-final-verification-after-add.json`

Kết quả sau bước này:

- Found `56/56`.
- Members OK `56/56`.
- Settings OK `56/56`.
- Deputies chỉ đầy đủ ở nhóm Tân Long đang là trưởng nhóm.

## 4. Chuyển Quyền Trưởng Nhóm Về Tân Long

API dùng:

- `changeGroupOwner(memberId, groupId)`

Điều kiện:

- Chỉ trưởng nhóm hiện tại mới chuyển quyền được.
- `memberId` của Tân Long khác nhau theo từng session/account view, nên phải resolve Tân Long trong friend list của từng account owner.

### Quy trình chuyển quyền

1. Verify từ view Tân Long xem nhóm nào Tân chưa là trưởng nhóm.
2. Gom theo `creatorId`/owner hiện tại.
3. Login lại từng account owner bằng QR nếu session lỗi.
4. Với mỗi owner:
   - Tìm Tân Long trong friend list theo username.
   - Scan group theo tên trong session owner.
   - Chỉ chuyển các nhóm mà session đó thật sự là creator/owner.
   - Gọi `changeGroupOwner(tanMemberId, ownerGroupId)`.
   - Verify lại ngay từ session owner.
5. Sau cùng login lại Tân Long và verify toàn bộ 56 nhóm.

### Kết quả chuyển quyền

Các lượt chuyển đã làm:

- Quỳnh Đoàn -> Tân Long: `10/10`.
- Nam -> Tân Long: `10/10`.
- Trần Mạnh Tiến -> Tân Long: `6/6`.
- Phương Anh -> Tân Long: `10/10`.
- Jin Nguyễn Hồng Anh -> Tân Long: `10/10`.

Verify cuối bằng Tân Long:

- `found`: 56.
- `tanOwner`: 56.
- `membersOk`: 56.
- `settingsOk`: 56.

Log liên quan:

- `outputs/byt-zalo-groups-owner-transfer-to-tanlong.json`
- `outputs/byt-zalo-groups-phuong-owner-transfer-to-tanlong.json`
- `outputs/byt-zalo-groups-jin-owner-transfer-to-tanlong.json`
- `outputs/byt-zalo-groups-final-tanlong-owner-verification.json`

## 5. Quy Trình QR Login

Khi session lỗi `zpw_sek bị thiếu hoặc không đúng`, cần login lại QR.

Workflow:

1. Mở QR theo đúng `accountId` nếu account đã có stored session.
2. Server kiểm tra UID khi quét để tránh quét nhầm nick.
3. Nếu quét sai nick, server trả lỗi UID không khớp.
4. Quét lại đúng nick.
5. Sau khi `DONE`, session mới được lưu và dùng tiếp.

Các QR đã dùng trong workflow:

- Tân Long.
- Phương Anh.
- Jin Nguyễn Hồng Anh.

## 6. Nối Nhóm Nguồn Vào Nhóm Đích

Sau khi 56 nhóm đích đã ổn định, bước tiếp theo là nối nhóm nguồn vào nhóm đích để kéo thành viên đúng tệp.

Nguồn nhóm đã cập nhật:

- `DANH SÁCH NHÓM.xlsx`
- `Danh sách nhóm zalo 3_5_26 (1).xlsx`

Đã xuất các file phân loại:

- `outputs/zalo-source-groups-classified-2026-05-28.xlsx`
- `outputs/zalo-source-groups-metrics-scored-2026-05-28.xlsx`

### Nguyên tắc nối nhóm

- Không kéo đại trà.
- Không kéo nhóm private nhỏ, ít thành viên, hoặc lệch tệp.
- Nhóm đông nhưng chưa đúng tệp thì lưu sang side pool.
- Ưu tiên target chuyển đổi cao.
- Chỉ kéo member có dấu hiệu phù hợp sau khi quét/lọc.

### Phân loại nhóm nguồn

Các nhóm nguồn được chấm theo metrics:

- `MATCH_SCORE`.
- `BUYING_INTENT_SCORE`.
- `PAIN_LEVEL_SCORE`.
- `SPENDING_POWER_SCORE`.
- `REFERRAL_SCORE`.
- `BUSINESS_INTEREST_SCORE`.
- `GROUP_QUALITY_SCORE_EST`.
- `SPAM_RISK_SCORE`.
- `FINAL_SCORE`.
- `TIER`: `S`, `A`, `B`, `C`, `D`.

Sheet trong file metrics:

- `Summary`.
- `Tier_S_A_Priority`.
- `Tier_B_C_Nurture`.
- `Large_OffTarget_SidePool`.
- `Excluded_D`.
- `All_Metrics_Scored`.
- `Metrics_Guide`.
- `Raw_Source`.

## 7. Mapping Nhóm Nguồn Sang Nhóm Đích

### Cluster nguồn

| Cluster | Dấu hiệu | Nhóm đích |
| --- | --- | --- |
| `DEAL` | săn sale, voucher, Shopee, deal, tổng kho, kho sỉ | `GR SĂN SALE` |
| `HEALTHY` | healthy, eat clean, dinh dưỡng, sữa hạt | `GR THƯƠNG HIỆU` |
| `PAIN` | giảm cân, mất ngủ, sau sinh, mỡ máu | `GR THƯƠNG HIỆU` |
| `BUSINESS` | CTV, affiliate, chủ shop, nguồn hàng, bán hàng | `GR KIẾM TIỀN` |
| `COMMUNITY` | mẹ bỉm, cư dân, nội trợ, gia đình | `GR SĂN SALE` hoặc `GR THƯƠNG HIỆU` |
| `PREMIUM` | chủ shop, spa, gym, doanh nhân | `GR KIẾM TIỀN` / điểm bán |
| `REFERRAL` | admin, leader, cộng đồng riêng | `GR KIẾM TIỀN` / B2B2C |

### Tier hành động

| Tier | Ý nghĩa | Hành động |
| --- | --- | --- |
| `S` | Chốt sales ngay | Quét/lọc member trước, batch nhỏ, CTA rõ |
| `A` | Nuôi ngắn | Review nhanh rồi test batch 10-20 |
| `B` | Nuôi dài | Lưu pipeline, cần thêm content hoặc dữ liệu quality |
| `C` | Branding | Chỉ dùng thử nghiệm, chưa kéo mạnh |
| `D` | Bỏ | Không kéo |

## 8. Workflow Kéo Thành Viên Từ Nhóm Nguồn

1. Chọn nhóm nguồn trong sheet `Tier_S_A_Priority`.
2. Kiểm tra nhóm có link public hoặc account đang là member.
3. Dùng tool quét link/group để lấy member nếu cần.
4. Lọc member:
   - Có profile thật.
   - Có tương tác gần đây.
   - Có dấu hiệu mua, hỏi giá, hỏi review, quan tâm CTV/affiliate.
   - Không phải nick spam/shop spam.
   - Chưa ở nhóm đích.
5. Mapping member sang nhóm đích theo `recommended_target_group`.
6. Chia batch nhỏ.
7. Add/invite bằng Tân Long hoặc account phù hợp.
8. Ghi log kết quả.
9. Sau 24h, đăng bài chăm sóc đúng ngữ cảnh nhóm.

## 9. Batch Và Log Bắt Buộc

### Batch plan

| Cột | Ý nghĩa |
| --- | --- |
| `date` | Ngày chạy batch |
| `account` | Account dùng để add/invite |
| `source_group` | Nhóm nguồn |
| `target_group` | Nhóm đích |
| `member_count_planned` | Số người dự kiến |
| `member_count_done` | Số người đã add/invite |
| `status` | planned/running/done/failed/skipped |
| `error_notes` | Lỗi nếu có |

### Invite log

| Cột | Ý nghĩa |
| --- | --- |
| `timestamp` | Thời điểm thao tác |
| `source_group` | Nhóm nguồn |
| `target_group` | Nhóm đích |
| `member_id` | UID member |
| `member_name` | Tên member |
| `action` | add/invite/skip |
| `result` | success/failed/skipped |
| `error` | Lỗi API nếu có |
| `notes` | Lý do chọn/loại |

## 10. Quy Tắc An Toàn

- Không add quá nhanh.
- Không add sai tệp.
- Không add hàng loạt từ nhóm lệch tệp.
- Không kéo nhóm private nhỏ hoặc ít member.
- Không kéo người đã từ chối hoặc phản ứng tiêu cực.
- Nếu bị lỗi quyền, giới hạn, hoặc session lỗi, dừng batch và ghi log.
- Nếu tỷ lệ out cao, dừng nhóm nguồn đó.
- Chỉ scale khi:
  - `Invite Acceptance Rate > 40%`.
  - `Group Retention 7d > 60%`.
  - `Active Member Rate > 30%`.

## 11. Checklist Trước Khi Chạy Batch

- Tân Long còn session đăng nhập.
- Tân Long là trưởng nhóm đích.
- Nhóm đích đã có bài chào mừng hoặc bài chăm sóc gần nhất.
- Nhóm đích đang đóng đúng chế độ.
- Nhóm nguồn nằm trong tier `S` hoặc `A`, hoặc được duyệt thủ công.
- Đã loại trùng member.
- Đã chuẩn bị log.
- Đã đặt giới hạn batch nhỏ.

## 12. Tài Liệu Liên Quan

- `docs/community-commerce-os/zalo-group-care-7-day-plan.md`
- `docs/community-commerce-os/zalo-content-production-review-plan.md`
- `docs/community-commerce-os/zalo-member-invite-knowledge-base-sop.md`
- `docs/community-commerce-os/zalo-group-classification-metrics.md`

