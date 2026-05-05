# updateLabels [â](#updatelabels)

## api.updateLabels(payload) [â](#api-updatelabels-payload)

### Parameters [â](#parameters)

* payload `UpdateLabelsPayload`

### Return [â](#return)

`Promise<UpdateLabelsResponse>`

### Types [â](#types)

ts

```javascript
export type UpdateLabelsPayload = {
    labelData: LabelData[];
    version: number;
};

export type UpdateLabelsResponse = {
    labelData: LabelData[];
    version: number;
    lastUpdateTime: number;
};
```

### Examples [â](#examples)

ts

```javascript
const labels = await api.getLabels();

const updatedLabelData = [...labels.labelData];
updatedLabelData[0].text = "Updated Label";

api.updateLabels({
    labelData: updatedLabelData,
    version: labels.version + 1,
})
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [LabelData](./../models/Label.html)