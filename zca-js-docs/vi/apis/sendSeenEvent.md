# sendSeenEvent [â](#sendseenevent)

## api.sendSeenEvent(messages, threadId[, type]) [â](#api-sendseenevent-messages-threadid-type)

### Parameters [â](#parameters)

* messages `SendSeenEventMessageParam[]`
* threadId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<SendSeenEventResponse>`

### Types [â](#types)

ts

```javascript
export type SendSeenEventResponse = {
    status: number;
};

export type SendSeenEventMessageParam = {
    msgId: string;
    cliMsgId: string;
    uidFrom: string;
    idTo: string;
    msgType: string;
    st: number;
    at: number;
    cmd: number;
    ts: string | number;
};
```

### Examples [â](#examples)

ts

```javascript
const messages = [
    {
        msgId: "";
        cliMsgId: "";
        uidFrom: "";
        idTo: "";
        msgType: "";
        st: 1;
        at: 1;
        cmd: 1;
        ts: "";
    }
]

const threadId = "000000000000000"

api.sendSeenEvent(messages, threadId, ThreadType.Group)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)