# Select

## What is it for?

One choice from a list that is too long to show, such as a team. With `multiple`, several choices.

## When should I use something else?

- Up to about five options: `RadioGroup` (Phase 4), so people see them all.
- A long list that people search by typing: `Combobox` (Phase 4).
- A list of actions: `DropdownMenu` (Phase 4).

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

| Part | Notes |
| --- | --- |
| `Select` | `items` gives each value its label. `value` and `onValueChange`, or `defaultValue`. `multiple`, `name`, `required`, `disabled`, `readOnly`. |
| `SelectTrigger` | The button. Looks like `Input`. |
| `SelectValue` | The chosen label, or `placeholder`. Pass a function to format it. |
| `SelectContent` | The list, in a portal. `side`, `align`, `sideOffset`, `alignOffset`, `alignItemWithTrigger`. |
| `SelectItem` | One option: `value`, `disabled`. |
| `SelectGroup`, `SelectLabel`, `SelectSeparator` | Group long lists. |

States as data attributes: `data-popup-open` and `data-placeholder` on the trigger, `data-highlighted`, `data-selected` and `data-disabled` on options, and the field's states on the trigger.

The trigger's edge is under the 3:1 WCAG asks for, a provisional exception (C8).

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
