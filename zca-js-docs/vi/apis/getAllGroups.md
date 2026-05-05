# getAllGroups [â](#getallgroups)

## api.getAllGroups() [â](#api-getallgroups)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetAllGroupsResponse>`

### Types [â](#types)

ts

```javascript
export type GetAllGroupsResponse = {
    version: string;
    gridVerMap: {
        [groupId: string]: string;
    };
};
```

### Examples [â](#examples)

ts

```javascript
api.getAllGroups()
    .then(console.log)
    .catch(console.error);
```