# API Methods Reference

Status labels:

| Badge | Meaning |
|-------|---------|
| ✅ | Tested and working — includes example and sample output |
| ⬜ | Not yet tested / status unknown |
| ❌ | Known error — includes error message |

---

## 📨 Tin nhắn (Messages)

### `sendMessage` ✅

**Signature:** `sendMessage(content: MessageContent | string, threadId: string, type?: ThreadType)`

**Example:**
```js
const result = await api.sendMessage(
    { msg: "Xin chào! 👋" },
    "21724129124969830",
    ThreadType.User,
);
```

**Output:**
```json
{
    "message": { "msgId": 1234567890 },
    "attachment": []
}
```

---

### `deleteMessage` ❌

> **Error:** `TypeError: Cannot read properties of undefined (reading 'uidFrom')`

---

### `forwardMessage` ❌

> **Error:** `Missing message content`

---

### `sendLink` ❌

> **Error:** `Tham số bị thiếu hoặc không đúng`

---

### `sendVideo` ✅

**Signature:** `sendVideo(options: SendVideoOptions, threadId: string, type?: ThreadType)`

**Example:**
```js
await api.sendVideo(
    {
        videoUrl: "https://example.com/video.mp4",
        thumbnailUrl: "https://example.com/thumb.jpg",
        duration: 10000,
        width: 640,
        height: 360,
    },
    "21724129124969830",
    ThreadType.User,
);
```

**Output:**
```json
{ "msgId": 1234567890 }
```

---

### `sendVoice` ❌

> **Error:** `Unable to get voice content: Invalid URL`

---

### `sendBankCard` ❌

> **Error:** `Tham số không hợp lệ`

---

### `sendCard` ❌

> **Error:** `Tham số không hợp lệ`

---

### `uploadAttachment` ✅

**Signature:** `uploadAttachment(sources: string[] | AttachmentSource[], threadId: string, type?: ThreadType)`

**Example:**
```js
const result = await api.uploadAttachment(
    ["./test/a.png"],
    "21724129124969830",
    ThreadType.User,
);
```

**Output:**
```json
[
    {
        "fileType": "image",
        "photoId": "...",
        "normalUrl": "https://...",
        "hdUrl": "https://...",
        "thumbUrl": "https://..."
    }
]
```

---

### `undo` ❌

> **Error:** `Lỗi không xác định`

---

### `sendSeenEvent` ❌

> **Error:** `TypeError: Invalid URL`

---

### `sendDeliveredEvent` ✅

**Signature:** `sendDeliveredEvent(msgId: string, threadId: string, type?: ThreadType)`

**Example:**
```js
await api.sendDeliveredEvent("MSG_ID_HERE", "21724129124969830", ThreadType.User);
```

**Output:**
```json
{ "status": 0 }
```

---

### `sendTypingEvent` ✅

**Signature:** `sendTypingEvent(threadId: string, type?: ThreadType)`

**Example:**
```js
await api.sendTypingEvent("21724129124969830", ThreadType.User);
```

**Output:**
```json
{ "status": 0 }
```

---

### `getGroupChatHistory` ✅

**Signature:** `getGroupChatHistory(groupId: string)`

**Example:**
```js
const result = await api.getGroupChatHistory("722846840635990563");
```

**Output:**
```json
{
    "msgs": [
        {
            "msgId": "...",
            "uidFrom": "...",
            "content": "Hello",
            "ts": "1700000000000"
        }
    ]
}
```

---

## 😄 Sticker & Reaction

### `addReaction` ❌

> **Error:** `TypeError: Cannot read properties of undefined (reading 'msgId')`

---

### `sendSticker` ❌

> **Error:** `Missing sticker type`

---

### `getStickers` ✅

**Signature:** `getStickers(keyword: string)`

**Example:**
```js
const stickerIds = await api.getStickers("hello");
```

**Output:**
```json
["STICKER_ID_1", "STICKER_ID_2"]
```

---

### `getStickersDetail` ✅

**Signature:** `getStickersDetail(stickerId: string | string[])`

**Example:**
```js
const detail = await api.getStickersDetail("STICKER_ID_HERE");
```

**Output:**
```json
{
    "id": "STICKER_ID",
    "cateId": "CATEGORY_ID",
    "type": 1
}
```

