---
type: Component
title: Separator
description: A thin line between two groups that belong to the same thing.
---

# Separator

## What is it for?

A thin line between two groups that belong to the same thing.

## When should I use something else?

- Space alone is often enough. Try that first.
- Rows of a table, or a list of details: `Table` and `DescriptionList` draw their own lines.
- Inside a menu: the separator of `DropdownMenu` or `ContextMenu`.

## How do I import it?

```tsx
import { Separator } from 'minerva-ui-lib/components/separator'
```

## Smallest working example

```tsx
<Separator />
```

## Parts, props and states

<!-- props: components/separator -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | `horizontal` separates what stands under each other, `vertical` what stands side by side. A vertical one is as high as the flex row it stands in. |

<!-- /props -->

Other props go to the `<div>`. Data attribute: `data-orientation`.

## How do I adapt it?

1. Set the space around it on the parent, with `gap`, or with `className="my-4"`.

## What must stay as it is, and why?

- Keep the colour and the thickness of the line, so all lines on a page are the same.

## Keyboard and screen reader

- It takes no focus. Screen readers call it a separator. If it is only decoration, add `aria-hidden="true"`.
