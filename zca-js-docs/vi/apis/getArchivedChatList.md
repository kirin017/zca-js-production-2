# getArchivedChatList [â](#getarchivedchatlist)

## api.getArchivedChatList() [â](#api-getarchivedchatlist)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetArchivedChatListResponse>`

### Types [â](#types)

ts

```javascript
export type GetArchivedChatListResponse = {
    items: unknown[];
    version: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.getArchivedChatList()
    .then(console.log)
    .catch(console.error);
```