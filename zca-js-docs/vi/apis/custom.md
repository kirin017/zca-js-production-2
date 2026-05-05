# custom [â](#custom)

## api.custom<T, K = any>(name, callback) [â](#api-custom-t-k-any-name-callback)

### Parameters [â](#parameters)

* name `string`
* callback `CustomAPICallback<T, K>`

### Return [â](#return)

`void`

### Types [â](#types)

ts

```javascript
export type CustomAPIProps<T, K> = {
    ctx: ContextSession;
    utils: FactoryUtils<T>;
    props: K
};
export type CustomAPICallback<T, K> = (props: CustomAPIProps<T, K>) => T | Promise<T>;
```

### Examples [â](#examples)

XÃ¢y dá»±ng api láº¥y avatar ngÆ°á»i dÃ¹ng.

ts

```javascript
import type { API } from "zca-js";

type GetUserAvatarResponse = string;
type GetUserAvatarProps = {
    uid: string;
};

api.custom<GetUserAvatarResponse, GetUserAvatarProps>("getUserAvatar", async ({ ctx, props, utils }) => {
    const { uid } = props;
    const userInfo = await api.getUserInfo(uid);
    return userInfo.changed_profiles[uid].avatar;
});

type CustomAPI = API & {
    getUserAvatar: (props: GetUserAvatarProps) => Promise<GetUserAvatarResponse>;
};

(api as CustomAPI).getUserAvatar({ uid: "000000000000000000" }).then(console.log);
```