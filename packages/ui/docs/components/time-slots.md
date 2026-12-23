# TimeSlots

## What is it for?

Picks exactly one time out of a few, such as for a call.

## When should I use something else?

- A choice that can be turned off again: `ToggleGroup`.
- Options that need a sentence each: `RadioGroup`.
- More than about twenty times: `Select`.

## How do I import it?

```tsx
import { TimeSlots } from 'minerva-ui-lib/minerva/time-slots'
```

## Smallest working example

```tsx
<TimeSlots
  aria-label="Thursday, October 22"
  name="time"
  slots={[
    { value: '2026-10-22T09:00', label: '9:00am' },
    { value: '2026-10-22T09:30', label: '9:30am', disabled: true },
    { value: '2026-10-22T10:00', label: '10:00am' },
  ]}
/>
```

## Parts, props and states

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `slots` | `TimeSlot[]` | | `value`, `label`, and `disabled` for a full one. |
| `aria-label` or `aria-labelledby` | `string` | | Required: what the times are for. |
| `value`, `defaultValue` | `string` | | |
| `onValueChange` | `(value: string) => void` | | |
| `name`, `required`, `disabled` | | | As in a form. |

Data attributes on a time: `data-checked`, `data-disabled`.

## How do I adapt it?

1. Write the day above the times and point `aria-labelledby` at it.
2. Format the labels in the reader's language and zone.
3. For a day without a free time, show a sentence or an `EmptyState` instead of an empty group.

## What must stay as it is, and why?

- A full time is crossed out and read as "full", so it does not depend on the paler ink.
- Your server decides whether a time is still free. Someone else may take it while the page is open.

## Keyboard and screen reader

- Tab enters the times once. The arrow keys move and select, and skip the full ones.
- Each time is a radio button: "10:00am, selected, 3 of 3".
