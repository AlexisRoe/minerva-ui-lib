---
type: Decision Record
title: 0044. A bold look in black and white, with colour for states
---

# 0044. A bold look in black and white, with colour for states

- **Status:** Accepted. The names `paper` and `night` are replaced by [0059](0059-light-dark-and-eyebrow.md)
- **Date:** 2026-12-25
- **Decided by:** Owner, 25 December 2026: "I want the design to be clear with typographic focus. We need colours for different variants (info, default, warning, error, suspicious)". Black and white, device fonts, a real dark mode and squared icons were chosen from options. After seeing it: "Inter font can go, success state yes", and "inspiration for this layout is dell 1996 design".
- **Related:** Replaces parts of [0013](0013-inter-replaces-cal-sans-for-display.md), [0022](0022-info-blue-only-on-info-wash.md), [0031](0031-coloured-alerts-and-the-design-review.md), [0034](0034-application-and-website-layouts.md) and [0035](0035-one-hover-fill.md)

## Context

The library looked soft: light type, round corners, faint shadows, and violet on a dark blue ground. The owner explores a stronger style, shown in pictures of other products: heavy headlines, square boxes, solid lines, hard shadows. The pictures show the light mode only.

## Options

| Option | For | Against |
| --- | --- | --- |
| **1. Restyle the library** (chosen) | Every component and screen shows the look. Names and behaviour stay | Every app changes its look with the update |
| 2. A second theme beside the first | Apps choose | Two looks to test and to keep in step |
| 3. Change nothing | No work | Not what the owner wants |

## Decision

We will change the values behind the existing names, so apps need no other code.

1. **Black and white.** The violet accent, the gradients and the inset light are gone. The primary button is black, and white in the dark.
2. **Colour for a state.** `Badge` gets `info`, `success`, `warning`, `error` and `suspicious`, `Alert` gets `success` and `suspicious`. Before, a verdict had no colour. Now it may have one, but only together with the word. The backend decides it ([0026](0026-frontend-renders-backend-judges.md)). Green means that a step worked. It is never the verdict on an email, because a missed attack would then carry a green mark.
3. **Two grounds, called light and dark.** Midnight was kept for examining an email. A website may reverse one band or card; an application may not.
4. **Fonts of the device:** Arial Black, and Helvetica or Arial. Inter leaves the package. Only Roboto Mono is loaded.
5. **Square corners, solid edges, one hard shadow.** The radius tokens stay and are zero.
6. **Selected means reversed.** The current place is no longer only a grey fill.
7. **Lucide stays,** drawn with a heavier stroke, square ends and sharp corners.

8. **Headlines start at the left,** also on websites. `SectionHeader` is no longer centred by default. A badge stands above its title.
9. **`Spinner` is a wave of squares,** not a turning ring. With reduced motion it stands still.
10. **Fewer tokens.** In black and white, many names held the same value. One name for each use is gone; components take `foreground`, `muted` and `info` directly. Tailwind's own radii and shadows are switched off, like its colours since [0007](0007-remove-tailwind-default-colours.md).

11. **No medium weight.** Arial has none. `Text` gets the voices `name` and `data`, and `font-medium` and `font-semibold` mean bold, so an app that still uses them keeps its emphasis.
12. **The logo is pure black.** Its files, icons and preview images were recoloured from `#242424`, and the light preview image stands on white. The shapes are unchanged. The first CSS and token files in `assets/` are deleted; `tokens.ts` replaced them long ago.
13. **The colours are final.** The owner confirmed the state colours and the dark values on 25 December 2026.

`paper` and `night` stay as names in code, for `useGround` and `data-ground`. Renaming them would break every app and change nothing people see.

## Consequences

- **Better:** clear order through type and lines, states that are quick to find in a long list, a dark mode for every view.
- **Worse:** headlines look different on Android and Linux, which have no Arial Black. Icons with a round shape stay round. Tokens were removed, which breaks apps that use them; the release notes list each with its replacement. The files `fonts/inter-*` are gone too.
- **Security and privacy:** capitals hide look-alikes, such as I and l. So the parts of `/security` keep their own letters in a badge, a button or a table heading, and a test covers it. A coloured verdict can be trusted too much, so the word and the reason stay required.
- **Follow-up work:** release notes.

## Evidence

- `pnpm check:contrast`: every listed pair passes on both grounds, without an exception.
- The stories under **Examples** show whole screens in light and dark, at 1280 and 320 pixels.

## Review

When the owner has worked with the look in a real app, or when headlines on Android disturb people.
