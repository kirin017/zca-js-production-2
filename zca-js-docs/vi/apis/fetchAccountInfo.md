# fetchAccountInfo [â](#fetchaccountinfo)

## api.fetchAccountInfo() [â](#api-fetchaccountinfo)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<FetchAccountInfoResponse>`

### Types [â](#types)

ts

```javascript
export type FetchAccountInfoResponse = User;
```

### Examples [â](#examples)

ts

```javascript
api.fetchAccountInfo()
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [User](./../models/User.html)