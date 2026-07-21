# Nice2 Residence Client UI/UX System v1.0

## Design intent

The client should feel like returning to a private residence with distinct rooms for reflection, judgment, work, evidence, and governance. The redesign preserves the house metaphor while replacing large explanatory surfaces and static card walls with compact state, objects, actions, and feedback.

## Visual language

- Palette: warm paper, walnut, muted brass, stone, soft green status.
- Typography: serif display type for room identity and judgment; restrained sans-serif for state, controls, and supporting text.
- Imagery: real Residence room assets identify place; images do not function as decorative full-screen heroes.
- Density: content is arranged as readable work surfaces with consistent hierarchy, not generic dashboard widgets.
- Motion: short entry, hover, and state transitions; all motion collapses to near-zero under `prefers-reduced-motion`.

## Interaction patterns

- Persistent room rail on desktop; compact horizontal room navigation on mobile.
- Split work surfaces on desktop become stacked sections on narrow screens.
- Selected objects remain visible through status, borders, and detail panes.
- Actions provide local live feedback and update the global snapshot/activity line.
- The public/synthetic/browser-local boundary remains quiet but persistent.
- Evidence IDs and raw fields are placed in advanced details rather than the primary reading path.

## Accessibility contract

- Semantic headings, landmarks, labels, fieldsets, buttons, and links.
- Visible keyboard focus and a skip link.
- No unlabeled interactive elements in acceptance routes.
- No interactive target under 24 × 24 CSS pixels in tested layouts.
- No horizontal overflow or clipped headings at 1440×900, 1728×1117, 1024×768, 768×1024, 390×844, or 375×812.
- Status never depends on color alone.
- Reduced-motion mode limits page animation to `0.00001s`.

## Responsive rules

At 820px and below, room imagery precedes room copy, navigation becomes horizontal, multi-column work surfaces stack, filters and details remain sequentially operable, and primary actions become full-width where needed. At 560px and below, spacing and typography compress without removing decision context.

## Metadata

The public document uses English language metadata, title `Nice2 — One you. Many lives.`, a Nice2 favicon, description, and OpenGraph image. No Alina Console Chinese metadata or house favicon remains in the public entry document.
