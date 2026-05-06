# ZaloCRM Methods — Deploy Priority & Implementation Status

> Generated from `ZALOCRM-PLAN.md` + `src/apis/` codebase audit
> Date: 06/05/2026

## Legend

| Symbol | Priority |
|--------|----------|
| 🔴 P0 | Cao — Deploy Sprint 1-2 |
| 🟡 P1 | Trung — Deploy Sprint 3-4 |
| 🟢 P2 | Thấp — Deploy khi cần |

| Status | Meaning |
|--------|---------|
| ✅ OK | Đã probe thành công, hoạt động thực tế |
| 🔲 Chưa test | Có code, chưa probe được (cần args) |
| ⚠️ PARTIAL | Đã probe nhưng lỗi, hoặc có bug đã biết trong code |
| ❌ MISSING | Method không tồn tại trong zca-js |
| 📦 S1 | Plan deploy Sprint 1 (Module A - Growth) |
| 📦 S2 | Plan deploy Sprint 2 (Module B - Sales) |
| 📦 S3 | Plan deploy Sprint 3 (Module D - AI Bridge) |
| 📦 S4 | Plan deploy Sprint 4 (Module C - Engagement) |
| ⏳ Chưa KH | Chưa lên kế hoạch deploy |

---

## 🔴 P0 — Ưu tiên cao nhất (Sprint 1-2)

### Module A — Growth (📦 S1)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 1 | `findUser` | Tìm user theo SĐT → uid | 🔲 Chưa test | [zca-js-docs/vi/apis/findUser.md](zca-js-docs/vi/apis/findUser.md) | 📦 S1 - A4 |
| 2 | `getUserInfo` | Thông tin chi tiết user | 🔲 Chưa test | [zca-js-docs/vi/apis/getUserInfo.md](zca-js-docs/vi/apis/getUserInfo.md) | 📦 S1 - contact detail |
| 3 | `sendFriendRequest` | Gửi lời mời kết bạn | 🔲 Chưa test | [zca-js-docs/vi/apis/sendFriendRequest.md](zca-js-docs/vi/apis/sendFriendRequest.md) | 📦 S1 - A2 |
| 4 | `acceptFriendRequest` | Chấp nhận lời mời kết bạn | 🔲 Chưa test | [zca-js-docs/vi/apis/acceptFriendRequest.md](zca-js-docs/vi/apis/acceptFriendRequest.md) | 📦 S1 - A5 |
| 5 | `getAllFriends` | Toàn bộ danh sách bạn bè | ✅ OK | [zca-js-docs/vi/apis/getAllFriends.md](zca-js-docs/vi/apis/getAllFriends.md) | 📦 S1 - đồng bộ danh bạ CRM |
| 6 | `getAllGroups` | Tất cả nhóm đang tham gia | ✅ OK | [zca-js-docs/vi/apis/getAllGroups.md](zca-js-docs/vi/apis/getAllGroups.md) | 📦 S1 - A1 |
| 7 | `getGroupInfo` | Thông tin nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/getGroupInfo.md](zca-js-docs/vi/apis/getGroupInfo.md) | 📦 S1 - A1 |
| 8 | `getGroupMembersInfo` | Thông tin chi tiết thành viên nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/getGroupMembersInfo.md](zca-js-docs/vi/apis/getGroupMembersInfo.md) | 📦 S1 - A1 |
| 9 | `joinGroupLink` | Tham gia nhóm bằng link | 🔲 Chưa test | [zca-js-docs/vi/apis/joinGroupLink.md](zca-js-docs/vi/apis/joinGroupLink.md) | 📦 S1 - A1 |
| 10 | `getGroupLinkInfo` | Kiểm tra link nhóm → tên + số thành viên | 🔲 Chưa test | [zca-js-docs/vi/apis/getGroupLinkInfo.md](zca-js-docs/vi/apis/getGroupLinkInfo.md) | 📦 S1 - A1 |
| 11 | `addUserToGroup` | Thêm user vào nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/addUserToGroup.md](zca-js-docs/vi/apis/addUserToGroup.md) | 📦 S1 - A3 |
| 12 | `inviteUserToGroups` | Mời user vào nhiều nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/inviteUserToGroups.md](zca-js-docs/vi/apis/inviteUserToGroups.md) | 📦 S1 - A3 |

