# Input

## What is it for?

A single line of text: an email address, a name, a search term.

## When should I use something else?

- Several lines: `Textarea` (Phase 4).
- A number with steps: `NumberField` (Phase 4).
- A choice from a list: `Combobox`, or `Select` (Phase 4).

## How do I import it?

```tsx
import { Input } from 'minerva-ui-lib/components/input'
```

## Smallest working example

Always inside a `Field`, so it has a label:

```tsx
<Field>
  <FieldLabel>Sender</FieldLabel>
  <Input type="email" />
</Field>
```

## Parts, props and states

Every prop of `<input>`, plus `className` as a string or a function of state. Inside a `Field` it takes the field's `data-invalid`, `data-disabled`, `data-touched`, `data-dirty`, `data-filled` and `data-focused`.

Text is 16px, so mobile browsers do not zoom in. The field is a card-coloured box with a 12px radius and the button's padding (DESIGN.md, Text Field). Its 1px edge is under the 3:1 WCAG asks for, a provisional exception (C8).

## How do I adapt it?

1. Set `type`, `autoComplete` and `inputMode` for the content.
2. Set the width with `className`: `className="max-w-xs"`.

## What must stay as it is, and why?

- Never without a label. Use `Field` and `FieldLabel`.
- Don't remove the focus ring or the invalid ring.

## Keyboard and screen reader

- Tab moves to the input. The label, description and error are read with it.
- At least 24 pixels high, 44 pixels on touch screens.
