---
type: Component
title: NumberField
description: An exact number that people type or step to, such as the days an email stays in quarantine.
---

# NumberField

## What is it for?

An exact number that people type or step to, such as the days an email stays in quarantine.

## When should I use something else?

- A rough position in a range: `Slider`.
- Digits that are not a quantity, such as a postcode or a code: `Input` with `inputMode="numeric"`.

## How do I import it?

```tsx
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from 'minerva-ui-lib/components/number-field'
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

<!-- props: components/number-field -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `NumberField` | `<div>` | An exact number that people type or step to, such as the days an email stays in quarantine. |
| `NumberFieldGroup` | `<div>` | Holds the input and the buttons. |
| `NumberFieldInput` | `<input>` | The text input. People can type a number as well as step to it. |
| `NumberFieldDecrement` | `<button>` | One step down. Disabled at the lowest number. |
| `NumberFieldIncrement` | `<button>` | One step up. Disabled at the highest number. |

Props of `NumberField`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number \| null` | | The number, when your app decides. `null` when the field is empty. Needs `onValueChange`. |
| `onValueChange` | `(value: number \| null, eventDetails: ChangeEventDetails) => void` | | Called with the new number, or `null` when the field is empty. |
| `defaultValue` | `number` | | The number at first, when the field keeps track itself. |
| `min` | `number` | | The lowest number. A lower one is changed to it when focus leaves. |
| `max` | `number` | | The highest number. A higher one is changed to it when focus leaves. |
| `step` | `number \| 'any'` | `1` | How far the buttons and the arrow keys go. `any` turns off the check of the steps when the form is sent. |
| `largeStep` | `number` | `10` | How far the arrow keys go with Shift. |
| `smallStep` | `number` | `0.1` | How far the arrow keys go with Alt. |
| `format` | `Intl.NumberFormatOptions` | | How the number reads, such as a unit or a percentage. The options of `Intl.NumberFormat`. |
| `locale` | `Intl.LocalesArgument` | | The language the number is written in. Left out, it is the browser's. |
| `name` | `string` | | Names the number when the form is sent. Inside a `Field`, set it there. |
| `required` | `boolean` | `false` | The form cannot be sent without a number. |
| `disabled` | `boolean` | `false` | Switches the field off. Write the reason beside it. |

<!-- /props -->

States as data attributes: the field's `data-invalid`, `data-disabled`, `data-touched`, `data-dirty`, `data-filled` and `data-focused`.

## How do I adapt it?

1. Set the width with `className` on `NumberField`: `className="max-w-40"`.
2. Use `format` for units and percentages.
3. Leave out the buttons when stepping makes no sense, and add `className="px-3 text-start"` to the input.

## What must stay as it is, and why?

- Never without a label. Say the limits in a `FieldDescription`, because a number past them is changed to the limit when focus leaves.

## Keyboard and screen reader

- The input is the only tab stop. The arrow keys step, Home and End go to the limits.
- The buttons are for mouse and touch. Their names and the input's role come from the `ui` namespace.
