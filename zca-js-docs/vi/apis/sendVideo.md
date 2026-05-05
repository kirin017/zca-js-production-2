# sendVideo [â](#sendvideo)

## api.sendVideo(options, threadId[, type]) [â](#api-sendvideo-options-threadid-type)

### Parameters [â](#parameters)

* options `SendVideoOptions`
* threadId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<SendVideoResponse>`

### Types [â](#types)

ts

```javascript
export type SendVideoOptions = {
    msg?: string;
    videoUrl: string;
    thumbnailUrl: string;
    duration?: number;
    width?: number;
    height?: number;
    ttl?: number;
};

export type SendVideoResponse = {
    msgId: number;
};
```

### Examples [â](#examples)

ts

```javascript
const options = {
    msg: "Video máº«u",
    videoUrl: "https://example.com/video.mp4",
    thumbtnailUrl: "https://example.com/videoThumbnail.jpg",
    duration: 5000,
    width: 1280;
    height: 720;
};
const threadId = "000000000000000";

api.sendVideo(options, threadId, ThreadType.Group)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)