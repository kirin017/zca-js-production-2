# updateHiddenConversPin [â](#updatehiddenconverspin)

## api.updateHiddenConversPin(pin) [â](#api-updatehiddenconverspin-pin)

### Parameters [â](#parameters)

* pin `string`

### Return [â](#return)

`Promise<UpdateHiddenConversPinResponse>`

### Types [â](#types)

ts

```javascript
export type UpdateHiddenConversPinResponse = "";
```

### Examples [â](#examples)

ts

```javascript
api
    .updateHiddenConversPin("9999")
    .then(console.log)
    .catch(console.error);
```