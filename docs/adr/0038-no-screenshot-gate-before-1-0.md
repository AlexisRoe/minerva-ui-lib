---
type: Decision Record
title: 0038. No screenshot test of the stories before an app uses the library
---

# 0038. No screenshot test of the stories before an app uses the library

- **Status:** The pictures: replaced by [0061](0061-compare-ten-screens-in-ci.md), after [0058](0058-no-picture-comparison-in-1-0.md) changed the date of the review. The size budgets: accepted
- **Date:** 2026-12-24
- **Decided by:** Owner, 24 December 2026
- **Related:** spec sections 3, 12 and 14 (Phase 8), `docs/guides/testing.md`

## Context

Spec section 12 asks for a Playwright screenshot of every story on its grounds, compared in CI. It was never built. The first apps are about to use the library, and the owner expects the components to change a lot when they do.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Every story, now | An unwanted visual change fails CI | Hundreds of pictures, renewed with almost every change. People stop looking at them |
| B. Views only | Far fewer pictures | A change to one component can go unnoticed |
| C. Later | No work on pictures that are soon out of date | Nothing but a person notices a visual change |

## Decision

We will use **C**. The design is still moving, and a test that is always renewed protects nothing.

The size budgets stay in `apps/consumer/scripts/size.ts`, instead of the `size-limit` package that the spec named. The script measures the installed tarball, as an app gets it, and also proves that Button brings no code from other parts. A second tool would add packages and no answer.

## Consequences

- **Better:** no large folder of pictures, and design changes stay quick.
- **Worse:** colours, spacing and alignment can break without a failing check. Pull requests need pictures and a person who looks at them.
- **Security and privacy:** none. That hostile content looks different from Minerva's interface is tested by structure in `hostile-input.test.tsx`, not by picture.
- **Follow-up work:** build the test when the review below is due.

## Evidence

The Phase 8 inventory of 24 December 2026: no comparison of pictures exists. `scripts/screenshots.ts` only takes four pictures for the README. Sizes measured the same day: Button 15.0 of 17 KB, Button and Dialog 39.3 of 40 KB, providers 60.2 of 62 KB, CSS 14.0 of 25 KB.

## Review

When the first app has used the library for a release, and **at the latest before 1.0.0**.
