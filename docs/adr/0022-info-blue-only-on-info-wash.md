---
type: Decision Record
title: 0022. Info Blue text only on Info Wash
---

# 0022. Info Blue text only on Info Wash

- **Status:** Accepted, changed in part by [0031](0031-coloured-alerts-and-the-design-review.md) and [0044](0044-bold-black-and-white.md)
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026
- **Related:** spec section 5.2, [0012](0012-keep-provisional-colours.md), `docs/design/OPEN-QUESTIONS.md` P1-5

## Context

DESIGN.md allowed Info Blue (`#0099FF`) for "small editorial notes only — a 'New lesson' flag, the help address". The flag sits on its Info Wash chip: that pair is the provisional exception C2 (2.75). The help address had no stated surface. On white it is 2.98, on Paper about 2.7, both far below the 4.5 that text needs, and not in `contrast-exceptions.json`. Spec 5.2 lets only the owner add an exception.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Blue text only on Info Wash; the help address is an ordinary Ink link | No new pair below AA. The seven exceptions stay seven. Blue keeps one recognisable job. | DESIGN.md's wording changes |
| B. Add blue on white and Paper as a new exception C8 | Matches DESIGN.md's wording | Another unreadable pair; the Phase 1 gate becomes eight exceptions |
| C. Put the help address on its own Info Wash chip | Stays blue, covered by C2 | A plain address turned into a chip |

## Decision

We will use **A**. Info Blue text appears only on Info Wash. A help address is a normal link in Ink or Link Ink. DESIGN.md's Info Blue row now says so.

## Consequences

- **Better:** no new accessibility exception; the contrast check stays at exactly C1 to C7.
- **Worse:** the help address loses its blue.
- **Security and privacy:** none.
- **Follow-up work:** when C2 is resolved (spec 5.2 candidate `#006FBF`, 4.79), this rule can be reviewed.

## Evidence

`node scripts/check-contrast.ts`: 38 pairs, exceptions C1 to C7. `#0099FF` on `#FFFFFF` measures 2.98.

## Review

When C2's colour changes.
