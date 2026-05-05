# getGroupInviteBoxInfo [â](#getgroupinviteboxinfo)

## api.getGroupInviteBoxInfo(payload) [â](#api-getgroupinviteboxinfo-payload)

### Parameters [â](#parameters)

* payload `GetGroupInviteBoxInfoPayload`

### Return [â](#return)

`Promise<GetGroupInviteBoxInfoResponse>`

### Types [â](#types)

ts

```javascript
export type GetGroupInviteBoxInfoPayload = {
    groupId: string;
    mpage?: number;
    mcount?: number;
};

export type GetGroupInviteBoxInfoResponse = {
    groupInfo: GroupInfo & {
        topic?: Omit<GroupTopic, "action">;
    };
    inviterInfo: {
        id: string;
        dName: string;
        zaloName: string;
        avatar: string;
        avatar_25: string;
        accountStatus: number;
        type: number;
    };
    grCreatorInfo: {
        id: string;
        dName: string;
        zaloName: string;
        avatar: string;
        avatar_25: string;
        accountStatus: number;
        type: number;
    };
    expiredTs: string;
    type: number;
};
```

### Examples [â](#examples)

ts

```javascript
api
    .getGroupInviteBoxInfo({
        groupId: "0000000000000000000"
    })
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [GroupInfo, GroupTopic](./../models/Group.html)