---

### `getStickerCategoryDetail` ✅

**Signature:** `getStickerCategoryDetail(categoryId: string)`

**Example:**
```js
const detail = await api.getStickerCategoryDetail("CATEGORY_ID_HERE");
```

**Output:**
```json
{
    "catId": "CATEGORY_ID",
    "name": "Category Name",
    "stickers": [...]
}
```

---

### `searchSticker` ✅

**Signature:** `searchSticker(keyword: string)`

**Example:**
```js
const results = await api.searchSticker("ginger");
```

**Output:**
```json
[{ "id": "STICKER_ID", "cateId": "CATEGORY_ID" }]
```

---

## 👥 Bạn bè (Friends)

### `getAllFriends` ✅

**Signature:** `getAllFriends()`

**Example:**
```js
const friends = await api.getAllFriends();
```

**Output:**
```json
[
    { "userId": "...", "displayName": "Nguyễn Văn A", "avatar": "https://..." }
]
```

---

### `findUser` ✅

**Signature:** `findUser(phoneNumber: string)`

**Example:**
```js
const user = await api.findUser("0901234567");
```

**Output:**
```json
{
    "userId": "21724129124969830",
    "displayName": "Nguyễn Văn A",
    "username": "nguyenvana",
    "phoneNumber": "0901234567"
}
```

---

### `findUserByUsername` ❌

> **Error:** `User không hợp lệ`

---

### `getUserInfo` ✅

**Signature:** `getUserInfo(userId: string | string[])`

**Example:**
```js
const info = await api.getUserInfo("21724129124969830");
```

**Output:**
```json
{
    "changed": 0,
    "unchanged": [
        {
            "userId": "21724129124969830",
            "displayName": "Nguyễn Văn A",
            "avatar": "https://..."
        }
    ],
    "removed": []
}
```

---

### `sendFriendRequest` ✅

**Signature:** `sendFriendRequest(msg: string, userId: string)`

**Example:**
```js
await api.sendFriendRequest("Xin chào! Mình quan tâm sản phẩm.", "21724129124969830");
```

**Output:**
```json
{ "status": 0 }
```

---

### `acceptFriendRequest` ✅

**Signature:** `acceptFriendRequest(friendId: string)`

**Example:**
```js
await api.acceptFriendRequest("21724129124969830");
```

**Output:**
```json
{ "status": 0 }
```

---

### `rejectFriendRequest` ✅

**Signature:** `rejectFriendRequest(userId: string)`

**Example:**
```js
await api.rejectFriendRequest("21724129124969830");
```

**Output:**
```json
{ "status": 0 }
```

---

### `undoFriendRequest` ✅

**Signature:** `undoFriendRequest(userId: string)`

**Example:**
```js
await api.undoFriendRequest("21724129124969830");
```

**Output:**
```json
{ "status": 0 }
```

---

### `removeFriend` ✅

**Signature:** `removeFriend(userId: string)`

**Example:**
```js
await api.removeFriend("21724129124969830");
```

**Output:**
```json
{ "status": 0 }
```

---

### `blockUser` ✅

**Signature:** `blockUser(userId: string)`

**Example:**
```js
await api.blockUser("21724129124969830");
```

**Output:**
```json
{ "status": 0 }
```

---

### `unblockUser` ✅

**Signature:** `unblockUser(userId: string)`

**Example:**
```js
await api.unblockUser("21724129124969830");
```

**Output:**
```json
{ "status": 0 }
```

---

### `blockViewFeed` ❌

> **Error:** `Tham số không hợp lệ`

---

### `changeFriendAlias` ❌

> **Error:** `Tham số không hợp lệ`

---

### `removeFriendAlias` ✅

**Signature:** `removeFriendAlias(userId: string)`

**Example:**
```js
await api.removeFriendAlias("21724129124969830");
```

**Output:**
```json
{ "status": 0 }
```

---

### `getAliasList` ✅

**Signature:** `getAliasList()`

**Example:**
```js
const aliases = await api.getAliasList();
```

**Output:**
```json
[{ "userId": "...", "alias": "Khách VIP" }]
```

---

### `getFriendRequestStatus` ✅

**Signature:** `getFriendRequestStatus(userId: string)`

