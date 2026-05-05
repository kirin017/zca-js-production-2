# changeFriendAlias [â](#changefriendalias)

## api.changeFriendAlias(alias, friendId) [â](#api-changefriendalias-alias-friendid)

### Parameters [â](#parameters)

* alias `string`
* friendId `string`

### Return [â](#return)

`Promise<ChangeFriendAliasResponse>`

### Types [â](#types)

ts

```javascript
export type ChangeFriendAliasResponse = "";
```

### Examples [â](#examples)

ts

```javascript
const alias = "TÃªn gá»£i nhá»";
const friendId = "0000000000000000001";

api
    .changeFriendAlias(alias, friendId)
    .then(console.log).catch(console.error);
```