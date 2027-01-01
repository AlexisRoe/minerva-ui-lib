---
type: Component
title: SkipLink
description: Lets people who use a keyboard jump over the navigation to the main content.
---

# SkipLink

## What is it for?

Lets people who use a keyboard jump over the navigation to the main content. It is hidden until it has focus. Every page with a navigation needs one.

## When should I use something else?

- Going to another page: `Link`.
- A list of sections on a long page: `PageContents`.

## How do I import it?

```tsx
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
```

## Smallest working example

```tsx
<body>
  <SkipLink />
  <header>…</header>
  <main id="main">…</main>
</body>
```

## Parts, props and states

<!-- props: components/skip-link -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `targetId` | `string` | `'main'` | The id of the element to jump to, without `#`. |
| `children` | `ReactNode` | "Skip to main content", from the `ui` strings | The text of the link. |

<!-- /props -->

Every other `<a>` prop is passed on, except `href`. The link moves focus to the target and scrolls to it, without changing the address, so it works with every router and with a `<base>` address. In development it logs an error when it gets focus and no element has the id.

## How do I adapt it?

1. For a second target, such as a search field, add another SkipLink with its own `targetId` and text.
2. To do something else on a click, call `event.preventDefault()` in `onClick`.

## What must stay as it is, and why?

- Put it first in the page, before the navigation. Later, it saves nobody any steps.
- The target gets `tabindex="-1"` if it cannot take focus, so focus really moves there in every browser. Its focus ring shows where people are.
- Never hide it with `display: none`. Then the keyboard cannot reach it either.

## Keyboard and screen reader

- The first Tab on the page shows it at the top left. Enter jumps to the main content.
- Screen readers read it as a link, also while it is hidden from view.
