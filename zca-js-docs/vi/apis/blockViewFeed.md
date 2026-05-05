# blockViewFeed [â](#blockviewfeed)

## api.blockViewFeed(userId[, isBlockFeed]) [â](#api-blockviewfeed-userid-isblockfeed)

### Parameters [â](#parameters)

* userId `string`
* isBlockFeed `boolean?`
  + máº·c Äá»nh `true`

### Return [â](#return)

`Promise<BlockViewFeedResponse>`

### Types [â](#types)

ts

```javascript
export type BlockViewFeedResponse = "";
```

### Examples [â](#examples)

ts

```javascript
const userId = "0000000000000000001";
api
    .blockViewFeed(userId)
    .then(console.log).catch(console.error);
```