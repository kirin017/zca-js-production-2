# removeQuickMessage [â](#removequickmessage)

## api.removeQuickMessage(itemIds) [â](#api-removequickmessage-itemids)

### Parameters [â](#parameters)

* itemIds `string | string[]`
  + id cá»§a tin nháº¯n nhanh

### Return [â](#return)

`Promise<RemoveQuickMessageResponse>`

### Types [â](#types)

ts

```javascript
export type RemoveQuickMessageResponse = {
    itemIds: number[];
    version: number;
};
```

### Examples [â](#examples)

ts

```javascript
const itemIds = [1,2,3,4];

api.removeQuickMessage(itemIds)
    .then(console.log)
    .catch(console.error);
```