### Module B — Sales (📦 S2)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 13 | `sendMessage` | Gửi tin nhắn text/ảnh/file | 🔲 Chưa test | [zca-js-docs/vi/apis/sendMessage.md](zca-js-docs/vi/apis/sendMessage.md) | Đã có ZaloCRM |
| 14 | `sendLink` | Gửi link có preview | ⚠️ PARTIAL | [zca-js-docs/vi/apis/sendLink.md](zca-js-docs/vi/apis/sendLink.md) | 📦 S2 - B5 |
| 15 | `uploadAttachment` | Upload file/ảnh | 🔲 Chưa test | [zca-js-docs/vi/apis/uploadAttachment.md](zca-js-docs/vi/apis/uploadAttachment.md) | 📦 S2 - B6 |
| 16 | `createCatalog` | Tạo catalog sản phẩm | 🔲 Chưa test | [zca-js-docs/vi/apis/createCatalog.md](zca-js-docs/vi/apis/createCatalog.md) | 📦 S2 - B1 |
| 17 | `getCatalogList` | Danh sách catalog | ⚠️ PARTIAL | [zca-js-docs/vi/apis/getCatalogList.md](zca-js-docs/vi/apis/getCatalogList.md) | 📦 S2 - B1 |
| 18 | `updateCatalog` | Cập nhật catalog | 🔲 Chưa test | [zca-js-docs/vi/apis/updateCatalog.md](zca-js-docs/vi/apis/updateCatalog.md) | 📦 S2 - B1 |
| 19 | `createProductCatalog` | Tạo sản phẩm trong catalog | ⚠️ PARTIAL | [zca-js-docs/vi/apis/createProductCatalog.md](zca-js-docs/vi/apis/createProductCatalog.md) | 📦 S2 - B1 |
| 20 | `getProductCatalogList` | Danh sách sản phẩm | 🔲 Chưa test | [zca-js-docs/vi/apis/getProductCatalogList.md](zca-js-docs/vi/apis/getProductCatalogList.md) | 📦 S2 - B1 |
| 21 | `updateProductCatalog` | Cập nhật sản phẩm | ⚠️ PARTIAL | [zca-js-docs/vi/apis/updateProductCatalog.md](zca-js-docs/vi/apis/updateProductCatalog.md) | 📦 S2 - B1 |
| 22 | `uploadProductPhoto` | Upload ảnh sản phẩm | 🔲 Chưa test | [zca-js-docs/vi/apis/uploadProductPhoto.md](zca-js-docs/vi/apis/uploadProductPhoto.md) | 📦 S2 - B1 |
| 23 | `sendCard` | Gửi card sản phẩm/danh thiếp | 🔲 Chưa test | [zca-js-docs/vi/apis/sendCard.md](zca-js-docs/vi/apis/sendCard.md) | 📦 S2 - B1 |
| 24 | `createAutoReply` | Tạo tự động trả lời | 🔲 Chưa test | [zca-js-docs/vi/apis/createAutoReply.md](zca-js-docs/vi/apis/createAutoReply.md) | 📦 S2 - B3 |
| 25 | `getAutoReplyList` | Danh sách auto reply | ✅ OK | [zca-js-docs/vi/apis/getAutoReplyList.md](zca-js-docs/vi/apis/getAutoReplyList.md) | 📦 S2 - B3 |
| 26 | `addQuickMessage` | Thêm tin nhắn nhanh | 🔲 Chưa test | [zca-js-docs/vi/apis/addQuickMessage.md](zca-js-docs/vi/apis/addQuickMessage.md) | 📦 S2 - B2 |
| 27 | `getQuickMessageList` | Danh sách tin nhắn nhanh | ✅ OK | [zca-js-docs/vi/apis/getQuickMessageList.md](zca-js-docs/vi/apis/getQuickMessageList.md) | 📦 S2 - B2 |
| 28 | `getLabels` | Danh sách nhãn Zalo | ✅ OK | [zca-js-docs/vi/apis/getLabels.md](zca-js-docs/vi/apis/getLabels.md) | 📦 S2 - B4 |
| 29 | `updateLabels` | Gắn nhãn cho hội thoại | 🔲 Chưa test | [zca-js-docs/vi/apis/updateLabels.md](zca-js-docs/vi/apis/updateLabels.md) | 📦 S2 - B4 |
| 30 | `createNote` | Tạo ghi chú cho hội thoại | 🔲 Chưa test | [zca-js-docs/vi/apis/createNote.md](zca-js-docs/vi/apis/createNote.md) | 📦 S2 |
| 31 | `createReminder` | Tạo nhắc nhở | 🔲 Chưa test | [zca-js-docs/vi/apis/createReminder.md](zca-js-docs/vi/apis/createReminder.md) | 📦 S2 |
| 32 | `getListReminder` | Danh sách nhắc nhở | 🔲 Chưa test | [zca-js-docs/vi/apis/getListReminder.md](zca-js-docs/vi/apis/getListReminder.md) | 📦 S2 |

### Account & Session (📦 S1)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 33 | `fetchAccountInfo` | Thông tin tài khoản hiện tại | ✅ OK | [zca-js-docs/vi/apis/fetchAccountInfo.md](zca-js-docs/vi/apis/fetchAccountInfo.md) | 📦 S1 |
| 34 | `getOwnId` | Lấy ID của chính mình | ✅ OK | [zca-js-docs/vi/apis/getOwnId.md](zca-js-docs/vi/apis/getOwnId.md) | 📦 S1 |
| 35 | `getContext` | Context session hiện tại | ✅ OK | [zca-js-docs/vi/apis/getContext.md](zca-js-docs/vi/apis/getContext.md) | 📦 S1 |
| 36 | `getCookie` | Lấy cookie hiện tại | ✅ OK | [zca-js-docs/vi/apis/getCookie.md](zca-js-docs/vi/apis/getCookie.md) | 📦 S1 |
| 37 | `keepAlive` | Giữ kết nối không bị ngắt | ✅ OK | [zca-js-docs/vi/apis/keepAlive.md](zca-js-docs/vi/apis/keepAlive.md) | 📦 S1 |
| 38 | `getQR` | Lấy QR đăng nhập | 🔲 Chưa test | [zca-js-docs/vi/apis/getQR.md](zca-js-docs/vi/apis/getQR.md) | 📦 S1 |

