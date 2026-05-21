# Frontend Redesign Tasks

## Phase 1 - Foundation

Task: App shell redesign

- Files: `server/src/ui.ts`, `ui/public/index.html`
- Objective: Modernize header, navigation, sidebar, panels, and global tokens.
- Acceptance criteria: Product identity is clear, tabs are responsive, sidebar does not break mobile, focus states are visible.
- Risk: Medium.
- Dependencies: Audit and design system docs.

Task: Shared visual tokens and utilities

- Files: `server/src/ui.ts`, `ui/public/index.html`, `docs/DESIGN_SYSTEM.md`
- Objective: Add consistent color, spacing, radius, shadows, button, input, card, table, drawer, modal, empty-state styles.
- Acceptance criteria: Existing pages share one visual language without a new framework.
- Risk: Low.
- Dependencies: App shell redesign.

## Phase 2 - Core Pages

Task: API tester polish

- Files: `server/src/ui.ts`
- Objective: Improve method picker, argument editor, response viewer, and history readability.
- Acceptance criteria: Default workflow is easier to scan and works on desktop/tablet/mobile.
- Risk: Medium.
- Dependencies: Foundation tokens.

Task: Chat AI and MCP polish

- Files: `server/src/ui.ts`, `ui/public/index.html`
- Objective: Improve chat empty states, message bubbles, agent status, tool call cards, and tools drawer.
- Acceptance criteria: Chat looks production-ready and tool details remain inspectable.
- Risk: Medium.
- Dependencies: Foundation tokens.

Task: Account manager and Phase 1 polish

- Files: `server/src/ui.ts`
- Objective: Standardize cards, forms, tables, queues, dashboard widgets, and operational actions.
- Acceptance criteria: Dense workflows remain functional but visually consistent.
- Risk: Medium.
- Dependencies: Foundation tokens.

## Phase 3 - UX States

Task: Empty/loading/error states

- Files: `server/src/ui.ts`, `ui/public/index.html`
- Objective: Add reusable empty state styling and improve prominent empty/loading/error messages.
- Acceptance criteria: Account, chat, listener, tools, data, and history empty states look intentional.
- Risk: Low.
- Dependencies: Core page polish.

Task: Responsive behavior

- Files: `server/src/ui.ts`, `ui/public/index.html`
- Objective: Add mobile/tablet media rules for shell, tabs, split panes, modals, drawers, tables, and input bars.
- Acceptance criteria: No horizontal page overflow at 390px, primary actions remain available, tables scroll intentionally.
- Risk: Medium.
- Dependencies: Core page polish.

## Phase 4 - Polish

Task: Micro-interactions and accessibility

- Files: `server/src/ui.ts`, `ui/public/index.html`
- Objective: Add hover/focus states, reduced-motion support, smoother drawer/modal transitions, better tap targets.
- Acceptance criteria: Keyboard focus is visible and UI feels responsive without excessive motion.
- Risk: Low.
- Dependencies: Responsive behavior.

Task: Final QA and report

- Files: `docs/FRONTEND_REDESIGN_REPORT.md`, `docs/FRONTEND_FINAL_REPORT.md`
- Objective: Run lint/build/browser checks, document coverage and limitations.
- Acceptance criteria: Reports include changed files, commands, browser coverage, known limitations, and next steps.
- Risk: Low.
- Dependencies: Implementation complete.
