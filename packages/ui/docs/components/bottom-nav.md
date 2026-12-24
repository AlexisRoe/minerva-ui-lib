# BottomNav

## What is it for?

The three to five main places of an app made only for phones, at the bottom, in reach of a thumb.

## When should I use something else?

- An app for desktop and phone, more places, or a second level: `Sidebar`. It becomes a drawer on phones.
- A website: `SiteNav`.
- Views of the same thing: `Tabs`.

## How do I import it?

```tsx
import { BottomNav, BottomNavItem } from 'minerva-ui-lib/minerva/bottom-nav'
```

## Smallest working example

```tsx
<BottomNav>
  <BottomNavItem href="/bookings" icon={<CalendarIcon size={20} />} active>
    Bookings
  </BottomNavItem>
  <BottomNavItem href="/links" icon={<LinkIcon size={20} />}>
    Links
  </BottomNavItem>
  <BottomNavItem href="/more" icon={<EllipsisIcon size={20} />}>
    More
  </BottomNavItem>
</BottomNav>
```

## Parts, props and states

| Part | Renders | Notes |
| --- | --- | --- |
| `BottomNav` | `<nav>` with a list | Named "Main". Stays 8px above the bottom edge while the page scrolls. |
| `BottomNavItem` | `<li>` with `<a>` | `href`, `icon` (20px), `active`. |

## How do I adapt it?

1. With React Router, pass its link to `render`, as in `Link`, and set `active` from the current address.
2. Make it the last thing in a column at least as high as the window (`flex min-h-svh flex-col`), with `mt-auto`.

## What must stay as it is, and why?

- Labels are one short word, about nine letters at most with five places. Longer ones don't fit on a small phone.
- Always show the labels. Icons alone have to be guessed.
- No actions in it, only places.

## Keyboard and screen reader

- It is a navigation with a list of links. The current place has `aria-current="page"`.
- The bar can cover what receives focus while the page scrolls. Give the page `scroll-pb-24` on `<html>`.
