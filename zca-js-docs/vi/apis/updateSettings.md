# updateSettings [â](#updatesettings)

## api.updateSettings(type, value) [â](#api-updatesettings-type-value)

### Parameters [â](#parameters)

* type `UpdateSettingsType`
* value `number`

#### Value [â](#value)

* ViewBirthday
  + 0 - áº©n
  + 1 - hiá»n ngÃ y/thÃ¡ng/nÄm
  + 2 - hiá»n ngÃ y/thÃ¡ng
* ShowOnlineStatus
  + 0 - áº©n
  + 1 - hiá»n
* DisplaySeenStatus
  + 0 - áº©n
  + 1 - hiá»n
* ReceiveMessage
  + 1 - má»i ngÆ°á»i
  + 2 - chá» tá»« báº¡n bÃ¨
* AcceptCall
  + 2 - chá» tá»« báº¡n bÃ¨
  + 3 - má»i ngÆ°á»i
  + 4 - báº¡n bÃ¨ vÃ  ngÆ°á»i láº¡ tá»«ng liÃªn há»
* AddFriendViaPhone
  + 0 - táº¯t
  + 1 - báº­t
* AddFriendViaQR
  + 0 - táº¯t
  + 1 - báº­t
* AddFriendViaGroup
  + 0 - táº¯t
  + 1 - báº­t
* AddFriendViaContact
  + 0 - táº¯t
  + 1 - báº­t
* DisplayOnRecommendFriend
  + 0 - táº¯t
  + 1 - báº­t
* ArchivedChat
  + 0 - táº¯t
  + 1 - báº­t
* QuickMessage
  + 0 - táº¯t
  + 1 - báº­t

### Return [â](#return)

`Promise<UpdateSettingsResponse>`

### Types [â](#types)

ts

```javascript
export type UpdateSettingsResponse = "";

export enum UpdateSettingsType {
    ViewBirthday = "view_birthday",
    ShowOnlineStatus = "show_online_status",
    DisplaySeenStatus = "display_seen_status",
    ReceiveMessage = "receive_message",
    AcceptCall = "accept_stranger_call",
    AddFriendViaPhone = "add_friend_via_phone",
    AddFriendViaQR = "add_friend_via_qr",
    AddFriendViaGroup = "add_friend_via_group",
    AddFriendViaContact = "add_friend_via_contact",
    DisplayOnRecommendFriend = "display_on_recommend_friend",
    ArchivedChat = "archivedChatStatus",
    QuickMessage = "quickMessageStatus",
};
```

### Examples [â](#examples)

ts

```javascript
import { UpdateSettingsType } from "zca-js";

api
    .updateSettings(UpdateSettingsType.AcceptCall, 2)
    .then(console.log)
    .catch(console.error);
```