# deleteMessage [â](#deletemessage)

## api.deleteMessage(options, threadId[, type]) [â](#api-deletemessage-options-threadid-type)

### Parameters [â](#parameters)

* dest `DeleteMessageDestination`
* onlyMe `boolean?`
  + máº·c Äá»nh `true` , chá» xÃ³a á» phÃ­a báº£n thÃ¢n

### Return [â](#return)

`Promise<DeleteMessageResponse>`

### Types [â](#types)

ts

```javascript
export type DeleteMessageResponse = {
    status: number;
};

export type DeleteMessageDestination = {
    data: {
        cliMsgId: string;
        msgId: string;
        uidFrom: string;
    };
    threadId: string;
    /**
     * máº·c Äá»nh ThreadType.User
     */
    type?: ThreadType;
};
```

### Examples [â](#examples)

XÃ³a tin nháº¯n báº£n thÃ¢n sau 5s

ts

```javascript
// xÃ³a tin nháº¯n cá»§a báº£n thÃ¢n sau 5s náº¿u ná»i dung lÃ  "test"
api.listener.on("message", (message) => {
    const { content } = message.data;
    const isTextMessage = typeof content == "string";
    const shouldDelete = isTextMessage && content == "test";

    if (message.isSelf && shouldDelete) {
        setTimeout(() => {
            api.deleteMessage(
                {
                    data: {
                        cliMsgId: message.data.cliMsgId,
                        msgId: message.data.msgId,
                        uidFrom: message.data.uidFrom,
                    },
                    threadId: message.threadId,
                    type: message.type
                }
            )
                .then(console.log)
                .catch(console.error);
        }, 5_000);
    }
});
```