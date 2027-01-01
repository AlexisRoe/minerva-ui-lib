---
type: Component
title: Container
description: The centred column that holds the content of a page.
---

# Container

## What is it for?

The centred column that holds the content of a page. It keeps a distance from the edges of the screen.

## When should I use something else?

- A band with vertical space: `Section`, with a `Container` inside.
- A surface: `Card`.

## How do I import it?

```tsx
import { Container } from 'minerva-ui-lib/components/container'
```

## Smallest working example

```tsx
<Container render={<main />}>
  <p>12 emails reported</p>
</Container>
```

## Parts, props and states

<!-- props: components/container -->

| Prop | Type | What it does |
| --- | --- | --- |
| `render` | element or function | Renders another element, such as `<main>`. |

<!-- /props -->

At most 1280px wide, with 16px at the sides, and 24px from 640px. Other props go to the element.

## How do I adapt it?

1. For a page of text, make it narrower: `className="max-w-3xl"`.

## What must stay as it is, and why?

- Use the same width for the header, the content and the footer, or their edges do not line up.
- Don't put one inside another. The space at the sides would double.

## Keyboard and screen reader

- It is only layout. Rendered as `<main>`, it is the page's main landmark: use one per page.
