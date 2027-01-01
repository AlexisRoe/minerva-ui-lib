---
type: Component
title: Calendar
description: A month to choose one day, several days or a period, where people need to see the weeks.
---

# Calendar

## What is it for?

A month to choose one day, several days or a period, where people need to see the weeks.

## When should I use something else?

- A date in a form: `DatePicker`. People can also type there, which is faster for a date they know.
- A period in a form: `DateRangePicker`.
- What a team reported on each day: `ActivityCalendar`. The meetings of a week: `WeekCalendar`.

## How do I import it?

```tsx
import { Calendar } from 'minerva-ui-lib/components/calendar'
```

## Smallest working example

```tsx
<Calendar value={day} onValueChange={setDay} />
```

## Parts, props and states

<!-- props: components/calendar -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `min` | `string` | | The earliest day, as `2026-10-01`. |
| `max` | `string` | | The latest day, as `2026-10-31`. |
| `blocked` | `readonly string[] \| ((day: string) => boolean)` | | Days between them that cannot be chosen: a list, or a function that says `true` for such a day. |
| `defaultMonth` | `string` | the month of the value, or this month | The month shown at first, as `2026-10`. |
| `months` | `1 \| 2` | `1` | How many months stand side by side. Below each other where there is no room. |
| `today` | `string` | today on the device | The day that is marked as today, as `2026-10-01`. Set it if your app works in another time zone than the device. |
| `weekStartsOn` | `number` | what is usual where the language is spoken | The first column: 1 is Monday, 0 or 7 is Sunday. |
| `mode` | `'single'` | `'single'` | What people choose: `single` is one day, `multiple` several days, `range` a period with a first and a last day. |
| `value` | `string \| null` | | What is chosen, when your app decides: a day such as `2026-10-01` or `null`, a list of days, or a `DatePeriod`. Needs `onValueChange`. |
| `defaultValue` | `string \| null` | | What is chosen at first, when the calendar keeps track itself. |
| `onValueChange` | `(value: string) => void` | | Called with what is chosen now, in the same form as `value`. |

<!-- /props -->

`value`, `defaultValue` and `onValueChange` follow the `mode`:

| `mode` | The value |
| --- | --- |
| `single` | `'2026-10-01'`, or `null` |
| `multiple` | `['2026-10-01', '2026-10-05']`, in the order of the calendar |
| `range` | A `DatePeriod`: `{ start: '2026-10-01', end: '2026-10-31' }`. `end` is `null` after the first press |

A day is always a text such as `2026-10-01`, never a `Date`. A `Date` is a moment, and becomes another day in another time zone.

## How do I adapt it?

1. Limit the days with `min` and `max`, and take out single ones with `blocked`: `blocked={(day) => holidays.includes(day)}`. Say the reason beside the calendar.
2. Show two months with `months={2}` where people choose long periods.
3. The first day of the week follows the language. For English outside America use `en-GB` as the language of the app, or set `weekStartsOn={1}`.
4. Fill a narrow place with `className="w-full"`.

## What must stay as it is, and why?

- Today stays underlined and is named below the days. The line alone does not say what it means.
- Take `DatePicker` in a form. A calendar alone is slow for somebody who knows the date, or who cannot use a mouse.

## Keyboard and screen reader

- Tab reaches the arrows for the months, then one day: the chosen one, today, or the first that can be chosen.
- The arrow keys go by a day or a week, Page Up and Page Down by a month, and with Shift by a year. Home and End go to the ends of the week. Enter or Space chooses.
- Days that cannot be chosen are skipped.
- A day is read in full: "Friday, October 9, 2026, first day". A new month is announced.
