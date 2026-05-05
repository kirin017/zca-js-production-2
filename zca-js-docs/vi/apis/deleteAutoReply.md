# deleteAutoReply [â](#deleteautoreply)

## api.deleteAutoReply(id) [â](#api-deleteautoreply-id)

### Parameters [â](#parameters)

* id `number`

### Return [â](#return)

`Promise<DeleteAutoReplyResponse>`

### Types [â](#types)

ts

```javascript
export type DeleteAutoReplyResponse = {
    item: number;
    version: number;
};
```

### Examples [â](#examples)

ts

```javascript
api
    .deleteAutoReply(1)
    .then(console.log).catch(console.error);
```