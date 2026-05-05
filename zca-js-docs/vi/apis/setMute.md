# setMute [â](#setmute)

## api.setMute(params, threadId[, type]) [â](#api-setmute-params-threadid-type)

### Parameters [â](#parameters)

* params `SetMuteParams`
* threadId `string` | `string[]`
* type `ThreadType?`
  + máº·c Äá»nh lÃ  `ThreadType.User`

### Return [â](#return)

`Promise<SetMuteResponse>`

### Types [â](#types)

ts

```javascript
export type SetMuteParams = {
    /**
     * Thá»i gian táº¯t Ã¢m cuá»c trÃ² chuyá»n theo MuteDuration hoáº·c sá» (giÃ¢y)
     */
    duration?: MuteDuration | number;
    action?: MuteAction;
};

export type SetMuteResponse = "";

export enum MuteDuration {
    ONE_HOUR = 3600,
    FOUR_HOURS = 14400,
    FOREVER = -1,
    UNTIL_8AM = "until8AM",
};

export enum MuteAction {
    MUTE = 1,
    UNMUTE = 3,
};
```

### Examples [â](#examples)

ts

```javascript
import { ThreadType, MuteDuration, MuteAction } from "zca-js";

const threadIds = "000000000000000001";

api
    .setMute(
        {
            duration: MuteDuration.FOUR_HOURS,
            action: MuteAction.MUTE
        },
        threadIds,
        ThreadType.Group
    )
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)