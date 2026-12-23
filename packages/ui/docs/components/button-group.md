# ButtonGroup

## What is it for?

Two or three actions on the same thing, joined into one shape, such as "Previous" and "Next".

## When should I use something else?

- Buttons that only stand beside each other: `Stack` with `direction="row"`.
- A choice between options: `ToggleGroup`, or `RadioGroup` in a form.
- More than three actions: `DropdownMenu`.

## How do I import it?

```tsx
import { ButtonGroup, ButtonGroupSeparator } from 'minerva-ui-lib/components/button-group'
```

## Smallest working example

```tsx
<ButtonGroup aria-label="Email">
  <Button variant="secondary">Previous</Button>
  <ButtonGroupSeparator />
  <Button variant="secondary">Next</Button>
</ButtonGroup>
```

## Parts, props and states

| Part | Element | Notes |
| --- | --- | --- |
| `ButtonGroup` | `<fieldset>`, a group for screen readers | `aria-label` names it. `disabled` disables every button. `orientation`: `horizontal` or `vertical`. |
| `ButtonGroupSeparator` | `<div>` | The line between two buttons. In a vertical group, set `orientation="horizontal"`. |

Data attribute: `data-orientation`.

## How do I adapt it?

1. Join a `Button` and an `IconButton` that opens a `DropdownMenu`, for one main action with a few others behind it.

## What must stay as it is, and why?

- Use `secondary` buttons. The primary button is the one call to action in a view and stands alone.
- Never join a destructive action to a harmless one. A slip of a few pixels would be enough.

## Keyboard and screen reader

- Tab stops at every button. The arrow keys do nothing here.
- Screen readers say the group's name before the first button. They skip the lines.
