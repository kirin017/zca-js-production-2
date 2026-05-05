# getRelatedFriendGroup [â](#getrelatedfriendgroup)

## api.getRelatedFriendGroup(friendId) [â](#api-getrelatedfriendgroup-friendid)

### Parameters [â](#parameters)

* friendId `string` | `string[]`

### Return [â](#return)

`Promise<GetRelatedFriendGroupResponse>`

### Types [â](#types)

ts

```javascript
export type GetRelatedFriendGroupResponse = {
    groupRelateds: {
        [friendId: string]: string[]; // groupIds
    };
};
```

### Examples [â](#examples)

ts

```javascript
api.getRelatedFriendGroup("00000000000000000")
    .then(console.log)
    .catch(console.error);
```