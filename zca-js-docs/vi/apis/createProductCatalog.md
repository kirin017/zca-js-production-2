# createProductCatalog [â](#createproductcatalog)

## api.createProductCatalog(payload) [â](#api-createproductcatalog-payload)

### Parameters [â](#parameters)

* payload `CreateProductCatalogPayload`

### Return [â](#return)

`Promise<CreateProductCatalogResponse>`

### Types [â](#types)

ts

```javascript
export type CreateProductCatalogPayload = {
    /**
     * Id cá»§a danh má»¥c sáº£n pháº©m
     */
    catalogId: string;

    productName: string;
    price: string;
    description: string;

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

export type CreateProductCatalogResponse = {
    item: ProductCatalogItem;
    version_ls_catalog: number;
    version_catalog: number;
};
```

### Examples [â](#examples)

ts

```javascript
api
    .createProductCatalog({
        catalogId: "catelog_id",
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