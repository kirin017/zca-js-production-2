# updateAutoDeleteChat [â](#updateautodeletechat)

## api.updateAutoDeleteChat(ttl, threadId[, type]) [â](#api-updateautodeletechat-ttl-threadid-type)

### Parameters [â](#parameters)

* ttl `ChatTTL`
* threadId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<UpdateAutoDeleteChatResponse>`

### Types [â](#types)

ts

```javascript
export enum ChatTTL {
    NO_DELETE = 0,
    ONE_DAY = 86400000,
    SEVEN_DAYS = 604800000,
    FOURTEEN_DAYS = 1209600000,
}

export type UpdateAutoDeleteChatResponse = "";
```

### Examples [â](#examples)

ts

```javascript
import { ChatTTL } from "zca-js":

api.updateAutoDeleteChat(ChatTTL.ONE_DAY, "000000000000000000")
    .then(console.log).catch(console.error);
```