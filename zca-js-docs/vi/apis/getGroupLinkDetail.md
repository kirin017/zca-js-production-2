# getGroupLinkDetail [â](#getgrouplinkdetail)

## api.getGroupLinkDetail(groupId) [â](#api-getgrouplinkdetail-groupid)

### Parameters [â](#parameters)

* groupId `string`

### Return [â](#return)

`Promise<GetGroupLinkDetailResponse>`

### Types [â](#types)

ts

```javascript
export type GetGroupLinkDetailResponse = {
    link?: string;
    expiration_date?: number;
    /**
     * 1: enabled, 0: disabled
     */
    enabled: number;
};
```

### Examples [â](#examples)

ts

```javascript
const groupId = "0000000000000000000";
api.getGroupLinkDetail(groupId)
    .then(console.log)
    .catch(console.error);
```