### Listeners — Real-time Events (📦 S1-S3)

| # | Event | Sự kiện | zca-js Status | Docs | ZaloCRM Deploy |
|---|-------|---------|---------------|------|----------------|
| 39 | `message` | Tin nhắn mới (DM + nhóm) | 🔲 Chưa test | [zca-js-docs/vi/listeners/message.md](zca-js-docs/vi/listeners/message.md) | 📦 S1-S3 → GoClaw |
| 40 | `group_event` | Sự kiện nhóm (join/leave/kick) | 🔲 Chưa test | [zca-js-docs/vi/listeners/group_event.md](zca-js-docs/vi/listeners/group_event.md) | 📦 S1 |

---

## 🟡 P1 — Ưu tiên trung bình (Sprint 3-4)

### Module D — AI Bridge (📦 S3)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 41 | `sendTypingEvent` | Giả lập đang gõ | 🔲 Chưa test | [zca-js-docs/vi/apis/sendTypingEvent.md](zca-js-docs/vi/apis/sendTypingEvent.md) | 📦 S3 - D2 |
| 42 | `sendSeenEvent` | Đánh dấu đã xem | 🔲 Chưa test | [zca-js-docs/vi/apis/sendSeenEvent.md](zca-js-docs/vi/apis/sendSeenEvent.md) | 📦 S3 - D2 |

### Nhóm API: Bạn bè (Trung)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 43 | `undoFriendRequest` | Thu hồi lời mời kết bạn | 🔲 Chưa test | [zca-js-docs/vi/apis/undoFriendRequest.md](zca-js-docs/vi/apis/undoFriendRequest.md) | 📦 S4 |
| 44 | `getFriendRequestStatus` | Trạng thái lời mời | 🔲 Chưa test | [zca-js-docs/vi/apis/getFriendRequestStatus.md](zca-js-docs/vi/apis/getFriendRequestStatus.md) | 📦 S1 |
| 45 | `getSentFriendRequest` | Danh sách lời mời đã gửi | ✅ OK | [zca-js-docs/vi/apis/getSentFriendRequest.md](zca-js-docs/vi/apis/getSentFriendRequest.md) | 📦 S1 |
| 46 | `getFriendRecommendations` | Gợi ý kết bạn | ✅ OK | [zca-js-docs/vi/apis/getFriendRecommendations.md](zca-js-docs/vi/apis/getFriendRecommendations.md) | 📦 S4 |
| 47 | `changeFriendAlias` | Đặt biệt danh bạn bè | 🔲 Chưa test | [zca-js-docs/vi/apis/changeFriendAlias.md](zca-js-docs/vi/apis/changeFriendAlias.md) | 📦 S4 |
| 48 | `lastOnline` | Thời gian online gần nhất | 🔲 Chưa test | [zca-js-docs/vi/apis/lastOnline.md](zca-js-docs/vi/apis/lastOnline.md) | 📦 S4 |

### Nhóm API: Nhóm (Trung)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 49 | `joinGroupInviteBox` | Tham gia nhóm bằng invite box | 🔲 Chưa test | [zca-js-docs/vi/apis/joinGroupInviteBox.md](zca-js-docs/vi/apis/joinGroupInviteBox.md) | 📦 S4 |
| 50 | `getGroupLinkDetail` | Chi tiết link nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/getGroupLinkDetail.md](zca-js-docs/vi/apis/getGroupLinkDetail.md) | ⏳ Chưa KH |
| 51 | `enableGroupLink` | Bật link tham gia nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/enableGroupLink.md](zca-js-docs/vi/apis/enableGroupLink.md) | 📦 S4 |
| 52 | `disableGroupLink` | Tắt link tham gia nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/disableGroupLink.md](zca-js-docs/vi/apis/disableGroupLink.md) | 📦 S4 |
| 53 | `getPendingGroupMembers` | Danh sách chờ duyệt | 🔲 Chưa test | [zca-js-docs/vi/apis/getPendingGroupMembers.md](zca-js-docs/vi/apis/getPendingGroupMembers.md) | 📦 S4 |
| 54 | `reviewPendingMemberRequest` | Duyệt/từ chối thành viên chờ | 🔲 Chưa test | [zca-js-docs/vi/apis/reviewPendingMemberRequest.md](zca-js-docs/vi/apis/reviewPendingMemberRequest.md) | 📦 S4 |
| 55 | `getRelatedFriendGroup` | Bạn bè liên quan nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/getRelatedFriendGroup.md](zca-js-docs/vi/apis/getRelatedFriendGroup.md) | 📦 S4 |
| 56 | `createGroup` | Tạo nhóm mới | 🔲 Chưa test | [zca-js-docs/vi/apis/createGroup.md](zca-js-docs/vi/apis/createGroup.md) | 📦 S4 |

