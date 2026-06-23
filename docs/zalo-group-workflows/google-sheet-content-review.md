# Google Sheet Content Review Workflow

## Purpose

This workflow helps the MKT team prepare Zalo group posts from reference posts found in other groups. The tool creates
one rewritten draft per Sheet row, writes the draft back to Google Sheet, and saves approved rows to the internal
content library.

It does not post to Zalo, create `post_group` queue actions, send messages, or send invites.

## Required Sheet Columns

Use these headers exactly:

```text
post_date
post_time
target_group_name
target_group_link
target_audience_note
source_post_text
rewrite_instruction
generated_content
generated
mkt_ok
final_saved
review_note
final_content_id
```

## Row Lifecycle

1. Add one row for one planned post in one target group.
2. Paste the reference post into `source_post_text`.
3. Fill `target_group_name`.
4. Fill `post_date` and `post_time` when the planned schedule is known.
5. Run generation for rows where `generated` is unchecked.
6. Review and edit `generated_content` in the Sheet.
7. Check `mkt_ok` only after MKT approves the final content.
8. Run final save for rows where `mkt_ok` is checked and `final_saved` is unchecked.

## Generation Endpoint

POST `/content-review/rows/generate`

```json
{
  "rows": [
    {
      "rowNumber": 2,
      "values": {
        "post_date": "2026-06-24",
        "post_time": "09:30",
        "target_group_name": "Nhom an lanh",
        "target_group_link": "https://zalo.me/g/example",
        "target_audience_note": "Me bim quan tam suc khoe",
        "source_post_text": "Paste source post here",
        "rewrite_instruction": "Giong than thien, co CTA binh luan",
        "generated_content": "",
        "generated": false,
        "mkt_ok": false,
        "final_saved": false
      }
    }
  ]
}
```

## Final Save Endpoint

POST `/content-review/rows/finalize`

Rows are saved only when:

- `mkt_ok` is checked.
- `final_saved` is unchecked.
- `generated_content` has text.
- `post_date` has a value.
- `post_time` has a value.

## Optional Sheet Write-Back

Set `writeBack` to `true` and pass a Sheet webhook:

```json
{
  "writeBack": true,
  "sheet": {
    "webhookUrl": "https://script.google.com/macros/s/AKfycbxExampleContentReviewWebhook/exec",
    "spreadsheetId": "sheet-id",
    "sheetName": "Content Review"
  },
  "rows": []
}
```

The Apps Script webhook receives:

```json
{
  "spreadsheetId": "sheet-id",
  "sheetName": "Content Review",
  "updates": [
    { "rowNumber": 2, "header": "generated_content", "value": "Draft text" },
    { "rowNumber": 2, "header": "generated", "value": true }
  ]
}
```

## Safety Rules

- Do not regenerate rows after MKT approval.
- Do not overwrite `generated_content` when it already has text.
- Do not mark `final_saved` unless the content library save succeeds.
- Keep `source_post_text` as reference material only; generated content must be a new original rewrite.
