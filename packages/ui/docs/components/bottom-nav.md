---
type: Component
title: BottomNav
description: The three to five main places of an app made only for phones, at the bottom, in reach of a thumb.
---

# BottomNav

## What is it for?

The three to five main places of an app made only for phones, at the bottom, in reach of a thumb.

## When should I use something else?

- An app for desktop and phone, more places, or a second level: `Sidebar`. It becomes a drawer on phones.
- A website: `SiteNav`.
- Views of the same thing: `Tabs`.
- Actions for selected rows or unsaved changes: `ActionBar`. It stands above this bar by itself.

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

<!-- props: minerva/bottom-nav -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `BottomNav` | `<nav>` with a list | The three to five main places of an app made only for phones. It stays 8px above the bottom edge while the page scrolls, and is named "Main" unless you set `aria-label`. |
| `BottomNavItem` | `<li>` with `<a>` | One place: an icon and one short word. The target is checked, as in `Link`. |

Props of `BottomNavItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |
| `icon` | `ReactNode` | required | The picture of the place, as an icon of 20px: `<CalendarIcon size={20} />`. The label beside it gives the name. |
| `active` | `boolean` | `false` | Marks the place people are in. Set it from the current address, for one item only. |

<!-- /props -->

Other props go to the `<nav>` and to each `<a>`. The current place has `aria-current="page"`, which also gives it its fill.

## How do I adapt it?

1. With React Router, pass its link to `render`, as in `Link`, and set `active` from the current address.
2. Make it the last thing in a column at least as high as the window (`flex min-h-svh flex-col`), with `mt-auto`.

## What must stay as it is, and why?

- Labels are one short word, about nine letters at most with five places. Longer ones don't fit on a small phone.
- Always show the labels. Icons alone have to be guessed.
- No actions in it, only places.

## Keyboard and screen reader

- It is a navigation with a list of links. The place people are in is read as the current page.
- The bar can cover what receives focus while the page scrolls. Give the page `scroll-pb-24` on `<html>`. While an `ActionBar` is open you don't need it: that one measures itself and this bar, and sets the space.
