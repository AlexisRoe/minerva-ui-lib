---
type: Component
title: Textarea
description: "Text with several lines: a note for the reporter, the reason for a decision."
---

# Textarea

## What is it for?

Text with several lines: a note for the reporter, the reason for a decision.

## When should I use something else?

- One line: `Input`.
- Showing text from a reported email: `UntrustedText`, never a read-only text area.

## How do I import it?

```tsx
import { Textarea } from 'minerva-ui-lib/components/textarea'
```

## Smallest working example

Always inside a `Field`, so it has a label:

```tsx
<Field>
  <FieldLabel>Note for the reporter</FieldLabel>
  <Textarea name="note" />
</Field>
```

## Parts, props and states

<!-- props: components/textarea -->

| Prop | Type | What it does |
| --- | --- | --- |
| `className` | string or function of state | Layout only, such as `max-h-60`. A function gets the state of the field. |
| `onValueChange` | `(value: string, eventDetails: ChangeEventDetails) => void` | Called with the new text on every change. |

<!-- /props -->

Every other prop of `<textarea>` works too. Inside a `Field` it takes the field's `data-invalid`, `data-disabled`, `data-touched`, `data-dirty`, `data-filled` and `data-focused`.

It looks like `Input`: 16px text and square corners. It is at least 64 pixels high and grows with its text in browsers that support `field-sizing`; elsewhere it scrolls.

## How do I adapt it?

1. Set `rows` for a taller start in browsers without `field-sizing`, and `maxLength` for a limit.
2. Limit the height with `className`: `className="max-h-60"`.
3. The first letter decides whether the text runs from the left or the right. For one side always, set `dir`.

## What must stay as it is, and why?

- Never without a label. Use `Field` and `FieldLabel`.
- Don't remove the focus ring or the invalid ring.

## Keyboard and screen reader

- Tab moves to the text area and out of it again. Enter starts a new line.
- The label, description and error are read with it.
