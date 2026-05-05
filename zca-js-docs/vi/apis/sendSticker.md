# sendSticker [â](#sendsticker)

## api.sendSticker(sticker, threadId[, type]) [â](#api-sendsticker-sticker-threadid-type)

### Parameters [â](#parameters)

* sticker `SendStickerPayload`
* threadId `string`
  + id cá»§a ngÆ°á»i/nhÃ³m cáº§n gá»­i
* type `ThreadType?`
  + loáº¡i thread: ngÆ°á»i dÃ¹ng/nhÃ³m, máº·c Äá»nh lÃ  ngÆ°á»i dÃ¹ng

### Return [â](#return)

`Promise<SendStickerResponse>`

### Types [â](#types)

ts

```javascript
export type SendStickerPayload = {
    id: number;
    cateId: number;
    type: number;
};

export type SendStickerResponse = {
    msgId: number;
};
```

### Examples [â](#examples)

Gá»­i sticker `"xin chÃ o"`

ts

```javascript
import { ThreadType } from "zca-js"

// tÃ¬m sticker "hello", láº¥y vÃ  gá»­i sticker Äáº§u tiÃªn tÃ¬m tháº¥y
api.getStickers("hello")
    .then(async (stickerIds) => {
        const stickersDetail = await api.getStickersDetail(stickerIds[0]);
        api.sendSticker(stickersDetail[0], "0000000000000001", ThreadType.User)
            .then(console.log)
            .catch(console.error);
    })
    .catch(console.error);
```

## Related [â](#related)

* [getStickers](./getStickers.html)
* [getStickersDetail](./getStickersDetail.html)
* [ThreadType](./../models/Enum.html)