# removeFriend [â](#removefriend)

## api.removeFriend(friendId) [â](#api-removefriend-friendid)

### Parameters [â](#parameters)

* friendId `string`

### Return [â](#return)

`Promise<RemoveFriendResponse>`

### Types [â](#types)

ts

```javascript
export type RemoveFriendResponse = "";
```

### Examples [â](#examples)

ts

```javascript
api.removeFriend("0000000000000000000")
    .then(console.log)
    .catch(console.error);
```