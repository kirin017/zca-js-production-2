# Sá»­ dá»¥ng Proxy [â](#su-dung-proxy)

### Äá»i vá»i Bun [â](#Äoi-voi-bun)

index.ts

ts

```javascript
import { Zalo } from "zca-js";
import { HttpProxyAgent } from "http-proxy-agent";

const zalo = new Zalo({
    agent: new HttpProxyAgent("http(s)://user:pass@host:port"),
});
```

### Äá»i vá»i NodeJS [â](#Äoi-voi-nodejs)

VÃ¬ native fetch cá»§a NodeJS khÃ´ng há» trá»£ proxy nÃªn pháº£i thay tháº¿ nÃ³ báº±ng [node-fetch](https://www.npmjs.com/package/node-fetch)

index.ts

ts

```javascript
import { Zalo } from "zca-js";
import { HttpProxyAgent } from "http-proxy-agent";
import nodefetch from "node-fetch";

const zalo = new Zalo({
    agent: new HttpProxyAgent("http(s)://user:pass@host:port"),
    // @ts-ignore
    polyfill: nodefetch,
});
```