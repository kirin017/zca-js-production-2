# getLabels [â](#getlabels)

## api.getLabels() [â](#api-getlabels)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetLabelsResponse>`

### Types [â](#types)

ts

```javascript
export type GetLabelsResponse = {
    labelData: LabelData[];
    version: number;
    lastUpdateTime: number;
}
```

### Examples [â](#examples)

ts

```javascript
api.getLabels()
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [LabelData](./../models/Label.html)