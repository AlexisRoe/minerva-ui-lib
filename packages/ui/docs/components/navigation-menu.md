---
type: Component
title: NavigationMenu
description: The main sections of an app or a site, in a row.
---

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

<!-- props: components/navigation-menu -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `NavigationMenu` | `<nav>` and the popup | The navigation of an app or a site, with the panels its items open. |
| `NavigationMenuList` | `<ul>` | The row of links and triggers. Wraps on narrow screens. |
| `NavigationMenuItem` | `<li>` | One place in the row: a link, or a trigger with its content. |
| `NavigationMenuTrigger` | `<button>` | Opens the panel of its item on hover, click or Enter. |
| `NavigationMenuContent` | `<div>` | The panel of one item. Any layout fits inside. |
| `NavigationMenuLink` | `<a>` | A link, in the row or in a panel. The target is checked, as in `Link`. |

Props of `NavigationMenu`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `aria-label` | `string` | "Main", from the `ui` strings | The name screen readers announce. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Which edge of the open trigger the panel lines up with, or its middle. |
| `delay` | `number` | `50` | How long the pointer rests on a trigger before its panel opens, in milliseconds. |
| `closeDelay` | `number` | `50` | How long a panel stays open after the pointer has left, in milliseconds. |
| `value` | `Value \| null` | | The `value` of the item whose panel is open, when your app decides. `null` closes it. Needs `onValueChange`. |
| `onValueChange` | `(value: Value \| null, eventDetails: ChangeEventDetails) => void` | | Called when another panel wants to open, or with `null` when it closes. |

Props of `NavigationMenuLink`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |
| `active` | `boolean` | `false` | Marks the page people are on. |
| `closeOnClick` | `boolean` | `true` | Closes the panel when the link is followed. For apps that change pages without a reload. |

<!-- /props -->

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
