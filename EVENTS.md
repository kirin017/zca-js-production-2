# Listener Events Reference

Status labels:

| Badge | Meaning |
|-------|---------|
| ✅ | Tested and working — includes example and sample payload |
| ⬜ | Not yet tested / status unknown |
| ❌ | Known error — includes error message |

Usage:

```js
const { listener } = api;
listener.on("<event>", (data) => { ... });
```

---

## 🔌 Kết nối (Connection)

### `connected` ✅

Kích hoạt khi WebSocket kết nối thành công.

**Example:**
```js
listener.on("connected", () => {
    console.log("Connected to Zalo");
});
```

---

### `disconnected` ✅

Kích hoạt khi WebSocket ngắt kết nối. Nếu dùng `retryOnClose`, listener tự kết nối lại rồi mới fire `disconnected`.

**Payload:** `(code: CloseReason, reason: string)`

| `CloseReason` | Value | Meaning |
|---|---|---|
| `ManualClosure` | 1000 | Dừng thủ công qua `listener.stop()` |
| `AbnormalClosure` | 1006 | Mất kết nối bất thường |
| `DuplicateConnection` | 3000 | Có kết nối khác mở cùng lúc |
| `KickConnection` | 3003 | Bị kick khỏi session |

**Example:**
```js
import { CloseReason } from "zca-js";

listener.on("disconnected", (code, reason) => {
    if (code === CloseReason.DuplicateConnection) {
        console.log("Duplicate session detected");
    }
});
```

---

### `closed` ✅

Kích hoạt khi WebSocket đóng hẳn (không còn retry). Có cùng payload với `disconnected`.

**Payload:** `(code: CloseReason, reason: string)`

---

### `error` ✅

Kích hoạt khi có lỗi xảy ra.

**Payload:** `(error: unknown)`

---

### `cipher_key` ✅

Kích hoạt khi nhận được encryption key từ server (ngay sau khi kết nối). Key này dùng để giải mã các event tiếp theo.

**Payload:** `(key: string)`

---

## 💬 Tin nhắn (Messages)

### `message` ✅

Kích hoạt khi nhận tin nhắn mới (cá nhân hoặc nhóm).

**Payload:** `(message: Message)`

Dùng `message.type` để phân biệt:

```js
import { ThreadType } from "zca-js";

listener.on("message", (message) => {
    if (message.type === ThreadType.User) {
        // UserMessage
        console.log("From:", message.data.uidFrom);
    } else {
        // GroupMessage
        console.log("Group:", message.threadId);
    }
});
```

**Sample payload (User):**
```json
{
    "type": 0,
    "threadId": "21724129124969830",
    "isSelf": false,
    "data": {
        "msgId": "1234567890",
        "uidFrom": "21724129124969830",
        "content": "Xin chào!",
        "ts": "1700000000000",
        "msgType": 1
    }
}
```

**Sample payload (Group):**
```json
{
    "type": 1,
    "threadId": "722846840635990563",
    "isSelf": false,
    "data": {
        "msgId": "1234567890",
        "uidFrom": "21724129124969830",
        "content": "Hello nhóm!",
        "ts": "1700000000000",
        "msgType": 1
    }
}
```

---

### `old_messages` ✅

Kích hoạt sau khi gọi `listener.requestOldMessages()`.

**Payload:** `(messages: Message[], type: ThreadType)`

---

### `undo` ✅

Kích hoạt khi ai đó thu hồi tin nhắn.

**Payload:** `(data: Undo)`

**Sample payload:**
```json
{
    "threadId": "21724129124969830",
    "isSelf": false,
    "data": {
        "msgId": "1234567890",
        "uidFrom": "21724129124969830"
    }
}
```

---

### `seen_messages` ✅

Kích hoạt khi tin nhắn được đọc.

**Payload:** `(messages: SeenMessage[])`

---

### `delivered_messages` ✅

Kích hoạt khi tin nhắn được giao đến thiết bị.

**Payload:** `(messages: DeliveredMessage[])`

