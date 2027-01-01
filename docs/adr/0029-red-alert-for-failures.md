---
type: Decision Record
title: 0029. A red alert when something failed
---

# 0029. A red alert when something failed

- **Status:** Accepted, changed in part by [0031](0031-coloured-alerts-and-the-design-review.md)
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026
- **Related:** spec section 5.3, [0023](0023-error-colour-and-shadcn-interaction.md), [0024](0024-phase-2-review-decisions.md), `docs/design/OPEN-QUESTIONS.md` P4-15

## Context

Red meant two things: a form error, or an action that cannot be undone (ADR 0024). Alert was first built in one neutral style, so a failure such as "Reports could not be loaded" looked like any other note. shadcn has a red variant for this.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. One neutral style | Red keeps two meanings. No red box can be taken for a verdict | A failure is easier to miss |
| B. A `destructive` variant with a red icon and title | Failures are seen sooner. Same name as in shadcn | Red has a third meaning |

## Decision

Option B. Red now means a form error, an action that cannot be undone, or, in an `Alert`, something that failed.

- Only the icon and the title are red. The description keeps the full ink and the surface stays a card.
- Red is still never used for an email verdict, a warning or decoration.

## Consequences

- **Better:** people find a failure sooner.
- **Worse:** in a product about dangerous emails, red can be read as "dangerous". The docs of Alert forbid it for verdicts, and the title must say what failed.
- **Security and privacy:** none.
- **Follow-up work:** none. The contrast pairs of `--destructive` on a card are already checked.

## Evidence

Contrast of the title: 5.62:1 on Card and 6.43:1 on Night Card (ADR 0023).

## Review

If people take a red alert for a verdict in the user tests.
