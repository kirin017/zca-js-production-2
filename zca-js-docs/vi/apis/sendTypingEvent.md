# sendTypingEvent [â](#sendtypingevent)

## api.sendTypingEvent(threadId, type, destType) [â](#api-sendtypingevent-threadid-type-desttype)

### Parameters [â](#parameters)

* threadId `string`
* type `ThreadType`
  + máº·c Äá»nh `ThreadType.User?`
* destType `DestType?`
  + Chá» yÃªu cáº§u khi `type` lÃ  `ThreadType.User`

### Return [â](#return)

`Promise<SendTypingEventResponse>`

### Types [â](#types)

ts

```javascript
export type SendTypingEventResponse = {
    status: number;
};
```

### Examples [â](#examples)

ts

```javascript
import { ThreadType, DestType } from "zca-js";

api.sendTypingEvent(threadId, ThreadType.User, DestType.User)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType, DestType](./../models/Enum.html)