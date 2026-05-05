# inviteUserToGroups [â](#inviteusertogroups)

## api.inviteUserToGroups(userId, groupId) [â](#api-inviteusertogroups-userid-groupid)

### Parameters [â](#parameters)

* userId `string`
* groupId `string` | `string[]`

### Return [â](#return)

`Promise<InviteUserToGroupsResponse>`

### Types [â](#types)

ts

```javascript
export type InviteUserToGroupsResponse = {
    grid_message_map: {
        [groupId: string]: {
            error_code: number;
            error_message: string;
            data: string | null;
        };
    };
};
```

### Examples [â](#examples)

ts

```javascript
const userId = "0000000000000000001";
const groupId = "0000000000000000002";
api.inviteUserToGroups(userId, groupId)
    .then(console.log)
    .catch(console.error);
```