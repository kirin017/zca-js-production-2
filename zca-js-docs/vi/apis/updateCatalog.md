# updateCatalog [â](#updatecatalog)

## api.updateCatalog(payload) [â](#api-updatecatalog-payload)

### Parameters [â](#parameters)

* payload `UpdateCatalogPayload`

### Return [â](#return)

`Promise<UpdateCatalogResponse>`

### Types [â](#types)

ts

```javascript
export type UpdateCatalogPayload = {
    catalogId: string;
    catalogName: string;
};

export type UpdateCatalogResponse = {
    item: CatalogItem;
    version_ls_catalog: number;
    version_catalog: number;
};
```

### Examples [â](#examples)

Cáº­p nháº­t tá»± Äá»ng tráº£ lá»i trong khoáº£ng tá»« 18 giá» Äáº¿n 7 giá» 30 hÃ´m sau

ts

```javascript
api.updateAutoReply({
    catalogId: "catalogId1",
    catalogName: "tÃªn danh má»¥c má»i"
})
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [CatalogItem](./../models/Catalog.html)