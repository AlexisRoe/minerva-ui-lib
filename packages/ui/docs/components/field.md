---
type: Component
title: Field
description: "One form field: its label, a control such as `Input`, an optional description, and an error message."
---

# Field

## What is it for?

One form field: its label, a control such as `Input`, an optional description, and an error message. The parts are linked by id, so screen readers read the label, the description and the error with the control.

## When should I use something else?

- Several related checkboxes: a native `<fieldset>` with a `<legend>`.
- A search box in a toolbar: `SearchField`.

## How do I import it?

```tsx
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
```

## Smallest working example

```tsx
<Field invalid={Boolean(error)}>
  <FieldLabel>Help address</FieldLabel>
  <Input type="email" name="helpAddress" />
  <FieldDescription>Reporters see this address in their feedback.</FieldDescription>
  <FieldError>Enter a full email address, such as help@example.com.</FieldError>
</Field>
```

## Parts, props and states

<!-- props: components/field -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Field` | `<div>` | One form field: a label, a control such as `Input`, and an optional description and error. Links them, so screen readers read them together. |
| `FieldItem` | `<div>` | One option of a group, such as a `RadioGroupItem` with its own `FieldLabel`. |
| `FieldLabel` | `<label>` | The field's visible name. Required. |
| `FieldDescription` | `<p>` | A hint that helps people fill in the field. Linked to the control with `aria-describedby`. |
| `FieldError` | `<div>` | Says what to change, such as "Enter an email address". Shown while the field is invalid. Starts with an icon and "Check this:". |

Props of `Field`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `invalid` | `boolean` | | Marks the field as wrong, for errors from the server or a form library. Shows `FieldError`. |
| `validate` | `(value: unknown, formValues: Form.Values) => string \| string[] \| null \| void \| Promise<string \| string[] \| null \| void>` | | Checks the value in the field. Return an error message, or `null` when the value is right. |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | `'onSubmit'` | When `validate` runs: when the form is sent, when focus leaves the field, or on every change. |
| `disabled` | `boolean` | `false` | Switches the control off. Write the reason in a `FieldDescription`. |
| `name` | `string` | | Names the value when the form is sent. |

Props of `FieldError`:

| Prop | Type | What it does |
| --- | --- | --- |
| `match` | `boolean \| keyof ValidityState` | Shows the message only for one kind of error, named as in the browser's `ValidityState`, such as `"valueMissing"`. `true` always shows it. |

<!-- /props -->

States as data attributes on the field and the control: `data-invalid`, `data-valid`, `data-disabled`, `data-touched`, `data-dirty`, `data-filled`, `data-focused`. The control gets `aria-invalid="true"` while invalid.

An invalid control shows a 2px ring in the error colour (`destructive`: `error` in the light mode, `night-error` in the dark), and the message is red too; the label stays Ink (ADR 0023). The ring, the icon and the words carry the state, never colour alone. Red is for form errors only, never for an email verdict.

## How do I adapt it?

1. Use `invalid` with your form library's error state, or `validate` for a check in the field.
2. Lay out several fields with `className` on a parent: `className="grid gap-6"`.
3. Leave out `FieldDescription` when the label says enough.

## What must stay as it is, and why?

- Every field has a visible `FieldLabel`. A placeholder is not a label.
- Error messages say what to change: "Enter a full email address", not "Invalid input".
- The "Check this:" prefix comes from the `ui` namespace, so it is translated with the library.
- When the field is disabled, only the control dims. The label and the written reason stay readable.

## Keyboard and screen reader

- Clicking the label focuses the control.
- The description and, while invalid, the error are read with the control.
- With `validationMode="onBlur"`, the error appears when focus leaves the field, not while typing.
