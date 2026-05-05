# getBizAccount [â](#getbizaccount)

## api.getBizAccount() [â](#api-getbizaccount)

### Parameters [â](#parameters)

### Return [â](#return)

`Promise<GetBizAccountResponse>`

### Types [â](#types)

ts

```javascript
export type GetBizAccountResponse = {
    biz?: {
        desc: string | null;
        cate: BusinessCategory;
        addr: string;
        website: string;
        email: string;
    };
    setting_start_page?: {
        enable_biz_label: number;
        enable_cate: number;
        enable_add: number;
        cta_profile: number;
        /**
         * ÄÆ°á»ng dáº«n tÆ°Æ¡ng Äá»i Äá» xÃ¢y dá»±ng URL danh má»¥c sáº£n pháº©m.
         *
         * vd: https://catalog.zalo.me/${cta_catalog}
         */
        cta_catalog: string | null;
    } | null;
    pkgId: number;
};
```

### Examples [â](#examples)

ts

```javascript
api.getBizAccount()
    .then(console.log)
    .catch(console.error);
```