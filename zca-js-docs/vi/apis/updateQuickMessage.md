# updateQuickMessage [â](#updatequickmessage)

## api.updateQuickMessage(updatePayload, itemId) [â](#api-updatequickmessage-updatepayload-itemid)

### Parameters [â](#parameters)

* updatePayload `UpdateQuickMessagePayload`
* itemId `number`

### Return [â](#return)

`Promise<UpdateQuickMessageResponse>`

### Types [â](#types)

ts

```javascript
export type UpdateQuickMessagePayload = {
    keyword: string;
    title: string;
    media?: AttachmentSource;
};

export type UpdateQuickMessageResponse = {
    item: QuickMessage;
    version: number;
};
```

### Examples [â](#examples)

ts

```javascript
import { Gender, BusinessCategory } from "zca-js";

const itemId = 1;

api
    .updateQuickMessage(
        {
            keyword: "hi",
            title: "Xin chÃ o",
            media: ["./hello.jpg"]
        },
        itemId
    )
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [AttachmentSource](./../models/Attachment.html)
* [QuickMessage](./../models/QuickMessage.html)