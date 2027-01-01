---
type: Decision Record
title: 0021. `bg-card` follows the ground
---

# 0021. `bg-card` follows the ground

- **Status:** Accepted. The colours are changed by [0044](0044-bold-black-and-white.md), the names of the grounds by [0059](0059-light-dark-and-eyebrow.md)
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026
- **Related:** spec sections 5.1 and 5.4, `docs/design/OPEN-QUESTIONS.md` P1-3

## Context

DESIGN.md names a colour "Card" (`#FFFFFF`, `--color-card`). shadcn names a semantic variable `--card`, which spec 5.4 makes switch with the ground. Tailwind turns both into the class `bg-card`, and only one of them can own it. Every shadcn component we adapt uses `bg-card` and `text-card-foreground`.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. `bg-card` is the semantic variable | A card works on both grounds without changes. shadcn source keeps its class names. | `bg-card` is not always `#FFFFFF`, though DESIGN.md calls `#FFFFFF` Card |
| B. `bg-card` is always `#FFFFFF` | Matches DESIGN.md's name literally | The semantic variable needs another name, and every shadcn component must be edited to use it. A card on Midnight needs a different class. |

## Decision

We will use **A**. `bg-card` is white on Paper and Night Card (`#15142E`) on Midnight. DESIGN.md's Card is the Paper value of `--card`. Literal white is `bg-white`. `variables.css` keeps `--color-card: #FFFFFF` for pages without Tailwind.

## Consequences

- **Better:** components never choose a colour by ground; the ground does it (spec 5.4).
- **Worse:** in Tailwind, `bg-card` and DESIGN.md's "Card" differ on Midnight. The Foundations colour page says so.
- **Security and privacy:** none.
- **Follow-up work:** none. The generator (`scripts/generate-css.ts`) already leaves Card out of the static palette.

## Evidence

`packages/ui/tests/css.test.ts`: `bg-card` compiles to `background-color: var(--card)`; `--card` is `#FFFFFF` on Paper and `#15142E` on Midnight.

## Review

None expected.
