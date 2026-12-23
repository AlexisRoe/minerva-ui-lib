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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'minerva-ui-lib/components/dropdown-menu'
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

| Part | Notes |
| --- | --- |
| `DropdownMenu` | `open`, `onOpenChange`, `defaultOpen`. |
| `DropdownMenuTrigger` | Use `render={<Button />}`. |
| `DropdownMenuContent` | `side`, `sideOffset`, `align` (`start`), `alignOffset`. As wide as its longest item. |
| `DropdownMenuItem` | `onClick`, `disabled`, `inset`, `variant`: `default` or `destructive`. |
| `DropdownMenuGroup`, `DropdownMenuLabel` | A label names the group it stands in. |
| `DropdownMenuCheckboxItem` | `checked`, `onCheckedChange`. The menu stays open. |
| `DropdownMenuRadioGroup`, `DropdownMenuRadioItem` | `value`, `onValueChange`. The menu stays open. |
| `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent` | A submenu. |
| `DropdownMenuSeparator`, `DropdownMenuShortcut` | A hairline, and a key shown at the end of an item. |
| `DropdownMenuPortal` | `DropdownMenuContent` already includes one. |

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
