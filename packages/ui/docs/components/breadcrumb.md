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

| Part | Renders | Notes |
| --- | --- | --- |
| `Breadcrumb` | `<nav>` | Named "Breadcrumb" for screen readers, from the `ui` strings. |
| `BreadcrumbList` | `<ol>` | Wraps on narrow screens. |
| `BreadcrumbItem` | `<li>` | One level. |
| `BreadcrumbHome` | `<a>` | The first level, as a house. Read as "Start page", from the `ui` strings. Takes the props of `BreadcrumbLink`. |
| `BreadcrumbLink` | `<a>` | `href` and `render`, checked as in `Link`. |
| `BreadcrumbPage` | `<span>` | The current page, on a chip, with `aria-current="page"`. |
| `BreadcrumbSeparator` | `<li>` | A chevron. Pass your own mark as children. |
| `BreadcrumbEllipsis` | `<span>` | Three dots, read as "More levels". |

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
