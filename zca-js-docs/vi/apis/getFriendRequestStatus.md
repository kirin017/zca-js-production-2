# getFriendRequestStatus [â](#getfriendrequeststatus)

## api.getFriendRequestStatus(friendId) [â](#api-getfriendrequeststatus-friendid)

### Parameters [â](#parameters)

* friendId `string`

### Return [â](#return)

`Promise<GetFriendRequestStatusResponse>`

### Types [â](#types)

ts

```javascript
export type GetFriendRequestStatusResponse = {
    addFriendPrivacy: number;
    isSeenFriendReq: boolean;
    is_friend: number;
    is_requested: number;
    is_requesting: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.getFriendRequestStatus("000000000000000")
    .then(console.log)
    .catch(console.error);
```