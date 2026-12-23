# RadioGroup

## What is it for?

Exactly one choice from a few options that should all be visible, such as how often to send a summary.

## When should I use something else?

- More than about five options: `Select` or `Combobox` (Phase 4).
- Several choices at once: `Checkbox` (Phase 4).
- On or off: `Switch` (Phase 4).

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

| Part | Notes |
| --- | --- |
| `RadioGroup` | `value` and `onValueChange`, or `defaultValue`. `name`, `required`, `disabled`, `readOnly`. |
| `RadioGroupItem` | `value` is required. `disabled` switches off one option. |
| `FieldItem` | From `Field`. Wraps each option, so its label belongs to that option and not to the whole field. |

States as data attributes on each item: `data-checked`, `data-unchecked`, `data-disabled`, and `data-invalid` inside a `Field`.

The selected option is Ink on Paper and white on Midnight, never violet. The edge of the others is under the 3:1 WCAG asks for, a provisional exception (C8).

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
