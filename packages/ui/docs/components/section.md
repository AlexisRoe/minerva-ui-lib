---
type: Component
title: Section
description: A band of a page, from edge to edge, with the design's space above and below.
---

# Section

## What is it for?

A band of a page, from edge to edge, with the design's space above and below.

## When should I use something else?

- A group inside a page of an app: `Stack` or `Card`. The space here is made for pages that explain something.

## How do I import it?

```tsx
import { Section } from 'minerva-ui-lib/components/section'
```

## Smallest working example

```tsx
<Section aria-labelledby="report-title">
  <Container>
    <h2 id="report-title">Report</h2>
  </Container>
</Section>
```

## Parts, props and states

<!-- props: components/section -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `size` | `'sm' \| 'md' \| 'lg'` | `'lg'` | The space above and below: `lg` 96px, `md` 80px where two bands belong together, and `sm` 48px for a short one. |

<!-- /props -->

Other props go to the `<section>`. Data attribute: `data-size`.

## How do I adapt it?

1. Use `lg` for the bands of a page, and `md` where two bands belong together, such as an introduction and its features.

## What must stay as it is, and why?

- On a website, one section may take the other ground, to set it apart: `<Section data-ground="dark" className="bg-background text-foreground">`. In an application, never.
- Start it with a heading and point `aria-labelledby` at it. Only then do screen readers list it as a region.

## Keyboard and screen reader

- It takes no focus. With a name it is a region that people can jump to.
