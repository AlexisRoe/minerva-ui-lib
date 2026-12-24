# SiteFooter

## What is it for?

The end of every page of a website: one column of links per capability, with the logo, licence, version, language, status and connectors on the left.

## When should I use something else?

- An application, where people work: no footer. Its last places stand in `SidebarFooter`.
- The main sections: `SiteNav`.

## How do I import it?

```tsx
import {
  SiteFooter,
  SiteFooterAside,
  SiteFooterColumn,
  SiteFooterLink,
  SiteFooterList,
  SiteFooterNav,
  SiteFooterTitle,
} from 'minerva-ui-lib/minerva/site-footer'
```

## Smallest working example

```tsx
<SiteFooter>
  <SiteFooterAside>
    <Logo title="Minerva" />
  </SiteFooterAside>
  <SiteFooterNav>
    <SiteFooterColumn>
      <SiteFooterTitle>Educate</SiteFooterTitle>
      <SiteFooterList>
        <li>
          <SiteFooterLink href="/lessons">Lessons</SiteFooterLink>
        </li>
      </SiteFooterList>
    </SiteFooterColumn>
  </SiteFooterNav>
</SiteFooter>
```

## Parts, props and states

| Part | Renders | Notes |
| --- | --- | --- |
| `SiteFooter` | `<footer>` | |
| `SiteFooterAside` | `<div>` | Logo, badges, language select, status. |
| `SiteFooterNav` | `<nav>` | Up to five columns. Named "Footer" unless you set `aria-label`. |
| `SiteFooterColumn` | `<div>` | |
| `SiteFooterTitle` | `<h2>` | Names the list below it. |
| `SiteFooterList` | `<ul>` | |
| `SiteFooterLink` | `<a>` | Takes the props of `Link`. `href` is checked. |

## How do I adapt it?

1. Leave out the parts you don't need. A small app may have one column.
2. Status and version are `Badge`s: write the state in words, "All services running".

## What must stay as it is, and why?

- It holds no links of its own. Your app knows its routes.
- Keep the title in each column. It gives the list its name.

## Keyboard and screen reader

- It is the content information of the page, with a navigation inside.
- Screen readers announce each list by its title: "Educate, list, 2 items".