**Example:**
```js
const status = await api.getFriendRequestStatus("21724129124969830");
```

**Output:**
```json
{ "status": 0, "isRecv": 0, "isSent": 0 }
```

---

### `getSentFriendRequest` ✅

**Signature:** `getSentFriendRequest()`

**Example:**
```js
const requests = await api.getSentFriendRequest();
```

**Output:**
```json
[{ "userId": "...", "displayName": "..." }]
```

---

### `getFriendRecommendations` ✅

**Signature:** `getFriendRecommendations()`

**Example:**
```js
const recs = await api.getFriendRecommendations();
```

**Output:**
```json
[{ "userId": "...", "displayName": "...", "mutualFriends": 3 }]
```

---

### `getRelatedFriendGroup` ✅

**Signature:** `getRelatedFriendGroup(groupId: string)`

**Example:**
```js
const result = await api.getRelatedFriendGroup("722846840635990563");
```

**Output:**
```json
[{ "userId": "...", "displayName": "..." }]
```

---

### `lastOnline` ✅

**Signature:** `lastOnline(userId: string)`

**Example:**
```js
const result = await api.lastOnline("21724129124969830");
```

**Output:**
```json
{ "userId": "21724129124969830", "lastOnline": 1700000000 }
```

---

### `getFriendOnlines` ❌

> **Error:** `SyntaxError: Unexpected token 'C', "Chào buổi sáng!" is not valid JSON`

---

### `getCloseFriends` ✅

**Signature:** `getCloseFriends()`

**Example:**
```js
const friends = await api.getCloseFriends();
```

**Output:**
```json
[{ "userId": "...", "displayName": "..." }]
```

---

### `getFriendBoardList` ✅

**Signature:** `getFriendBoardList(userId: string)`

**Example:**
```js
const boards = await api.getFriendBoardList("21724129124969830");
```

**Output:**
```json
{ "data": [...] }
```

---

## 🏘️ Nhóm (Groups)

### `createGroup` ❌

> **Error:** `TypeError: Cannot read properties of undefined (reading 'length')`

---

### `getGroupInfo` ✅

**Signature:** `getGroupInfo(groupId: string | string[])`

**Example:**
```js
const info = await api.getGroupInfo("722846840635990563");
```

**Output:**
```json
{
    "gridInfoMap": {
        "722846840635990563": {
            "name": "Tên nhóm",
            "desc": "",
            "avt": "https://...",
            "totalMember": 5
        }
    }
}
```

---

### `getAllGroups` ✅

**Signature:** `getAllGroups()`

**Example:**
```js
const groups = await api.getAllGroups();
```

**Output:**
```json
[{ "groupId": "...", "name": "Nhóm A", "totalMember": 10 }]
```

---

### `changeGroupName` ❌

> **Error:** `Tham số không hợp lệ`

---

### `changeGroupOwner` ❌

> **Error:** `Không đủ quyền.`

---

### `changeGroupAvatar` ❌

> **Error:** `Missing 'imageMetadataGetter'. Please provide it in the Zalo object options.`

---

### `disperseGroup` ✅

**Signature:** `disperseGroup(groupId: string)`

**Example:**
```js
await api.disperseGroup("722846840635990563");
```

**Output:**
```json
{ "status": 0 }
```

---

### `leaveGroup` ✅

**Signature:** `leaveGroup(groupId: string)`

**Example:**
```js
await api.leaveGroup("722846840635990563");
```

**Output:**
```json
{ "status": 0 }
```

---

### `addUserToGroup` ✅

**Signature:** `addUserToGroup(memberId: string | string[], groupId: string)`

**Example:**
```js
await api.addUserToGroup("21724129124969830", "722846840635990563");
```

**Output:**
```json
{ "status": 0 }
```

---

### `removeUserFromGroup` ✅

**Signature:** `removeUserFromGroup(memberId: string, groupId: string)`

**Example:**
```js
await api.removeUserFromGroup("21724129124969830", "722846840635990563");
```

**Output:**
```json
{ "status": 0 }
```

---

### `inviteUserToGroups` ✅

**Signature:** `inviteUserToGroups(userId: string, groupId: string | string[])`

