# getAliasList [â](#getaliaslist)

## api.getAliasList([count, page]) [â](#api-getaliaslist-count-page)

### Parameters [â](#parameters)

* count `number?`
  + máº·c Äá»nh 100
* page `number?`
  + máº·c Äá»nh 1

### Return [â](#return)

`Promise<GetAliasListResponse>`

### Types [â](#types)

ts

```javascript
export type GetAliasListResponse = {
    items: {
        userId: string;
        alias: string;
    }[];
    updateTime: string;
};
```

### Examples [â](#examples)

ts

```javascript
api.getAliasList()
    .then(console.log)
    .catch(console.error);
```