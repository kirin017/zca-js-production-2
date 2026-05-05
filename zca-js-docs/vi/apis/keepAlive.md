# keepAlive [â](#keepalive)

## api.keepAlive() [â](#api-keepalive)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<KeepAliveResponse>`

### Types [â](#types)

ts

```javascript
export type KeepAliveResponse = { config_vesion: number };
```

### Examples [â](#examples)

ts

```javascript
api.keepAlive()
    .then(console.log)
    .catch(console.error);
```