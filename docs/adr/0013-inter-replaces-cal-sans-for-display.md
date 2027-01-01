---
type: Decision Record
title: 0013. Inter at weight 600 replaces Cal Sans for display type
---

# 0013. Inter at weight 600 replaces Cal Sans for display type

- **Status:** Accepted. The font is replaced by [0044](0044-bold-black-and-white.md)
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026, while reviewing Phase 0 (`docs/design/OPEN-QUESTIONS.md`, OQ1)
- **Related:** `docs/design/DESIGN.md` "Tokens — Typography", spec section 5.5, [0012](0012-keep-provisional-colours.md)

## Context

`DESIGN.md` set every headline in Cal Sans at weight 600, with `font-variation-settings: "GEOM" 50`. It described a variable file with a weight axis (400–700) and a GEOM axis that defaults to 0. The supplied file, `packages/ui/assets/fonts/Cal_Sans/CalSans-Regular.ttf`, is static: its table directory has no `fvar` table, so it has one weight (400) and no GEOM axis. With it, `"GEOM" 50` does nothing, and weight 600 is either unavailable or synthesised by the browser as a faux bold. The spec rules out the npm `cal-sans` package, because it is a different build (GEOM defaults to 25).

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Inter at 600 for display | Already shipped for body text, so no extra font file and a smaller font budget. A real 600 and 700. Its optical-size axis (14–32) draws a display cut at large sizes. One licence fewer. | Loses Cal Sans's geometric character. Display and body share one family, so hierarchy rests on size and weight alone. |
| B. Static Cal Sans at 400, no faux bold | Keeps the Cal Sans shapes | Not the weight or letterforms `DESIGN.md` describes |
| C. Static Cal Sans with faux bold | Close to the intended weight | Synthesised bold smears at display sizes |
| D. Find the variable Cal Sans build | Matches `DESIGN.md` | Source and licence of that build unconfirmed. Blocks Phase 1. |

## Decision

We will set `--font-display` to Inter at weight 600, with `font-optical-sizing: auto`. Sizes, line heights and tracking stay as `DESIGN.md` specifies. The 57px emphasis span uses 700. Cal Sans and the GEOM setting are removed from the tokens, CSS and docs.

## Consequences

- **Better:** two font families instead of three. About 99 KB less TTF before subsetting, which helps the 200 KB Latin budget (spec 5.5). No faux bold, and no dependence on a font build we cannot verify.
- **Worse:** headlines look less distinctive. The "refuses the middle" contrast in `DESIGN.md` now comes from weight (600 against 300) within one family.
- **Security and privacy:** none.
- **Follow-up work:** the Phase 1 token source uses Inter for `font-display`. Judge headings at the Phase 2 stop. The `Logo` text placeholder and the "M" icon placeholder use Inter 600 (spec 6.5 and 6.6). The unused Cal Sans files stay in `packages/ui/assets/fonts/Cal_Sans/` until the owner removes them. They are not published.

## Evidence

Phase 0 font inspection: `CalSans-Regular.ttf` (99 KB), "STATIC (no fvar)". `Inter-VariableFont_opsz,wght.ttf`: `opsz` 14..32, `wght` 100..900.

## Review

If a variable Cal Sans build with a confirmed open licence becomes available, and the Phase 2 screenshots show that headings need more character.
