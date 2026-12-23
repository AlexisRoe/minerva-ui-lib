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

| Part | Renders | Notes |
| --- | --- | --- |
| `Tabs` | `<div>` | `defaultValue`, or `value` with `onValueChange`. `orientation`: `horizontal` (default) or `vertical`. |
| `TabsList` | `<div>` | `variant`: `default` (a track with a raised tab) or `line` (an underline). `fullWidth` fills the row with tabs of the same width. `activateOnFocus` switches as the arrow keys move. |
| `TabsTrigger` | `<button>` | `value`, `disabled`. |
| `TabsContent` | `<div>` | `value`, `keepMounted`. |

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
