# getPinConversations [â](#getpinconversations)

## api.getPinConversations() [â](#api-getpinconversations)

### Parameters [â](#parameters)

* groupId `string`

### Return [â](#return)

`Promise<GetPinConversationsResponse>`

### Types [â](#types)

ts

```javascript
export type GetPinConversationsResponse = {
    conversations: string[];
    version: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.getPinConversations()
    .then(console.log)
    .catch(console.error);
```