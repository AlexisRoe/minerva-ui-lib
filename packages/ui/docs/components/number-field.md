# NumberField

## What is it for?

An exact number that people type or step to, such as the days an email stays in quarantine.

## When should I use something else?

- A rough position in a range: `Slider` (Phase 4).
- Digits that are not a quantity, such as a postcode or a code: `Input` with `inputMode="numeric"`.

## How do I import it?

```tsx
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from 'minerva-ui-lib/components/number-field'
```

## Smallest working example

```tsx
<Field name="days">
  <FieldLabel>Days in quarantine</FieldLabel>
  <NumberField defaultValue={30} min={1} max={90}>
    <NumberFieldGroup>
      <NumberFieldDecrement />
      <NumberFieldInput />
      <NumberFieldIncrement />
    </NumberFieldGroup>
  </NumberField>
</Field>
```

## Parts, props and states

| Part | Notes |
| --- | --- |
| `NumberField` | `value` and `onValueChange` (a number, or `null` when empty), or `defaultValue`. `min`, `max`, `step`, `largeStep`, `smallStep`, `format`, `locale`, `name`, `required`, `disabled`. |
| `NumberFieldGroup` | Holds the input and the buttons. |
| `NumberFieldInput` | The text input. |
| `NumberFieldDecrement`, `NumberFieldIncrement` | The step buttons. Disabled at the limits. |

States as data attributes: the field's `data-invalid`, `data-disabled`, `data-touched`, `data-dirty`, `data-filled` and `data-focused`.

The field's edge is under the 3:1 WCAG asks for, a provisional exception (C8).

## How do I adapt it?

1. Set the width with `className` on `NumberField`: `className="max-w-40"`.
2. Use `format` for units and percentages.
3. Leave out the buttons when stepping makes no sense, and add `className="px-3 text-left"` to the input.

## What must stay as it is, and why?

- Never without a label. Say the limits in a `FieldDescription`, because a number past them is changed to the limit when focus leaves.

## Keyboard and screen reader

- The input is the only tab stop. The arrow keys step, Home and End go to the limits.
- The buttons are for mouse and touch. Their names and the input's role come from the `ui` namespace.
