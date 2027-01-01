---
type: Component
title: DateRangePicker
description: A first and a last day, for a report, an export or a log.
---

# DateRangePicker

## What is it for?

A first and a last day, for a report, an export or a log. Quick choices such as "Last 7 days" save the typing.

## When should I use something else?

- One date: `DatePicker`.
- Two or three fixed periods that filter a list: `ToggleGroup`.

## How do I import it?

```tsx
import { DateRangePicker } from 'minerva-ui-lib/components/date-range-picker'
```

## Smallest working example

```tsx
<DateRangePicker aria-label="Period of the report" defaultValue={{ start: null, end: null }} />
```

## Parts, props and states

<!-- props: components/date-range-picker -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `DatePeriod` | | The period, when your app decides, as `{ start: '2026-10-01', end: '2026-10-31' }`. Needs `onValueChange`. |
| `defaultValue` | `DatePeriod` | | The period at first, when the fields keep track themselves. |
| `onValueChange` | `(value: DatePeriod, details: DateRangeChangeDetails) => void` | | Called with the period on every change. A day is `null` while it is missing or wrong, and `details.problem` says which. |
| `min` | `string` | | The earliest day, as `2026-10-01`. Holds for typing as well. |
| `max` | `string` | | The latest day, as `2026-10-31`. Holds for typing as well. |
| `blocked` | `readonly string[] \| ((day: string) => boolean)` | | Days that cannot be the first or the last one: a list, or a function that says `true` for such a day. They may lie in between. |
| `presets` | `readonly DatePreset[]` | the last 7 days, the last 30 days, last month | The quick choices above the calendar. An empty list leaves them out. |
| `error` | `string` | | What your app or the server found wrong, such as "Choose 90 days at most." Shown below the fields and read with both. |
| `startName` | `string` | | Names the first day when the form is sent, as `2026-10-01`. |
| `endName` | `string` | | Names the last day when the form is sent, as `2026-10-31`. |
| `required` | `boolean` | `false` | The form cannot be sent without both days. |
| `disabled` | `boolean` | `false` | Switches both fields off. Write the reason beside them. |
| `today` | `string` | today on the device | The day that is marked as today, as `2026-10-01`. Set it if your app works in another time zone than the device. |
| `ref` | `Ref<HTMLInputElement>` | | A ref to the first input, to move the focus there. |
| `aria-label` | `string` | | What the period is for: "Period of the report". Required, unless `aria-labelledby` is set. |
| `aria-labelledby` | `string` | | The id of the heading that names the period, instead of `aria-label`. |

<!-- /props -->

The value is a `DatePeriod`: `{ start: '2026-10-01', end: '2026-10-31' }`. Both days belong to the period. A day is `null` while it is missing or wrong. `details.problem` is `null`, `order` when the last day is before the first, or one of the problems of [`DatePicker`](date-picker.md).

A `DatePreset` is a quick choice: a `label` and a `period`, or a function that gets today and returns one.

## How do I adapt it?

1. **Your own quick choices** replace the usual ones:

   ```tsx
   <DateRangePicker
     aria-label="Period of the export"
     presets={[{ label: 'This year', period: (today) => ({ start: `${today.slice(0, 4)}-01-01`, end: today }) }]}
   />
   ```

2. **Reports of the past:** `max` with today. Quick choices outside the limits are left out.
3. **An error** of your app or the server goes to `error`, not to a `FieldError`. It is read with both fields.
4. **A form without JavaScript of its own:** `startName` and `endName` name the two days.

## What must stay as it is, and why?

- **Not inside a `Field`.** It has a label for each day. Name the group with `aria-label` or `aria-labelledby`.
- **The days are never swapped.** Whoever typed them in the wrong order may have mistyped one, so the field explains it.
- `blocked` days may lie inside a period. They cannot be its first or last day.

## Keyboard and screen reader

- Each field has its own button, "Choose the first day" and "Choose the last day". The calendar opens for that day, says which one comes next, and closes after the second.
- In the calendar the keys are those of [`Calendar`](calendar.md). The quick choices stand before the days, so Shift and Tab lead there.
- Escape closes it and gives the focus back. What was chosen until then stays.
