# undo [â](#undo)

## api.undo(message) [â](#api-undo-message)

### Parameters [â](#parameters)

* message `UndoPayload`

### Return [â](#return)

`Promise<UndoResponse>`

### Types [â](#types)

ts

```javascript
export type UndoPayload = {
    msgId: string | number;
    cliMsgId: string | number;
};

export type UndoResponse = {
    status: number;
};
```

### Examples [â](#examples)

ts

```javascript
// Thu há»i tin nháº¯n cá»§a báº£n thÃ¢n náº¿u nÃ³ cÃ³ chá»©a tá»« undo
api.listener.on("message", (message) => {
    const { content } = message.data;
    const isTextMessage = typeof content == "string";
    const shouldUndo = isTextMessage && content.includes("undo");
    if (message.isSelf && shouldUndo) {
        api.undo(message).then(console.log).catch(console.error);
    }
});
```