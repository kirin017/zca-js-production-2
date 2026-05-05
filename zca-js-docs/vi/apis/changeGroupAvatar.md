# changeGroupAvatar [â](#changegroupavatar)

## api.changeGroupAvatar(avatarPath, groupId) [â](#api-changegroupavatar-avatarpath-groupid)

### Parameters [â](#parameters)

* avatarSource `AttachmentSource`
* groupId `string`

### Return [â](#return)

`Promise<ChangeGroupAvatarResponse>`

### Types [â](#types)

ts

```javascript
export type ChangeGroupAvatarResponse = "";
```

### Examples [â](#examples)

Cáº­p nháº­t áº£nh nhÃ³m

ts

```javascript
// Vá»i Buffer

async function getBufferFromUrl(url: string) {
    return fetch(url)
        .then((response) => {
            if (!response.ok) {
                throw new Error("Lá»i");
            }
            return response.arrayBuffer();
        })
        .then((buffer) => {
            return Buffer.from(buffer);
        });
}

const avatarURL = "https://placehold.co/400";
const avatarBuffer = await getBufferFromUrl(avatarURL);

const groupId = "0000000000000000000";
api
    .changeGroupAvatar(
        {
            data: avatarBuffer,
            filename: "avatar.jpg",
            metadata: {
                totalSize: avatarBuffer.length,
                width: 400,
                height: 400
            }
        },
        groupId
    )
    .then(console.log).catch(console.error);


// Vá»i ÄÆ°á»ng dáº«n tá»i file

const groupId = "0000000000000000000";
api
    .changeGroupAvatar("./avatar.jpg", "0000000000000000000")
    .then(console.log).catch(console.error);
```

### Related [â](#related)

* [AttachmentSource](./../models/Attachment.html)