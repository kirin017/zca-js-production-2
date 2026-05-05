# parseLink [â](#parselink)

## api.parseLink(link) [â](#api-parselink-link)

### Parameters [â](#parameters)

* link `string`

### Return [â](#return)

`Promise<ParseLinkResponse>`

### Types [â](#types)

ts

```javascript
export type ParseLinkErrorMaps = Record<string, number>;

export type ParseLinkResponse = {
    data: {
        thumb: string;
        title: string;
        desc: string;
        src: string;
        href: string;
        media: {
            type: number;
            count: number;
            mediaTitle: string;
            artist: string;
            streamUrl: string;
            stream_icon: string;
        };
        stream_icon: string;
    };
    error_maps: ParseLinkErrorMaps;
};
```

### Examples [â](#examples)

ts

```javascript
api.parseLink("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    .then(console.log)
    .catch(console.error);
```