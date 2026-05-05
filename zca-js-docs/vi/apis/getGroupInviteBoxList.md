# getGroupInviteBoxList [â](#getgroupinviteboxlist)

## api.getGroupInviteBoxList(payload) [â](#api-getgroupinviteboxlist-payload)

### Parameters [â](#parameters)

* payload `GetGroupInviteBoxListPayload?`

### Return [â](#return)

`Promise<GetGroupInviteBoxListResponse>`

### Types [â](#types)

ts

```javascript
export type GetGroupInviteBoxListPayload = {
    mpage?: number;
    page?: number;
    invPerPage?: number;
    mcount?: number;
};

export type GetGroupInviteBoxListResponse = {
    invitations: {
        groupInfo: GroupInfo;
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
        /**
         * Thá»i gian háº¿t háº¡n
         */
        expiredTs: string;
        type: number;
    }[];
    total: number;
    hasMore: boolean;
};
```

### Examples [â](#examples)

ts

```javascript
api
    .getGroupInviteBoxList()
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [GroupInfo](./../models/Group.html)