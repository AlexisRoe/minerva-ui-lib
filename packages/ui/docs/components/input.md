---
type: Component
title: Input
description: "A single line of text: an email address, a name, a search term."
---

# Input

## What is it for?

A single line of text: an email address, a name, a search term.

## When should I use something else?

- Several lines: `Textarea`.
- A number with steps: `NumberField`.
- A choice from a list: `Select` or `Combobox`.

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

<!-- props: components/input -->

| Prop | Type | What it does |
| --- | --- | --- |
| `className` | string or function of state | Layout only, such as `max-w-xs`. A function gets the state of the field. |

<!-- /props -->

Every other prop of `<input>` works too. Inside a `Field` it takes the field's `data-invalid`, `data-disabled`, `data-touched`, `data-dirty`, `data-filled` and `data-focused`.

Text is 16px, so mobile browsers do not zoom in. The field is a card-coloured box with the height and the radius of a button, so both line up in a row.

## How do I adapt it?

1. Set `type`, `autoComplete` and `inputMode` for the content.
2. Set the width with `className`: `className="max-w-xs"`.
3. The text starts where the page starts, and an email address, web address or phone number always at the left. For a name in any language, add [`dir="auto"`](../guides/i18n.md#text-that-people-wrote).

## What must stay as it is, and why?

- Never without a label. Use `Field` and `FieldLabel`.
- Don't remove the focus ring or the invalid ring.

## Keyboard and screen reader

- Tab moves to the input. The label, description and error are read with it.
- At least 24 pixels high, 44 pixels on touch screens.
