---
type: Decision Record
title: 0032. Replace the provisional colours, so every checked pair passes WCAG AA
---

# 0032. Replace the provisional colours, so every checked pair passes WCAG AA

- **Status:** Accepted. Replaces [0012](0012-keep-provisional-colours.md) and decision 2 of [0024](0024-phase-2-review-decisions.md)
- **Date:** 2026-12-24
- **Decided by:** Owner, 24 December 2026
- **Related:** spec section 5.2, `packages/ui/src/lib/tokens.ts`

## Context

Five colour issues were kept as provisional exceptions, so that the owner could see the original design first (ADR 0012, ADR 0024). Phases 1 to 6 are built, and the owner asked for the colours to be corrected. The spec had a tested candidate for each. The candidate for the switch, a grey ring around the light track, left the white knob at 1.32:1 on the track, a pair that nobody had listed.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Keep the exceptions | Nothing changes | Muted text, fields, the switch and the focus ring on Midnight stay hard to see |
| B. The spec's candidates, with a ring around the switch | As planned | The knob cannot be told from its track |
| C. The spec's candidates, with a darker switch track | Track and knob both pass with one token | The switch looks heavier when off |

## Decision

We will use **C**.

| ID | Token | Was | Is | Contrast |
| --- | --- | --- | --- | --- |
| C1 | `ink-muted` | `#898989` | `#6E6E6E` | 4.64 on Paper, 5.10 on Card |
| C5 | `violet-light` | `#875FE0` | `#845CDE` | 4.60 with a white label |
| C6 | `track` | `#E0E0E0` | `#898989` | 3.50, for the track on Card and for the knob on it |
| C7 | `focus-night`, outer ring | `rgb(44, 43, 90)` | `rgb(194, 146, 255)` | 8.05 on Midnight |
| C8 | `input` on Paper | `rule` | `control-edge`, new, `#898989` | 3.50 on Card, 3.18 on Paper |
| C8 | `input` on Midnight | `night-border` | `night-ink-dim` | 3.81 on Night Card |

`border` stays a hairline. It divides, and never marks a control.

## Consequences

- **Better:** `contrast-exceptions.json` is empty, and no component code changed. The check also covers the knob, and fields and switches on both grounds.
- **Worse:** fields, checkboxes and the switch look stronger than in the original design.
- **Security and privacy:** a visible focus ring makes it less likely that an administrator acts on the wrong control. Closes risk R1 of the threat model.
- **Follow-up work:** none for the listed pairs. This is not a claim of WCAG conformance. That also needs tests with a keyboard and a screen reader, and a look at pairs that are not listed, such as the slider and progress tracks (done since, see D6 in `OPEN-QUESTIONS.md`).

## Evidence

`pnpm check:contrast`: 63 colour pairs, no exceptions. axe checks the contrast of every story.

## Review

If the user tests show that people take the darker switch track for "on".
