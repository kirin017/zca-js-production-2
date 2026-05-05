# removeGroupBlockedMember [â](#removegroupblockedmember)

## api.memberId(memberId, groupId) [â](#api-memberid-memberid-groupid)

### Parameters [â](#parameters)

* memberId `string` | `string[]`
* groupId `string`

### Return [â](#return)

`Promise<RemoveGroupBlockedMemberResponse>`

### Types [â](#types)

ts

```javascript
export type RemoveGroupBlockedMemberResponse = "";
```

### Examples [â](#examples)

ts

```javascript
const memberId = "000000000000000000";
const groupId = "000000000000000001";

api.removeGroupBlockedMember(memberId, groupId)
    .then(console.log)
    .catch(console.error);
```