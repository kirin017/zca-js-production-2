# ÄÄng nháº­p vá»i QRCode [â](#Äang-nhap-voi-qrcode)

### ÄÄng nháº­p [â](#Äang-nhap)

index.ts

ts

```javascript
import { Zalo } from "zca-js";

const zalo = new Zalo({
    selfListen: false, // máº·c Äá»nh false, láº¯ng nghe sá»± kiá»n cá»§a báº£n thÃ¢n
    checkUpdate: true, // máº·c Äá»nh true, kiá»m tra update
    logging: true, // máº·c Äá»nh true, báº­t/táº¯t log máº·c Äá»nh cá»§a thÆ° viá»n
});

const api = await zalo.loginQR({
    userAgent: "", // khÃ´ng báº¯t buá»c
    qrPath: "", // ÄÆ°á»ng dáº«n lÆ°u QR, máº·c Äá»nh ./qr.png
});

api.listener.start(); // báº¯t Äáº§u láº¯ng nghe sá»± kiá»n
```