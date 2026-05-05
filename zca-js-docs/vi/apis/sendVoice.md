# sendVoice [â](#sendvoice)

## api.sendVoice(options, threadId[, type]) [â](#api-sendvoice-options-threadid-type)

### Parameters [â](#parameters)

* options `SendVoiceOptions`
  + voiceUrl `string`
  + ttl `number?`
    - thá»i gian tá»n táº¡i danh thiáº¿p, máº·c Äá»nh lÃ  0 (vÃ´ háº¡n)
* threadId `string`
* type `ThreadType?`
  + loáº¡i thread, máº·c Äá»nh lÃ  ngÆ°á»i dÃ¹ng

### Return [â](#return)

`Promise<SendVoiceResponse>`

### Types [â](#types)

ts

```javascript
export type SendVoiceOptions = {
    voiceUrl: string;
    ttl?: number;
};

export type SendVoiceResponse = {
    msgId: string;
};
```

### Examples [â](#examples)

Gá»­i Äoáº¡n há»i thoáº¡i

ts

```javascript
const userId = "0000000000000001"

api.sendVoice(
    {
        voiceUrl: "https://example.com/voice.mp3"
    },
    userId
)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)