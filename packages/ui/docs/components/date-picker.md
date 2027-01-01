---
type: Component
title: DatePicker
description: One date in a form, such as the first day of a report.
---

# DatePicker

## What is it for?

One date in a form, such as the first day of a report. People type it, or choose it in a calendar.

## When should I use something else?

- A first and a last day: `DateRangePicker`.
- A date with a time: `DateTimePicker`.
- One of a few free times: `TimeSlots`.

## How do I import it?

```tsx
import { DatePicker } from 'minerva-ui-lib/components/date-picker'
```

## Smallest working example

```tsx
<Field name="firstDay">
  <FieldLabel>First day</FieldLabel>
  <DatePicker value={day} onValueChange={setDay} />
</Field>
```

## Parts, props and states

<!-- props: components/date-picker -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string \| null` | | The date, when your app decides, as `2026-10-01`. `null` when there is none. Needs `onValueChange`. |
| `defaultValue` | `string \| null` | `null` | The date at first, when the field keeps track itself. |
| `onValueChange` | `(value: string \| null, details: DateChangeDetails) => void` | | Called with the date on every change, or `null` while there is none. `details.problem` says whether the field is empty or wrong. |
| `min` | `string` | | The earliest date, as `2026-10-01`. Holds for typing as well. |
| `max` | `string` | | The latest date, as `2026-10-31`. Holds for typing as well. |
| `blocked` | `readonly string[] \| ((day: string) => boolean)` | | Dates between them that cannot be chosen: a list, or a function that says `true` for such a date. |
| `name` | `string` | | Names the date when the form is sent, as `2026-10-01`. Inside a `Field`, set it there. |
| `disabled` | `boolean` | `false` | Switches the field off. Write the reason beside it. Inside a `Field`, set it there. |
| `today` | `string` | today on the device | The day that is marked as today, as `2026-10-01`. Set it if your app works in another time zone than the device. |
| `ref` | `Ref<HTMLInputElement>` | | A ref to the input, to move the focus there. |
| `id` | `string` | | The id of the input. Inside a `Field` it gets one by itself. |
| `aria-label` | `string` | | Names the input where there is no `FieldLabel`. |
| `aria-labelledby` | `string` | | The id of the element that names the input, instead of `aria-label`. |
| `aria-describedby` | `string` | | The id of a hint outside the `Field`. It is read with the input. |
| `required` | `boolean` | | The form cannot be sent without a value. |

<!-- /props -->

`day` is a text such as `2026-10-01`, or `null`. The form sends the same text, or an empty one.

`details.problem` tells an empty field from a wrong one. In both cases the date is `null`:

| `problem` | What was typed |
| --- | --- |
| `null` | Nothing, or a right date |
| `format` | Not a date in the order of the language: `10/01/2026` on a German page |
| `year` | A year with fewer than four digits |
| `impossible` | A day that does not exist: `31.02.2026` |
| `early`, `late`, `blocked` | A date outside `min` and `max`, or one that is blocked |

The field explains each of these itself, below the input, when focus leaves it or Enter is pressed. Your `FieldError` is for the rest, such as a missing date.

## How do I adapt it?

1. **Limits:** `min`, `max` and `blocked` hold for typing and for the calendar. Name them in a `FieldDescription`.
2. **Another time zone than the device:** set `today`, so that the calendar marks the right day.
3. **The order of a date** follows the language of the page: `10/01/2026` for `en`, `01/10/2026` for `en-GB`, `01.10.2026` for `de`. Choose the language of your app with that in mind.
4. In a form with checks: [Forms](../guides/forms.md).

## What must stay as it is, and why?

- **Don't correct what people typed.** A wrong date that changes silently ends up in the wrong report. That is why the text stays, and why `01.10.2026` on an English page is explained and not guessed: it could be January or October.
- Don't turn the value into a `Date` to store or send it. It would be a moment, and another day elsewhere.
- Don't send the form while there is a `problem`. The server checks the date again.

## Keyboard and screen reader

- The input comes first, then the button with the calendar. The button also says the chosen date.
- `2026-10-01` can be typed in every language.
- In the calendar: the arrow keys go by a day or a week, Page Up and Page Down by a month, Home and End to the ends of the week. Enter chooses. Escape closes, and the focus goes back to the button.
- An explanation is announced when it appears, and read with the input.
- On a phone the calendar is a `Drawer`, with days 44px high.
