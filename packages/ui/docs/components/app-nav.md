# AppNav

## What is it for?

The bar at the top of every page: the logo left, the sections in the centre, sign-in and one action right.

## When should I use something else?

- Views of the same thing: `Tabs`.
- The way back up: `Breadcrumb`.
- The end of the page: `AppFooter`.

## How do I import it?

```tsx
import { AppNav, AppNavActions, AppNavBrand, AppNavLinks } from 'minerva-ui-lib/minerva/app-nav'
```

## Smallest working example

```tsx
<AppNav>
  <AppNavBrand>
    <Link href="/" aria-label="Minerva, start page">
      <Logo size={24} />
    </Link>
  </AppNavBrand>
  <AppNavLinks>
    <NavigationMenu>…</NavigationMenu>
  </AppNavLinks>
  <AppNavActions>
    <Button>Report email</Button>
  </AppNavActions>
</AppNav>
```

## Parts, props and states

| Part | Renders | Notes |
| --- | --- | --- |
| `AppNav` | `<header>` | Stays in view from 1024px. Below that it wraps and scrolls away. |
| `AppNavBrand` | `<div>` | The logo, in a link to the start page. |
| `AppNavLinks` | `<div>` | A `NavigationMenu`. |
| `AppNavActions` | `<div>` | Language select, sign-in, one primary button. |

## How do I adapt it?

1. Leave out the parts you don't need.
2. On phones, a `Drawer` can hold the sections: hide `AppNavLinks` below 1024px (`max-lg:hidden`) and put the button that opens the drawer in `AppNavActions`.
3. Put it inside a `Container`, so it lines up with the page.

## What must stay as it is, and why?

- It holds no links of its own. Your app knows its routes.
- Put a `SkipLink` before it, so keyboard users can jump over it.
- Only one primary button. In the Inspect view leave it out: there the violet button marks the suggested step.
- The bar can cover what receives focus while the page scrolls. Give the page `scroll-pt-24` on `<html>`.

## Keyboard and screen reader

- It is the banner of the page. The `NavigationMenu` inside is the navigation, named "Main".
- Tab goes through logo, sections and actions, in the order they are shown on a wide screen.
