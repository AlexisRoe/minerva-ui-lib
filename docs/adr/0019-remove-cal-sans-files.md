---
type: Decision Record
title: 0019. Remove the unused Cal Sans font files
---

# 0019. Remove the unused Cal Sans font files

- **Status:** Accepted. Inter is gone too, since [0044](0044-bold-black-and-white.md)
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026
- **Related:** [0013](0013-inter-replaces-cal-sans-for-display.md), spec section 5.6, `THIRD-PARTY-NOTICES.md`

## Context

[ADR 0013](0013-inter-replaces-cal-sans-for-display.md) replaced Cal Sans with Inter 600 for display type and left the supplied files in `packages/ui/assets/fonts/Cal_Sans/` (`CalSans-Regular.ttf`, 101,592 bytes, and `OFL.txt`) until the owner removed them. Nothing references them: not the tokens, the CSS, `fonts.css`, the docs or `THIRD-PARTY-NOTICES.md`. They were never published.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Delete the folder | No unused originals. Nobody mistakes the static file for the intended font again. | Bringing it back needs git history |
| B. Keep it | Available for a later comparison | An unused font sits beside the real ones, with its own licence to explain |

## Decision

We will delete `packages/ui/assets/fonts/Cal_Sans/`. The files stay in git history (last present in commit `2c13005`).

## Consequences

- **Better:** the assets hold only fonts that ship: Inter and Roboto Mono.
- **Worse:** none. A variable Cal Sans build, if one is ever chosen (ADR 0013, "Review"), would be a new file anyway.
- **Security and privacy:** none.
- **Follow-up work:** none. `THIRD-PARTY-NOTICES.md` already lists no Cal Sans.

## Evidence

`grep -rn Cal_Sans` before deletion found references only in `docs/design/OPEN-QUESTIONS.md` (the inventory) and ADR 0013, both historical.

## Review

None expected.
