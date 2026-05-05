# leaveGroup [â](#leavegroup)

## api.leaveGroup(groupId[, silent]) [â](#api-leavegroup-groupid-silent)

### Parameters [â](#parameters)

* groupId `string`
* silent `boolean?`
  + máº·c Äá»nh `false`

### Return [â](#return)

`Promise<LeaveGroupResponse>`

### Types [â](#types)

ts

```javascript
export type LeaveGroupResponse = {
    memberError: unknown[];
};
```

### Examples [â](#examples)

ts

```javascript
api.leaveGroup("00000000000000000")
    .then(console.log)
    .catch(console.error);
```