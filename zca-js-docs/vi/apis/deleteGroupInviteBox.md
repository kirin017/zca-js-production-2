# deleteGroupInviteBox [â](#deletegroupinvitebox)

## api.deleteGroupInviteBox(groupId[, blockFutureInvite]) [â](#api-deletegroupinvitebox-groupid-blockfutureinvite)

### Parameters [â](#parameters)

* groupId `string` | `string[]`
* blockFutureInvite `boolean?`
  + cháº·n lá»i má»i tá»« nhÃ³m trong tÆ°Æ¡ng lai, máº·c Äá»nh `false`

### Return [â](#return)

`Promise<DeleteGroupInviteBoxResponse>`

### Types [â](#types)

ts

```javascript
export type DeleteGroupInviteBoxResponse = {
    delInvitaionIds: string[];
    errMap: {
        [groupId: string]: {
            err: number;
        };
    };
};
```

### Examples [â](#examples)

ts

```javascript
const groupId = "00000000000000";

api
    .deleteGroupInviteBox(groupId, true)
    .then(console.log).catch(console.error);
```