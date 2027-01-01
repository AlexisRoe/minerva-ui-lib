---
type: Component
title: FileInput
description: Picking a file from the person's device, such as a saved email.
---

# FileInput

## What is it for?

Picking a file from the person's device, such as a saved email.

## When should I use something else?

- The file is the main thing on the page, or people are likely to drag it there: put the `FileInput` into a `DropZone`. Without one, browsers take a dropped file only on the narrow row of the field.
- Text: `Input` or `Textarea`.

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

<!-- props: components/file-input -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `className` | string or function of state | | Layout only, such as `max-w-xs`. A function gets the state of the field. |
| `accept` | `string` | | Which files the picker offers, such as `.eml,.msg`. A hint only: check the file on the server. |
| `multiple` | `boolean` | `false` | Lets people pick several files. |
| `capture` | `boolean \| 'user' \| 'environment'` | | Opens the camera on a phone: `user` for the front one, `environment` for the back one. |
| `name` | `string` | | Names the file when the form is sent. Inside a `Field`, set it there. |
| `required` | `boolean` | `false` | The form cannot be sent without a file. |
| `disabled` | `boolean` | `false` | Switches the input off. Write the reason beside it. |

<!-- /props -->

Every other prop of `<input type="file">` works too. Read the picked files in `onChange`. There is no `value`, because browsers do not let a page set one.

It takes the field's `data-invalid`, `data-disabled` and `data-touched`.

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
