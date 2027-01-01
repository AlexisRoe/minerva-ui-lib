---
type: Decision Record
title: 0049. ActionBar measures itself and sets the scroll padding around it
---

# 0049. ActionBar measures itself and sets the scroll padding around it

- **Status:** Accepted
- **Date:** 2026-12-25
- **Decided by:** Follows from requirements R1 to R5 of [#106](https://github.com/AlexisRoe/minerva-ui-lib/issues/106). The owner accepts it by merging the pull request
- **Related:** [0046](0046-contrast-themes-and-print.md)

## Context

`ActionBar` lies over the end of the content while that scrolls. A row or a field with the focus must not be behind it (WCAG 2.4.11), and an app must not guess a number. How high the bar is depends on its words, the language, the text size and the width. The bar can also open over a row that already has the focus: then nothing scrolls by itself.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. A fixed scroll margin in CSS | No script | A guess. Too small with long words, too large on a wide window |
| B. `position: fixed`, and room at the end of the page | Simple | Covers the sidebar, and still hides the focus |
| **C. Measure the bar, set `scroll-padding-bottom` on the box that scrolls** (chosen) | Always right, also for links to a part of the page | The component changes an element it does not own |

## Decision

We will use **C**.

1. The bar finds the box it scrolls in, sets the padding there and puts the former value back when it closes.
2. If the bar covers what has the focus, it scrolls just far enough. In a table it shows the whole row. It never does so between press and release of the mouse, because the click would miss.
3. It looks for a `BottomNav` in the same box and stands above it.
4. The bar stays in the page while it is closed, for its live region, and keeps its height. Otherwise a page that is scrolled to its end would jump.
5. On paper the message stays and the actions are left out: a printed form should say that it is not saved.

## Consequences

- **Better:** an app sets nothing, and cannot forget it.
- **Worse:** an app that sets `scroll-padding-bottom` in a `style` attribute on the same box while the bar is open loses that change. After the first closing, there is an empty space at the end of the content.
- **Security and privacy:** none. It reads sizes and no content, and sets styles through the DOM, which the CSP allows.
- **Follow-up work:** none.

## Evidence

`packages/ui/tests/browser/action-bar.test.tsx` goes through 20 rows with real keys, at 320px and 1280px, in the page and in a box that scrolls by itself, with and without `BottomNav`.

## Review

When CSS can use the size of one element for the scroll padding of another.
