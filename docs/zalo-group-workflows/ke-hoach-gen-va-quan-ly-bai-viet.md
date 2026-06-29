# Kế hoạch GEN BÀI & QUẢN LÝ BÀI VIẾT — Hệ nhóm Zalo Bếp Yêu Thương

> Nguồn: Google Sheet "KẾ HOẠCH NUÔI DƯỠNG NHÓM ZALO BẾP YÊU THƯƠNG - 30 NGÀY"
> (13 tab: `00_Dashboard`, `01_TỔNG QUAN GR ZALO`, `02_Pillars`, `03_MauDeal`, 8 tab `Lich_*`, `KeHoach_ChiTiet`).
> Mục tiêu tài liệu: biến sheet tĩnh thành một quy trình gen bài + đăng + theo dõi chạy được, nối với tooling `zca-js`.

---

## 1. Hiện trạng & khoảng trống

**Quy mô (theo `00_Dashboard`):**

| Loại group | Số nhóm | Tần suất | Bài/tháng |
|---|---|---|---|
| Mua lẻ rẻ như mua buôn | 1 | >10/ngày | 330 |
| Mua gom giá tốt | 16 | 5/ngày | 2.400 |
| Liên minh tiêu dùng thông minh | 22 | 5/ngày | 3.300 |
| Liên minh tiêu dùng & điểm bán | 4 | 3/ngày | 360 |
| BYT – Membership | 3 | 1–2/ngày | 180 |
| BYT – Official | 1 | 1/ngày | 30 |
| Kiếm tiền / Affiliate | 5 | 2/ngày | 300 |
| Hôm nay Bếp có gì? | 1 | 5/ngày | 150 |
| **Tổng** | **53** | **~235/ngày** | **7.050** |

**Đã có sẵn (tài sản tốt):**
- `02_Pillars`: 9 trụ cột nội dung theo loại group (tần suất, khung giờ, nội dung trọng tâm, mục tiêu, nguồn).
- `03_MauDeal`: **21 template** (DEAL_LE, DEAL_GOM, MENU, MEMBER_DEAL, PARTNER_DEAL, AFF_DEAL, FLASH_DEAL, MINIGAME, FEEDBACK, KNOWLEDGE, CHECKLIST, RECRUIT_POINT, TRAINING, VINHDANH, STORY, CAMPAIGN, CHARITY, REMINDER, COMPARISON…), mỗi template có **khung tin nhắn copy nhanh** + **prompt sinh ảnh poster**.
- 8 tab `Lich_*`: lịch theo ngày/khung giờ (ngày, tuần, STT, giờ, pillar, chủ đề, mục tiêu, Template ID, form tin nhắn, prompt poster, nguồn, trạng thái, owner).
- `01_TỔNG QUAN` + `KeHoach_ChiTiet`: danh sách 53 nhóm + link + tệp khách + ghi chú cá nhân hóa từng nhóm.

**Khoảng trống cần lấp (đây là việc của kế hoạch này):**
1. Lịch toàn **placeholder** (`[tên sản phẩm]`, `[giá]`, `[SL]`, `[giờ chốt]`, `[khu vực]`) — chưa có dữ liệu deal/menu **theo ngày**.
2. Chưa có cơ chế **gen text + poster hàng loạt** từ template.
3. Chưa có **đăng tự động** + **theo dõi trạng thái** từng bài.
4. **Rủi ro spam/ban**: 53 nhóm × nội dung giống hệt → Zalo dễ khóa. Cần biến thể + giãn nhịp.
5. 7.050 bài/tháng là **quá tải nếu làm tay** → bắt buộc tự động hoá phần lặp.

---

## 2. Kiến trúc dữ liệu — tách 3 lớp

Chìa khoá để không phải sửa 7.050 ô mỗi tháng: **tách phần cố định khỏi phần thay đổi.**

```
BÀI CUỐI = Template (03) × Lịch (Lich_*) × Deal-ngày × Cá-nhân-hoá (01 / KeHoach_ChiTiet)
```

| Lớp | Nguồn | Tần suất đổi | Ai phụ trách |
|---|---|---|---|
| **Khung** (template + pillar) | `02_Pillars`, `03_MauDeal` | hiếm khi | Content lead |
| **Biến theo ngày** (sản phẩm, giá, SL, giờ chốt) | *tab mới* `Data_Deal_Ngay` | mỗi ngày | Admin vận hành |
| **Cá nhân hoá** (tên khu/tòa, tệp khách) | `01`, `KeHoach_ChiTiet` | hiếm khi | Content lead |

