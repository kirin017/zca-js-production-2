# updateLang [â](#updatelang)

## api.updateLang(language) [â](#api-updatelang-language)

### Parameters [â](#parameters)

* language `UpdateLangAvailableLanguages`
  + máº·c Äá»nh `UpdateLangAvailableLanguages.VI`

### Return [â](#return)

`Promise<UpdateLangResponse>`

### Types [â](#types)

ts

```javascript
export enum UpdateLangAvailableLanguages {
    VI = "VI",
    EN = "EN",
    MY = "MY",
}

export type UpdateLangResponse = "";
```

### Examples [â](#examples)

ts

```javascript
import { UpdateLangAvailableLanguages } from "zca-js";

api.updateLang(UpdateLangAvailableLanguages.EN)
    .then(console.log)
    .catch(console.error);
```