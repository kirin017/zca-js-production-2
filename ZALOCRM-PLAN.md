# Kế hoạch phát triển hệ thống Zalo tự động
## ZaloCRM × zca-js × GoClaw — Tài liệu kỹ thuật đầy đủ

> **Mục tiêu:** Fork ZaloCRM, bổ sung toàn bộ API zca-js còn thiếu, nối GoClaw làm AI brain chốt sale tự động cho hệ thống bán thực phẩm sức khỏe (ginger shot, mật ong, trứng thảo dược, nước ép...) với 30 tài khoản Zalo cá nhân.

---

## Phần 1 — Bản đồ toàn bộ API zca-js

### 1.1 Nhóm API: Bạn bè & Kết nối

| API | Chức năng | Ưu tiên | Thêm vào ZaloCRM |
|-----|-----------|---------|-----------------|
| `findUser(phone)` | Tìm user theo SĐT → lấy uid | 🔴 Cao | Trang "Tìm kiếm khách" |
| `getUserInfo(uid)` | Lấy thông tin chi tiết user | 🔴 Cao | Trang contact detail |
| `sendFriendRequest(msg, uid)` | Gửi lời mời kết bạn kèm lời nhắn | 🔴 Cao | Module kết bạn tự động |
| `acceptFriendRequest(uid)` | Chấp nhận lời mời kết bạn | 🔴 Cao | Auto-accept khi có request |
| `undoFriendRequest(uid)` | Thu hồi lời mời kết bạn | 🟡 Trung | Quản lý lời mời đã gửi |
| `getFriendRequestStatus(uid)` | Kiểm tra trạng thái lời mời | 🟡 Trung | Theo dõi queue kết bạn |
| `getSentFriendRequest()` | Danh sách lời mời đã gửi | 🟡 Trung | Dashboard lời mời |
| `getAllFriends()` | Lấy toàn bộ danh sách bạn bè | 🔴 Cao | Đồng bộ danh bạ CRM |
| `removeFriend(uid)` | Xóa bạn bè | 🟢 Thấp | Quản lý danh bạ |
| `blockUser(uid)` | Chặn người dùng | 🟢 Thấp | Quản lý block list |
| `unblockUser(uid)` | Bỏ chặn | 🟢 Thấp | Quản lý block list |
| `getFriendRecommendations()` | Gợi ý kết bạn từ Zalo | 🟡 Trung | Tìm khách tiềm năng |
| `changeFriendAlias(uid, alias)` | Đặt biệt danh cho bạn bè | 🟡 Trung | Gắn nhãn khách CRM |
| `removeFriendAlias(uid)` | Xóa biệt danh | 🟢 Thấp | — |
| `getAliasList()` | Danh sách biệt danh đã đặt | 🟢 Thấp | — |
| `lastOnline(uid)` | Xem thời gian online gần nhất | 🟡 Trung | Chọn giờ gửi tin tốt nhất |

### 1.2 Nhóm API: Nhóm Zalo

