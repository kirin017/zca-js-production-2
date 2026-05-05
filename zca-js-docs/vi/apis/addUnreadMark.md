# addUnreadMark [â](#addunreadmark)

## api.addUnreadMark(threadId[, type]) [â](#api-addunreadmark-threadid-type)

### Parameters [â](#parameters)

* threadId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<AddUnreadMarkResponse>`

### Types [â](#types)

ts

```javascript
export type AddUnreadMarkResponse = {
    data: {
        updateId: number;
    };
    status: number;
};
```

### Examples [â](#examples)

ÄÃ¡nh dáº¥u chÆ°a Äá»c 1 nhÃ³m

ts

```javascript
import { ThreadType } from "zca-js";

api
    .addUnreadMark("000000000000000000", ThreadType.Group)
    .then(console.log).catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)