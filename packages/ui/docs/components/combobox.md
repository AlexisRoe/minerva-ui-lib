---
type: Component
title: Combobox
description: One choice from a long list, found by typing, such as a sender domain.
---

# Combobox

## What is it for?

One choice from a long list, found by typing, such as a sender domain.

## When should I use something else?

- A short list: `Select`, or `RadioGroup` for up to about five options.
- Free text or a search: `Input` or `SearchField`. The value of a combobox is always one of its options.

## How do I import it?

```tsx
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from 'minerva-ui-lib/components/combobox'
```

## Smallest working example

```tsx
<Field name="domain">
  <FieldLabel>Sender domain</FieldLabel>
  <Combobox items={['example.com', 'example.net', 'example.org']}>
    <ComboboxInput placeholder="Type to search" />
    <ComboboxContent>
      <ComboboxEmpty>No domain matches.</ComboboxEmpty>
      <ComboboxList>
        {(domain: string) => <ComboboxItem key={domain} value={domain}>{domain}</ComboboxItem>}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</Field>
```

## Parts, props and states

<!-- props: components/combobox -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Combobox` | nothing | Holds the parts and the choice. The value is always one of `items`, never free text. |
| `ComboboxInput` | `<div>` with an `<input>` | The text field, with the button that opens the list. Place it in a `Field` with a `FieldLabel`. Props other than `className` go to the input. |
| `ComboboxContent` | portal and popup | The popup. Holds a `ComboboxEmpty` and a `ComboboxList`. |
| `ComboboxList` | `<div>` | The options that match. Takes a function that renders one option or group. |
| `ComboboxItem` | `<div>` | One option. |
| `ComboboxEmpty` | `<div>` | What to say when nothing matches. |
| `ComboboxGroup` | `<div>` | Options that belong together. Name them with a `ComboboxLabel`. |
| `ComboboxLabel` | `<div>` | The name of a group of options. For the name of the whole field, use `FieldLabel`. |
| `ComboboxCollection` | nothing | The matches inside one `ComboboxGroup`. Takes a function that renders one option. |

Props of `Combobox`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `ComboboxItemCollection<Item, Value> \| readonly any[] \| readonly Group<any>[]` | | What people can choose from: strings, or objects with `value` and `label`. For groups, a list of objects with `items`. |
| `value` | `NonNullable<Multiple extends true ? readonly Value[] : Value>` | | The chosen value, when your app decides. Needs `onValueChange`. With `multiple`, a list. |
| `onValueChange` | `(value: (Multiple extends true ? Value[] : Value) \| (Multiple extends true ? never : null), eventDetails: ChangeEventDetails) => void` | | Called with the new value when someone chooses. |
| `defaultValue` | `NonNullable<Multiple extends true ? readonly Value[] : Value>` | | The value chosen at first, when the combobox keeps track itself. |
| `name` | `string` | | Names the value when a form is sent. A `Field` with a `name` does this too. |
| `required` | `boolean` | `false` | A value must be chosen before the form can be sent. |
| `disabled` | `boolean` | `false` | Switches it off. Write the reason beside it. |
| `filter` | `(item: Item, query: string, itemToString?: ((item: Item) => string) \| undefined) => boolean` | | Decides which items match what was typed. `null` switches filtering off. |
| `filteredItems` | `readonly Item[] \| readonly Group<Item>[]` | | The items that match, when your app or a server filters. |

Props of `ComboboxInput`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `className` | `string` | | Layout only, such as `max-w-xs`. Goes to the outer box, which holds the input and its buttons. |
| `showClear` | `boolean` | `false` | Shows a button that empties the field while something is chosen. |

Props of `ComboboxContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'inline-start' \| 'inline-end'` | `'bottom'` | The side of the field it opens on. It flips by itself when there is no room. |
| `sideOffset` | `number \| OffsetFunction` | `6` | The gap to the field, in pixels. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Which edge of the field it lines up with, or its middle. |
| `alignOffset` | `number \| OffsetFunction` | `0` | Moves it along that side, in pixels. |

Props of `ComboboxItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `any` | | What the field gets when this option is chosen. |
| `disabled` | `boolean` | `false` | Dims the option, and it cannot be chosen. |

Props of `ComboboxGroup`:

| Prop | Type | What it does |
| --- | --- | --- |
| `items` | `readonly any[]` | The group's own items, for the `ComboboxCollection` inside. |

<!-- /props -->

States as data attributes: `data-popup-open` on the input, `data-highlighted`, `data-selected` and `data-disabled` on options, and the field's states on the input.

## How do I adapt it?

1. Set the width with `className` on `ComboboxInput`: `className="max-w-xs"`. The list follows it.
2. Change how it filters with `filter`, or filter on the server and pass `filteredItems`.

## What must stay as it is, and why?

- Never without a label. Use `Field` and `FieldLabel`, or `aria-label` on the input.
- Always include `ComboboxEmpty`. Without it, people cannot tell "nothing matches" from "broken".
- Don't remove the outline on the highlighted option. Focus stays in the input, so it is the only sign of where the keyboard is.

## Keyboard and screen reader

- Typing filters and opens the list. The arrow keys move, Enter chooses, Escape closes.
- Screen readers say the label, the highlighted option, and the empty message.
- The buttons' names, "Clear" and "Show options", come from the `ui` namespace.
