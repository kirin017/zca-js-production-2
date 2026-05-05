# getGroupBlockedMember [â](#getgroupblockedmember)

## api.getGroupBlockedMember(payload, groupId) [â](#api-getgroupblockedmember-payload-groupid)

### Parameters [â](#parameters)

* payload `GetGroupBlockedMemberPayload`
* groupId `string`

### Return [â](#return)

`Promise<GetGroupBlockedMemberResponse>`

### Types [â](#types)

ts

```javascript
export type GetGroupBlockedMemberPayload = {
    /**
     * máº·c Äá»nh: 1
     */
    page?: number;
    /**
     * máº·c Äá»nh: 50
     */
    count?: number;
};

export type GetGroupBlockedMemberResponse = {
    blocked_members: {
        id: string;
        dName: string;
        zaloName: string;
        avatar: string;
        avatar_25: string;
        accountStatus: number;
        type: number;
    }[];
    has_more: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.getGroupBlockedMember({}, "000000000000000")
    .then(console.log)
    .catch(console.error);
```