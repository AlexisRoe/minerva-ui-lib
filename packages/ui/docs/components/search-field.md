---
type: Component
title: SearchField
description: A search box that filters what is on the page, such as the quarantine list.
---

# SearchField

## What is it for?

A search box that filters what is on the page, such as the quarantine list.

## When should I use something else?

- Choosing one of a fixed set of values: `Combobox`.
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

<!-- props: components/search-field -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | | The search text, when your app decides. Needs `onValueChange`. |
| `defaultValue` | `string` | `''` | The search text at first, when the field keeps track itself. |
| `onValueChange` | `(value: string) => void` | | Called with the new text on every change, and with an empty string when it is cleared. Chinese characters arrive once they are chosen, not as the sounds people type for them. |
| `className` | `string` | | Layout only, such as `max-w-xs`. Goes to the outer box. |
| `ref` | `Ref<HTMLDivElement>` | | A ref to the outer box, not to the input. |

<!-- /props -->

Every other prop of `Input` goes to the input. The clear button appears once there is text, unless the field is disabled or read-only.

## How do I adapt it?

1. Set the width with `className`: `className="max-w-xs"`.
2. Wait a moment before you ask a server: use the hook [`useDebounce`](../hooks/time.md).

## What must stay as it is, and why?

- Never without a name: a `FieldLabel`, or `aria-label`. A placeholder is not a name.
- Say how many results there are in a `role="status"` element, so screen readers hear the change.

## Keyboard and screen reader

- Tab moves to the input, then to the clear button.
- After clearing, focus goes back to the input.
- The button's name, "Clear search", comes from the `ui` namespace.
