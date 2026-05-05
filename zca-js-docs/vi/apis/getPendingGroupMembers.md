# getPendingGroupMembers [â](#getpendinggroupmembers)

## api.getPendingGroupMembers(groupId) [â](#api-getpendinggroupmembers-groupid)

### Parameters [â](#parameters)

* groupId `string`

### Return [â](#return)

`Promise<GetPendingGroupMembersResponse>`

### Types [â](#types)

ts

```javascript
export type GetPendingGroupMembersUserInfo = {
    uid: string;
    dpn: string;
    avatar: string;
    user_submit: null;
};

export type GetPendingGroupMembersResponse = {
    time: number;
    users: GetPendingGroupMembersUserInfo[];
};
```

### Examples [â](#examples)

ts

```javascript
const groupId = "0000000000000000";
api.getPendingGroupMembers(groupId)
    .then(console.log)
    .catch(console.error);
```