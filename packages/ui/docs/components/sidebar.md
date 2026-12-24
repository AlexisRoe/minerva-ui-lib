# Sidebar

## What is it for?

The frame of every Minerva application, on desktop and phone: the navigation left, with a second level, and the content as a card beside it.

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

| Part | Renders | Notes |
| --- | --- | --- |
| `SidebarProvider` | `<div>` | As high as the window. `defaultOpen`, or `open` with `onOpenChange`. |
| `Sidebar` | `<div>`, or a `Drawer` | 240px, or 64px as a rail. |
| `SidebarHeader` | `<div>` | Logo and `SidebarTrigger`. Not in the drawer. |
| `SidebarTopBar` | `<header>` | Logo and `SidebarTrigger` above the content, below 768px only. |
| `SidebarTrigger` | `<button>` | Names itself: "Menu", "Open the sidebar" or "Collapse the sidebar". |
| `SidebarContent` | `<nav>` | Named "Main". |
| `SidebarFooter` | `<div>` | At the bottom, such as the settings. |
| `SidebarSeparator` | a line | Between two `SidebarMenu`s. |
| `SidebarMenu`, `SidebarMenuItem` | `<ul>`, `<li>` | |
| `SidebarMenuButton` | `<a>` | `href`, `icon`, `active`. In the rail the label is a tooltip. |
| `SidebarMenuGroup` | a button and its list | `icon`, `label`, `active`. Opens in place, or as a menu beside the rail. |
| `SidebarMenuSubButton` | `<a>` | `href`, `active`. It brings its own list item. |
| `SidebarInset` | `<main id="main">` | The card, with 8px around it. It scrolls by itself. |
| `useSidebar` | hook | `rail`, `isMobile` and `toggle()`. |

| Window | The sidebar is |
| --- | --- |
| From 1024px | Open |
| From 768px | A rail of icons |
| Below 768px | A drawer behind the menu button |

## How do I adapt it?

1. With React Router, pass its link to `render`, as in `Link`, and set `active` from the current address.
2. Set `active` on the `SidebarMenuGroup` around that page as well.
3. Keep the choice of the user with `open` and `onOpenChange`. The component stores nothing itself.
4. In the rail show the mark alone: `const { rail } = useSidebar()`, then `<Logo variant={rail ? 'mark' : 'full'} />`.

## What must stay as it is, and why?

- Every entry needs an icon and a label. In the rail the icon is all that shows, and the label is its name.
- Add both `SidebarTopBar` and `SidebarHeader`. Only one of them shows, and without the top bar phones have no way to the navigation.
- Two levels, no more. A third belongs on the page, as `Tabs`.
- Give the page one `<h1>` inside `SidebarInset`.

## Keyboard and screen reader

- Put a `SkipLink` first. It leads to `SidebarInset`.
- Tab goes through the entries. Enter opens a second level, in place or as a menu. In the menu the arrow keys move and Escape closes.
- The drawer traps focus. Escape closes it and returns focus to the menu button. After a link, focus is left to the new page.
- There is no keyboard shortcut for the sidebar.
