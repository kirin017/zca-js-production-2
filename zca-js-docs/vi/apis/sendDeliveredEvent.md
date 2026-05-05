# sendDeliveredEvent [â](#senddeliveredevent)

## api.sendDeliveredEvent(isSeen, messages[, type]) [â](#api-senddeliveredevent-isseen-messages-type)

### Parameters [â](#parameters)

* isSeen `boolean`
* messages `SendDeliveredEventMessageParam[]`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<SendDeliveredEventResponse>`

### Types [â](#types)

ts

```javascript
export type SendDeliveredEventResponse = "" | { status: number };

export type SendDeliveredEventMessageParam = {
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
import { ThreadType } from "zca-js";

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

api.sendDeliveredEvent(false, messages, ThreadType.Group)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)