---

## 😄 Reaction

### `reaction` ✅

Kích hoạt khi có reaction mới trên tin nhắn.

**Payload:** `(reaction: Reaction)`

**Sample payload:**
```json
{
    "threadId": "21724129124969830",
    "isSelf": false,
    "data": {
        "msgId": "1234567890",
        "react": "👍",
        "uidFrom": "21724129124969830"
    }
}
```

---

### `old_reactions` ✅

Kích hoạt sau khi gọi `listener.requestOldReactions()`.

**Payload:** `(reactions: Reaction[], isGroup: boolean)`

---

## ⌨️ Typing

### `typing` ✅

Kích hoạt khi ai đó đang gõ.

**Payload:** `(typing: Typing)`

Dùng `typing.isGroup` để phân biệt nhóm / cá nhân:

```js
listener.on("typing", (typing) => {
    if (typing.isGroup) {
        console.log("Group typing:", typing.threadId, "by", typing.userId);
    } else {
        console.log("User typing:", typing.threadId);
    }
});
```

> **Note:** Trong nhóm chỉ có 2 người, Zalo không gửi typing event.

---

## 📎 Tải file (Upload)

### `upload_attachment` ✅

Kích hoạt khi server xử lý xong file upload.

**Payload:** `(data: { fileUrl: string; fileId: string })`

---

## 👥 Sự kiện nhóm (Group Events)

Tất cả group events đều có chung cấu trúc wrapper:

```ts
{
    type: GroupEventType,
    act: string,        // raw act string từ server
    threadId: string,   // groupId
    isSelf: boolean,
    data: ...           // tùy type
}
```

Lắng nghe:
```js
import { GroupEventType } from "zca-js";

listener.on("group_event", (event) => {
    switch (event.type) {
        case GroupEventType.JOIN:
            console.log("Member joined:", event.data.updateMembers);
            break;
        case GroupEventType.LEAVE:
            console.log("Member left:", event.data.updateMembers);
            break;
    }
});
```

---

### `GroupEventType.JOIN_REQUEST` ✅

Khi có người yêu cầu tham gia nhóm (nhóm có chế độ duyệt).

**Data:** `TGroupEventJoinRequest`

```json
{
    "type": "join_request",
    "act": "join_request",
    "threadId": "722846840635990563",
    "isSelf": false,
    "data": {
        "uids": ["21724129124969830"],
        "totalPending": 1,
        "groupId": "722846840635990563",
        "time": "1700000000000"
    }
}
```

---

### `GroupEventType.JOIN` ✅

Khi thành viên mới tham gia nhóm (được thêm vào hoặc join qua link).

**Data:** `TGroupEventBase`

```json
{
    "type": "join",
    "act": "join",
    "threadId": "722846840635990563",
    "isSelf": false,
    "data": {
        "groupId": "722846840635990563",
        "groupName": "Tên nhóm",
        "creatorId": "111111111",
        "sourceId": "21724129124969830",
        "updateMembers": [
            { "id": "21724129124969830", "dName": "Nguyễn Văn A", "avatar": "https://...", "type": 0, "avatar_25": "https://..." }
        ],
        "groupSetting": null,
        "time": "1700000000000"
    }
}
```

---

### `GroupEventType.LEAVE` ✅

Khi thành viên rời nhóm.

**Data:** `TGroupEventBase` — cấu trúc giống `JOIN`, `updateMembers` chứa thành viên vừa rời.

---

### `GroupEventType.REMOVE_MEMBER` ✅

Khi admin xóa thành viên khỏi nhóm.

**Data:** `TGroupEventBase` — `creatorId` là admin thực hiện, `updateMembers` chứa thành viên bị xóa.

---

### `GroupEventType.BLOCK_MEMBER` ⬜

Khi admin chặn thành viên trong nhóm.

**Data:** `TGroupEventBase`

---

### `GroupEventType.UPDATE` ✅

Khi thông tin nhóm được cập nhật (tên nhóm, mô tả, ...).

