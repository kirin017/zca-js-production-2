# NÃ¢ng cáº¥p lÃªn v2 [â](#nang-cap-len-v2)

### ÄÄng Nháº­p [â](#Äang-nhap)

#### 1.x.x [â](#_1-x-x)

index.ts

ts

```javascript
import { Zalo } from "zca-js";
import fs from "fs";

const zalo = new Zalo(
    {
        cookie: JSON.parse(fs.readFileSync("./cookies.json", "utf-8")),
        imei: "your_imei_here",
        userAgent: "your_user_agent_here",
    },
    {
        selfListen: false,
        checkUpdate: true,
    },
);

const api = await zalo.login();
```

#### 2.x.x [â](#_2-x-x)

index.ts

ts

```javascript
import { Zalo } from "zca-js";
import fs from "fs";

const zalo = new Zalo(
    {
        selfListen: false,
        checkUpdate: true,
    },
);

const api = await zalo.login(
    {
        cookie: JSON.parse(fs.readFileSync("./cookies.json", "utf-8")),
        imei: "your_imei_here",
        userAgent: "your_user_agent_here",
    }
);
```

### ImageMetadataGetter [â](#imagemetadatagetter)

Ká» tá»« phiÃªn báº£n 2.0.0, **zca-js** ÄÃ£ loáº¡i bá» sá»± phá»¥ thuá»c vÃ o **sharp** trong viá»c trÃ­ch xuáº¥t siÃªu dá»¯ liá»u hÃ¬nh áº£nh. Giá» ÄÃ¢y, **zca-js** yÃªu cáº§u ngÆ°á»i dÃ¹ng tá»± cung cáº¥p hÃ m **imageMetadataGetter** khi khá»i táº¡o lá»p Zalo náº¿u muá»n gá»­i áº£nh/gif theo ÄÆ°á»ng dáº«n tá»p.

#### VÃ­ dá»¥ vá»i Sharp [â](#vi-du-voi-sharp)

CÃ i Äáº·t thÆ° viá»n **sharp** vÃ  xÃ¢y dá»±ng hÃ m trÃ­ch xuáº¥t dá»¯ liá»u hÃ¬nh áº£nh

bash

```javascript
bun add sharp # or npm install sharp
```

index.ts

ts

```javascript
import { Zalo } from "zca-js";
import sharp from "sharp";
import fs from "fs";

async function imageMetadataGetter(filePath: string) {
    const data = await fs.promises.readFile(filePath);
    const metadata = await sharp(data).metadata();
    return {
        height: metadata.height,
        width: metadata.width,
        size: metadata.size || data.length,
    };
}

const zalo = new Zalo({
    imageMetadataGetter,
});
```