# enableGroupLink [â](#enablegrouplink)

## api.enableGroupLink(groupId) [â](#api-enablegrouplink-groupid)

### Parameters [â](#parameters)

* groupId `string`

### Return [â](#return)

`Promise<EnableGroupLinkResponse>`

### Types [â](#types)

ts

```javascript
export type EnableGroupLinkResponse = {
    link: string;
    expiration_date: number;
    enabled: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.enableGroupLink("000000000000000000")
    .then(console.log).catch(console.error);
```

### Related [â](#related)

* [ReminderRepeatMode & ReminderUser & ReminderGroup](./../models/Reminder.html)
* [ThreadType](./../models/Enum.html)