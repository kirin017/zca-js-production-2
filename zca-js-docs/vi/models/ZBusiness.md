# ZBusiness [â](#zbusiness)

### Model [â](#model)

ts

```javascript
export type ZBusinessPackage = {
    label?: Record<string, string> | null;
    pkgId: number;
};

export enum BusinessCategory {
    Other = 0,
    RealEstate = 1,
    TechnologyAndDevices = 2,
    TravelAndHospitality = 3,
    EducationAndTraining = 4,
    ShoppingAndRetail = 5,
    CosmeticsAndBeauty = 6,
    RestaurantAndCafe = 7,
    AutoAndMotorbike = 8,
    FashionAndApparel = 9,
    FoodAndBeverage = 10,
    MediaAndEntertainment = 11,
    InternalCommunications = 12,
    Transportation = 13,
    Telecommunications = 14,
}

export const BusinessCategoryName: Record<BusinessCategory, string> = {
    [BusinessCategory.Other]: "Dá»ch vá»¥ khÃ¡c (KhÃ´ng hiá»n thá»)",
    [BusinessCategory.RealEstate]: "Báº¥t Äá»ng sáº£n",
    [BusinessCategory.TechnologyAndDevices]: "CÃ´ng nghá» & Thiáº¿t bá»",
    [BusinessCategory.TravelAndHospitality]: "Du lá»ch & LÆ°u trÃº",
    [BusinessCategory.EducationAndTraining]: "GiÃ¡o dá»¥c & ÄÃ o táº¡o",
    [BusinessCategory.ShoppingAndRetail]: "Mua sáº¯m & BÃ¡n láº»",
    [BusinessCategory.CosmeticsAndBeauty]: "Má»¹ pháº©m & LÃ m Äáº¹p",
    [BusinessCategory.RestaurantAndCafe]: "NhÃ  hÃ ng & QuÃ¡n",
    [BusinessCategory.AutoAndMotorbike]: "Ã tÃ´ & Xe mÃ¡y",
    [BusinessCategory.FashionAndApparel]: "Thá»i trang & May máº·c",
    [BusinessCategory.FoodAndBeverage]: "Thá»±c pháº©m & Äá» uá»ng",
    [BusinessCategory.MediaAndEntertainment]: "Truyá»n thÃ´ng & Giáº£i trÃ­",
    [BusinessCategory.InternalCommunications]: "Truyá»n thÃ´ng ná»i bá»",
    [BusinessCategory.Transportation]: "Váº­n táº£i",
    [BusinessCategory.Telecommunications]: "Viá»n thÃ´ng",
};
```

### Related [â](#related)

* [ThreadType](./Enum.html)