**Data:** `TGroupEventBase`

```json
{
    "type": "update",
    "act": "update",
    "threadId": "722846840635990563",
    "isSelf": true,
    "data": {
        "groupId": "722846840635990563",
        "groupName": "Tên nhóm mới",
        "creatorId": "21724129124969830",
        "sourceId": "21724129124969830",
        "updateMembers": [],
        "time": "1700000000000"
    }
}
```

---

### `GroupEventType.UPDATE_SETTING` ✅

Khi cài đặt nhóm thay đổi (quyền gửi tin, phê duyệt thành viên, ...).

**Data:** `TGroupEventBase` — `groupSetting` chứa giá trị mới.

```json
{
    "type": "update_setting",
    "act": "update_setting",
    "threadId": "722846840635990563",
    "isSelf": true,
    "data": {
        "groupId": "722846840635990563",
        "sourceId": "21724129124969830",
        "groupSetting": {
            "blockName": 0,
            "signAdminMsg": 1,
            "addMember": 0,
            "setTopic": 0,
            "joinAppr": 1,
            "lockSendMsg": 0
        },
        "time": "1700000000000"
    }
}
```

---

### `GroupEventType.UPDATE_AVATAR` ✅

Khi avatar nhóm được thay đổi.

**Data:** `TGroupEventBase` — `avt` / `fullAvt` chứa URL avatar mới.

---

### `GroupEventType.NEW_LINK` ✅

Khi tạo link mời mới cho nhóm.

**Data:** `TGroupEventBase` — `info.group_link` chứa link mới, `info.link_expired_time` chứa thời gian hết hạn.

```json
{
    "type": "new_link",
    "act": "new_link",
    "threadId": "722846840635990563",
    "isSelf": true,
    "data": {
        "groupId": "722846840635990563",
        "sourceId": "21724129124969830",
        "info": {
            "group_link": "https://zalo.me/g/xxxxxx",
            "link_expired_time": 1700086400
        },
        "time": "1700000000000"
    }
}
```

---

### `GroupEventType.ADD_ADMIN` ✅

Khi thành viên được thêm làm phó nhóm / admin.

**Data:** `TGroupEventBase` — `updateMembers` chứa thành viên được thêm quyền.

---

### `GroupEventType.REMOVE_ADMIN` ✅

Khi quyền phó nhóm / admin bị thu hồi.

**Data:** `TGroupEventBase` — `updateMembers` chứa thành viên bị thu hồi quyền.

---

### `GroupEventType.NEW_PIN_TOPIC` ✅

Khi ghim một topic mới trong nhóm.

**Data:** `TGroupEventPinTopic`

```json
{
    "type": "new_pin_topic",
    "act": "new_pin_topic",
    "threadId": "722846840635990563",
    "isSelf": true,
    "data": {
        "oldBoardVersion": 0,
        "boardVersion": 1,
        "actorId": "21724129124969830",
        "groupId": "722846840635990563",
        "topic": {
            "topicId": "TOPIC_ID",
            "topicType": 1
        }
    }
}
```

---

### `GroupEventType.UPDATE_PIN_TOPIC` ✅

Khi cập nhật topic đã ghim.

**Data:** `TGroupEventPinTopic` — cấu trúc giống `NEW_PIN_TOPIC`.

---

### `GroupEventType.UNPIN_TOPIC` ✅

Khi bỏ ghim một topic.

**Data:** `TGroupEventPinTopic`

---

### `GroupEventType.REORDER_PIN_TOPIC` ⬜

Khi sắp xếp lại thứ tự các topic đã ghim.

**Data:** `TGroupEventReorderPinTopic`

```json
{
    "type": "reorder_pin_topic",
    "act": "reorder_pin_topic",
    "threadId": "722846840635990563",
    "isSelf": true,
    "data": {
        "oldBoardVersion": 1,
        "boardVersion": 2,
        "actorId": "21724129124969830",
        "groupId": "722846840635990563",
        "topics": [
            { "topicId": "TOPIC_A", "topicType": 1 },
            { "topicId": "TOPIC_B", "topicType": 1 }
        ],
        "topic": null
    }
}
```

