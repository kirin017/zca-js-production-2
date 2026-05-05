# getProductCatalogList [â](#getproductcataloglist)

## api.getProductCatalogList(payload) [â](#api-getproductcataloglist-payload)

### Parameters [â](#parameters)

* payload `GetProductCatalogListPayload`

### Return [â](#return)

`Promise<GetProductCatalogListResponse>`

### Types [â](#types)

ts

```javascript
export type GetProductCatalogListPayload = {
    catalogId: string;
    /**
     * Máº·c Äá»nh 100
     */
    limit?: number;
    versionCatalog?: number;
    lastProductId?: string;
    /**
     * Máº·c Äá»nh 0
     */
    page?: number;
};

export type GetProductCatalogListResponse = {
    items: ProductCatalogItem[];
    version: number;
    has_more: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.getProductCatalogList({ catalogId: "catalogId1" })
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ProductCatalogItem](./../models/ProductCatalog.html)