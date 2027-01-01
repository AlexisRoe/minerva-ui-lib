---
type: Component
title: Tabs
description: "Switching between views of the same thing, one at a time: an email's message, headers and links."
---

# Tabs

## What is it for?

Switching between views of the same thing, one at a time: an email's message, headers and links.

## When should I use something else?

- Going to another page: `Link` or `NavigationMenu`. Tabs don't change the address by themselves.
- Things people compare: show them together.
- One choice in a form: `RadioGroup`.

## How do I import it?

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'minerva-ui-lib/components/tabs'
```

## Smallest working example

```tsx
<Tabs defaultValue="message">
  <TabsList aria-label="Email details">
    <TabsTrigger value="message">Message</TabsTrigger>
    <TabsTrigger value="headers">Headers</TabsTrigger>
  </TabsList>
  <TabsContent value="message">…</TabsContent>
  <TabsContent value="headers">…</TabsContent>
</Tabs>
```

## Parts, props and states

<!-- props: components/tabs -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Tabs` | `<div>` | Holds the tabs and their views, and which one is open. Set `defaultValue`, or `value` with `onValueChange`. |
| `TabsList` | `<div>` | The row of tabs. Give it an `aria-label` that says what they switch. |
| `TabsTrigger` | `<button>` | One tab. |
| `TabsContent` | `<div>` | What a tab shows. |

Props of `Tabs`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `defaultValue` | `Value \| null` | | The `value` of the tab that is open at first, when the tabs keep track themselves. |
| `value` | `Value \| null` | | The `value` of the open tab, when your app decides. `null` opens none. Needs `onValueChange`. |
| `onValueChange` | `(value: Value, eventDetails: ChangeEventDetails) => void` | | Called with the new value when someone opens another tab. Without `value`, it can also be `null`: when the open tab is disabled or removed and no other is left. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | `vertical` puts the tabs under each other, beside the view. |

Props of `TabsList`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'line'` | `'default'` | `default` is a row inside an edge, with the active tab reversed. `line` underlines the active tab. |
| `fullWidth` | `boolean` | `false` | Takes the whole width, and gives every tab the same share. For a few short labels. |
| `activateOnFocus` | `boolean` | `false` | Opens a tab as soon as the arrow keys reach it. Otherwise Enter or Space opens it. |

Props of `TabsTrigger`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `any` | required | The same as on the `TabsContent` it opens. |
| `disabled` | `boolean` | `false` | Dims the tab, and it cannot be opened. |

Props of `TabsContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `any` | required | The same as on the `TabsTrigger` that opens it. |
| `keepMounted` | `boolean` | `false` | Keeps the view in the page while it is hidden. |

<!-- /props -->

States: `data-active` on the active tab, `data-disabled`, `data-orientation`.

## How do I adapt it?

1. Use `variant="line"` for the views of a whole page, and the default inside a card.
2. Use `fullWidth` for two to four short labels, best on a phone or in a narrow card.
3. To keep what someone typed in a hidden view, set `keepMounted` on its `TabsContent`.
4. To keep the view in the address, control `value` from your router.

## What must stay as it is, and why?

- Give the list an `aria-label`, so screen reader users know what the tabs switch.
- Keep labels to one or two words. Tabs wrap to a second row when there is no room.
- Never hide a warning in a tab that is not open. Say it above the tabs.

## Keyboard and screen reader

- Tab moves to the active tab, and Tab again to its view.
- The arrow keys, Home and End move between tabs. Enter or Space opens one.
- Screen readers announce each tab with its position and whether it is selected.
- In a contrast theme, the active tab has the highlight colour of the theme.
