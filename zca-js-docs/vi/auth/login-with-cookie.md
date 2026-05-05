# ÄÄng nháº­p vá»i Cookie [â](#Äang-nhap-voi-cookie)

### Chuáº©n bá» [â](#chuan-bi)

**UPDATE:** giá» ÄÃ¢y báº¡n cÃ³ thá» sá»­ dá»¥ng tiá»n Ã­ch [ZaloDataExtractor](https://github.com/JustKemForFun/ZaloDataExtractor) Äá» láº¥y cÃ¡c thÃ´ng tin cáº§n thiáº¿t Äá» ÄÄng nháº­p nhÆ°: IMEI, userAgent vÃ  Cookies

1. ÄÄng nháº­p vÃ o [Zalo](https://chat.zalo.me/) trÃªn trÃ¬nh duyá»t
2. Má» **DevTools** trÃªn trÃ¬nh duyá»t, báº¥m `F12` hoáº·c tá» há»£p `CTRL + SHIFT + C`
3. VÃ o **console** cá»§a **DevTools** láº¥y `imei` báº±ng 1 trong 2 mÃ£ sau:
   1. `localStorage.getItem('z_uuid')`
   2. `localStorage.getItem('sh_z_uuid')`
4. CÅ©ng táº¡i **console**, gÃµ `navigator.userAgent` Äá» láº¥y `userAgent`
5. Láº¥y Cookie thÃ´ng qua cÃ¡c tiá»n Ã­ch nhÆ° [J2TEAM Cookies](https://chromewebstore.google.com/detail/j2team-cookies/okpidcojinmlaakglciglbpcpajaibco), [Cookie-Editor](https://chromewebstore.google.com/detail/cookie-editor/hlkenndednhfkekhgcdicdfddnkalmdm) hoáº·c [ZaloDataExtractor](https://github.com/JustKemForFun/ZaloDataExtractor/)

### ÄÄng nháº­p vá»i Cookie [â](#Äang-nhap-voi-cookie-1)

index.ts

ts

```javascript
import { Zalo } from "zca-js";
import fs from "fs";

const zalo = new Zalo({
    selfListen: false, // máº·c Äá»nh false, láº¯ng nghe sá»± kiá»n cá»§a báº£n thÃ¢n
    checkUpdate: true, // máº·c Äá»nh true, kiá»m tra update
    logging: true, // máº·c Äá»nh true, báº­t/táº¯t log máº·c Äá»nh cá»§a thÆ° viá»n
});

// Äá»c cookie ÄÃ£ lÆ°u á» bÆ°á»c 5
const cookie = JSON.parse(fs.readFileSync("./cookie.json", "utf-8"));

const api = await zalo.login({
    cookie: cookie,
    imei: "Äiá»n_vÃ o_ÄÃ¢y", // Äiá»n giÃ¡ trá» ÄÃ£ láº¥y á» bÆ°á»c 3
    userAgent: "Äiá»n_vÃ o_ÄÃ¢y", // Äiá»n giÃ¡ trá» ÄÃ£ láº¥y á» bÆ°á»c 4
});

api.listener.start(); // báº¯t Äáº§u láº¯ng nghe sá»± kiá»n
```