**Đề xuất bổ sung 2 tab vào sheet:**
- `Data_Deal_Ngay` — admin chỉ điền: `ngày | template_id | sản phẩm | giá lẻ | giá deal/gom | SL | giờ chốt | ghi chú`. Đây là **input duy nhất phải nhập mỗi ngày**.
- `Render_Queue` — **output máy sinh ra**: `ngày | giờ | group_id | tên nhóm | template_id | text_cuối | poster_path | trạng thái | msg_id | owner`. Đây là bảng để duyệt và để bot đọc đi đăng.

> Khi lên quy mô, thay 2 tab này bằng bảng trong DB của server (`server/src/store.ts`) — xem mục 6.

---

## 3. Pipeline GEN BÀI (4 bước)

**Bước 1 — Nhập biến ngày.** Admin điền `Data_Deal_Ngay` (5–15 dòng deal/menu cho ngày hôm đó).

**Bước 2 — Sinh text.** Với mỗi dòng lịch cần đăng:
- Lấy khung tin nhắn theo `template_id` từ `03_MauDeal`.
- Thay placeholder bằng dữ liệu `Data_Deal_Ngay` + tên khu từ `01`.
- **Sinh 3–5 biến thể/template** để 53 nhóm không nhận text giống hệt (chống ban): đổi câu mở đầu, hoán vị thứ tự dòng, đổi emoji, đổi CTA đồng nghĩa. Mỗi nhóm bốc 1 biến thể theo vòng xoay.

**Bước 3 — Sinh poster.** Lấy cột *"Prompt generate ảnh poster"*, điền `[chủ đề/sản phẩm]`, `[giá]`, `[giờ chốt]`, chạy batch qua image model (Canva/AI), lưu file → `poster_path`. Có thể tái dùng 1 poster cho cả cụm nhóm cùng loại để tiết kiệm.

**Bước 4 — Ghép `Render_Queue`.** Mỗi bản ghi = `{group_id, giờ, text_cuối, poster_path, template_id, trạng thái="Đã gen"}`.

**Hai mức triển khai:**
- **Bán tự động (làm ngay):** dùng Claude/AI theo prompt mẫu (mục 8) để gen text + biến thể, dán vào `Render_Queue`; poster gen qua công cụ ảnh. Đăng tay/bán tay.
- **Tự động (script):** script đọc sheet qua endpoint CSV `…/gviz/tq?tqx=out:csv&sheet=<tên_tab>` → render → ghi DB/`Render_Queue`.

---

## 4. QUẢN LÝ & ĐĂNG BÀI

**Vòng đời trạng thái mỗi bài (cột "Trạng thái"):**

```
Chưa gen → Đã gen → Chờ duyệt → Đã duyệt → Đã lên lịch → Đang đăng → Đã đăng
                                                              └──→ Lỗi → (Retry)
```

**Hàng đợi đăng (scheduler):**
- Mỗi bản ghi `Render_Queue` ở trạng thái *Đã duyệt* → map sang job `{account_id, group_id, giờ, text, poster}`.
- Tới giờ → đẩy vào hàng đợi có **giới hạn đồng thời** + **jitter thời gian** (lệch ±3–10 phút mỗi nhóm).

**Đăng qua `zca-js`:**
```ts
await api.sendMessage(
  { msg: text, attachments: posterPath ? [posterPath] : undefined },
  groupId,
  1 /* threadType: group */,
);
```
Đã có sẵn route mẫu trong repo: `POST /messages/:accountId/thread/group/:groupId/send` (hỗ trợ cả text + ảnh, `server/src/routes/messages.ts`).

**Chống ban (bắt buộc — phần dễ hỏng nhất):**
- **Biến thể nội dung**: không gửi text/poster y hệt sang nhiều nhóm cùng lúc (xem Bước 2).
- **Giãn nhịp**: jitter giờ đăng; giới hạn N bài/giờ/account; nghỉ ngẫu nhiên giữa các lần gửi.
- **Xoay account**: chia 53 nhóm cho nhiều account đã "warm-up", mỗi account phụ trách 1 cụm.
- **Warm-up**: account mới đăng ít, tăng dần; ưu tiên account đã là admin nhóm.

**Theo dõi & báo cáo:**
- Lưu `msg_id` + thời gian + success/fail mỗi bài.
- Nghe `reaction` / comment qua `Listener` (`src/apis/listen.ts`) để đo tương tác.
- Dashboard: tỷ lệ đăng thành công, bài lỗi cần retry, nhóm im lặng, số comment CTA (`ĐẶT`, `GOM`, `MENU`…).

---

## 5. Lộ trình triển khai (theo pha)

