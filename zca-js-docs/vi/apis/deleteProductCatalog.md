# deleteProductCatalog [â](#deleteproductcatalog)

## api.deleteProductCatalog(payload) [â](#api-deleteproductcatalog-payload)

### Parameters [â](#parameters)

* payload `DeleteProductCatalogPayload`

### Return [â](#return)

`Promise<DeleteProductCatalogResponse>`

### Types [â](#types)

ts

```javascript
export type DeleteProductCatalogPayload = {
    productIds: string | string[];
    catalogId: string;
};

export type DeleteProductCatalogResponse = {
    item: number[];
    version_ls_catalog: number;
    version_catalog: number;
};
```

### Examples [â](#examples)

ts

```javascript
api
    .deleteProductCatalog({
        productIds: ["productId1", "productId2"],
        catalogId: "catalogId1"
    })
    .then(console.log).catch(console.error);
```