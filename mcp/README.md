# zca-js MCP Server

MCP (Model Context Protocol) server cho Zalo Web API, wrapper của thư viện [zca-js](https://github.com/RFS-ADRENO/zca-js).

**90+ tools** — gồm Phase 1 server-backed tools và direct Zalo SDK tools.

---

## Cài đặt và chạy

### 1. Build zca-js

```bash
# Tại thư mục gốc zca-js/
bun install && bun run build
```

### 2. Cài đặt MCP server

```bash
cd mcp/
bun install && bun run build
```

### 3. Cấu hình Claude Code

Thêm vào `~/.claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "zalo": {
      "command": "node",
      "args": ["/đường/dẫn/đến/zca-js/mcp/dist/index.js"],
      "env": {
        "ZALO_COOKIE": "<JSON string của cookie.json>",
        "ZALO_IMEI": "<giá trị IMEI từ localStorage>",
        "ZALO_USER_AGENT": "<User-Agent của trình duyệt>"
      }
    }
  }
}
```

### Lấy thông tin xác thực

1. Đăng nhập [chat.zalo.me](https://chat.zalo.me) trên trình duyệt
2. Mở DevTools → Console:
   - `IMEI`: `localStorage.getItem('z_uuid')` hoặc `localStorage.getItem('sh_z_uuid')`
   - `User-Agent`: `navigator.userAgent`
3. Cookie: dùng extension [J2TEAM Cookies](https://chromewebstore.google.com/detail/j2team-cookies/okpidcojinmlaakglciglbpcpajaibco) hoặc [ZaloDataExtractor](https://github.com/JustKemForFun/ZaloDataExtractor)
4. `ZALO_COOKIE` = `JSON.stringify(<nội dung file cookie.json>)`

---

## Danh sách Tools

### Quy ước tham số

| Tham số | Kiểu | Mô tả |
|---------|------|-------|
| `thread_id` | string | ID người dùng hoặc nhóm |
| `type` | `"user"` \| `"group"` | Loại thread — mặc định `"user"` |
| `group_id` | string | ID nhóm |
| `user_id` | string | ID người dùng Zalo |
| `member_id` | string \| string[] | ID thành viên, có thể truyền mảng |

---

### 📈 Phase 1 Server-Backed

Các tool này gọi Operations Server và dùng store/action queue/guardrails thay vì mutate Zalo trực tiếp.

#### `phase1_create_agent_job`
Tạo agent job cho các việc như discovery, scoring, content, queue building, runner, audit.

#### `phase1_list_agent_jobs`
List agent jobs theo `status`, `type`, `campaign_id`, `assigned_agent`.

#### `phase1_claim_agent_job`
Agent claim job kế tiếp hoặc một `job_id` cụ thể.

#### `phase1_complete_agent_job`
Đánh dấu job thành công và lưu `output` / `action_ids`.

#### `phase1_fail_agent_job`
Đánh dấu job `failed`, `blocked`, `cancelled`, hoặc đưa về `queued`.

#### `phase1_import_group_links`
Import và dedupe link nhóm vào `group_candidates`.

#### `phase1_inspect_group_links`
Tạo/chạy inspect metadata nhóm bằng Phase 1.

#### `phase1_enqueue_action`
Tạo action queue. Outbound actions vẫn cần approval trước khi chạy.

#### `phase1_run_next_action`
Chạy action đã đủ điều kiện qua guardrails của server.

---

### 📋 Tài khoản (Account)

#### `get_own_id`
Lấy user ID của tài khoản đang đăng nhập.
- Params: _(không có)_
- Returns: `string` — user ID

#### `fetch_account_info`
Lấy thông tin profile đầy đủ của tài khoản.
- Params: _(không có)_
- Returns: `{ userId, displayName, avatar, ... }`

#### `get_settings`
Lấy cài đặt tài khoản (thông báo, quyền riêng tư, ...).
- Params: _(không có)_

#### `update_profile_bio`
Cập nhật bio/trạng thái tài khoản.
- `bio` *(string, bắt buộc)* — Nội dung bio mới

#### `update_active_status`
Bật/tắt hiển thị trạng thái online.
- `active` *(boolean, bắt buộc)* — `true` = hiển thị online, `false` = ẩn

#### `update_lang`
Đổi ngôn ngữ tài khoản.
- `language` *(string, bắt buộc)* — `"VI"` hoặc `"EN"`

#### `get_avatar_list`
Lấy lịch sử ảnh đại diện.
- `count` *(number)* — Số ảnh (mặc định: 50)
- `page` *(number)* — Trang (mặc định: 1)

#### `get_avatar_url_profile`
Lấy URL ảnh đại diện của một hoặc nhiều người dùng.
- `user_ids` *(string \| string[], bắt buộc)* — ID người dùng hoặc mảng ID

#### `get_qr`
Lấy URL mã QR của một hoặc nhiều người dùng.
- `user_ids` *(string \| string[], bắt buộc)* — ID người dùng hoặc mảng ID

#### `keep_alive`
Gửi ping giữ phiên làm việc.
- Params: _(không có)_

---

### 👤 Bạn bè (Friends)

#### `find_user`
Tìm người dùng Zalo theo số điện thoại.
- `phone_number` *(string, bắt buộc)* — VD: `"0909090909"`
- Returns: `{ uid, display_name, zalo_name, avatar, ... }`

#### `get_user_info`
Lấy thông tin profile người dùng theo ID.
- `user_id` *(string, bắt buộc)*

#### `get_multi_users_by_phones`
Lấy thông tin nhiều người dùng theo số điện thoại.
- `phone_numbers` *(string \| string[], bắt buộc)*

#### `get_all_friends`
Lấy toàn bộ danh sách bạn bè.
- Params: _(không có)_
- Returns: `User[]`

#### `get_close_friends`
Lấy danh sách bạn thân (best friends).
- Params: _(không có)_

#### `get_friend_recommendations`
Lấy danh sách gợi ý kết bạn (người quen chung).
- Params: _(không có)_

#### `get_friend_request_status`
Kiểm tra trạng thái lời mời kết bạn với một người dùng.
- `user_id` *(string, bắt buộc)*
- Returns: `{ status, isRecv, isSent }`

#### `get_sent_friend_request`
Lấy danh sách lời mời kết bạn đã gửi.
- Params: _(không có)_

#### `send_friend_request`
Gửi lời mời kết bạn.
- `user_id` *(string, bắt buộc)*
- `message` *(string, bắt buộc)* — Lời nhắn kèm theo

#### `accept_friend_request`
Chấp nhận lời mời kết bạn.
- `user_id` *(string, bắt buộc)*

#### `reject_friend_request`
Từ chối lời mời kết bạn.
- `user_id` *(string, bắt buộc)*

#### `undo_friend_request`
Thu hồi lời mời kết bạn đã gửi.
- `user_id` *(string, bắt buộc)*

#### `remove_friend`
Xóa bạn.
- `user_id` *(string, bắt buộc)*

#### `block_user`
Chặn người dùng.
- `user_id` *(string, bắt buộc)*

#### `unblock_user`
Bỏ chặn người dùng.
- `user_id` *(string, bắt buộc)*

#### `last_online`
Lấy thời điểm người dùng online lần cuối.
- `user_id` *(string, bắt buộc)*
- Returns: `{ userId, lastOnline }` — `lastOnline` là Unix timestamp

#### `get_alias_list`
Lấy danh sách biệt danh tùy chỉnh đã đặt cho bạn bè.
- `count` *(number)* — Số kết quả (mặc định: 100)
- `page` *(number)* — Trang (mặc định: 1)

#### `remove_friend_alias`
Xóa biệt danh tùy chỉnh cho một người bạn.
- `user_id` *(string, bắt buộc)*

#### `get_friend_board_list`
Lấy danh sách bài đăng/board của bạn bè.
- `conversation_id` *(string, bắt buộc)* — ID người dùng của bạn

#### `get_related_friend_group`
Lấy các nhóm chung với bạn.
- `friend_id` *(string \| string[], bắt buộc)*

---

### 🏘️ Nhóm (Groups)

#### `get_all_groups`
Lấy danh sách tất cả các nhóm.
- Params: _(không có)_
- Returns: `{ gridVerMap: { [groupId]: version } }`

#### `get_group_info`
Lấy thông tin chi tiết một hoặc nhiều nhóm.
- `group_id` *(string \| string[], bắt buộc)*
- Returns: `{ gridInfoMap: { [groupId]: { name, totalMember, avt, ... } } }`

#### `get_group_members_info`
Lấy profile của các thành viên nhóm theo ID.
- `member_id` *(string \| string[], bắt buộc)*

#### `get_group_chat_history`
Lấy lịch sử tin nhắn của nhóm.
- `group_id` *(string, bắt buộc)*
- `count` *(number)* — Số tin nhắn (mặc định: 50)

#### `leave_group`
Rời khỏi nhóm.
- `group_id` *(string, bắt buộc)*

#### `disperse_group`
Giải tán nhóm (chỉ nhóm trưởng).
- `group_id` *(string, bắt buộc)*

#### `add_user_to_group`
Thêm một hoặc nhiều người dùng vào nhóm.
- `member_id` *(string \| string[], bắt buộc)*
- `group_id` *(string, bắt buộc)*

#### `remove_user_from_group`
Xóa thành viên khỏi nhóm (cần quyền admin).
- `member_id` *(string \| string[], bắt buộc)*
- `group_id` *(string, bắt buộc)*

#### `invite_user_to_groups`
Mời một người dùng vào một hoặc nhiều nhóm.
- `user_id` *(string, bắt buộc)*
- `group_id` *(string \| string[], bắt buộc)*

#### `enable_group_link`
Bật link mời tham gia nhóm.
- `group_id` *(string, bắt buộc)*
- Returns: `{ link: "https://zalo.me/g/..." }`

#### `disable_group_link`
Tắt link mời tham gia nhóm.
- `group_id` *(string, bắt buộc)*

#### `get_group_link_detail`
Lấy thông tin link mời của nhóm (URL và trạng thái).
- `group_id` *(string, bắt buộc)*
- Returns: `{ link, status }`

#### `get_group_link_info`
Lấy thông tin nhóm từ URL link mời.
- `link` *(string, bắt buộc)* — VD: `"https://zalo.me/g/xxxxxx"`
- `member_page` *(number)* — Trang thành viên (mặc định: 1)
- Returns: `{ groupId, name, totalMember, link }`

#### `join_group_link`
Tham gia nhóm qua link mời.
- `link` *(string, bắt buộc)* — Link mời Zalo
- Returns: `{ groupId }`

#### `get_group_invite_box_list`
Lấy danh sách lời mời vào nhóm đang chờ.
- `page` *(number)* — Trang
- `count` *(number)* — Số lượng mỗi trang

---

### 💬 Tin nhắn (Messaging)

#### `send_message`
Gửi tin nhắn văn bản đến người dùng hoặc nhóm.
- `message` *(string, bắt buộc)* — Nội dung tin nhắn
- `thread_id` *(string, bắt buộc)* — ID người dùng hoặc nhóm
- `type` *(string)* — `"user"` (mặc định) hoặc `"group"`
- Returns: `{ message: { msgId }, attachment: [] }`

#### `send_video`
Gửi video (qua URL) đến người dùng hoặc nhóm.
- `video_url` *(string, bắt buộc)* — URL video
- `thumbnail_url` *(string, bắt buộc)* — URL ảnh thumbnail
- `duration` *(number, bắt buộc)* — Thời lượng video (milliseconds, VD: `5500` cho 5.5 giây)
- `width` *(number, bắt buộc)* — Chiều rộng video (pixels)
- `height` *(number, bắt buộc)* — Chiều cao video (pixels)
- `msg` *(string)* — Tin nhắn văn bản kèm theo (tùy chọn)
- `thread_id` *(string, bắt buộc)*
- `type` *(string)* — `"user"` hoặc `"group"`

#### `upload_attachment`
Upload và gửi file đính kèm (ảnh, video, tài liệu) từ đường dẫn local.
- `file_paths` *(string \| string[], bắt buộc)* — Đường dẫn file hoặc mảng đường dẫn
- `thread_id` *(string, bắt buộc)*
- `type` *(string)* — `"user"` hoặc `"group"`
- Returns: mảng metadata file đã upload (URL, photoId, fileType, ...)

#### `send_typing_event`
Gửi tín hiệu "đang gõ..." đến cuộc trò chuyện.
- `thread_id` *(string, bắt buộc)*
- `type` *(string)* — `"user"` hoặc `"group"`

---

### 😄 Sticker

#### `get_stickers`
Tìm kiếm sticker theo từ khóa. Trả về mảng sticker ID để dùng với `get_stickers_detail`.
- `keyword` *(string, bắt buộc)* — Từ khóa tìm kiếm

#### `get_stickers_detail`
Lấy chi tiết sticker (id, cateId, type) theo ID — cần để gửi sticker.
- `sticker_ids` *(number \| number[], bắt buộc)*
- Returns: `{ id, cateId, type }`

#### `get_sticker_category_detail`
Lấy toàn bộ sticker trong một danh mục.
- `cate_id` *(number, bắt buộc)* — ID danh mục sticker

#### `search_sticker`
Tìm kiếm sticker theo từ khóa với giới hạn số kết quả.
- `keyword` *(string, bắt buộc)*
- `limit` *(number)* — Giới hạn kết quả (mặc định: 50)

> **Workflow gửi sticker:** `get_stickers(keyword)` → lấy ID → `get_stickers_detail(id)` → nhận `{ id, cateId, type }` → dùng với API gửi sticker trực tiếp nếu cần.

---

### ⚙️ Hội thoại (Conversation)

#### `get_mute`
Lấy danh sách cuộc trò chuyện đã tắt thông báo.
- Params: _(không có)_
- Returns: `[{ threadId, muteDuration }]`

#### `get_pin_conversations`
Lấy danh sách cuộc trò chuyện đã ghim.
- Params: _(không có)_
- Returns: `[{ threadId, type }]`

#### `get_hidden_conversations`
Lấy danh sách cuộc trò chuyện đã ẩn.
- Params: _(không có)_

#### `reset_hidden_convers_pin`
Đặt lại PIN của cuộc trò chuyện ẩn.
- Params: _(không có)_

#### `get_archived_chat_list`
Lấy danh sách cuộc trò chuyện đã lưu trữ.
- Params: _(không có)_

#### `get_auto_delete_chat`
Lấy cài đặt tự động xóa tin nhắn hiện tại cho tất cả thread.
- Params: _(không có)_
- Returns: `[{ threadId, duration }]`

#### `get_unread_mark`
Lấy danh sách cuộc trò chuyện được đánh dấu chưa đọc.
- Params: _(không có)_

#### `add_unread_mark`
Đánh dấu một cuộc trò chuyện là chưa đọc.
- `thread_id` *(string, bắt buộc)*
- `type` *(string)* — `"user"` hoặc `"group"`

#### `remove_unread_mark`
Bỏ đánh dấu chưa đọc khỏi cuộc trò chuyện.
- `thread_id` *(string, bắt buộc)*
- `type` *(string)* — `"user"` hoặc `"group"`

#### `get_labels`
Lấy tất cả nhãn/tag phân loại hội thoại.
- Params: _(không có)_
- Returns: `[{ id, name, color }]`

#### `parse_link`
Lấy metadata của một URL (tiêu đề, mô tả, thumbnail).
- `link` *(string, bắt buộc)* — URL cần parse
- Returns: `{ href, title, desc, thumb, src }`

---

### 📋 Tự động & Tin nhắn nhanh

#### `get_auto_reply_list`
Lấy danh sách các quy tắc tự động trả lời đã cấu hình.
- Params: _(không có)_
- Returns: `[{ id, content, isEnable, startTime, endTime }]`

#### `get_quick_message_list`
Lấy danh sách mẫu tin nhắn nhanh.
- Params: _(không có)_
- Returns: `[{ id, keyword, title }]`

---

## Lưu ý

- Tất cả tool đều trả về JSON string. `isError: true` nếu có lỗi.
- `thread_id` với `type="user"` là ID người dùng; với `type="group"` là ID nhóm.
- Các tool lấy dữ liệu (`get_*`) an toàn để gọi bất kỳ lúc nào.
- Các tool thao tác (`send_*`, `add_*`, `remove_*`, `leave_*`, `disperse_*`) cần quyền phù hợp.
- `disperse_group` và `remove_user_from_group` là hành động không thể hoàn tác.
