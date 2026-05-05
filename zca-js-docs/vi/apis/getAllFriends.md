# getAllFriends [â](#getallfriends)

## api.getAllFriends() [â](#api-getallfriends)

### Parameters [â](#parameters)

* count `number?`
  + máº·c Äá»nh 20000
* page `number?`
  + máº·c Äá»nh 1

### Return [â](#return)

`Promise<GetAllFriendsResponse>`

### Types [â](#types)

ts

```javascript
export type GetAllFriendsResponse = User[];
```

### Examples [â](#examples)

ts

```javascript
api.getAllFriends()
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [User](./../models/User.html)