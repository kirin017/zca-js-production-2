# getQuickMessageList [â](#getquickmessagelist)

## api.getQuickMessageList() [â](#api-getquickmessagelist)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetQuickMessageListResponse>`

### Types [â](#types)

ts

```javascript
export type GetQuickMessageListResponse = {
    cursor: number;
    version: number;
    items: QuickMessage[];
};
```

### Examples [â](#examples)

ts

```javascript
api.getQuickMessageList()
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [QuickMessage](./../models/QuickMessage.html)