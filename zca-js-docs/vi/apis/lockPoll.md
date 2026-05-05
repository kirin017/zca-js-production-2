# lockPoll [â](#lockpoll)

## api.lockPoll(pollId) [â](#api-lockpoll-pollid)

### Parameters [â](#parameters)

* pollId `number`

### Return [â](#return)

`Promise<LockPollResponse>`

### Types [â](#types)

ts

```javascript
export type LockPollResponse = "";
```

### Examples [â](#examples)

ts

```javascript
const pollId = 1;
api.lockPoll(pollId)
    .then(console.log)
    .catch(console.error);
```