**Example:**
```js
await api.inviteUserToGroups("21724129124969830", ["722846840635990563"]);
```

**Output:**
```json
{ "status": 0 }
```

---

### `addGroupBlockedMember` ⬜

---

### `removeGroupBlockedMember` ⬜

---

### `getGroupBlockedMember` ⬜

---

### `addGroupDeputy` ⬜

---

### `removeGroupDeputy` ⬜

---

### `getPendingGroupMembers` ⬜

---

### `reviewPendingMemberRequest` ❌

> **Error:** `TypeError: Cannot create property 'members' on string '722846840635990563'`

---

### `getGroupMembersInfo` ✅

**Signature:** `getGroupMembersInfo(memberId: string | string[])`

**Example:**
```js
const info = await api.getGroupMembersInfo("21724129124969830");
```

**Output:**
```json
{
    "changed": 0,
    "unchanged": [{ "userId": "...", "displayName": "..." }],
    "removed": []
}
```

---

### `enableGroupLink` ✅

**Signature:** `enableGroupLink(groupId: string)`

**Example:**
```js
const result = await api.enableGroupLink("722846840635990563");
```

**Output:**
```json
{ "link": "https://zalo.me/g/xxxxxx" }
```

---

### `disableGroupLink` ✅

**Signature:** `disableGroupLink(groupId: string)`

**Example:**
```js
await api.disableGroupLink("722846840635990563");
```

**Output:**
```json
{ "status": 0 }
```

---

### `getGroupLinkInfo` ✅

**Signature:** `getGroupLinkInfo(options: { link: string, memberPage?: number })`

**Example:**
```js
const info = await api.getGroupLinkInfo({ link: "https://zalo.me/g/xxxxxx" });
```

**Output:**
```json
{
    "groupId": "722846840635990563",
    "name": "Tên nhóm",
    "totalMember": 10,
    "link": "https://zalo.me/g/xxxxxx"
}
```

---

### `getGroupLinkDetail` ✅

**Signature:** `getGroupLinkDetail(groupId: string)`

**Example:**
```js
const detail = await api.getGroupLinkDetail("722846840635990563");
```

**Output:**
```json
{ "link": "https://zalo.me/g/xxxxxx", "status": 1 }
```

---

### `joinGroupLink` ✅

**Signature:** `joinGroupLink(link: string)`

**Example:**
```js
await api.joinGroupLink("https://zalo.me/g/xxxxxx");
```

**Output:**
```json
{ "groupId": "722846840635990563" }
```

---

### `getGroupInviteBoxList` ✅

**Signature:** `getGroupInviteBoxList()`

**Example:**
```js
const boxes = await api.getGroupInviteBoxList();
```

**Output:**
```json
[{ "boxId": "...", "groupId": "..." }]
```

---

### `getGroupInviteBoxInfo` ❌

> **Error:** `Tham số không hợp lệ`

---

### `joinGroupInviteBox` ⬜

---

### `deleteGroupInviteBox` ⬜

---

### `updateGroupSettings` ⬜

---

### `upgradeGroupToCommunity` ❌

> **Error:** `Đã đạt giới hạn số lượng cộng đồng có thể sở hữu.`

---

## 👤 Tài khoản (Account)

### `fetchAccountInfo` ✅

**Signature:** `fetchAccountInfo()`

**Example:**
```js
const info = await api.fetchAccountInfo();
```

**Output:**
```json
{
    "userId": "21724129124969830",
    "displayName": "Tên hiển thị",
    "avatar": "https://..."
}
```

---

### `getOwnId` ✅

**Signature:** `getOwnId()`

**Example:**
```js
const id = await api.getOwnId();
```

**Output:**
```json
"21724129124969830"
```

---

### `updateProfile` ❌

> **Error:** `TypeError: Cannot read properties of undefined (reading 'name')`

---

### `updateProfileBio` ✅

**Signature:** `updateProfileBio(bio: string)`

**Example:**
```js
await api.updateProfileBio("Bio mới cho tài khoản");
```

**Output:**
```json
{ "status": 0 }
```

---

### `changeAccountAvatar` ⬜

---

### `deleteAvatar` ⬜

---

### `reuseAvatar` ⬜

---

### `getAvatarList` ✅

**Signature:** `getAvatarList()`

