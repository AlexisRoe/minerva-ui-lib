---
type: Component
title: ActivityCalendar
description: Shows how many emails a team reported on each day of a month.
---

# ActivityCalendar

## What is it for?

Shows how many emails a team reported on each day of a month.

## When should I use something else?

- Choosing a date: `DatePicker`. Choosing a period: `DateRangePicker`.
- Totals per team: `Table`.
- One person's reports: not here. Only named roles may see individuals, and that access is logged.

## How do I import it?

```tsx
import { ActivityCalendar } from 'minerva-ui-lib/minerva/activity-calendar'
```

## Smallest working example

```tsx
<ActivityCalendar month="2026-12" totals={{ '2026-12-03': 4, '2026-12-10': 3 }} selected={day} onSelectedChange={setDay} />
```

## Parts, props and states

<!-- props: minerva/activity-calendar ActivityCalendar ActivityDayCell -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `ActivityCalendar` | `<div>` with a table | What a team reported in one month, day by day. Totals only: it never shows who reported. |
| `ActivityDayCell` | `<span>`, or `<button>` with `onSelect` | One day of the team's calendar. `ActivityCalendar` places them; use it alone only in a legend. |

Props of `ActivityCalendar`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `month` | `string` | required | The month, as `2026-12`. |
| `totals` | `Readonly<Record<string, number>>` | required | Reports of the whole team per day: `{ '2026-12-03': 4 }`. Days left out have none. |
| `selected` | `string` | | The chosen day, as `2026-12-03`. Without it, the sentence below the calendar gives the total of the month. |
| `onSelectedChange` | `(date: string) => void` | | Called with the day someone chose, and makes the days buttons. Leave it out for a calendar that only shows. |
| `weekStartsOn` | `number` | `1` | The first column: 1 is Monday, 0 or 7 is Sunday. |

Props of `ActivityDayCell`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `date` | `string` | required | The day, as `2026-12-23`. |
| `reports` | `number` | required | How many emails the whole team reported on that day. |
| `selected` | `boolean` | `false` | Marks the day as the chosen one. |
| `onSelect` | `(date: string) => void` | | Called with the day when someone chooses it, and makes the day a button. Leave it out for a day that only shows. |

<!-- /props -->

Data attributes on a day: `data-reports`, `data-selected`. Month and weekdays follow the app's language.

## How do I adapt it?

1. Put it on a card, such as a `FeatureCardView`.
2. For other months, keep `month` in your state and put two `IconButton`s above the calendar.

## What must stay as it is, and why?

- It takes dates and numbers. There is no prop for a name, on purpose: analytics show teams, never people (threat model TM9). For a very small team, a total can still point to one person, so add small teams together.
- Don't rank days or teams, and don't colour a day as good or bad.
- The sentence below the calendar stays. It says in words what the fill of the selected day shows.

## Keyboard and screen reader

- Tab enters the calendar once, on the selected day or on the first. Arrow keys move by a day or a week. Enter or Space selects.
- Each day is read in full: "December 3: 4 reports". A change of the selection is announced.
