# createPoll [â](#createpoll)

## api.createPoll(options, groupId) [â](#api-createpoll-options-groupid)

### Parameters [â](#parameters)

* options `CreatePollOptions`
* groupId `string`

### Return [â](#return)

`Promise<CreatePollResponse>`

### Types [â](#types)

ts

```javascript
export type CreatePollOptions = {
    /**
     * CÃ¢u há»i.
     */
    question: string;
    /**
     * Danh sÃ¡ch cÃ¡c lá»±a chá»n.
     */
    options: string[];
    /**
     * Thá»i háº¡n cá»§a cuá»c bÃ¬nh chá»n, ÄÆ¡n vá» mili giÃ¢y, máº·c Äá»nh 0 (vÃ´ háº¡n).
     */
    expiredTime?: number;
    /**
     * Cho phÃ©p chá»n nhiá»u lá»±a chá»n, máº·c Äá»nh false.
     */
    allowMultiChoices?: boolean;
    /**
     * Cho phÃ©p thÃ nh viÃªn thÃªm lá»±a chá»n, máº·c Äá»nh false.
     */
    allowAddNewOption?: boolean;
    /**
     * áº¨n káº¿t quáº£ cho Äáº¿n khi ngÆ°á»i dÃ¹ng bÃ¬nh chá»n, máº·c Äá»nh false.
     */
    hideVotePreview?: boolean;
    /**
     * áº¨n danh sÃ¡ch ngÆ°á»i bÃ¬nh chá»n, máº·c Äá»nh false.
     */
    isAnonymous?: boolean;
};

export type CreatePollResponse = PollDetail;
```

### Examples [â](#examples)

Táº¡o cuá»c bÃ¬nh chá»n má»i

ts

```javascript
import type { CreatePollOptions } from "zca-js";

const groupId = "0000000000000000000";
const options: CreatePollOptions = {
    question: "Cuá»c bÃ¬nh chá»n má»i!",
    options: [
        "Lá»±a chá»n 1",
        "Lá»±a chá»n 2",
        "Lá»±a chá»n 3"
    ]
}

api.createPoll(options, groupId)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [PollDetail](./../models/Board.html)