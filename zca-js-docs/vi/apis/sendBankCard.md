# sendBankCard [â](#sendbankcard)

## api.sendBankCard(payload, threadId[, type]) [â](#api-sendbankcard-payload-threadid-type)

### Parameters [â](#parameters)

* payload `SendBankCardPayload`
* threadId `string`
* type `ThreadType?`
  + máº·c Äá»nh `ThreadType.User`

### Return [â](#return)

`Promise<SendBankCardResponse>`

### Types [â](#types)

ts

```javascript
export type SendBankCardPayload = {
    binBank: BinBankCard;
    numAccBank: string;
    nameAccBank?: string;
};

export type SendBankCardResponse = "";
```

### Examples [â](#examples)

ts

```javascript
import { ThreadType, BinBankCard } from "zca-js";

const groupId = "000000000000000";

api
    .sendBankCard(
        {
            binBank: BinBankCard.Techcombank,
            numAccBank: "19038393966015",
            nameAccBank: "TO CHAU TRI DUNG"
        },
        groupId,
        ThreadType.Group
    )
    .then(console.log).catch(console.error);
```

### Related [â](#related)

* [ThreadType, BinBankCard](./../models/Enum.html)