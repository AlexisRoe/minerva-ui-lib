---
type: Decision Record
title: 0035. One hover fill that can be seen
---

# 0035. One hover fill that can be seen

- **Status:** Accepted. The look of the current place is replaced by [0044](0044-bold-black-and-white.md)
- **Date:** 2026-12-24
- **Decided by:** Owner, 24 December 2026
- **Related:** ADR 0023 (its ghost hover is replaced here), `docs/design/OPEN-QUESTIONS.md` D5

## Context

Quiet controls used `muted` on hover, rows and tiles used `accent`. On Paper neither could be seen: 1.00:1 for a ghost button on the ground, 1.03:1 for a table row, 1.10:1 for a navigation link on white. WCAG has no minimum for hover, but `DESIGN.md` asks for one visible step.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. One token for every hover, with an existing grey | The same step everywhere, no new colour | Hover looks like the current entry of a menu |
| B. Change only the ghost button and the toggle | Small | Rows and tiles stay almost invisible |
| C. Leave it | No work | Against the guideline |

## Decision

We will use **A**. `accent` is the fill of everything hovered or highlighted, and `chip-end` on Paper: 1.09:1 on Paper, 1.20:1 on white. Midnight keeps its value. `muted` stays a surface.

Muted text would have 4.24:1 on this fill, below AA. So in table rows, options and menu entries, it turns to full ink while they are highlighted.

## Consequences

- **Better:** hover can be seen, and one token decides it.
- **Worse:** a secondary `Badge` has the same grey, so its shape disappears on a hovered row; its text stays. In `Sidebar` and `BottomNav`, hover has the same fill as the current place.
- **Security and privacy:** in `UntrustedUrl` the domain stands out by weight and not only by ink, so it stays marked on a hovered row.
- **Follow-up work:** none. Decided the same day (D13): hover, selected and current share this fill, and the lasting states always have a second sign.

## Evidence

Measured in Storybook in Chromium. The text pairs are in `contrastPairs`.

## Review

When the current place in `Sidebar` changes.