### Nhóm API: Nhắn tin (Trung)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 57 | `sendSticker` | Gửi sticker | 🔲 Chưa test | [zca-js-docs/vi/apis/sendSticker.md](zca-js-docs/vi/apis/sendSticker.md) | 📦 S2 - B6 |
| 58 | `sendVideo` | Gửi video | ⚠️ PARTIAL | [zca-js-docs/vi/apis/sendVideo.md](zca-js-docs/vi/apis/sendVideo.md) | 📦 S2 - B6 |
| 59 | `sendVoice` | Gửi tin nhắn thoại | 🔲 Chưa test | [zca-js-docs/vi/apis/sendVoice.md](zca-js-docs/vi/apis/sendVoice.md) | 📦 S2 - B6 |
| 60 | `sendBankCard` | Gửi thông tin ngân hàng | 🔲 Chưa test | [zca-js-docs/vi/apis/sendBankCard.md](zca-js-docs/vi/apis/sendBankCard.md) | 📦 S2 - B6 |
| 61 | `forwardMessage` | Chuyển tiếp tin nhắn | 🔲 Chưa test | [zca-js-docs/vi/apis/forwardMessage.md](zca-js-docs/vi/apis/forwardMessage.md) | 📦 S4 |
| 62 | `addReaction` | React emoji vào tin nhắn | 🔲 Chưa test | [zca-js-docs/vi/apis/addReaction.md](zca-js-docs/vi/apis/addReaction.md) | 📦 S4 - C3 |
| 63 | `getStickers` | Tìm sticker theo từ khóa | ⚠️ PARTIAL | [zca-js-docs/vi/apis/getStickers.md](zca-js-docs/vi/apis/getStickers.md) | 📦 S4 |
| 64 | `getStickersDetail` | Chi tiết sticker | 🔲 Chưa test | [zca-js-docs/vi/apis/getStickersDetail.md](zca-js-docs/vi/apis/getStickersDetail.md) | ⏳ Chưa KH |

### Nhóm API: Quản lý hội thoại (Trung)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 65 | `setPinnedConversations` | Ghim hội thoại | 🔲 Chưa test | [zca-js-docs/vi/apis/setPinnedConversations.md](zca-js-docs/vi/apis/setPinnedConversations.md) | 📦 S4 |
| 66 | `addUnreadMark` | Đánh dấu chưa đọc | 🔲 Chưa test | [zca-js-docs/vi/apis/addUnreadMark.md](zca-js-docs/vi/apis/addUnreadMark.md) | 📦 S4 - C4 |
| 67 | `removeUnreadMark` | Bỏ đánh dấu chưa đọc | 🔲 Chưa test | [zca-js-docs/vi/apis/removeUnreadMark.md](zca-js-docs/vi/apis/removeUnreadMark.md) | 📦 S4 - C4 |
| 68 | `getUnreadMark` | Lấy danh sách chưa đọc | ✅ OK | [zca-js-docs/vi/apis/getUnreadMark.md](zca-js-docs/vi/apis/getUnreadMark.md) | 📦 S4 - C4 |

### Nhóm API: Tài khoản (Trung)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 69 | `updateProfile` | Cập nhật thông tin cá nhân | 🔲 Chưa test | [zca-js-docs/vi/apis/updateProfile.md](zca-js-docs/vi/apis/updateProfile.md) | 📦 S4 |
| 70 | `changeAccountAvatar` | Đổi avatar | 🔲 Chưa test | [zca-js-docs/vi/apis/changeAccountAvatar.md](zca-js-docs/vi/apis/changeAccountAvatar.md) | 📦 S4 |
| 71 | `getBizAccount` | Thông tin tài khoản doanh nghiệp | 🔲 Chưa test | [zca-js-docs/vi/apis/getBizAccount.md](zca-js-docs/vi/apis/getBizAccount.md) | 📦 S4 |
| 72 | `parseLink` | Parse link Zalo | 🔲 Chưa test | [zca-js-docs/vi/apis/parseLink.md](zca-js-docs/vi/apis/parseLink.md) | 📦 S4 |

### Nhóm API: Catalog (Trung)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 73 | `deleteCatalog` | Xóa catalog | 🔲 Chưa test | [zca-js-docs/vi/apis/deleteCatalog.md](zca-js-docs/vi/apis/deleteCatalog.md) | 📦 S2 |
| 74 | `deleteProductCatalog` | Xóa sản phẩm | 🔲 Chưa test | [zca-js-docs/vi/apis/deleteProductCatalog.md](zca-js-docs/vi/apis/deleteProductCatalog.md) | 📦 S2 |

### Nhóm API: Auto Reply (Trung)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 75 | `updateAutoReply` | Cập nhật auto reply | 🔲 Chưa test | [zca-js-docs/vi/apis/updateAutoReply.md](zca-js-docs/vi/apis/updateAutoReply.md) | 📦 S2 |
| 76 | `deleteAutoReply` | Xóa auto reply | 🔲 Chưa test | [zca-js-docs/vi/apis/deleteAutoReply.md](zca-js-docs/vi/apis/deleteAutoReply.md) | 📦 S2 |
| 77 | `updateQuickMessage` | Cập nhật tin nhắn nhanh | 🔲 Chưa test | [zca-js-docs/vi/apis/updateQuickMessage.md](zca-js-docs/vi/apis/updateQuickMessage.md) | 📦 S2 |
| 78 | `removeQuickMessage` | Xóa tin nhắn nhanh | 🔲 Chưa test | [zca-js-docs/vi/apis/removeQuickMessage.md](zca-js-docs/vi/apis/removeQuickMessage.md) | 📦 S2 |

