# Frontend Product UX Plan

## Product Understanding

The app is an operations console for `zca-js`: it lets operators connect Zalo accounts, test Zalo API methods, listen to account events, chat with AI using MCP tools, manage account/session data, and run Phase 1 growth/CRM workflows.

## Target Users

- Developers validating `zca-js` API methods.
- Operators managing multiple Zalo accounts.
- Growth/CRM users running friend, group, message, and lead workflows.
- Technical users connecting Zalo/PayOS MCP tools to Chat AI.

## Core Journeys

- Connect account: open login modal, choose cookie or QR, select proxy if needed, confirm account appears in sidebar.
- Test API: choose account, find method, inspect hint/mock args, send request, copy response, review history.
- Monitor Zalo: choose account, connect listener, filter events, inspect payloads.
- Use AI: choose account, connect MCP, ask a task, inspect tool calls, save/export detected datasets.
- Operate Phase 1: inspect dashboard, import leads/groups, create queues, run actions, review notifications and CRM sync.
- Manage accounts: refresh status, update friends/groups, change proxy, control bot, export data.

## Most Important Screens

1. `/ui` API tester.
2. `/ui` Chat AI.
3. `/ui` Phase 1 dashboard/queue.
4. `/ui` account manager.
5. Login modal and account sidebar.
6. Compact QR AI console.

## Desired Product Feeling

Modern SaaS operations console: dense but organized, calm dark theme, clear hierarchy, confident primary actions, fast scanning, and enough polish to feel production-ready.

## Design Direction

- Dark neutral foundation with blue/indigo primary actions and emerald success states.
- Use compact but comfortable spacing for operational density.
- Prefer panels, section headers, status chips, and responsive split views over decorative hero layouts.
- Keep cards at moderate radius with subtle borders and shadows.
- Use clear empty/error/loading states that explain what to do next.

## UI Style Guide

- Typography: system UI for app text; monospace only for method names, JSON, IDs, and code.
- Navigation: sticky header, responsive horizontal tabs, stable account sidebar.
- Cards: single-level surfaces with clear section headers.
- Buttons: primary, secondary, danger, ghost, and disabled states.
- Forms: full-width inputs on mobile, consistent labels, visible focus rings.
- Tables: sticky headers, horizontal scroll containers, dense but readable row spacing.
- Drawers/modals: constrained width, scrollable body, clear close action.

## Information Architecture Improvements

- Make the product identity broader than "REST Tester"; the app is a Zalo Operations Console.
- Keep account/proxy concerns in the sidebar.
- Keep top-level tabs, but make them scrollable and consistent across viewports.
- Treat Phase 1 subtabs as a secondary nav group.
- Keep data/history as supporting workflows, not hidden utilities.

## Navigation Improvements

- Add mobile shell affordances through CSS: horizontal tab scrolling, wrapped toolbars, mobile stacked panes.
- Increase tap targets for nav/actions.
- Preserve keyboard access with focus-visible styles.
- Ensure drawers and modals fit mobile viewport.

## Activation Moments

- First successful account login.
- First successful API call with readable response.
- First Chat AI answer using MCP tools.
- First listener event received.
- First Phase 1 queue created/exported.

## UX Risks

- Operational density can overwhelm new users; empty states and section descriptions should reduce ambiguity.
- Some actions mutate Zalo data; destructive/danger actions need consistent visual weight.
- Credentialed features cannot be fully verified without real account credentials.
- Tailwind CDN and inline HTML limit long-term component maintainability.
