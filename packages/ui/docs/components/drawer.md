# Drawer

## What is it for?

Detail or a short task beside the page, such as the findings for one email in a list. It slides in from any side and can be swiped away.

## When should I use something else?

- A decision: `Dialog`. One that cannot be undone: `Dialog` with `variant="alert"`.
- A few lines about one element: `Popover`.
- Something people need to link to or keep open while they work: a page.

## How do I import it?

```tsx
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from 'minerva-ui-lib/components/drawer'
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

| Part | Renders | Notes |
| --- | --- | --- |
| `Drawer` | nothing | `open`, `onOpenChange`, `defaultOpen`, `swipeDirection`, `showSwipeHandle`. |
| `DrawerTrigger` | `<button>` | Use `render={<Button />}`. |
| `DrawerContent` | portal, backdrop and panel | Needs a `DrawerTitle`. `showCloseButton` (default `true`) puts an X in the top right corner, which stays there while the content scrolls. Scrolls when its content is long. |
| `DrawerHeader` | `<div>` | Title and description. |
| `DrawerTitle` | `<h2>` | Announced when the drawer opens. |
| `DrawerDescription` | `<p>` | |
| `DrawerFooter` | `<div>` | Actions, at the bottom. The main action first. |
| `DrawerClose` | `<button>` | Closes the drawer. Label it with a verb. |
| `DrawerOverlay`, `DrawerPortal` | | For custom layouts. `DrawerContent` already includes both. |

`swipeDirection` is the side the drawer sits on, and the way a swipe closes it, as in shadcn:

| Value | Side | Size |
| --- | --- | --- |
| `down` (default) | Bottom | Full width, up to the screen height minus 6rem |
| `up` | Top | As `down` |
| `left` | Left | Three quarters of the screen, at most 24rem |
| `right` | Right | As `left` |

States: `data-open`, `data-closed`, `data-swiping`, and `data-starting-style`, `data-ending-style` during the 200ms slide (off under reduced motion).

## How do I adapt it?

1. Pick the side with `swipeDirection`.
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
