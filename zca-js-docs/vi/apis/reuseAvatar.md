# reuseAvatar [â](#reuseavatar)

## api.reuseAvatar(photoId) [â](#api-reuseavatar-photoid)

### Parameters [â](#parameters)

* photoId `string`

### Return [â](#return)

`Promise<ReuseAvatarResponse>`

### Types [â](#types)

ts

```javascript
export type ReuseAvatarResponse = null;
```

### Examples [â](#examples)

Sá»­ dá»¥ng lai avatar thá»© 2 trong danh sÃ¡ch

ts

```javascript
const avatarList = await api.getAvatarList();
const photoId = avatarList.photos[1].photoId;

api.reuseAvatar(photoId)
    .then(console.log)
    .catch(console.error);
```