# updateProductCatalog [â](#updateproductcatalog)

## api.updateProductCatalog(payload) [â](#api-updateproductcatalog-payload)

### Parameters [â](#parameters)

* payload `UpdateProductCatalogPayload`

### Return [â](#return)

`Promise<UpdateProductCatalogResponse>`

### Types [â](#types)

ts

```javascript
export type UpdateProductCatalogPayload = {
    catalogId: string;

    productId: string;
    productName: string;
    price: string;
    description: string;
    createTime: number;

    /**
     * Tá»i Äa 5 tá»p, bá» qua náº¿u dÃ¹ng product_photos
     */
    files?: AttachmentSource[];
    /**
     * Danh sÃ¡ch URL áº£nh sáº£n pháº©m, tá»i Äa 5
     *
     * CÃ³ thá» láº¥y URL tá»p thá»§ cÃ´ng vá»i api `uploadProductPhoto`
     */
    product_photos?: string[];
};

export type UpdateProductCatalogResponse = {
    item: ProductCatalogItem;
    version_ls_catalog: number;
    version_catalog: number;
};
```

### Examples [â](#examples)

ts

```javascript
api
    .updateProductCatalog({
        catalogId: "catelog_id",
        productId: "product_id",
        productName: "Sáº£n pháº©m má»i",
        price: "500000",
        description: "ÄÃ¢y lÃ  sáº£n pháº©m má»i",
        files: [
            "./san_pham_moi1.jpg",
            "./san_pham_moi2.jpg"
        ]
    })
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [AttachmentSource](./../models/Attachment.html)
* [ProductCatalogItem](./../models/ProductCatalog.html)