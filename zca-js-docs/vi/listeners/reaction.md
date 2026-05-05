# reaction [â](#reaction)

## api.listener.on("reaction", callback) [â](#api-listener-on-reaction-callback)

### Callback Parameters [â](#callback-parameters)

* reaction `Reaction`

#### Reaction [â](#reaction-1)

* data `TReaction`
  + dá»¯ liá»u cá»§a sá»± kiá»n
* threadId `string`
  + id ngÆ°á»i dÃ¹ng/nhÃ³m cá»§a sá»± kiá»n
* isSelf `boolean`
  + true náº¿u sá»± kiá»n ÄÃ³ báº¯t nguá»n tá»« táº£i khoáº£n Äang sá»­ dá»¥ng
* isGroup `boolean`
  + true náº¿u sá»± kiá»n ÄÃ³ xáº£y ra á» nhÃ³m

### Examples [â](#examples)

Láº¯ng nghe vÃ  in ra dá»¯ liá»u cá»§a tin nháº¯n

ts

```javascript
api.listener.on("reaction", (reaction) => {
    console.log(reaction);
});

api.listener.start();
```