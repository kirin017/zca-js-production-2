# getQR [â](#getqr)

## api.getQR(userId) [â](#api-getqr-userid)

### Parameters [â](#parameters)

* userId `string` | `string[]`

### Return [â](#return)

`Promise<GetQRResponse>`

### Types [â](#types)

ts

```javascript
export type GetQRResponse = {
    [userId: string]: string;
};
```

### Examples [â](#examples)

ts

```javascript
console.log(api.getQR());
```