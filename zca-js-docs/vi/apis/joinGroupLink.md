# joinGroupLink [â](#joingrouplink)

## api.joinGroupLink(link) [â](#api-joingrouplink-link)

### Parameters [â](#parameters)

* link `string`

### Return [â](#return)

`Promise<JoinGroupLinkResponse>`

### Types [â](#types)

ts

```javascript
export type JoinGroupLinkResponse = "";
```

### Examples [â](#examples)

ts

```javascript
api.joinGroupLink("https://zalo.me/g/*******")
    .then(console.log)
    .catch(console.error);
```