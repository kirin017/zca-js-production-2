# changeAccountAvatar [â](#changeaccountavatar)

## api.changeAccountAvatar(avatarSource) [â](#api-changeaccountavatar-avatarsource)

### Parameters [â](#parameters)

* avatarSource `AttachmentSource`

### Return [â](#return)

`Promise<ChangeAccountAvatarResponse>`

### Types [â](#types)

ts

```javascript
export type ChangeAccountAvatarResponse = "";
```

### Examples [â](#examples)

ts

```javascript
api
    .changeAccountAvatar("./newAvatar.jpg")
    .then(console.log).catch(console.error);
```

### Related [â](#related)

* [AttachmentSource](./../models/Attachment.html)