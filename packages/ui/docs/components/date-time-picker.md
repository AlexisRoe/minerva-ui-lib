---
type: Component
title: DateTimePicker
description: A date and a time, such as the start of a campaign.
---

# DateTimePicker

## What is it for?

A date and a time, such as the start of a campaign. It says which time zone is meant, on the screen and in the value.

## When should I use something else?

- The time does not matter: `DatePicker`.
- One of a few free times: `TimeSlots`.

## How do I import it?

```tsx
import { DateTimePicker } from 'minerva-ui-lib/components/date-time-picker'
```

## Smallest working example

```tsx
<DateTimePicker aria-label="Start of the campaign" timeZone="Europe/Berlin" value={start} onValueChange={setStart} />
```

## Parts, props and states

<!-- props: components/date-time-picker -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `timeZone` | `string` | required | The time zone that the date and the time are meant in, as `Europe/Berlin`. It is shown below the fields. |
| `value` | `string \| null` | | The date with its time, when your app decides, as `2026-10-25T02:30:00+01:00[Europe/Berlin]`. `null` when there is none. A moment in another zone is shown in `timeZone`. Needs `onValueChange`. |
| `defaultValue` | `string \| null` | `null` | The date with its time at first, when the fields keep track themselves. |
| `onValueChange` | `(value: string \| null, details: DateTimeChangeDetails) => void` | | Called with the value on every change, or `null` while it is not complete. `details.problem` says why. |
| `min` | `string` | | The earliest day in that zone, as `2026-10-01`. Holds for typing as well. |
| `max` | `string` | | The latest day in that zone, as `2026-10-31`. Holds for typing as well. |
| `blocked` | `readonly string[] \| ((day: string) => boolean)` | | Days between them that cannot be chosen: a list, or a function that says `true` for such a day. |
| `error` | `string` | | What your app or the server found wrong, such as "Choose a time in the future." Shown below the fields and read with both. |
| `name` | `string` | | Names the value when the form is sent. |
| `required` | `boolean` | `false` | The form cannot be sent without a date and a time. |
| `disabled` | `boolean` | `false` | Switches both fields off. Write the reason beside them. |
| `today` | `string` | today in `timeZone` | The day that is marked as today, as `2026-10-01`. |
| `ref` | `Ref<HTMLInputElement>` | | A ref to the input for the date, to move the focus there. |
| `aria-label` | `string` | | What the date is for: "Send the report". Required, unless `aria-labelledby` is set. |
| `aria-labelledby` | `string` | | The id of the heading that names it, instead of `aria-label`. |

<!-- /props -->

The value is `2026-10-25T02:30:00+01:00[Europe/Berlin]`: the date and the time on the clocks there, the distance to UTC, and the zone. This is the format of RFC 9557, which `Temporal.ZonedDateTime` reads. A server that does not know it takes the part before the bracket, an ordinary ISO 8601 time. A moment such as `2026-10-25T01:30:00Z` can be passed in as well.

`details.problem` is `null`, a problem of [`DatePicker`](date-picker.md), or:

| `problem` | What it means |
| --- | --- |
| `time` | The text is no time |
| `halfDay` | "2:30" in a language with AM and PM |
| `noDay`, `noTime` | One half is missing |
| `skipped` | The clocks go forward, and this hour is left out |
| `repeated` | The clocks go back, this hour comes twice, and nobody has chosen which one |

## How do I adapt it?

1. **Which zone?** The one in which the thing happens, such as the zone of the organisation. For the zone of the person, pass `Intl.DateTimeFormat().resolvedOptions().timeZone`.
2. **Limits** are whole days in that zone. Check a time, such as "not in the past", in your app and pass the message to `error`.
3. **In a form:** `name` sends the whole value.

## What must stay as it is, and why?

- **The zone stays visible.** "9:00" means another moment for a colleague in New York.
- **Not inside a `Field`.** It has its own labels. Name the group with `aria-label` or `aria-labelledby`.
- Keep the whole value. Without the distance to UTC nobody can tell the first 2:30 from the second.

## Keyboard and screen reader

- The date, the button with the calendar, the time. The zone is read with both fields.
- The time can be typed as `14:30` in every language, and as `2:30 PM`.
- When an hour comes twice, two buttons ask which one is meant. They come after the time, and the question is announced.
- A missing half is explained when focus leaves both fields, not in between.
