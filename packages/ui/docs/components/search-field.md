# SearchField

## What is it for?

A search box that filters what is on the page, such as the quarantine list.

## When should I use something else?

- Choosing one of a fixed set of values: `Combobox` (Phase 4).
- Any other single line of text: `Input`.

## How do I import it?

```tsx
import { SearchField } from 'minerva-ui-lib/components/search-field'
```

## Smallest working example

```tsx
<Field>
  <FieldLabel>Search the quarantine</FieldLabel>
  <SearchField onValueChange={setQuery} />
</Field>
```

In a toolbar without a visible label: `<SearchField aria-label="Search the quarantine" />`.

## Parts, props and states

| Prop | Type | Notes |
| --- | --- | --- |
| `value`, `defaultValue` | `string` | Controlled or uncontrolled. |
| `onValueChange` | `(value: string) => void` | On every change, and with `''` when cleared. |
| `className`, `ref` | | Go to the outer box. |

Every other prop of `Input` goes to the input. The clear button appears once there is text, unless the field is disabled or read-only.

The field's edge is under the 3:1 WCAG asks for, a provisional exception (C8).

## How do I adapt it?

1. Set the width with `className`: `className="max-w-xs"`.
2. Wait a moment before you ask a server: debounce in the app, for example with `useDeferredValue`.

## What must stay as it is, and why?

- Never without a name: a `FieldLabel`, or `aria-label`. A placeholder is not a name.
- Say how many results there are in a `role="status"` element, so screen readers hear the change.

## Keyboard and screen reader

- Tab moves to the input, then to the clear button.
- After clearing, focus goes back to the input.
- The button's name, "Clear search", comes from the `ui` namespace.
