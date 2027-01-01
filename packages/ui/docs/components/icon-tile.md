---
type: Component
title: IconTile
description: A small filled tile with an icon, black in the light mode and white in the dark one, beside or above the title of a card, so people find it again faster.
---

# IconTile

## What is it for?

A small filled tile with an icon, black in the light mode and white in the dark one, beside or above the title of a card, so people find it again faster.

## When should I use something else?

- A step of a workflow: `WorkflowStepHeader`, which brings its own tile.
- The number of a step: `StepNumeral`.
- Something to press: `IconButton`.
- A state: `Badge` with words.

## How do I import it?

```tsx
import { IconTile } from 'minerva-ui-lib/minerva/icon-tile'
```

## Smallest working example

```tsx
<IconTile>
  <LinkIcon />
</IconTile>
```

## Parts, props and states

<!-- props: minerva/icon-tile -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` | required | One icon of 16px: `<ZapIcon />`. It is decoration, so the words beside it must say it too. |

<!-- /props -->

Other props go to the `<span>`.

## How do I adapt it?

1. Above the title of a card, put it first in `FeatureCardHeader` or `CardHeader`, with `className="mb-2"`.
2. Beside a title, put both in a row: `flex items-center gap-3`.

## What must stay as it is, and why?

- The title says everything. The tile is decoration, and screen readers skip it.
- It has one colour. A tile never shows a verdict, a risk or a state.
- One tile for each card. More of them compete with the titles.

## Keyboard and screen reader

- It takes no focus and is not announced, whatever `label` the icon has.
