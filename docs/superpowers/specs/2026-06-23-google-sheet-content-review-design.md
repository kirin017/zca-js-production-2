# Google Sheet Content Review Design

Date: 2026-06-23

## Goal

Build a Google Sheet-first content review workflow for rewriting reference posts into new group-specific Zalo content.
Each row represents one planned post for one target group at one date and time. The tool generates one rewritten draft,
stores it back to the sheet, and lets the MKT team approve or edit before anything is saved as final content.

## Approved Direction

Use a Google Sheet as the operating surface. The app reads rows from the sheet, generates rewritten content for rows
that are ready, writes the result back, and later saves approved rows into an internal content library.

This workflow intentionally does not send posts, auto-post to Zalo, or create post queue actions.

## Sheet Model

Required sheet headers:

- `post_date`: scheduled calendar date.
- `post_time`: scheduled time.
- `target_group_name`: group name used for personalization and review.
- `target_group_link`: optional group link or identifier for traceability.
- `target_audience_note`: optional note about the group audience, tone, or angle.
- `source_post_text`: pasted reference post text from another group.
- `rewrite_instruction`: optional operator instruction for tone, length, CTA, or angle.
- `generated_content`: generated rewritten content.
- `generated`: checkbox set after generation succeeds.
- `mkt_ok`: checkbox set by the MKT team after review.
- `final_saved`: checkbox set after the approved content is saved to the internal library.
- `review_note`: notes, validation errors, or revision requests.
- `final_content_id`: internal ID written after final save.

Each row is the source of truth for one scheduled draft until `final_saved` is checked.

## Generation Rules

The source post can be from another person, so generated content must be a new rewrite, not a close copy. The tool should
preserve the useful idea, adapt the framing for the target group, and avoid reusing distinctive sentence structure from
the source post.

Generation creates exactly one draft per row. The generated draft should be ready for MKT review, not multiple A/B
variants.

## Workflow

1. Team enters one row per planned post with schedule, target group, pasted reference post, and optional rewrite notes.
2. The tool reads rows where `generated` is unchecked and generation fields are present: `source_post_text` and
   `target_group_name`.
3. The tool generates one rewritten draft and writes it to `generated_content`.
4. The tool checks `generated` and writes any warning or skipped reason to `review_note`.
5. MKT reviews and edits `generated_content` directly in Google Sheet.
6. MKT checks `mkt_ok` when the final text is approved.
7. The tool reads rows where `mkt_ok` is checked and `final_saved` is unchecked.
8. The tool saves the approved `generated_content` into the internal content library, then writes `final_content_id` and
   checks `final_saved`.

## Components

- Sheet reader: validates required columns and loads eligible rows.
- Row validator: checks source text, schedule, group metadata, and checkbox state.
- Rewrite generator: turns `source_post_text` into one new draft using group context and `rewrite_instruction`.
- Sheet writer: writes generated content, checkbox updates, review notes, final IDs, and errors back to the same row.
- Content library saver: stores only rows that are already approved with `mkt_ok`.

## Error Handling

- Missing `source_post_text`: skip generation and write `review_note`.
- Source text shorter than 80 trimmed characters: skip generation and write `review_note`.
- Missing `target_group_name`: skip generation and write `review_note`.
- Missing `post_date` or `post_time`: allow draft generation, but do not final-save until scheduling fields are
  present.
- `generated` checked but `generated_content` empty: treat as inconsistent and write `review_note`.
- `mkt_ok` checked while `generated_content` is empty: do not final-save.
- Google Sheet read/write failure: stop the run and report the failed operation.
- Content library save failure: leave `final_saved` unchecked and write the error to `review_note`.

## Safety And Non-Goals

- Do not auto-post to Zalo.
- Do not create `post_group` queue actions.
- Do not send messages or invites.
- Do not copy source posts verbatim.
- Do not overwrite MKT edits once `mkt_ok` is checked.
- Do not mark `final_saved` unless the approved content is actually saved.

## Testing And Verification

Use non-credentialed tests for parsing, validation, rewrite request construction, sheet row updates, and final-save
state transitions. Use a dry-run or fixture Google Sheet export for end-to-end verification before touching a live
sheet.

Minimum checks:

- Rows without `source_post_text` are skipped with `review_note`.
- Eligible rows receive `generated_content` and `generated = true`.
- Approved rows save to the content library and receive `final_content_id` plus `final_saved = true`.
- Unapproved rows are never saved as final.
- Existing MKT edits are not overwritten after approval.
