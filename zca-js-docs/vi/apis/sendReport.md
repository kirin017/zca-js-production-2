# sendReport [â](#sendreport)

## api.sendReport(options, threadId[, type]) [â](#api-sendreport-options-threadid-type)

### Parameters [â](#parameters)

* options `SendReportOptions`
  + reason `ReportReason`
  + content `string?`
    - Ná»i dung bÃ¡o xáº¥u, chá» cáº§n náº¿u reason lÃ  `ReportReason.Other`
* threadId `string`
* type `ThreadType?`
  + loáº¡i thread, máº·c Äá»nh lÃ  ngÆ°á»i dÃ¹ng

### Return [â](#return)

`Promise<SendReportResponse>`

### Types [â](#types)

ts

```javascript
export enum ReportReason {
    Sensitive = 1,
    Annoy = 2,
    Fraud = 3,
    Other = 0,
}

export type SendReportOptions =
    | {
          reason: ReportReason.Other;
          content: string;
      }
    | {
          reason: Exclude<ReportReason, ReportReason.Other>;
      };

export type SendReportResponse = {
    reportId: string;
};
```

### Examples [â](#examples)

BÃ¡o xáº¥u ngÆ°á»i dÃ¹ng

ts

```javascript
import { ReportReason } from "zca-js";
const userId = "0000000000000001"

api.sendReport(
    {
        reason: ReportReason.Fraud
    },
    userId
)
    .then(console.log)
    .catch(console.error);
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)