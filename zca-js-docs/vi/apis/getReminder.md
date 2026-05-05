# getReminder [â](#getreminder)

## api.getReminder(reminderId) [â](#api-getreminder-reminderid)

### Parameters [â](#parameters)

* reminderId `string`

### Return [â](#return)

`Promise<GetReminderResponse>`

### Types [â](#types)

ts

```javascript
export type GetReminderResponse = ReminderGroup;
```

### Examples [â](#examples)

ts

```javascript
api.getReminder("reminderId1")
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ReminderGroup](./../models/Reminder.html)