| API | Chức năng | Ưu tiên | Thêm vào ZaloCRM |
|-----|-----------|---------|-----------------|
| `getAllGroups()` | Lấy tất cả nhóm đang tham gia | 🔴 Cao | Trang quản lý nhóm |
| `getGroupInfo(groupId)` | Thông tin nhóm (tên, số thành viên) | 🔴 Cao | Dashboard nhóm |
| `getGroupMembersInfo(memberIds[])` | Thông tin chi tiết từng thành viên | 🔴 Cao | **Module quét thành viên** |
| `joinGroupLink(link)` | Tham gia nhóm bằng link | 🔴 Cao | **Module join 300 nhóm** |
| `joinGroupInviteBox(inviteCode)` | Tham gia nhóm bằng invite box | 🟡 Trung | Tham gia nhóm mời |
| `getGroupLinkInfo(link)` | Kiểm tra link nhóm → tên + số thành viên | 🔴 Cao | Validate 300 link nhóm |
| `getGroupLinkDetail(link)` | Chi tiết link nhóm | 🟡 Trung | — |
| `addUserToGroup(uid, groupId)` | Thêm user vào nhóm (phải là bạn bè) | 🔴 Cao | **Mời vào nhóm của mình** |
| `inviteUserToGroups(uid, groupIds[])` | Mời user vào nhiều nhóm cùng lúc | 🔴 Cao | Broadcast mời vào nhóm |
| `removeUserFromGroup(uid, groupId)` | Kick thành viên | 🟢 Thấp | Quản lý nhóm |
| `leaveGroup(groupId)` | Rời nhóm | 🟢 Thấp | Quản lý nhóm |
| `createGroup(name, members[])` | Tạo nhóm mới | 🟡 Trung | Tạo nhóm khách VIP |
| `changeGroupName(groupId, name)` | Đổi tên nhóm | 🟢 Thấp | — |
| `changeGroupAvatar(groupId, img)` | Đổi avatar nhóm | 🟢 Thấp | — |
| `changeGroupOwner(groupId, uid)` | Chuyển quyền trưởng nhóm | 🟢 Thấp | — |
| `addGroupDeputy(uid, groupId)` | Thêm phó nhóm | 🟢 Thấp | — |
| `removeGroupDeputy(uid, groupId)` | Xóa phó nhóm | 🟢 Thấp | — |
| `updateGroupSettings(groupId, settings)` | Cập nhật cài đặt nhóm | 🟢 Thấp | — |
| `disperseGroup(groupId)` | Giải tán nhóm | 🟢 Thấp | — |
| `enableGroupLink(groupId)` | Bật link tham gia nhóm | 🟡 Trung | Tạo link mời |
| `disableGroupLink(groupId)` | Tắt link tham gia nhóm | 🟡 Trung | — |
| `getPendingGroupMembers(groupId)` | Danh sách chờ duyệt vào nhóm | 🟡 Trung | Auto-approve thành viên |
| `reviewPendingMemberRequest(...)` | Duyệt/từ chối thành viên chờ | 🟡 Trung | Auto-approve |
| `getGroupBlockedMember(groupId)` | Danh sách thành viên bị chặn | 🟢 Thấp | — |
| `addGroupBlockedMember(uid, groupId)` | Chặn thành viên trong nhóm | 🟢 Thấp | — |
| `removeGroupBlockedMember(uid, groupId)` | Bỏ chặn thành viên | 🟢 Thấp | — |
| `getGroupInviteBoxList()` | Danh sách invite box | 🟢 Thấp | — |
| `getGroupInviteBoxInfo(boxId)` | Thông tin invite box | 🟢 Thấp | — |
| `deleteGroupInviteBox(boxId)` | Xóa invite box | 🟢 Thấp | — |
| `getRelatedFriendGroup(groupId)` | Bạn bè liên quan nhóm | 🟡 Trung | Tìm thêm người để mời |

### 1.3 Nhóm API: Nhắn tin

| API | Chức năng | Ưu tiên | Thêm vào ZaloCRM |
|-----|-----------|---------|-----------------|
| `sendMessage(content, threadId, type)` | Gửi tin nhắn text/ảnh/file | 🔴 Cao | Core — đã có trong ZaloCRM |
| `sendTypingEvent(threadId, type)` | Giả lập đang gõ | 🟡 Trung | Tự nhiên hơn trước khi reply |
| `sendSeenEvent(msgId, threadId, type)` | Đánh dấu đã xem | 🟡 Trung | Tự nhiên hơn |
| `sendDeliveredEvent(msgId, threadId, type)` | Đánh dấu đã nhận | 🟢 Thấp | — |
| `sendSticker(sticker, threadId, type)` | Gửi sticker | 🟡 Trung | Tăng tương tác tự nhiên |
| `sendVideo(path, threadId, type)` | Gửi video | 🟡 Trung | Gửi video giới thiệu sản phẩm |
| `sendVoice(path, threadId, type)` | Gửi tin nhắn thoại | 🟡 Trung | Chăm sóc cá nhân hóa |
| `sendLink(url, threadId, type)` | Gửi link có preview | 🔴 Cao | Gửi link đặt hàng/landingpage |
| `sendCard(uid, threadId, type)` | Gửi danh thiếp người dùng | 🟡 Trung | Giới thiệu nick sale |
| `sendBankCard(bankInfo, threadId, type)` | Gửi thông tin ngân hàng | 🟡 Trung | Gửi thông tin thanh toán |
| `forwardMessage(msgId, threadId, type)` | Chuyển tiếp tin nhắn | 🟡 Trung | Forward catalog |
| `deleteMessage(msgId, threadId, type)` | Xóa tin nhắn | 🟢 Thấp | — |
| `undo(msgId, threadId, type)` | Thu hồi tin nhắn | 🟢 Thấp | — |
| `addReaction(msgId, threadId, type, react)` | React emoji vào tin nhắn | 🟡 Trung | Tăng tương tác nhóm |
| `uploadAttachment(filePaths[], threadId, type)` | Upload file/ảnh | 🔴 Cao | Gửi catalog ảnh sản phẩm |
| `getStickers(keyword)` | Tìm sticker theo từ khóa | 🟡 Trung | Gửi sticker tự động |
| `getStickersDetail(stickerId)` | Chi tiết sticker | 🟡 Trung | — |

### 1.4 Nhóm API: Quản lý hội thoại

