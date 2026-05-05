# changeGroupName [â](#changegroupname)

## api.changeGroupName(name, groupId) [â](#api-changegroupname-name-groupid)

### Parameters [â](#parameters)

* name `string`
* groupId `string`

### Return [â](#return)

`Promise<ChangeGroupNameResponse>`

### Types [â](#types)

ts

```javascript
export type ChangeGroupNameResponse = {
    status: number;
};
```

### Examples [â](#examples)

Cáº­p nháº­t tÃªn nhÃ³m

ts

```javascript
api
    .changeGroupName("TÃªn Má»i", "0000000000000000000")
    .then(console.log).catch(console.error);
```