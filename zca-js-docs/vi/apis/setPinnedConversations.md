# setPinnedConversations [â](#setpinnedconversations)

## api.setPinnedConversations(pinned, threadId[, type]) [â](#api-setpinnedconversations-pinned-threadid-type)

### Parameters [â](#parameters)

* pinned `boolean`
* threadId `string` | `string[]`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<PinConversationsResponse>`

### Examples [â](#examples)

Ghim cuá»c há»i thoáº¡i nhÃ³m

ts

```javascript
import { ThreadType } from "zca-js";

const threadId = "0000000000000000000";

api.pinConversations(true, threadId, ThreadType.Group)
    .then(console.log)
    .catch(console.error);
```

Bá» ghim cuá»c há»i thoáº¡i nhÃ³m

ts

```javascript
import { ThreadType } from "zca-js";

const threadId = "0000000000000000000";

api.pinConversations(false, threadId, ThreadType.Group)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)