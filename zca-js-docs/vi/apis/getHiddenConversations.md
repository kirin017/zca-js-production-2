# getHiddenConversations [â](#gethiddenconversations)

## api.getHiddenConversations() [â](#api-gethiddenconversations)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetHiddenConversPinResponse>`

### Types [â](#types)

ts

```javascript
export type GetHiddenConversationsResponse = {
    pin: string;
    threads: {
        /**
         * 1: true, 0: false
         */
        is_group: number;
        thread_id: string;
    }[];
};
```

### Examples [â](#examples)

ts

```javascript
api.getHiddenConversations()
    .then(console.log)
    .catch(console.error);
```