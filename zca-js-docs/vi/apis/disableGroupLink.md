# disableGroupLink [â](#disablegrouplink)

## api.disableGroupLink(groupId) [â](#api-disablegrouplink-groupid)

### Parameters [â](#parameters)

* groupId `string`

### Return [â](#return)

`Promise<DisableGroupLinkResponse>`

### Types [â](#types)

ts

```javascript
export type DisableGroupLinkResponse = "";
```

### Examples [â](#examples)

ts

```javascript
api.disableGroupLink("00000000000000000")
    .then(console.log).catch(console.error);
```