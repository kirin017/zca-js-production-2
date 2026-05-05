# createNote [â](#createnote)

## api.createNote(options, groupId) [â](#api-createnote-options-groupid)

### Parameters [â](#parameters)

* options `CreateNoteOptions`
  + title `string`
  + pinAct `boolean?`
    - Ghim ghi chÃº, máº·c Äá»nh `false`
* groupId `string`

### Return [â](#return)

`Promise<CreateNoteResponse>`

### Types [â](#types)

ts

```javascript
export type CreateNoteOptions = {
    title: string;
    pinAct?: boolean;
};

export type CreateNoteResponse = NoteDetail;
```

### Examples [â](#examples)

Táº¡p ghi chÃº má»i

ts

```javascript
const groupId = "0000000000000000000";

api.createNote(
    {
        title: "ghi chÃº má»i",
        pinAct: true
    },
    groupId,
)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [NoteDetail](./../models/Board.html)