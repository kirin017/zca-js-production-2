# Bot chÃ o má»«ng thÃ nh viÃªn [â](#bot-chao-mung-thanh-vien)

### Code máº«u [â](#code-mau)

1. XÃ¢y dá»±ng phÆ°Æ¡ng thá»©c xá»­ lÃ½ hÃ¬nh áº£nh, tham kháº£o thÃªm táº¡i [ImageMetadataGetter](./../upgrade-to-v2.html#imagemetadatagetter)

utils.ts

ts

```javascript
export async function imageMetadataGetter(filePath: string) {
    // triá»n khai táº¡i ÄÃ¢y

    return {
        width: 0,
        height: 0,
        size: 0,
    };
}
```

2. Triá»n khai Bot

index.ts

ts

```javascript
import { GroupEventType, ThreadType, Zalo } from "zca-js";
import path from "path";

import { imageMetadataGetter } from "./utils";

const zalo = new Zalo({ imageMetadataGetter });
const api = await zalo.loginQR();

const { listener } = api;

listener.on("group_event", (event) => {
    if (event.type == GroupEventType.JOIN && !event.isSelf) {
        const { updateMembers } = event.data;
        if (updateMembers.length == 1) {
            api.sendMessage(
                {
                    msg: `ChÃ o má»«ng @${updateMembers[0].dName} Äáº¿n vá»i nhÃ³m!`,
                    mentions: [
                        {
                            pos: 10,
                            uid: updateMembers[0].id,
                            len: updateMembers[0].dName.length + 1, // +1 vÃ¬ cÃ³ dáº¥u @ á» Äáº§u
                        },
                    ],
                    attachments: [path.resolve("./welcome.jpg")],
                },

                event.threadId,
                ThreadType.Group
            ).catch(console.error);
        } else {
            api.sendMessage(
                {
                    msg: "ChÃ o má»«ng cÃ¡c báº¡n má»i Äáº¿n vá»i nhÃ³m!",
                    attachments: [path.resolve("./welcome.jpg")],
                },
                event.threadId,
                ThreadType.Group
            ).catch(console.error);
        }
    }
});

listener.start();
```

### Káº¿t quáº£: [â](#ket-qua)

![bot chÃ o má»«ng thÃ nh viÃªn](/welcome-bot-1.jpg)

bot chÃ o má»«ng thÃ nh viÃªn