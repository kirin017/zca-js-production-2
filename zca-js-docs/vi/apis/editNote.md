# editNote [â](#editnote)

## api.editNote(options, groupId) [â](#api-editnote-options-groupid)

### Parameters [â](#parameters)

* options `EditNoteOptions`
* groupId `string`

### Return [â](#return)

`Promise<EditNoteResponse>`

### Types [â](#types)

ts

```javascript
export type EditNoteOptions = {
    /**
     * tiÃªu Äá»
     */
    title: string;
    /**
     * id ghi chÃº
     */
    topicId: string;
    /**
     * ghim ghi chÃº?
     */
    pinAct?: boolean;
};

export type EditNoteResponse = NoteDetail;
```

### Examples [â](#examples)

ts

```javascript
const groupId = "0000000000000000000";
const topicId = "";
const newTitle = "TiÃªu Äá» má»i"

api
    .editNote(
        {
            topicId: topicId,
            title: newTitle,
            pinAct: true
        },
        groupId
    )
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [NoteDetail](./../models/Board.html)