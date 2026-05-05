# forwardMessage [â](#forwardmessage)

## api.forwardMessage(payload, threadIds[, type]) [â](#api-forwardmessage-payload-threadids-type)

### Parameters [â](#parameters)

* payload `ForwardMessagePayload`
* threadIds `string[]`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<ForwardMessageResponse>`

### Types [â](#types)

ts

```javascript
export type ForwardMessagePayload = {
    message: string;
    ttl?: number;
    reference?: {
        id: string;
        ts: number;
        logSrcType: number;
        fwLvl: number;
    };
};

export type ForwardMessageSuccess = {
    clientId: string;
    msgId: string;
};

export type ForwardMessageFail = {
    clientId: string;
    error_code: string;
};

export type ForwardMessageResponse = {
    success: ForwardMessageSuccess[];
    fail: ForwardMessageFail[];
};
```

### Examples [â](#examples)

Chuyá»n tiáº¿p tin nháº¯n cho 3 ngÆ°á»i dÃ¹ng

ts

```javascript
api
    .forwardMessage(
        {
            message: "tin nháº¯n chuyá»n tiáº¿p"
        },
        [
            "0000000000000000001",
            "0000000000000000002"
            "0000000000000000003"
        ]
    )
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)