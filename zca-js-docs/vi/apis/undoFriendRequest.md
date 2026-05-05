# undoFriendRequest [â](#undofriendrequest)

## api.undoFriendRequest(friendId) [â](#api-undofriendrequest-friendid)

### Parameters [â](#parameters)

* friendId `string`

### Return [â](#return)

`Promise<UndoFriendRequestResponse>`

### Types [â](#types)

ts

```javascript
export type UndoFriendRequestResponse = "";
```

### Examples [â](#examples)

ts

```javascript
api.undoFriendRequest("000000000000000000")
    .then(console.log).catch(console.error);
```