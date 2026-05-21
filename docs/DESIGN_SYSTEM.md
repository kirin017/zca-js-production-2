# Frontend Design System

## Tokens

Colors:

- Background: `#080c14`, `#0b1220`, `#101827`
- Surface: `#111827`, `#162033`, `#1f2a44`
- Border: `#243044`, `#314057`
- Text: `#f8fafc`, `#cbd5e1`, `#94a3b8`
- Primary: `#4f46e5`, `#6366f1`, `#818cf8`
- Accent: `#0ea5e9`, `#14b8a6`
- Success: `#10b981`
- Warning: `#f59e0b`
- Danger: `#ef4444`

Typography:

- Family: `Inter`, `Segoe UI`, system UI.
- Body: 14px default, 1.5 line height.
- Small/meta: 12px.
- Section headings: 14-16px, semibold.
- Page/product heading: 18-20px, bold.
- Monospace: `JetBrains Mono`, `Consolas`, monospace for code and IDs.

Spacing:

- 4px micro gap.
- 8px compact control gap.
- 12px control/card inner spacing.
- 16px standard panel padding.
- 20-24px large shell padding.

Radius:

- Inputs/buttons/chips: 8-10px.
- Cards/modals/drawers: 14-18px.
- Pills: 999px.

Shadows:

- Card: subtle `0 14px 45px rgba(0, 0, 0, 0.20)`.
- Drawer/modal: stronger `0 24px 80px rgba(0, 0, 0, 0.40)`.

## Components

Buttons:

- Primary: filled indigo, white text.
- Secondary: dark surface, border, muted text.
- Danger: dark red surface/border, red-tinted text.
- Ghost: transparent, muted text, hover surface.
- Disabled: reduced opacity, no pointer affordance.

Inputs:

- Dark surface, 1px border, 10px radius.
- Focus state uses primary border and outer focus ring.
- Full width by default on mobile.

Cards:

- Use one card level only.
- Header has title, optional description, and trailing actions.
- Body uses consistent 16px padding.

Tables:

- Wrap in horizontal overflow containers.
- Sticky table headers.
- 12px cell padding.
- Avoid fixed widths except for known ID/action columns.

Badges:

- Use status chips for success/warning/danger/info/neutral.
- Keep labels short and scannable.

Alerts, Empty, Loading, Error:

- Empty states use dashed card border, short title, helpful hint, and optional action.
- Errors use danger border/text and concise remediation.
- Loading uses skeleton shimmer where content shape is known; spinner where operation duration is unknown.

Modals And Drawers:

- Constrained width with `max-width: calc(100vw - 32px)`.
- Mobile uses near-full width.
- Body scrolls independently inside viewport.
- Clear close button and visible focus states.

Page Shell:

- Sticky top header.
- Sidebar for accounts/proxies on desktop.
- Horizontal top tabs scroll on small screens.
- Content panes stack on narrow viewports.

Responsive Rules:

- Desktop: sidebar + split panes for API/data views.
- Tablet: maintain shell, allow tab and toolbar wrapping.
- Mobile: stack panes, sidebar becomes full-width top region, fixed widths become fluid, tables scroll horizontally.
