# getFriendBoardList [â](#getfriendboardlist)

## api.getFriendBoardList(conversationId) [â](#api-getfriendboardlist-conversationid)

### Parameters [â](#parameters)

* conversationId `string`

### Return [â](#return)

`Promise<GetFriendBoardListResponse>`

### Types [â](#types)

ts

```javascript
export type GetFriendBoardListResponse = {
    data: string[];
    version: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.getFriendBoardList("000000000000000")
    .then(console.log)
    .catch(console.error);
```