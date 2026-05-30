# Leader Import Kit

Mục tiêu: nhập khoảng 150 leader/candidate từ file Google Sheets export HTML/CSV, chuẩn hóa dữ liệu, chia nhóm ưu tiên và tạo output để đưa vào flow Leader/KOC.

## 1. Input

Input hiện tại có thể là:

- `Trang tính1.html` export từ Google Sheets.
- CSV có cùng cột với bảng `BẢNG THEO DÕI LEADER`.

Cột tối thiểu nên có:

- `Họ và tên`
- `SĐT`
- `Nhóm set phù hợp`
- `Mức độ thân thiết`
- `Người phụ trách`
- `Trạng thái liên hệ`

## 2. Chạy import

Từ repo `suja-clone`:

```bash
npm run leaders:import -- --input "/Users/jin/full_scope/Trang tính1.html"
```

Tuỳ chọn:

```bash
npm run leaders:import -- \
  --input "/Users/jin/full_scope/Trang tính1.html" \
  --campaign "LEADER_GIFT_2026_05" \
  --base-url "https://bepyeuthuong.vn/" \
  --out-dir "docs/community-commerce-os/leader-import-kit/output"
```

## 3. Output

Script tạo các file:

| File | Mục đích |
| --- | --- |
| `leader-candidates.normalized.csv` | Tất cả candidate sau chuẩn hóa |
| `leader-candidates.normalized.json` | JSON đầy đủ để import vào DB/API sau này |
| `leaders.import-ready.csv` | Chỉ các dòng đủ field bắt buộc |
| `leader-activation-tasks.csv` | Task cho người phụ trách |
| `leader-import-summary.json` | Tổng hợp số lượng, lỗi, priority |

## 4. Field được sinh thêm

| Field | Ý nghĩa |
| --- | --- |
| `candidate_code` | Mã candidate, ví dụ `LC0001` |
| `leader_code` | Mã leader/ref tạm, ví dụ `NT001` |
| `phone_normalized` | SĐT chuẩn hóa dạng `+84...` |
| `leader_score` | Điểm ưu tiên 0-100 |
| `priority_group` | `priority_a`, `priority_b`, `priority_c`, `nurture` |
| `lifecycle_stage` | Trạng thái trong activation flow |
| `recommended_next_action` | Hành động tiếp theo |
| `ref_link` | Link gắn `ref`, `campaign`, `source` |
| `validation_errors` | Lỗi cần sửa trước khi import |

## 5. Luồng dùng cho 150 leader

```mermaid
flowchart TD
  A[150 dòng trong Google Sheet] --> B[Export HTML/CSV]
  B --> C[npm run leaders:import]
  C --> D[leaders.import-ready.csv]
  C --> E[leader-activation-tasks.csv]
  D --> F[Import vào CRM/DB]
  E --> G[Giao task cho người phụ trách]
  F --> H[Cấp ref/QR/campaign]
  G --> I[Confirm, giao quà, xin feedback]
  I --> J[Promote candidate thành leader chính thức]
```

## 6. Quy tắc import

Một dòng đủ điều kiện import khi không có `validation_errors`.

Các lỗi phổ biến:

- `missing_display_name`
- `missing_phone`
- `missing_gift_set_type`
- `missing_owner_user`

Các dòng lỗi vẫn nằm trong `leader-candidates.normalized.csv` để sửa lại, nhưng không vào `leaders.import-ready.csv`.

## 7. Bước tiếp theo sau import

1. Sửa các dòng có `validation_errors`.
2. Chia owner theo `leader-activation-tasks.csv`.
3. Với `priority_a`: founder/growth lead chăm sóc trực tiếp.
4. Với `priority_b`: giao quà + mini event + QR/ref riêng.
5. Với `priority_c`: giao set nhỏ, đo feedback.
6. Với `nurture`: giữ liên hệ, chưa cấp commission chính thức.

Khi candidate có confirm/feedback/tín hiệu kéo nhóm hoặc bán hàng, mới promote sang bảng `leaders` chính thức.
