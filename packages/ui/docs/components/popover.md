---
type: Component
title: Popover
description: A little more about one element, or a small set of controls, next to the button that opens it.
---

# Popover

## What is it for?

A little more about one element, or a small set of controls, next to the button that opens it. The page behind stays usable.

## When should I use something else?

- The name of an icon button: `Tooltip`.
- The meaning of one word in a sentence: `Term`.
- A list of actions: `DropdownMenu`.
- A choice from a list in a form: `Select` or `Combobox`.
- A decision that needs full attention: `Dialog`.

## How do I import it?

```tsx
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from 'minerva-ui-lib/components/popover'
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

<!-- props: components/popover -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Popover` | nothing | Holds the parts, and whether the popover is open. Controlled with `open` and `onOpenChange`, or not. |
| `PopoverTrigger` | `<button>` | Opens the popover, which appears next to it. Use `render={<Button />}` to make it a Minerva button. |
| `PopoverClose` | `<button>` | Closes the popover, for a button inside it. |
| `PopoverContent` | portal and panel | The panel, 18rem wide. Needs a `PopoverTitle` or an `aria-label`. |
| `PopoverHeader` | `<div>` | Groups the title and the description. |
| `PopoverTitle` | `<h2>` | The popover's name, announced when it opens. |
| `PopoverDescription` | `<p>` | A sentence or two about the element it belongs to. |

Props of `Popover`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` | | Whether it is open, when your app decides. Needs `onOpenChange`. |
| `onOpenChange` | `(open: boolean, eventDetails: ChangeEventDetails) => void` | | Called when the popover wants to open or close. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first, when the popover keeps track itself. |

Props of `PopoverContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'inline-start' \| 'inline-end'` | `'bottom'` | The side of the trigger it opens on. It flips by itself when there is no room. |
| `sideOffset` | `number \| OffsetFunction` | `4` | The gap to the trigger, in pixels. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Which edge of the trigger it lines up with, or its middle. |
| `alignOffset` | `number \| OffsetFunction` | `0` | Moves it along that side, in pixels. |

<!-- /props -->

States: `data-open`, `data-closed`, `data-side`, `data-align`, and `data-starting-style`, `data-ending-style` during the 120ms fade and zoom (off under reduced motion).

## How do I adapt it?

1. Place it with `side` and `align`.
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
