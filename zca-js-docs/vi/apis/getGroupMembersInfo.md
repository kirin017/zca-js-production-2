# getGroupMembersInfo [â](#getgroupmembersinfo)

## api.getGroupMembersInfo(memberId) [â](#api-getgroupmembersinfo-memberid)

### Parameters [â](#parameters)

* memberId `string` | `string[]`

### Return [â](#return)

`Promise<GetGroupMembersInfoResponse>`

### Types [â](#types)

ts

```javascript
export type GroupMemberProfile = {
    displayName: string;
    zaloName: string;
    avatar: string;
    accountStatus: number;
    type: number;
    lastUpdateTime: number;
    globalId: string;
    id: string;
};

export type GetGroupMembersInfoResponse = {
    profiles: {
        [memberId: string]: GroupMemberProfile;
    };
    unchangeds_profile: unknown[];
};
```

### Examples [â](#examples)

ts

```javascript
const memberUids = ["000000000000001", "000000000000002"];
api.getGroupMembersInfo(memberUids)
    .then(console.log)
    .catch(console.error);
```