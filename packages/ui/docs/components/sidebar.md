---
type: Component
title: Sidebar
description: "The frame of every Minerva application, on desktop and phone: the navigation left, with a second level, and the content beside it, behind a line."
---

# Sidebar

## What is it for?

The frame of every Minerva application, on desktop and phone: the navigation left, with a second level, and the content beside it, behind a line.

## When should I use something else?

- A website, such as documentation or a product page: `SiteNav`.
- An app only for phones, with three to five places: `BottomNav`.
- Views of the same thing: `Tabs`.

## How do I import it?

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuGroup,
  SidebarMenuItem,
  SidebarMenuSubButton,
  SidebarProvider,
  SidebarSeparator,
  SidebarTopBar,
  SidebarTrigger,
} from 'minerva-ui-lib/components/sidebar'
```

## Smallest working example

```tsx
<SidebarProvider>
  <SkipLink />
  <SidebarTopBar>
    <Logo size={24} />
    <SidebarTrigger />
  </SidebarTopBar>
  <Sidebar>
    <SidebarHeader>
      <Logo size={24} />
      <SidebarTrigger />
    </SidebarHeader>
    <SidebarContent>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton href="/calendar" icon={<CalendarIcon size={20} />} active>
            Calendar
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuGroup icon={<ChartColumnIcon size={20} />} label="Insights">
            <SidebarMenuSubButton href="/insights/usage">Usage</SidebarMenuSubButton>
            <SidebarMenuSubButton href="/insights/teams">Teams</SidebarMenuSubButton>
          </SidebarMenuGroup>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarContent>
  </Sidebar>
  <SidebarInset>…</SidebarInset>
</SidebarProvider>
```

## Parts, props and states

<!-- props: components/sidebar -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `SidebarProvider` | `<div>` | The frame of the app, as high as the window: a `Sidebar`, and a `SidebarInset` beside it. Every other part goes inside. |
| `Sidebar` | `<div>`, or a `Drawer` | The column at the start, 240px wide, or 64px as a rail of icons. On a phone it is a drawer. |
| `SidebarHeader` | `<div>` | The logo and the `SidebarTrigger`. Not in the drawer, which has its own title. |
| `SidebarTopBar` | `<header>` | The logo and the `SidebarTrigger` above the content on a phone. Only there below 768px. |
| `SidebarTrigger` | `<button>` | Opens and collapses the sidebar, or opens the drawer on a phone. It names itself: "Menu", "Open the sidebar" or "Collapse the sidebar". |
| `SidebarContent` | `<nav>` | The navigation: lists of links. Named "Main" unless you set `aria-label`. |
| `SidebarFooter` | `<div>` | Stays at the bottom, such as the settings. Put it inside `SidebarContent` when it holds links. |
| `SidebarSeparator` | a line | A line between two `SidebarMenu`s. |
| `SidebarMenu` | `<ul>` | A list of entries. |
| `SidebarMenuItem` | `<li>` | One entry: a `SidebarMenuButton` or a `SidebarMenuGroup`. |
| `SidebarMenuButton` | `<a>` | A link to a page. In the rail its label is a tooltip. The target is checked, as in `Link`. |
| `SidebarMenuGroup` | a button and its list | An entry with a second level. It opens in place, or as a menu beside the rail. |
| `SidebarMenuSubButton` | `<a>` | A link in the second level. It brings its own list item. |
| `SidebarInset` | `<main id="main">` | The content of the page, beside the line of the `Sidebar`. It scrolls by itself, and the `SkipLink` leads to it. |

Props of `SidebarProvider`:

| Prop | Type | What it does |
| --- | --- | --- |
| `defaultOpen` | `boolean` | Whether it starts open, when the sidebar keeps track itself. Without it, the width of the window decides. |
| `open` | `boolean` | Whether it is open, when your app decides, for example to keep the choice of the user. Needs `onOpenChange`. Phones ignore it. |
| `onOpenChange` | `(open: boolean) => void` | Called when people open or collapse it. Not for the drawer on a phone. |

Props of `SidebarTrigger`:

| Prop | Type | What it does |
| --- | --- | --- |
| `className` | `string` | Layout only, such as `ml-auto`. |

Props of `SidebarSeparator`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | `horizontal` separates what stands under each other, `vertical` what stands side by side. A vertical one is as high as the flex row it stands in. |

Props of `SidebarMenuButton`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |
| `count` | `number` | | How many there are, such as open reports. Stands right after the words, in the notation of the language: 1204 is "1,204" in English. `0` shows; left out, nothing shows. |
| `badge` | `ReactNode` | | A `Badge` with a word, such as "Risk" or "New", at the end of the row. Always with a word: a colour alone says nothing to many people. Screen readers read it last, and the tooltip in the rail has it too. |
| `icon` | `ReactNode` | required | An icon at 20px. It is all that shows in the rail. |
| `active` | `boolean` | `false` | Marks the page people are on. |

Props of `SidebarMenuGroup`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | required | An icon at 20px. It is all that shows in the rail. |
| `label` | `string` | required | The words beside the icon. In the rail they are its name and tooltip. |
| `active` | `boolean` | `false` | Says that the page people are on is in this group. It then starts open. |
| `children` | `ReactNode` | required | The links of the second level, each a `SidebarMenuSubButton`. |

Props of `SidebarMenuSubButton`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |
| `count` | `number` | | How many there are, such as open reports. Stands right after the words, in the notation of the language: 1204 is "1,204" in English. `0` shows; left out, nothing shows. |
| `badge` | `ReactNode` | | A `Badge` with a word, such as "Risk" or "New", at the end of the row. Always with a word: a colour alone says nothing to many people. Screen readers read it last, and the tooltip in the rail has it too. |
| `active` | `boolean` | `false` | Marks the page people are on. |

<!-- /props -->

| Window | The sidebar is |
| --- | --- |
| From 1024px | Open |
| From 768px | A rail of icons |
| Below 768px | A drawer behind the menu button |

Other props go to the element.

### Ask for the state of the sidebar

`useSidebar()` is a hook for a component of your own inside `SidebarProvider`, such as a logo that fits the rail. Elsewhere it throws an error. It returns:

| Name | What it says |
| --- | --- |
| `rail` | Only the icons show. |
| `isMobile` | The window is narrower than 768px, and the sidebar is a drawer. |
| `toggle()` | Opens or collapses the sidebar, and opens the drawer on a phone. |

```tsx
import { useSidebar } from 'minerva-ui-lib/components/sidebar'

