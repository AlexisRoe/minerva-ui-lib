---
type: Decision Record
title: 0012. Keep the DESIGN.md colours for now, as recorded provisional exceptions
status: deprecated
superseded_by: 0032-colours-that-pass-aa.md
---

# 0012. Keep the DESIGN.md colours for now, as recorded provisional exceptions

- **Status:** Replaced by [0032](0032-colours-that-pass-aa.md)
- **Date:** 2026-12-22
- **Decided by:** Owner, 22 December 2026 (`docs/specs/INITIAL.md`, sections 5.2 and 15)
- **Related:** `docs/design/DESIGN.md` "Provisional colours", spec section 5.2

## Context

Seven colour pairs in `DESIGN.md` are below WCAG 2.2 AA (4.5:1 for text, 3:1 for controls and focus rings). Tested candidate values exist. The owner wants to see the original design built before changing it.

| ID | Use | Current | Ratio | Candidate | Ratio |
| --- | --- | --- | --- | --- | --- |
| C1 | Muted text on Paper | `#898989` | 3.18 | `#6E6E6E` | 4.64 |
| C2 | Info text on Info Wash | `#0099FF` | 2.75 | `#006FBF` | 4.79 |
| C3 | Weekday label on Card | `#9CA3AF` | 2.54 | `#6B7280` | 4.83 |
| C4 | Numeral on the selected day | `#242424` on `#374151` | 1.51 | `#FFFFFF` | 10.31 |
| C5 | White label at the violet end stop | `#875FE0` | 4.43 | `#845CDE` | 4.60 |
| C6 | Toggle track edge on Card | `#E0E0E0` | 1.32 | 1px inset ring in `#898989` | 3.50 |
| C7 | Night focus ring on Midnight | `#2C2B5A` | 1.46 | outer ring in `#C292FF` | 8.05 |

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Keep the originals, record each pair as a provisional exception | The design is seen as intended. Each later fix is a single token change. | The library cannot claim WCAG AA. C4 and C7 hinder real use. |
| B. Switch to the candidates now | AA conformance sooner | Changes the design before the owner has seen it in use |

## Decision

We will implement the original values. Each pair gets its own semantic token and an entry in `contrast-exceptions.json` with status `provisional`. The contrast script and the axe tests ignore exactly those pairs, and any other failing pair fails the build.

## Consequences

- **Better:** a later fix touches one token, no component.
- **Worse:** no WCAG AA claim anywhere while the list has entries. C4 (an unreadable numeral) and C7 (an invisible focus ring) affect real users.
- **Security and privacy:** none.
- **Follow-up work:** generate `docs/accessibility-status.md` from the JSON file. At the Phase 2 and Phase 8 stops, show current and candidate values side by side, C4 and C7 first. Never add an entry without the owner's approval. Remove any entry whose pair now passes.

## Evidence

Contrast ratios and candidates as tested for spec section 5.2. In the prototype, a listed pair passed the Storybook check and an unlisted one failed **[verified]**.

## Review

After the Phase 2 and Phase 8 reviews, and at the latest before 1.0 (spec section 15, Q6). A colour change is a minor release before 1.0.
