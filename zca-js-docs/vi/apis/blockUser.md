# blockUser [â](#blockuser)

## api.blockUser(userId) [â](#api-blockuser-userid)

### Parameters [â](#parameters)

* userId `string`

### Return [â](#return)

`Promise<BlockUserResponse>`

### Types [â](#types)

ts

```javascript
export type BlockUserResponse = "";
```

### Examples [â](#examples)

ts

```javascript
const userId = "0000000000000000001";
api
    .blockUser(userId)
    .then(console.log).catch(console.error);
```