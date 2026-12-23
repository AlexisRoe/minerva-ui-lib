# Combobox

## What is it for?

One choice from a long list, found by typing, such as a sender domain.

## When should I use something else?

- A short list: `Select` (Phase 4), or `RadioGroup` (Phase 4) for up to about five options.
- Free text or a search: `Input` or `SearchField` (Phase 4). The value of a combobox is always one of its options.

## How do I import it?

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from 'minerva-ui-lib/components/combobox'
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

| Part | Notes |
| --- | --- |
| `Combobox` | `items`: strings, or objects with `value` and `label`. `value` and `onValueChange`, or `defaultValue`. `name`, `required`, `disabled`. |
| `ComboboxInput` | The field with its open button. `showClear` adds a button that empties it. `className` goes to the outer box, the other props to the input. |
| `ComboboxContent` | The popup, in a portal. `side`, `align`, `sideOffset`, `alignOffset`. |
| `ComboboxList` | Takes a function that renders one option or group. |
| `ComboboxItem` | One option: `value`, `disabled`. |
| `ComboboxEmpty` | What to say when nothing matches. |
| `ComboboxGroup`, `ComboboxLabel`, `ComboboxCollection` | Groups: pass each group's `items` to `ComboboxGroup`. |

States as data attributes: `data-popup-open` on the input, `data-highlighted`, `data-selected` and `data-disabled` on options, and the field's states on the input.

The field's edge is under the 3:1 WCAG asks for, a provisional exception (C8).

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
