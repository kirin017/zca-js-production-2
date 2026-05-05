# unblockUser [â](#unblockuser)

## api.unblockUser(userId) [â](#api-unblockuser-userid)

### Parameters [â](#parameters)

* userId `string`

### Return [â](#return)

`Promise<UnBlockUserResponse>`

### Types [â](#types)

ts

```javascript
export type UnBlockUserResponse = "";
```

### Examples [â](#examples)

ts

```javascript
const userId = "0000000000000001"

api.unblockUser(userId)
    .then(console.log)
    .catch(console.error);
```