# getAutoReplyList [â](#getautoreplylist)

## api.getAutoReplyList() [â](#api-getautoreplylist)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetAutoReplyListResponse>`

### Types [â](#types)

ts

```javascript
export type GetAutoReplyListResponse = {
    item: AutoReplyItem[];
    version: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.getAutoReplyList()
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [AutoReplyItem](./../models/AutoReply.html)