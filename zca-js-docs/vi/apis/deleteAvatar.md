# deleteAvatar [â](#deleteavatar)

## api.deleteAvatar(photoId) [â](#api-deleteavatar-photoid)

### Parameters [â](#parameters)

* photoId `string` | `string[]`

### Return [â](#return)

`Promise<DeleteAvatarResponse>`

### Types [â](#types)

ts

```javascript
export type DeleteAvatarResponse = {
    delPhotoIds: string[];
    errMap: {
        [key: string]: {
            err: number;
        };
    };
};
```

### Examples [â](#examples)

ts

```javascript
api
    .deleteAvatar(["photoId_1", "photoId_2"])
    .then(console.log).catch(console.error);
```