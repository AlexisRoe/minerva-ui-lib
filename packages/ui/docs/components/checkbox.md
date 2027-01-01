---
type: Component
title: Checkbox
description: A yes-or-no choice in a form that takes effect when the form is saved, or several choices from a short list.
---

# Checkbox

## What is it for?

A yes-or-no choice in a form that takes effect when the form is saved, or several choices from a short list.

## When should I use something else?

- A setting that takes effect at once: `Switch`.
- Exactly one of several options: `RadioGroup`.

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

<!-- props: components/checkbox -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `checked` | `boolean` | | Whether it is checked, when your app decides. Needs `onCheckedChange`. |
| `defaultChecked` | `boolean` | `false` | Whether it is checked at first, when the checkbox keeps track itself. |
| `onCheckedChange` | `(checked: boolean, eventDetails: CheckboxRootChangeEventDetails) => void` | | Called with the new state when people check or uncheck it. |
| `indeterminate` | `boolean` | `false` | Mixed: some of the choices below it are checked. Shows a dash. |
| `name` | `string` | | Names the choice when the form is sent. Inside a `Field`, set it there. |
| `value` | `string` | `'on'` | What the form sends when it is checked. |
| `required` | `boolean` | `false` | The form cannot be sent while it is not checked. |
| `disabled` | `boolean` | `false` | Switches the checkbox off. Write the reason beside it. |
| `readOnly` | `boolean` | `false` | People can read the state, but not change it. |

<!-- /props -->

States as data attributes: `data-checked`, `data-unchecked`, `data-indeterminate`, `data-disabled`, and `data-invalid` inside a `Field`.

The checked box is black in the light mode and white in the dark.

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
- In a contrast theme, a checked or mixed box has the highlight colour of the theme.
