---
type: Decision Record
title: 0003. Use Base UI's Drawer and Toast, not vaul and sonner
---

# 0003. Use Base UI's Drawer and Toast, not vaul and sonner

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decided by:** Owner, in the build specification (`docs/specs/INITIAL.md`, section 2, decision D3)
- **Related:** [0002](0002-shadcn-on-base-ui.md), spec section 8.3

## Context

shadcn's Radix variant uses `vaul` for drawers and `sonner` for toasts. Base UI ships both natively.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Base UI Drawer and Toast | Two fewer dependencies. Both tested under the strict CSP. | Fewer ready-made examples |
| B. `vaul` and `sonner` | Popular, familiar | Two more supply-chain entries. `vaul` has had no release since December 2024. Injected styles are a CSP risk. |

## Decision

We will use Base UI's Drawer and Toast. Fewer dependencies, and both run under the strict CSP.

## Consequences

- **Better:** a smaller dependency tree and one primitive library.
- **Worse:** apps used to `sonner`'s API must learn ours.
- **Security and privacy:** two fewer packages that could be compromised.
- **Follow-up work:** the Biome preset blocks `sonner` imports in apps (spec section 9).

## Evidence

Both Base UI components ran under the production CSP with zero violations in the prototype **[verified]**. `vaul`'s last release was in December 2024 (spec section 2).

## Review

If Base UI drops either component, or a gap appears that only a separate package fills.
