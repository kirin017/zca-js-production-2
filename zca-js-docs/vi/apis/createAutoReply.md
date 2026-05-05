# createAutoReply [â](#createautoreply)

## api.createAutoReply(memberId, groupId) [â](#api-createautoreply-memberid-groupid)

### Parameters [â](#parameters)

* payload `CreateAutoReplyPayload`

### Return [â](#return)

`Promise<CreateAutoReplyResponse>`

### Types [â](#types)

ts

```javascript
export type CreateAutoReplyPayload = {
    content: string;
    isEnable: boolean;
    startTime: number;
    endTime: number;
    scope: AutoReplyScope;
    uids?: string | string[];
};

export type CreateAutoReplyResponse = {
    item: AutoReplyItem;
    version: number;
};
```

### Examples [â](#examples)

Cáº¥u hÃ¬nh tá»± Äá»ng tráº£ lá»i trong khoáº£ng tá»« 18 giá» Äáº¿n 7 giá» 30 hÃ´m sau

ts

```javascript
import { AutoReplyScope } from "zca-js";

const startTime = new Date();
const endTime = new Date();

// 18 giá» hÃ´m nay
startTime.setHours(18, 0, 0, 0);

// 7 giá» 30 hÃ´m sau
endTime.setDate(endTime.getDate() + 1);
endTime.setHours(7, 30, 0, 0);

api
    .createAutoReply({
        content: "Xin chÃ o",
        isEnable: true,
        startTime: startTime.getTime(),
        endTime: endTime.getTime(),
        scope: AutoReplyScope.Everyone,
    })
    .then(console.log).catch(console.error);
```

LÆ°u Ã½

Cáº¥u hÃ¬nh trÃªn ÄÆ°á»£c Ã¡p dá»¥ng cho má»i ngÃ y, khÃ´ng chá» riÃªng ngÃ y ÄÆ°á»£c truyá»n vÃ o. Tham sá» thá»i gian chá» nháº±m giÃºp Zalo xÃ¡c Äá»nh má»c thá»i gian tham chiáº¿u.

### Related [â](#related)

* [AutoReplyScope & AutoReplyItem](./../models/AutoReply.html)