**Example:**
```js
const avatars = await api.getAvatarList();
```

**Output:**
```json
[{ "avatarId": "...", "url": "https://..." }]
```

---

### `getFullAvatar` ❌

> **Error:** `Không tìm thấy`

---

### `getAvatarUrlProfile` ✅

**Signature:** `getAvatarUrlProfile(userId: string)`

**Example:**
```js
const url = await api.getAvatarUrlProfile("21724129124969830");
```

**Output:**
```json
"https://s240-ava-talk.zadn.vn/..."
```

---

### `updateLang` ✅

**Signature:** `updateLang(lang: string)`

**Example:**
```js
await api.updateLang("vi");
```

**Output:**
```json
{ "status": 0 }
```

---

### `updateSettings` ❌

> **Error:** `Tham số không hợp lệ`

---

### `getSettings` ✅

**Signature:** `getSettings()`

**Example:**
```js
const settings = await api.getSettings();
```

**Output:**
```json
{
    "notification": { "sound": 1, "vibrate": 1 },
    "privacy": { "status": 1 }
}
```

---

### `getBizAccount` ❌

> **Error:** `Tham số không hợp lệ`

---

### `getContext` ✅

**Signature:** `getContext()`

**Example:**
```js
const ctx = await api.getContext();
```

**Output:**
```json
{
    "imei": "...",
    "cookie": [...],
    "userAgent": "..."
}
```

---

### `getCookie` ✅

**Signature:** `getCookie()`

**Example:**
```js
const cookies = await api.getCookie();
```

**Output:**
```json
[{ "name": "zpsid", "value": "..." }]
```

---

### `getQR` ✅

**Signature:** `getQR(userId: string | string[])`

**Example:**
```js
const qr = await api.getQR("21724129124969830");
```

**Output:**
```json
{ "userId": "...", "qrUrl": "https://..." }
```

---

## ⚙️ Hội thoại (Conversation)

### `getMute` ✅

**Signature:** `getMute()`

**Example:**
```js
const muted = await api.getMute();
```

**Output:**
```json
[{ "threadId": "...", "muteDuration": 1440 }]
```

---

### `setMute` ❌

> **Error:** `Tham số không hợp lệ`

---

### `getPinConversations` ✅

**Signature:** `getPinConversations()`

**Example:**
```js
const pinned = await api.getPinConversations();
```

**Output:**
```json
[{ "threadId": "...", "type": 0 }]
```

---

### `setPinnedConversations` ❌

> **Error:** `TypeError: Cannot read properties of undefined (reading 'map')`

---

### `getHiddenConversations` ✅

**Signature:** `getHiddenConversations()`

**Example:**
```js
const hidden = await api.getHiddenConversations();
```

**Output:**
```json
[{ "threadId": "...", "type": 0 }]
```

---

### `setHiddenConversations` ❌

> **Error:** `Tham số không hợp lệ`

---

### `updateHiddenConversPin` ❌

> **Error:** `Pin must be a 4-digit number between 0000-9999`

---

### `resetHiddenConversPin` ✅

**Signature:** `resetHiddenConversPin()`

**Example:**
```js
await api.resetHiddenConversPin();
```

**Output:**
```json
{ "status": 0 }
```

---

### `getArchivedChatList` ✅

**Signature:** `getArchivedChatList()`

**Example:**
```js
const archived = await api.getArchivedChatList();
```

**Output:**
```json
[{ "threadId": "...", "type": 0 }]
```

---

### `updateArchivedChatList` ❌

> **Error:** `Tham số không hợp lệ`

---

### `getAutoDeleteChat` ✅

**Signature:** `getAutoDeleteChat()`

**Example:**
```js
const settings = await api.getAutoDeleteChat();
```

**Output:**
```json
[{ "threadId": "...", "duration": 0 }]
```

---

### `updateAutoDeleteChat` ❌

> **Error:** `Tham số không hợp lệ`

---

### `deleteChat` ⬜

---

### `getUnreadMark` ✅

**Signature:** `getUnreadMark()`

**Example:**
```js
const marks = await api.getUnreadMark();
```

**Output:**
```json
[{ "threadId": "...", "type": 0 }]
```

---

### `addUnreadMark` ✅

