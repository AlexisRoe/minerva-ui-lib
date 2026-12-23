# Checkbox

## What is it for?

A yes-or-no choice in a form that takes effect when the form is saved, or several choices from a short list.

## When should I use something else?

- A setting that takes effect at once: `Switch` (Phase 4).
- Exactly one of several options: `RadioGroup` (Phase 4).

## How do I import it?

```tsx
import { Checkbox } from 'minerva-ui-lib/components/checkbox'
```

## Smallest working example

Put it inside the label, so the words are part of the target:

```tsx
<Field name="notify">
  <FieldLabel className="flex items-center gap-2">
    <Checkbox />
    Tell the reporter
  </FieldLabel>
</Field>
```

## Parts, props and states

| Prop | Type | Notes |
| --- | --- | --- |
| `checked`, `defaultChecked` | `boolean` | Controlled or uncontrolled. |
| `onCheckedChange` | `(checked, details) => void` | |
| `indeterminate` | `boolean` | Mixed: some of the choices below it are checked. Shows a dash. |
| `name`, `value`, `required`, `disabled`, `readOnly` | | As on a native checkbox. |

States as data attributes: `data-checked`, `data-unchecked`, `data-indeterminate`, `data-disabled`, and `data-invalid` inside a `Field`.

The checked box is Ink on Paper and white on Midnight, never violet. The unchecked edge is under the 3:1 WCAG asks for, a provisional exception (C8).

## How do I adapt it?

1. Add a `FieldDescription` for the consequence and a `FieldError` for a required choice.
2. Put several related checkboxes in a native `<fieldset>` with a `<legend>`.

## What must stay as it is, and why?

- Never without a label.
- The check mark and the dash carry the state, so it does not depend on colour.
- The target is larger than the 16 pixel box: 40 by 32 pixels, 44 on touch screens.

## Keyboard and screen reader

- Tab moves to the checkbox, Space changes it.
- Clicking the label changes it too.
- Screen readers say the label and "checked", "not checked" or "mixed".
