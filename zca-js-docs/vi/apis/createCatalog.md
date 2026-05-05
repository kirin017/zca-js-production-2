# createCatalog [â](#createcatalog)

## api.createCatalog(catalogName) [â](#api-createcatalog-catalogname)

### Parameters [â](#parameters)

* catalogName `string`

### Return [â](#return)

`Promise<CreateCatalogResponse>`

### Types [â](#types)

ts

```javascript
export type CreateCatalogResponse = {
    item: CatalogItem;
    version_ls_catalog: number;
    version_catalog: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.createCatalog("Sáº£n pháº©m Äá»c quyá»n")
    .then(console.log).catch(console.error);
```

### Related [â](#related)

* [CatalogItem](./../models/Catalog.html)