**Signature:** `addUnreadMark(threadId: string, type: ThreadType)`

**Example:**
```js
await api.addUnreadMark("21724129124969830", ThreadType.User);
```

**Output:**
```json
{ "status": 0 }
```

---

### `removeUnreadMark` ✅

**Signature:** `removeUnreadMark(threadId: string, type: ThreadType)`

**Example:**
```js
await api.removeUnreadMark("21724129124969830", ThreadType.User);
```

**Output:**
```json
{ "status": 0 }
```

---

### `getLabels` ✅

**Signature:** `getLabels()`

**Example:**
```js
const labels = await api.getLabels();
```

**Output:**
```json
[{ "id": 1, "name": "VIP", "color": "#ff0000" }]
```

---

### `updateLabels` ❌

> **Error:** `Outdated input`

---

### `keepAlive` ✅

**Signature:** `keepAlive()`

**Example:**
```js
await api.keepAlive();
```

**Output:**
```json
{ "status": 0 }
```

---

### `sendReport` ⬜

---

### `parseLink` ✅

**Signature:** `parseLink(url: string)`

**Example:**
```js
const result = await api.parseLink("https://zalo.me/g/xxxxxx");
```

**Output:**
```json
{
    "href": "https://zalo.me/g/xxxxxx",
    "title": "Tên nhóm",
    "desc": "Mô tả",
    "thumb": "https://...",
    "src": "zalo"
}
```

---

### `getMultiUsersByPhones` ✅

**Signature:** `getMultiUsersByPhones(phones: string[])`

**Example:**
```js
const users = await api.getMultiUsersByPhones(["0901234567", "0912345678"]);
```

**Output:**
```json
[
    { "phone": "0901234567", "userId": "...", "displayName": "..." }
]
```

---

### `updateActiveStatus` ✅

**Signature:** `updateActiveStatus(status: number)`

**Example:**
```js
await api.updateActiveStatus(1);
```

**Output:**
```json
{ "status": 0 }
```

---

## 🔔 Nhắc nhở (Reminders)

### `createReminder` ❌

> **Error:** `null`

---

### `editReminder` ⬜

---

### `removeReminder` ⬜

---

### `getReminder` ⬜

---

### `getListReminder` ⬜

---

### `getReminderResponses` ⬜

---

## 📊 Poll & Ghi chú (Poll & Notes)

### `createPoll` ⬜

---

### `addPollOptions` ⬜

---

### `votePoll` ⬜

---

### `lockPoll` ⬜

---

### `sharePoll` ⬜

---

### `getPollDetail` ⬜

---

### `createNote` ⬜

---

### `editNote` ⬜

---

## 📋 Tự động trả lời (Auto Reply)

### `createAutoReply` ⬜

---

### `updateAutoReply` ⬜

---

### `deleteAutoReply` ⬜

---

### `getAutoReplyList` ✅

**Signature:** `getAutoReplyList()`

**Example:**
```js
const replies = await api.getAutoReplyList();
```

**Output:**
```json
[
    {
        "id": "REPLY_ID",
        "content": "Cảm ơn bạn đã nhắn tin!",
        "isEnable": true,
        "startTime": 0,
        "endTime": 86400
    }
]
```

---

## ⚡ Tin nhắn nhanh (Quick Messages)

### `addQuickMessage` ❌

> **Error:** `Item size not support`

---

### `updateQuickMessage` ⬜

---

### `removeQuickMessage` ⬜

---

### `getQuickMessageList` ✅

**Signature:** `getQuickMessageList()`

**Example:**
```js
const messages = await api.getQuickMessageList();
```

**Output:**
```json
[{ "id": "...", "keyword": "gia", "title": "Ginger shot 150k/10 gói" }]
```

---

## 🛍️ Catalog

### `createCatalog` ⬜

---

### `updateCatalog` ⬜

---

### `deleteCatalog` ⬜

---

### `getCatalogList` ⬜

---

### `createProductCatalog` ⬜

---

### `updateProductCatalog` ⬜

---

### `deleteProductCatalog` ⬜

---

### `getProductCatalogList` ⬜

---

### `uploadProductPhoto` ⬜

---

## 🔧 Khác (Misc)

### `custom` ⬜

---

### `getListBoard` ⬜
