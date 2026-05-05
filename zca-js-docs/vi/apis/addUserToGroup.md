# addUserToGroup [â](#addusertogroup)

## api.addUserToGroup(memberId, groupId) [â](#api-addusertogroup-memberid-groupid)

### Parameters [â](#parameters)

* memberId `string` | `string[]`
* groupId `string`

### Return [â](#return)

`Promise<AddUserToGroupResponse>`

### Types [â](#types)

ts

```javascript
export type AddUserToGroupResponse = {
    errorMembers: string[];
    error_data: Record<string, string[]>;
};
```

### Examples [â](#examples)

ThÃªm ngÆ°á»i dÃ¹ng vÃ o nhÃ³m

ts

```javascript
const groupId = "0000000000000000000";

// thÃªm 1 thÃ nh viÃªn
const memberId = "0000000000000000001";
api
    .addUserToGroup(memberId, groupId)
    .then(console.log).catch(console.error);
    
// thÃªm nhiá»u thÃ nh viÃªn
const memberIds = [
    "0000000000000000001",
    "0000000000000000002"
];
api
    .addUserToGroup(memberIds, groupId)
    .then(console.log).catch(console.error);
```