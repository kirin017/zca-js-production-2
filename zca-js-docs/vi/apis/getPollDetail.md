# getPollDetail [â](#getpolldetail)

## api.getPollDetail(pollId) [â](#api-getpolldetail-pollid)

### Parameters [â](#parameters)

* pollId `string`

### Return [â](#return)

`Promise<PollDetailResponse>`

### Types [â](#types)

ts

```javascript
export type PollDetailResponse = PollDetail;
```

### Examples [â](#examples)

ts

```javascript
api.getPollDetail("poll_id_here")
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [PollDetail](./../models/Board.html)