# getCatalogList [â](#getcataloglist)

## api.getCatalogList([payload]) [â](#api-getcataloglist-payload)

### Parameters [â](#parameters)

* payload `GetCatalogListPayload?`

### Return [â](#return)

`Promise<GetCatalogListResponse>`

### Types [â](#types)

ts

```javascript
export type GetCatalogListPayload = {
    /**
     * Máº·c Äá»nh 20
     */
    limit?: number;
    lastProductId?: number;
    /**
     * Máº·c Äá»nh 0
     */
    page?: number;
};

export type GetCatalogListResponse = {
    items: CatalogItem[];
    version: number;
    has_more: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.getCatalogList({ limit: 20, page: 0 })
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [CatalogItem](./../models/Catalog.html)