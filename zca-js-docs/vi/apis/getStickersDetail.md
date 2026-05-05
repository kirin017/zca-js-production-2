# getStickersDetail [â](#getstickersdetail)

## api.getStickersDetail(stickerIds) [â](#api-getstickersdetail-stickerids)

### Parameters [â](#parameters)

* stickerIds `number` | `number[]`
  + máº£ng hoáº·c 1 id sticker cáº§n láº¥y thÃ´ng tin

### Return [â](#return)

`Promise<StickerDetailResponse>`

### Types [â](#types)

ts

```javascript
export type StickerDetail = {
    id: number;
    cateId: number;
    type: number;
    text: string;
    uri: string;
    fkey: number;
    status: number;
    stickerUrl: string;
    stickerSpriteUrl: string;
    stickerWebpUrl: unknown;
    totalFrames: number;
    duration: number;
    effectId: number;
    checksum: string;
    ext: number;
    source: number;
    fss: unknown;
    fssInfo: unknown;
    version: number;
    extInfo: unknown;
};

export type StickerDetailResponse = StickerDetail[];
```

### Examples [â](#examples)

Láº¥y sticker vá»i tá»« khÃ³a `"xin chÃ o"`

ts

```javascript
// láº¥y thÃ´ng tin cá»§a 5 sticker Äáº§u tiÃªn tÃ¬m tháº¥y vá»i tá»« khÃ³a
    
try {
    const keyword = "xin chÃ o";
    const stickerIds = await api.getStickers(keyword);
    const stickersDetail = await api.getStickersDetail(stickerIds.slice(0, 5));
    
    console.log(stickersDetail);
} catch(e) {
    console.error(e);
}
```