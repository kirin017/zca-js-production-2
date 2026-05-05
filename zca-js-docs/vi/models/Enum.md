# Enum [â](#enum)

ts

```javascript
export enum ThreadType {
    User,
    Group,
}

export enum DestType {
    Group = 1,
    User = 3,
    Page = 5,
}

export enum Gender {
    Male = 0,
    Female = 1,
}

/**
 * @note Bank codes list after Mitm on Mobile and Bank's supported by Zalo
 * @documents https://developers.zalo.me/docs/zalo-notification-service/phu-luc/danh-sach-bin-code - docs missing bin code and short_name bank
 */
export enum BinBankCard {
    /**
     * NH TMCP An BÃ¬nh
     */
    ABBank = 970425,
    /**
     * NH TMCP Ã ChÃ¢u
     */
    ACB = 970416,
    /**
     * NH NÃ´ng nghiá»p vÃ  PhÃ¡t triá»n NÃ´ng thÃ´n Viá»t Nam
     */
    Agribank = 970405,
    /**
     * NH TMCP Äáº§u tÆ° vÃ  PhÃ¡t triá»n Viá»t Nam
     */
    BIDV = 970418,
    /**
     * NH TMCP Báº£n Viá»t
     */
    BVBank = 970454,
    /**
     * NH TMCP Báº¯c Ã
     */
    BacA_Bank = 970409,
    /**
     * NH TMCP Báº£o Viá»t
     */
    BaoViet_Bank = 970438,
    /**
     * NH sá» CAKE by VPBank - TMCP Viá»t Nam Thá»nh VÆ°á»£ng
     */
    CAKE = 546034,
    /**
     * NH ThÆ°Æ¡ng máº¡i TNHH MTV XÃ¢y dá»±ng Viá»t Nam
     */
    CB_Bank = 970444,
    /**
     * NH TNHH MTV CIMB Viá»t Nam
     */
    CIMB_Bank = 422589,
    /**
     * NH Há»£p tÃ¡c xÃ£ Viá»t Nam
     */
    Coop_Bank = 970446,
    /**
     * NH TNHH MTV PhÃ¡t triá»n Singapore - CN TP. Há» ChÃ­ Minh
     */
    DBS_Bank = 796500,
    /**
     * NH TMCP ÄÃ´ng Ã
     */
    DongA_Bank = 970406,
    /**
     * NH TMCP Xuáº¥t Nháº­p kháº©u Viá»t Nam
     */
    Eximbank = 970431,
    /**
     * NH TMCP Dáº§u khÃ­ ToÃ n cáº§u
     */
    GPBank = 970408,
    /**
     * NH TMCP PhÃ¡t triá»n TP. Há» ChÃ­ Minh
     */
    HDBank = 970437,
    /**
     * NH TNHH MTV HSBC (Viá»t Nam)
     */
    HSBC = 458761,
    /**
     * NH TNHH MTV Hong Leong Viá»t Nam
     */
    HongLeong_Bank = 970442,
    /**
     * NH CÃ´ng nghiá»p HÃ n Quá»c - CN TP. Há» ChÃ­ Minh
     */
    IBK_HCM = 970456,
    /**
     * NH CÃ´ng nghiá»p HÃ n Quá»c - CN HÃ  Ná»i
     */
    IBK_HN = 970455,
    /**
     * NH TNHH Indovina
     */
    Indovina_Bank = 970434,
    /**
     * NH Äáº¡i chÃºng TNHH Kasikornbank - CN TP. Há» ChÃ­ Minh
     */
    KBank = 668888,
    /**
     * NH TMCP KiÃªn Long
     */
    KienlongBank = 970452,
    /**
     * NH Kookmin - CN TP. Há» ChÃ­ Minh
     */
    Kookmin_Bank_HCM = 970463,
    /**
     * NH Kookmin - CN HÃ  Ná»i
     */
    Kookmin_Bank_HN = 970462,
    /**
     * NH TMCP Lá»c PhÃ¡t Viá»t Nam
     */
    LPBank = 970449,
    /**
     * NH TMCP QuÃ¢n Äá»i
     */
    MB_Bank = 970422,
    /**
     * NH TMCP HÃ ng Háº£i
     */
    MSB = 970426,
    /**
     * NH TMCP Quá»c DÃ¢n
     */
    NCB = 970419,
    /**
     * NH TMCP Nam Ã
     */
    Nam_A_Bank = 970428,
    /**
     * NH Nonghyup - CN HÃ  Ná»i
     */
    NongHyup_Bank = 801011,
    /**
     * NH TMCP PhÆ°Æ¡ng ÄÃ´ng
     */
    OCB = 970448,
    /**
     * NH ThÆ°Æ¡ng máº¡i TNHH MTV Äáº¡i DÆ°Æ¡ng
     */
    Ocean_Bank = 970414,
    /**
     * NH TMCP Thá»nh vÆ°á»£ng vÃ  PhÃ¡t triá»n
     */
    PGBank = 970430,
    /**
     * NH TMCP Äáº¡i ChÃºng Viá»t Nam
     */
    PVcomBank = 970412,
    /**
     * NH TNHH MTV Public Viá»t Nam
     */
    Public_Bank_Vietnam = 970439,
    /**
     * NH TMCP SÃ i GÃ²n
     */
    SCB = 970429,
    /**
     * NH TMCP SÃ i GÃ²n - HÃ  Ná»i
     */
    SHB = 970443,
    /**
     * NH TMCP SÃ i GÃ²n ThÆ°Æ¡ng TÃ­n
     */
    Sacombank = 970403,
    /**
     * NH TMCP SÃ i GÃ²n CÃ´ng ThÆ°Æ¡ng
     */
    Saigon_Bank = 970400,
    /**
     * NH TMCP ÄÃ´ng Nam Ã
     */
    SeABank = 970440,
    /**
     * NH TNHH MTV Shinhan Viá»t Nam
     */
    Shinhan_Bank = 970424,
    /**
     * NH TNHH MTV Standard Chartered Bank Viá»t Nam
     */
    Standard_Chartered_Vietnam = 970410,
    /**
     * NH sá» TNEX
     */
    TNEX = 9704261,
    /**
     * NH TMCP TiÃªn Phong
     */
    TPBank = 970423,
    /**
     * NH TMCP Ká»¹ thÆ°Æ¡ng Viá»t Nam
     */
    Techcombank = 970407,
    /**
     * NH sá» Timo by Báº£n Viá»t Bank
     */
    Timo = 963388,
    /**
     * NH sá» UBank by VPBank
     */
    UBank = 546035,
    /**
     * NH United Overseas Bank Viá»t Nam
     */
    United_Overseas_Bank_Vietnam = 970458,
    /**
     * NH TMCP Quá»c táº¿ Viá»t Nam
     */
    VIB = 970441,
    /**
     * NH TMCP Viá»t Nam Thá»nh VÆ°á»£ng
     */
    VPBank = 970432,
    /**
     * NH LiÃªn doanh Viá»t - Nga
     */
    VRB = 970421,
    /**
     * NH TMCP Viá»t Ã
     */
    VietABank = 970427,
    /**
     * NH TMCP Viá»t Nam ThÆ°Æ¡ng TÃ­n
     */
    VietBank = 970433,
    /**
     * NH TMCP Ngoáº¡i ThÆ°Æ¡ng Viá»t Nam
     */
    Vietcombank = 970436,
    /**
     * NH TMCP CÃ´ng thÆ°Æ¡ng Viá»t Nam
     */
    VietinBank = 970415,
    /**
     * NH TNHH MTV Woori Viá»t Nam
     */
    Woori_Bank = 970457,
}
```