### Nhóm API: Ghi chú & Nhắc nhở (Trung)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 79 | `editNote` | Chỉnh sửa ghi chú | 🔲 Chưa test | [zca-js-docs/vi/apis/editNote.md](zca-js-docs/vi/apis/editNote.md) | 📦 S4 |
| 80 | `getReminder` | Xem nhắc nhở | 🔲 Chưa test | [zca-js-docs/vi/apis/getReminder.md](zca-js-docs/vi/apis/getReminder.md) | 📦 S4 |
| 81 | `editReminder` | Chỉnh sửa nhắc nhở | 🔲 Chưa test | [zca-js-docs/vi/apis/editReminder.md](zca-js-docs/vi/apis/editReminder.md) | 📦 S4 |
| 82 | `removeReminder` | Xóa nhắc nhở | 🔲 Chưa test | [zca-js-docs/vi/apis/removeReminder.md](zca-js-docs/vi/apis/removeReminder.md) | 📦 S4 |

### Nhóm API: Poll & Board (Trung)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 83 | `createPoll` | Tạo bình chọn trong nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/createPoll.md](zca-js-docs/vi/apis/createPoll.md) | 📦 S4 |
| 84 | `getPollDetail` | Kết quả bình chọn | 🔲 Chưa test | [zca-js-docs/vi/apis/getPollDetail.md](zca-js-docs/vi/apis/getPollDetail.md) | 📦 S4 |

### Listeners (Trung)

| # | Event | Sự kiện | zca-js Status | Docs | ZaloCRM Deploy |
|---|-------|---------|---------------|------|----------------|
| 85 | `reaction` | User react vào tin nhắn | 🔲 Chưa test | [zca-js-docs/vi/listeners/reaction.md](zca-js-docs/vi/listeners/reaction.md) | 📦 S4 |

---

## 🟢 P2 — Ưu tiên thấp (Khi cần)

### Nhóm API: Bạn bè (Thấp)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 86 | `removeFriend` | Xóa bạn bè | 🔲 Chưa test | [zca-js-docs/vi/apis/removeFriend.md](zca-js-docs/vi/apis/removeFriend.md) | ⏳ Chưa KH |
| 87 | `blockUser` | Chặn người dùng | 🔲 Chưa test | [zca-js-docs/vi/apis/blockUser.md](zca-js-docs/vi/apis/blockUser.md) | ⏳ Chưa KH |
| 88 | `unblockUser` | Bỏ chặn | 🔲 Chưa test | [zca-js-docs/vi/apis/unblockUser.md](zca-js-docs/vi/apis/unblockUser.md) | ⏳ Chưa KH |
| 89 | `removeFriendAlias` | Xóa biệt danh | 🔲 Chưa test | [zca-js-docs/vi/apis/removeFriendAlias.md](zca-js-docs/vi/apis/removeFriendAlias.md) | ⏳ Chưa KH |
| 90 | `getAliasList` | Danh sách biệt danh | ✅ OK | [zca-js-docs/vi/apis/getAliasList.md](zca-js-docs/vi/apis/getAliasList.md) | ⏳ Chưa KH |

### Nhóm API: Nhóm (Thấp)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 91 | `removeUserFromGroup` | Kick thành viên | 🔲 Chưa test | [zca-js-docs/vi/apis/removeUserFromGroup.md](zca-js-docs/vi/apis/removeUserFromGroup.md) | ⏳ Chưa KH |
| 92 | `leaveGroup` | Rời nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/leaveGroup.md](zca-js-docs/vi/apis/leaveGroup.md) | ⏳ Chưa KH |
| 93 | `changeGroupName` | Đổi tên nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/changeGroupName.md](zca-js-docs/vi/apis/changeGroupName.md) | ⏳ Chưa KH |
| 94 | `changeGroupAvatar` | Đổi avatar nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/changeGroupAvatar.md](zca-js-docs/vi/apis/changeGroupAvatar.md) | ⏳ Chưa KH |
| 95 | `changeGroupOwner` | Chuyển quyền trưởng nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/changeGroupOwner.md](zca-js-docs/vi/apis/changeGroupOwner.md) | ⏳ Chưa KH |
| 96 | `addGroupDeputy` | Thêm phó nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/addGroupDeputy.md](zca-js-docs/vi/apis/addGroupDeputy.md) | ⏳ Chưa KH |
| 97 | `removeGroupDeputy` | Xóa phó nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/removeGroupDeputy.md](zca-js-docs/vi/apis/removeGroupDeputy.md) | ⏳ Chưa KH |
| 98 | `updateGroupSettings` | Cập nhật cài đặt nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/updateGroupSettings.md](zca-js-docs/vi/apis/updateGroupSettings.md) | ⏳ Chưa KH |
| 99 | `disperseGroup` | Giải tán nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/disperseGroup.md](zca-js-docs/vi/apis/disperseGroup.md) | ⏳ Chưa KH |
| 100 | `getGroupBlockedMember` | Danh sách thành viên bị chặn | 🔲 Chưa test | [zca-js-docs/vi/apis/getGroupBlockedMember.md](zca-js-docs/vi/apis/getGroupBlockedMember.md) | ⏳ Chưa KH |
| 101 | `addGroupBlockedMember` | Chặn thành viên trong nhóm | 🔲 Chưa test | [zca-js-docs/vi/apis/addGroupBlockedMember.md](zca-js-docs/vi/apis/addGroupBlockedMember.md) | ⏳ Chưa KH |
| 102 | `removeGroupBlockedMember` | Bỏ chặn thành viên | 🔲 Chưa test | [zca-js-docs/vi/apis/removeGroupBlockedMember.md](zca-js-docs/vi/apis/removeGroupBlockedMember.md) | ⏳ Chưa KH |
| 103 | `getGroupInviteBoxList` | Danh sách invite box | ✅ OK | [zca-js-docs/vi/apis/getGroupInviteBoxList.md](zca-js-docs/vi/apis/getGroupInviteBoxList.md) | ⏳ Chưa KH |
| 104 | `getGroupInviteBoxInfo` | Thông tin invite box | 🔲 Chưa test | [zca-js-docs/vi/apis/getGroupInviteBoxInfo.md](zca-js-docs/vi/apis/getGroupInviteBoxInfo.md) | ⏳ Chưa KH |
| 105 | `deleteGroupInviteBox` | Xóa invite box | 🔲 Chưa test | [zca-js-docs/vi/apis/deleteGroupInviteBox.md](zca-js-docs/vi/apis/deleteGroupInviteBox.md) | ⏳ Chưa KH |

