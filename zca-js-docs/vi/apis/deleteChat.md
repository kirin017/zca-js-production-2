# deleteChat [â](#deletechat)

## api.deleteChat(catalogId) [â](#api-deletechat-catalogid)

### Parameters [â](#parameters)

* lastMessage `DeleteChatLastMessage`
* threadId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<DeleteChatResponse>`

### Types [â](#types)

ts

```javascript
export type DeleteChatResponse = {
    status: number;
};

export type DeleteChatLastMessage = {
    /**
     * Last message owner ID to delete backwards
     */
    ownerId: string;
    /**
     * Last message client ID to delete backwards
     */
    cliMsgId: string;
    /**
     * Last message global ID to delete backwards
     */
    globalMsgId: string;
};
```

### Examples [â](#examples)

ts

```javascript
import { ThreadType } from "zca-js";

const threadId = "00000000000000";

api
    .deleteChat(
        {
            ownerId: "00000000000000",
            cliMsgId: "00000000000000",
            globalMsgId: "00000000000000"
        },
        threadId,
        ThreadType.Group
    )
    .then(console.log).catch(console.error);
```