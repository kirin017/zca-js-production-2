# updateProfile [â](#updateprofile)

## api.updateProfile(payload) [â](#api-updateprofile-payload)

### Parameters [â](#parameters)

* payload `UpdateProfilePayload`

### Return [â](#return)

`Promise<UpdateProfileResponse>`

### Types [â](#types)

ts

```javascript
export type UpdateProfilePayload = {
    profile: {
        name: string;
        dob: `${string}-${string}-${string}`; // yyyy-mm-dd
        gender: Gender;
    };
    biz?: Partial<{
        cate: BusinessCategory;
        description: string;
        address: string;
        website: string;
        email: string;
    }>;
};

export type UpdateProfileResponse = "";
```

### Examples [â](#examples)

ts

```javascript
import { Gender, BusinessCategory } from "zca-js";

api
    .updateProfile({
        profile: {
            name: "TÃªn TÃ i Khoáº£n",
            dob: "2000-12-22",
            gender: Gender.Male
        },
        // dÃ nh cho zBusiness
        biz: {
            cate: BusinessCategory.TechnologyAndDevices
        }
    })
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [Gender](./../models/Enum.html)
* [BusinessCategory](./../models/ZBusiness.html)