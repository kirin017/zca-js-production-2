# getStickers [â](#getstickers)

## api.getStickers(keyword) [â](#api-getstickers-keyword)

### Parameters [â](#parameters)

* keyword `string`
  + tá»« khÃ³a tÃ¬m kiáº¿m

### Return [â](#return)

`Promise<number[]>` id cá»§a cÃ¡c sticker tÃ¬m tháº¥y

### Examples [â](#examples)

Láº¥y sticker vá»i tá»« khÃ³a `"xin chÃ o"`

ts

```javascript
try {
    const keyword = "xin chÃ o";
    const stickerIds = await api.getStickers(keyword);
    
    console.log(stickerIds);
} catch(e) {
    console.error(e);
}
```