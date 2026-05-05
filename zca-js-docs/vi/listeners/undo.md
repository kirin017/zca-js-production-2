# undo [â](#undo)

## api.listener.on("undo", callback) [â](#api-listener-on-undo-callback)

### Callback Parameters [â](#callback-parameters)

* undo `Undo`

#### Undo [â](#undo-1)

* data `TUndo`
  + dá»¯ liá»u cá»§a sá»± kiá»n
* threadId `string`
  + id ngÆ°á»i dÃ¹ng/nhÃ³m cá»§a sá»± kiá»n
* isSelf `boolean`
  + true náº¿u sá»± kiá»n ÄÃ³ báº¯t nguá»n tá»« táº£i khoáº£n Äang sá»­ dá»¥ng
* isGroup `boolean`
  + true náº¿u sá»± kiá»n ÄÃ³ xáº£y ra á» nhÃ³m

### Examples [â](#examples)

Láº¯ng nghe vÃ  in ra dá»¯ liá»u cá»§a sá»± kiá»n thu há»i

ts

```javascript
api.listener.on("undo", (undo) => {
    console.log(undo);
});

api.listener.start();
```