# getGroupInfo [â](#getgroupinfo)

## api.getGroupInfo(groupId) [â](#api-getgroupinfo-groupid)

### Parameters [â](#parameters)

* groupId `string` | `string[]`

### Return [â](#return)

`Promise<GroupInfoResponse>`

### Types [â](#types)

ts

```javascript
export type GroupInfoResponse = {
    removedsGroup: string[];
    unchangedsGroup: string[];
    gridInfoMap: {
        [groupId: string]: GroupInfo & {
            memVerList: string[];
            pendingApprove: GroupInfoPendingApprove;
        };
    };
};

export type GroupInfoPendingApprove = {
    time: number;
    uids: string[] | null;
};
```

### Examples [â](#examples)

Láº¥y thÃ´ng tin cá»§a nhÃ³m

ts

```javascript
const groupId = "0000000000000000000";
api.getGroupInfo(groupId)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [GroupInfo, GroupSetting](./../models/Group.html)