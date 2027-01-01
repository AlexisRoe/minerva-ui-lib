---
type: Component
title: Logo
description: "The Minerva logo: the Guardian Owl, with or without the name."
---

# Logo

## What is it for?

The Minerva logo: the Guardian Owl, with or without the name.

## When should I use something else?

- Any other symbol: an icon from `minerva-ui-lib/icons`.
- The favicon and app icons: the files in your app's `public` folder.

## How do I import it?

```tsx
import { Logo } from 'minerva-ui-lib/brand'
```

## Smallest working example

```tsx
<Logo title="Minerva" />
```

## Parts, props and states

<!-- props: brand -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'full' \| 'mark'` | `'full'` | `full` is the mark with the name, `mark` the mark alone. |
| `title` | `string` | | What screen readers call it, such as "Minerva". Leave it out where the name stands beside it or the link around it has a name: then the logo is decoration. |
| `size` | `number` | `32` | The height in pixels. The width follows. At least 20 for `full` and 16 for `mark`. At 32 and below, `mark` uses a simplified drawing. |

<!-- /props -->

Other `<svg>` props are passed on. Data attribute: `data-variant`.

## How do I adapt it?

1. In a link to the start page, name the link and leave out `title`: `<Link href="/" aria-label="Minerva, start page"><Logo size={24} /></Link>`.
2. Keep free space around it, at least as wide as one eye of the owl.

## What must stay as it is, and why?

- It is black in the light mode and white in the dark, never in another colour.
- Don't rotate, outline or animate it.
- Never put it inside a reported email, and never use it to say "safe" or "suspicious". People must not read the owl as an approval.

## Keyboard and screen reader

- With `title` it is an image with that name. Without it, screen readers skip it.
