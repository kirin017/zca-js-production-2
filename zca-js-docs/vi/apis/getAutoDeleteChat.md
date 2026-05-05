# getAutoDeleteChat [â](#getautodeletechat)

## api.getAutoDeleteChat() [â](#api-getautodeletechat)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetAutoDeleteChatResponse>`

### Types [â](#types)

ts

```javascript
export type GetAutoDeleteChatResponse = {
    convers: {
        destId: string;
        isGroup: boolean;
        ttl: number;
        createdAt: number;
    }[];
};
```

### Examples [â](#examples)

ts

```javascript
api.getAutoDeleteChat()
    .then(console.log)
    .catch(console.error);
```