| API | Chức năng | Ưu tiên | Thêm vào ZaloCRM |
|-----|-----------|---------|-----------------|
| `deleteChat(threadId, type)` | Xóa hội thoại | 🟢 Thấp | — |
| `getArchivedChatList()` | Danh sách chat đã lưu trữ | 🟢 Thấp | — |
| `getHiddenConversations()` | Danh sách chat ẩn | 🟢 Thấp | — |
| `setHiddenConversations(...)` | Ẩn hội thoại | 🟢 Thấp | — |
| `getPinConversations()` | Danh sách chat ghim | 🟢 Thấp | — |
| `setPinnedConversations(...)` | Ghim hội thoại | 🟡 Trung | Ghim khách VIP |
| `getMute(threadId)` | Kiểm tra trạng thái tắt thông báo | 🟢 Thấp | — |
| `setMute(threadId, duration)` | Tắt thông báo hội thoại | 🟢 Thấp | — |
| `addUnreadMark(threadId)` | Đánh dấu chưa đọc | 🟡 Trung | Nhắc follow-up |
| `removeUnreadMark(threadId)` | Bỏ đánh dấu chưa đọc | 🟡 Trung | — |
| `getUnreadMark()` | Lấy danh sách chưa đọc | 🟡 Trung | Dashboard follow-up |
| `getAutoDeleteChat(threadId)` | Cài đặt tự xóa chat | 🟢 Thấp | — |
| `updateAutoDeleteChat(...)` | Cập nhật tự xóa chat | 🟢 Thấp | — |

### 1.5 Nhóm API: Tài khoản & Hồ sơ

| API | Chức năng | Ưu tiên | Thêm vào ZaloCRM |
|-----|-----------|---------|-----------------|
| `fetchAccountInfo()` | Thông tin tài khoản hiện tại | 🔴 Cao | Hiển thị info 30 nick |
| `getOwnId()` | Lấy ID của chính mình | 🔴 Cao | Xác định nick đang dùng |
| `updateProfile(info)` | Cập nhật thông tin cá nhân | 🟡 Trung | Cập nhật profile nick |
| `changeAccountAvatar(img)` | Đổi avatar tài khoản | 🟡 Trung | Đồng bộ avatar brand |
| `getAvatarList()` | Danh sách ảnh avatar | 🟢 Thấp | — |
| `deleteAvatar(avatarId)` | Xóa avatar | 🟢 Thấp | — |
| `reuseAvatar(avatarId)` | Dùng lại avatar cũ | 🟢 Thấp | — |
| `updateSettings(settings)` | Cập nhật cài đặt Zalo | 🟢 Thấp | — |
| `updateLang(lang)` | Đổi ngôn ngữ | 🟢 Thấp | — |
| `getBizAccount()` | Thông tin tài khoản doanh nghiệp | 🟡 Trung | Kiểm tra Zalo Business |
| `getContext()` | Context session hiện tại | 🔴 Cao | Debug session |
| `getCookie()` | Lấy cookie hiện tại | 🔴 Cao | Backup session |
| `keepAlive()` | Giữ kết nối không bị ngắt | 🔴 Cao | Heartbeat 30 nick |
| `getQR()` | Lấy QR đăng nhập | 🔴 Cao | Hiển thị QR trên dashboard |
| `parseLink(url)` | Parse link Zalo | 🟡 Trung | Phân tích link nhóm |

### 1.6 Nhóm API: Catalog & Sản phẩm (⭐ Quan trọng cho bán hàng)

| API | Chức năng | Ưu tiên | Thêm vào ZaloCRM |
|-----|-----------|---------|-----------------|
| `createCatalog(info)` | Tạo catalog sản phẩm Zalo | 🔴 Cao | **Tạo catalog ginger shot, mật ong...** |
| `getCatalogList()` | Danh sách catalog | 🔴 Cao | Quản lý catalog |
| `updateCatalog(catalogId, info)` | Cập nhật catalog | 🔴 Cao | Cập nhật giá, thông tin |
| `deleteCatalog(catalogId)` | Xóa catalog | 🟡 Trung | — |
| `createProductCatalog(info)` | Tạo sản phẩm trong catalog | 🔴 Cao | Thêm từng sản phẩm |
| `getProductCatalogList(catalogId)` | Danh sách sản phẩm | 🔴 Cao | Hiển thị để gửi cho khách |
| `updateProductCatalog(productId, info)` | Cập nhật sản phẩm | 🔴 Cao | Cập nhật giá/tồn kho |
| `deleteProductCatalog(productId)` | Xóa sản phẩm | 🟡 Trung | — |
| `uploadProductPhoto(filePath)` | Upload ảnh sản phẩm | 🔴 Cao | Upload ảnh đẹp sản phẩm |
| `sendCard(uid, threadId, type)` | Gửi card sản phẩm/danh thiếp | 🔴 Cao | **Gửi catalog đến khách** |

### 1.7 Nhóm API: Auto Reply & Quick Message

