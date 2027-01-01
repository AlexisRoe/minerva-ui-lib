---
type: Component
title: TimeSlots
description: Picks exactly one time out of a few, such as for a call.
---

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

<!-- props: minerva/time-slots TimeSlots TimeSlot -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `TimeSlots` | `<div>` with radio buttons | Picks exactly one time out of a few, such as for a call. |
| `TimeSlot` | | One time to choose from. |

Props of `TimeSlots`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `slots` | `readonly TimeSlot[]` | required | The times to choose from, in order. |
| `value` | `string` | | The chosen time, when your app keeps it. Needs `onValueChange`. |
| `defaultValue` | `string` | | The time chosen at first, when the component keeps track itself. |
| `onValueChange` | `(value: string, eventDetails: ChangeEventDetails) => void` | | Called with the `value` of the time someone chose. |
| `name` | `string` | | The name of the field in a form. |
| `required` | `boolean` | `false` | Whether a form needs a time before it can be sent. |
| `disabled` | `boolean` | `false` | Switches all times off. For a single one, set `disabled` in `slots`. |
| `aria-label` | `string` | | What the times are for: "Thursday, October 22". Required, unless `aria-labelledby` is set. |
| `aria-labelledby` | `string` | | The `id` of the element that names the times, such as the day above them. Required, unless `aria-label` is set. |

Props of `TimeSlot`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | required | What the form and `onValueChange` get, such as `2026-10-22T10:00`. |
| `label` | `string` | required | The time as people read it, in their language: "10:00am". |
| `disabled` | `boolean` | `false` | Marks a time that is full or no longer free. It cannot be chosen, and is read as "full". |

<!-- /props -->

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
