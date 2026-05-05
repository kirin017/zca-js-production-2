# editReminder [â](#editreminder)

## api.editReminder(options, groupId) [â](#api-editreminder-options-groupid)

### Parameters [â](#parameters)

* options `EditReminderOptions`
* groupId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<EditReminderResponse>`

### Types [â](#types)

ts

```javascript
export type EditReminderOptions = {
    title: string;
    topicId: string;
    emoji?: string;
    startTime?: number;
    repeat?: ReminderRepeatMode;
};

export type EditReminderUser = ReminderUser;
export type EditReminderGroup = Omit<ReminderGroup, "responseMem">;

export type EditReminderResponse = EditReminderUser | EditReminderGroup;
```

### Examples [â](#examples)

ts

```javascript
import { ThreadType } from "zca-js";

const groupId = "0000000000000000000";
const topicId = "";
const newTitle = "TiÃªu Äá» má»i"

api
    .editReminder(
        {
            topicId: topicId,
            title: newTitle,
        },
        groupId,
        ThreadType.Group
    )
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ReminderRepeatMode & ReminderUser & ReminderGroup](./../models/Reminder.html)
* [ThreadType](./../models/Enum.html)