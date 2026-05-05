# createGroup [â](#creategroup)

## api.createGroup(options) [â](#api-creategroup-options)

### Parameters [â](#parameters)

* options `CreateGroupOptions`

### Return [â](#return)

`Promise<CreateGroupResponse>`

### Types [â](#types)

ts

```javascript
export type CreateGroupResponse = {
    groupType: number;
    sucessMembers: string[];
    groupId: string;
    errorMembers: string[];
    error_data: Record<string, unknown>;
};

export type CreateGroupOptions = {
    /**
     * TÃªn nhÃ³m
     */
    name?: string;
    /**
     * Danh sÃ¡ch ID thÃ nh viÃªn nhÃ³m (trá»« báº£n thÃ¢n)
     */
    members: string[];
    /**
     * áº¢nh nhÃ³m (tÃ¹y chá»n)
     */
    avatarSource?: AttachmentSource;
};
```

### Examples [â](#examples)

Táº¡o nhÃ³m má»i

ts

```javascript
// Táº¡o nhÃ³m má»i cÃ¹ng 2 ngÆ°á»i dÃ¹ng khÃ¡c
api.createGroup({
    members: ["0000000000000000002", "0000000000000000003"],
    name: "NhÃ³m Má»i",
    avatarSource: "./avatar.jpg", // hoáº·c dÃ¹ng buffer
})
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [AttachmentSource](./../models/Attachment.html)