# createReminder [â](#createreminder)

## api.createReminder(options, threadId[, type]) [â](#api-createreminder-options-threadid-type)

### Parameters [â](#parameters)

* options `CreateReminderOptions`
* threadId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<CreateReminderResponse>`

### Types [â](#types)

ts

```javascript
export type CreateReminderOptions = {
    title: string;
    emoji?: string;
    startTime?: number;
    repeat?: ReminderRepeatMode;
};

export type CreateReminderUser = ReminderUser;
export type CreateReminderGroup = Omit<ReminderGroup, "responseMem">;

export type CreateReminderResponse = CreateReminderUser | CreateReminderGroup;
```

### Examples [â](#examples)

ts

```javascript
const startTime = new Date();
startTime.setHours(22, 0, 0, 0);

api
    .createReminder({
        title: "Äáº¿n háº¹n Äi Än tá»i.",
        startTime: startTime.getTime()
    })
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ReminderRepeatMode & ReminderUser & ReminderGroup](./../models/Reminder.html)
* [ThreadType](./../models/Enum.html)