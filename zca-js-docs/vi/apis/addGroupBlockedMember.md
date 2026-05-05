# addGroupBlockedMember [â](#addgroupblockedmember)

## api.addGroupBlockedMember(memberId, groupId) [â](#api-addgroupblockedmember-memberid-groupid)

### Parameters [â](#parameters)

* memberId `string` | `string[]`
* groupId `string`

### Return [â](#return)

`Promise<AddGroupBlockedMemberResponse>`

### Types [â](#types)

ts

```javascript
export type AddGroupBlockedMemberResponse = "";
```

### Examples [â](#examples)

ts

```javascript
const memberId = "0000000000000000001";
const groupId = "0000000000000000000";

await api.addGroupBlockedMember(memberId, groupId);
```