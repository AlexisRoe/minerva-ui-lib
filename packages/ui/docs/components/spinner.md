---
type: Component
title: Spinner
description: A short wait without a known end, such as while an email is being released.
---

# Spinner

## What is it for?

A short wait without a known end, such as while an email is being released.

## When should I use something else?

- The wait has a known length: `Progress`.
- A list or a page is loading: `Skeleton`, which shows where things will be.
- Less than about a second: nothing. A flash of a spinner makes an app feel slower.

## How do I import it?

```tsx
import { Spinner } from 'minerva-ui-lib/components/spinner'
```

## Smallest working example

```tsx
<Spinner />
```

## Parts, props and states

<!-- props: components/spinner -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` | "Loading", from the `ui` strings | Says what is loading, such as "Loading reports". Only screen readers read it. |
| `className` | `string` | `size-4`, 16px | Size, such as `size-6`. |

<!-- /props -->

Every other `<span>` prop is passed on. The colour is that of the text around it.

## How do I adapt it?

1. In a button, with the words changed to what is going on: `<Button disabled focusableWhenDisabled><Spinner aria-hidden="true" /> Releasing email</Button>`.
2. On its own, say what is loading: `<Spinner>Loading reports</Spinner>`.

## What must stay as it is, and why?

- With words beside it, hide it with `aria-hidden="true"`, or people hear it twice.
- When it takes long, add words that can be seen. With reduced motion the squares stand still, so the words are what tells people to wait.
- When it fails, replace it with an `Alert`. Never let it run forever.

## Keyboard and screen reader

- It takes no focus.
- It is a status region, so screen readers say "Loading" when they have finished what they are reading.
