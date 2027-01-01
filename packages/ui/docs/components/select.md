---
type: Component
title: Select
description: One choice from a list that is too long to show, such as a team.
---

# Select

## What is it for?

One choice from a list that is too long to show, such as a team. With `multiple`, several choices.

## When should I use something else?

- Up to about five options: `RadioGroup`, so people see them all.
- A long list that people search by typing: `Combobox`.
- A list of actions: `DropdownMenu`.

## How do I import it?

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'minerva-ui-lib/components/select'
```

## Smallest working example

```tsx
const teams = [
  { value: 'finance', label: 'Finance' },
  { value: 'sales', label: 'Sales' },
]

<Field name="team">
  <FieldLabel nativeLabel={false} render={<div />}>Team</FieldLabel>
  <Select items={teams}>
    <SelectTrigger>
      <SelectValue placeholder="Choose a team" />
    </SelectTrigger>
    <SelectContent>
      {teams.map((team) => (
        <SelectItem key={team.value} value={team.value}>{team.label}</SelectItem>
      ))}
    </SelectContent>
  </Select>
</Field>
```

## Parts, props and states

<!-- props: components/select -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Select` | nothing | Holds the parts and the choice: one from a list, or several with `multiple`. |
| `SelectTrigger` | `<button>` | The button that shows the choice and opens the list. Looks like `Input`. |
| `SelectValue` | `<span>` | The label of the choice, inside the trigger. Pass a function as `children` to format it. |
| `SelectContent` | portal and list | The list with the options. |
| `SelectItem` | `<div>` | One option. |
| `SelectGroup` | `<div>` | Options that belong together, in a long list. Name them with a `SelectLabel`. |
| `SelectLabel` | `<div>` | The name of a group of options. For the name of the whole select, use `FieldLabel`. |
| `SelectSeparator` | `<div>` | A line between groups. |

Props of `Select`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly Group<any>[] \| readonly { label: React.ReactNode; value: any; }[] \| Record<string, ReactNode>` | | Gives each value its label: a list of `{ value, label }`, or an object. Without it, the trigger shows the raw value. |
| `value` | `NonNullable<Multiple extends true ? readonly Value[] : Value>` | | The chosen value, when your app decides. Needs `onValueChange`. With `multiple`, a list. |
| `onValueChange` | `(value: (Multiple extends true ? Value[] : Value) \| (Multiple extends true ? never : null), eventDetails: SelectRootChangeEventDetails) => void` | | Called with the new value when someone chooses. |
| `defaultValue` | `NonNullable<Multiple extends true ? readonly Value[] : Value>` | | The value chosen at first, when the select keeps track itself. |
| `multiple` | `Multiple` | `false` | Lets people choose several options. |
| `name` | `string` | | Names the value when a form is sent. A `Field` with a `name` does this too. |
| `required` | `boolean` | `false` | A value must be chosen before the form can be sent. |
| `disabled` | `boolean` | `false` | Switches it off. Write the reason beside it. |
| `readOnly` | `boolean` | `false` | Shows the choice, but it cannot be changed. |

Props of `SelectValue`:

| Prop | Type | What it does |
| --- | --- | --- |
| `placeholder` | `ReactNode` | What to show while nothing is chosen. |

Props of `SelectContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'inline-start' \| 'inline-end'` | `'bottom'` | The side of the trigger it opens on. It flips by itself when there is no room. |
| `sideOffset` | `number \| OffsetFunction` | `4` | The gap to the trigger, in pixels. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Which edge of the trigger it lines up with, or its middle. |
| `alignOffset` | `number \| OffsetFunction` | `0` | Moves it along that side, in pixels. |
| `alignItemWithTrigger` | `boolean` | `true` | Opens the list over the trigger, with the chosen option on top of it. Only with a mouse, and when there is room. `false` opens it below the trigger. |

Props of `SelectItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `any` | | What the field gets when this option is chosen. |
| `disabled` | `boolean` | `false` | Dims the option, and it cannot be chosen. |

<!-- /props -->

States as data attributes: `data-popup-open` and `data-placeholder` on the trigger, `data-highlighted`, `data-selected` and `data-disabled` on options, and the field's states on the trigger.

## How do I adapt it?

1. Set the width with `className` on the trigger. The list follows it.
2. Set `alignItemWithTrigger={false}` to open the list below the trigger and not over it.

## What must stay as it is, and why?

- Give it a name: a `FieldLabel`, or `aria-label` on the trigger. `nativeLabel={false}` keeps a click on the label from opening the list.
- Always pass `items`. Without it, the trigger shows the raw value.
- Don't remove the ring on the highlighted option. It shows where the keyboard is.

## Keyboard and screen reader

- Enter, Space or an arrow key opens the list. The arrows, Home and End move, and typing jumps to a match.
- Enter chooses, Escape closes without a change, and focus returns to the trigger.
- Screen readers say the label, the choice, and each option with its state.
