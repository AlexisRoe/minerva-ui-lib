---
type: Decision Record
title: 0006. Tailwind CSS v4, compiled in the app
---

# 0006. Tailwind CSS v4, compiled in the app

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decided by:** Owner, in the build specification (`docs/specs/INITIAL.md`, section 2, decision D6)
- **Related:** spec section 5, [0007](0007-remove-tailwind-default-colours.md)

## Context

Components use Tailwind utility classes. The CSS can be compiled in the library and shipped finished, or compiled in the app from the classes it actually uses.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. App compiles Tailwind, scanning the library's `dist` | Only used classes reach the app's CSS. One Tailwind build per app. | The app needs Tailwind as a peer dependency. |
| B. Library ships precompiled CSS | No Tailwind in the app | Every class ships, used or not. Two Tailwind layers can conflict. |

## Decision

We will compile Tailwind v4 in the app. `minerva-ui-lib/styles.css` brings the theme and an `@source` for the library's `dist`.

## Consequences

- **Better:** small CSS. The budget is 25 KB gzip for the consumer app (spec section 12).
- **Worse:** Tailwind becomes a peer dependency, and its version range matters.
- **Security and privacy:** no runtime CSS-in-JS, so `style-src 'self'` holds.
- **Follow-up work:** the four Tailwind adaptations in spec section 5.1.

## Evidence

The prototype verified the spacing, `muted`, line-height and `tailwind-merge` problems and their fixes **[verified]**.

## Review

If Tailwind changes how it scans dependencies.
