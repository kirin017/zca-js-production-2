# getListReminder [â](#getlistreminder)

## api.getListReminder(options, threadId[, type]) [â](#api-getlistreminder-options-threadid-type)

### Parameters [â](#parameters)

* options `ListReminderOptions`
* threadId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<GetListReminderResponse>`

### Types [â](#types)

ts

```javascript
export type ListReminderOptions = {
    /**
     * Máº·c Äá»nh 1
     */
    page?: number;
    /**
     * Máº·c Äá»nh 20
     */
    count?: number;
};

export type ReminderListUser = ReminderUser;
export type ReminderListGroup = ReminderGroup & {
    groupId: string;
    eventType: number;
    responseMem: {
        rejectMember: number;
        myResp: number;
        acceptMember: number;
    };
    repeatInfo: {
        list_ts: unknown[];
    };
    repeatData: unknown[];
};

export type GetListReminderResponse = (ReminderListUser & ReminderListGroup)[];
```

### Examples [â](#examples)

ts

```javascript
import { ThreadType } from "zca-js";

const groupId = "0000000000000000";
api.getListReminder({}, groupId, ThreadType.Group)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)
* [ReminderGroup, ReminderUser](./../models/Reminder.html)