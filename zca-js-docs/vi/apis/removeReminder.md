# removeReminder [â](#removereminder)

## api.removeReminder(reminderId, threadId[, type]) [â](#api-removereminder-reminderid-threadid-type)

### Parameters [â](#parameters)

* reminderId `string`
* threadId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<RemoveReminderResponse>`

### Types [â](#types)

ts

```javascript
export type RemoveReminderResponse = "" | number;
```

### Examples [â](#examples)

ts

```javascript
import { ThreadType } from "zca-js";

const reminderId = "reminderId1";
const groupId = "0000000000000000000";

api.removeReminder(reminderId, groupId, ThreadType.Group)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)