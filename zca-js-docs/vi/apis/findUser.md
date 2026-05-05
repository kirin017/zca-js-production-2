# findUser [â](#finduser)

## api.findUser(phoneNumber) [â](#api-finduser-phonenumber)

### Parameters [â](#parameters)

* phoneNumber `string`

### Return [â](#return)

`Promise<FindUserResponse>`

### Types [â](#types)

ts

```javascript
export type FindUserResponse = {
    avatar: string;
    cover: string;
    status: string;
    gender: Gender;
    dob: number;
    sdob: string;
    globalId: string;
    bizPkg: ZBusinessPackage;
    uid: string;
    zalo_name: string;
    display_name: string;
};
```

### Examples [â](#examples)

Láº¥y thÃ´ng tin ngÆ°á»i dÃ¹ng qua sá» Äiá»n thoáº¡i `0909090909`

ts

```javascript
api.findUser("0909090909")
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [Gender](./../models/Enum.html)
* [ZBusinessPackage](./../models/ZBusiness.html)