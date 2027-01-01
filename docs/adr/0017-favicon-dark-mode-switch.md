---
type: Decision Record
title: 0017. The generated favicon switches to white in dark mode
---

# 0017. The generated favicon switches to white in dark mode

- **Status:** Accepted
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026, while reviewing Phase 0 (`docs/design/OPEN-QUESTIONS.md`, OQ10)
- **Related:** spec section 6.6, [0014](0014-final-logo-in-assets.md), threat model TM13 and open question 3

## Context

The owner's `assets/logo/favicon.svg` draws the small mark in Ink (`#242424`) and adds `<style>@media(prefers-color-scheme:dark){.m{fill:#fff}}</style>`, so the mark stays visible on dark browser tabs. The supplied icon generator (`generate-icons.ts`) writes `favicon.svg` as a byte copy of the SVG master, without such a rule. Ink on a dark tab is close to invisible.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. The generator adds a dark-mode rule to `favicon.svg` | Every app, including those that generate their own icon, gets a visible favicon on dark tabs | Changes the supplied generator's behaviour. The output contains a `<style>` element. |
| B. Ship the owner's hand-made file, generate only PNG and ICO | No generator change | Apps that generate their own icon get the plain version |
| C. Plain generated favicon | Generator unchanged | The mark disappears on dark tabs |

## Decision

We will extend the generator so that, with an SVG master, the written `favicon.svg` contains one `<style>` rule that paints the artwork white under `prefers-color-scheme: dark`.

## Consequences

- **Better:** the favicon is visible on light and dark tabs, as the owner's file intended, for every app.
- **Worse:** the generator no longer copies the master byte for byte. Raise its `GENERATOR` version, so existing `icons.lock.json` files report the change.
- **Security and privacy:** the `<style>` holds a media query and a fill only. `assertSafeSvg` still rejects `@import` and `url()`. Browsers render SVG favicons in isolated image mode, so the rule cannot reach the page. The build-time cleaner keeps plain `<style>` elements (threat model, open question 3, resolved).
- **Follow-up work:** Phase 7: implement in `src/cli/icons.ts`, add a test that the dark-mode rule is present and that the master is still checked first. Show the favicon on light and dark in the Storybook icons page.

## Evidence

The supplied `favicon.svg` (526 bytes) and `generate-icons.ts`, `buildIcons()`: `files.set('favicon.svg', small.isSvg ? small.bytes : master.bytes)`.

## Review

If browsers add a native way to supply a dark-mode favicon without a style rule.
