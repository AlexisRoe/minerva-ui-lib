# NavigationMenu

## What is it for?

The main sections of an app or a site, in a row. A section with many pages opens a panel of links.

## When should I use something else?

- Actions on a thing, such as release or delete: `DropdownMenu`.
- Views of the same thing: `Tabs`.
- Where a page sits: `Breadcrumb`.
- A long menu on a phone: a `Drawer` with a list of links.

## How do I import it?

```tsx
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'minerva-ui-lib/components/navigation-menu'
```

## Smallest working example

```tsx
<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuLink href="/reports" active>Reports</NavigationMenuLink>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Training</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink href="/training/phishing">Phishing</NavigationMenuLink>
        <NavigationMenuLink href="/training/passwords">Passwords</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

## Parts, props and states

| Part | Renders | Notes |
| --- | --- | --- |
| `NavigationMenu` | `<nav>` and the popup | Named "Main" from the `ui` strings; set `aria-label` to change it. `align`, `delay`, `closeDelay`, `value`, `onValueChange`. |
| `NavigationMenuList` | `<ul>` | Wraps on narrow screens. |
| `NavigationMenuItem` | `<li>` | |
| `NavigationMenuTrigger` | `<button>` | Opens the panel on hover, click or Enter. |
| `NavigationMenuContent` | `<div>` | The panel. Any layout fits inside. |
| `NavigationMenuLink` | `<a>` | `href`, `render`, `active`, `closeOnClick` (`true`). Checked as in `Link`. |

States: `data-popup-open` on an open trigger, `data-active` and `aria-current="page"` on the current page's link.

## How do I adapt it?

1. With React Router, pass its link to `render`, as in `Link`, and set `active` from the current address.
2. For two columns, lay the panel out yourself: `<NavigationMenuContent className="grid grid-cols-2">`.

## What must stay as it is, and why?

- A trigger only opens its panel. If the section has a page of its own, put a link to it first in the panel.
- Panels hold links. Actions and forms go elsewhere, because a panel closes when the pointer leaves it.
- With a second navigation on the page, give each its own `aria-label`.

## Keyboard and screen reader

- Tab and the arrow keys move along the row. Enter or Space opens a panel.
- With a panel open, Tab goes through its links and then back to the row. The panel closes when focus leaves the navigation.
- Escape closes the panel and returns focus to its trigger.
- Screen readers announce the navigation by name, whether a panel is open, and the current page.
