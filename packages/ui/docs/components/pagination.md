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

| Part | Renders | Notes |
| --- | --- | --- |
| `Pagination` | `<nav>` | Named "Pagination" for screen readers, from the `ui` strings. |
| `PaginationContent` | `<ul>` | Wraps on narrow screens. |
| `PaginationItem` | `<li>` | |
| `PaginationLink` | `<a>` | `href`, `render`, `isActive`. Checked as in `Link`. |
| `PaginationPrevious`, `PaginationNext` | `<a>` | An arrow and a word. Below 640px only the arrow shows. `text` changes the word. |
| `PaginationEllipsis` | `<span>` | Three dots, read as "More pages". |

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