| API | Chức năng | Ưu tiên | Thêm vào ZaloCRM |
|-----|-----------|---------|-----------------|
| `createAutoReply(trigger, reply)` | Tạo tự động trả lời theo từ khóa | 🔴 Cao | **Backup khi GoClaw không có** |
| `getAutoReplyList()` | Danh sách auto reply | 🔴 Cao | Quản lý từ khóa |
| `updateAutoReply(id, info)` | Cập nhật auto reply | 🟡 Trung | — |
| `deleteAutoReply(id)` | Xóa auto reply | 🟡 Trung | — |
| `addQuickMessage(content)` | Thêm tin nhắn nhanh | 🔴 Cao | **Template reply chốt sale** |
| `getQuickMessageList()` | Danh sách tin nhắn nhanh | 🔴 Cao | Hiển thị để click gửi nhanh |
| `updateQuickMessage(id, content)` | Cập nhật tin nhắn nhanh | 🟡 Trung | — |
| `removeQuickMessage(id)` | Xóa tin nhắn nhanh | 🟡 Trung | — |

### 1.8 Nhóm API: Labels & Phân loại

| API | Chức năng | Ưu tiên | Thêm vào ZaloCRM |
|-----|-----------|---------|-----------------|
| `getLabels()` | Danh sách nhãn Zalo | 🔴 Cao | **Sync nhãn Zalo với pipeline CRM** |
| `updateLabels(threadId, labelIds[])` | Gắn nhãn cho hội thoại | 🔴 Cao | Auto-tag khi khách hỏi giá |

### 1.9 Nhóm API: Ghi chú & Nhắc nhở

| API | Chức năng | Ưu tiên | Thêm vào ZaloCRM |
|-----|-----------|---------|-----------------|
| `createNote(content, threadId)` | Tạo ghi chú cho hội thoại | 🔴 Cao | Ghi chú CRM cho từng khách |
| `editNote(noteId, content)` | Chỉnh sửa ghi chú | 🟡 Trung | — |
| `createReminder(info)` | Tạo nhắc nhở | 🔴 Cao | **Nhắc follow-up sau 3 ngày** |
| `getReminder(reminderId)` | Xem nhắc nhở | 🟡 Trung | — |
| `getListReminder()` | Danh sách nhắc nhở | 🔴 Cao | Dashboard follow-up |
| `editReminder(id, info)` | Chỉnh sửa nhắc nhở | 🟡 Trung | — |
| `removeReminder(id)` | Xóa nhắc nhở | 🟡 Trung | — |
| `getReminderResponses(id)` | Phản hồi nhắc nhở | 🟢 Thấp | — |

### 1.10 Nhóm API: Poll & Board

| API | Chức năng | Ưu tiên | Thêm vào ZaloCRM |
|-----|-----------|---------|-----------------|
| `createPoll(question, options[])` | Tạo bình chọn trong nhóm | 🟡 Trung | Khảo sát khách trong nhóm |
| `getPollDetail(pollId)` | Kết quả bình chọn | 🟡 Trung | Xem kết quả khảo sát |
| `lockPoll(pollId)` | Khóa bình chọn | 🟢 Thấp | — |
| `getListBoard()` | Danh sách bảng tin | 🟢 Thấp | — |
| `getFriendBoardList()` | Bảng tin bạn bè | 🟢 Thấp | — |
| `blockViewFeed(uid)` | Chặn xem bảng tin | 🟢 Thấp | — |

### 1.11 Listeners (Events real-time)

| Listener | Sự kiện | Ưu tiên | Xử lý trong ZaloCRM |
|----------|---------|---------|---------------------|
| `message` | Tin nhắn mới (DM + nhóm) | 🔴 Cao | → Webhook → GoClaw AI |
| `reaction` | Người dùng react vào tin nhắn | 🟡 Trung | Theo dõi tương tác |
| `undo` | Tin nhắn bị thu hồi | 🟢 Thấp | Log hội thoại |
| `group_event` | Sự kiện nhóm (join/leave/kick) | 🔴 Cao | Sync thành viên nhóm |

---

## Phần 2 — Phân tích Gap: ZaloCRM hiện tại vs cần thêm

### ZaloCRM đã có (không cần làm lại)
- Đăng nhập QR, quản lý session 30 nick
- Chat real-time gửi/nhận tin nhắn text, ảnh, file
- Pipeline CRM (Mới → Đã liên hệ → Quan tâm → Chuyển đổi → Mất)
- Lịch hẹn + nhắc nhở cơ bản
- Dashboard + báo cáo + xuất Excel
- Phân quyền Owner/Admin/Member
- REST API + Webhook cơ bản
- Chống block: giới hạn 200 tin/ngày/nick

### Cần bổ sung vào ZaloCRM (Fork & Extend)

**Module A — Growth (Tăng trưởng)** 🔴 Ưu tiên cao nhất
```
A1. Group Scanner     — joinGroupLink, getGroupLinkInfo, getGroupMembersInfo
A2. Friend Requester  — sendFriendRequest + rate limiter + queue
A3. Group Inviter     — addUserToGroup, inviteUserToGroups
A4. Find by Phone     — findUser(phone) → uid → sendFriendRequest
A5. Auto Accept       — acceptFriendRequest khi có listener friend_event
```

