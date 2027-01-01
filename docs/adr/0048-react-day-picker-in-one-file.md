---
type: Decision Record
title: 0048. react-day-picker draws the calendar, in one file
---

# 0048. react-day-picker draws the calendar, in one file

- **Status:** Accepted
- **Date:** 2026-12-25
- **Decided by:** The owner approved the package on 25 December 2026, on the condition that it is isolated well ([#114](https://github.com/AlexisRoe/minerva-ui-lib/issues/114))
- **Related:** Spec sections 3 and 8.5, [0046](0046-contrast-themes-and-print.md), threat TM5

## Context

Reports, exports and logs need a date or a period. The field of the browser looks different everywhere, shows no weeks beside each other and offers no quick choices. shadcn/ui builds its `Calendar` on `react-day-picker`, which brings `date-fns` and `@date-fns/tz`. A runtime dependency goes into every app, and into the trust our users give us. Its names in our props would also tie every app to it.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Stay with the field of the browser | No code | None of what the ticket asks for |
| B. Our own month grid | No dependency | We write and maintain the grid, its keys and its focus, which are easy to get wrong for screen readers |
| C. `react-day-picker`, used like in shadcn | Least work, close to shadcn | Its types and `Date` reach the apps, so it can never be replaced quietly |
| D. `react-day-picker`, in one file behind our own API | The tested grid of C, and it can be replaced | We translate between its days and ours, and need a check |

## Decision

We will use D. The grid, its keys and its focus come from the package. Everything an app sees is ours.

- **One file.** Only `packages/ui/src/components/calendar.tsx` imports one of the three packages. `pnpm check:isolated` fails for any other file.
- **Our own API.** A day is a text such as `2026-10-01`, a period is a `DatePeriod`. `pnpm check:package` fails if a built `.d.mts` names one of the packages, or if a second built file imports one.
- **No time zone inside.** The package gets each day as midnight in UTC, and `timeZone="UTC"`. So no day moves, wherever the device is.
- **None of its look.** Its stylesheet is not imported, its class names are emptied, and all words come from `Intl` and our `ui` texts.
- **No bytes without a calendar.** `pnpm check:consumer` measures an app with and without one.

Typing, limits, time zones and changes of the clock are not in the package. They are our own code in `src/lib/dates.ts` and `src/lib/zoned.ts`, on `Intl` alone.

**The way back** is option B: replace the `DayPicker` in `calendar.tsx` with our own table, and remove the three packages. The props, the pickers and the apps stay as they are. The tests in `calendar.test.tsx` and `date-picker.test.tsx` don't mention the package, so they tell when the new grid is right.

## Consequences

- **Better:** One look and one behaviour in every browser. The package can go without a breaking change.
- **Worse:** Three more packages to follow, and 22.5 KB more in apps that use a calendar. The words of the pickers, in three languages, add 1.5 KB to every app that uses `createI18n`. A new major version can change how it marks days, which our tests notice.
- **Security and privacy:** Three more packages could be compromised (TM5). They are pinned exactly, have no install scripts and are MIT. They make no network requests, and need no inline style, so the CSP stays as it is.
- **Follow-up work:** None. `chrono-node`, for typed sentences such as "next Friday", is not approved and not used.

## Evidence

- The three packages and their licences: `THIRD-PARTY-NOTICES.md`. `pnpm audit --prod` knew no vulnerability on 25 December 2026.
- Size, gzip, without React, measured from the installed tarball: a field without a calendar 42.4 KB, `Calendar` 57.9 KB, `DatePicker` 118.6 KB, `DateRangePicker` 128.3 KB, `DateTimePicker` 129.1 KB. The package itself is 22.5 KB of that. The rest is ours, Base UI and i18next, which an app mostly has already. No entry without a calendar holds any of the package.
- The consumer app opens the calendar under the full policy in `pnpm check:consumer`, without a violation.

## Review

When the package has a vulnerability without a fix, needs a style the CSP blocks, or changes its API so much that our own grid is less work. Also when `Temporal` is in every browser we support: then `zoned.ts` can go.
