# removeGroupDeputy [â](#removegroupdeputy)

## api.removeGroupDeputy(memberId, groupId) [â](#api-removegroupdeputy-memberid-groupid)

### Parameters [â](#parameters)

* memberId `string` | `string[]`
* groupId `string`

### Return [â](#return)

`Promise<RemoveGroupDeputyResponse>`

### Examples [â](#examples)

ts

```javascript
const groupId = "0000000000000000000";
const memberId = "0000000000000000001";

api.removeGroupDeputy(memberId, groupId)
    .then(console.log)
    .catch(console.error);
```