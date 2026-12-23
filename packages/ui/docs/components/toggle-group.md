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

| Part | Element | Notes |
| --- | --- | --- |
| `ToggleGroup` | `<div role="group">` | `aria-label` names it. `defaultValue`, or `value` with `onValueChange`: always a list. `multiple` lets several be on. `orientation`. `variant` as in `Toggle`. |
| `ToggleGroupItem` | `<button>` | `value` names it. `disabled`. |

Data attributes: `data-pressed` and `data-disabled` on the items, `data-variant` and `data-orientation` on the group.

## How do I adapt it?

1. One must always be on: use `value`, and ignore an empty list in `onValueChange`.

## What must stay as it is, and why?

- Give the group a name. Without it, "Week, pressed" does not say what it changes.
- Without `multiple`, pressing the one that is on turns it off. Make sure the page makes sense then.

## Keyboard and screen reader

- Tab stops at the group once. The arrow keys move between the toggles, Enter and Space press them.
- Screen readers say the group's name, then the toggle and "pressed" or "not pressed".
