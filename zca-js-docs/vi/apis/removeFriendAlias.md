# removeFriendAlias [â](#removefriendalias)

## api.removeFriendAlias(friendId) [â](#api-removefriendalias-friendid)

### Parameters [â](#parameters)

* friendId `string`

### Return [â](#return)

`Promise<RemoveFriendAliasResponse>`

### Types [â](#types)

ts

```javascript
export type RemoveFriendAliasResponse = "";
```

### Examples [â](#examples)

ts

```javascript
const friendId = "000000000000000000"

api.removeFriendAlias(friendId)
    .then(console.log)
    .catch(console.error);
```