# setHiddenConversations [â](#sethiddenconversations)

## api.setHiddenConversations(hidden, threadId[, type]) [â](#api-sethiddenconversations-hidden-threadid-type)

### Parameters [â](#parameters)

* hidden `boolean`
* threadId `string` | `string[]`
* type `ThreadType?`
  + máº·c Äá»nh lÃ  `ThreadType.User`

### Return [â](#return)

`Promise<SetHiddenConversationsResponse>`

### Types [â](#types)

ts

```javascript
export type SetHiddenConversationsResponse = "";
```

### Examples [â](#examples)

ts

```javascript
import { ThreadType } from "zca-js";

const threadIds = ["000000000000000000", "000000000000000001"];

api.setHiddenConversations(true, threadIds, ThreadType.Group)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)