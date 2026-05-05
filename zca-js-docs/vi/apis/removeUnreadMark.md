# removeUnreadMark [â](#removeunreadmark)

## api.removeUnreadMark(threadId[, type]) [â](#api-removeunreadmark-threadid-type)

### Parameters [â](#parameters)

* threadId `string` | `string[]`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<RemoveUnreadMarkResponse>`

### Types [â](#types)

ts

```javascript
export type RemoveUnreadMarkResponse = {
    data: {
        updateId: number;
    };
    status: number;
};
```

### Examples [â](#examples)

ts

```javascript
import { ThreadType } from "zca-js";

const threadId = "0000000000000000";

api.removeUnreadMark(threadId, ThreadType.Group)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)