# updateGroupSettings [â](#updategroupsettings)

## api.updateGroupSettings(options, groupId) [â](#api-updategroupsettings-options-groupid)

### Parameters [â](#parameters)

* options `UpdateGroupSettingsOptions`
* groupId `string`

### Return [â](#return)

`Promise<UpdateGroupSettingsResponse>`

### Types [â](#types)

ts

```javascript
export type UpdateGroupSettingsOptions = {
    /**
     * KhÃ´ng cho phÃ©p thÃ nh viÃªn thay Äá»i tÃªn vÃ  áº£nh Äáº¡i diá»n nhÃ³m
     */
    blockName?: boolean;
    /**
     * ÄÃ¡nh dáº¥u tin nháº¯n tá»« trÆ°á»ng/phÃ³ nhÃ³m
     */
    signAdminMsg?: boolean;
    /**
     * KhÃ´ng cho phÃ©p thÃ nh viÃªn ghim tin nháº¯n, ghi chÃº, bÃ¬nh chá»n lÃªn Äáº§u há»i thoáº¡i
     */
    setTopicOnly?: boolean;
    /**
     * Cho phÃ©p thÃ nh viÃªn má»i Äá»c tin nháº¯n gáº§n nháº¥t
     */
    enableMsgHistory?: boolean;
    /**
     * Cháº¿ Äá» phÃª duyá»t thÃ nh viÃªn má»i
     */
    joinAppr?: boolean;
    /**
     * KhÃ´ng cho phÃ©p thÃ nh viÃªn táº¡o má»i ghi chÃº, nháº¯c háº¹n
     */
    lockCreatePost?: boolean;
    /**
     * KhÃ´ng cho phÃ©p thÃ nh viÃªn táº¡o má»i bÃ¬nh chá»n
     */
    lockCreatePoll?: boolean;
    /**
     * KhÃ´ng cho phÃ©p thÃ nh viÃªn gá»­i tin nháº¯n
     */
    lockSendMsg?: boolean;
    /**
     * KhÃ´ng cho phÃ©p thÃ nh viÃªn xem Äáº§y Äá»§ danh sÃ¡ch thÃ nh viÃªn (cho cá»ng Äá»ng)
     */
    lockViewMember?: boolean;
};

export type UpdateGroupSettingsResponse = "";
```

### Examples [â](#examples)

ts

```javascript
api
    .updateGroupSettings(
        {
            lockViewMember: true
        },
        "0000000000000000000"
    )
    .then(console.log)
    .catch(console.error);
```