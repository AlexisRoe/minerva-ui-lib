---
type: Guide
title: Forms
description: How do I check input and show errors?
---

# Forms

`Field` connects a label, a control, a hint and an error, so that screen readers read them together. You decide when something is wrong.

```tsx
import { Button } from 'minerva-ui-lib/components/button'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
import { type FormEvent, type ReactElement, useRef, useState } from 'react'

export function HelpContact({ onSave }: { onSave: (address: string) => void }): ReactElement {
  const [address, setAddress] = useState('')
  const [invalid, setInvalid] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const wrong = !/^[^\s@]+@[^\s@]+$/.test(address)
    setInvalid(wrong)
    if (wrong) input.current?.focus()
    else onSave(address)
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col items-start gap-6">
      <Field invalid={invalid} className="w-full">
        <FieldLabel>Help address</FieldLabel>
        <Input
          ref={input}
          type="email"
          name="address"
          autoComplete="off"
          value={address}
          onChange={(event) => {
            setAddress(event.target.value)
            setInvalid(false)
          }}
        />
        <FieldDescription>People see it when they need help.</FieldDescription>
        <FieldError>Enter a full address, such as help@example.com.</FieldError>
      </Field>
      <Button type="submit">Save contact</Button>
    </form>
  )
}
```

In a real app the words come from your [translations](i18n.md).

## What makes it good

- **Check on submit,** not while somebody types. Then focus the first field with an error.
- **Take the error away** as soon as its field changes.
- **`noValidate`** switches off the browser's own bubbles, which look and read differently everywhere.
- **Say how to fix it.** `FieldError` starts with "Check this:", so the sentence only needs the rest.
- **Help the browser fill in** what is about the person typing: `autoComplete="email"` for their own address. For somebody else's, as here, `off`.
- **Keep what people typed** when the server fails. Say so in an `Alert` with `variant="error"` above the button, and let them try again.
- **Never disable the submit button** because a field is empty. Nobody learns from it what is missing.
- **The server decides.** Everything checked in the browser can be bypassed, so the server checks it again.

## Which control?

| People | Use |
| --- | --- |
| Type a few words | `Input` |
| Type sentences | `Textarea` |
| Pick one of up to five | `RadioGroup` |
| Pick one of more | `Select`, or `Combobox` when they need to search |
| Pick any number | `Checkbox` |
| Turn something on at once | `Switch`, with its state written beside it |
| Set a number | `NumberField`, or `Slider` when the exact number does not matter |
| Give a date, a period, or a date with a time | `DatePicker`, `DateRangePicker`, `DateTimePicker` |
| Attach a file | `FileInput`, in a `DropZone` when the file is the main thing |

A form library works too: pass its error to `invalid` and its message to `FieldError`.

## Dates, with React Hook Form or without

A `DatePicker` gives a text such as `2026-10-01`, or `null`. It explains a wrong date itself. So your check only has to stop the form, and your own message is for a date that is missing. The library does not bring React Hook Form along: add `react-hook-form` to your app, and import `useForm` and `useController` from it.

```tsx
import { Button } from 'minerva-ui-lib/components/button'
import { DatePicker, type DateProblem } from 'minerva-ui-lib/components/date-picker'
import { Field, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { type ReactElement, useRef } from 'react'

export function ReportForm({ onCreate }: { onCreate: (firstDay: string) => void }): ReactElement {
  const problem = useRef<DateProblem | null>(null)
  const { control, handleSubmit } = useForm({ defaultValues: { firstDay: null } })
  const { field, fieldState } = useController({
    name: 'firstDay',
    control,
    rules: {
      // `false` stops the form without a message, because the field explains its own problem.
      validate: (day: string | null) => (problem.current === null ? day !== null || 'Choose the first day.' : false),
    },
  })
  return (
    <form noValidate onSubmit={handleSubmit(({ firstDay }) => onCreate(firstDay))} className="flex flex-col items-start gap-6">
      <Field invalid={fieldState.invalid}>
        <FieldLabel>First day</FieldLabel>
        <DatePicker
          ref={field.ref}
          value={field.value}
          onBlur={field.onBlur}
          onValueChange={(day, details) => {
            problem.current = details.problem
            field.onChange(day)
          }}
        />
        {fieldState.error?.message && <FieldError>{fieldState.error.message}</FieldError>}
      </Field>
      <Button type="submit">Create report</Button>
    </form>
  )
}
```

- **Without a library** it is the same: keep the date and `details.problem` in your state, and send the form only when there is a date and no problem.
- **A plain form** needs neither. `name` on the `Field` sends `2026-10-01`, and without `noValidate` the browser stops a wrong date.
- **`DateRangePicker` and `DateTimePicker`** have their own labels and stand outside a `Field`. Pass your message to `error`.
- **To empty a field from outside** while something wrong is typed in it, give it a new `key`. Its value is `null` already, so setting `null` again changes nothing.
