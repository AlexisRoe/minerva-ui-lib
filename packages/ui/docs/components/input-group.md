---
type: Component
title: InputGroup
description: 'A field with something inside it: an icon, a unit, a button, or a question field with "Send" below the text.'
---

# InputGroup

## What is it for?

A field with something inside it: an icon, a unit, a button, or a question field with "Send" below the text.

## When should I use something else?

- Only text: `Input` or `Textarea`.
- A search with a clear button: `SearchField`.
- A number with plus and minus: `NumberField`.

## How do I import it?

```tsx
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea } from 'minerva-ui-lib/components/input-group'
```

## Smallest working example

```tsx
<Field>
  <FieldLabel>Your question</FieldLabel>
  <InputGroup>
    <InputGroupTextarea name="question" />
    <InputGroupAddon align="block-end">
      <InputGroupButton type="submit" variant="primary" size="icon-sm" aria-label="Send" className="ms-auto">
        <ArrowUpIcon />
      </InputGroupButton>
    </InputGroupAddon>
  </InputGroup>
</Field>
```

## Parts, props and states

<!-- props: components/input-group -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `InputGroup` | `<div>` | One field made of a text and what belongs to it: an icon, a unit, buttons. Holds one control. |
| `InputGroupAddon` | `<div>` | Holds what stands beside the text: an icon, words or buttons. Put it after the control in the code. |
| `InputGroupButton` | `<button>` | A small button inside the field. It does not send the form, unless its `type` is `submit`. |
| `InputGroupText` | `<span>` | Words beside the text: a unit, a domain, how many characters are left. |
| `InputGroupInput` | `<input>` | The text on one line. A `FieldLabel` names it, or an `aria-label`. |
| `InputGroupTextarea` | `<textarea>` | The text on several lines. It grows with its words. A `FieldLabel` names it, or an `aria-label`. |

Props of `InputGroupAddon`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `align` | `'inline-start' \| 'inline-end' \| 'block-start' \| 'block-end'` | `'inline-start'` | Where it stands. `inline-start` is before the text and `inline-end` after it. `block-start` is a row above the text and `block-end` a row below it. |

Props of `InputGroupButton`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | Switches the button off. Write the reason beside it. |
| `render` | element or function | | Renders another element with the button's styles and behaviour. Not for links: they would be announced as buttons. |
| `className` | string or function of state | | Layout only, such as `mt-6 w-full`. |
| `size` | `'xs' \| 'sm' \| 'icon-xs' \| 'icon-sm'` | `'xs'` | `xs` and `sm` have words, and `sm` is the larger one. `icon-xs` and `icon-sm` have only an icon, and need an `aria-label`. |
| `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'destructive'` | `'ghost'` | How much the button stands out, as in `Button`. |
| `aria-label` | `string` | | The name for screen readers. Required for `icon-xs` and `icon-sm`, unless `aria-labelledby` names the button. |
| `aria-labelledby` | `string` | | The id of the element that names the button, instead of `aria-label`. |

Props of `InputGroupInput`:

| Prop | Type | What it does |
| --- | --- | --- |
| `className` | string or function of state | Layout only, such as `max-w-xs`. A function gets the state of the field. |

Props of `InputGroupTextarea`:

| Prop | Type | What it does |
| --- | --- | --- |
| `className` | string or function of state | Layout only, such as `max-h-60`. A function gets the state of the field. |
| `onValueChange` | `(value: string, eventDetails: ChangeEventDetails) => void` | Called with the new text on every change. |

<!-- /props -->

Focus and invalid show on the whole group, and come from the control and its `Field`. When disabled, only the control dims, so disable the buttons beside it too.

## How do I adapt it?

1. Put the addons after the control in the code. `align` moves them, and Tab still reaches the text first.
2. Limit a growing text with `className="max-h-60"` on `InputGroupTextarea`.
3. With a fixed part of an address beside the text, such as `.example.com`, give the group `dir="ltr"`. An address reads from left to right in every language.

## What must stay as it is, and why?

- One control for each group: the rings and the click on an addon belong to it.
- The control needs a name: a `FieldLabel`, or an `aria-label`. A placeholder is not a name.
- A button with only an icon needs an `aria-label`. The types ask for it.
- Don't put the unit only in an addon if the answer depends on it. Say it in the label or description too.

## Keyboard and screen reader

- Tab goes to the text, then to each button.
- Buttons have `type="button"`, so Enter in a text area starts a new line and nothing is sent by accident. Set `type="submit"` on the one that sends.
- A click on an icon or a word beside the text puts the cursor in the text.
