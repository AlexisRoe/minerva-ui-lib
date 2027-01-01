---
type: Decision Record
title: 0047. The colours of states also tell datasets apart, in charts that we draw ourselves
---

# 0047. The colours of states also tell datasets apart, in charts that we draw ourselves

- **Status:** Accepted
- **Date:** 2026-12-25
- **Decided by:** Owner, 25 December 2026, with the ticket [#107](https://github.com/AlexisRoe/minerva-ui-lib/issues/107)
- **Related:** Adds to [0044](0044-bold-black-and-white.md), and to [0046](0046-contrast-themes-and-print.md) for contrast themes and paper

## Context

In `DESIGN.md` a colour belongs to a state. A chart with several datasets needs something to tell them apart, and black and grey are enough for two. shadcn's chart wraps Recharts, which sets inline styles that our CSP blocks, and its pictures say nothing to a screen reader.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. New colours for charts | A colour never has two meanings | Five more colours in a black and white design, on two grounds |
| B. Greys and patterns only | Keeps the rule | Three greys cannot be told apart on a thin line |
| **C. The colours of the states, in a fixed order** (chosen) | No new token. They are checked on both grounds | Blue, violet and the others have a second meaning inside a chart |

## Decision

We will use **C**, with SVG that we draw ourselves.

1. The order is `foreground`, `info`, `warning`, `error`, `success`, `suspicious`. One dataset is always black. The ticket had `suspicious` in third place. The owner changed it on 25 December 2026, because blue and violet look alike with a red-green deficiency.
2. Colour is never alone: each dataset has its own mark (square, circle, triangle, diamond, cross, square with an edge) and its name.
3. `warning` is too pale for a line on white, so it always has an ink edge.
4. An earlier period is grey. It counts as a dataset, and takes no colour.
5. A dataset that counts a state says so with `state`, and gets the colour of that state.
6. Six is the limit. The type refuses a seventh. If one arrives at runtime, the table and a sentence take the place of the drawing. No colour is repeated and no dataset is left out.
7. No chart package. Places are percentages or pixels in SVG attributes, never a `style` attribute.

## Consequences

- **Better:** charts work under the strict CSP, with a keyboard, in a contrast theme and on paper, without a new dependency.
- **Worse:** a reader may take the red line for a failure. Names and the headline have to prevent that. And we look after the drawing code ourselves.
- **Worse:** from the fifth dataset on, some pairs look nearly alike to people with a red-green deficiency: `error` and `success`, and `info` and `suspicious`. There, only the mark and the name tell them apart.
- **Security and privacy:** names of datasets are treated as text from outside. Figures of small groups must be left out by the server; the figure can only say so.
- **Follow-up work:** the smallest size of a group that may be shown is open.

## Evidence

- `pnpm check:contrast` has the datasets as pairs, at 3:1 against the ground and the card.
- `packages/ui/tests/browser/chart-media.test.tsx` checks in Chromium that six datasets differ by mark in a contrast theme and in print.
- A simulation of deuteranopia and protanopia, on 25 December 2026, on both grounds (distance in OKLab × 100, where 8 is comfortable): every pair of the first four has at least 14. `error` and `success` have 5.1 at the least, `info` and `suspicious` 2.2, `success` and `warning` 7.7.

## Review

When a chart needs a seventh dataset, or when people confuse a dataset with a state.
