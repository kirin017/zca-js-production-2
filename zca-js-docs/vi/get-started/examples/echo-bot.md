# Bot nháº¡i láº¡i ngÆ°á»i dÃ¹ng [â](#bot-nhai-lai-nguoi-dung)

### Code máº«u [â](#code-mau)

index.ts

ts

```javascript
import { Zalo } from "zca-js";

const zalo = new Zalo({
    selfListen: false,
});
const api = await zalo.loginQR();

const { listener } = api;

listener.on("message", (msg) => {
    if (typeof msg.data.content == "string") {
        api
            .sendMessage(msg.data.content, msg.threadId, msg.type)
            .catch(console.error);
    }
});

listener.start();
```

### Káº¿t quáº£: [â](#ket-qua)

![bot nháº¡i láº¡i ngÆ°á»i dÃ¹ng](/echo-bot-1.jpg)

bot nháº¡i láº¡i ngÆ°á»i dÃ¹ng