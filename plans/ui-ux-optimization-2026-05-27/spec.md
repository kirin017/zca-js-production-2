# UI/UX Optimization Spec

Gate: PROCEED - the request is broad, multi-surface, and needs a measurable UX rubric.

Intent: DELIVER - implement the 3-lane UI/UX optimization for the existing `/ui` product surface.

Mode: Auto recommended - Parallel agents
Reason: The user explicitly requested agent split, and the shell, toolbar hierarchy, and advanced disclosure lanes have distinct ownership boundaries.

## Problem

The current UI is visually polished compared with the original baseline, but it is still hard to use because too many account, sync, proxy, export, bot, chat, listener, and campaign actions compete at the same level. The mobile/tablet layout remains technically accessible, but the first screen is consumed by account/sidebar controls and wrapped toolbars before the user reaches the core task.

## Target Users

- Operator managing one or more Zalo accounts.
- Growth/CRM user running campaign, group, lead, queue, and message workflows.
- Technical user using AI/MCP tools and inspecting raw data only when needed.

## Testable Behavior

After optimization, at 390x844, 768x1024, and 1440x900:

- A user can identify the selected account and primary next action within 5 seconds.
- Each primary tab exposes at most one dominant CTA and a compact secondary action menu.
- Advanced or destructive actions are not visually equal to routine actions.
- The active workflow starts above the fold on mobile without the sidebar consuming more than roughly 25% of the viewport.
- No page-level horizontal overflow appears; wide tables and raw JSON scroll inside their own panels.

## Sprint Breakdown

1. Navigation and shell simplification.
2. Account manager toolbar hierarchy.
3. Mobile-first account selector and tab layout.
4. Progressive disclosure for advanced tools, proxy, exports, raw JSON, and destructive actions.
5. Workflow-specific empty states and CTA language.
6. Browser QA and final polish.

## Parallelization Strategy

Implementation parallelism: Parallel lanes
Reason: The main UX concerns can be split by surface with clear file/DOM ownership, then integrated through shared CSS tokens and toolbar conventions.

Can parallelize: yes

Implementation lanes:

- Lane A: App shell, sidebar, mobile navigation, account selector. Owner boundary: `server/src/ui.ts` header/sidebar/tab CSS and markup.
- Lane B: Account manager and message/chat toolbars. Owner boundary: `panel-manage`, `panel-messages`, `panel-chat` toolbar markup/classes.
- Lane C: Campaign/listener/data advanced disclosure. Owner boundary: `panel-phase1`, `panel-listener`, `panel-data`, drawer/modal behavior.

Sequential dependencies:

- Agree on shared button/action hierarchy before lane work.
- Keep DOM IDs and existing handlers stable.
- Merge lanes only after responsive smoke checks pass independently.

Verification:

- Per lane: browser smoke at 390x844 and 1440x900 for the touched tab.
- Final: browser smoke at 390x844, 768x1024, 1440x900 across Account, Messages, Campaign, Chat, Listener.
- Static: lint and build commands allowed by repo constraints.

Recommended Phase 3 Agent Split Gate input: Spawn
Reason: Implementation can be split safely after this planning pass because each lane has distinct UI regions and acceptance criteria.

## Phase 3 Agent Split

Agent split: Spawn
Reason: User requested agents and each lane has a bounded responsibility. Controller owns integration into the monolithic `server/src/ui.ts`, conflict resolution, final browser QA, and docs.

Lane A agent:

- Ownership: app shell, sidebar, mobile navigation, selected-account presentation.
- Files: `server/src/ui.ts`.

Lane B agent:

- Ownership: Account Manager and Chat toolbar action hierarchy.
- Files: `server/src/ui.ts`.

Lane C agent:

- Ownership: Listener filter disclosure and technical/advanced drawer ergonomics.
- Files: `server/src/ui.ts`.
