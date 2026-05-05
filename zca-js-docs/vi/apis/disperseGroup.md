# disperseGroup [â](#dispersegroup)

## api.disperseGroup(groupId) [â](#api-dispersegroup-groupid)

### Parameters [â](#parameters)

* groupId `string`

### Return [â](#return)

`Promise<DisperseGroupResponse>`

### Types [â](#types)

ts

```javascript
export type DisperseGroupResponse = "";
```

### Examples [â](#examples)

ts

```javascript
const groupId = "0000000000000000000";

api.disperseGroup(groupId)
    .then(console.log)
    .catch(console.error);
```