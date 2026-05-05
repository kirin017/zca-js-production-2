# sendMessage [â](#sendmessage)

## api.sendMessage(message, threadId[, type]) [â](#api-sendmessage-message-threadid-type)

### Parameters [â](#parameters)

* message `string` | `MessageContent`
* threadId `string`
  + Id cá»§a ngÆ°á»i dÃ¹ng/nhÃ³m
* type `ThreadType?`
  + loáº¡i thread: ngÆ°á»i dÃ¹ng/nhÃ³m, máº·c Äá»nh lÃ  ngÆ°á»i dÃ¹ng

### Return [â](#return)

`Promise<SendMessageResponse>`

### Types [â](#types)

ts

```javascript
export type MessageContent = {
    /**
     * Ná»i dung vÄn báº£n
     */
    msg: string;
    /**
     * Äá»nh dáº¡ng ná»i dung vÄn báº£n
     */
    styles?: Style[];
    /**
     * Má»©c Äá» quan trá»ng cá»§a tin nháº¯n
     */
    urgency?: Urgency;
    /**
     * Tin nháº¯n trÃ­ch dáº«n
     */
    quote?: SendMessageQuote;
    /**
     * Äá» cáº­p ngÆ°á»i dÃ¹ng trong nhÃ³m
     */
    mentions?: Mention[];
    /**
     * Tá»p ÄÃ­nh kÃ¨m
     */
    attachments?: AttachmentSource | AttachmentSource[];
    /**
     * Thá»i gian tá»n táº¡i cá»§a tin nháº¯n, mili giÃ¢y
     */
    ttl?: number;
};

export enum TextStyle {
    Bold = "b",
    Italic = "i",
    Underline = "u",
    StrikeThrough = "s",
    Red = "c_db342e",
    Orange = "c_f27806",
    Yellow = "c_f7b503",
    Green = "c_15a85f",
    Small = "f_13",
    Big = "f_18",
    UnorderedList = "lst_1",
    OrderedList = "lst_2",
    Indent = "ind_$",
};

export type Style =
    | {
          start: number; // vá» trÃ­ báº¯t Äáº§u Äá»nh dáº¡ng
          len: number; // Äá» dÃ i vÄn báº£n tÃ­nh tá»« vá» trÃ­ báº¯t Äáº§u
          st: Exclude<TextStyle, TextStyle.Indent>; // Äá»nh dáº¡ng
      }
    | {
          start: number; // vá» trÃ­ báº¯t Äáº§u Äá»nh dáº¡ng
          len: number; // Äá» dÃ i vÄn báº£n tÃ­nh tá»« vá» trÃ­ báº¯t Äáº§u
          st: TextStyle.Indent;
          /**
           * Äá» dÃ i thá»¥c lá»
           */
          indentSize?: number;
      };

export enum Urgency {
    Default,
    Important,
    Urgent,
};

export type Mention = {
    /**
     * vá» trÃ­ báº¯t Äáº§u chuá»i Äá» cáº­p
     */
    pos: number;
    /**
     * Äá» dÃ i chuá»i Äá» cáº­p
     */
    len: number;
    /**
     * id ngÆ°á»i dÃ¹ng cáº§n Äá» cáº­p
     */
    uid: string;
};

export type SendMessageQuote = {
    content: TMessage["content"];
    msgType: TMessage["msgType"];
    propertyExt: TMessage["propertyExt"];

    uidFrom: TMessage["uidFrom"];
    msgId: TMessage["msgId"];
    cliMsgId: TMessage["cliMsgId"];
    ts: TMessage["ts"];
    ttl: TMessage["ttl"];
};

export type SendMessageResult = {
    msgId: number;
};

export type SendMessageResponse = {
    message: SendMessageResult | null;
    attachment: SendMessageResult[];
};
```

### Examples [â](#examples)

Gá»­i tin nháº¯n vÄn báº£n Äáº¿n nhÃ³m

ts

```javascript
import { ThreadType } from "zca-js";

api.sendMessage("Xin chÃ o", "0000000000000000", ThreadType.Group);
```

Gá»­i tin nháº¯n vá»i Äá»nh dáº¡ng vÃ  má»©c Äá» quan trá»ng tÃ¹y chá»nh

ts

```javascript
import { ThreadType, Urgency, TextStyle } from "zca-js";

const text = "TIN QUAN TRá»NG!!!";

api
    .sendMessage(
        {
            msg: text,
            urgency: Urgency.Important,
            styles: [
                {
                    start: 0,
                    len: text.length,
                    st: TextStyle.Bold // in Äáº­m
                },
                {
                    start: 0,
                    len: text.length,
                    st: TextStyle.Red // mÃ u Äá»
                },
                {
                    start: 0,
                    len: text.length,
                    st: TextStyle.Big // cá»¡ chá»¯ lá»n
                }
            ]
        },
        "0000000000000000",
        ThreadType.Group
    )
    .then(console.log)
    .catch(console.error);
```

Gá»­i tin nháº¯n vÄn báº£n vÃ  Äá» cáº­p ngÆ°á»i dÃ¹ng khÃ¡c

ts

```javascript
import { ThreadType } from "zca-js";

api
    .sendMessage(
        {
            msg: "Xin chÃ o @ZCA",
            mentions: [
                {
                    pos: 9,
                    uid: "0000000000000000",
                    len: 4
                }
            ]
        },
        "0000000000000000",
        ThreadType.Group
    )
    .then(console.log)
    .catch(console.error);
```

Gá»­i tin nháº¯n vÄn báº£n kÃ¨m trÃ­ch dáº«n

ts

```javascript
// pháº£n há»i kÃ¨m trÃ­ch dáº«n láº¡i má»i tin nháº¯n cá»§a ngÆ°á»i khÃ¡c
api.listener.on("message", (message) => {
    if (!message.isSelf) {
        api
            .sendMessage(
                {
                    msg: "ok",
                    quote: message
                },
                message.threadId,
                message.type
            )
            .then(console.log)
            .catch(console.error);
    }
});
```

Gá»­i tá»p ÄÃ­nh kÃ¨m

ts

```javascript
import path from "path";

// gá»­i file chá» Äá»nh vÃ o nhÃ³m má»i khi cÃ³ ai nháº¯n "file"
api.listener.on("message", (message) => {
    const isPlainText = typeof message.data.content == "string";
    if (isPlainText && message.data.content == "file") {
        api
            .sendMessage(
                {
                    msg: "",
                    attachments: [path.resolve("./file.txt")]
                },
                message.threadId,
                message.type
            )
            .then(console.log)
            .catch(console.error);
    }
});
```

### Related [â](#related)

* [ThreadType](./../models/Enum.html)
* [AttachmentSource](./../models/Attachment.html)