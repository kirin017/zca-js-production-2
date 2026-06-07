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

## Unified Dark Operations System

Date: 2026-06-01

Design direction:

- Industrial-utilitarian operations console: dense, precise, status-first, and built for repeated operational use.
- Decorative media policy: no unrelated/random photos or landscape imagery. The system uses CSS-only abstract gradients, signal-grid overlays, technical line patterns, and real business media only when it represents account/contact/message content.

Tokens:

- Backgrounds: coal and graphite surfaces with subtle cyan, green, amber, and rose status accents.
- Radius: compact product radius, with cards and repeated panels normalized to `8px`.
- Typography: practical UI sans stack with monospaced technical data using Cascadia/JetBrains/Consolas fallbacks.
- Elevation: restrained inset highlights and low shadows instead of large decorative card glows.
- Focus: visible blue/cyan focus rings for keyboard navigation.

Components standardized:

- App shell, sidebar account cards, top navigation, workflow toolbars.
- Primary, secondary, ghost, danger, disabled, active, selected, loading, and blocked buttons.
- Inputs, selects, textareas, filters, segmented controls, and disclosure menus.
- Cards, KPI tiles, drawers, modal panels, table wrappers, badges, status pills, empty states, error states, and loading panels.
- Chat inbox rows, avatars, attachment cards, Campaign cards, Listener filters, MCP tool cards, and Data/History panels.

Migration notes:

- `server/src/ui.ts` remains a single inline HTML/CSS/JS file. The latest CSS layer intentionally overrides older accumulated styles while preserving DOM IDs and handlers.
- Real QR codes, contact avatars, profile avatars, and received/sent attachments are kept because they are functional content.
- Future cleanup should consolidate older duplicate CSS definitions once the frontend gets split into static assets or components.

## Campaign Friendly Workbench Additions

Date: 2026-06-01

Campaign-specific design direction:

- Treat `Chiến dịch` as a workflow workbench, not only a data dashboard.
- Preserve dense operational tables, but separate next actions, health metrics, and high-risk queue controls.
- Use CSS-only pipeline/grid visuals, numbered steps, and compact status affordances instead of decorative images.

Added patterns:

- Campaign header flow: `Nguồn -> Sàng lọc -> Hàng đợi -> Theo dõi`.
- Workflow guide band for dashboard quick actions.
- Section intro bands for Leads and Queue, with concise numbered task sequences.
- Action tiles with stable icon cells, copy cells, and action arrows.
- Queue sequence strip to make `Xem thử -> Tạo queue -> Duyệt -> Chạy lượt` visually explicit.
- Campaign result panels now show a consistent empty placeholder.

Responsive notes:

- Campaign workflow chips collapse to two columns on mobile and one column on very narrow screens.
- Campaign cards keep fixed responsive font sizes instead of viewport-scaled text.
- Wide tables keep horizontal scrolling inside their table wrappers; the page itself should not overflow.

## Operator UI Completion Pass

Date: 2026-06-06

Design direction:

- Keep the existing industrial-utilitarian operations console direction: dense, status-first, and optimized for repeated
  desktop/tablet work.
- Mobile is a fallback surface for quick checks. It must avoid overflow and keep the main tabs/actions reachable, but it
  should not force a mobile-first rewrite of operator-heavy workflows.

Tokens and component contract:

- Reuse the existing `--ops-*` and app dark tokens instead of introducing another palette.
- Standardize command bars as low-height, wrapped control bands with clear primary and secondary action groups.
- Keep cards at compact product radius, with consistent borders, inset highlights, and predictable hover/active states.
- Treat segmented controls as tool selectors: fixed tap height, no viewport-scaled type, active state with cyan/blue
  emphasis, and normal wrapping on narrow screens.

Components standardized in this pass:

- Main toolbar command groups in Account Manager.
- `Tin nhắn` inbox shell, filter rail, conversation list, listener cards, and mobile compact rail.
- `Chiến dịch` header, subtab nav, control group, workflow chips, and queue/action tiles.
- Mobile emergency fallbacks for message filters, campaign controls, and app tab wrapping.

Migration notes:

- `server/src/ui.ts` remains inline HTML/CSS/JS. This pass adds an override layer near the end of the existing style
  block to preserve older selectors and dynamic templates.
- DOM IDs, inline handlers, routes, request payloads, and existing account/message/campaign business logic are preserved.
- A future production pass should replace the Tailwind CDN with a build-time CSS bundle and split the inline UI into
  smaller static assets.
