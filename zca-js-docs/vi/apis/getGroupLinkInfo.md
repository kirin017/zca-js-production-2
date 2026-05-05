# getGroupLinkInfo [â](#getgrouplinkinfo)

## api.getGroupLinkInfo(payload) [â](#api-getgrouplinkinfo-payload)

### Parameters [â](#parameters)

* payload `GetGroupLinkInfoPayload`

### Return [â](#return)

`Promise<GetGroupLinkInfoResponse>`

### Types [â](#types)

ts

```javascript
export type GetGroupLinkInfoPayload = {
    link: string;
    /**
     * Máº·c Äá»nh 1
     */
    memberPage?: number;
};

export type GetGroupLinkInfoResponse = {
    groupId: string;
    name: string;
    desc: string;
    type: number;
    creatorId: string;
    avt: string;
    fullAvt: string;
    adminIds: string[];
    currentMems: {
        id: string;
        dName: string;
        zaloName: string;
        avatar: string;
        avatar_25: string;
        accountStatus: number;
        type: number;
    }[];
    admins: unknown[];
    hasMoreMember: number;
    subType: number;
    totalMember: number;
    setting: GroupSetting;
    globalId: string;
};
```

### Examples [â](#examples)

ts

```javascript
const inviteLink = "https://zalo.me/g/*******";
api.getGroupLinkInfo({ link: inviteLink })
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [GroupSetting](./../models/Group.html)