**Module B — Sales (Bán hàng)** 🔴 Ưu tiên cao
```
B1. Product Catalog   — createCatalog, createProductCatalog, uploadProductPhoto
B2. Quick Messages    — addQuickMessage, getQuickMessageList (template chốt sale)
B3. Auto Reply        — createAutoReply (backup rule khi GoClaw offline)
B4. Labels Sync       — getLabels, updateLabels ↔ CRM pipeline stages
B5. Send Link         — sendLink với preview đẹp cho link đặt hàng
B6. Send Media        — sendVideo, sendVoice, sendSticker cho nội dung phong phú
```

**Module C — Engagement (Tương tác)** 🟡 Ưu tiên trung
```
C1. Typing Simulation — sendTypingEvent trước khi reply (tự nhiên hơn)
C2. Seen Event        — sendSeenEvent sau khi đọc tin
C3. Reaction Bot      — addReaction vào tin nhắn trong nhóm
C4. Unread Follow-up  — addUnreadMark để nhắc xử lý tin chưa reply
C5. Birthday Reminder — createReminder + cron để chúc sinh nhật khách
```

**Module D — AI Bridge (Nối GoClaw)** 🔴 Ưu tiên cao
```
D1. Webhook Bridge    — message event → HTTP POST → GoClaw /v1/chat
D2. AI Reply Sender   — GoClaw response → sendTypingEvent → sendMessage
D3. Pipeline Updater  — Phân tích intent → updateLabels + CRM stage
D4. Memory Sync       — Lịch sử chat → GoClaw long-term memory
D5. Cron Campaigns    — GoClaw cron → broadcast qua ZaloCRM API
```

---

## Phần 3 — Kiến trúc kỹ thuật chi tiết

### 3.1 Cấu trúc thư mục sau khi fork

```
ZaloCRM/
├── backend/
│   ├── src/
│   │   ├── routes/          # Fastify routes hiện tại
│   │   ├── services/        # Services hiện tại
│   │   ├── zalo/            # ← THÊM MỚI: zca-js wrapper services
│   │   │   ├── account-pool.ts      # Quản lý 30 instance
│   │   │   ├── queue-manager.ts     # Bull queue + rate limiter
│   │   │   ├── group-scanner.ts     # A1: Quét nhóm
│   │   │   ├── friend-requester.ts  # A2: Kết bạn tự động
│   │   │   ├── group-inviter.ts     # A3: Mời vào nhóm
│   │   │   ├── catalog-manager.ts   # B1: Quản lý sản phẩm
│   │   │   ├── engagement-bot.ts    # C1-C5: Tương tác tự nhiên
│   │   │   └── goclaw-bridge.ts     # D1-D5: Nối GoClaw AI
│   │   └── plugins/
│   │       └── bull-queue.ts        # Bull Queue plugin
│   └── prisma/
│       └── schema.prisma    # Thêm models mới
├── frontend/
│   └── src/
│       ├── views/           # Vue views hiện tại
│       └── views/           # ← THÊM MỚI:
│           ├── GroupScanner.vue     # UI quét nhóm
│           ├── FriendQueue.vue      # UI queue kết bạn
│           ├── CatalogManager.vue   # UI quản lý sản phẩm
│           ├── QuickMessages.vue    # UI template tin nhắn
│           └── AiBridge.vue         # UI cấu hình GoClaw
└── docker-compose.yml       # Thêm Redis service cho Bull
```

### 3.2 Schema database bổ sung (Prisma)

```prisma
// Thêm vào schema.prisma

model GroupScanTask {
  id          String   @id @default(uuid())
  groupLink   String
  groupId     String?
  groupName   String?
  memberCount Int?
  status      String   @default("pending") // pending|scanning|done|error
  scannedAt   DateTime?
  accountId   String   // Nick nào đang quét
  createdAt   DateTime @default(now())
}

model FriendRequest {
  id          String   @id @default(uuid())
  targetUid   String
  targetPhone String?
  sourceNick  String   // Nick nào gửi lời mời
  message     String
  status      String   @default("queued") // queued|sent|accepted|failed
  sentAt      DateTime?
  groupSource String?  // Lấy từ nhóm nào
  createdAt   DateTime @default(now())
}

model CampaignMessage {
  id          String   @id @default(uuid())
  contactId   String
  templateId  String
  content     String
  scheduledAt DateTime
  sentAt      DateTime?
  status      String   @default("scheduled") // scheduled|sent|failed
  nickUsed    String
  createdAt   DateTime @default(now())
}

model ProductCatalog {
  id          String   @id @default(uuid())
  zaloId      String?  // ID trên Zalo sau khi tạo
  name        String
  description String?
  price       Float
  imageUrl    String?
  category    String?  // ginger_shot|mat_ong|trung|nuoc_ep
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model QuickTemplate {
  id       String @id @default(uuid())
  name     String // "Hỏi giá", "Chốt đơn", "Follow-up D3"
  content  String
  category String // greeting|price|close|followup|care
  usageCount Int @default(0)
  createdAt DateTime @default(now())
}

model AiBridgeConfig {
  id          String  @id @default(uuid())
  goclawUrl   String
  goclawToken String
  agentName   String  @default("sale-bot")
  isActive    Boolean @default(true)
  triggerMode String  @default("all") // all|keyword|no_reply
  keywords    String? // JSON array of trigger keywords
  updatedAt   DateTime @updatedAt
}
```

