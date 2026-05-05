# ÄÄng nháº­p nhiá»u tÃ i khoáº£n [â](#Äang-nhap-nhieu-tai-khoan)

### ÄÄng nháº­p [â](#Äang-nhap)

ÄÄng nháº­p 2 tÃ i khoáº£n Äá»ng thá»i vá»i loginQR.

DÆ°á»i chá» máº«u cho **loginQR**, **login** vá»i **cookie** váº«n há» trá»£ nhiá»u tÃ i khoáº£n Äá»ng thá»i

index.ts

ts

```javascript
import { Zalo } from "zca-js";

// Cáº¥u hÃ¬nh chung
const zalo = new Zalo({
    selfListen: false, // máº·c Äá»nh false, láº¯ng nghe sá»± kiá»n cá»§a báº£n thÃ¢n
    checkUpdate: true, // máº·c Äá»nh true, kiá»m tra update
    logging: false, // máº·c Äá»nh true, báº­t/táº¯t log máº·c Äá»nh cá»§a thÆ° viá»n
});

async function app() {
    const api = await zalo.loginQR({}, (qrPath) => {
        // ÄÃ£ lÆ°u mÃ£ qr
        console.log(`QuÃ©t mÃ£ táº¡i ${qrPath} Äá» ÄÄng nháº­p`);
    });

    api.listener.start(); // báº¯t Äáº§u láº¯ng nghe sá»± kiá»n
    console.log(`ÄÃ£ ÄÄng nháº­p vÃ o tÃ i khoáº£n ${api.getOwnId()}`);
}

// ÄÄng nháº­p 2 tÃ i khoáº£n Äá»ng thá»i
for (let i = 0; i < 2; i++) {
    await app();
}
```