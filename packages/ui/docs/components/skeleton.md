---
type: Component
title: Skeleton
description: Holds the place of content that is loading, in its shape, so the page does not jump when it arrives.
---

# Skeleton

## What is it for?

Holds the place of content that is loading, in its shape, so the page does not jump when it arrives.

## When should I use something else?

- A short wait after an action: `Spinner`.
- The wait has a known length: `Progress`.
- There is nothing to show: `EmptyState`.

## How do I import it?

```tsx
import { Skeleton } from 'minerva-ui-lib/components/skeleton'
```

## Smallest working example

```tsx
<div aria-busy="true">
  <Spinner className="sr-only">Loading reports</Spinner>
  <Skeleton className="h-5 w-48" />
  <Skeleton className="h-4 w-full" />
</div>
```

## Parts, props and states

<!-- props: components/skeleton -->

| Prop | Type | What it does |
| --- | --- | --- |
| `className` | `string` | Height and width, such as `h-4 w-full`. It has no size of its own. |

<!-- /props -->

It is one `<div>`, and every other prop is passed on to it.

## How do I adapt it?

1. Copy the layout of what will appear, with one Skeleton for each block, not for each word.
2. For an avatar: `className="size-8"`.

## What must stay as it is, and why?

- Say once, in hidden text, what is loading. Skeletons are hidden from screen readers, so without it nobody hears that the page is busy.
- Never show one for something that may not arrive. After an error, replace it with an `Alert`.
- Don't draw a made-up result, such as a number or a verdict.

## Keyboard and screen reader

- It takes no focus and is not read.
- Reduced motion: it does not pulse.