### Nhóm API: Nhắn tin (Thấp)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 106 | `sendDeliveredEvent` | Đánh dấu đã nhận | 🔲 Chưa test | [zca-js-docs/vi/apis/sendDeliveredEvent.md](zca-js-docs/vi/apis/sendDeliveredEvent.md) | ⏳ Chưa KH |
| 107 | `deleteMessage` | Xóa tin nhắn | 🔲 Chưa test | [zca-js-docs/vi/apis/deleteMessage.md](zca-js-docs/vi/apis/deleteMessage.md) | ⏳ Chưa KH |
| 108 | `undo` | Thu hồi tin nhắn | 🔲 Chưa test | [zca-js-docs/vi/apis/undo.md](zca-js-docs/vi/apis/undo.md) | ⏳ Chưa KH |

### Nhóm API: Quản lý hội thoại (Thấp)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 109 | `deleteChat` | Xóa hội thoại | 🔲 Chưa test | [zca-js-docs/vi/apis/deleteChat.md](zca-js-docs/vi/apis/deleteChat.md) | ⏳ Chưa KH |
| 110 | `getArchivedChatList` | Danh sách chat đã lưu trữ | ✅ OK | [zca-js-docs/vi/apis/getArchivedChatList.md](zca-js-docs/vi/apis/getArchivedChatList.md) | ⏳ Chưa KH |
| 111 | `getHiddenConversations` | Danh sách chat ẩn | ✅ OK | [zca-js-docs/vi/apis/getHiddenConversations.md](zca-js-docs/vi/apis/getHiddenConversations.md) | ⏳ Chưa KH |
| 112 | `setHiddenConversations` | Ẩn hội thoại | 🔲 Chưa test | [zca-js-docs/vi/apis/setHiddenConversations.md](zca-js-docs/vi/apis/setHiddenConversations.md) | ⏳ Chưa KH |
| 113 | `getPinConversations` | Danh sách chat ghim | ✅ OK | [zca-js-docs/vi/apis/getPinConversations.md](zca-js-docs/vi/apis/getPinConversations.md) | ⏳ Chưa KH |
| 114 | `getMute` | Trạng thái tắt thông báo | ✅ OK | [zca-js-docs/vi/apis/getMute.md](zca-js-docs/vi/apis/getMute.md) | ⏳ Chưa KH |
| 115 | `setMute` | Tắt thông báo hội thoại | 🔲 Chưa test | [zca-js-docs/vi/apis/setMute.md](zca-js-docs/vi/apis/setMute.md) | ⏳ Chưa KH |
| 116 | `getAutoDeleteChat` | Cài đặt tự xóa chat | ✅ OK | [zca-js-docs/vi/apis/getAutoDeleteChat.md](zca-js-docs/vi/apis/getAutoDeleteChat.md) | ⏳ Chưa KH |
| 117 | `updateAutoDeleteChat` | Cập nhật tự xóa chat | 🔲 Chưa test | [zca-js-docs/vi/apis/updateAutoDeleteChat.md](zca-js-docs/vi/apis/updateAutoDeleteChat.md) | ⏳ Chưa KH |

### Nhóm API: Tài khoản (Thấp)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 118 | `getAvatarList` | Danh sách ảnh avatar | ✅ OK | [zca-js-docs/vi/apis/getAvatarList.md](zca-js-docs/vi/apis/getAvatarList.md) | ⏳ Chưa KH |
| 119 | `deleteAvatar` | Xóa avatar | 🔲 Chưa test | [zca-js-docs/vi/apis/deleteAvatar.md](zca-js-docs/vi/apis/deleteAvatar.md) | ⏳ Chưa KH |
| 120 | `reuseAvatar` | Dùng lại avatar cũ | 🔲 Chưa test | [zca-js-docs/vi/apis/reuseAvatar.md](zca-js-docs/vi/apis/reuseAvatar.md) | ⏳ Chưa KH |
| 121 | `updateSettings` | Cập nhật cài đặt Zalo | 🔲 Chưa test | [zca-js-docs/vi/apis/updateSettings.md](zca-js-docs/vi/apis/updateSettings.md) | ⏳ Chưa KH |
| 122 | `updateLang` | Đổi ngôn ngữ | 🔲 Chưa test | [zca-js-docs/vi/apis/updateLang.md](zca-js-docs/vi/apis/updateLang.md) | ⏳ Chưa KH |

