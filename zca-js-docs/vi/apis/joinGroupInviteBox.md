# joinGroupInviteBox [â](#joingroupinvitebox)

## api.joinGroupInviteBox(groupId) [â](#api-joingroupinvitebox-groupid)

### Parameters [â](#parameters)

* groupId `string`

### Return [â](#return)

`Promise<JoinGroupInviteBoxResponse>`

### Types [â](#types)

ts

```javascript
export type JoinGroupInviteBoxResponse = "";
```

### Examples [â](#examples)

ts

```javascript
const groupId = "0000000000000000002";
api.joinGroupInviteBox(groupId)
    .then(console.log)
    .catch(console.error);
```