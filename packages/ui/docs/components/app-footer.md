# AppFooter

## What is it for?

The end of every page of a website: one column of links per capability, with the logo, licence, version, language, status and connectors on the left.

## When should I use something else?

- An application, where people work: no footer. Its last places stand in `SidebarFooter`.
- The main sections: `AppNav`.

## How do I import it?

```tsx
import {
  AppFooter,
  AppFooterAside,
  AppFooterColumn,
  AppFooterLink,
  AppFooterList,
  AppFooterNav,
  AppFooterTitle,
} from 'minerva-ui-lib/minerva/app-footer'
```

## Smallest working example

```tsx
<AppFooter>
  <AppFooterAside>
    <Logo title="Minerva" />
  </AppFooterAside>
  <AppFooterNav>
    <AppFooterColumn>
      <AppFooterTitle>Educate</AppFooterTitle>
      <AppFooterList>
        <li>
          <AppFooterLink href="/lessons">Lessons</AppFooterLink>
        </li>
      </AppFooterList>
    </AppFooterColumn>
  </AppFooterNav>
</AppFooter>
```

## Parts, props and states

| Part | Renders | Notes |
| --- | --- | --- |
| `AppFooter` | `<footer>` | |
| `AppFooterAside` | `<div>` | Logo, badges, language select, status. |
| `AppFooterNav` | `<nav>` | Up to five columns. Named "Footer" unless you set `aria-label`. |
| `AppFooterColumn` | `<div>` | |
| `AppFooterTitle` | `<h2>` | Names the list below it. |
| `AppFooterList` | `<ul>` | |
| `AppFooterLink` | `<a>` | Takes the props of `Link`. `href` is checked. |

## How do I adapt it?

1. Leave out the parts you don't need. A small app may have one column.
2. Status and version are `Badge`s: write the state in words, "All services running".

## What must stay as it is, and why?

- It holds no links of its own. Your app knows its routes.
- Keep the title in each column. It gives the list its name.

## Keyboard and screen reader

- It is the content information of the page, with a navigation inside.
- Screen readers announce each list by its title: "Educate, list, 2 items".
