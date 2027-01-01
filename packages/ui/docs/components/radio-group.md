---
type: Component
title: RadioGroup
description: Exactly one choice from a few options that should all be visible, such as how often to send a summary.
---

# RadioGroup

## What is it for?

Exactly one choice from a few options that should all be visible, such as how often to send a summary.

## When should I use something else?

- More than about five options: `Select` or `Combobox`.
- Several choices at once: `Checkbox`.
- On or off: `Switch`.

## How do I import it?

```tsx
import { Field, FieldItem, FieldLabel } from 'minerva-ui-lib/components/field'
import { RadioGroup, RadioGroupItem } from 'minerva-ui-lib/components/radio-group'
```

## Smallest working example

```tsx
<Field name="summary">
  <span id="summary">Send a summary</span>
  <RadioGroup aria-labelledby="summary" defaultValue="week">
    <FieldItem>
      <FieldLabel className="flex items-center gap-2">
        <RadioGroupItem value="day" />
        Every day
      </FieldLabel>
    </FieldItem>
    <FieldItem>
      <FieldLabel className="flex items-center gap-2">
        <RadioGroupItem value="week" />
        Every week
      </FieldLabel>
    </FieldItem>
  </RadioGroup>
</Field>
```

## Parts, props and states

<!-- props: components/radio-group -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `RadioGroup` | `<div role="radiogroup">` | Exactly one choice from a few options that should all be visible. Name it with `aria-labelledby`. |
| `RadioGroupItem` | `<span role="radio">` | One option. Put it inside a `FieldLabel` with its text. |

Props of `RadioGroup`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `Value` | | The `value` of the selected option, when your app decides. Needs `onValueChange`. |
| `onValueChange` | `(value: Value, eventDetails: ChangeEventDetails) => void` | | Called with the `value` of the option people select. |
| `defaultValue` | `Value` | | The `value` of the option selected at first, when the group keeps track itself. Leave it out when the choice matters. |
| `name` | `string` | | Names the choice when the form is sent. Inside a `Field`, set it there. |
| `required` | `boolean` | `false` | The form cannot be sent without a choice. |
| `disabled` | `boolean` | `false` | Switches off every option. Write the reason beside the group. |
| `readOnly` | `boolean` | `false` | People can read the choice, but not change it. |

Props of `RadioGroupItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `unknown` | required | What the group reports when this option is selected. |
| `disabled` | `boolean` | `false` | Switches off this one option. |

<!-- /props -->

`FieldItem` comes from `Field`. It wraps each option, so its label belongs to that option and not to the whole field.

States as data attributes on each item: `data-checked`, `data-unchecked`, `data-disabled`, and `data-invalid` inside a `Field`.

The selected option is black in the light mode and white in the dark.

## How do I adapt it?

1. Add a `FieldDescription` and a `FieldError` to the field.
2. Lay the options out in a row with `className`: `className="flex gap-6"`.

## What must stay as it is, and why?

- The group needs a name, with `aria-labelledby`, and each option its own `FieldLabel` in a `FieldItem`.
- The dot carries the state, so it does not depend on colour.
- Don't preselect an option when the choice matters. Let people choose.

## Keyboard and screen reader

- The group is one tab stop: Tab goes to the selected option, or to the first.
- The arrow keys move and select, and wrap at the ends. Space selects the focused option.
- Screen readers say the group's name, the option and its state.
- In a contrast theme, the selected option has the highlight colour of the theme.
