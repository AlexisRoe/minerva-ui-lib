---
type: Component
title: ContextMenu
description: A shortcut to the actions for one thing, such as a row in the quarantine list, on right-click or a long press.
---

# ContextMenu

## What is it for?

A shortcut to the actions for one thing, such as a row in the quarantine list, on right-click or a long press.

## When should I use something else?

- The only way to reach an action: `DropdownMenu` behind a visible button. Nobody can see that a context menu exists.
- Text people want to copy: leave the browser's own menu alone.

## How do I import it?

```tsx
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from 'minerva-ui-lib/components/context-menu'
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

<!-- props: components/context-menu -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `ContextMenu` | nothing | Holds the parts, and whether the menu is open. Controlled with `open` and `onOpenChange`, or not. |
| `ContextMenuTrigger` | `<div>` | The area that opens the menu. Text inside it cannot be selected, so keep the area small. |
| `ContextMenuPortal` | | Puts its content above the page. Only for custom layouts: `ContextMenuContent` already includes one. |
| `ContextMenuContent` | portal and menu | The menu. As wide as its longest item. |
| `ContextMenuGroup` | `<div>` | Items that belong together. Name them with a `ContextMenuLabel`. |
| `ContextMenuLabel` | `<div>` | The name of the group it stands in. Only inside a `ContextMenuGroup` or `ContextMenuRadioGroup`. |
| `ContextMenuItem` | `<div>` | One action. Name it with a verb. |
| `ContextMenuCheckboxItem` | `<div>` | An option that is on or off. The menu stays open, so several can be changed. |
| `ContextMenuRadioGroup` | `<div>` | Options of which one is chosen. The menu stays open. |
| `ContextMenuRadioItem` | `<div>` | One option of a `ContextMenuRadioGroup`. |
| `ContextMenuSeparator` | `<div>` | A line between groups. |
| `ContextMenuShortcut` | `<span>` | Shows a key at the end of an item. The app has to handle the key itself. |
| `ContextMenuSub` | nothing | Holds a submenu: a `ContextMenuSubTrigger` and a `ContextMenuSubContent`. |
| `ContextMenuSubTrigger` | `<div>` | The item that opens a submenu. |
| `ContextMenuSubContent` | portal and menu | The submenu, beside its trigger. |

Props of `ContextMenu`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` | | Whether it is open, when your app decides. Needs `onOpenChange`. |
| `onOpenChange` | `(open: boolean, eventDetails: ChangeEventDetails) => void` | | Called when the menu wants to open or close. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first, when the menu keeps track itself. |

Props of `ContextMenuTrigger`:

| Prop | Type | What it does |
| --- | --- | --- |
| `render` | element or function | Makes another element the area, such as a table row. |

Props of `ContextMenuContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'inline-start' \| 'inline-end'` | `'inline-end'` | The side of the pointer, or of the focused element, it opens on. In a submenu: of its trigger. It flips by itself when there is no room. |
| `sideOffset` | `number \| OffsetFunction` | `0` | The gap to that point or element, in pixels. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Which edge of it the menu lines up with, or its middle. |
| `alignOffset` | `number \| OffsetFunction` | `4` | Moves it along that side, in pixels. |

Props of `ContextMenuLabel`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `inset` | `boolean` | `false` | Lines the text up with items that start with an icon. |

Props of `ContextMenuItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `inset` | `boolean` | `false` | Lines the text up with items that start with an icon. |
| `onClick` | `(event: BaseUIEvent<MouseEvent<HTMLDivElement, MouseEvent>>) => void` | | Runs the action, by pointer or keyboard. The menu closes by itself. |
| `disabled` | `boolean` | `false` | Dims the item, and it cannot be chosen. |
| `variant` | `'default' \| 'destructive'` | `'default'` | `destructive` is red, for an action that cannot be undone. Let it open a Dialog with `variant="alert"`. |

Props of `ContextMenuCheckboxItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `inset` | `boolean` | `false` | Lines the text up with items that start with an icon. |
| `checked` | `boolean` | | Whether it is on, when your app decides. Needs `onCheckedChange`. |
| `onCheckedChange` | `(checked: boolean, eventDetails: ChangeEventDetails) => void` | | Called with the new state when someone turns it on or off. |

Props of `ContextMenuRadioGroup`:

| Prop | Type | What it does |
| --- | --- | --- |
| `value` | `Value` | The `value` of the chosen item, when your app decides. Needs `onValueChange`. |
| `onValueChange` | `(value: Value, eventDetails: ChangeEventDetails) => void` | Called with the new value when someone chooses another item. |

Props of `ContextMenuRadioItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `inset` | `boolean` | `false` | Lines the text up with items that start with an icon. |
| `value` | `any` | required | What the group gets when this option is chosen. |

Props of `ContextMenuSubTrigger`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `inset` | `boolean` | `false` | Lines the text up with items that start with an icon. |

Props of `ContextMenuSubContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'inline-start' \| 'inline-end'` | `'inline-end'` | The side of the pointer, or of the focused element, it opens on. In a submenu: of its trigger. It flips by itself when there is no room. |
| `sideOffset` | `number \| OffsetFunction` | `0` | The gap to that point or element, in pixels. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Which edge of it the menu lines up with, or its middle. |
| `alignOffset` | `number \| OffsetFunction` | `-4` | Moves it along that side, in pixels. |

<!-- /props -->

The parts, props and states are those of `DropdownMenu`, with the prefix `ContextMenu`. Only the trigger is different.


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