### 3.3 Core Service: Queue Manager

```typescript
// backend/src/zalo/queue-manager.ts
import Bull from 'bull';

const RATE_LIMITS = {
  friendRequest: { max: 30, window: 3600 },  // 30/giờ/nick
  groupJoin: { max: 10, window: 3600 },       // 10 nhóm/giờ
  message: { max: 200, window: 86400 },        // 200 tin/ngày
  groupScan: { max: 5, window: 3600 },         // 5 nhóm/giờ
};

const DELAYS = {
  betweenFriendRequests: () => 45000 + Math.random() * 75000, // 45-120s
  betweenMessages: () => 3000 + Math.random() * 7000,          // 3-10s
  betweenGroupScans: () => 10000 + Math.random() * 20000,      // 10-30s
  typingBeforeReply: () => 1500 + Math.random() * 3500,        // 1.5-5s
};

export const friendRequestQueue = new Bull('friend-requests', {
  redis: process.env.REDIS_URL,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 60000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  }
});

export const groupScanQueue = new Bull('group-scan', {
  redis: process.env.REDIS_URL,
  limiter: { max: 1, duration: 30000 }, // 1 nhóm/30 giây
});

export const messageCampaignQueue = new Bull('message-campaign', {
  redis: process.env.REDIS_URL,
});
```

### 3.4 Core Service: GoClaw Bridge

```typescript
// backend/src/zalo/goclaw-bridge.ts
import { Message, ThreadType } from 'zca-js';

interface GoClawResponse {
  reply: string;
  intent?: 'greeting' | 'price_inquiry' | 'order' | 'care' | 'other';
  actions?: {
    updatePipeline?: string;   // stage name
    addLabel?: string;
    createReminder?: { delay: number; note: string };
    sendCatalog?: string;      // product category
  };
}

export class GoClawBridge {
  private goclawUrl: string;
  private token: string;
  private agentName: string;

  async processMessage(
    message: Message,
    nickId: string,
    api: ZaloAPI
  ): Promise<void> {
    // 1. Giả lập đang đọc
    await api.sendSeenEvent(message.data.msgId, message.threadId, message.type);
    
    // 2. Gửi đến GoClaw
    const aiResponse = await this.askGoClaw(message, nickId);
    
    // 3. Giả lập đang gõ
    await new Promise(r => setTimeout(r, 1500 + Math.random() * 3500));
    await api.sendTypingEvent(message.threadId, message.type);
    
    // 4. Delay thêm theo độ dài reply
    const thinkTime = Math.min(aiResponse.reply.length * 30, 5000);
    await new Promise(r => setTimeout(r, thinkTime));
    
    // 5. Gửi reply
    await api.sendMessage({ msg: aiResponse.reply }, message.threadId, message.type);
    
    // 6. Xử lý actions từ AI
    await this.executeAiActions(aiResponse.actions, message, api);
  }

  private async executeAiActions(actions: any, message: Message, api: ZaloAPI) {
    if (!actions) return;
    
    if (actions.sendCatalog) {
      // Gửi catalog sản phẩm phù hợp
      const catalog = await getCatalogByCategory(actions.sendCatalog);
      await api.sendCard(catalog.zaloId, message.threadId, message.type);
    }
    
    if (actions.updatePipeline) {
      // Cập nhật CRM pipeline
      await updateContactPipeline(message.threadId, actions.updatePipeline);
    }
    
    if (actions.addLabel) {
      // Gắn nhãn Zalo
      await api.updateLabels(message.threadId, [actions.addLabel]);
    }
    
    if (actions.createReminder) {
      // Tạo nhắc nhở follow-up
      const reminderDate = new Date(Date.now() + actions.createReminder.delay);
      await api.createReminder({
        content: actions.createReminder.note,
        time: reminderDate.getTime(),
        threadId: message.threadId,
      });
    }
  }
}
```

---

## Phần 4 — Roadmap phát triển theo Sprint

### Sprint 1 (Tuần 1-2): Hạ tầng & Growth Core

**Mục tiêu:** Hệ thống có thể quét nhóm và kết bạn tự động

