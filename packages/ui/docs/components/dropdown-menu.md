---
type: Component
title: DropdownMenu
description: A short list of actions or settings behind one button, such as "More actions" on a reported email.
---

# DropdownMenu

## What is it for?

A short list of actions or settings behind one button, such as "More actions" on a reported email.

## When should I use something else?

- A value in a form: `Select` or `Combobox`.
- Text or controls beside an element: `Popover`.
- The same actions on right-click: `ContextMenu`, as an addition to this one.
- One or two actions: show them as buttons.

## How do I import it?

```tsx
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from 'minerva-ui-lib/components/dropdown-menu'
```

## Smallest working example

```tsx
<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="secondary" />}>More actions</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={copyLink}>Copy link</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive" onClick={askToDelete}>Delete email</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

## Parts, props and states

<!-- props: components/dropdown-menu -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `DropdownMenu` | nothing | Holds the parts, and whether the menu is open. Controlled with `open` and `onOpenChange`, or not. |
| `DropdownMenuTrigger` | `<button>` | Opens the menu. Use `render={<Button />}` to make it a Minerva button. |
| `DropdownMenuPortal` | | Puts its content above the page. Only for custom layouts: `DropdownMenuContent` already includes one. |
| `DropdownMenuContent` | portal and menu | The menu. As wide as its longest item. |
| `DropdownMenuGroup` | `<div>` | Items that belong together. Name them with a `DropdownMenuLabel`. |
| `DropdownMenuLabel` | `<div>` | The name of the group it stands in. Only inside a `DropdownMenuGroup` or `DropdownMenuRadioGroup`. |
| `DropdownMenuItem` | `<div>` | One action. Name it with a verb. |
| `DropdownMenuCheckboxItem` | `<div>` | An option that is on or off. The menu stays open, so several can be changed. |
| `DropdownMenuRadioGroup` | `<div>` | Options of which one is chosen. The menu stays open. |
| `DropdownMenuRadioItem` | `<div>` | One option of a `DropdownMenuRadioGroup`. |
| `DropdownMenuSeparator` | `<div>` | A line between groups. |
| `DropdownMenuShortcut` | `<span>` | Shows a key at the end of an item. The app has to handle the key itself. |
| `DropdownMenuSub` | nothing | Holds a submenu: a `DropdownMenuSubTrigger` and a `DropdownMenuSubContent`. |
| `DropdownMenuSubTrigger` | `<div>` | The item that opens a submenu. |
| `DropdownMenuSubContent` | portal and menu | The submenu, beside its trigger. |

Props of `DropdownMenu`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` | | Whether it is open, when your app decides. Needs `onOpenChange`. |
| `onOpenChange` | `(open: boolean, eventDetails: ChangeEventDetails) => void` | | Called when the menu wants to open or close. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first, when the menu keeps track itself. |

Props of `DropdownMenuContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'inline-start' \| 'inline-end'` | `'bottom'` | The side of the trigger it opens on. It flips by itself when there is no room. |
| `sideOffset` | `number \| OffsetFunction` | `4` | The gap to the trigger, in pixels. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Which edge of the trigger it lines up with, or its middle. |
| `alignOffset` | `number \| OffsetFunction` | `0` | Moves it along that side, in pixels. |

Props of `DropdownMenuLabel`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `inset` | `boolean` | `false` | Lines the text up with items that start with an icon. |

Props of `DropdownMenuItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `inset` | `boolean` | `false` | Lines the text up with items that start with an icon. |
| `onClick` | `(event: BaseUIEvent<MouseEvent<HTMLDivElement, MouseEvent>>) => void` | | Runs the action, by pointer or keyboard. The menu closes by itself. |
| `disabled` | `boolean` | `false` | Dims the item, and it cannot be chosen. |
| `variant` | `'default' \| 'destructive'` | `'default'` | `destructive` is red, for an action that cannot be undone. Let it open a Dialog with `variant="alert"`. |

Props of `DropdownMenuCheckboxItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `inset` | `boolean` | `false` | Lines the text up with items that start with an icon. |
| `checked` | `boolean` | | Whether it is on, when your app decides. Needs `onCheckedChange`. |
| `onCheckedChange` | `(checked: boolean, eventDetails: ChangeEventDetails) => void` | | Called with the new state when someone turns it on or off. |

Props of `DropdownMenuRadioGroup`:

| Prop | Type | What it does |
| --- | --- | --- |
| `value` | `Value` | The `value` of the chosen item, when your app decides. Needs `onValueChange`. |
| `onValueChange` | `(value: Value, eventDetails: ChangeEventDetails) => void` | Called with the new value when someone chooses another item. |

Props of `DropdownMenuRadioItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `inset` | `boolean` | `false` | Lines the text up with items that start with an icon. |
| `value` | `any` | required | What the group gets when this option is chosen. |

Props of `DropdownMenuSubTrigger`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `inset` | `boolean` | `false` | Lines the text up with items that start with an icon. |

Props of `DropdownMenuSubContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'inline-start' \| 'inline-end'` | `'inline-end'` | The side of the trigger it opens on. It flips by itself when there is no room. |
| `sideOffset` | `number \| OffsetFunction` | `0` | The gap to the trigger, in pixels. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Which edge of the trigger it lines up with, or its middle. |
| `alignOffset` | `number \| OffsetFunction` | `-4` | Moves it along that side, in pixels. |

<!-- /props -->

States: `data-highlighted`, `data-disabled`, `data-checked` on items, `data-popup-open` on triggers, and `data-starting-style`, `data-ending-style` during the 120ms fade and zoom (off under reduced motion).

## How do I adapt it?

1. Put an icon before the text of an item. Give items without one `inset`, so the texts line up.
2. Open a dialog from an item: set the dialog's `open` state in `onClick`, and render the dialog outside the menu.
3. Make an item a link with `render={<a href="/reports" />}`.

## What must stay as it is, and why?

- Items are verbs: "Copy link", not "Link".
- `destructive` is only for an action that cannot be undone, and that action still asks in a `Dialog` with `variant="alert"`.
- A shortcut is only shown here. The app handles the key.
- Avoid submenus where you can. They are hard to use on touch screens.

## Keyboard and screen reader

- Enter, Space or Down on the trigger opens it and highlights the first item.
- Up and Down move, Home and End jump, and typing goes to a matching item.
- Right opens a submenu, Left closes it.
- Enter or Space runs the item. Escape closes the menu, and focus returns to the trigger.
- The roles are `menu`, `menuitem`, `menuitemcheckbox` and `menuitemradio`.
