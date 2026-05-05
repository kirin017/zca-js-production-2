# message [â](#message)

## api.listener.on("message", callback) [â](#api-listener-on-message-callback)

### Callback Parameters [â](#callback-parameters)

* message `Message`

#### Message [â](#message-1)

`UserMessage` | `GroupMessage`

#### UserMessage | GroupMessage [â](#usermessage-groupmessage)

* type `ThreadType`
  + loáº¡i thread, ngÆ°á»i dÃ¹ng hoáº·c nhÃ³m
* data `TMessage` | `TGroupMessage`
  + dá»¯ liá»u cá»§a tin nháº¯n
* threadId `string`
  + id ngÆ°á»i dÃ¹ng/nhÃ³m cá»§a sá»± kiá»n
* isSelf `boolean`
  + true náº¿u sá»± kiá»n ÄÃ³ báº¯t nguá»n tá»« táº£i khoáº£n Äang sá»­ dá»¥ng

#### `ThreadType` (enum) [â](#threadtype-enum)

* `User` ngÆ°á»i dÃ¹ng
* `Group` nhÃ³m

### Examples [â](#examples)

Láº¯ng nghe vÃ  in ra dá»¯ liá»u cá»§a tin nháº¯n

ts

```javascript
api.listener.on("message", (message) => {
    console.log(message);
});

api.listener.start();
```