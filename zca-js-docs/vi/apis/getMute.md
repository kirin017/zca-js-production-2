# getMute [â](#getmute)

## api.getMute() [â](#api-getmute)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetMuteResponse>`

### Types [â](#types)

ts

```javascript
export type MuteEntriesInfo = {
    id: string;
    duration: number;
    startTime: number;
    systemTime: number;
    currentTime: number;
    muteMode: number;
};

export type GetMuteResponse = {
    chatEntries: MuteEntriesInfo[];
    groupChatEntries: MuteEntriesInfo[];
};
```

### Examples [â](#examples)

ts

```javascript
api.getMute()
    .then(console.log)
    .catch(console.error);
```