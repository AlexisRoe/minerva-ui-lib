---
type: Decision Record
title: 0025. Hidden-character markers are amber
---

# 0025. Hidden-character markers are amber

- **Status:** Accepted, changed in part by [0031](0031-coloured-alerts-and-the-design-review.md)
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026, while reviewing Phase 3 (`docs/design/OPEN-QUESTIONS.md` P3-1)
- **Related:** spec 8.2, threat model TM1, [0022](0022-info-blue-only-on-info-wash.md), [0023](0023-error-colour-and-shadcn-interaction.md), [0024](0024-phase-2-review-decisions.md)

## Context

`UntrustedText` and `UntrustedUrl` replace each hidden character (a right-to-left override, a zero-width space) with a marker that shows its code point. DESIGN.md had no style for it. Phase 3 used the closest tokens: a `--muted` chip in normal ink. The owner asked for a colour that no other element uses, so a marker cannot be mistaken for anything else.

Every colour in the token source already had a role or was a neutral grey. Violet appears only on Midnight. Info Blue appears only on Info Wash (ADR 0022). Red is for form errors and actions that cannot be undone (ADRs 0023, 0024).

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Amber, a new pair per ground | Reads as a highlighter mark ("look here") without red's alarm. Far from violet and Info Blue. | Four new colours. DESIGN.md said the palette has no amber. |
| B. Teal, a new pair per ground | Calm, clearly not a warning | Close to Info Blue on Paper, so the two could be confused |
| C. An unused grey (`label-dim`, `night-raised`) | No new hue | Hardly more visible than the Phase 3 chip |

## Decision

We will draw markers in amber, as the owner chose:

| Ground | Text | Fill | Contrast |
| --- | --- | --- | --- |
| Paper | Marker `#7A4B00` | Marker Wash `#FFF4D6` | 6.76:1 |
| Midnight | Night Marker `#FCD58A` | Night Marker Wash `#3A2E12` | 9.51:1 |

They are exposed as the semantic pair `--marker` (the fill) and `--marker-foreground`.

## Consequences

- **Better:** a hidden character stands out in a way that belongs to nothing else in the interface.
- **Worse:** four more colours to maintain. Amber must keep this one meaning; it is never a verdict and never a warning about the email.
- **Security and privacy:** strengthens TM1, because a disguised file name is easier to spot. The marker still does not rely on colour: it has its own shape, face and text.
- **Follow-up work:** none. DESIGN.md (colour table, CSS blocks, "Hidden-Character Marker") and `tokens.ts` are updated, and both pairs are in the contrast check.

## Evidence

`pnpm check:contrast`: 46 colour pairs; the two marker pairs pass at 6.76:1 and 9.51:1.
