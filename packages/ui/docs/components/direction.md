---
type: Component
title: Direction
description: A part of the page in another language, such as an Arabic message in an English app.
---

# Direction

## What is it for?

A part of the page in another language, such as an Arabic message in an English app. It sets `lang` and `dir`, and everything inside follows: the layout, the arrow keys, and menus and dialogs that open from it.

## When should I use something else?

- The whole app: nothing. Add the language to `createI18n`, and [the page follows](../guides/i18n.md#languages-from-right-to-left).
- A block of text that somebody wrote, in a language you don't know: [`dir="auto"`](../guides/i18n.md#text-that-people-wrote).
- Text from an email: [`UntrustedText`](untrusted-text.md). It finds its direction by itself.

## How do I import it?

```tsx
import { Direction } from 'minerva-ui-lib/components/direction'
```

## Smallest working example

```tsx
<Direction language="ar">
  <p>لا تفتح الرابط.</p>
</Direction>
```

## Parts, props and states

<!-- props: components/direction -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `language` | `string` | required | The language of this part, such as `ar` or `en`. The direction follows from it. |
| `render` | element or function | | Renders another element, such as `<section>`. |

<!-- /props -->

Other props go to the element, except `lang` and `dir`: both follow from `language`.

## How do I adapt it?

1. For another element: `<Direction language="ar" render={<section aria-label="Preview" />}>`.
2. A part from left to right in an Arabic app: `<Direction language="en">`.

## What must stay as it is, and why?

- Give it the language of the words inside. Screen readers choose their voice by it, and Arabic gets no letter spacing.
- It does not translate the words of the library. They stay in the language of the app.
- It needs `MinervaProviders` with `i18n` around it, like the rest of the library.

## Keyboard and screen reader

- From right to left, the arrow keys go where they point: in `Tabs` the left arrow goes to the next tab, and in a menu it opens the submenu.
- Screen readers read the part in its language.
