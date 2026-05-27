# UI/UX Optimization Implementation Plan

## Current Run

Gate: PROCEED - broad frontend improvement with multiple editable regions and browser-verifiable outcomes.

Intent: DELIVER - implement the 3-lane UI/UX optimization in the existing product UI.

Mode: Auto recommended - Parallel agents
Reason: User explicitly requested splitting into agents. Controller owns integration because the UI is a monolithic HTML/JS file.

## Lane Assignments

Lane A - Shell and mobile navigation:

- Simplify mobile account/sidebar presentation.
- Preserve desktop left account rail.
- Improve tabs at small widths.

Lane B - Action hierarchy:

- Make Account tab primary CTA obvious.
- Move advanced Account actions behind progressive disclosure.
- Make Chat toolbar less visually noisy.

Lane C - Advanced disclosure:

- Compact Listener filters.
- Improve technical drawer behavior and advanced/supporting surfaces.
- Keep raw JSON/MCP/data/history clearly secondary.

## Integration Rules

- Preserve route contracts, DOM IDs, and inline handler names.
- Do not run credentialed Zalo integration flows.
- Prefer CSS classes and local markup grouping over frontend architecture rewrites.
- Browser QA must cover `390x844`, `768x1024`, and `1440x900`.

## Verification

- `npm run lint`
- `npm run build:esm`
- `npm run build` if Bun is available; otherwise document the blocker and run the closest npm/manual equivalent available.
- Playwright smoke for `/ui` on Account, Chat, Listener, and Campaign navigation.
