# getUserInfo [â](#getuserinfo)

## api.getUserInfo(userId) [â](#api-getuserinfo-userid)

### Parameters [â](#parameters)

* userId `string`

### Return [â](#return)

`Promise<UserInfoResponse>`

### Types [â](#types)

ts

```javascript
export type ProfileInfo = User;

export type UserInfoResponse = {
    unchanged_profiles: Record<string, unknown>;
    phonebook_version: number;
    changed_profiles: Record<string, ProfileInfo>;
};
```

### Examples [â](#examples)

Láº¥y thÃ´ng tin cá»§a ngÆ°á»i dÃ¹ng

ts

```javascript
const userId = "0000000000000000001";
api.getUserInfo(userId)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [User](./../models/User.html)