- [ ] Fork ZaloCRM, setup Redis vào docker-compose
- [ ] Cài Bull Queue, viết `queue-manager.ts`
- [ ] Viết `group-scanner.ts`: nhận list 300 link → `joinGroupLink` → `getGroupMembersInfo`
- [ ] Viết `friend-requester.ts`: queue kết bạn với rate limit an toàn
- [ ] Thêm Prisma models: `GroupScanTask`, `FriendRequest`
- [ ] Thêm UI: trang "Quét nhóm" với progress bar
- [ ] Thêm UI: dashboard "Hàng chờ kết bạn" + thống kê
- [ ] Test với 10 nick, 10 nhóm đầu tiên

**KPI Sprint 1:** Tự động kết bạn 200+ người/ngày không bị block

---

### Sprint 2 (Tuần 3-4): Sales Automation

**Mục tiêu:** Catalog sản phẩm + template chốt sale

- [ ] Viết `catalog-manager.ts`: CRUD catalog ginger shot, mật ong, trứng, nước ép
- [ ] Upload ảnh sản phẩm lên Zalo qua `uploadProductPhoto`
- [ ] Thêm Quick Messages templates cho từng giai đoạn bán:
  - Tin chào (D+1 sau kết bạn)
  - Nội dung giá trị (D+3)
  - Offer dùng thử (D+7)
  - Chốt đơn
  - Xác nhận thanh toán
  - Thông tin giao hàng
- [ ] Sync Labels Zalo ↔ CRM pipeline stages
- [ ] `sendLink` với link đặt hàng/fanpage
- [ ] Thêm UI: CatalogManager.vue
- [ ] Thêm UI: QuickMessages.vue với preview

**KPI Sprint 2:** Gửi tin chào tự động D+1 cho 100% khách mới kết bạn

---

### Sprint 3 (Tuần 5-6): GoClaw AI Integration

**Mục tiêu:** AI trả lời tự động 24/7, chốt sale tự động

- [ ] Viết `goclaw-bridge.ts` với đầy đủ flow
- [ ] Cấu hình GoClaw agent "sale-bot" cho thực phẩm sức khỏe
- [ ] System prompt: nhận diện intent (hỏi giá, đặt hàng, hỏi thành phần, so sánh)
- [ ] Evaluate loop: AI kiểm tra reply trước khi gửi
- [ ] Cấu hình GoClaw cron: chăm sóc D+1, D+3, D+7
- [ ] `sendTypingEvent` + delay tự nhiên trước khi reply
- [ ] `sendSeenEvent` khi nhận tin
- [ ] Thêm UI: AiBridge config page
- [ ] Dashboard: theo dõi tin AI đã reply, tỷ lệ chuyển đổi

**KPI Sprint 3:** AI tự trả lời >80% tin nhắn không cần can thiệp thủ công

---

### Sprint 4 (Tuần 7-8): Polish & Analytics

**Mục tiêu:** Hệ thống ổn định, báo cáo chi tiết

- [ ] `addReaction` tự động vào tin nhắn trong nhóm (tăng tương tác)
- [ ] `createPoll` khảo sát nhu cầu trong nhóm
- [ ] `sendVoice`/`sendVideo` cho nội dung phong phú
- [ ] Birthday reminder: query CRM → `createReminder` → gửi lời chúc + offer
- [ ] Auto-accept friend request khi có `group_event` listener
- [ ] Dashboard nâng cao: funnel conversion, revenue per nick, best hour to send
- [ ] Alert khi nick sắp bị block (gần limit)
- [ ] Backup session tự động (`getCookie`)

**KPI Sprint 4:** Dashboard real-time, biết rõ nick nào hiệu quả nhất

---

## Phần 5 — GoClaw Agent Configuration

### System Prompt cho "Sale Bot" thực phẩm sức khỏe

```
Bạn là trợ lý bán hàng thực phẩm sức khỏe tự nhiên. Sản phẩm gồm:
- Ginger shot (nước gừng ép): 150k/10 gói, uống buổi sáng tăng miễn dịch
- Mật ong nguyên chất: 250k/500g, thu hoạch từ rừng nguyên sinh  
- Mật ong lên men: 350k/500g, tốt cho tiêu hóa
- Trứng thảo dược: 45k/10 quả, gà nuôi tự nhiên
- Nước ép rau củ: 80k/lít, ép lạnh nguyên chất

PHONG CÁCH: Thân thiện, gần gũi, không spam. Ưu tiên chia sẻ kiến thức sức khỏe trước khi bán.

INTENT DETECTION - Khi nhận tin nhắn, phân loại và hành động:
- "giá/bao nhiêu/mua" → intent: price_inquiry → gửi bảng giá + sendCatalog
- "đặt/order/mua luôn" → intent: order → xác nhận đơn + updatePipeline: "Chuyển đổi"
- "thành phần/công dụng/tốt không" → intent: info → chia sẻ thông tin hữu ích
- "giao/ship" → intent: delivery → thông tin giao hàng
- Câu hỏi khác → intent: care → trả lời thân thiện

RULES:
- Không bao giờ nói "Tôi là AI/bot"
- Không spam nhiều tin liên tiếp
- Luôn hỏi thêm để hiểu nhu cầu trước khi gửi catalog
- Nếu khách không reply sau 48h → tạo reminder follow-up
```