### Nhóm API: Ghi chú & Nhắc nhở (Thấp)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 123 | `getReminderResponses` | Phản hồi nhắc nhở | 🔲 Chưa test | [zca-js-docs/vi/apis/getReminderResponses.md](zca-js-docs/vi/apis/getReminderResponses.md) | ⏳ Chưa KH |

### Nhóm API: Poll & Board (Thấp)

| # | Method | Chức năng | zca-js Status | Docs | ZaloCRM Deploy |
|---|--------|-----------|---------------|------|----------------|
| 124 | `lockPoll` | Khóa bình chọn | 🔲 Chưa test | [zca-js-docs/vi/apis/lockPoll.md](zca-js-docs/vi/apis/lockPoll.md) | ⏳ Chưa KH |
| 125 | `getListBoard` | Danh sách bảng tin | 🔲 Chưa test | [zca-js-docs/vi/apis/getListBoard.md](zca-js-docs/vi/apis/getListBoard.md) | ⏳ Chưa KH |
| 126 | `getFriendBoardList` | Bảng tin bạn bè | 🔲 Chưa test | [zca-js-docs/vi/apis/getFriendBoardList.md](zca-js-docs/vi/apis/getFriendBoardList.md) | ⏳ Chưa KH |
| 127 | `blockViewFeed` | Chặn xem bảng tin | 🔲 Chưa test | [zca-js-docs/vi/apis/blockViewFeed.md](zca-js-docs/vi/apis/blockViewFeed.md) | ⏳ Chưa KH |

### Listeners (Thấp)

| # | Event | Sự kiện | zca-js Status | Docs | ZaloCRM Deploy |
|---|-------|---------|---------------|------|----------------|
| 128 | `undo` | Tin nhắn bị thu hồi | 🔲 Chưa test | [zca-js-docs/vi/listeners/undo.md](zca-js-docs/vi/listeners/undo.md) | ⏳ Chưa KH |

---

## Bonus: Methods có trong zca-js nhưng chưa có trong Plan

| # | Method | Chức năng | zca-js Status | Docs | Gợi ý sử dụng |
|---|--------|-----------|---------------|------|---------------|
| B1 | `findUserByUsername` | Tìm user theo username Zalo | 🔲 Chưa test | — | Tìm khách theo link zalo.me |
| B2 | `getMultiUsersByPhones` | Tìm nhiều user theo SĐT cùng lúc | 🔲 Chưa test | — | Import SĐT hàng loạt |
| B3 | `getCloseFriends` | Danh sách bạn bè thân | ✅ OK | — | Segment khách VIP |
| B4 | `getFriendOnlines` | Bạn bè đang online | ⚠️ PARTIAL | — | Chọn giờ gửi tin |
| B5 | `rejectFriendRequest` | Từ chối lời mời kết bạn | 🔲 Chưa test | — | Lọc lời mời spam |
| B6 | `getAvatarUrlProfile` | URL avatar profile | 🔲 Chưa test | — | Hiển thị avatar khách |
| B7 | `getFullAvatar` | Full size avatar | 🔲 Chưa test | — | Download avatar |
| B8 | `getGroupChatHistory` | Lịch sử chat nhóm | 🔲 Chưa test | — | Phân tích nội dung nhóm |
| B9 | `searchSticker` | Tìm sticker | 🔲 Chưa test | — | Gửi sticker tự động |
| B10 | `getStickerCategoryDetail` | Chi tiết category sticker | 🔲 Chưa test | — | — |
| B11 | `sharePoll` | Chia sẻ bình chọn | 🔲 Chưa test | — | — |
| B12 | `addPollOptions` | Thêm option bình chọn | 🔲 Chưa test | — | — |
| B13 | `votePoll` | Vote bình chọn | 🔲 Chưa test | — | — |
| B14 | `sendReport` | Báo cáo vi phạm | 🔲 Chưa test | [zca-js-docs/vi/apis/sendReport.md](zca-js-docs/vi/apis/sendReport.md) | — |
| B15 | `updateActiveStatus` | Cập nhật trạng thái hoạt động | 🔲 Chưa test | — | — |
| B16 | `updateArchivedChatList` | Cập nhật danh sách lưu trữ | 🔲 Chưa test | — | — |
| B17 | `updateHiddenConversPin` | Cập nhật ẩn/ghim hội thoại | 🔲 Chưa test | [zca-js-docs/vi/apis/updateHiddenConversPin.md](zca-js-docs/vi/apis/updateHiddenConversPin.md) | — |
| B18 | `resetHiddenConversPin` | Reset ẩn/ghim | ✅ OK | [zca-js-docs/vi/apis/resetHiddenConversPin.md](zca-js-docs/vi/apis/resetHiddenConversPin.md) | — |
| B19 | `updateProfileBio` | Cập nhật bio profile | 🔲 Chưa test | — | Đồng bộ bio brand |
| B20 | `upgradeGroupToCommunity` | Nâng cấp nhóm thành cộng đồng | 🔲 Chưa test | — | — |
| B21 | `getSettings` | Lấy cài đặt Zalo | ✅ OK | — | — |
| B22 | `custom` | Gọi API custom tùy ý | 🔲 Chưa test | [zca-js-docs/vi/apis/custom.md](zca-js-docs/vi/apis/custom.md) | Flexibility cho ZaloCRM |

