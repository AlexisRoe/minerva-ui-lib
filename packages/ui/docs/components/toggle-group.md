---
type: Component
title: ToggleGroup
description: A few toggles that belong together, such as "Day", "Week" and "Month" above a list.
---

# ToggleGroup

## What is it for?

A few toggles that belong together, such as "Day", "Week" and "Month" above a list.

## When should I use something else?

- An answer in a form: `RadioGroup`, or a group of `Checkbox`.
- Views with their own content: `Tabs`.
- More than about five options: `Select`.
- Actions: `ButtonGroup`.

## How do I import it?

```tsx
import { ToggleGroup, ToggleGroupItem } from 'minerva-ui-lib/components/toggle-group'
```

## Smallest working example

```tsx
<ToggleGroup aria-label="Period" defaultValue={['week']}>
  <ToggleGroupItem value="day">Day</ToggleGroupItem>
  <ToggleGroupItem value="week">Week</ToggleGroupItem>
</ToggleGroup>
```

## Parts, props and states

<!-- props: components/toggle-group -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `ToggleGroup` | `<div role="group">` | Holds toggles that belong together, such as "Day", "Week" and "Month" above a list. |
| `ToggleGroupItem` | `<button>` | One toggle of the group. |

Props of `ToggleGroup`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `aria-label` | `string` | | Names the group for screen readers, such as "Period". |
| `value` | `readonly string[]` | | Which toggles are on, when your app decides: always a list. Needs `onValueChange`. |
| `defaultValue` | `readonly string[]` | | Which toggles are on at first, when the group keeps track itself: always a list. |
| `onValueChange` | `(groupValue: string[], eventDetails: ChangeEventDetails) => void` | | Called with the list of toggles that are on. The list is empty when none is. |
| `multiple` | `boolean` | `false` | Lets several toggles be on at once. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Whether the toggles stand side by side or on top of each other. |
| `variant` | `'default' \| 'outline'` | `'default'` | The look of every toggle in the group, as in `Toggle`. |

Props of `ToggleGroupItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | | Names the toggle in the `value` of the group. |
| `disabled` | `boolean` | `false` | Switches off this one toggle. |

<!-- /props -->

Data attributes: `data-pressed` and `data-disabled` on the items, `data-variant` and `data-orientation` on the group.

## How do I adapt it?

1. One must always be on: use `value`, and ignore an empty list in `onValueChange`.

## What must stay as it is, and why?

- Give the group a name. Without it, "Week, pressed" does not say what it changes.
- Without `multiple`, pressing the one that is on turns it off. Make sure the page makes sense then.

## Keyboard and screen reader

- Tab stops at the group once. The arrow keys move between the toggles, Enter and Space press them.
- Screen readers say the group's name, then the toggle and "pressed" or "not pressed".
