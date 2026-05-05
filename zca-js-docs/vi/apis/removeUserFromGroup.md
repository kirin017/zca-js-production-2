# removeUserFromGroup [â](#removeuserfromgroup)

## api.removeUserFromGroup(memberId, groupId) [â](#api-removeuserfromgroup-memberid-groupid)

### Parameters [â](#parameters)

* memberId `string` | `string[]`
* groupId `string`

### Return [â](#return)

`Promise<RemoveUserFromGroupResponse>`

### Types [â](#types)

ts

```javascript
export type RemoveUserFromGroupResponse = {
    errorMembers: string[];
};
```

### Examples [â](#examples)

XÃ³a thÃ nh viÃªn khá»i nhÃ³m

ts

```javascript
const groupId = "0000000000000000000";

// xÃ³a 1 thÃ nh viÃªn
const memberId = "0000000000000000001";
api
    .removeUserFromGroup(memberId, groupId)
    .then(console.log).catch(console.error);
    
// xÃ³a nhiá»u thÃ nh viÃªn
const memberIds = ["0000000000000000001", "0000000000000000002"];
api
    .removeUserFromGroup(memberIds, groupId)
    .then(console.log).catch(console.error);
```