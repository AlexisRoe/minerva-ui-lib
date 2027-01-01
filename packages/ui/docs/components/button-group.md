---
type: Component
title: ButtonGroup
description: Two or three actions on the same thing, joined into one shape, such as "Previous" and "Next".
---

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

<!-- props: components/button-group -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `ButtonGroup` | `<fieldset>`, a group for screen readers | Joins two or three actions on the same thing. Name it with `aria-label`. |
| `ButtonGroupSeparator` | `<div>` | The line between two buttons. Screen readers skip it. |

Props of `ButtonGroup`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `aria-label` | `string` | | Names the group for screen readers, such as "Email". |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Whether the buttons stand side by side or on top of each other. |
| `disabled` | `boolean` | `false` | Switches off and dims every button in the group. Write the reason beside it. |

Props of `ButtonGroupSeparator`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'vertical'` | The direction of the line. In a vertical group, set `horizontal`. |

<!-- /props -->

Data attribute: `data-orientation`.

## How do I adapt it?

1. Join a `Button` and an `IconButton` that opens a `DropdownMenu`, for one main action with a few others behind it.

## What must stay as it is, and why?

- Use `secondary` buttons. The primary button is the one call to action in a view and stands alone.
- Never join a destructive action to a harmless one. A slip of a few pixels would be enough.

## Keyboard and screen reader

- Tab stops at every button. The arrow keys do nothing here.
- Screen readers say the group's name before the first button. They skip the lines.
