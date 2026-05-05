# changeGroupOwner [â](#changegroupowner)

## api.changeGroupOwner(memberId, groupId) [â](#api-changegroupowner-memberid-groupid)

### Parameters [â](#parameters)

* memberId `string`
* groupId `string`

### Return [â](#return)

`Promise<ChangeGroupOwnerResponse>`

### Types [â](#types)

ts

```javascript
export type ChangeGroupOwnerResponse = {
    time: number;
};
```

### Examples [â](#examples)

Thay chá»§ nhÃ³m

ts

```javascript
const memberId = "0000000000000000001";
const groupId = "0000000000000000000";

api
    .changeGroupOwner(memberId, groupId)
    .then(console.log).catch(console.error);
```