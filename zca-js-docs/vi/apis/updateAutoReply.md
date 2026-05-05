# updateAutoReply [â](#updateautoreply)

## api.updateAutoReply(payload) [â](#api-updateautoreply-payload)

### Parameters [â](#parameters)

* payload `UpdateAutoReplyPayload`

### Return [â](#return)

`Promise<UpdateAutoReplyResponse>`

### Types [â](#types)

ts

```javascript
export type UpdateAutoReplyPayload = {
    id: number;
    content: string;
    isEnable: boolean;
    startTime: number;
    endTime: number;
    scope: AutoReplyScope;
    uids?: string | string[];
};

export type UpdateAutoReplyResponse = {
    item: AutoReplyItem;
    version: number;
};
```

### Examples [â](#examples)

Cáº­p nháº­t tá»± Äá»ng tráº£ lá»i trong khoáº£ng tá»« 18 giá» Äáº¿n 7 giá» 30 hÃ´m sau

ts

```javascript
import { AutoReplyScope } from "zca-js":

const startTime = new Date();
const endTime = new Date();

// 18 giá» hÃ´m nay
startTime.setHours(18, 0, 0, 0);

// 7 giá» 30 hÃ´m sau
endTime.setDate(endTime.getDate() + 1);
endTime.setHours(7, 30, 0, 0);

api.updateAutoReply({
    id: 1,
    content: "Ná»i dung má»i",
    isEnable: true,
    startTime: startTime,
    endTime: endTime,
    scope: AutoReplyScope.Stranger,
})
    .then(console.log)
    .catch(console.error);
```

INFO

**LÆ°u Ã½**: cáº¥u hÃ¬nh trÃªn ÄÆ°á»£c Ã¡p dá»¥ng cho má»i ngÃ y, khÃ´ng chá» riÃªng ngÃ y ÄÆ°á»£c truyá»n vÃ o. Tham sá» thá»i gian chá» nháº±m giÃºp Zalo xÃ¡c Äá»nh má»c thá»i gian tham chiáº¿u.

### Related [â](#related)

* [AutoReplyScope](./../models/AutoReply.html)