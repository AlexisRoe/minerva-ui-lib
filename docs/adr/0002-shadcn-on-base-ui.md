---
type: Decision Record
title: 0002. Build on shadcn/ui with Base UI, not Radix
---

# 0002. Build on shadcn/ui with Base UI, not Radix

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decided by:** Owner, in the build specification (`docs/specs/INITIAL.md`, section 2, decision D2)
- **Related:** spec section 6, [0003](0003-base-ui-drawer-and-toast.md)

## Context

The components need accessible primitives (focus management, ARIA wiring, keyboard handling) that run under a strict Content Security Policy. shadcn/ui gives copyable source on top of a primitive library. In July 2026 shadcn made Base UI its default, next to Radix.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. shadcn/ui on Base UI | The shadcn default since July 2026. Native Drawer and Toast. A `CSPProvider` that can turn off injected style elements. | Younger than Radix, fewer community examples |
| B. shadcn/ui on Radix | Mature, widely used | Needs `vaul` and `sonner` for Drawer and Toast. No CSP provider. |
| C. Write primitives ourselves | Full control | Large accessibility risk and effort |

## Decision

We will build on shadcn/ui with Base UI. Its `CSPProvider` is what makes the strict production policy possible, and it brings Drawer and Toast with it.

## Consequences

- **Better:** fewer dependencies. The `render` prop replaces `as` and `asChild`.
- **Worse:** we follow Base UI's release pace. Its API is still moving at 1.x.
- **Security and privacy:** `CSPProvider` with `disableStyleElements` keeps `style-src 'self'` possible (spec section 8.3).
- **Follow-up work:** the shadcn CLI is a development tool only, run at an exact version (`shadcn@4.24.1`). It never becomes a dependency.

## Evidence

The shadcn changelog of July 2026 (link in the spec's references). A prototype with ten Base UI components ran under the production CSP with zero violations in Chromium **[verified]**.

## Review

If Base UI stops maintaining `CSPProvider`, or shadcn changes its default again.