> **Ghi chú:** 18/22 bonus methods chưa có docs VI (`—` trong cột Docs). Cần viết thêm docs nếu muốn deploy.

---

## ⚠️ PARTIAL Methods — Cần fix trước khi deploy

| # | Method | Priority | Bug | Chi tiết | Source | Docs |
|---|--------|----------|-----|----------|--------|------|
| 1 | `createProductCatalog` | 🔴 P0 | ✅ FIXED | `files.length == 0` → `files.length > 0` đã sửa | `src/apis/createProductCatalog.ts` | [zca-js-docs/vi/apis/createProductCatalog.md](zca-js-docs/vi/apis/createProductCatalog.md) |
| 2 | `updateProductCatalog` | 🔴 P0 | ✅ FIXED | Cùng bug: đã sửa `files.length > 0` | `src/apis/updateProductCatalog.ts` | [zca-js-docs/vi/apis/updateProductCatalog.md](zca-js-docs/vi/apis/updateProductCatalog.md) |
| 3 | `sendLink` | 🔴 P0 | Thiếu tính năng | `@TODO: implement this` — thiếu mentionInfo khi gửi link trong nhóm | `src/apis/sendLink.ts` | [zca-js-docs/vi/apis/sendLink.md](zca-js-docs/vi/apis/sendLink.md) |
| 4 | `sendVideo` | 🟡 P1 | Thiếu tính năng | `@TODO: later` — thiếu mention support khi gửi video vào nhóm | `src/apis/sendVideo.ts` | [zca-js-docs/vi/apis/sendVideo.md](zca-js-docs/vi/apis/sendVideo.md) |
| 5 | `getStickers` | 🟡 P1 | Thiếu tính năng | `@TODO: Implement these` — bỏ qua sugg_guggy và sugg_gif, chỉ trả sugg_sticker | `src/apis/getStickers.ts` | [zca-js-docs/vi/apis/getStickers.md](zca-js-docs/vi/apis/getStickers.md) |
| 6 | `getCatalogList` | 🔴 P0 | Quyền hạn | Probe trả về "Ứng dụng không được phép sử dụng API này" — cần tài khoản Zalo Business/OA mới dùng được catalog API | `src/apis/getCatalogList.ts` | [zca-js-docs/vi/apis/getCatalogList.md](zca-js-docs/vi/apis/getCatalogList.md) |
| 7 | `getFriendOnlines` | 🟢 P2 | Bug parse | Probe lỗi "SyntaxError: Unexpected end of JSON input" — response trống hoặc không đúng format JSON | `src/apis/getFriendOnlines.ts` | — |

---

## Summary

| Metric | Count |
|--------|-------|
| Tổng methods trong Plan | 128 |
| ✅ OK (probe thành công, hoạt động thực tế) | 20 |
| 🔲 Chưa test (có code, cần args để probe) | 102 |
| ⚠️ PARTIAL (probe lỗi hoặc bug đã biết) | 6 |
| ❌ MISSING | 0 |
| 🔴 P0 — Cao (Sprint 1-2) | 40 |
| 🟡 P1 — Trung (Sprint 3-4) | 45 |
| 🟢 P2 — Thấp (chưa KH) | 43 |
| Bonus methods (chưa trong Plan) | 22 |
| Tổng methods zca-js | 147 (146 + custom) |
| Listener events | 16 |
| Docs VI có sẵn (Plan methods) | 128 |
| Docs VI có sẵn (Bonus) | 4 / 22 |

### KPI Readiness

| Sprint | Methods cần | ✅ Đã verify | ⚠️ Cần fix trước | Readiness |
|--------|-------------|-------------|-------------------|-----------|
| S1 - Growth | 12 + 6 session | 8 | 0 | 44% |
| S2 - Sales | 20 | 3 | 4 (sendLink, createProductCatalog, updateProductCatalog, getCatalogList) | 15% |
| S3 - AI Bridge | 2 | 0 | 0 | 0% |
| S4 - Engagement | 45 | 9 | 2 (sendVideo, getStickers) | 20% |

### Action Items trước khi deploy Sprint 2

1. **Fix `createProductCatalog`** — Sửa `files.length == 0` → `files.length > 0` để upload ảnh hoạt động
2. **Fix `updateProductCatalog`** — Cùng sửa như trên
3. **Fix `sendLink`** — Implement mentionInfo cho group messages hoặc flag là chỉ hỗ trợ DM
4. **Xác nhận `getCatalogList`** — API bị giới hạn quyền ("Ứng dụng không được phép sử dụng API này"); cần upgrade tài khoản lên Zalo Business hoặc OA trước khi dùng toàn bộ catalog module
5. **Viết docs VI** cho 18 bonus methods chưa có tài liệu
