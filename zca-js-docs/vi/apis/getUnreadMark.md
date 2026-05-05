# getUnreadMark [â](#getunreadmark)

## api.getUnreadMark() [â](#api-getunreadmark)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetUnreadMarkResponse>`

### Types [â](#types)

ts

```javascript
export type UnreadMark = {
    id: number;
    cliMsgId: number;
    fromUid: number;
    ts: number;
};

export type GetUnreadMarkResponse = {
    data: {
        convsGroup: UnreadMark[];
        convsUser: UnreadMark[];
    };
    status: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.getUnreadMark()
    .then(console.log)
    .catch(console.error);
```