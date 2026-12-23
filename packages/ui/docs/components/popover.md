# Popover

## What is it for?

A little more about one element, or a small set of controls, next to the button that opens it. The page behind stays usable.

## When should I use something else?

- The name of an icon button: `Tooltip` (Phase 4).
- A list of actions: `DropdownMenu` (Phase 4).
- A choice from a list in a form: `Select` or `Combobox`.
- A decision that needs full attention: `Dialog`.

## How do I import it?

```tsx
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from 'minerva-ui-lib/components/popover'
```

## Smallest working example

```tsx
<Popover>
  <PopoverTrigger render={<Button variant="secondary" />}>Why was this held?</PopoverTrigger>
  <PopoverContent>
    <PopoverHeader>
      <PopoverTitle>Held for review</PopoverTitle>
      <PopoverDescription>The sender's address was registered two days ago.</PopoverDescription>
    </PopoverHeader>
  </PopoverContent>
</Popover>
```

## Parts, props and states

| Part | Renders | Notes |
| --- | --- | --- |
| `Popover` | nothing | `open`, `onOpenChange`, `defaultOpen`. |
| `PopoverTrigger` | `<button>` | Use `render={<Button />}`. |
| `PopoverContent` | portal and panel | `side`, `sideOffset`, `align`, `alignOffset`. 18rem wide. Needs a `PopoverTitle` or an `aria-label`. |
| `PopoverHeader` | `<div>` | Title and description. |
| `PopoverTitle` | `<h2>` | Announced when it opens. |
| `PopoverDescription` | `<p>` | |
| `PopoverClose` | `<button>` | For a button inside that closes it. |

States: `data-open`, `data-closed`, `data-side`, `data-align`, and `data-starting-style`, `data-ending-style` during the 120ms fade and zoom (off under reduced motion).

## How do I adapt it?

1. Place it with `side` and `align`. It flips by itself when there is no room.
2. Change the width with `className="w-96"` on `PopoverContent`.
3. Leave out the header when the content explains itself, and give `PopoverContent` an `aria-label`.

## What must stay as it is, and why?

- It needs a name. Without one a screen reader announces only "dialog". In development, a popover without one logs an error.
- It opens on a press, never on hover, so touch and keyboard users reach it too.
- Don't open a popover from a popover. Use a `Dialog`.

## Keyboard and screen reader

- Enter or Space on the trigger opens it, and focus moves to the first control inside, or to the panel.
- Tab moves through the controls and on into the page.
- Escape closes it, and focus returns to the trigger.
- It has the role `dialog`, named by the title and described by the description.
