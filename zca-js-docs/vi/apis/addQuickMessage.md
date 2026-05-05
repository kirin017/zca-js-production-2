# addQuickMessage [â](#addquickmessage)

## api.addQuickMessage(addPayload) [â](#api-addquickmessage-addpayload)

### Parameters [â](#parameters)

* addPayload `AddQuickMessagePayload`

### Return [â](#return)

`Promise<AddQuickMessageResponse>`

### Types [â](#types)

ts

```javascript
export type AddQuickMessagePayload = {
    keyword: string;
    title: string;
    media?: AttachmentSource;
};

export type AddQuickMessageResponse = {
    item: QuickMessage;
    version: number;
};
```

### Examples [â](#examples)

ts

```javascript
await api.addQuickMessage({
    keyword: "hi",
    title: "Xin chÃ o, mÃ¬nh cÃ³ thá» giÃºp gÃ¬ cho báº¡n?",
    media: "./hello.png"
});
```

### Related [â](#related)

* [AttachmentSource](./../models/Attachment.html)
* [QuickMessage](./../models/QuickMessage.html)