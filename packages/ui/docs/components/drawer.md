---
type: Component
title: Drawer
description: Detail or a short task beside the page, such as the findings for one email in a list.
---

# Drawer

## What is it for?

Detail or a short task beside the page, such as the findings for one email in a list. It slides in from any side and can be swiped away.

## When should I use something else?

- A decision: `Dialog`. One that cannot be undone: `Dialog` with `variant="alert"`.
- A few lines about one element: `Popover`.
- Something people need to link to or keep open while they work: a page.

## How do I import it?

```tsx
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from 'minerva-ui-lib/components/drawer'
```

## Smallest working example

```tsx
<Drawer swipeDirection="right">
  <DrawerTrigger render={<Button variant="secondary" />}>View findings</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Findings</DrawerTitle>
      <DrawerDescription>Three things stand out in this email.</DrawerDescription>
    </DrawerHeader>
    <p>The address belongs to another domain.</p>
  </DrawerContent>
</Drawer>
```

## Parts, props and states

<!-- props: components/drawer -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Drawer` | nothing | Holds the parts, and whether the drawer is open. Controlled with `open` and `onOpenChange`, or not. |
| `DrawerTrigger` | `<button>` | Opens the drawer. Use `render={<Button />}` to make it a Minerva button. |
| `DrawerClose` | `<button>` | Closes the drawer. Label it with a verb, and use `render={<Button variant="secondary" />}`. |
| `DrawerPortal` | | Puts its content above the page. Only for custom layouts: `DrawerContent` already includes one. |
| `DrawerOverlay` | `<div>` | Dims the page behind the drawer. Only for custom layouts: `DrawerContent` already includes one. |
| `DrawerContent` | portal, backdrop and panel | The panel with everything the drawer shows. Needs a `DrawerTitle`. Scrolls when its content is long. |
| `DrawerHeader` | `<div>` | Groups the title and the description. |
| `DrawerFooter` | `<div>` | Holds the actions, at the bottom. The main action comes first. |
| `DrawerTitle` | `<h2>` | The drawer's name, announced when it opens. |
| `DrawerDescription` | `<p>` | What the drawer is about. |

Props of `Drawer`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` | | Whether it is open, when your app decides. Needs `onOpenChange`. |
| `onOpenChange` | `(open: boolean, eventDetails: ChangeEventDetails) => void` | | Called when the drawer wants to open or close. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first, when the drawer keeps track itself. |
| `swipeDirection` | `SwipeDirection` | `'down'` | The side the drawer sits on, and the way a swipe closes it. `start` is the left side, and the right one in a language from right to left. `end` is the other one. `left` and `right` never change. |
| `showSwipeHandle` | `boolean` | `false` | Shows a small grip on the edge that people drag, for touch users. It is decoration: people also need the X or a `DrawerClose`. |

Props of `DrawerContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `showCloseButton` | `boolean` | `true` | Puts an X in the top corner at the end of the line, which stays there while the content scrolls. Without it, add a `DrawerClose`. |

<!-- /props -->

The names of the sides are those of shadcn:

| `swipeDirection` | Side | Size |
| --- | --- | --- |
| `down` (default) | Bottom | Full width, up to the screen height minus 6rem |
| `up` | Top | As `down` |
| `left` | Left | Three quarters of the screen, at most 24rem |
| `right` | Right | As `left` |

States: `data-open`, `data-closed`, `data-swiping`, and `data-starting-style`, `data-ending-style` during the 200ms slide (off under reduced motion).

## How do I adapt it?

1. Pick the side with `swipeDirection`. Prefer `start` and `end` to `left` and `right`: they change sides in a language [from right to left](../guides/i18n.md#languages-from-right-to-left).
2. Change the width of a side drawer with `className="max-w-md"` on `DrawerContent`.
3. Add a grip for touch users with `showSwipeHandle`.

## What must stay as it is, and why?

- Every drawer needs a `DrawerTitle`. In development, a drawer without one logs an error.
- Keep the X, or add a `DrawerClose` in its place. Not everybody can swipe, and nobody has to find that out.
- Don't put the only copy of important information in a drawer. It is easy to dismiss.

## Keyboard and screen reader

- Enter or Space on the trigger opens it and moves focus to the panel, so long content starts at the top.
- Tab and Shift+Tab stay inside. Escape closes it, and focus returns to the trigger.
- It has the role `dialog`, named by the title and described by the description. The grip is hidden from screen readers.
