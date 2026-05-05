# sendCard [â](#sendcard)

## api.sendCard(options, threadId[, type]) [â](#api-sendcard-options-threadid-type)

### Parameters [â](#parameters)

* options `SendCardOptions`
* threadId `string`
  + id cá»§a ngÆ°á»i dÃ¹ng hoáº·c nhÃ³m
* type `ThreadType?`
  + loáº¡i thread: ngÆ°á»i dÃ¹ng/nhÃ³m, máº·c Äá»nh lÃ  ngÆ°á»i dÃ¹ng

### Return [â](#return)

`Promise<SendCardResponse>`

### Types [â](#types)

ts

```javascript
export type SendCardOptions = {
    userId: string;
    phoneNumber?: string;
    ttl?: number;
};

export type SendCardResponse = {
    msgId: number;
};
```

### Examples [â](#examples)

Gá»­i danh thiáº¿p cá»§a tÃ i khoáº£n ÄÃ£ ÄÄng nháº­p tá»i 1 nhÃ³m

ts

```javascript
import { ThreadType } from "zca-js";

const threadId = "0000000000000000000";
const loggedInId = api.getOwnId();
const phoneNumber = "0900000000";

api.sendCard(
    {
        userId: loggedInId,
        phoneNumber: phoneNumber,
    },
    threadId,
    ThreadType.Group
)
    .then(console.log)
    .catch(console.error);
```