---
type: Decision Record
title: 0046. Contrast themes and paper are handled once, in the shared stylesheet
---

# 0046. Contrast themes and paper are handled once, in the shared stylesheet

- **Status:** Accepted
- **Date:** 2026-12-25
- **Decided by:** Owner, 25 December 2026, with the ticket [#103](https://github.com/AlexisRoe/minerva-ui-lib/issues/103)
- **Related:** Adds to [0044](0044-bold-black-and-white.md)

## Context

The look of [0044](0044-bold-black-and-white.md) draws edges with `ring-*`, which is a shadow, and shows a choice by reversing black and white. In a contrast theme (`forced-colors`) the browser drops shadows and replaces both colours. Buttons and cards lost their edge, and a chosen radio button looked like the others. A dark page printed white words on white paper.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. `forced-colors:` and `print:` classes in each component | Stands beside the component | About 60 files, and each new one can forget it. Boxes in apps get nothing |
| **B. One block of rules in `styles.css`** (chosen) | One place. Finds classes, roles and ARIA states, so new components and apps are covered | Outside the CSS layers, so a utility cannot override it |
| C. Borders in place of rings | Survives by itself | Changes every size by 2px, in the normal look too |

## Decision

We will use **B**.

1. `scripts/generate-css.ts` writes two blocks: `@media (forced-colors: active)` and `@media print`. The normal look does not change.
2. An edge is an outline in place of the ring. A focused element keeps its focus ring instead.
3. What is chosen is found by its ARIA state and gets the system colours `Highlight` and `HighlightText`. A control that forgets the state gets no highlight, and is wrong for screen readers too.
4. Paper always gets the tokens of the light ground. Fills are kept, navigation is left out, and content that scrolls is printed whole.
5. One exception: `Button` has its edge as a border class, because its variants have no ring in common.

## Consequences

- **Better:** the state is visible in both modes, with no work in apps.
- **Worse:** an app that wants another look in these modes needs `!important`.
- **Security and privacy:** none. The rules read no content.
- **Follow-up work:** none.

## Evidence

`packages/ui/tests/browser/media.test.tsx` sets both modes in Chromium and measures the shipped stylesheet. Without the rules 15 of its 18 tests fail.

## Review

When a component shows a state that has no ARIA attribute.