function Brand() {
  const { rail } = useSidebar()
  return <Logo size={24} variant={rail ? 'mark' : 'full'} />
}
```

### Say how many, or that something needs attention

`SidebarMenuButton` and `SidebarMenuSubButton` take a `count` and a `badge`.

```tsx
<SidebarMenuSubButton href="/case/headers" count={31} badge={<Badge variant="suspicious">Risk</Badge>}>
  Headers
</SidebarMenuSubButton>
```

| Use | For | Example |
| --- | --- | --- |
| `count` | How many things are on the page. Also when nothing is wrong | 31 headers, 1,204 reports |
| `badge` | The few entries people should look at first | "Risk", "New" |
| Both | The page has a number of things, and one of them needs attention | Headers, 31, "Risk" |
| Neither | The number helps nobody to choose, such as in settings | |

- **`count` is a plain number.** The component writes it in the language of the page: 1204 is "1,204" in English and "1.204" in German. `0` shows. Leave `count` out while the number is not known yet.
- **A badge always has a word,** never colour alone: many people miss a colour. Take one short word, because the badge is never cut.
- When there is no room, only the words of the entry are cut.
- In the rail only the icon shows. The tooltip has the words, the count and the badge.

## How do I adapt it?

1. With React Router, pass its link to `render`, as in `Link`, and set `active` from the current address.
2. Set `active` on the `SidebarMenuGroup` around that page as well.
3. Keep the choice of the user with `open` and `onOpenChange`. The component stores nothing itself.
4. In the rail show the mark alone, with `useSidebar` as above.

## What must stay as it is, and why?

- Every entry needs an icon and a label. In the rail the icon is all that shows, and the label is its name.
- Add both `SidebarTopBar` and `SidebarHeader`. Only one of them shows, and without the top bar phones have no way to the navigation.
- It stands at the start of the line: on the right in a language [from right to left](../guides/i18n.md#languages-from-right-to-left).
- Two levels, no more. A third belongs on the page, as `Tabs`.
- Give the page one `<h1>` inside `SidebarInset`.

## Keyboard and screen reader

- Put a `SkipLink` first. It leads to `SidebarInset`.
- Tab goes through the entries. Enter opens a second level, in place or as a menu. In the menu the arrow keys move and Escape closes.
- The drawer traps focus. Escape closes it and returns focus to the menu button. After a link, focus is left to the new page.
- There is no keyboard shortcut for the sidebar.
- The count and the badge belong to the name of the link: "Headers, 31, Risk". In the rail it is the same. A change while the page is open is not announced.
- In a contrast theme, the current entry has the highlight colour of the theme. On paper the sidebar is left out and the content is printed whole.
