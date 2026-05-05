# group\_event [â](#group-event)

## api.listener.on("group\_event", callback) [â](#api-listener-on-group-event-callback)

### Callback Parameters [â](#callback-parameters)

* data `GroupEvent`

#### GroupEventType (enum) [â](#groupeventtype-enum)

* `JOIN_REQUEST` ngÆ°á»i dÃ¹ng yÃªu cáº§u vÃ o nhÃ³m (thÃ nh viÃªn khÃ´ng nháº­n event nÃ y)
* `JOIN` ngÆ°á»i dÃ¹ng tham gia nhÃ³m
* `LEAVE` ngÆ°á»i dÃ¹ng rá»i nhÃ³m
* `REMOVE_MEMBER` ngÆ°á»i dÃ¹ng bá» xÃ³a khá»i nhÃ³m
* `BLOCK_MEMBER` ngÆ°á»i dÃ¹ng bá» cáº¥m khá»i nhÃ³m
* `UPDATE_SETTING` cÃ i Äáº·t nhÃ³m ÄÆ°á»£c cáº­p nháº­t
* `UPDATE` cÃ¡c cáº­p nháº­t khÃ¡c nhÆ° thay Äá»i avatar nhÃ³m
* `NEW_LINK` link nhÃ³m má»i ÄÆ°á»£c khá»i táº¡o
* `ADD_ADMIN` ai ÄÃ³ trá» thÃ nh trÆ°á»ng/phÃ³ nhÃ³m
* `REMOVE_ADMIN` ai ÄÃ³ bá» gá»¡ quyá»n phÃ³ nhÃ³m
* `NEW_PIN_TOPIC`
* `UPDATE_PIN_TOPIC`
* `REORDER_PIN_TOPIC`
* `UPDATE_BOARD`
* `REMOVE_BOARD`
* `UPDATE_TOPIC`
* `UNPIN_TOPIC`
* `REMOVE_TOPIC`
* `ACCEPT_REMIND`
* `REJECT_REMIND`
* `REMIND_TOPIC`
* `UNKNOWN` sá»± kiá»n chÆ°a ÄÆ°á»£c xá»­ lÃ½

### Examples [â](#examples)

Láº¯ng nghe vÃ  in ra dá»¯ liá»u cá»§a sá»± kiá»n nhÃ³m, khuyáº¿n khÃ­ch kiá»m tra type cá»§a sá»± kiá»n nhÆ° code máº«u bÃªn dÆ°á»i Äá» cÃ³ ÄÆ°á»£c há» trá»£ tá»t hÆ¡n cho **code-completion**

ts

```javascript
import { GroupEventType } from "zca-js";

api.listener.on("group_event", (data) => {
    if (data.type == GroupEventType.JOIN_REQUEST) {
        // sá»± kiá»n yÃªu cáº§u tham gia
    } else {
        // cÃ¡c sá»± kiá»n khÃ¡c
    }
});

api.listener.start();
```