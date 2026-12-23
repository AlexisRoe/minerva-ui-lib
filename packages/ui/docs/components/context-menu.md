# ContextMenu

## What is it for?

A shortcut to the actions for one thing, such as a row in the quarantine list, on right-click or a long press.

## When should I use something else?

- The only way to reach an action: `DropdownMenu` behind a visible button. Nobody can see that a context menu exists.
- Text people want to copy: leave the browser's own menu alone.

## How do I import it?

```tsx
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from 'minerva-ui-lib/components/context-menu'
```

## Smallest working example

```tsx
<ContextMenu>
  <ContextMenuTrigger tabIndex={0} role="group" aria-label="Invoice overdue, held">
    Invoice overdue
  </ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem onClick={copyLink}>Copy link</ContextMenuItem>
    <ContextMenuSeparator />
    <ContextMenuItem variant="destructive" onClick={askToDelete}>Delete email</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

## Parts, props and states

`ContextMenuTrigger` is the area that opens the menu, a `<div>`. Use `render` for another element, such as a table row.

All other parts, props and states are those of `DropdownMenu`, with the prefix `ContextMenu`: `Content`, `Item`, `Group`, `Label`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Sub`, `SubTrigger`, `SubContent`, `Separator`, `Shortcut` and `Portal`.

## How do I adapt it?

1. Offer the same items as the row's `DropdownMenu`, in the same order.
2. Use `render` when the area is already an element: `<ContextMenuTrigger render={<tr />}>`.

## What must stay as it is, and why?

- Every action is also reachable another way. Many people never right-click.
- Something inside the area, or the area itself, must take keyboard focus. Otherwise the menu key does nothing there.
- `destructive` is only for an action that cannot be undone, and that action still asks in a `Dialog` with `variant="alert"`.

## Keyboard and screen reader

- The menu key, or Shift+F10, opens the menu for the focused element. macOS has no such key, which is one more reason for the visible button.
- Inside, it works like `DropdownMenu`: arrows, typing, Enter and Escape.
- Focus returns to where it was when the menu closes.