| Pha | Thời gian | Việc | Kết quả |
|---|---|---|---|
| **Pha 0** | Tuần này | Chuẩn hoá sheet: thêm `Data_Deal_Ngay` + `Render_Queue`. Gen TAY 1 loại nhóm (Mua gom – 16 nhóm) cho 1 ngày, đăng tay. | Xác nhận khung text/poster chạy thật, đo phản hồi. |
| **Pha 1** | Tuần 2 | Script gen text + biến thể + điền `Render_Queue` từ sheet. Poster gen batch. Vẫn **duyệt + đăng tay**. | Hết việc nhập tay, còn việc duyệt. |
| **Pha 2** | Tuần 3–4 | Nối `zca-js`: scheduler + hàng đợi + đăng tự động cho **1–2 nhóm pilot**, có tracking `msg_id`/lỗi + jitter. | Đăng tự động an toàn ở quy mô nhỏ. |
| **Pha 3** | Tháng 2 | Scale full 53 nhóm, xoay account, anti-ban, dashboard báo cáo + đo chuyển đổi. | Vận hành ổn định 7.050 bài/tháng (hoặc bản rút gọn ưu tiên nhóm chuyển đổi cao). |

---

## 6. Mapping vào codebase `zca-js`

| Thành phần kế hoạch | Có sẵn / cần thêm |
|---|---|
| Gửi text + ảnh tới group | ✅ `src/apis/sendMessage.ts` + `uploadAttachment.ts` |
| API route đăng bài | ✅ `POST /messages/:accountId/thread/group/:groupId/send` |
| Lấy danh sách group_id | ✅ `api.getAllGroups()` / snapshot trong store |
| Mẫu hàng đợi + giới hạn đồng thời | ✅ `recentSyncQueue` trong `messages.ts` (pattern: queue + concurrency cap + pump) → nhân bản thành `postQueue` |
| Lưu bài đã lên lịch | ➕ thêm type `StoredScheduledPost` trong `store.ts` (tham chiếu `StoredActionQueueItem` đã có) |
| Nghe tương tác | ✅ `Listener` (`reaction`, `message`) trong `src/apis/listen.ts` |
| Đọc sheet làm nguồn | ➕ script gọi `…/gviz/tq?tqx=out:csv&sheet=<tab>` |

> Gợi ý: dựng `server/src/routes/posts.ts` (CRUD `Render_Queue` + duyệt) và `server/src/post-scheduler.ts` (queue + jitter + gọi `sendMessage`), tái dùng đúng pattern queue của sync hiện tại.

---

## 7. Rủi ro & lưu ý

- **Ban Zalo là rủi ro số 1** → ưu tiên biến thể nội dung + rate limit + warm-up account hơn là tốc độ.
- **7.050 bài/tháng** có thể không cần đăng đủ: nên ưu tiên nhóm chuyển đổi cao (Mua gom, Hôm nay Bếp, Membership), giảm tải nhóm phụ.
- **Tuân thủ nội dung**: template `KNOWLEDGE` đã có lưu ý "không thay thế tư vấn y tế" — giữ nguyên, tránh khẳng định công dụng quá đà.
- **Một nguồn sự thật**: tránh sửa song song sheet + DB. Pha 0–1 dùng sheet; từ Pha 2 chuyển dần `Render_Queue` về DB.

---

## 8. Phụ lục — Prompt mẫu để gen text hàng loạt

```
Bạn là content marketer cho "Bếp Yêu Thương". Sinh <N> bài đăng Zalo từ template dưới.
- Template (giữ cấu trúc, thay placeholder): <dán khung tin nhắn từ 03_MauDeal>
- Dữ liệu ngày: sản phẩm=<...>, giá lẻ=<...>, giá deal/gom=<...>, SL=<...>, giờ chốt=<...>
- Nhóm/khu vực: <tên khu từ tab 01> | Tệp khách: <từ KeHoach_ChiTiet>
Yêu cầu: tạo <N> biến thể khác nhau rõ rệt (mở đầu, emoji, thứ tự dòng, CTA đồng nghĩa)
để tránh trùng khi đăng nhiều nhóm. Mỗi bài <25 từ trên poster, giọng healthy/thân thiện,
giữ đúng CTA keyword (ĐẶT/GOM/MENU/MỞ THẺ...). Trả về JSON: [{variant, text}].
```

Ví dụ output (DEAL_GOM – nhóm STARLAKE):
> 🥬 [GOM NHÓM GIÁ TỐT] Sữa hạt Giọt Lành – cư dân STARLAKE ơi!
> • Gom 5 người: 45k → **38k/người**
> • Đã có 3/5 suất • Chốt 19h30 hôm nay
> Cmt **"GOM + số lượng + tòa"** để giữ suất nhé!

---

*Tài liệu lập từ dữ liệu sheet ngày 2026-06-19. Cập nhật khi thay đổi pillar/template.*