---

### `GroupEventType.UPDATE_TOPIC` ⬜

Khi nội dung topic được chỉnh sửa.

**Data:** `TGroupEventBase`

---

### `GroupEventType.REMOVE_TOPIC` ⬜

Khi topic bị xóa.

**Data:** `TGroupEventBase`

---

### `GroupEventType.UPDATE_BOARD` ⬜

Khi board trong nhóm được cập nhật.

**Data:** `TGroupEventBoard`

```json
{
    "type": "update_board",
    "act": "update_board",
    "threadId": "722846840635990563",
    "isSelf": false,
    "data": {
        "groupId": "722846840635990563",
        "groupName": "Tên nhóm",
        "sourceId": "21724129124969830",
        "creatorId": "21724129124969830",
        "groupTopic": { ... }
    }
}
```

---

### `GroupEventType.REMOVE_BOARD` ⬜

Khi board trong nhóm bị xóa.

**Data:** `TGroupEventBoard`

---

### `GroupEventType.ACCEPT_REMIND` ⬜

Khi thành viên chấp nhận nhắc nhở.

**Data:** `TGroupEventRemindRespond`

```json
{
    "type": "accept_remind",
    "act": "accept_remind",
    "threadId": "722846840635990563",
    "isSelf": false,
    "data": {
        "topicId": "TOPIC_ID",
        "updateMembers": ["21724129124969830"],
        "groupId": "722846840635990563",
        "time": "1700000000000"
    }
}
```

---

### `GroupEventType.REJECT_REMIND` ⬜

Khi thành viên từ chối nhắc nhở.

**Data:** `TGroupEventRemindRespond` — cấu trúc giống `ACCEPT_REMIND`.

---

### `GroupEventType.REMIND_TOPIC` ⬜

Khi một nhắc nhở mới được tạo trong nhóm.

**Data:** `TGroupEventRemindTopic`

```json
{
    "type": "remind_topic",
    "act": "remind_topic",
    "threadId": "722846840635990563",
    "isSelf": false,
    "data": {
        "msg": "Họp lúc 9h sáng",
        "creatorId": "21724129124969830",
        "editorId": "21724129124969830",
        "color": "#ff0000",
        "emoji": "📅",
        "group_id": "722846840635990563",
        "startTime": 1700050000,
        "duration": 0,
        "repeat": 0,
        "remindType": 1,
        "type": 1,
        "createTime": 1700000000,
        "editTime": 1700000000
    }
}
```

---

### `GroupEventType.UNKNOWN` ⬜

Khi nhận được event nhóm chưa được xử lý.

**Data:** `TGroupEventBase`

---

## 👤 Sự kiện bạn bè (Friend Events)

Tất cả friend events đều có chung cấu trúc wrapper:

```ts
{
    type: FriendEventType,
    threadId: string,   // userId liên quan
    isSelf: boolean,
    data: ...           // tùy type
}
```

Lắng nghe:
```js
import { FriendEventType } from "zca-js";

listener.on("friend_event", (event) => {
    switch (event.type) {
        case FriendEventType.REQUEST:
            console.log("New friend request from:", event.data.fromUid);
            break;
        case FriendEventType.ADD:
            console.log("New friend:", event.threadId);
            break;
    }
});
```

---

### `FriendEventType.REQUEST` ✅

Khi nhận được lời mời kết bạn mới.

> **Note:** Zalo gửi cả `req` và `req_v2` — thư viện bỏ qua `req`, chỉ xử lý `req_v2`.

**Data:** `TFriendEventRequest`

```json
{
    "type": 2,
    "threadId": "21724129124969830",
    "isSelf": false,
    "data": {
        "toUid": "21724129124969830",
        "fromUid": "99999999999",
        "src": 1,
        "message": "Xin chào! Mình muốn kết bạn."
    }
}
```

---

### `FriendEventType.ADD` ✅

