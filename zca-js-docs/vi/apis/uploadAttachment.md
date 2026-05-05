# uploadAttachment [â](#uploadattachment)

## api.uploadAttachment(source, threadId[, type]) [â](#api-uploadattachment-source-threadid-type)

### Parameters [â](#parameters)

* source `AttachmentSource` | `AttachmentSource[]`
* threadId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<UploadAttachmentType>`

### Types [â](#types)

ts

```javascript
export type UploadAttachmentImageResponse = {
    normalUrl: string;
    photoId: string;
    finished: number | boolean;
    hdUrl: string;
    thumbUrl: string;
    clientFileId: number;
    chunkId: number;

    fileType: "image";
    width: number;
    height: number;
    totalSize: number;
    hdSize: number;
};

export type UploadAttachmentVideoResponse = {
    finished: number | boolean;
    clientFileId: number;
    chunkId: number;

    fileType: "video";
    fileUrl: string;
    fileId: string;
    checksum: string;
    totalSize: number;
    fileName: string;
};

export type UploadAttachmentFileResponse = {
    finished: number | boolean;
    clientFileId: number;
    chunkId: number;

    fileType: "others";
    fileUrl: string;
    fileId: string;
    checksum: string;
    totalSize: number;
    fileName: string;
};

export type ImageData = {
    fileName: string;
    totalSize: number | undefined;
    width: number | undefined;
    height: number | undefined;
};

export type FileData = {
    fileName: string;
    totalSize: number;
};

export type UploadAttachmentType = UploadAttachmentImageResponse | UploadAttachmentVideoResponse | UploadAttachmentFileResponse;
export type UploadAttachmentResponse = UploadAttachmentType[];
```

### Examples [â](#examples)

ts

```javascript
import { ThreadType } from "zca-js";

const groupId = "000000000000";

api
    .uploadAttachment(
        [
            "./pic1.jpg",
            "./pic2.jpg",
        ],
        groupId,
        ThreadType.User
    )
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [AttachmentSource](./../models/Attachment.html)
* [ThreadType](./../models/Enum.html)