---
type: Component
title: GridRails
description: "The drawn grid of a page: `GridRails` draws a thin line on both sides of the content column, and `SectionRule` a line between two sections, with a small plus where they cross."
---

# GridRails

## What is it for?

The drawn grid of a page: `GridRails` draws a thin line on both sides of the content column, and `SectionRule` a line between two sections, with a small plus where they cross.

## When should I use something else?

- A line inside a card or a list: `Separator`.
- A page of work, such as a list or a form: no rails. They belong to pages that present something.

## How do I import it?

```tsx
import { GridRails, SectionRule } from 'minerva-ui-lib/minerva/grid-rails'
```

## Smallest working example

```tsx
<div className="relative">
  <GridRails />
  <Section>…</Section>
  <SectionRule />
  <Section>…</Section>
</div>
```

## Parts, props and states

<!-- props: minerva/grid-rails -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `GridRails` | `<div>` | The two lines beside the content column. They fill the nearest `relative` parent. |
| `SectionRule` | `<div>` | Separates two sections, with a plus where it crosses the rails. It goes from edge to edge, so don't put it in a `Container`. |

<!-- /props -->

Neither has props of its own, and neither takes children. `<div>` props are passed on.

## How do I adapt it?

1. Put `GridRails` first in the page, so everything else lies above it.
2. Use one `SectionRule` between two sections, not above the first.

## What must stay as it is, and why?

- Both are decoration and hidden from screen readers. Structure comes from sections and headings.
- The rails follow the width of `Container`. If you change one, the grid no longer lines up.

## Keyboard and screen reader

- Nothing takes focus or is announced.
