---
type: Decision Record
title: 0053. `data-ground="system"` colours the page before the app starts
---

# 0053. `data-ground="system"` colours the page before the app starts

- **Status:** Accepted. The names of the grounds are changed by [0059](0059-light-dark-and-eyebrow.md)
- **Date:** 2026-12-25
- **Decided by:** The owner, 26 December 2026, with the pull request for [#119](https://github.com/AlexisRoe/minerva-ui-lib/issues/119)
- **Related:** spec sections 5.4 and 8.3, [0007](0007-remove-tailwind-default-colours.md), [0044](0044-bold-black-and-white.md)

## Context

`useSystemGround` gives an app the dark ground when the system asks for it. A hook runs only after the JavaScript has arrived and React has drawn. Until then the page has the ground from `index.html`, and `paper` is white: in the dark mode the page starts with a white flash. The usual cure is an inline script in `<head>`. Our Content-Security-Policy forbids it, and it is not loosened for this.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Do nothing, and document the flash | No new CSS | A white page for as long as the scripts take |
| B. The stylesheet follows the system wherever `data-ground` is missing | Nothing to write in `index.html` | Changes apps that have no `data-ground` and don't use the hook |
| **C. A third value, `data-ground="system"`, that only `index.html` uses** (chosen) | No script. Only a page that asks for it changes | The colours of the dark ground stand in the stylesheet twice |
| D. A small script file in `<head>` | Works with every rule for `night` | One more request that holds up the page, and a file each app has to copy |

## Decision

We will use **C**.

1. `scripts/generate-css.ts` writes the tokens of the dark ground a second time, for `[data-ground='system']` inside `@media (prefers-color-scheme: dark)`.
2. `system` is no third ground. It is not in the type `Ground`, and `useSystemGround` replaces it with `paper` or `night` before the first picture of the app.
3. The rules for the focus ring stay with `night`. Before React has drawn there is nothing to focus.
4. The page of the hook also recommends `<meta name="color-scheme" content="light dark">`.

## Consequences

- **Better:** no white flash, with one word in `index.html` and the strict policy unchanged.
- **Worse:** 56 more lines in `theme.css` and `variables.css`, for every app. They repeat text that is already there, so they compress well. An app that sets `system` and forgets the hook gets the dark colours without the dark focus ring.
- **Security and privacy:** none. Nothing is stored or sent, and the policy stays as it is.
- **Follow-up work:** fingerprint-me can use both with its next update ([#128](https://github.com/AlexisRoe/minerva-ui-lib/issues/128)).

## Evidence

The built `apps/consumer` with its real headers, filmed in Chromium on 25 December 2026: dark mode, processor slowed down six times, stylesheet 1.2 seconds late, scripts 2.5 seconds late.

| `index.html` | What people see after the page before |
| --- | --- |
| `paper` | White for 1.5 seconds, then dark |
| `paper` and the `meta` line | The same |
| `system` | Dark at once |
| `system` and the `meta` line | Dark at once |

Chromium keeps showing the page before until the stylesheet is there, also when that takes 7 seconds. So the `meta` line made no difference in the film. It does when the stylesheet fails: the empty page is then dark instead of white, in Chromium and WebKit.

`pnpm check:consumer` holds the scripts back in each engine and compares the colour of the page before and after them, in both modes. Films were made in Chromium only.

## Review

When CSS can choose a whole set of tokens by `color-scheme`, so that the second copy can go.
