# Nice2 Final Correction — Accessibility Report

## Coverage

Manual browser/DOM checks were run on all ten required routes at desktop and mobile widths, together with responsive screenshots at six widths.

## Results

- One H1 per audited route.
- Skip link present on every route.
- No duplicate element IDs found.
- All visible form fields have a native label, `aria-label`, or `aria-labelledby` relationship.
- The mobile-only Founder Demo icon now keeps the accessible name `Open Founder Demo information` when its text label is visually hidden.
- Candidate status and invalid-deep-link feedback use live/status semantics.
- Dialogs expose dialog semantics, a named heading and keyboard Escape handling.
- Primary controls are at least 44px high; compact segmented controls are 40px and secondary index controls are at least 36px, above WCAG 2.2 AA's 24px target-size minimum.
- Focus-visible behavior, keyboard-native buttons/links and reduced-motion fallbacks are preserved.
- Long status, source, truth-layer and identifier values use safe wrapping instead of clipping.
- Mobile navigation remains reachable as a fixed six-action house navigation; content receives bottom padding so controls are not hidden behind it.

## Responsive result

The 60-route/viewport screenshots produced zero horizontal-overflow failures after the final 900px residence-shell and 1200px next-move corrections.

## Type result

- Console evidence reading text: 16px.
- Public metadata and status text: 13px.
- Mobile room H1 examples: 32–34.4px.
- Desktop room H1 examples: 44–57.6px.

The metadata size is intentionally compact but no longer used for primary explanations. Primary judgments, evidence statements and candidate content remain in the body/display scale.

## Limitation

This report is a browser/DOM and visual inspection, not a formal assistive-technology certification. No screen-reader audio pass or automated color-contrast engine was run in this sprint. No observed issue blocks the requested Preview review.
