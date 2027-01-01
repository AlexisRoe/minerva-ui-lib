---
type: Decision Record
title: 0052. A long text has only the lines in view in the page, without a package
---

# 0052. A long text has only the lines in view in the page, without a package

- **Status:** Accepted
- **Date:** 2026-12-25
- **Decided by:** Follows from the task and requirements R3 and R5 of [#112](https://github.com/AlexisRoe/minerva-ui-lib/issues/112). The owner accepts it by merging the pull request
- **Related:** [0026](0026-frontend-renders-backend-judges.md), [0046](0046-contrast-themes-and-print.md)

## Context

`CodeEditorView` shows log files with 10,000 lines and more, and every line goes through `UntrustedText`. Lines wrap, so their heights differ and are known only once a line was in the page. The CSP blocks a `style` attribute in markup from a server. A new dependency needs the owner's approval, and the task rules one out. What is not in the page cannot be found, selected or printed by the browser.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. All lines in the page | The browser searches, copies and prints | Tens of thousands of elements. An attacker decides how many |
| B. `content-visibility: auto` on each line | One line of CSS. The browser's search works | React still creates every element, which is the slow part |
| C. Pages with "Next" | Simple | Evidence can stand on two pages, and a selection ends at the border |
| **D. Only the lines in view, written here** (chosen) | The page stays small, whatever arrives | Search, copy and print have to be built |

## Decision

We will use **D**, from 500 lines on, or with more than 30,000 characters shown, where a hidden one counts as five because its marker is several elements. Below that, the browser does everything itself.

1. The height of a line is guessed from its length, and measured once it is in the page. Missing lines are a margin above the next one, set through the DOM. When a height turns out different, the line people read stays in its place.
2. **Search:** a field of its own, with plain text and never a pattern, which could keep the browser busy for ever.
3. **Copy:** a selection is copied from the lines themselves. Its two ends stay in the page wherever people scroll. Hidden characters are copied as their code.
4. **Print:** before printing, up to 10,000 lines are put into the page. If there are more, the end says how many of how many.
5. More than 200,000 lines are not shown, and the end says so: browsers cannot draw a box of any height.

## Consequences

- **Better:** a hostile text cannot fill the page with elements, and no package reads it.
- **Worse:** about 450 lines of our own code that depend on how browsers scroll. A copy that starts outside the view has only the lines in the page, and says how many of how many.
- **Security and privacy:** the text stays in memory. Nothing is stored or logged.
- **Follow-up work:** none.

## Evidence

`packages/ui/tests/browser/code-editor-view.test.tsx` scrolls, resizes, searches and copies 10,000 lines in Chromium. On a MacBook Air (M2, 16 GB), 10,000 lines opened as fast as 12, in about 30 ms, with 58 lines in the page. All 10,000 in the page, as for printing, took 0.5 seconds in Chromium and 1.8 in WebKit, for 60,000 elements.

## Review

When the owner approves a package for long lists, or another component needs one.
