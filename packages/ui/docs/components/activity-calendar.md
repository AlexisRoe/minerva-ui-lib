# ActivityCalendar

## What is it for?

Shows how many emails a team reported on each day of a month.

## When should I use something else?

- Choosing a date: an `Input` with `type="date"`.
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

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `month` | `string` | | `2026-12`. |
| `totals` | `Record<string, number>` | | The team's reports per day. Days left out have none. |
| `selected` | `string` | | `2026-12-03`. |
| `onSelectedChange` | `(date: string) => void` | | Makes the days buttons. Without it the calendar only shows. |
| `weekStartsOn` | `number` | `1` | 1 is Monday, 0 is Sunday. |

`ActivityDayCell` is one day: `date`, `reports`, `selected`, `onSelect`. The calendar places them.

Data attributes on a day: `data-reports`, `data-selected`. Month and weekdays follow the app's language.

## How do I adapt it?

1. Put it on a white card, such as a `FeatureCardView`. The weekday colours are made for white.
2. For other months, keep `month` in your state and put two `IconButton`s above the calendar.

## What must stay as it is, and why?

- It takes dates and numbers. There is no prop for a name, on purpose: analytics show teams, never people (threat model TM9). For a very small team, a total can still point to one person, so add small teams together.
- Don't rank days or teams, and don't colour a day as good or bad.
- The sentence below the calendar stays. The number on the selected day is hard to read for now (provisional colour C4), and the sentence says it in words.

## Keyboard and screen reader

- Tab enters the calendar once, on the selected day or on the first. Arrow keys move by a day or a week. Enter or Space selects.
- Each day is read in full: "December 3: 4 reports". A change of the selection is announced.
