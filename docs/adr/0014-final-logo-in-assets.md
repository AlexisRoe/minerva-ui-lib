---
type: Decision Record
title: 0014. The logo is final and lives in packages/ui/assets/logo
---

# 0014. The logo is final and lives in packages/ui/assets/logo

- **Status:** Accepted. The colour is changed by [0044](0044-bold-black-and-white.md)
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026, while reviewing Phase 0 (`docs/design/OPEN-QUESTIONS.md`, OQ2)
- **Related:** spec sections 5.6, 6.5 and 6.6, [0013](0013-inter-replaces-cal-sans-for-display.md)

## Context

The spec (section 6.5) assumed the logo was unfinished: `Logo` would render the word "Minerva" as text until the files arrived, and the icon generator would draw a plain "M". By Phase 0 the owner had supplied a complete set in `packages/icons/`: mark, small mark, lockup and wordmark SVGs in ink, white and `currentColor`, an app tile, favicons, PNGs from 16 to 2048px and Open Graph images. That folder sat outside `packages/ui/assets/`, where spec 5.6 and 6.5 expect the owner's originals.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Final, move to `packages/ui/assets/logo/` | Matches the spec's layout: all originals in one place, excluded from the tarball and from Biome. No text placeholder phase. | One `git mv` |
| B. Final, keep `packages/icons/` | No move | A second place for originals. The workspace glob and tooling have to know about it. |
| C. Not final, keep the text placeholder | Room to change the logo | The finished files go unused |

## Decision

We will treat the supplied files as the final logo and keep them in `packages/ui/assets/logo/`. `Logo` (`variant: 'full' | 'mark'`) is built from the cleaned `currentColor` SVGs. The icon generator uses `minerva-mark-ink.svg` as the master and `minerva-mark-small-ink.svg` as `--small`.

## Consequences

- **Better:** apps get the real logo and icons from 0.1.0. The text and "M" placeholders are no longer needed.
- **Worse:** none known.
- **Security and privacy:** the SVGs still go through `assertSafeSvg` and the build-time cleaner (spec 5.6, threat TM13), because `favicon.svg` is published as it is. `favicon.svg` contains a `<style>` element (threat model, open question 3).
- **Follow-up work:** Phase 6 builds `Logo`. Phase 7 generates the default icons into `templates/public`. OQ10: keep the supplied dark-mode favicon or use the generated one.

## Evidence

Phase 0 inventory of `packages/icons/` (31 files). Every SVG has a `viewBox`, uses paths only (no `<text>`) and has no external references, checked by reading the first bytes of each file.

## Review

If the owner redesigns the mark. A logo change is a minor release before 1.0.
