# sendFriendRequest [â](#sendfriendrequest)

## api.sendFriendRequest(msg, userId) [â](#api-sendfriendrequest-msg-userid)

### Parameters [â](#parameters)

* msg `string`
* userId `string`

### Return [â](#return)

`Promise<SendFriendRequestResponse>`

### Types [â](#types)

ts

```javascript
export type SendFriendRequestResponse = "";
```

### Examples [â](#examples)

Gá»­i lá»i má»i káº¿t báº¡n vá»i id ngÆ°á»i dÃ¹ng

ts

```javascript
const userId = "000000000000000001";
const msg = "Xin chÃ o, hÃ£y káº¿t báº¡n vá»i tÃ´i!";

api.sendFriendRequest(msg, userId)
    .then(console.log)
    .catch(console.error);
```

Gá»­i lá»i má»i káº¿t báº¡n vá»i sá» Äiá»n thoáº¡i

ts

```javascript
const phoneNumber = "0999999999";
const userInfo = await api.findUser(phoneNumber);

const userId = userInfo.uid;
const msg = "Xin chÃ o, hÃ£y káº¿t báº¡n vá»i tÃ´i!";

api.sendFriendRequest(msg, userId)
    .then(console.log)
    .catch(console.error);
```

## Related [â](#related)

* [findUser](./findUser.html)