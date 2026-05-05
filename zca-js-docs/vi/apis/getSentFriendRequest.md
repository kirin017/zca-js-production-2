# getSentFriendRequest [â](#getsentfriendrequest)

## api.getSentFriendRequest() [â](#api-getsentfriendrequest)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetSentFriendRequestResponse>`

### Types [â](#types)

ts

```javascript
export type SentFriendRequestInfo = {
    userId: string;
    zaloName: string;
    displayName: string;
    avatar: string;
    globalId: string;
    bizPkg: ZBusinessPackage;
    fReqInfo: {
        message: string;
        src: number;
        time: number;
    };
};

export type GetSentFriendRequestResponse = {
    [userId: string]: SentFriendRequestInfo;
};
```

### Examples [â](#examples)

ts

```javascript
api.getSentFriendRequest()
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ZBusinessPackage](./../models/ZBusiness.html)