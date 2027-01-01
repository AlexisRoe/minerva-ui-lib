---
type: Component
title: Tooltip
description: The name of an icon button, or a short hint for people who use a mouse or a keyboard.
---

# Tooltip

## What is it for?

The name of an icon button, or a short hint for people who use a mouse or a keyboard.

## When should I use something else?

- Anything people need to know: write it on the page. Touch users cannot open a tooltip, and screen readers do not read it.
- More than a few words, or something to press: `Popover`.
- The reason a button is disabled: text beside the button.

## How do I import it?

```tsx
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from 'minerva-ui-lib/components/tooltip'
```

## Smallest working example

```tsx
<Tooltip>
  <TooltipTrigger render={<Button variant="ghost" aria-label="Copy address" />}>
    <CopyIcon />
  </TooltipTrigger>
  <TooltipContent>Copy address</TooltipContent>
</Tooltip>
```

## Parts, props and states

<!-- props: components/tooltip -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `TooltipProvider` | nothing | Optional. Shares one delay between the tooltips inside, so moving along a toolbar shows each name at once. |
| `Tooltip` | nothing | Holds one trigger and its tooltip, and whether it is open. |
| `TooltipTrigger` | `<button>` | The control the tooltip belongs to. Needs its own name: visible text or an `aria-label`. |
| `TooltipContent` | portal and bubble | The few words it shows. At most 20rem wide. |

Props of `TooltipProvider`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `delay` | `number` | `0` | How long the pointer rests on a trigger before its tooltip opens, in milliseconds, for all tooltips inside. |

Props of `Tooltip`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` | | Whether it is open, when your app decides. Needs `onOpenChange`. |
| `onOpenChange` | `(open: boolean, eventDetails: ChangeEventDetails) => void` | | Called when the tooltip wants to open or close. |
| `disabled` | `boolean` | `false` | Keeps the tooltip closed. |

Props of `TooltipTrigger`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `delay` | `number` | 600, or the `delay` of the `TooltipProvider` around it | How long the pointer rests on the trigger before the tooltip opens, in milliseconds. |

Props of `TooltipContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'inline-start' \| 'inline-end'` | `'top'` | The side of the trigger it opens on. It flips by itself when there is no room. |
| `sideOffset` | `number \| OffsetFunction` | `8` | The gap to the trigger, in pixels. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Which edge of the trigger it lines up with, or its middle. |
| `alignOffset` | `number \| OffsetFunction` | `0` | Moves it along that side, in pixels. |

<!-- /props -->

Without a delay inside a `TooltipProvider`, as in shadcn.

States: `data-open`, `data-closed`, `data-instant`, `data-side`, and `data-starting-style`, `data-ending-style` during the 120ms fade and zoom (off under reduced motion).

## How do I adapt it?

1. Put a `TooltipProvider` around a toolbar, so moving along it shows each name at once.
2. Place it with `side` and `align`.

## What must stay as it is, and why?

- Give the trigger a visible label or an `aria-label`. The tooltip is not announced and does not name the button.
- Keep it to a few words, with nothing to press inside.
- Nothing essential goes here, because touch users cannot open it.

## Keyboard and screen reader

- It opens when the trigger gets keyboard focus, and closes when focus leaves.
- Escape closes it and leaves focus where it is.
- With a mouse, the pointer can move onto the tooltip without closing it.
