# addReaction [â](#addreaction)

## api.addReaction(icon, dest) [â](#api-addreaction-icon-dest)

### Parameters [â](#parameters)

* icon `Reactions` | `CustomReaction`
* dest `AddReactionDestination`

### Return [â](#return)

`Promise<AddReactionResponse>`

### Types [â](#types)

ts

```javascript
export type AddReactionResponse = {
    msgIds: number[];
};

export type CustomReaction = {
    rType: number;
    source: number;
    icon: string;
};

export type AddReactionDestination = {
    data: {
        msgId: string;
        cliMsgId: string;
    };
    threadId: string;
    type: ThreadType;
};
```

### Examples [â](#examples)

Tháº£ cáº£m xÃºc vÃ o tin nháº¯n

ts

```javascript
import { Reactions } from "zca-js";

// tháº£ cáº£m xÃºc HAHA vÃ o táº¥t cáº£ tin nháº¯n vÄn báº£n gá»­i Äáº¿n cÃ³ chá»©a ":)"
api.listener.on("message", (message) => {
    const { threadId, type } = message.data;
    const { content, msgId, cliMsgId } = message.data;

    const isTextMessage = typeof content == "string";
    const shouldReact = isTextMessage && content.includes(":)");
    
    const addReactionDestination = {
        data: { msgId, cliMsgId },
        threadId,
        type
    };
    
    // hoáº·c ÄÆ°a cáº£ message vÃ o cÅ©ng ÄÆ°á»£c, vd: 
    // const addReactionDestination = message;
    
    if (!message.isSelf && shouldReact) {
        api
            .addReaction(Reactions.HAHA, addReactionDestination)
            .then(console.log).catch(console.error);
    }
});
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)
* [Reactions](./../models/Reaction.html)