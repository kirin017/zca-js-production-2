# sendLink [â](#sendlink)

## api.sendLink(options, threadId[, type]) [â](#api-sendlink-options-threadid-type)

### Parameters [â](#parameters)

* options `SendLinkOptions`
* threadId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<SendLinkResponse>`

### Types [â](#types)

ts

```javascript
export type SendLinkOptions = {
    msg?: string;
    link: string;
    ttl?: number;
};

export type SendLinkResponse = {
    msgId: string;
};
```

### Examples [â](#examples)

ts

```javascript
const options = {
    link: "https://example.com",
};

const threadId = "0000000000000000"

api.sendLink(
    options,
    threadId,
    ThreadType.Group
)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)