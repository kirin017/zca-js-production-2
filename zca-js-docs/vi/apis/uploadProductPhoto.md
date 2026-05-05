# uploadProductPhoto [â](#uploadproductphoto)

## api.uploadProductPhoto(payload) [â](#api-uploadproductphoto-payload)

### Parameters [â](#parameters)

* payload `UploadProductPhotoPayload`

### Return [â](#return)

`Promise<UploadProductPhotoResponse>`

### Types [â](#types)

ts

```javascript
export type UploadProductPhotoPayload = {
    file: AttachmentSource;
};

export type UploadProductPhotoResponse = {
    normalUrl: string;
    photoId: string;
    finished: number;
    hdUrl: string;
    thumbUrl: string;
    clientFileId: number;
    chunkId: number;
};
```

### Examples [â](#examples)

ts

```javascript
import { ThreadType } from "zca-js";

const groupId = "000000000000";

api
    .uploadProductPhoto("./product1.jpg")
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [AttachmentSource](./../models/Attachment.html)
* [ThreadType](./../models/Enum.html)