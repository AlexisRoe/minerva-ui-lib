# InputGroup

## What is it for?

A field with something inside it: an icon, a unit, a button, or a question field with "Send" below the text.

## When should I use something else?

- Only text: `Input` or `Textarea`.
- A search with a clear button: `SearchField`.
- A number with plus and minus: `NumberField`.

## How do I import it?

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from 'minerva-ui-lib/components/input-group'
```

## Smallest working example

```tsx
<Field>
  <FieldLabel>Your question</FieldLabel>
  <InputGroup>
    <InputGroupTextarea name="question" />
    <InputGroupAddon align="block-end">
      <InputGroupButton type="submit" variant="primary" size="icon-sm" aria-label="Send" className="ml-auto">
        <ArrowUpIcon />
      </InputGroupButton>
    </InputGroupAddon>
  </InputGroup>
</Field>
```

## Parts, props and states

| Part | Props | Notes |
| --- | --- | --- |
| `InputGroup` | | The edge, the fill and the rings. |
| `InputGroupInput` | as `Input` | One line. |
| `InputGroupTextarea` | as `Textarea` | Several lines. It grows with its words. |
| `InputGroupAddon` | `align` | `inline-start`, `inline-end`, `block-start` or `block-end`. |
| `InputGroupButton` | `size`, `variant` | `xs`, `sm`, `icon-xs`, `icon-sm`. Ghost by default. |
| `InputGroupText` | | A unit, a domain, a count. |

Focus and invalid show on the whole group, and come from the control and its `Field`. When disabled, only the control dims, so disable the buttons beside it too.

## How do I adapt it?

1. Put the addons after the control in the code. `align` moves them, and Tab still reaches the text first.
2. Limit a growing text with `className="max-h-60"` on `InputGroupTextarea`.

## What must stay as it is, and why?

- One control for each group: the rings and the click on an addon belong to it.
- The control needs a name: a `FieldLabel`, or an `aria-label`. A placeholder is not a name.
- A button with only an icon needs an `aria-label`. The types ask for it.
- Don't put the unit only in an addon if the answer depends on it. Say it in the label or description too.

## Keyboard and screen reader

- Tab goes to the text, then to each button.
- Buttons have `type="button"`, so Enter in a text area starts a new line and nothing is sent by accident. Set `type="submit"` on the one that sends.
- A click on an icon or a word beside the text puts the cursor in the text.
