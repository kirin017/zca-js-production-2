# getReminderResponses [â](#getreminderresponses)

## api.getReminderResponses(reminderId) [â](#api-getreminderresponses-reminderid)

### Parameters [â](#parameters)

* reminderId `string`

### Return [â](#return)

`Promise<GetReminderResponsesResponse>`

### Types [â](#types)

ts

```javascript
export type GetReminderResponsesResponse = {
    rejectMember: string[];
    acceptMember: string[];
};
```

### Examples [â](#examples)

ts

```javascript
api.getReminderResponses("reminderId1")
    .then(console.log)
    .catch(console.error);
```