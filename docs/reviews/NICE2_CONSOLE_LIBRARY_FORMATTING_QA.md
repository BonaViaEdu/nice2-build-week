# Nice2 Console Library — Formatting QA

## Architecture

The 16 equal cards were removed. Library now uses:

1. one compact filter row;
2. one grouped evidence index;
3. one selected detail pane;
4. a safe mobile stack of the same structure.

The four governance groups contain all 16 objects exactly once:

| Group | Count |
|---|---:|
| Approved public | 3 |
| Provisional hypotheses | 3 |
| Counterevidence | 1 |
| Synthetic demo fixtures | 9 |

## Formatting checks

| Check | Result |
|---|---|
| Three-column evidence wall removed | PASS |
| One selected detail at a time | PASS |
| Group, type, review and search filters | PASS |
| Exact category counts | PASS |
| Deep link to selected evidence | PASS |
| Invalid deep-link fallback | PASS |
| Long title and source wrapping | PASS |
| Status pill wrapping | PASS |
| Truth-layer wrapping | PASS |
| Evidence ID wrapping | PASS |
| Unequal card-height dependency removed | PASS |
| Desktop sticky index | PASS |
| Mobile bounded index plus detail | PASS |
| Horizontal overflow at six audited widths | PASS, zero failures |

## Detail hierarchy

The selected object displays, in order: type/title/status; Source, Review and Truth layer; What it says; Why it matters; What challenges it; How it may be used; Source and governance. Technical identity remains visible only in the final governance section.

## Deep-link behavior

- Valid: `/console-demo?room=library&evidence=PUBLIC-EVIDENCE-002` selects `Building under a real deadline`.
- Invalid: `/console-demo?room=library&evidence=missing` shows a recovery message and selects the first safe public evidence item.
- Browser back/forward updates the selected evidence without reloading the public store.

## Before/after evidence

- Before mobile: `nice2-final-correction-screenshots/01-library-before-mobile.png`
- After desktop: `nice2-final-correction-screenshots/02-library-after-desktop.png`
- After mobile: `nice2-final-correction-screenshots/03-library-after-mobile.png`

## Subjective verdict

PASS. The Library now reads as a governance tool rather than a report wall: the user chooses an evidence object from a scan-friendly index and reads one complete, causally coherent detail view. On mobile, the list remains finite and the detail begins immediately after it; the page no longer asks the user to scroll through 16 full records before acting.