### Cron Campaigns trong GoClaw

```yaml
# Chăm sóc D+1: Tin chào sau kết bạn
- name: "welcome-d1"
  trigger: "every day at 9:00"
  agent: "sale-bot"
  task: "Gửi tin chào đến tất cả khách mới kết bạn trong 24h qua"

# Chăm sóc D+3: Nội dung giá trị  
- name: "value-content-d3"
  trigger: "every day at 10:30"
  agent: "sale-bot"
  task: "Gửi 1 tip sức khỏe liên quan sản phẩm cho khách ở stage Mới và Đã liên hệ"

# Chăm sóc D+7: Offer dùng thử
- name: "trial-offer-d7"
  trigger: "every day at 14:00"  
  agent: "sale-bot"
  task: "Gửi offer combo dùng thử (ginger shot 3 ngày + mật ong mini 200g) cho khách chưa mua"

# Follow-up khách chưa reply
- name: "followup-no-reply"
  trigger: "every day at 16:00"
  agent: "sale-bot"
  task: "Gửi tin nhắc nhẹ cho khách đã hỏi giá nhưng chưa reply sau 24h"

# Chúc sinh nhật (nếu có data)
- name: "birthday-wish"
  trigger: "every day at 8:00"
  agent: "sale-bot"
  task: "Gửi lời chúc sinh nhật kèm mã giảm giá 10% cho khách có sinh nhật hôm nay"
```

---

## Phần 6 — Giới hạn an toàn (Chống block)

### Giới hạn hành động theo nick/ngày

| Hành động | Giới hạn an toàn | Zalo thực tế block ở |
|-----------|-----------------|---------------------|
| Gửi lời mời kết bạn | 30/ngày | >50/ngày |
| Tham gia nhóm | 10/ngày | >20/ngày |
| Gửi tin nhắn | 200/ngày | >300/ngày |
| Quét thành viên nhóm | 5 nhóm/ngày | >10/ngày |
| Mời vào nhóm | 20/ngày | >30/ngày |

### Delay tối thiểu giữa các hành động

```
Kết bạn → Kết bạn tiếp: 45-120 giây (random)
Tham gia nhóm → Quét: 10-30 giây
Gửi tin → Gửi tin tiếp: 3-10 giây
Nhận tin → Reply: 2-8 giây (giả lập đọc + gõ)
Đăng nhập mới → Hành động đầu tiên: 5-10 phút
```

### Health Check tự động

- Mỗi 10 phút: kiểm tra kết nối 30 nick
- Nếu nick mất kết nối: tự reconnect, nếu fail → alert Slack/Telegram
- Nếu nick gần limit: pause hành động, chờ reset (00:00)
- Nếu nick bị block: flag trong DB, dùng nick dự phòng

---

## Phần 7 — Checklist khởi động

### Tuần 1 — Setup

- [ ] Clone ZaloCRM, chạy docker compose
- [ ] Thêm Redis vào docker-compose.yml
- [ ] Cài thêm: `npm install bull ioredis`
- [ ] Tạo 30 tài khoản Zalo, quét QR từng nick
- [ ] Setup GoClaw với Anthropic API key
- [ ] Tạo agent "sale-bot" trong GoClaw
- [ ] Test flow: nhắn tin → webhook → GoClaw → reply

### Tuần 2 — Nhập dữ liệu ban đầu

- [ ] Import 300 link nhóm vào GroupScanTask
- [ ] Chạy scanner với 2-3 nick đầu (test nhẹ)
- [ ] Tạo catalog 4-5 sản phẩm chính
- [ ] Soạn 10 Quick Message templates
- [ ] Cấu hình 3 cron campaigns cơ bản

### Tuần 3 — Vận hành thử

- [ ] Mở rộng lên 10 nick, quan sát metrics
- [ ] Tinh chỉnh system prompt GoClaw theo phản hồi thực tế
- [ ] Cài đặt alert khi có lỗi/block
- [ ] Review pipeline: bao nhiêu người đến Quan tâm? Chuyển đổi?

### Tuần 4 — Full scale

- [ ] Mở toàn bộ 30 nick
- [ ] Monitor dashboard mỗi ngày
- [ ] A/B test tin nhắn chào khác nhau
- [ ] Tối ưu theo dữ liệu thực tế

---

*Document này được tạo ngày 04/05/2026 — cập nhật theo tiến độ phát triển*
