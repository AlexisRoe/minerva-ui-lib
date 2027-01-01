---
type: Component
title: Heading
description: The heading of a page or of a part of it.
---

# Heading

## What is it for?

The heading of a page or of a part of it.

## When should I use something else?

- The title of a `Card`, `Dialog` or `Alert`: `CardTitle`, `DialogTitle`, `AlertTitle`.
- Bold words that head nothing: `Text`.
- A highlighted sentence that heads nothing: `Text` with `size="quote"`.

## How do I import it?

```tsx
import { Heading } from 'minerva-ui-lib/components/heading'
```

## Smallest working example

```tsx
<Heading level={1}>Reported emails</Heading>
```

## Parts, props and states

<!-- props: components/heading -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | required | Where it stands in the outline of the page: `1` is `<h1>`, `6` is `<h6>`. Never skip a level. |
| `size` | `'display' \| 'display-alt' \| 'h2' \| 'h3' \| 'quote' \| 'title' \| 'lead'` | follows the level | How big it looks. Set it when the level fits the outline but not the look, such as `h3` for the title of an application page. |
| `stepDown` | `boolean` | `false` | Makes `display`, `display-alt` and `h2` smaller where the screen is narrow, down to `h3` on a phone. For the headlines of a website. The other sizes stay as they are. |

<!-- /props -->

| `size` | Look | Default for |
| --- | --- | --- |
| `display`, `display-alt` | 64px, 56px, in capitals | |
| `h2` | 44px | level 1 |
| `h3` | 30px | level 2 |
| `quote` | 24px, for a highlighted sentence | |
| `title` | 20px | level 3 |
| `lead` | 18px, in the bold text font | levels 4 to 6 |

All but `lead` use the headline font at its heaviest. Other props go to the heading. Data attribute: `data-size`.

## How do I adapt it?

1. A smaller first heading, as in most apps: `<Heading level={1} size="h3">`.
2. A headline that is smaller on phones: `<Heading level={1} size="display" stepDown>`.

## What must stay as it is, and why?

- Never choose a level for its size. Many people who use a screen reader move from heading to heading, and a missing level sounds like missing content.
- Use one level 1 on each page.
- Don't make it smaller than 20px with `className`. The display style is not made for that; `lead` is.

## Keyboard and screen reader

- It takes no focus. Screen readers list it with its level.
