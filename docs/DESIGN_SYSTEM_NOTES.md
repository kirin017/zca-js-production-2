# Design System Notes

The redesign keeps the existing no-build frontend architecture and standardizes it with lightweight CSS tokens/utilities instead of adding a UI framework.

## Tokens Introduced

- Product dark theme variables for background, surface, border, text, primary, accent, success, warning, and danger.
- Shared spacing, radius, and shadow variables.
- Shared focus ring and transition behavior.

## Components Standardized

- App shell/header/sidebar/tab navigation.
- Buttons and icon/ghost/action states.
- Inputs, selects, textareas.
- Cards and section panels.
- Tables and scroll containers.
- Status chips and badges.
- Empty states.
- Chat bubbles.
- Tools drawer, JSON drawer, and login modal.

## Variants And States

- Primary, secondary, danger, ghost, disabled, active, selected, empty, error, loading, and focus-visible states.
- Responsive stacked panes for desktop split views.
- Mobile horizontal tab scrolling.

## Migration Notes

- The existing DOM IDs and inline handlers are preserved.
- Dynamic JavaScript templates still emit many Tailwind class strings; CSS overrides normalize the highest-impact patterns without changing business logic.
- A future cleanup should split `server/src/ui.ts` into static assets or smaller templates.

## Second-Pass Polish Additions

- Active navigation now uses higher-specificity pill styling so selected state cannot be washed out by generic tab button rules.
- Mobile shell proportions were tightened: compact header, smaller account sidebar footprint, and earlier access to primary product tabs.
- Cards, drawers, modals, tool cards, and empty states use stronger inset highlights and elevation for a more premium operations-console feel.
- Primary and secondary button hierarchy was clarified with stronger gradient primary actions and quieter bordered secondary actions.
- The compact QR/chat console reuses the same premium token direction for QR, tabs, event cards, chat bubbles, and tools drawer.
