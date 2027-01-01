---
type: Component
title: SiteNav
description: "The bar at the top of a website, such as documentation or a product page: the logo left, the sections in the centre, sign-in and one action right."
---

# SiteNav

## What is it for?

The bar at the top of a website, such as documentation or a product page: the logo left, the sections in the centre, sign-in and one action right.

## When should I use something else?

- An application, where people work: `Sidebar`.
- Views of the same thing: `Tabs`.
- The way back up: `Breadcrumb`.
- The end of the page: `SiteFooter`.

## How do I import it?

```tsx
import { SiteNav, SiteNavActions, SiteNavBrand, SiteNavLinks, SiteNavMenu } from 'minerva-ui-lib/minerva/site-nav'
```

## Smallest working example

```tsx
<SiteNav>
  <SiteNavBrand>
    <Link href="/" aria-label="Minerva, start page">
      <Logo size={24} />
    </Link>
  </SiteNavBrand>
  <SiteNavLinks>
    <NavigationMenu>…</NavigationMenu>
  </SiteNavLinks>
  <SiteNavActions>
    <Button>Report email</Button>
    <SiteNavMenu>
      <NavigationMenu>…</NavigationMenu>
    </SiteNavMenu>
  </SiteNavActions>
</SiteNav>
```

## Parts, props and states

<!-- props: minerva/site-nav -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `SiteNav` | `<header>` | The bar at the top of every page of a website. One row that stays in view while the page scrolls. |
| `SiteNavBrand` | `<div>` | Holds the logo, in a link to the start page. |
| `SiteNavLinks` | `<div>` | The main sections: a `NavigationMenu`. Hidden below 1024px, where `SiteNavMenu` holds them. |
| `SiteNavActions` | `<div>` | Language select, sign-in, the one primary button, and `SiteNavMenu` last. |
| `SiteNavMenu` | a button and a `Drawer` | The way to the sections below 1024px, and only there. A link in it closes the drawer. |

Props of `SiteNavMenu`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` | required | The same sections as in `SiteNavLinks`, and whatever else has no room in the bar. |

<!-- /props -->

## How do I adapt it?

1. Leave out the parts you don't need.
2. Phones have room for the logo, one action and the menu button. Use the mark alone there, and move the rest, such as sign-in, into `SiteNavMenu` (`max-lg:hidden` in the bar).
3. In the menu, set the sections in a column: `<NavigationMenuList className="flex-col items-stretch">`.
4. Don't put it inside a `Container`. The bar reaches both edges of the window, and its content lines up with a `Container` by itself.
5. A site with one page links to its parts: `<NavigationMenuLink href="#findings">`, and `id="findings"` on the `Section`.

## What must stay as it is, and why?

- Always add `SiteNavMenu`. Without it, phones have no way to the sections.
- It holds no links of its own. Your app knows its routes.
- Put a `SkipLink` before it, so keyboard users can jump over it.
- Only one primary button. Leave it out where the page has a primary button of its own.
- The bar can cover what receives focus while the page scrolls. Give the page `scroll-pt-24` on `<html>`. An `ActionBar` doesn't do this for you: it looks after the lower edge only.

## Keyboard and screen reader

- It is the banner of the page. The `NavigationMenu` inside is the navigation, named "Main".
- Tab goes through logo, sections and actions, in the order they are shown.
- The menu button is named "Menu". Enter opens the drawer, Escape closes it and returns focus to the button. After a link, focus is left to the new page.
