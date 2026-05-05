# getAvatarList [â](#getavatarlist)

## api.getAvatarList() [â](#api-getavatarlist)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetAvatarListResponse>`

### Types [â](#types)

ts

```javascript
export type GetAvatarListResponse = {
    albumId: string;
    nextPhotoId: string;
    hasMore: number;
    photos: {
        photoId: string;
        thumbnail: string;
        url: string;
        bkUrl: string;
    }[];
};
```

### Examples [â](#examples)

ts

```javascript
api.getAvatarList()
    .then(console.log)
    .catch(console.error);
```