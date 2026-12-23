# Field

## What is it for?

One form field: its label, a control such as `Input`, an optional description, and an error message. The parts are linked by id, so screen readers read the label, the description and the error with the control.

## When should I use something else?

- Several related checkboxes: a native `<fieldset>` with a `<legend>`.
- A search box in a toolbar: `SearchField` (Phase 4).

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

| Part | Renders | Notes |
| --- | --- | --- |
| `Field` | `<div>` | `invalid` for errors from a server or form library. `validate` and `validationMode` for checks in the field. `disabled`, `name`. |
| `FieldLabel` | `<label>` | Required. |
| `FieldItem` | `<div>` | One option of a group, such as a `RadioGroupItem` with its own `FieldLabel`. |
| `FieldDescription` | `<p>` | A hint, linked with `aria-describedby`. |
| `FieldError` | `<div>` | Shown while the field is invalid. Starts with an icon and "Check this:". `match` picks a validity state, such as `"valueMissing"`. |

States as data attributes on the field and the control: `data-invalid`, `data-valid`, `data-disabled`, `data-touched`, `data-dirty`, `data-filled`, `data-focused`. The control gets `aria-invalid="true"` while invalid.

An invalid control shows a 2px ring in the error colour (`destructive`: Error on Paper, Night Error on Midnight), and the message is red too; the label stays Ink (ADR 0023). The ring, the icon and the words carry the state, never colour alone. Red is for form errors only, never for an email verdict.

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
