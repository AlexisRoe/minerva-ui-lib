---
type: Component
title: Breadcrumb
description: "Shows where a page sits, and the way back up: Reports, then March, then one email."
---

# Breadcrumb

## What is it for?

Shows where a page sits, and the way back up: Reports, then March, then one email. Use it when the app has three levels or more.

## When should I use something else?

- Switching between views of the same thing: `Tabs`.
- The main sections of the app: `NavigationMenu`.
- One step back: a `Link` that names the page it goes to.

## How do I import it?

```tsx
import {
  Breadcrumb,
  BreadcrumbHome,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'minerva-ui-lib/components/breadcrumb'
```

## Smallest working example

```tsx
<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbHome href="/" />
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbLink href="/reports">Reports</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>March</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>
```

## Parts, props and states

<!-- props: components/breadcrumb -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Breadcrumb` | `<nav>` | Shows where a page sits, and the way back up. Named "Breadcrumb" for screen readers, from the `ui` strings. |
| `BreadcrumbList` | `<ol>` | The levels, from the top one to the current page. Wraps on narrow screens. |
| `BreadcrumbItem` | `<li>` | One level. |
| `BreadcrumbLink` | `<a>` | A link to a level above. The target is checked, as in `Link`. |
| `BreadcrumbHome` | `<a>` | The first level, as a house that leads to the start page. Read as "Start page", from the `ui` strings, unless you set `aria-label`. |
| `BreadcrumbPage` | `<span>` | The current page, in bold, with `aria-current="page"`. It is the last level, and not a link. |
| `BreadcrumbSeparator` | `<li>` | The mark between two levels: a chevron, or your own as children. Screen readers skip it. |
| `BreadcrumbEllipsis` | `<span>` | Three dots that stand for the levels left out, read as "More levels". Put it in a `DropdownMenuTrigger`, so people can reach them. |

Props of `BreadcrumbLink`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |

Props of `BreadcrumbHome`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |

<!-- /props -->

## How do I adapt it?

1. With React Router, pass its link to `render`, as in `Link`.
2. With many levels, put the middle ones in a menu: `<DropdownMenuTrigger><BreadcrumbEllipsis /></DropdownMenuTrigger>`.

## What must stay as it is, and why?

- The last level is the current page and not a link, because it leads nowhere new.
- An email subject comes from outside: show it with `UntrustedText` inside `BreadcrumbPage`.
- Don't leave levels out without a menu that shows them.

## Keyboard and screen reader

- Tab moves through the links; the current page takes no focus.
- Screen readers announce the navigation by name, then a list, and mark the current page. The separators are not read.
