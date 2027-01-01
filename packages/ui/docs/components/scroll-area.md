---
type: Component
title: ScrollArea
description: A box with more in it than fits, such as a long list beside other things, with the same slim scrollbar in every browser.
---

# ScrollArea

## What is it for?

A box with more in it than fits, such as a long list beside other things, with the same slim scrollbar in every browser.

## When should I use something else?

- A whole page: let the page scroll.
- A wide table: `Table` scrolls sideways by itself.
- A long text people have to read: show all of it.

## How do I import it?

```tsx
import { ScrollArea, ScrollBar } from 'minerva-ui-lib/components/scroll-area'
```

## Smallest working example

```tsx
<ScrollArea aria-label="Senders" className="h-48">
  <p>finance@example.com</p>
</ScrollArea>
```

## Parts, props and states

<!-- props: components/scroll-area -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `ScrollArea` | `<div>` | A box that scrolls when its content does not fit. Give it a size and a name. |
| `ScrollBar` | `<div>` | The vertical one is built in. To scroll sideways, add `<ScrollBar orientation="horizontal" />` inside `ScrollArea`. |

Props of `ScrollArea`:

| Prop | Type | What it does |
| --- | --- | --- |
| `aria-label` | `string` | Names the part that takes focus. Give this or `aria-labelledby`. |
| `aria-labelledby` | `string` | The id of the text that names the part that takes focus. |
| `className` | string or function of state | Needs a height, such as `h-48`, or a width for sideways scrolling. |

Props of `ScrollBar`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | The way it scrolls. |

<!-- /props -->

A scrollbar is there only when there is something to scroll.

## How do I adapt it?

1. Put padding on what is inside, not on `ScrollArea`, so the scrollbar stays at the edge.
2. Leave 12px free on the right, such as `className="pe-3"` on the content, or the scrollbar covers it.

## What must stay as it is, and why?

- Always give it a name. People who use a keyboard stop at it, and without a name they do not learn what it holds.
- Don't rely on the scrollbar to show that there is more. Choose a height that cuts through a line, or say how many there are.
- Don't put one inside another. The inner one catches the wheel.

## Keyboard and screen reader

- When there is something to scroll, Tab stops at the box. The arrow keys, Page Up, Page Down, Home and End scroll it.
- When everything fits, it takes no focus.
