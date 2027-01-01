---
type: Decision Record
title: 0037. App icons show the white owl on a dark tile
---

# 0037. App icons show the white owl on a dark tile

- **Status:** Accepted. The colour of the tile is changed by [0044](0044-bold-black-and-white.md)
- **Date:** 2026-12-24
- **Decided by:** Owner, 24 December 2026, after seeing the icons on the new Storybook page
- **Related:** spec section 6.6, [0014](0014-final-logo-in-assets.md), [0017](0017-favicon-dark-mode-switch.md)

## Context

The owl is dark with light eyes on a light ground, and white with dark eyes on a dark one. `favicon.svg` switches by itself. The icons for home screens and installed apps are PNG files, which cannot react to what is behind them. The generator drew them dark: without a background for installed apps, where the owl almost disappears on a dark taskbar, and on light grey for phones. The owner's own `minerva-app-tile.svg` and `apple-touch-icon.png` show the white owl on Ink.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. White on an Ink tile, as in the owner's files | Visible everywhere. Matches the owner's design | On a dark taskbar the edge of the tile hardly shows |
| B. Dark on a light tile | Visible everywhere. Small change | Differs from the owner's files |
| C. Change nothing | No work | The owl is hard to see on dark |

## Decision

We will draw `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` and `maskable-512.png` as A, because the owner designed the app icon that way. The `icons` command gets the option `--tile <colour>`, so apps can do the same with their own logo. Without it, nothing changes.

## Consequences

- **Better:** the owl is visible on every background.
- **Worse:** one more option. It works only with an SVG in one colour, and refuses others.
- **Security and privacy:** none. The master is checked as before.
- **Follow-up work:** the Outlook icons stay dark and transparent until somebody has seen them in Outlook's dark mode. `favicon.ico` stays too, because it is only the fallback for `favicon.svg`.

## Evidence

The Storybook page "Foundations / Icons", story "App icons", shows every file on light and dark.

## Review

When the add-in runs in Outlook, or when web manifests can name an icon for dark mode in the browsers we support.