Khi lời mời kết bạn được chấp nhận (thêm bạn thành công).

**Data:** `TFriendEventBase` (`string` — userId của người vừa kết bạn)

```json
{
    "type": 0,
    "threadId": "21724129124969830",
    "isSelf": false,
    "data": "21724129124969830"
}
```

---

### `FriendEventType.REMOVE` ✅

Khi bị xóa khỏi danh sách bạn bè.

**Data:** `TFriendEventBase` (`string` — userId của người vừa xóa)

---

### `FriendEventType.UNDO_REQUEST` ✅

Khi đối phương thu hồi lời mời kết bạn đã gửi.

**Data:** `TFriendEventRejectUndo`

```json
{
    "type": 4,
    "threadId": "21724129124969830",
    "isSelf": false,
    "data": {
        "toUid": "21724129124969830",
        "fromUid": "99999999999"
    }
}
```

---

### `FriendEventType.REJECT_REQUEST` ✅

Khi lời mời kết bạn bị từ chối.

**Data:** `TFriendEventRejectUndo` — cấu trúc giống `UNDO_REQUEST`.

---

### `FriendEventType.SEEN_FRIEND_REQUEST` ✅

Khi danh sách lời mời kết bạn được xem (tự kích hoạt trên chính mình).

**Data:** `TFriendEventSeenRequest` (`string[]` — danh sách userId đã xem)

```json
{
    "type": 5,
    "threadId": "21724129124969830",
    "isSelf": true,
    "data": ["99999999999", "88888888888"]
}
```

---

### `FriendEventType.BLOCK` ✅

Khi chặn một người dùng.

**Data:** `TFriendEventBase` (`string` — userId bị chặn)

---

### `FriendEventType.UNBLOCK` ✅

Khi bỏ chặn một người dùng.

**Data:** `TFriendEventBase` (`string` — userId được bỏ chặn)

---

### `FriendEventType.BLOCK_CALL` ✅

Khi chặn cuộc gọi từ một người dùng.

**Data:** `TFriendEventBase` (`string` — userId)

---

### `FriendEventType.UNBLOCK_CALL` ✅

Khi bỏ chặn cuộc gọi.

**Data:** `TFriendEventBase` (`string` — userId)

---

### `FriendEventType.PIN_CREATE` ✅

Khi tạo pin mới trong cuộc trò chuyện cá nhân.

**Data:** `TFriendEventPinCreate`

```json
{
    "type": 11,
    "threadId": "21724129124969830",
    "isSelf": true,
    "data": {
        "actorId": "21724129124969830",
        "conversationId": "21724129124969830",
        "oldVersion": 0,
        "version": 1,
        "topic": {
            "id": "TOPIC_ID",
            "type": 1,
            "color": 0,
            "emoji": "📌",
            "creatorId": "21724129124969830",
            "createTime": 1700000000,
            "editorId": "21724129124969830",
            "editTime": 1700000000,
            "startTime": 0,
            "duration": 0,
            "repeat": 0,
            "action": 1,
            "params": {
                "senderUid": "21724129124969830",
                "senderName": "Tên hiển thị",
                "client_msg_id": "...",
                "global_msg_id": "...",
                "msg_type": 1,
                "title": "Nội dung tin nhắn được ghim"
            }
        }
    }
}
```

---

### `FriendEventType.PIN_UNPIN` ✅

Khi bỏ ghim trong cuộc trò chuyện cá nhân.

**Data:** `TFriendEventPinUnpin`

```json
{
    "type": 10,
    "threadId": "21724129124969830",
    "isSelf": true,
    "data": {
        "actorId": "21724129124969830",
        "conversationId": "21724129124969830",
        "oldVersion": 1,
        "version": 2,
        "topic": {
            "topicId": "TOPIC_ID",
            "topicType": 1
        }
    }
}
```

---

### `FriendEventType.UNKNOWN` ⬜

Khi nhận được event bạn bè chưa được xử lý.

**Data:** `string` (JSON raw)
