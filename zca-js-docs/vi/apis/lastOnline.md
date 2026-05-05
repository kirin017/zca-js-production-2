# lastOnline [â](#lastonline)

## api.lastOnline(uid) [â](#api-lastonline-uid)

### Parameters [â](#parameters)

* uid `string`

### Return [â](#return)

`Promise<LastOnlineResponse>`

### Types [â](#types)

ts

```javascript
export type LastOnlineResponse = {
    settings: {
        show_online_status: boolean;
    };
    lastOnline: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.lastOnline("00000000000000000")
    .then(console.log)
    .catch(console.error);
```