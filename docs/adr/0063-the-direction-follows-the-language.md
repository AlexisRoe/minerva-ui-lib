---
type: Decision Record
title: 0063. The direction of a page follows its language
generated: { by: "claude-code/claude-opus-5-6", at: "2027-01-01T23:00:00Z" }
---

# 0063. The direction of a page follows its language

- **Status:** Accepted
- **Date:** 2027-01-01
- **Decided by:** Owner, in [issue #180](https://github.com/AlexisRoe/minerva-ui-lib/issues/180) and its spec. The means in CSS: agent
- **Related:** [0026](0026-frontend-renders-backend-judges.md), [0061](0061-compare-ten-screens-in-ci.md)

## Context

Arabic runs from right to left. The components named left and right in their classes, and Base UI has to be told the direction for its arrow keys and menus. Text that somebody wrote can run the other way than the page.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. A `dir` prop on each component | Explicit | Every app has to pass it everywhere, and forgets one |
| B. Tailwind's `rtl:` beside each class for left | No class changes | Two classes for each side. It also turns what is inside `dir="ltr"` on a page from right to left |
| **C. The language decides, and classes name the start and the end** (chosen) | The app does nothing. One class for both directions | Most components change once |

## Decision

We will use **C**.

1. **`createI18n` sets `<html dir>` with `<html lang>`,** and `MinervaProviders` with `i18n` tells Base UI. Without `i18n` it sets nothing, so a direction around it stays.
2. **`Direction` is for a part in another language.** What opens in a portal leaves that part in the page, so it gets `lang` and `dir` itself.
3. **Classes name the start and the end.** `tests/fixed-sides.test.ts` fails on left and right, with a list of exceptions and their reasons.
4. **What CSS cannot name that way uses two variables** in `styles.css`: `--along` is 1 or -1, for a movement, and `--turn` turns an arrow. The nearest `dir` decides. Not `:dir()`: the build for older browsers rewrites it to a list of languages, and then `dir` no longer counts.
5. **Charts, code, bytes and addresses stay from left to right.** `Meter` and `Progress` turn around, because they are filled like a line is read.
6. **`UntrustedText` finds its direction in JavaScript,** from the first letter, as `dir="auto"` does. `dir="auto"` itself skips what is in `<bdi>`, and the text has to stay in there.
7. **Arabic, Persian and Urdu get no letter spacing,** which tears joined letters apart. A line cut at its end (`truncate`) keeps what is above and below it: the marks are higher than a Latin line.

## Consequences

- **Better:** an app adds the language and is done. A page from left to right looks the same as before.
- **Worse:** an app that writes `ml-4` has to change it itself. Our check does not see the classes of apps.
- **Security and privacy:** the direction of the page must not change what a hostile text seems to say. The tests read the order of the letters on screen ([TM1](../security/threat-model.md)).
- **Follow-up work:** the Arabic words (#180).

## Evidence

- Every public story was looked at from right to left, with English and with Arabic letters.
- Chromium, by the built Storybook: with `:dir(rtl)` the arrows did not turn on an English page with `dir="rtl"`. The CSS held `:lang(ar)` and seventeen more.
- Chromium, letters with marks against the box that cuts them: up to 3 px were missing in `truncate` before rule 7.

## Review

When Base UI reads the direction from the page itself, or a browser we support lacks `overflow-x: clip`.
