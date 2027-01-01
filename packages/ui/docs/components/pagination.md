---
type: Component
title: Pagination
description: "Moving through a long list one page at a time, when each page has its own address: reported emails, lessons, people."
---

# Pagination

## What is it for?

Moving through a long list one page at a time, when each page has its own address: reported emails, lessons, people.

## When should I use something else?

- A list that fits on one page: show all of it.
- Steps in a fixed order: buttons that name the next step.

## How do I import it?

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from 'minerva-ui-lib/components/pagination'
```

## Smallest working example

```tsx
<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationLink href="/reports?page=1" isActive>1</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="/reports?page=2">2</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href="/reports?page=2" />
    </PaginationItem>
  </PaginationContent>
</Pagination>
```

## Parts, props and states

<!-- props: components/pagination -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Pagination` | `<nav>` | Moves through a long list one page at a time. Named "Pagination" for screen readers, from the `ui` strings. With two on a page, give each its own `aria-label`. |
| `PaginationContent` | `<ul>` | The list of pages. Wraps on narrow screens. |
| `PaginationItem` | `<li>` | One place in the list. |
| `PaginationLink` | `<a>` | A link to one page. The target is checked, as in `Link`. |
| `PaginationPrevious` | `<a>` | Goes to the page before. An arrow and a word, and below 640px only the arrow. Leave it out on the first page. |
| `PaginationNext` | `<a>` | Goes to the page after. An arrow and a word, and below 640px only the arrow. Leave it out on the last page. |
| `PaginationEllipsis` | `<span>` | Three dots that stand for the pages left out. Read as "More pages". |

Props of `PaginationLink`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |
| `isActive` | `boolean` | `false` | Marks the page people are on. Set it on exactly one link. |

Props of `PaginationPrevious`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |
| `text` | `string` | from the `ui` strings | The visible word. If you change it, change `aria-label` to match. |

Props of `PaginationNext`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |
| `text` | `string` | from the `ui` strings | The visible word. If you change it, change `aria-label` to match. |

<!-- /props -->

States: `data-active` and `aria-current="page"` on the current page.

## How do I adapt it?

1. With React Router, pass its link to `render`, as in `Link`.
2. With many pages, show the first, the last and the ones around the current page, with `PaginationEllipsis` between.
3. With one above and one below a table, give each its own `aria-label`.

## What must stay as it is, and why?

- Leave `PaginationPrevious` out on the first page and `PaginationNext` out on the last. A link that leads nowhere confuses people.
- Set `isActive` on exactly one page.
- If you change `text`, change `aria-label` to match, so people who use voice control can say what they see.

## Keyboard and screen reader

- Tab moves through the links. Enter opens a page.
- Screen readers announce the navigation by name, and mark the current page.
- At least 36 by 36 pixels, 44 on touch screens.
- In a contrast theme, the current page has the highlight colour of the theme.
