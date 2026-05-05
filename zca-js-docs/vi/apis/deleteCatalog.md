# deleteCatalog [â](#deletecatalog)

## api.deleteCatalog(catalogId) [â](#api-deletecatalog-catalogid)

### Parameters [â](#parameters)

* catalogId `string`

### Return [â](#return)

`Promise<DeleteCatalogResponse>`

### Types [â](#types)

ts

```javascript
export type DeleteCatalogResponse = "";
```

### Examples [â](#examples)

ts

```javascript
api
    .deleteCatalog("catalogId_1")
    .then(console.log).catch(console.error);
```