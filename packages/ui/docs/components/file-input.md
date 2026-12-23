# FileInput

## What is it for?

Picking a file from the person's device, such as a saved email.

## When should I use something else?

- Text: `Input` or `Textarea` (Phase 4).

## How do I import it?

```tsx
import { FileInput } from 'minerva-ui-lib/components/file-input'
```

## Smallest working example

```tsx
<Field name="email">
  <FieldLabel>Email file</FieldLabel>
  <FileInput accept=".eml,.msg" onChange={(event) => setFile(event.target.files?.[0])} />
  <FieldDescription>An .eml or .msg file.</FieldDescription>
</Field>
```

## Parts, props and states

Every prop of `<input type="file">`: `accept`, `multiple`, `capture`, `name`, `required`, `disabled`. There is no `value`, because browsers do not let a page set one.

It takes the field's `data-invalid`, `data-disabled` and `data-touched`. Its edge is under the 3:1 WCAG asks for, a provisional exception (C8).

## How do I adapt it?

1. Set `accept` and say the same in a `FieldDescription`.
2. To empty it, change its `key`.

## What must stay as it is, and why?

- `accept` is only a hint. Check the type and the size on the server.
- A picked file is untrusted. Show its name with `UntrustedText`, and never render its content as markup.
- The browser writes the button's text, in the person's language, so it is not in the `ui` namespace.

## Keyboard and screen reader

- Tab moves to the field, Enter or Space opens the picker.
- Screen readers say the label, the chosen file, and the description or error.
