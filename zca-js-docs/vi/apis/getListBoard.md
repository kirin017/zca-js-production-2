# getListBoard [â](#getlistboard)

## api.getListBoard(options, groupId) [â](#api-getlistboard-options-groupid)

### Parameters [â](#parameters)

* options `ListBoardOptions`
* groupId `string`

### Return [â](#return)

`Promise<GetListBoardResponse>`

### Types [â](#types)

ts

```javascript
export type ListBoardOptions = {
    /**
     * Máº·c Äá»nh 1
     */
    page?: number;
    /**
     * Máº·c Äá»nh 20
     */
    count?: number;
};

export type BoardItem = {
    boardType: BoardType;
    data: PollDetail | NoteDetail | PinnedMessageDetail;
};

export type GetListBoardResponse = {
    items: BoardItem[];
    count: number;
};
```

### Examples [â](#examples)

ts

```javascript
const groupId = "0000000000000000";
api.getListBoard({}, groupId)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [NoteDetail, PinnedMessageDetail, PollDetail, BoardItem](./../models/Board.html)