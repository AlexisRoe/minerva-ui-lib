---
type: Component
title: Stack
description: Things under each other, or side by side, with an even gap from the design.
---

# Stack

## What is it for?

Things under each other, or side by side, with an even gap from the design.

## When should I use something else?

- Columns that line up: a CSS grid, with Tailwind's `grid` classes.
- The parts of a `Card` or a `Dialog`: they bring their own gaps.

## How do I import it?

```tsx
import { Stack } from 'minerva-ui-lib/components/stack'
```

## Smallest working example

```tsx
<Stack gap="lg">
  <p>12 emails reported</p>
  <p>3 were suspicious</p>
</Stack>
```

## Parts, props and states

<!-- props: components/stack -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `direction` | `'column' \| 'row'` | `'column'` | `column` puts things under each other. `row` puts them side by side, centred, and wraps when there is no room. |
| `gap` | `'xs' \| 'sm' \| 'default' \| 'md' \| 'lg' \| 'xl' \| '2xl' \| '3xl' \| '4xl'` | `'default'` | The space between them, from `xs` (4px) to `4xl` (48px). Less inside a group than around it. |
| `render` | element or function | | Renders another element, such as `<ul>`. |

<!-- /props -->

| `gap` | Space | Use it |
| --- | --- | --- |
| `xs`, `sm` | 4px, 8px | Inside a control, or an icon and its words |
| `default` | 10px | Most things |
| `md`, `lg` | 12px, 16px | Inside a card |
| `xl`, `2xl`, `3xl` | 20px, 24px, 32px | Between cards |
| `4xl` | 48px | Between blocks of a page |

Other props go to the element. Data attribute: `data-direction`.

## How do I adapt it?

1. Under each other on phones, side by side from 640px: `<Stack className="sm:flex-row">`.
2. For a list: `<Stack render={<ul />}>` with `<li>` inside.

## What must stay as it is, and why?

- Take a gap from the list. An own value makes the page uneven.
- Don't change the order with CSS. Tab and screen readers follow the order in the code.

## Keyboard and screen reader

- It is only layout: it takes no focus and has no role.
