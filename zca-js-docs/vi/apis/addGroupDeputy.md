# addGroupDeputy [â](#addgroupdeputy)

## api.addGroupDeputy(memberId, groupId) [â](#api-addgroupdeputy-memberid-groupid)

### Parameters [â](#parameters)

* memberId `string` | `string[]`
* groupId `string`

### Return [â](#return)

`Promise<AddGroupDeputyResponse>`

### Types [â](#types)

ts

```javascript
export type AddGroupDeputyResponse = "";
```

### Examples [â](#examples)

ts

```javascript
const memberId = "0000000000000000001";
const groupId = "0000000000000000000";

await api.addGroupDeputy(memberId, groupId);
```