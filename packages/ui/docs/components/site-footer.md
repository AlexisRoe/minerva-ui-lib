---
type: Component
title: SiteFooter
description: "The end of every page of a website: one column of links per capability, with the logo, licence, version, language, status and connectors on the left."
---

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

<!-- props: minerva/site-footer -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `SiteFooter` | `<footer>` | The end of every page of a website. |
| `SiteFooterAside` | `<div>` | What belongs to the whole site: logo, licence and version badges, language select, status. |
| `SiteFooterNav` | `<nav>` | Holds up to five columns of links. Named "Footer" unless you set `aria-label`. |
| `SiteFooterColumn` | `<div>` | One capability: a title and its links. |
| `SiteFooterTitle` | `<h2>` | The capability of a column. It names the list below it. |
| `SiteFooterList` | `<ul>` | The links of a column. Each one stands in its own `<li>`. |
| `SiteFooterLink` | `<a>` | One link. It takes the props of `Link`, and the target is checked in the same way. |

Props of `SiteFooterLink`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |

<!-- /props -->

## How do I adapt it?

1. Leave out the parts you don't need. A small app may have one column.
2. Status and version are `Badge`s: write the state in words, "All services running".

## What must stay as it is, and why?

- It holds no links of its own. Your app knows its routes.
- Keep the title in each column. It gives the list its name.

## Keyboard and screen reader

- It is the content information of the page, with a navigation inside.
- Screen readers announce each list by its title: "Educate, list, 2 items".
